/** Static HTML is untrusted input, never a template or a browser document.
 * Rebuild readable content using the trusted starter components only.
 *
 * ESP template code in it is found and never run (ownEmailTags.js). Merge tags are kept as written, so they
 * work when the email goes back to the same platform. Logic (conditions, loops, variables, includes) is removed
 * and the content inside it kept, from every branch: nothing the person wrote disappears, and a block can be
 * made conditional again with Show when. The report counts both; source text never becomes a Builder
 * placeholder ({{@…@}}) or markup. */
import { createHash } from 'node:crypto'
import { Parser } from 'htmlparser2'
import { utf8ByteLength } from './edsBytes.mjs'
import { escapeHtml } from './template.js'
import { isValidLink, validateBlock } from './validate.js'
import { pairLogic, scanTemplateCode, templateContext } from './ownEmailTags.js'
import { passedThroughSpans, replacePassedThrough, replaceTags, withoutImportant } from './textScan.js'

export class OwnEmailError extends Error {
  constructor(status, message) { super(message); this.name = 'OwnEmailError'; this.status = status }
}

export const IMPORTER_VERSION = 2
const MAX_BYTES = 256 * 1024
const MAX_NODES = 10000
const MAX_DEPTH = 100
const MAX_BLOCKS = 100
const MAX_TEXT = 4000
const MAX_CODE = 5000
const MAX_LISTED = 30
const OMIT = new Set(['head', 'title', 'script', 'style', 'iframe', 'frame', 'frameset', 'form', 'input', 'textarea', 'select', 'button', 'object', 'embed', 'applet', 'svg', 'math', 'canvas', 'video', 'audio', 'source', 'track', 'template', 'noscript', 'link', 'meta', 'base'])
const BOUNDARY = new Set(['p', 'div', 'section', 'article', 'header', 'footer', 'main', 'aside', 'blockquote', 'address', 'ul', 'ol', 'li', 'dl', 'dt', 'dd', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'pre'])
const FORMATTING = { b: 'strong', strong: 'strong', i: 'em', em: 'em', u: 'u', sup: 'sup', sub: 'sub', h1: 'strong', h2: 'strong', h3: 'strong', h4: 'strong', h5: 'strong', h6: 'strong', th: 'strong' }
const KNOWN = new Set(['', 'html', 'body', 'span', 'a', 'img', 'br', ...BOUNDARY, ...Object.keys(FORMATTING)])
// Edge Side Includes wrap content in markup (<esi:choose>, <esi:include/>): the elements go, their content stays.
const ESI_PIECES = { 'esi:include': 'include', 'esi:inline': 'include', 'esi:eval': 'include', 'esi:choose': 'condition', 'esi:try': 'code' }
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g
// The spans escapeHtml (template.js) passes through unescaped ({{…}}, {%…%}, *|…|*, %%…%%): a straight double quote in
// one would end an attribute. Found in linear time (textScan.js passedThroughSpans; review v2 #11).
// Single and double quotes mean the same in these tags' strings, so one in a link can use single quotes.
const QUOTE_SAFE = /^(?:\{\{[\s\S]*\}\}|\{%[\s\S]*%\}|%%=[\s\S]*=%%)$/
const plain = value => replaceTags(String(value || ''), '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim()
function styleValue(style, property) {
  return withoutImportant(String(style || '').split(';').map(part => part.split(':')).find(([key]) => key.trim().toLowerCase() === property)?.slice(1).join(':') || '').trim().toLowerCase()
}
function hidden(node) {
  const a = node.attrs
  return Object.hasOwn(a, 'hidden') || a['aria-hidden']?.toLowerCase() === 'true'
    || /(?:^|[\s_-])preheader(?:$|[\s_-])/i.test(`${a.id || ''} ${a.class || ''}`)
    || styleValue(a.style, 'display') === 'none' || /^(hidden|collapse)$/.test(styleValue(a.style, 'visibility'))
    || /^(0|0\.0+)$/.test(styleValue(a.style, 'opacity'))
    || /^(0|0px)$/.test(styleValue(a.style, 'max-height'))
}
// (mso-hide:all hides only from desktop Outlook: a bulletproof button's link carries it beside its VML twin, and every
// other inbox shows it. Read as hidden, its button would be dropped.)

/** Bounded event parser: no source HTML ever enters a browser or template engine. */
function parse(html) {
  const root = { tag: '', attrs: {}, children: [], commentsRemoved: 0 }
  const stack = [root]
  let count = 0
  const tick = () => { if (++count > MAX_NODES) throw new OwnEmailError(422, 'This HTML is too complex. Import a simpler email with at most 10,000 HTML nodes.') }
  const text = value => {
    const children = stack.at(-1).children
    if (children.at(-1)?.text !== undefined) children.at(-1).text += value
    else { tick(); children.push({ text: value }) }
  }
  const parser = new Parser({
    onopentag(tag, attrs) {
      tick()
      if (stack.length > MAX_DEPTH) throw new OwnEmailError(422, 'This HTML is nested too deeply. Import a simpler static email (at most 100 nested elements).')
      const node = { tag, attrs, children: [] }
      stack.at(-1).children.push(node)
      stack.push(node)
    },
    onclosetag() { if (stack.length > 1) stack.pop() },
    ontext: text,
    oncomment(data) {
      // FreeMarker's closing directive (</#if>) reaches the parser as a bogus comment: it is template code, kept
      // as text so the scanner removes it with the <#if> it closes. A real comment is dropped with its contents.
      if (/^<\/[#@]/.test(html.slice(parser.startIndex, parser.startIndex + 3))) return text(`</${data}>`)
      tick(); root.commentsRemoved++
    },
    onprocessinginstruction() { tick() },
  }, { decodeEntities: true, lowerCaseTags: true, lowerCaseAttributeNames: true })
  parser.end(html)
  return root
}

/** Merge tags and template logic in the email: counts, and a few examples of each for the result screen. */
function templateCodeReport() {
  return { note: '', keptCount: 0, keptTags: [], textOnlyCount: 0, textOnlyTags: [], logicCount: 0, logicKinds: {}, logic: [], removedLinksCount: 0, removedLinks: [], neutralized: 0 }
}
// Code as written, on one line: its own < and > are part of it, so no markup is stripped.
const short = (text, max = 80) => { const value = String(text || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim(); return value.length > max ? `${value.slice(0, max - 1)}…` : value }
const listOnce = (list, value) => { if (list.length < MAX_LISTED && !list.includes(value)) list.push(value) }
const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** One plain line for the result screen, or '' when the email had no template code. */
function templateNote(code) {
  const comments = code.logicKinds.comment || 0
  const pieces = code.logicCount - comments
  const kept = code.keptCount && `kept ${count(code.keptCount, 'merge tag')} as written`
  const removed = pieces && `removed ${count(pieces, 'piece')} of template logic, keeping the content inside ${pieces === 1 ? 'it' : 'them'} from every branch`
  const lines = []
  if (kept || removed) lines.push(`We ${[kept, removed].filter(Boolean).join(' and ')}.`)
  if (kept) lines.push('Merge tags work when you export to the same platform.')
  if (removed) lines.push('Use Show when on a block to make it conditional again.')
  if (comments) lines.push(`We ${kept || removed ? 'also ' : ''}removed ${count(comments, 'template comment')}.`)
  if (code.textOnlyCount) lines.push(`${count(code.textOnlyCount, 'tag')} such as ${code.textOnlyTags[0]} ${code.textOnlyCount === 1 ? 'is' : 'are'} kept as plain text: Builder’s text can’t hold ${code.textOnlyCount === 1 ? 'it' : 'them'} as a working tag.`)
  if (code.neutralized) lines.push(`{{@ was changed to {{ @ in ${count(code.neutralized, 'place')}, so it isn’t read as a Builder merge tag.`)
  return lines.join(' ')
}

export function importOwnEmail({ html, name } = {}, seed, { keepImage = () => null } = {}) {
  if (typeof html !== 'string' || !html.trim()) throw new OwnEmailError(400, 'Choose a non-empty HTML email file.')
  const bytes = utf8ByteLength(html)
  if (bytes > MAX_BYTES) throw new OwnEmailError(413, 'This HTML file is too large. Choose a file smaller than 256 KB.')
  if (name !== undefined && (typeof name !== 'string' || name.length > 120)) throw new OwnEmailError(400, 'Use an email name of 120 characters or fewer.')
  const root = parse(html)
  let title = ''
  const findTitle = node => {
    if (node.tag === 'title' && !title) title = node.children.filter(n => n.text !== undefined).map(n => n.text).join('')
    node.children?.forEach(findTitle)
  }
  findTitle(root)
  const importedName = plain(name) || plain(title) || 'Imported email'
  if (importedName.length > 120) throw new OwnEmailError(422, 'The HTML title is longer than 120 characters. Enter a shorter email name and try again.')
  const textComponent = seed?.components?.find(c => c.key === 'ueds_basic_text')
  const imageComponent = seed?.components?.find(c => c.key === 'ueds_basic_image')
  const placeholder = imageComponent?.fields?.find(f => f.key === 'image')?.default?.src
  if (!textComponent || !imageComponent || !/^https?:\/\//.test(placeholder || '')) throw new OwnEmailError(500, 'The starter design system is unavailable. Please try again later.')
  const blocks = []
  const code = templateCodeReport()
  const report = { warnings: [], importedBlocks: 0, imagesToReplace: 0, removedElements: 0, hiddenElements: 0, trackingImagesRemoved: 0, tablesFlattened: 0, linksRemoved: 0, commentsRemoved: root.commentsRemoved, unknownElements: 0, templateCode: code }
  const context = templateContext(html)
  let scanned = 0
  const scan = text => {
    const tokens = scanTemplateCode(text, context)
    scanned += tokens.length
    if (scanned > MAX_CODE) throw new OwnEmailError(422, 'This email has more template code than we can import (over 5,000 merge tags and pieces of logic). Import a shorter email; no partial email has been saved.')
    return tokens
  }

  // No {{@ written in the source, or formed once logic between two pieces is removed, can become one of
  // Builder's placeholders: it is checked on the finished text, link and alt text.
  const finish = (value, tally = true) => value.replace(/\{\{@/g, () => { if (tally) code.neutralized++; return '{{ @' })
  const logicPiece = token => {
    code.logicCount++
    code.logicKinds[token.what] = (code.logicKinds[token.what] || 0) + 1
    if (code.logic.length < MAX_LISTED) code.logic.push({ kind: token.what, code: short(token.text) })
  }
  // A merge tag found in text, a link or alt text, kept as written.
  const tagPart = token => token.asText ? { text: token.text, textOnly: token.text } : { tag: token.text, kept: short(finish(token.text, false), 60) }
  // In an attribute a straight double quote would end it. Where single quotes mean the same, they're used;
  // otherwise null: a link is dropped, and alt text gets curly quotes.
  const attributeTag = part => {
    if (part.tag === undefined || !part.tag.includes('"')) return part
    if (part.tag.includes("'") || !QUOTE_SAFE.test(part.tag)) return null
    const tag = part.tag.replace(/"/g, "'")
    return { ...part, tag, kept: short(finish(tag, false), 60) }
  }
  const counted = new WeakSet()
  const countParts = parts => {
    for (const part of parts) {
      if (counted.has(part)) continue
      counted.add(part)
      if (part.kept) { code.keptCount++; listOnce(code.keptTags, part.kept) }
      if (part.textOnly) { code.textOnlyCount++; listOnce(code.textOnlyTags, short(part.textOnly, 60)) }
    }
  }

  /** A link the editor's link field would accept (isValidLink in validate.js): an https, mailto or tel address with
   * merge tags in it, one merge tag on its own, or a tag followed by a path or query. Tags in it are kept as written;
   * logic, or a quote that would end the attribute, drops the address (the link text stays) and the link is listed. */
  function linkFor(raw) {
    const value = String(raw ?? '').trim()
    if (!value || /[\u0000-\u001f\u007f]/.test(value)) return null
    const web = /^(?:https?:\/\/|mailto:|tel:)/i.test(value)
    const safe = href => isValidLink(href) && !passedThroughSpans(href).some(([start, end]) => href.slice(start, end).includes('"'))
    const tokens = scan(value)
    if (!tokens.length) return web && !/\s/.test(value) && safe(value) ? { href: value, parts: [] } : null
    const refuse = () => { code.removedLinksCount++; listOnce(code.removedLinks, short(value)); return null }
    // A tag that could print a script address is the ESP's to run, but Builder doesn't keep one.
    if (tokens.some(token => token.kind === 'logic' || token.asText) || /(?:javascript|vbscript)\s*:/i.test(value)) return refuse()
    let href = ''
    let last = 0
    const parts = []
    for (const token of tokens) {
      const between = value.slice(last, token.start)
      const part = attributeTag(tagPart(token))
      if (/\s/.test(between) || !part) return refuse()
      href += between + part.tag
      parts.push(part)
      last = token.end
    }
    if (/\s/.test(value.slice(last))) return refuse()
    href += value.slice(last)
    return safe(finish(href, false)) ? { href, parts } : refuse()
  }

  /** Alt text: logic removed, tags kept, and no straight double quote left where escapeHtml won't escape it. */
  function altFor(raw) {
    const value = String(raw || '').replace(CONTROL, '')
    const tokens = scan(value)
    pairLogic(tokens).pieces.forEach(logicPiece)
    const markup = segment => replaceTags(segment, '')
    let text = ''
    let last = 0
    const parts = []
    for (const token of tokens) {
      text += markup(value.slice(last, token.start))
      if (token.kind === 'logic') text += token.role === 'branch' ? ' ' : ''
      else {
        const part = attributeTag(tagPart(token)) || { ...tagPart(token), tag: token.text.replace(/"/g, '”') }
        parts.push(part)
        text += part.tag ?? part.text
      }
      last = token.end
    }
    text += markup(value.slice(last))
    countParts(parts)
    const alt = finish(text.replace(/\s+/g, ' ').trim())
    return replacePassedThrough(alt, span => span.includes("'") ? span.replace(/"/g, '”') : span.replace(/"/g, "'"))
  }

  // 1. The visible content in source order: text with its inline marks, block boundaries, line breaks, images.
  const items = []
  const esi = []
  function walk(node, marks = []) {
    if (node.text !== undefined) { items.push({ text: node.text.replace(CONTROL, ''), marks }); return }
    if (OMIT.has(node.tag)) { report.removedElements++; return }
    if (hidden(node)) { report.hiddenElements++; return }
    const esiElement = node.tag.startsWith('esi:')
    if (esiElement && ESI_PIECES[node.tag]) esi.push({ what: ESI_PIECES[node.tag], text: `<${node.tag}>` })
    if (!KNOWN.has(node.tag) && !esiElement) report.unknownElements++
    if (node.tag === 'table') report.tablesFlattened++
    const boundary = BOUNDARY.has(node.tag)
    if (boundary) items.push({ flush: true })
    if (node.tag === 'img') {
      const dimensions = ['width', 'height'].map(k => node.attrs[k] || styleValue(node.attrs.style, k))
      if (dimensions.some(d => /^\d+(?:\.\d+)?(?:px)?$/.test(d) && parseFloat(d) <= 1)) { report.trackingImagesRemoved++; return }
      items.push({ image: node.attrs, marks })
      return
    }
    if (node.tag === 'br') { items.push({ br: true }); return }
    let next = marks
    if (FORMATTING[node.tag]) next = [...marks, { open: `<${FORMATTING[node.tag]}>`, close: `</${FORMATTING[node.tag]}>` }]
    if (node.tag === 'a') {
      const link = linkFor(node.attrs.href)
      if (link) next = [...marks.filter(m => !m.href), { open: `<a href="${escapeHtml(link.href)}">`, close: '</a>', href: link.href, parts: link.parts }]
      else report.linksRemoved++
    }
    node.children.forEach(child => walk(child, next))
    if (boundary) items.push({ flush: true })
  }
  walk(root)

  // 2. Each run of text between boundaries is scanned as one string, so a tag split by inline markup is still
  // one tag. Positions are global; an image or boundary sits at the position where it falls.
  const tokens = []
  let offset = 0
  let run = null
  const runs = []
  for (const item of items) {
    if (item.text === undefined) { item.at = offset; run = null; continue }
    if (!run) runs.push(run = { start: offset, text: '' })
    item.start = offset
    run.text += item.text
    offset += item.text.length
    item.end = offset
  }
  for (const { start, text } of runs) for (const token of scan(text)) tokens.push({ ...token, start: token.start + start, end: token.end + start })

  // 3. A template comment hides what it wraps; the rest of the logic is removed, its content kept.
  const { hidden: comments } = pairLogic(tokens.filter(token => token.hides || (token.role === 'close' && token.family === 'liquid' && token.name === 'comment')))
  const inComment = (start, end = start) => comments.some(([from, to]) => start >= from && end <= to)
  const shown = tokens.filter(token => !inComment(token.start, token.end))
  pairLogic(shown).pieces.forEach(logicPiece)
  esi.forEach(logicPiece)
  // An alternative (else, elsif, when) becomes a space, so two branches' copy doesn't run together.
  const edits = [
    ...comments.filter(([from, to]) => to > from).map(([start, end]) => ({ start, end, parts: [] })),
    ...shown.map(token => ({ start: token.start, end: token.end, parts: token.kind === 'logic' ? (token.role === 'branch' ? [{ text: ' ' }] : []) : [tagPart(token)] })),
  ].sort((a, b) => a.start - b.start)
  let e = 0
  for (const item of items) {
    if (item.text === undefined) { if (item.image && inComment(item.at)) item.dropped = true; continue }
    while (e < edits.length && edits[e].end <= item.start) e++
    const parts = []
    let at = item.start
    for (let k = e; k < edits.length && edits[k].start < item.end; k++) {
      const edit = edits[k]
      if (edit.start > at) parts.push({ text: item.text.slice(at - item.start, edit.start - item.start) })
      // A construct split across inline markup is written where it starts.
      if (edit.start >= item.start) parts.push(...edit.parts)
      at = Math.max(at, Math.min(edit.end, item.end))
    }
    if (at < item.end) parts.push({ text: item.text.slice(at - item.start) })
    item.parts = parts
  }

  // 4. Blocks, as before: text with safe inline formatting and links, images as placeholders.
  let body = ''
  let bodyLength = 0
  let hasText = false
  function add(component, fields) {
    if (blocks.length >= MAX_BLOCKS) throw new OwnEmailError(422, 'This email creates more than 100 editable blocks. Import a shorter email; no partial email has been saved.')
    const result = validateBlock(component, fields, seed.tokens)
    if (result.errors.length) throw new OwnEmailError(422, 'Some imported content exceeds the editable field limits. Shorten the copy or image descriptions and try again.')
    blocks.push({ id: `import_${blocks.length + 1}`, component: component.key, version: component.version, fields })
  }
  function flush() {
    if (hasText) add(textComponent, { body: finish(body.trim()) })
    body = ''; bodyLength = 0; hasText = false
  }
  function copy(parts, marks) {
    let html = ''
    let length = 0
    let visible = false
    for (const part of parts) {
      const value = part.tag !== undefined ? part.tag.replace(/[\t\n\r\f]/g, ' ') : part.text.replace(/\s+/g, ' ')
      if (!value) continue
      const text = html.endsWith(' ') && part.tag === undefined ? value.replace(/^ /, '') : value
      length += text.length
      visible ||= part.tag !== undefined || Boolean(text.trim())
      // A kept tag goes in as written: it has no < or > (those are shown as text), and its quotes are harmless in text.
      html += part.tag !== undefined ? text.replace(/&/g, '&amp;') : escapeHtml(text)
    }
    if (!html) return
    countParts(parts)
    marks.forEach(mark => mark.parts && countParts(mark.parts))
    bodyLength += length
    if (bodyLength > MAX_TEXT) throw new OwnEmailError(422, 'A text section is longer than 4,000 characters. Split it into shorter paragraphs in the source and try again; no partial email has been saved.')
    hasText ||= visible
    body += marks.map(m => m.open).join('') + html + [...marks].reverse().map(m => m.close).join('')
  }
  for (const item of items) {
    if (item.flush) flush()
    else if (item.br) { body += '<br />'; bodyLength++ }
    else if (item.image) {
      if (item.dropped) continue
      flush()
      const alt = altFor(item.image.alt)
      if (alt.length > 1000) throw new OwnEmailError(422, 'An image description is too long. Shorten its alt text to 1,000 characters or fewer.')
      const mark = [...item.marks].reverse().find(m => m.href)
      if (mark) countParts(mark.parts)
      const link = mark && finish(mark.href)
      // Images on a host the caller trusts (Email Love's own library) are kept; any other becomes a placeholder.
      const kept = keepImage(item.image.src)
      const image = kept ? { src: kept, alt, ...(alt ? {} : { decorative: true }) } : { src: placeholder, alt: alt || 'Replace this placeholder with your image and alt text' }
      add(imageComponent, { image, ...(link ? { image_link: link } : {}) })
      if (!kept) report.imagesToReplace++
    } else copy(item.parts, item.marks)
  }
  flush()
  if (!blocks.length) throw new OwnEmailError(422, 'No visible email content was found. Export a static HTML email containing readable text or images.')
  report.importedBlocks = blocks.length
  // What happened to the email's merge tags and logic comes first: it's the part the person can't see in the preview.
  code.note = templateNote(code)
  if (code.note) report.warnings.push(code.note)
  report.warnings.push('This is a content import, not a visual copy. Layout, columns, colors, fonts and CSS are replaced by the starter design system. Review every block before using it.')
  report.warnings.push('Subject and preheader are blank. Add them before exporting; check footer details and unsubscribe links for your sending platform.')
  if (report.commentsRemoved) report.warnings.push(`${report.commentsRemoved} HTML comment(s), including any conditional Outlook markup, were omitted.`)
  if (report.unknownElements) report.warnings.push(`${report.unknownElements} unsupported element wrapper(s) were removed; their readable content was retained. Review their meaning and layout.`)
  if (report.tablesFlattened) report.warnings.push(`${report.tablesFlattened} table(s) were flattened into blocks in source order. Columns and complex table layouts need rebuilding.`)
  if (report.imagesToReplace) report.warnings.push(`${report.imagesToReplace} image(s) use safe placeholders. Replace them with your own hosted assets; original image URLs were not fetched or saved.`)
  if (report.removedElements) report.warnings.push(`${report.removedElements} unsupported or non-content element(s), including head content, scripts, styles or forms, were removed.`)
  if (report.hiddenElements) report.warnings.push(`${report.hiddenElements} hidden or preheader region(s) were skipped. CSS-only visibility cannot be reproduced; review the imported content.`)
  if (report.trackingImagesRemoved) report.warnings.push(`${report.trackingImagesRemoved} tracking-size image(s) were omitted.`)
  if (report.linksRemoved) report.warnings.push(`${report.linksRemoved} unsupported or missing link destination(s) were removed; their visible copy was kept.`)
  return {
    name: importedName,
    document: { format: 'eds-email/1', subject: '', preheader: '', blocks },
    report,
    source: { type: 'own-email-html', sha256: createHash('sha256').update(html).digest('hex'), bytes, importerVersion: IMPORTER_VERSION },
  }
}

// The same reading of an email's HTML for rebuilding it into a design system (emailSections.js).
export { parse as parseEmailHtml, hidden as hiddenEmailElement, OMIT as OMITTED_EMAIL_ELEMENTS }
