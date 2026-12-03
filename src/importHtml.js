/**
 * An email's HTML → a document to edit, in a design system you give. Its words, links, pictures' places and merge tags
 * come across as text and image sections in order; its look doesn't. No AI and no server: the HTML is read as data and
 * never run or fetched (ownEmail.js). It refuses HTML over 256 KB.
 */
import { importOwnEmail } from './ownEmail.js'

/**
 * `{ name, document, report }`. designSystem: the starter, or one with its `ueds_basic_text` and `ueds_basic_image`.
 * The subject and preview text aren't in an email's HTML: give them, or add them before it's exported.
 * Every picture becomes the image component's placeholder, unless keepImage(src) gives an address to keep. report.warnings
 * says, in words, what was left out. Throws OwnEmailError (`status`) for HTML it can't take.
 */
export function importHtml(html, designSystem, { name, subject = '', preheader = '', keepImage } = {}) {
  const { name: named, document, report } = importOwnEmail({ html, name }, designSystem, { ...(keepImage ? { keepImage } : {}) })
  return { name: named, document: { subject, preheader, blocks: document.blocks }, report }
}
