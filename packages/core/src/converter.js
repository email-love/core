/**
 * EDS v2 converter: existing MJML → design system (tokens + components).
 *
 * Every way into the new format goes through here:
 *   - an existing Builder design system (modules synced from the Figma plugin)
 *   - a whole MJML email (plugin template export, or the Figma-link importer)
 *
 * It is deterministic: no AI. It
 *   1. splits the MJML into modules (top-level mj-wrapper / mj-section),
 *   2. reads brand tokens from the colours and fonts the modules actually use,
 *   3. swaps those values for token references so the system can be rebranded,
 *   4. turns editable content (text, images, buttons, ESP code) into fields,
 *   5. lints every component before returning it.
 *
 * Geometry (padding, widths, font sizes) is kept exactly as designed.
 * Naming fields well and writing "when to use" descriptions is the AI step
 * that comes later; here they get sensible defaults.
 */
import { createRequire } from 'node:module'
import { usableButtons, usableButtonTokens } from './usableButtons.js'
import { parseDocument, DomUtils } from 'htmlparser2'
import 'mjml' // registers the standard components, so the parser knows which tags hold raw HTML
import { assertNoMjmlIncludes } from './safeMjml.js'
import { lintComponent } from './render.js'
import { sanitizeRichText, isValidLink } from './validate.js'
import { linkUnsubscribeWords, unsubscribeButtonHref } from './unsubscribeLink.js'
import { googleFontHref } from './edsFonts.mjs'
import { attachFigmaResponsive, readFigmaResponsive } from './figmaResponsive.js'
import { logicOnly, logicFieldLabel } from './edsTemplateLogic.mjs'
import { LOGIC_HINT, raiseLogic } from './templateLogic.js'

// mjml-core and mjml-parser-xml are mjml's own dependencies, not ours, so
// resolve them through mjml rather than relying on npm hoisting them.
const requireFromHere = createRequire(import.meta.url)
const requireFromMjml = createRequire(requireFromHere.resolve('mjml'))
const mjmlCorePkg = requireFromMjml('mjml-core')
const requireFromCore = createRequire(requireFromMjml.resolve('mjml-core'))
const mjmlParserPkg = requireFromCore('mjml-parser-xml')
const parseXML = mjmlParserPkg.default || mjmlParserPkg
const mjmlComponents = mjmlCorePkg.components || mjmlCorePkg.default?.components || {}

// Tags whose content is raw HTML, not child elements
const ENDING_TAGS = new Set([
  'mj-text', 'mj-button', 'mj-raw', 'mj-table', 'mj-navbar-link', 'mj-social-element',
  'mj-accordion-title', 'mj-accordion-text', 'mj-style', 'mj-title', 'mj-preview',
])
const COLOR_ATTRS = ['color', 'background-color', 'border-color', 'container-background-color', 'inner-background-color']
const DROP_ATTRS = new Set(['css-class', 'mj-class'])
/**
 * A source that brings fields of its own (source.fields, for {{placeholders}} already in its MJML) marks a node whose
 * content and link it has made fields of with this attribute: makeFields leaves that node as it is, and the mark never
 * reaches the template. Only the plugin's export does (pluginExport.js: a button with icons). No other source has either.
 */
export const FIELDS_MADE = 'eds-fields'

// ── Parsing / serialising ────────────────────────────────────────────────────

function strip(node) {
  return {
    tagName: node.tagName,
    attributes: { ...(node.attributes || {}) },
    ...(node.content !== undefined ? { content: node.content } : {}),
    children: (node.children || []).map(strip),
  }
}

/** Return the top-level modules (mj-wrapper / mj-section) of any MJML string. */
export function splitModules(mjml) {
  const src = String(mjml || '').trim()
  assertNoMjmlIncludes(src)
  const doc = /^<mjml[\s>]/.test(src) ? src : `<mjml><mj-body>${src}</mj-body></mjml>`
  const tree = parseXML(doc, { keepComments: false, filePath: '.', ignoreIncludes: true, components: mjmlComponents })
  const body = (tree.children || []).find((c) => c.tagName === 'mj-body')
  const head = (tree.children || []).find((c) => c.tagName === 'mj-head')
  const modules = (body?.children || []).filter((c) => c.tagName === 'mj-wrapper' || c.tagName === 'mj-section').map(strip)
  return { modules, bodyWidth: parseInt(body?.attributes?.width, 10) || null, head: head ? strip(head) : null }
}

const attrValue = (v) => String(v).replace(/"/g, '&quot;')

export function serialize(node, indent = '') {
  const attrs = Object.entries(node.attributes || {})
    .filter(([k]) => !DROP_ATTRS.has(k))
    .map(([k, v]) => ` ${k}="${attrValue(v)}"`)
    .join('')
  if (ENDING_TAGS.has(node.tagName)) {
    return `${indent}<${node.tagName}${attrs}>${node.content ?? ''}</${node.tagName}>`
  }
  if (!node.children?.length) return `${indent}<${node.tagName}${attrs} />`
  const inner = node.children.map((c) => serialize(c, indent + '  ')).join('\n')
  return `${indent}<${node.tagName}${attrs}>\n${inner}\n${indent}</${node.tagName}>`
}

function walk(node, fn, parent = null) {
  fn(node, parent)
  ;(node.children || []).forEach((c) => walk(c, fn, node))
}

// MJML's own defaults. Source MJML was designed against these, but our shell
// sets brand defaults, so the converter pins them wherever the source left an
// attribute out. That keeps imported modules looking exactly as exported.
const MJML_DEFAULTS = {
  'mj-wrapper': { padding: '20px 0' },
  'mj-section': { padding: '20px 0' },
  'mj-text': { padding: '10px 25px', 'font-size': '13px', 'line-height': '1', color: '#000000', 'font-family': 'Ubuntu, Helvetica, Arial, sans-serif' },
  'mj-button': {
    padding: '10px 25px', 'inner-padding': '10px 25px', 'font-size': '13px', 'font-weight': 'normal', 'line-height': '120%',
    'background-color': '#414141', color: '#ffffff', 'border-radius': '3px', 'font-family': 'Ubuntu, Helvetica, Arial, sans-serif', 'text-transform': 'none',
  },
  'mj-image': { padding: '10px 25px' },
  'mj-divider': { padding: '10px 25px' },
  'mj-social': { padding: '10px 25px' },
}
const PADDING_PARTS = ['padding-top', 'padding-right', 'padding-bottom', 'padding-left']

function pinDefaults(mod) {
  walk(mod, (node) => {
    const defaults = MJML_DEFAULTS[node.tagName]
    if (!defaults) return
    for (const [k, v] of Object.entries(defaults)) {
      if (node.attributes[k] !== undefined) continue
      // A side padding alone still means the shorthand defaults apply to the rest.
      if (k === 'padding' && PADDING_PARTS.every((p) => node.attributes[p] !== undefined)) continue
      node.attributes[k] = v
    }
  })
}

// ── Colour helpers ───────────────────────────────────────────────────────────

function normHex(v) {
  if (typeof v !== 'string') return null
  let s = v.trim().toLowerCase()
  if (/^#[0-9a-f]{3}$/.test(s)) s = '#' + s.slice(1).split('').map((c) => c + c).join('')
  return /^#[0-9a-f]{6}$/.test(s) ? s : null
}
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const isDark = (hex) => luminance(hex) < 0.2
const isLight = (hex) => luminance(hex) > 0.6

class Counter extends Map {
  add(k, n = 1) { if (k) this.set(k, (this.get(k) || 0) + n) }
  ranked() { return [...this.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k) }
}

function fontParts(stack) {
  const parts = String(stack).split(',').map((s) => s.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean)
  const family = parts[0] || 'Arial'
  const rest = parts.slice(1).filter((p) => p.toLowerCase() !== family.toLowerCase())
  return { family, fallback: rest.length ? rest.join(', ') : 'Arial, Helvetica, sans-serif' }
}
const px = (v) => {
  const n = parseFloat(String(v ?? '').replace('px', ''))
  return Number.isFinite(n) ? n : null
}

// ── Token extraction ─────────────────────────────────────────────────────────

// A weight as a number: 700 for "bold", null when it isn't one.
const weightOf = (value) => {
  const named = { normal: 400, bold: 700 }[String(value ?? '').trim().toLowerCase()]
  const n = named ?? parseInt(value, 10)
  return Number.isFinite(n) ? n : null
}
/** Every font-weight set on text and buttons in a family, for loading the weights a design really uses. */
function weightsUsed(modules, family) {
  const found = new Set()
  for (const mod of modules) walk(mod, (node) => {
    if (node.tagName !== 'mj-text' && node.tagName !== 'mj-button') return
    if (node.attributes['font-family'] && fontParts(node.attributes['font-family']).family === family) {
      const weight = weightOf(node.attributes['font-weight'])
      if (weight) found.add(weight)
    }
  })
  return [...found]
}

export function extractTokens(modules, { bodyWidth, usedWeights = false } = {}) {
  const bgLight = new Counter()
  const bgDark = new Counter()
  const textOnLight = new Counter()
  const textOnDark = new Counter()
  const btnBg = new Counter()
  const btnText = new Counter()
  const btnRadius = new Counter()
  const btnSize = new Counter()
  const bodyFonts = new Counter()
  const headFonts = new Counter()
  const sizes = []

  for (const mod of modules) {
    // Track the background each element sits on
    const visit = (node, bg) => {
      const own = normHex(node.attributes['background-color'])
      if (own && ['mj-wrapper', 'mj-section', 'mj-column'].includes(node.tagName)) {
        ;(isDark(own) ? bgDark : isLight(own) ? bgLight : bgLight).add(own)
        bg = own
      }
      const a = node.attributes
      if (node.tagName === 'mj-text') {
        const c = normHex(a.color)
        const len = String(node.content || '').replace(/<[^>]+>/g, '').trim().length || 1
        if (c) ((bg && isDark(bg)) ? textOnDark : textOnLight).add(c, len)
        const size = px(a['font-size']) || 13
        sizes.push({ size, lh: a['line-height'], weight: a['font-weight'] || '400', len })
        if (a['font-family']) (size >= 22 ? headFonts : bodyFonts).add(a['font-family'], len)
      }
      if (node.tagName === 'mj-button') {
        btnBg.add(normHex(a['background-color']))
        btnText.add(normHex(a.color))
        btnRadius.add(a['border-radius'])
        btnSize.add(a['font-size'])
        if (a['font-family']) bodyFonts.add(a['font-family'], 5)
      }
      node.children.forEach((c) => visit(c, bg))
    }
    visit(mod, null)
  }

  const light = bgLight.ranked()
  const dark = bgDark.ranked()
  const texts = textOnLight.ranked()
  const surface = light[0] || '#ffffff'
  const primary = btnBg.ranked()[0] || texts[0] || '#000000'
  const bodyFont = fontParts(bodyFonts.ranked()[0] || headFonts.ranked()[0] || 'Arial, Helvetica, sans-serif')
  const headFont = fontParts(headFonts.ranked()[0] || bodyFonts.ranked()[0] || 'Arial, Helvetica, sans-serif')

  // Type: biggest text is h1, most used small text is body
  const bySize = [...sizes].sort((a, b) => b.size - a.size)
  const big = bySize[0] || { size: 32, lh: '1.2', weight: '700' }
  const bodyCounts = new Counter()
  sizes.filter((s) => s.size <= 18).forEach((s) => bodyCounts.add(`${s.size}|${s.lh || ''}|${s.weight}`, s.len))
  const [bSize, bLh, bWeight] = (bodyCounts.ranked()[0] || '16||400').split('|')
  const lineHeight = (lh, size) => {
    if (!lh) return Math.round(size * 1.3)
    if (String(lh).endsWith('px')) return px(lh)
    if (String(lh).endsWith('%')) return Math.round((parseFloat(lh) / 100) * size)
    const n = parseFloat(lh)
    return n < 4 ? Math.round(n * size) : n
  }

  const tokens = {
    color: {
      primary,
      secondary: dark[0] || btnBg.ranked()[1] || '#222222',
      accent: btnBg.ranked()[1] || primary,
      text: texts[0] || '#000000',
      text_muted: texts[1] || '#666666',
      background: light[1] || '#f2f2f2',
      surface,
      inverse: dark[0] || '#222222',
      border: '#dddddd',
      link: texts[0] || '#000000',
      button_bg: primary,
      button_text: btnText.ranked()[0] || '#ffffff',
    },
    color_on: {},
    font: {
      heading: { family: headFont.family, fallback: headFont.fallback, weight: parseInt(big.weight, 10) || 700, webfont_url: googleFontHref(headFont.family, [400, 700, parseInt(big.weight, 10) || 700, ...(usedWeights ? weightsUsed(modules, headFont.family) : [])]) },
      body: { family: bodyFont.family, fallback: bodyFont.fallback, weight: parseInt(bWeight, 10) || 400, webfont_url: googleFontHref(bodyFont.family, [400, 700, parseInt(bWeight, 10) || 400, ...(usedWeights ? weightsUsed(modules, bodyFont.family) : [])]) },
    },
    type: {
      h1: { size: big.size, line_height: lineHeight(big.lh, big.size), weight: parseInt(big.weight, 10) || 700, space_after: 0 },
      body: { size: parseFloat(bSize), line_height: lineHeight(bLh, parseFloat(bSize)), weight: parseInt(bWeight, 10) || 400, space_after: 0 },
      small: { size: 12, line_height: 18, weight: 400, space_after: 0 },
    },
    button: {
      radius: px(btnRadius.ranked()[0]) ?? 4,
      padding_y: 12,
      padding_x: 24,
      font_size: px(btnSize.ranked()[0]) || 16,
      weight: 700,
      transform: 'none',
      font: 'body',
    },
    layout: { width: bodyWidth || 600, gutter: 24, gutter_mobile: 16, section_spacing: 32 },
    logo: { src: '', alt: '', width: 140 },
  }
  const onLight = tokens.color.text
  const onDark = textOnDark.ranked()[0] || '#ffffff'
  for (const role of ['primary', 'secondary', 'accent', 'surface', 'background', 'inverse']) {
    tokens.color_on[role] = isDark(tokens.color[role]) || role === 'primary' ? (role === 'primary' ? tokens.color.button_text : onDark) : onLight
  }
  return tokens
}

// ── Token references ─────────────────────────────────────────────────────────

// Which roles a colour may map to depends on where it's used, so a black
// button and black text become button_bg and text, not the same token.
const ROLES_BY_CONTEXT = {
  'mj-button:background-color': ['button_bg', 'primary', 'secondary', 'accent'],
  'mj-button:color': ['button_text', 'surface', 'text'],
  'mj-text:color': ['text', 'text_muted', 'link', 'primary', 'button_text'],
  background: ['surface', 'background', 'inverse', 'secondary', 'primary', 'accent'],
  other: ['text', 'text_muted', 'border', 'primary', 'surface', 'background', 'inverse', 'secondary', 'accent', 'button_bg', 'button_text', 'link'],
}

function roleFor(tag, attr, hex, tokens) {
  const ctx = ROLES_BY_CONTEXT[`${tag}:${attr}`] || (attr.includes('background') ? ROLES_BY_CONTEXT.background : ROLES_BY_CONTEXT.other)
  return ctx.find((role) => normHex(tokens.color[role]) === hex) || null
}

/** A module converted on its own names its colours after its own palette: in a module with
 * a white button, "primary" is white. Shown with a design system whose primary is black, its
 * white headline would turn black. Keep a token only where the module and the system agree;
 * anywhere else the module keeps its own colour or font. */
export function pinTokens(template, own, system) {
  return String(template)
    .replace(/\{\{tokens\.color\.(\w+)\}\}/g, (ref, role) => {
      const hex = normHex(own?.color?.[role])
      return !hex || hex === normHex(system?.color?.[role]) ? ref : hex.toUpperCase()
    })
    .replace(/\{\{tokens\.font\.(heading|body)\.stack\}\}/g, (ref, role) => {
      const font = own?.font?.[role]
      return !font?.family || font.family.toLowerCase() === String(system?.font?.[role]?.family || '').toLowerCase() ? ref : `${font.family}, ${font.fallback}`
    })
}

function tokenize(mod, tokens, source, { reservePageBackground = false } = {}) {
  const bodyStack = source.bodyStack
  const headStack = source.headStack
  walk(mod, (node) => {
    const a = node.attributes
    for (const attr of COLOR_ATTRS) {
      const h = normHex(a[attr])
      const role = h && roleFor(node.tagName, attr, h, tokens)
      // Figma template roots set the page colour independently. An interior
      // cream band must not become white when the page token is applied later.
      if (role && !(reservePageBackground && role === 'background')) a[attr] = `{{tokens.color.${role}}}`
    }
    if (a['font-family']) {
      if (headStack && a['font-family'] === headStack) a['font-family'] = '{{tokens.font.heading.stack}}'
      else if (bodyStack && a['font-family'] === bodyStack) a['font-family'] = '{{tokens.font.body.stack}}'
    }
  })
}

// ── Fields ───────────────────────────────────────────────────────────────────

function unwrapText(html) {
  let s = String(html || '').trim()
  // The plugin wraps text in <span class="text">…</span>; drop a single outer span.
  const m = /^<span\b[^>]*>([\s\S]*)<\/span>$/i.exec(s)
  if (m && !/^<span\b[^>]*\bstyle\s*=/i.test(s) && !/<span\b/i.test(m[1])) s = m[1].trim()
  return s
}

const MERGE = /\{\{[\s\S]*?\}\}|\{%[\s\S]*?%\}|\*\|[\s\S]*?\|\*|%%[\s\S]*?%%/

// Formatting an imported email or a rebuild sets on a span, as the tags the rich text keeps: a span there takes colours only
// (validate.js safeSpanStyle), as the editor's does, so a bold word, a struck-through price or an underline would be lost.
const SPAN_FORMATS = [[/font-weight\s*:\s*(?:bold(?:er)?|[6-9]00)\b/i, 'b'], [/font-style\s*:\s*italic\b/i, 'i'], [/text-decoration[\w-]*\s*:[^;]*\bunderline\b/i, 'u'], [/text-decoration[\w-]*\s*:[^;]*\bline-through\b/i, 's']]
export function spanFormatting(html) {
  const open = []
  const closeOf = tags => [...tags].reverse().map(t => `</${t}>`).join('')
  const out = String(html).replace(/<(\/?)span\b([^<>]*)>/gi, (tag, closing, attrs) => {
    if (closing) return `${tag}${closeOf(open.pop() || [])}`
    const style = /\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs)
    const declared = style ? style[1] ?? style[2] : ''
    const tags = SPAN_FORMATS.filter(([pattern]) => pattern.test(declared)).map(([, name]) => name)
    open.push(tags)
    return `${tags.map(t => `<${t}>`).join('')}${tag}`
  })
  return out + open.reverse().map(closeOf).join('')
}

// A picture marked css-class="eds-decor" (a generated divider, say) stays in the template: it's part of the design, not
// something to fill in. Only read when conversion is keeping a design as designed.
const DECOR_CLASS = 'eds-decor'
const hasClass = (node, name) => String(node.attributes['css-class'] || '').split(/\s+/).includes(name)

// An alt as it reads. An attribute comes here as written in the MJML, its entities still in it, and a field's value is escaped again when it's rendered.
const NAMED_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }
const plainAttr = value => String(value ?? '').replace(/&(?:#x([0-9a-f]+)|#(\d+)|(amp|lt|gt|quot|apos));/gi, (m, hex, dec, name) => name ? NAMED_ENTITIES[name.toLowerCase()] : String.fromCodePoint(hex ? parseInt(hex, 16) : Number(dec)))

// Code that is all a column holds: not control logic (that sits between rows, templateLogic.js), not rows or cells
// already, and more than comments. Code beside other parts of a column (a pair round a picture) is written as it is.
const ownRow = (code, column) => {
  if (column?.tagName !== 'mj-column' || (column.children || []).length !== 1) return false
  const bare = code.replace(/<!--[\s\S]*?-->/g, '').trim()
  return !!bare && !logicOnly(bare) && !/^<\/?(?:tr|td|th|tbody|thead|tfoot)\b/i.test(bare)
}
// The text code's output is set in: its layer's own (a source gives it on the mj-raw, as the plugin export route does:
// pluginExport.js codeStyle), else the design system's small text, never its body size (a footer's 12px green snippet
// came out 18px black).
const CODE_STYLE = ['font-family', 'font-size', 'font-weight', 'line-height', 'color', 'align']
const SMALL_TEXT = { 'font-family': '{{tokens.font.body.stack}}', 'font-size': '{{tokens.type.small.size}}px', 'line-height': '{{tokens.type.small.line_height}}px', color: '{{tokens.color.text}}' }

function makeFields(mod, { isFirst, isLast, preserveSourceContent = false, asDesigned = false, editableBackgrounds = false }) {
  const fields = []
  const used = new Set()
  const key = (base) => {
    let k = base
    let i = 2
    while (used.has(k)) k = `${base}_${i++}`
    used.add(k)
    return k
  }
  const counts = { images: 0, columns: 0, texts: 0 }
  // Text that is only ESP control logic ("{{#if vip}}", "{% else %}", "%%[ ENDIF ]%%"): code, not copy (templateLogic.js).
  const logic = []

  walk(mod, (node, parent) => {
    const a = node.attributes
    // Email imports validate these against the source's background pictures before conversion. Give them image
    // fields too, so another email can supply its own background and the normal asset copier hosts it durably.
    if (editableBackgrounds && ['mj-wrapper', 'mj-section'].includes(node.tagName) && a['background-url']) {
      const k = key('background_image')
      fields.push({ key: k, type: 'image', label: 'Background image', required: true, default: { src: plainAttr(a['background-url']), alt: '', decorative: true } })
      a['background-url'] = `{{${k}.src}}`
    }
    if (node.tagName === 'mj-column') counts.columns++
    if (a[FIELDS_MADE] !== undefined) { delete a[FIELDS_MADE]; if (node.tagName === 'mj-text') counts.texts++; return }
    if (node.tagName === 'mj-text') {
      const code = DomUtils.textContent(parseDocument(unwrapText(node.content))).trim()
      if (code && logicOnly(code)) {
        // The Figma plugin's Code Block: an mj-raw, written out exactly as typed, never a heading to fill in.
        const k = key('code')
        fields.push({ key: k, type: 'code', label: logicFieldLabel(code), hint: LOGIC_HINT, default: code })
        node.tagName = 'mj-raw'
        node.attributes = {}
        node.content = `{{{${k}}}}`
        logic.push(k)
        return
      }
      const html = linkUnsubscribeWords(unwrapText(node.content))
      if (!html) return
      counts.texts++
      const size = px(a['font-size']) || 13
      const weight = parseInt(a['font-weight'], 10) || 400
      const isHeading = size >= 22 || (size >= 18 && weight >= 700)
      // Figma imports contain escaped source text. A literal ESP merge tag must
      // not turn surrounding rich markup into a plain field (and double-escape
      // its entities). Field values are never re-parsed as Builder templates.
      const rich = /<(a|b|strong|i|em|u|s|strike|span|br|sup|sub|ul|ol|li)\b/i.test(html)
      const k = key(isHeading ? 'headline' : 'text')
      const plain = html.replace(/<[^>]+>/g, '')
      const def = rich ? sanitizeRichText(preserveSourceContent ? spanFormatting(html) : html).html : MERGE.test(html) && !preserveSourceContent ? html : DomUtils.textContent(parseDocument(html)).trim()
      fields.push({
        key: k,
        group: `col${counts.columns}`,
        type: rich ? 'rich_text' : 'text',
        label: k.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase()),
        required: isHeading,
        max_length: Math.max(40, Math.ceil(plain.length * 2)),
        default: def,
      })
      node.content = rich ? `{{{${k}}}}` : `{{${k}}}`
    } else if (node.tagName === 'mj-image' && asDesigned && hasClass(node, DECOR_CLASS)) {
      a.alt = ''
    } else if (node.tagName === 'mj-image') {
      counts.images++
      const width = px(a.width) || 600
      const k = key(isFirst && width <= 260 && counts.images === 1 ? 'logo' : 'image')
      const alt = plainAttr(a.alt)
      fields.push({
        key: k,
        group: `col${counts.columns}`,
        type: 'image',
        label: k.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase()),
        required: Boolean(a.src),
        default: { src: a.src || '', alt, ...(alt ? {} : { decorative: true }) },
      })
      a.src = `{{${k}.src}}`
      a.alt = `{{${k}.alt}}`
      if (a.href !== undefined) {
        const lk = key(`${k}_link`)
        fields.push({ key: lk, group: `col${counts.columns}`, type: 'link', label: 'Image link', default: isValidLink(a.href) ? a.href : '' })
        a.href = `{{${lk}}}`
      }
    } else if (node.tagName === 'mj-button') {
      const k = key('button')
      const label = DomUtils.textContent(parseDocument(unwrapText(node.content))).trim() || (preserveSourceContent ? '' : 'Find out more')
      const written = unsubscribeButtonHref(label, a.href)
      const href = isValidLink(written) ? written : preserveSourceContent ? '' : 'https://example.com'
      fields.push({ key: `${k}_label`, group: `col${counts.columns}`, type: 'text', label: 'Button text', max_length: preserveSourceContent ? Math.max(40,label.length*2) : 40, default: label })
      fields.push({ key: `${k}_url`, group: `col${counts.columns}`, type: 'link', label: 'Button link', ...(preserveSourceContent && !href ? {} : {required_if:`${k}_label`}), default: href })
      node.content = `{{${k}_label}}`
      a.href = `{{${k}_url}}`
    } else if (node.tagName === 'mj-raw') {
      const k = key('code')
      const code = String(node.content || '').trim()
      fields.push({ key: k, type: 'code', label: 'ESP code', default: code })
      const own = Object.fromEntries(CODE_STYLE.filter(name => a[name] !== undefined && a[name] !== '').map(name => [name, a[name]]))
      for (const name of CODE_STYLE) delete a[name]
      // A column writes each of its parts as a row of its table. Code that is all a column holds, put there as it is, lands
      // in the table's body with no row or cell, where a browser moves it out into the column's 0px type: a snippet showed as
      // an empty block at desktop and phone (a library's footer text snippet). It is a text block of its own, the code
      // written into it exactly as typed: a row and a cell of the column, in its layer's text (else the small text), its
      // colour answered in dark mode and its size on phones as any text's are.
      if (ownRow(code, parent)) {
        node.tagName = 'mj-text'
        node.attributes = { padding: '0px', ...SMALL_TEXT, ...own }
      }
      node.content = `{{{${k}}}}`
    } else if (node.tagName === 'mj-social-element' && a.href !== undefined) {
      const k = key('social_link')
      fields.push({ key: k, type: 'link', label: 'Social link', default: isValidLink(a.href) ? a.href : '' })
      a.href = `{{${k}}}`
    }
  })

  const text = JSON.stringify(mod).toLowerCase()
  let category = 'content'
  // A module that changes by condition is still the header, footer or content it was: only a code block of its own makes it "dynamic".
  if (fields.some((f) => f.type === 'code' && !logic.includes(f.key))) category = 'dynamic'
  else if (isLast || text.includes('unsubscribe')) category = 'footer'
  else if (isFirst && fields.some((f) => f.key === 'logo')) category = 'header'
  else if (counts.images && fields.some((f) => f.key.startsWith('headline')) && fields.some((f) => f.key.startsWith('button'))) category = 'hero'
  else if (counts.columns >= 3) category = 'multi_column'
  else if (counts.columns === 2) category = 'two_column'
  return { fields, category, counts, logic }
}

// ── Labels that say what a field is ──────────────────────────────────────────

const plainWords = (value) => String(value ?? '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim()
const MONEY = /^(?:[$€£¥]\s?\d[\d.,]*|\d[\d.,]*\s?(?:USD|EUR|GBP))$/
const ordinal = (n) => ['', '', 'Second ', 'Third ', 'Fourth '][n] ?? `${n}th `

/** What a text is, from its words and how big it's set. Never its words themselves: those change, the label wouldn't. */
function textRole(field, node, seen, category) {
  const value = String(field.default ?? '')
  const words = plainWords(value)
  const size = px(node.attributes['font-size']) || 13
  const weight = weightOf(node.attributes['font-weight']) || 400
  const links = (value.match(/<a\b/gi) || []).length
  if (/coupon/i.test(value) && MERGE.test(value)) return 'Coupon code'
  if (/unsubscribe|manage_pref|preferences/i.test(value)) return 'Footer links'
  if (links >= 2) return category === 'header' ? 'Navigation links' : 'Links'
  if (/^(?:©|\(c\)|copyright)/i.test(words)) return 'Copyright and address'
  if (/^terms\b|\bterms\b.*\b(?:apply|below)\b|\bexclud/i.test(words)) return words.length > 120 ? 'Terms' : 'Terms note'
  if (MONEY.test(words.replace(MERGE, '0'))) return 'Price'
  if (/\{%\s*today|\bexpires?\b/i.test(value)) return 'Expiry'
  if (size >= 22 || (size >= 18 && weight >= 700)) {
    const n = (seen.headline = (seen.headline || 0) + 1)
    return n === 1 ? 'Headline' : `${ordinal(n)}headline`
  }
  if (!seen.label && words.length <= 28 && !/[.!?]$/.test(words)) {
    seen.label = 1
    return 'Label'
  }
  const n = (seen.text = (seen.text || 0) + 1)
  return n === 1 ? 'Text' : `${ordinal(n)}text`
}

/**
 * Field labels for a design kept as designed. Columns repeating one pattern are numbered by what they hold ("Product 2
 * price", "Tile 3 image"); anything else is named for what it is ("Coupon code"), not its position ("Text 3").
 */
function describeFields(mod, fields, category) {
  const byKey = new Map(fields.map((f) => [f.key, f]))
  // Fields in document order under their column, with the node each came from.
  const columns = []
  let current = null
  walk(mod, (node, parent) => {
    if (node.tagName === 'mj-column') {
      current = { nodes: [], sideBySide: (parent?.children || []).filter((c) => c.tagName === 'mj-column').length > 1 }
      columns.push(current)
    }
    if (['mj-text', 'mj-image', 'mj-button'].includes(node.tagName) && current) current.nodes.push(node)
  })
  const fieldRef = /\{\{\{?\s*([\w.]+?)(?:\.src)?\s*\}?\}\}/
  const refOf = (node) => (node.tagName === 'mj-image' ? fieldRef.exec(node.attributes.src || '')?.[1] : fieldRef.exec(node.content || '')?.[1])
  const signature = (column) => column.nodes.filter((node) => byKey.has(refOf(node))).map((node) => node.tagName).join('+')
  const patterns = new Map()
  for (const column of columns) { const s = signature(column); if (s && column.sideBySide) patterns.set(s, (patterns.get(s) || 0) + 1) }
  const numbered = new Map()
  let buttons = 0
  let logos = 0
  const name = (field, label) => { field.label = label }
  for (const column of columns) {
    const parts = column.nodes.map((node) => ({ node, field: byKey.get(refOf(node)) })).filter((part) => part.field)
    if (!parts.length) continue
    const s = signature(column)
    let prefix = ''
    if (column.sideBySide && patterns.get(s) > 1) {
      const money = parts.some((part) => part.node.tagName === 'mj-text' && MONEY.test(plainWords(part.field.default).replace(MERGE, '0')))
      const firstImage = parts.find((part) => part.node.tagName === 'mj-image')
      const small = firstImage && (px(firstImage.node.attributes.width) || 600) <= 96
      const images = parts.every((part) => part.node.tagName === 'mj-image')
      const noun = money ? 'Product' : small ? 'Benefit' : images ? 'Picture' : firstImage ? 'Tile' : 'Column'
      const key = `${noun}|${s}`
      const n = (numbered.get(key) || 0) + 1
      numbered.set(key, n)
      prefix = `${noun} ${n}`
    }
    const seen = {}
    for (const { node, field } of parts) {
      const part = (label) => (prefix ? `${prefix} ${label[0].toLowerCase()}${label.slice(1)}` : label)
      if (node.tagName === 'mj-image') {
        const width = px(node.attributes.width) || 600
        const logo = !prefix && !logos && (category === 'header' || category === 'footer') && width <= 260
        if (logo) logos++
        const noun = logo ? 'Logo' : width <= 96 ? 'Icon' : prefix && parts.every((p) => p.node.tagName === 'mj-image') ? '' : category === 'hero' && !prefix ? 'Hero image' : 'Image'
        const label = noun ? part(noun) : prefix
        name(field, label)
        const linkKey = /\{\{\s*([\w.]+)\s*\}\}/.exec(node.attributes.href || '')?.[1]
        if (linkKey && byKey.has(linkKey)) name(byKey.get(linkKey), `${label} link`)
      } else if (node.tagName === 'mj-button') {
        buttons++
        const lead = prefix ? part('Button') : buttons === 1 ? 'Button' : `${ordinal(buttons)}button`
        name(field, `${lead} text`)
        const linkKey = /\{\{\s*([\w.]+)\s*\}\}/.exec(node.attributes.href || '')?.[1]
        if (linkKey && byKey.has(linkKey)) name(byKey.get(linkKey), `${lead} link`)
      } else {
        let role = textRole(field, node, seen, category)
        // A product's or tile's short line is its name.
        if (/^(?:Product|Tile)/.test(prefix) && (role === 'Label' || role === 'Headline')) role = 'Name'
        name(field, part(role))
      }
    }
  }
  walk(mod, (node) => {
    if (node.tagName !== 'mj-social-element') return
    const key = /\{\{\s*([\w.]+)\s*\}\}/.exec(node.attributes.href || '')?.[1]
    const network = String(node.attributes.name || '').split('-')[0]
    const spelled = { tiktok: 'TikTok', youtube: 'YouTube', x: 'X', linkedin: 'LinkedIn' }[network]
    if (key && byKey.has(key) && network) name(byKey.get(key), `${spelled || `${network[0].toUpperCase()}${network.slice(1)}`} link`)
  })
}

const slug = (s) => String(s || 'module').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 48) || 'module'

const CATEGORY_LABEL = {
  header: 'Header', footer: 'Footer', hero: 'Hero', dynamic: 'Dynamic (ESP code)',
  multi_column: 'Multi-column', two_column: 'Two column', content: 'Content',
}

/**
 * Convert a list of MJML modules into components.
 * @param {Array<{name?: string, mjml: string, category?: string}>} sources
 * @param {object} opts { mjml2html, bodyWidth }
 *   asDesigned: keep what an original design's author set instead of normalising it: phone settings (figma-mobile-*
 *   classes, re-attached as the Figma route does), every font weight the design uses, pictures marked eds-decor as part
 *   of the template, and labels that say what each field is. Everything else converts as it always has. Imports don't
 *   ask for it: a re-import with new labels would read as renamed fields.
 */
/**
 * A source's own fields among the ones made here: each before the first made field whose placeholder comes after its own
 * in the template, and never before an own field given ahead of it (a link's words, then its address). The made fields
 * keep their order; an own field with no placeholder goes last.
 */
function withOwnFields(template, made, own) {
  const at = field => { const i = template.search(new RegExp(`\\{\\{\\{?\\s*${field.key}(?![\\w])`)); return i < 0 ? Infinity : i }
  const out = [...made]
  let last = -1
  for (const field of own) { const place = last = Math.max(last, at(field)), i = out.findIndex(other => at(other) > place); out.splice(i < 0 ? out.length : i, 0, field) }
  return out
}

export async function convertModules(sources, { mjml2html, bodyWidth, preserveSourceContent = false, reservePageBackground = false, positional = true, asDesigned = false, editableBackgrounds = false, imported = false } = {}) {
  const parsed = []
  for (const s of sources) {
    const { modules, bodyWidth: bw } = splitModules(imported ? usableButtons(s.mjml) : s.mjml)
    modules.forEach((m, i) => parsed.push({ name: modules.length > 1 ? `${s.name || 'Module'} ${i + 1}` : s.name, category: s.category, node: m, bw, responsive: s.responsive, fields: modules.length === 1 ? s.fields : null }))
  }
  const tokens = extractTokens(parsed.map((p) => p.node), { bodyWidth: bodyWidth || parsed.find((p) => p.bw)?.bw, usedWeights: asDesigned })
  if (imported) tokens.button = usableButtonTokens(tokens.button)

  // Original font stacks that became the heading/body tokens
  const stacks = new Counter()
  parsed.forEach((p) => walk(p.node, (n) => n.attributes['font-family'] && stacks.add(n.attributes['font-family'])))
  const findStack = (family) => stacks.ranked().find((s) => fontParts(s).family === family)
  const source = { bodyStack: findStack(tokens.font.body.family), headStack: findStack(tokens.font.heading.family) }

  const used = new Set()
  const components = []
  const report = []
  for (const [i, p] of parsed.entries()) {
    const phone = asDesigned ? readFigmaResponsive(p.node) : null // read before serialising drops css-class
    pinDefaults(p.node) // after token extraction, so MJML defaults don't skew the brand
    tokenize(p.node, tokens, source, { reservePageBackground })
    // positional: the sources are one email top to bottom, so the first is its header and the
    // last its footer. Separate modules are not.
    const made = makeFields(p.node, { isFirst: positional && i === 0, isLast: positional && i === parsed.length - 1, preserveSourceContent, asDesigned, editableBackgrounds })
    const { category, counts, logic } = made
    // A source's own fields join the ones made here, where their placeholders come in the template.
    const fields = p.fields?.length ? withOwnFields(serialize(p.node), made.fields, structuredClone(p.fields)) : made.fields
    const cat = p.category && p.category !== 'content' ? p.category : category
    if (asDesigned) describeFields(p.node, fields, cat)
    let key = slug(p.name || `${cat}_${i + 1}`)
    let n = 2
    while (used.has(key)) key = `${slug(p.name || cat)}_${n++}`
    used.add(key)
    const component = {
      key,
      name: p.name || `${CATEGORY_LABEL[cat] || 'Module'} ${i + 1}`,
      category: cat,
      zone: cat === 'header' ? 'header' : cat === 'footer' ? 'footer' : 'body',
      version: 1,
      description: `${CATEGORY_LABEL[cat] || 'Content'} module with ${counts.columns || 1} column${counts.columns === 1 ? '' : 's'}, ${counts.texts} text block${counts.texts === 1 ? '' : 's'} and ${counts.images} image${counts.images === 1 ? '' : 's'}. (Imported; description to be written.)`,
      fields,
      template: phone?.length ? attachFigmaResponsive(serialize(p.node), phone) : serialize(p.node),
      source: { imported: true },
    }
    // Code goes beside the sections or columns it switches, as the plugin's Code Blocks sit. A source that brings its own
    // phone rules has them attached by its caller, by each tag's position: its code is raised there, after (settleLogic).
    if (logic.length && !p.responsive?.length) component.template = raiseLogic(component.template, logic)
    const lint = mjml2html ? await lintComponent(component, tokens, { mjml2html }) : { ok: true, issues: [] }
    report.push({ key, name: component.name, ok: lint.ok, issues: lint.issues })
    components.push(component)
  }

  // Use the header's logo as the brand logo
  const logoField = components[0]?.fields.find((f) => f.key === 'logo')
  if (logoField) tokens.logo = { src: logoField.default.src, alt: logoField.default.alt, width: 140 }

  return { tokens, components, report }
}
