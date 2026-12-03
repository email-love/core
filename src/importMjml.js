/**
 * An email's MJML → something to edit: the design system it shows (its tokens, and a component for each section) and a
 * document of those sections in order. No AI and no server: the converter reads what's written (converter.js).
 * Includes are refused, as they are when rendering (safeMjml.js).
 */
import { convertModules } from './converter.js'
import { plainWords } from './words.js'
import mjml2html from './safeMjml.js'

/**
 * `{ designSystem: { name, tokens, components }, document, problems: [{ component, message }] }`. The components keep the
 * email's words and pictures as their defaults, so the document starts with no fields of its own. A problem is what the
 * component check says (FORMAT.md): the component is there, to be put right.
 */
export async function importMjml(mjml, { name = 'Imported email', subject = '', preheader = '' } = {}) {
  const source = String(mjml ?? '')
  const { tokens, components, report } = await convertModules([{ mjml: source }], { mjml2html, preserveSourceContent: true, imported: true })
  // The email's own subject and preview text, where it says them, unless they're given.
  const said = tag => plainWords(new RegExp(`<${tag}\\b[^>]*>([^<]{0,1000})</${tag}>`).exec(source)?.[1] ?? '')
  return {
    designSystem: { name, tokens, components },
    document: {
      subject: subject || said('mj-title'), preheader: preheader || said('mj-preview'),
      blocks: components.map((component, index) => ({ id: `b${index + 1}`, component: component.key, version: component.version, fields: {} })),
    },
    problems: report.flatMap(entry => entry.issues.map(message => ({ component: entry.key, message }))),
  }
}
