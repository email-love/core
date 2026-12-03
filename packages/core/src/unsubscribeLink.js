/**
 * Unsubscribe words in imported and rebuilt emails link to https://unsubscribe.com, the export's placeholder.
 * The export turns that address into the destination's own unsubscribe tag, whatever the link says
 * (emailExport/exportSteps.js). A merge tag someone wrote stays: it's already the destination's own link. So does an
 * address, here: the one a sent email has for its subscriber is replaced by emailRecipient.js, which reads it first.
 */
import { isValidLink } from './validate.js'

export const UNSUBSCRIBE_PLACEHOLDER = 'https://unsubscribe.com'

// Longer than this and it isn't a link worded unsubscribe; these limits keep a hostile email from making this slow.
const MAX_LINK = 1000
const MAX_BLOCK = 20000

const TEMPLATE_TAG = /\{\{[\s\S]*?\}\}|\{%[\s\S]*?%\}|\*\|[\s\S]*?\|\*|%%[\s\S]*?%%|<%[\s\S]*?%>|\[\[[\s\S]*?\]\]/g
const HAS_TEMPLATE_TAG = new RegExp(TEMPLATE_TAG.source)
const UNSUBSCRIBE = /\bunsubscribe\b/i
const OPT_OUT = /^opt[\s-]?out[.!]?$/i
// "Manage preferences or unsubscribe" goes to a preference page; the export keeps the two apart too.
const PREFERENCES = /preference/i
const HERE = /^(?:please\s+)?(?:click\s+)?(?:here|this link)[.!]?$/i
const ALT = /\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/gi
const HREF = /(^|\s)href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i

const words = html => String(html).replace(/<[^>]*>/g, ' ').replace(TEMPLATE_TAG, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim()
const altText = html => [...String(html).matchAll(ALT)].map(m => m[1] ?? m[2]).join(' ')
const saysUnsubscribe = text => !PREFERENCES.test(text) && (UNSUBSCRIBE.test(text) || OPT_OUT.test(text))

/** A link worded unsubscribe, or "click here" straight after a sentence that says unsubscribe. */
export function isUnsubscribeLink(inner, before = '') {
  const text = words(inner) || altText(inner)
  if (saysUnsubscribe(text)) return true
  if (!HERE.test(text)) return false
  const sentence = words(before).split(/[.!?]\s/).pop()
  return UNSUBSCRIBE.test(sentence) && !PREFERENCES.test(sentence)
}

/** The address to write, or null to keep the one it has. */
function replacement(href) {
  const value = String(href ?? '').trim()
  return isValidLink(value) || HAS_TEMPLATE_TAG.test(value) ? null : UNSUBSCRIBE_PLACEHOLDER
}

/** Points the unsubscribe links in this HTML that have no address at the placeholder. Anything else is returned as written. */
export function pointUnsubscribeLinks(html) {
  const open = /<a(?=[\s>])/gi, closing = /<\/a(?=[\s>])/gi
  let out = '', from = 0, found = false, match
  while ((match = open.exec(html))) {
    const opened = html.indexOf('>', match.index)
    if (opened < 0) break
    closing.lastIndex = opened
    const closed = closing.exec(html)
    if (!closed) break
    open.lastIndex = closed.index
    if (closed.index - opened > MAX_LINK) continue
    if (!isUnsubscribeLink(html.slice(opened + 1, closed.index), html.slice(Math.max(0, match.index - 200), match.index))) continue
    found = true
    const attrs = html.slice(match.index + 2, opened)
    const href = HREF.exec(attrs)
    const next = replacement(href ? href[2] ?? href[3] ?? href[4] : '')
    if (next === null) continue
    const written = `href="${next}"`
    out += html.slice(from, match.index) + '<a' + (href ? attrs.replace(HREF, `$1${written}`) : ` ${written}${attrs}`) + '>'
    from = opened + 1
  }
  return { html: from ? out + html.slice(from) : html, found }
}

/** Is this offset inside a link, a tag or a merge tag? {% unsubscribe %} has to stay whole. */
function insideMarkup(html, at) {
  const opens = (open, close) => html.lastIndexOf(open, at) > html.lastIndexOf(close, at)
  if (opens('<a', '</a') || opens('<', '>') || opens('{{', '}}') || opens('{%', '%}') || opens('*|', '|*') || opens('[[', ']]')) return true
  return html.lastIndexOf('%%', at) >= 0 && html.indexOf('%%', at) >= 0
}

/** For one block of text: its unsubscribe links, or if it has none, links the first plain word "unsubscribe" in it. */
export function linkUnsubscribeWords(html) {
  if (typeof html !== 'string' || !UNSUBSCRIBE.test(html) && !/<a(?=[\s>])/i.test(html)) return html
  const pointed = pointUnsubscribeLinks(html)
  if (pointed.found || pointed.html.length > MAX_BLOCK) return pointed.html
  for (const match of pointed.html.matchAll(/\bunsubscribe\b/gi)) {
    if (insideMarkup(pointed.html, match.index)) continue
    const end = match.index + match[0].length
    return `${pointed.html.slice(0, match.index)}<a href="${UNSUBSCRIBE_PLACEHOLDER}" style="color:inherit;text-decoration:underline;">${match[0]}</a>${pointed.html.slice(end)}`
  }
  return pointed.html
}

/** A button's address: the placeholder when it says unsubscribe and has no usable address of its own. */
export function unsubscribeButtonHref(label, href) {
  if (!saysUnsubscribe(words(label))) return href
  return replacement(href) ?? href
}
