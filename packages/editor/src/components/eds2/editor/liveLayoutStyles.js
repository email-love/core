import { layoutColumns, layoutTextCSS, normalizedLayoutTextStyle } from './layoutContent.js'
import { normalizeLayoutStyle } from './layoutStyle.js'
import { blockAnnotationClass } from './canvasModules.js'

const paddingKeys = ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft']
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const withoutStyles = ({ layout_style, ...fields }) => Object.fromEntries(Object.entries(fields).map(([key, value]) => [key,
  /^column_\d+$/.test(key) && Array.isArray(value) ? value.map(item => {
    if (!item || typeof item !== 'object') return item
    const { text_style, ...content } = item
    return content
  }) : value,
]))
const padding = (style, phone, item = false) => Object.fromEntries(paddingKeys.map((key, i) => [key, `${(phone ? style.phone?.[key] : undefined) ?? style[key] ?? (item ? i % 2 ? 16 : 12 : 0)}px`]))
const typography = (item, tokens, phone) => {
  const style = normalizedLayoutTextStyle(item)
  const button = item.kind === 'button'
  const css = {
    fontFamily: tokens.font?.body?.stack || [tokens.font?.body?.family, tokens.font?.body?.fallback].filter(Boolean).join(', ') || 'Arial, sans-serif',
    fontSize: `${(button ? tokens.button?.font_size : tokens.type?.body?.size) || 16}px`,
    lineHeight: button ? '1.2' : `${tokens.type?.body?.line_height || 24}px`,
    fontWeight: String(button ? tokens.button?.weight || 700 : tokens.type?.body?.weight || tokens.font?.body?.weight || 400),
    fontStyle: 'normal', textDecoration: 'none', letterSpacing: '0px', textAlign: 'left', direction: 'ltr',
    textTransform: button ? tokens.button?.transform || 'none' : 'none',
    color: button ? tokens.color?.button_text || '#ffffff' : tokens.color?.text || '#000000',
    ...layoutTextCSS(style, item.kind, tokens),
  }
  for (const key of paddingKeys) delete css[key]
  // Background/border and button contrast are resolved by the authoritative renderer.
  // Keep those treatments intact while projecting spacing and typography locally.
  delete css.backgroundColor; delete css.border
  if (phone && style.phone) for (const key of ['fontSize', 'lineHeight', 'textAlign']) {
    if (style.phone[key] !== undefined) css[key] = `${style.phone[key]}${key === 'fontSize' ? 'px' : ''}`
  }
  return css
}

/** Bounded style deltas, only for the same pinned canonical row and stable content. */
export function layoutStyleDeltas(document, renderedDocument, componentFor, tokens = {}, { phone = false, dark = false } = {}) {
  const changes = []
  const rendered = new Map((renderedDocument?.blocks || []).map(block => [block.id, block]))
  for (const block of document?.blocks || []) {
    const before = rendered.get(block.id), component = componentFor(block)
    if (!before || before.component !== block.component || before.version !== block.version || component?.localLayoutSupported !== true
      || component.key !== block.component || Number(component.version) !== Number(block.version)
      || !same(withoutStyles(before.fields || {}), withoutStyles(block.fields || {}))) continue
    const columns = layoutColumns(component, block.fields)
    if (!columns.length) continue
    const prior = normalizeLayoutStyle(before.fields?.layout_style, columns.length, tokens.layout?.width)
    const next = normalizeLayoutStyle(block.fields?.layout_style, columns.length, tokens.layout?.width)
    if (prior.errors.length || next.errors.length) continue
    const add = (target, oldCSS, newCSS) => {
      const styles = Object.fromEntries(Object.entries(newCSS).filter(([key, value]) => value !== oldCSS[key] && !(dark && key === 'color')))
      if (Object.keys(styles).length) changes.push({ blockId: block.id, ...target, styles })
    }
    add({ kind: 'row' }, padding(prior.value, phone), padding(next.value, phone))
    for (const [index, column] of columns.entries()) {
      const oldColumn = prior.value.columns?.[column.key] || {}, newColumn = next.value.columns?.[column.key] || {}
      add({ kind: 'column', column: index + 1 }, padding(oldColumn, false), padding(newColumn, false))
      for (const [itemIndex, item] of column.items.entries()) {
        if (!['text', 'button'].includes(item.kind)) continue
        const oldItem = before.fields[column.key]?.[itemIndex]
        if (!oldItem || oldItem.id !== item.id || same(oldItem.text_style, item.text_style)) continue
        const oldStyle = normalizedLayoutTextStyle(oldItem), newStyle = normalizedLayoutTextStyle(item)
        // Invalid metadata must remain on the server error path, never look accepted.
        if (!same(oldStyle, oldItem.text_style || {}) || !same(newStyle, item.text_style || {})) continue
        const target = { column: index + 1, item: itemIndex }
        add({ ...target, kind: 'item' }, padding(oldStyle, phone, true), padding(newStyle, phone, true))
        add({ ...target, kind: item.kind }, typography(oldItem, tokens, phone), typography(item, tokens, phone))
      }
    }
  }
  return changes
}

const applied = new WeakMap()
const cell = element => element?.querySelector(':scope > table > tbody > tr > td')

/** Patch the existing scriptless preview in place. No iframe reload, image reload or export changes. */
export function projectLayoutStyles(frameDocument, options) {
  if (!frameDocument?.body) return
  // Restore the server render first, so undo/reset/removal cannot leave stale styling.
  for (const [element, style] of applied.get(frameDocument) || []) {
    if (style === null) element.removeAttribute('style')
    else element.setAttribute('style', style)
  }
  const originals = new Map()
  const set = (element, styles) => {
    if (!element) return
    if (!originals.has(element)) originals.set(element, element.getAttribute('style'))
    for (const [key, value] of Object.entries(styles)) element.style.setProperty(key.replace(/[A-Z]/g, c => '-' + c.toLowerCase()), value, 'important')
  }
  for (const change of layoutStyleDeltas(options.document, options.renderedDocument, options.componentFor, options.tokens, options)) {
    const block = frameDocument.querySelector(`.${blockAnnotationClass(change.blockId)}`)
    if (!block) continue
    const column = block.querySelector(`.eds-layout-column-${change.column || 1}`)
    if (change.kind === 'row') {
      // Both house and MJML renders put columns (or the no-stack group) in the row cell.
      const group = column?.closest('.eds-layout-no-stack')
      const row = (group || column)?.parentElement
      if (row?.tagName === 'TD') set(row, change.styles)
    } else if (change.kind === 'column') set(cell(column), change.styles)
    else {
      const item = block.querySelector(`td.eds-layout-item-${change.column}-${change.item}`)
      if (change.kind === 'item') set(item, change.styles)
      else if (change.kind === 'text') set(item?.querySelector(':scope > div'), change.styles)
      else {
        const { textAlign, ...type } = change.styles
        set(item?.querySelector('a, p'), type)
        if (textAlign) {
          set(item, { textAlign })
          set(item?.querySelector(':scope > table'), { marginLeft: textAlign === 'left' ? '0' : 'auto', marginRight: textAlign === 'right' ? '0' : 'auto' })
        }
      }
    }
  }
  applied.set(frameDocument, originals)
}
