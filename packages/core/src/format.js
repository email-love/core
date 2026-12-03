/**
 * Is this a design system Core can render? Checks the shape of the tokens, the components and their fields (FORMAT.md),
 * then each component's template as the Builder does when one is created or edited (render.js lintComponent).
 */
import { lintComponent } from './render.js'
import mjml2html from './safeMjml.js'
import { componentProblems, TEMPLATE_START } from './components.js'

export { FIELD_TYPES, CATEGORIES, componentProblems, addComponents } from './components.js'

const record = value => !!value && typeof value === 'object' && !Array.isArray(value)
const words = value => typeof value === 'string' && value.trim() !== ''

/**
 * `{ ok, problems: [{ component, message }] }`: everything wrong with a design system ({ tokens, components }), each with
 * the component's key (null for the design system itself). A component whose shape is wrong isn't rendered.
 */
export async function checkDesignSystem(designSystem) {
  const problems = [], add = (component, message) => problems.push({ component, message })
  const { tokens, components } = record(designSystem) ? designSystem : {}
  if (!record(tokens)) add(null, 'tokens must be an object')
  if (!Array.isArray(components)) add(null, 'components must be a list')
  const keys = new Set()
  for (const [index, component] of (Array.isArray(components) ? components : []).entries()) {
    if (!record(component) || !words(component.key)) { add(null, `components[${index}] needs a key`); continue }
    if (keys.has(component.key)) add(component.key, 'this key is there twice')
    keys.add(component.key)
    // Its MJML check below names a template's opening itself.
    const shape = componentProblems(component).filter(message => message !== TEMPLATE_START)
    shape.forEach(message => add(component.key, message))
    if (shape.length || !record(tokens)) continue
    try { (await lintComponent(component, tokens, { mjml2html })).issues.forEach(message => add(component.key, message)) }
    catch (error) { add(component.key, `Its template can't be rendered: ${error?.message || error}`) }
  }
  return { ok: problems.length === 0, problems }
}
