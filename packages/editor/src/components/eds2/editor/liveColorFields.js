import { colorFieldOptions } from '../../../../../core/src/edsColorPalette.mjs'
import { isLayoutComponent } from '../../../../../core/src/edsLayoutOperations.mjs'
import { readableButton } from '../../../../../core/src/edsButtonStyles.mjs'
import { blockAnnotationClass } from './canvasModules.js'

// A color picked for a section (a component's color field, such as its Background) shows on the canvas and in the
// Mobile and Dark mode previews as soon as it's picked: the colors of the section already drawn are swapped in place,
// and the server's render replaces them when it arrives. Only a swap that is certain to match that render is made
// (colorFieldDeltas says when); anything else waits for the render, as before. What's saved and exported never comes
// from here.

const NAMED = { white: '#ffffff', black: '#000000' }
/** A color as #rrggbb (lower case), from #rgb, #rrggbb or an opaque rgb()/rgba(); else null. */
export function hex6(value) {
  const v = String(value ?? '').trim().toLowerCase()
  if (NAMED[v]) return NAMED[v]
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(v)
  if (m) return `#${m[1].length === 3 ? [...m[1]].map(c => c + c).join('') : m[1]}`
  const rgb = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*(1|1\.0+)\s*)?\)$/.exec(v)
  return rgb && rgb.slice(1, 4).every(n => Number(n) <= 255) ? `#${rgb.slice(1, 4).map(n => Number(n).toString(16).padStart(2, '0')).join('')}` : null
}

// The server's dark mode works color by color (backend services/eds2/darkByColour.js): a light background goes dark,
// a saturated or dark one keeps its color and so does everything on it. Its test, here so the Dark mode preview can
// take a color that stays as it is (a parity test holds the two together).
const channels = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
const luminance = hex => {
  const [r, g, b] = channels(hex).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
/** A background dark mode darkens: near white, pale, or a light grey. */
export function isLightGround(value) {
  const hex = hex6(value)
  if (!hex) return false
  const [r, g, b] = channels(hex), max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0
  return l >= 0.8 || (luminance(hex) > 0.4 && s < 0.25)
}

// As the server resolves a color field (render.js blockScope): its hex, and the color of words on it.
const fill = (tokens, role) => hex6(tokens?.color?.[role] ?? role)
const ink = (tokens, role) => hex6(tokens?.color_on?.[role] ?? tokens?.color?.text)
const linkInk = (tokens, role) => !role || role === 'surface' || role === 'background' ? hex6(tokens?.color?.link) : ink(tokens, role)
const HEX_TEXT = /#(?:[0-9a-f]{6}|[0-9a-f]{3})(?![0-9a-z])/gi
const TAG = /\{\{\{?([\s\S]*?)\}?\}\}/g
// Tags that draw no color of their own beyond what their attributes say (the house format writes MJML's defaults out).
const PLAIN_TAGS = new Set(['mj-wrapper', 'mj-section', 'mj-column', 'mj-group', 'mj-text', 'mj-button', 'mj-image', 'mj-spacer', 'mj-raw'])
// A template's MJML tags as they may come out: an attribute inside {{#…}}…{{/…}} may not be there.
const mjTags = template => (String(template || '').match(/<mj-[\w-]+\b[^>]*>/g) || []).map(tag => tag.replace(/\{\{#[\s\S]*?\{\{\/[^}]*\}\}/g, ''))
// A button the template leaves to the brand's colors (render.js gives it tokens.color.button_bg and button_text).
const brandButton = template => mjTags(template).some(tag => /^<mj-button\b/.test(tag) && !/\sbackground-color="/.test(tag))

/**
 * Where a template uses a color field, or null when it uses it any other way than these: its hex as a background
 * (an attribute or style that is that value alone), its words' color as a color, and its role only to compare
 * (`{{#eq key_role "x"}}`). → { background, color, compared: [roles] }
 */
export function templateColorUse(template, key) {
  const text = String(template || '')
  const use = { background: false, color: false, compared: [] }
  const ref = new RegExp(`(?:^|[^\\w.$@])((?:\\.\\./)*)(${key}(?:_on|_role)?)(?![\\w.])`)
  for (const match of text.matchAll(TAG)) {
    const inner = match[1].trim()
    if (inner.startsWith('!') || !ref.test(inner)) continue
    const eq = new RegExp(`^#eq\\s+(?:\\.\\./)*${key}_role\\s+(?:"([^"]*)"|'([^']*)')$`).exec(inner)
    if (eq) { use.compared.push(eq[1] ?? eq[2]); continue }
    const plain = new RegExp(`^(?:\\.\\./)*(${key}(?:_on)?)$`).exec(inner)
    if (!plain) return null
    // The attribute (or the style property) the value is written into, and that it is the whole value.
    const before = text.slice(0, match.index), after = text.slice(match.index + match[0].length)
    if (before.lastIndexOf('<') <= before.lastIndexOf('>')) return null
    const attribute = /([\w:-]+)\s*=\s*"([^"]*)$/.exec(before)
    if (!attribute) return null
    let property = attribute[1].toLowerCase()
    if (property === 'style') {
      const declaration = /(?:^|;)\s*([\w-]+)\s*:\s*$/.exec(attribute[2])
      if (!declaration || !/^\s*(?:!important\s*)?(?:;|")/.test(after)) return null
      property = declaration[1].toLowerCase()
    } else if (attribute[2] !== '' || !after.startsWith('"')) return null
    if (plain[1] === key && ['background-color', 'container-background-color', 'bgcolor', 'background'].includes(property)) use.background = true
    else if (plain[1] === `${key}_on` && property === 'color') use.color = true
    else return null
  }
  return use
}

const BACKGROUNDS = ['background-color', 'container-background-color', 'bgcolor', 'background']
// What a color written at `index` in a template colors: 'background', 'color', both (anywhere it can't be told, such as
// a stylesheet) or neither (a border, a link).
function colorContext(template, index) {
  const before = template.slice(0, index)
  if (before.lastIndexOf('<') <= before.lastIndexOf('>')) return ['background', 'color']
  const attribute = /([\w:-]+)\s*=\s*"([^"]*)$/.exec(before)
  if (!attribute) return ['background', 'color']
  let property = attribute[1].toLowerCase()
  if (property === 'style') property = /(?:^|;)\s*([\w-]+)\s*:[^;]*$/.exec(attribute[2])?.[1]?.toLowerCase()
  return BACKGROUNDS.includes(property) ? ['background'] : property === 'color' ? ['color'] : property ? [] : ['background', 'color']
}

// The colors a template writes itself and the brand's colors it names, by what they color.
function templateColors(template, tokens) {
  const found = { background: new Set(), color: new Set() }
  const add = (value, uses) => { const hex = hex6(value); if (hex) for (const use of uses) found[use].add(hex) }
  for (const match of template.matchAll(TAG)) {
    for (const path of match[1].match(/tokens(?:\.[\w-]+)+/g) || []) add(path.split('.').slice(1).reduce((value, part) => value?.[part], tokens), colorContext(template, match.index))
  }
  const bare = template.replace(TAG, tag => ' '.repeat(tag.length))
  for (const match of bare.matchAll(HEX_TEXT)) add(match[0], colorContext(bare, match.index))
  return found
}

// Every other color the section's render can hold, as a background and as words' color: what its template writes
// itself, the brand's colors it names, MJML's defaults where a tag leaves one out, its other color fields, and colors
// inside its words. A color whose use the template doesn't say counts as both.
function otherColors(component, fields, tokens, changed) {
  const template = String(component.template || '')
  const colors = { background: new Set(), color: new Set() }
  const add = (value, ...uses) => { const hex = hex6(value); if (hex) for (const use of uses.length ? uses : ['background', 'color']) colors[use].add(hex) }
  const written = templateColors(template, tokens)
  for (const use of ['background', 'color']) for (const color of written[use]) add(color, use)
  for (const tag of mjTags(template)) {
    const name = /^<(mj-[\w-]+)/.exec(tag)[1]
    if (name === 'mj-text' && !/\scolor="/.test(tag)) add(tokens?.color?.text, 'color')
    if (name === 'mj-button' && !/\sbackground-color="/.test(tag)) add(tokens?.color?.button_bg, 'background')
    if (name === 'mj-button' && !/\scolor="/.test(tag)) add(tokens?.color?.button_text, 'color')
    if (!PLAIN_TAGS.has(name)) { add('#000000'); add('#ffffff') }
  }
  for (const field of component.fields || []) {
    if (field.type !== 'color' || changed.includes(field.key)) continue
    add(fill(tokens, fields[field.key])); add(ink(tokens, fields[field.key]))
  }
  for (const literal of JSON.stringify(fields).match(HEX_TEXT) || []) add(literal)
  return colors
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

// Colors written some other way than #hex (rgb(), or white and black by name) can't be told apart from a field's.
const UNREAD_COLOR = /rgba?\(|hsla?\(|:\s*(?:white|black)\b/i

/**
 * The color swaps that turn each section as rendered (renderedDocument) into the section as it now is (document),
 * where the only difference is a color field (or a row's own background) and the swap is certain to give what the
 * server will render: → [{ blockId, swaps: [{ property: 'background' | 'color', from, to }] }]
 */
export function colorFieldDeltas(document, renderedDocument, componentFor, tokens = {}) {
  const out = []
  if (Object.keys(tokens?.dynamic_branding?.bindings || {}).some(key => key.startsWith('color.'))) return out
  const rendered = new Map((renderedDocument?.blocks || []).map(block => [block.id, block]))
  for (const block of document?.blocks || []) {
    const before = rendered.get(block.id)
    if (!before || before === block || same(before.fields, block.fields)) continue
    const component = componentFor(block)
    if (!component || before.component !== block.component || before.version !== block.version || component.key !== block.component
      || Number(component.version) !== Number(block.version) || UNREAD_COLOR.test(JSON.stringify(before.fields || {}))) continue
    const swaps = isLayoutComponent(component) ? rowSwaps(before, block, component, tokens) : blockSwaps(before, block, component, tokens)
    if (swaps?.length) out.push({ blockId: block.id, swaps })
  }
  return out
}

function blockSwaps(before, block, component, tokens) {
  if (!component.fields || component.source?.type === 'site') return null
  const colorFields = component.fields.filter(field => field.type === 'color')
  if (!colorFields.length) return null
  const valueOf = (fields, field) => fields?.[field.key] === undefined ? field.default : fields[field.key]
  const keys = new Set([...Object.keys(before.fields || {}), ...Object.keys(block.fields || {})])
  const changed = []
  for (const key of keys) {
    const field = component.fields.find(item => item.key === key)
    if (same(field ? valueOf(before.fields, field) : before.fields?.[key], field ? valueOf(block.fields, field) : block.fields?.[key])) continue
    if (field?.type !== 'color') return null
    changed.push(field)
  }
  if (!changed.length) return null
  const fields = Object.fromEntries(component.fields.map(field => [field.key, valueOf(before.fields, field)]))
  const others = otherColors(component, fields, tokens, changed.map(field => field.key))
  const swaps = []
  for (const field of changed) {
    const from = valueOf(before.fields, field), to = valueOf(block.fields, field)
    const options = colorFieldOptions(field, tokens)
    if (typeof from !== 'string' || typeof to !== 'string' || !options.includes(from) || !options.includes(to)) return null
    const use = templateColorUse(component.template, field.key)
    if (!use || use.compared.some(role => role === from || role === to)) return null
    // The background also colors links in rich text, and a button left to the brand's colors where those wouldn't
    // stand out on it (render.js blockScope, layoutTextStyle.js applyButtonContrast): only a swap that changes neither.
    if (field.key === 'background') {
      const words = JSON.stringify(fields)
      if (/<a\b/i.test(words)) {
        if (linkInk(tokens, from) !== linkInk(tokens, to)) return null
        others.color.add(linkInk(tokens, from))
      }
      if (brandButton(component.template)) {
        const button = role => readableButton(tokens, tokens?.color?.[role] ?? role)
        if (before.fields?.button_style || !same(button(from), button(to))) return null
        if (button(from)) { others.background.add(hex6(button(from).bg)); others.color.add(hex6(button(from).text)) }
      }
    }
    const pairs = [use.background && ['background', fill(tokens, from), fill(tokens, to)], use.color && ['color', ink(tokens, from), ink(tokens, to)]].filter(Boolean)
    for (const [property, was, now] of pairs) {
      if (!was || !now || others[property].has(was)) return null
      if (was !== now) swaps.push({ property, from: was, to: now })
    }
  }
  // Two swaps from one color can't be told apart.
  const froms = swaps.map(swap => `${swap.property}:${swap.from}`)
  return new Set(froms).size === froms.length ? swaps : null
}

// A row's own background (its Fill: edge to edge or behind its content), changed from one color to another and nothing
// else: wherever the row's render has that color as a background, unless something else in the row has it too (its
// template's own colors, a column's color, a button, a color in its words) or a picture is behind it. An HTML block in
// the row may hold anything. The color goes on the row's band or its content (layoutStyle.js applyLayoutStyle), in place
// of the template's own there.
const withoutStyle = ({ layout_style, ...content }) => content // eslint-disable-line no-unused-vars
function rowSwaps(before, block, component, tokens) {
  const was = before.fields?.layout_style || {}, now = block.fields?.layout_style || {}
  const beforeContent = withoutStyle(before.fields || {})
  if (!same(beforeContent, withoutStyle(block.fields || {})) || was.backgroundImage || now.backgroundImage) return null
  const changed = [...new Set([...Object.keys(was), ...Object.keys(now)])].filter(key => !same(was[key], now[key]))
  if (changed.length !== 1 || !['backgroundColor', 'contentBackgroundColor'].includes(changed[0])) return null
  const from = hex6(was[changed[0]]), to = hex6(now[changed[0]])
  if (!from || !to || from === to) return null
  const rest = JSON.stringify({ ...beforeContent, layout_style: { ...was, [changed[0]]: null } })
  if (/"kind":"html"/.test(rest)) return null
  const template = String(component.template || '').replace(changed[0] === 'backgroundColor' ? /<mj-wrapper\b[^>]*>/ : /<mj-section\b[^>]*>/, tag => tag.replace(/\sbackground-color="[^"]*"/, ''))
  const others = new Set([...templateColors(template, tokens).background, ...[...(rest.match(HEX_TEXT) || []), ...(JSON.stringify(tokens?.button_styles || []).match(HEX_TEXT) || []), tokens?.color?.button_bg].map(hex6).filter(Boolean)])
  return others.has(from) ? null : [{ property: 'background', from, to }]
}

const applied = new WeakMap()
const cssProperty = swap => swap.property === 'background' ? 'background-color' : 'color'

function restore(root) {
  for (const [element, saved] of applied.get(root) || []) {
    for (const [property, value, priority] of saved.styles) value ? element.style.setProperty(property, value, priority) : element.style.removeProperty(property)
    for (const [name, value] of saved.attributes) value === null ? element.removeAttribute(name) : element.setAttribute(name, value)
  }
  applied.delete(root)
}

/**
 * Swap the colors in place (root: a preview's document, or the canvas's element for one section). No reload; the
 * previous swaps are undone first, so undo, a newer render or a reset never leaves a stale color. In the Dark mode
 * preview (dark) a section is swapped only where its colors stayed as they are in dark mode and the new one will too.
 * → how many sections were swapped
 */
export function projectColorFields(root, { document, renderedDocument, componentFor, tokens, dark = false }) {
  if (!root) return 0
  restore(root)
  const deltas = colorFieldDeltas(document, renderedDocument, componentFor, tokens)
  if (!deltas.length) return 0
  const view = (root.ownerDocument || root).defaultView
  const saved = new Map()
  let count = 0
  for (const { blockId, swaps } of deltas) {
    const selector = `.${blockAnnotationClass(blockId)}`
    const section = root.matches?.(selector) ? root : root.querySelector(selector)
    if (!section) continue
    const plan = []
    for (const element of [section, ...section.querySelectorAll('*')]) {
      for (const swap of swaps) {
        const property = cssProperty(swap)
        const written = hex6(element.style?.getPropertyValue(property))
        if (written === swap.from) plan.push({ element, property, swap })
        if (swap.property === 'background' && hex6(element.getAttribute('bgcolor')) === swap.from) plan.push({ element, attribute: 'bgcolor', swap })
      }
    }
    // The section's own background has to be found, or this isn't the render the swap was worked out for.
    if (swaps.some(swap => swap.property === 'background') && !plan.some(step => step.property === 'background-color')) continue
    if (dark && (swaps.some(swap => swap.property === 'background' && isLightGround(swap.to))
      || plan.some(step => step.property && hex6(view?.getComputedStyle(step.element).getPropertyValue(step.property)) !== step.swap.from))) continue
    for (const step of plan) {
      const entry = saved.get(step.element) || { styles: [], attributes: [] }
      saved.set(step.element, entry)
      if (step.attribute) {
        entry.attributes.push([step.attribute, step.element.getAttribute(step.attribute)])
        step.element.setAttribute(step.attribute, step.swap.to)
      } else {
        entry.styles.push([step.property, step.element.style.getPropertyValue(step.property), step.element.style.getPropertyPriority(step.property)])
        step.element.style.setProperty(step.property, step.swap.to, step.element.style.getPropertyPriority(step.property))
      }
    }
    count++
  }
  if (saved.size) applied.set(root, saved)
  return count
}
