import { layoutColumns } from './layoutContent.js'
import { rowTextPlain } from './richText.js'
import { CONTENT_LABELS } from '../../../../../core/src/edsContent.mjs'

const key = (...parts) => JSON.stringify(parts)
const own = (object, name) => Object.prototype.hasOwnProperty.call(object || {}, name)
const record = value => value && typeof value === 'object' && !Array.isArray(value)
const words = value => typeof value === 'string' ? rowTextPlain(value).replace(/\s+/g, ' ').trim() : ''
const labelFor = name => String(name || '').replace(/_/g, ' ').replace(/^./, letter => letter.toUpperCase())
const valueOf = (values, field) => own(values, field.key) && values[field.key] !== undefined ? values[field.key] : field.default

export function contentLayerLabel(item) {
  const kind = CONTENT_LABELS[item?.kind] || labelFor(item?.kind || 'content')
  const text = item?.kind === 'text' ? words(item.text) : item?.kind === 'button' ? words(item.label) : item?.kind === 'image' ? words(item.image?.alt) : ''
  return text ? `${kind} · ${text}` : kind
}

function schemaFields(fields, values, blockId, isLocked, inheritedLock = false, prefix = '', identity = [], depth = 0) {
  if (!Array.isArray(fields) || depth > 3) return []
  return fields.filter(field => typeof field?.key === 'string' && field.key).map(field => {
    const path = prefix ? `${prefix}.${field.key}` : field.key
    const value = valueOf(values, field)
    const label = field.label || labelFor(field.key)
    const locked = inheritedLock || isLocked(field)
    const node = { id: key('field', blockId, ...identity, field.key), blockId, path, label, kind: field.type || 'field', locked, children: [] }
    if (field.type === 'list' && Array.isArray(value)) {
      const ids = value.map(item => record(item) && typeof item.id === 'string' && item.id ? item.id : null)
      node.children = value.map((item, index) => {
        // Custom schemas do not promise item IDs. Only use a supplied ID when unique;
        // otherwise retain the real schema index rather than claiming a Figma identity.
        const identityPart = ids[index] && ids.indexOf(ids[index]) === ids.lastIndexOf(ids[index]) ? `id:${ids[index]}` : `index:${index}`
        const itemPath = `${path}[${index}]`
        return { id: key('list-item', blockId, ...identity, field.key, identityPart), blockId, path: itemPath, label: `${label} ${index + 1}`, kind: 'item', locked,
          children: schemaFields(field.item_fields, record(item) ? item : {}, blockId, isLocked, locked, itemPath, [...identity, field.key, identityPart], depth + 1) }
      })
    }
    return node
  })
}

/** Canonical content hierarchy only. Figma source IDs/properties are not a saved layer tree. */
export function buildLayerTree(blocks = [], componentFor = () => null, capabilities = null) {
  const isLocked = field => capabilities ? !capabilities.canEditField(field) : !!(field?.locked || field?.componentLocked)
  return { id: 'body', blockId: null, path: null, label: 'Body', kind: 'body', locked: capabilities?.canEditDocument === false, children: blocks.map((block, index) => {
    const component = componentFor(block)
    const columns = layoutColumns(component, block.fields)
    const row = { id: key('block', block.id), blockId: block.id, path: null, label: component?.name || block.component || `Component ${index + 1}`, kind: columns.length ? 'row' : 'component', locked: (component?.editing?.locked === true) || capabilities?.canChangeLayout === false, children: [] }
    const contentNode = (item, itemIndex, columnPath, locked) => {
      const path = `${columnPath}[${itemIndex}]`
      return {
        id: key('content', block.id, item.id), blockId: block.id, path, label: contentLayerLabel(item), kind: item.kind, locked,
        children: item.kind !== 'nested' ? [] : item.content.columns.map((column, index) => ({
          id: key('nested-column', block.id, column.id), blockId: block.id, path: `${path}.content.columns[${index}].items`, label: `Column ${index + 1}`, kind: 'column', locked,
          children: column.items.map((child, childIndex) => contentNode(child, childIndex, `${path}.content.columns[${index}].items`, locked)),
        })),
      }
    }
    row.children = columns.length ? columns.map((column, columnIndex) => ({
      id: key('column', block.id, column.key), blockId: block.id, path: column.key, label: `Column ${columnIndex + 1}`, kind: 'column', locked: (component?.editing?.locked === true) || isLocked(column.field),
      children: column.items.map((item, itemIndex) => contentNode(item, itemIndex, column.key, (component?.editing?.locked === true) || isLocked(column.field))),
    })) : schemaFields(component?.fields, block.fields || {}, block.id, isLocked, (component?.editing?.locked === true))
    return row
  }) }
}

export function flattenLayerTree(tree, collapsed = new Set()) {
  const result = []
  function walk(node, ancestors) {
    result.push({ ...node, ancestors, depth: ancestors.length })
    if (!collapsed.has(node.id)) node.children.forEach(child => walk(child, [...ancestors, node.id]))
  }
  walk(tree, [])
  return result
}

/** Field paths from canvas annotations resolve to their nearest real layer. */
export function selectedLayer(tree, selected, focusPath) {
  if (selected == null) return tree
  const row = tree.children.find(node => node.blockId === selected)
  if (!row) return null
  if (!focusPath) return row
  return flattenLayerTree(row).filter(node => node.path && (focusPath === node.path || focusPath.startsWith(`${node.path}.`) || focusPath.startsWith(`${node.path}[`)))
    .sort((a, b) => b.path.length - a.path.length)[0] || row
}
