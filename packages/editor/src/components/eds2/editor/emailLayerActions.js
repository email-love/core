import { layoutContentColumns, layoutPathInfo } from './layoutContent.js'

/** The same operations as the canvas/inspector, addressed by the saved block and item. */
export function emailLayerActions(node, { blocks, componentFor, capabilities, onMove, onDuplicate, onRemove, onOperation, onCopyTo, onSaveComponent, onDetach, detaching, onDownloadImage, downloadingImage }) {
  const block = blocks.find(item => item.id === node.blockId)
  if (!block) return []
  const component = componentFor(block)
  if (node.path == null) {
    const index = blocks.indexOf(block)
    return [
      ...(capabilities.canChangeLayout ? [
        { label: 'Move up', disabled: index === 0, run: () => onMove(block.id, index - 1) },
        { label: 'Move down', disabled: index === blocks.length - 1, run: () => onMove(block.id, index + 1) },
        { label: 'Duplicate', disabled: !capabilities.canAddComponent(block.component), run: () => onDuplicate(block.id) },
        onCopyTo && { label: 'Copy to another email…', run: () => onCopyTo(block.id) },
        onSaveComponent && { label: 'Save as component…', run: () => onSaveComponent(block.id) },
        // A component's section as rows anyone can edit (never a layout row already, nor a component locked in Component Studio).
        onDetach && component && !/^ueds_layout_[1-6]$/.test(component.key) && component.editing?.locked !== true && { label: detaching === block.id ? 'Detaching…' : 'Detach component', disabled: !!detaching, run: () => onDetach(block.id) },
        { label: 'Delete', danger: true, run: () => onRemove(block.id) },
      ] : []),
      onDownloadImage && { label: 'Download as image', disabled: !!downloadingImage, run: () => onDownloadImage(block.id) },
    ].filter(Boolean)
  }
  const address = layoutPathInfo(node.path)
  if (!address || address.index === undefined || !capabilities.canChangeLayout || (component?.editing?.locked === true)) return []
  const column = layoutContentColumns(component, block.fields).find(item => item.key === address.column)
  const item = column?.items[address.index]
  if (!item || !capabilities.canEditField(column.field)) return []
  const move = toIndex => onOperation(block.id, { type: 'move', fromColumn: column.key, fromIndex: address.index, toColumn: column.key, toIndex, expectedFields: block.fields })
  return [
    { label: 'Move up', disabled: address.index === 0, run: () => move(address.index - 1) },
    { label: 'Move down', disabled: address.index === column.items.length - 1, run: () => move(address.index + 1) },
    { label: 'Duplicate', disabled: column.items.length >= 12, run: () => onOperation(block.id, { type: 'duplicate', column: column.key, index: address.index, expectedItem: item }) },
    { label: 'Delete', danger: true, run: () => onOperation(block.id, { type: 'remove', column: column.key, index: address.index, expectedItem: item }) },
  ]
}
