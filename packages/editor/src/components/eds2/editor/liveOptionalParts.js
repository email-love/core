import { PART_CLASS, PART_OFF, SECTION_PARTS, componentProperties, partBlocks, partClassKeys, partShown, propertyShown } from '../../../../../core/src/edsOptionalParts.mjs'
import { blockAnnotationClass } from './canvasModules.js'

// A part or a block switched on or off shows so on the canvas and in the Mobile and Dark mode previews as soon as the
// switch is clicked (reported 17 Nov: the design was very slow to update after a toggle). The editor's render
// keeps a switched-off part's element, hidden by its class (backend services/eds2/optionalParts.js), and classes each
// element that can be switched with what decides it; here those classes are set for the section as it now is, on what's
// already drawn of it, until the server's render of it arrives with the same classes. Nothing saved or exported comes
// from here.

const applied = new WeakMap()

function restore(root) {
  for (const [element, had] of applied.get(root) || []) element.classList.toggle(PART_OFF, had)
  applied.delete(root)
}

const sameParts = (a, b) => JSON.stringify(a?.[SECTION_PARTS] || {}) === JSON.stringify(b?.[SECTION_PARTS] || {})

/** Whether an element its classes describe is in the section with these fields: its block shown, and one of its parts
 * (as the render decides it: optionalParts.js optionalRender); null when it can't be told. */
export function toggleShown(element, component, fields) {
  const { block, property, keys } = partClassKeys(element.classList)
  const byKey = new Map((component?.fields || []).map(field => [field.key, field]))
  if (property) {
    // A property the component no longer has: left as it was drawn.
    const own = componentProperties(component).find(item => item.key === property)
    if (!own) return null
    if (!propertyShown(own, fields)) return false
  }
  if (block) {
    // A block the component no longer has: left as it was drawn.
    if (!partBlocks(component).some(item => item.key === block)) return null
    if (fields?.[SECTION_PARTS]?.[block] === false) return false
  }
  if (!keys.length) return true
  return keys.some(key => byKey.has(key) && partShown(byKey.get(key), fields, component))
}

/**
 * Show and hide the switched parts in place (root: a preview's document, or the canvas's element for one section),
 * for each section whose parts changed since it was rendered (renderedDocument) and is otherwise the same component and
 * version. The previous changes are undone first, so undo, a newer render or a reset never leaves one behind.
 * → how many sections were changed
 */
export function projectOptionalParts(root, { document, renderedDocument, componentFor }) {
  if (!root) return 0
  restore(root)
  const rendered = new Map((renderedDocument?.blocks || []).map(block => [block.id, block]))
  const changed = new Map()
  let count = 0
  for (const block of document?.blocks || []) {
    const before = rendered.get(block.id)
    if (!before || before === block || sameParts(before.fields, block.fields)) continue
    const component = componentFor(block)
    if (!component || before.component !== block.component || before.version !== block.version) continue
    const selector = `.${blockAnnotationClass(block.id)}`
    const section = root.matches?.(selector) ? root : root.querySelector?.(selector)
    if (!section) continue
    let touched = false
    for (const element of [section, ...section.querySelectorAll(`.${PART_CLASS}`)]) {
      if (!element.classList.contains(PART_CLASS)) continue
      const shown = toggleShown(element, component, block.fields)
      if (shown === null) continue
      const hide = !shown, had = element.classList.contains(PART_OFF)
      if (hide === had) continue
      if (!changed.has(element)) changed.set(element, had)
      element.classList.toggle(PART_OFF, hide)
      touched = true
    }
    if (touched) count++
  }
  if (changed.size) applied.set(root, changed)
  return count
}
