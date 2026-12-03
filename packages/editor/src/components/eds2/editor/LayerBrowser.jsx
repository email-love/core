import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Box, ChevronRight, ChevronsDownUp, ChevronsUpDown, Columns2, Code2, Share2, Table2, Zap, Image, Layers, Link, List, Lock, Mail, Minus, MousePointer2, Rows3, SlidersHorizontal, Type, UnfoldVertical, GalleryHorizontal, ListCollapse, Menu, Search, MoreHorizontal } from 'lucide-react'
import { buildLayerTree, flattenLayerTree, selectedLayer } from './editorLayerTree.js'
import { BlockIcon } from './blockIcon.js'
import './layer-browser.css'

const icons = { body: Mail, row: Rows3, component: Box, column: Columns2, text: Type, rich_text: Type, image: Image, button: MousePointer2, divider: Minus, spacer: UnfoldVertical, list: List, item: Box, link: Link, social: Share2, table: Table2, carousel: GalleryHorizontal, product_feed: GalleryHorizontal, accordion: ListCollapse, navbar: Menu, nested: Rows3, html: Code2, zembula: Zap }

export default function LayerBrowser({ blocks = [], componentFor, selected = null, focusPath = null, onSelect, capabilities = null, name = 'Email', actionsFor = null, active = true }) {
  const tree = useMemo(() => buildLayerTree(blocks, componentFor, capabilities), [blocks, componentFor, capabilities])
  const all = useMemo(() => flattenLayerTree(tree), [tree])
  const selectedNode = selectedLayer(tree, selected, focusPath)
  const activeId = selectedNode?.id
  const ancestors = all.find(node => node.id === activeId)?.ancestors || []
  const ancestryKey = JSON.stringify(ancestors)
  // New components start folded, including components added after the panel opened.
  const [expanded, setExpanded] = useState(() => new Map())
  const openByDefault = id => !tree.children.some(node => node.id === id)
  const isExpanded = id => expanded.get(id) ?? openByDefault(id)
  const collapsed = new Set(all.filter(node => node.children.length && !isExpanded(node.id)).map(node => node.id))
  const [search, setSearch] = useState('')
  const query = search.trim().toLowerCase()
  const matches = new Set(all.filter(node => node.label.toLowerCase().includes(query)).flatMap(node => [node.id, ...node.ancestors]))
  const [menu, setMenu] = useState(null)
  const menuRoot = useRef(null)
  const [focused, setFocused] = useState(activeId || 'body')
  const elements = useRef(new Map())
  const typeahead = useRef({ value: '', time: 0 })
  const prefix = useId()
  const visible = query ? all.filter(node => matches.has(node.id)) : flattenLayerTree(tree, collapsed)
  const tabStop = visible.some(node => node.id === focused) ? focused : [...ancestors].reverse().find(id => visible.some(node => node.id === id)) || visible[0]?.id

  useEffect(() => {
    setFocused(activeId || 'body')
    setSearch('')
    const parents = JSON.parse(ancestryKey)
    setExpanded(previous => {
      if (parents.every(id => previous.get(id) ?? openByDefault(id))) return previous
      const next = new Map(previous)
      parents.forEach(id => next.set(id, true))
      return next
    })
  }, [activeId, ancestryKey])

  useEffect(() => {
    if (active) elements.current.get(activeId)?.scrollIntoView?.({ block: 'nearest' })
  }, [activeId, expanded, active])

  useEffect(() => {
    if (!menu) return
    const close = event => { if (event.key === 'Escape' || (event.type === 'pointerdown' && !menuRoot.current?.contains(event.target))) setMenu(null) }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close) }
  }, [menu])
  useEffect(() => { setMenu(null) }, [active, selected, focusPath, blocks])

  const toggle = id => setExpanded(previous => {
    const next = new Map(previous)
    next.set(id, !isExpanded(id))
    return next
  })
  const choose = node => {
    setFocused(node.id)
    onSelect?.(node.blockId, node.path)
  }
  const moveFocus = id => { if (id) { setFocused(id); elements.current.get(id)?.focus() } }
  const onKeyDown = (event, node) => {
    if (event.target && event.target !== event.currentTarget) return
    const index = visible.findIndex(item => item.id === node.id)
    if (event.key === 'ArrowDown') moveFocus(visible[Math.min(index + 1, visible.length - 1)]?.id)
    else if (event.key === 'ArrowUp') moveFocus(visible[Math.max(index - 1, 0)]?.id)
    else if (event.key === 'Home') moveFocus(visible[0]?.id)
    else if (event.key === 'End') moveFocus(visible.at(-1)?.id)
    else if (event.key === 'ArrowRight') {
      if (node.children.length && collapsed.has(node.id)) toggle(node.id)
      else moveFocus(node.children[0]?.id)
    } else if (event.key === 'ArrowLeft') {
      if (node.children.length && !collapsed.has(node.id)) toggle(node.id)
      else moveFocus(visible[index]?.ancestors.at(-1))
    } else if (event.key === 'Enter' || event.key === ' ') choose(node)
    else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = Date.now()
      typeahead.current = { value: (now - typeahead.current.time < 700 ? typeahead.current.value : '') + event.key.toLowerCase(), time: now }
      const search = [...visible.slice(index + 1), ...visible.slice(0, index + 1)]
      moveFocus(search.find(item => item.label.toLowerCase().startsWith(typeahead.current.value))?.id)
    } else return
    event.preventDefault()
    event.stopPropagation()
  }

  const renderNode = (node, depth = 0) => {
    const Icon = icons[node.kind] || SlidersHorizontal
    const expandable = node.children.length > 0
    if (query && !matches.has(node.id)) return null
    const expanded = !!query || !collapsed.has(node.id)
    const actions = actionsFor?.(node) || []
    const isActive = node.id === activeId
    const ancestor = ancestors.includes(node.id)
    const labelId = `${prefix}-${encodeURIComponent(node.id)}`
    return <div key={node.id} role="treeitem" aria-labelledby={labelId} aria-selected={isActive} aria-expanded={expandable ? expanded : undefined} aria-level={depth + 1}
      tabIndex={tabStop === node.id ? 0 : -1} ref={element => { if (element) elements.current.set(node.id, element); else elements.current.delete(node.id) }}
      className="eds-layer-node" data-layer-id={node.id} data-layer-path={node.path || undefined} onKeyDown={event => onKeyDown(event, node)}
      onFocus={event => { if (event.target === event.currentTarget) setFocused(node.id) }}>
      <div className={`eds-layer-row${isActive ? ' is-selected' : ''}${ancestor ? ' is-ancestor' : ''}`} style={{ paddingLeft: 8 + depth * 16 }} onClick={() => { choose(node); elements.current.get(node.id)?.focus() }}>
        {expandable ? <button type="button" tabIndex={-1} className="eds-layer-disclosure" aria-label={`${expanded ? 'Collapse' : 'Expand'} ${node.kind === 'body' ? 'Wrapper' : node.label}`} onClick={event => { event.stopPropagation(); toggle(node.id); moveFocus(node.id) }}><ChevronRight size={13} className={expanded ? 'is-expanded' : ''} /></button> : <span className="eds-layer-disclosure-space" />}
        {node.kind === 'component' ? <BlockIcon className="eds-layer-icon" size={15} />
          : node.kind === 'row' ? <BlockIcon row className="eds-layer-icon" size={15} columns={node.children.filter(child => child.kind === 'column').length || 1} />
          : <Icon className="eds-layer-icon" size={15} aria-hidden="true" />}
        <span id={labelId} className="eds-layer-label" title={node.kind === 'body' ? name : node.label}>{node.kind === 'body' ? 'Wrapper' : node.label}</span>
        {node.locked && <Lock size={12} className="eds-layer-lock" aria-label="Locked" />}
        {actions.length > 0 && <div className="eds-layer-actions" ref={menu === node.id ? menuRoot : null} onClick={event => event.stopPropagation()}>
          <button type="button" aria-label={`More actions for ${node.label}`} aria-haspopup="menu" aria-expanded={menu === node.id} onClick={() => setMenu(menu === node.id ? null : node.id)}><MoreHorizontal size={15} /></button>
          {menu === node.id && <div className="eds-layer-menu" role="menu" aria-label={`${node.label} actions`}>{actions.map(action => <button key={action.label} type="button" role="menuitem" disabled={action.disabled} className={action.danger ? 'is-danger' : undefined} onClick={() => { if (!action.disabled) { setMenu(null); action.run() } }}>{action.label}</button>)}</div>}
        </div>}
      </div>
      {expandable && expanded && <div role="group">{node.children.map(child => renderNode(child, depth + 1))}</div>}
    </div>
  }

  return <section className="eds-layer-browser" aria-label="Layers">
    <label className="cc-left-search"><Search size={13} aria-hidden="true" /><input type="search" placeholder="Search layers" aria-label="Search layers" value={search} onChange={event => setSearch(event.target.value)} /></label>
    <header className="eds-layer-browser-header"><h2><Layers size={16} aria-hidden="true" />Layer Browser</h2><div className="eds-layer-browser-actions">
      <button type="button" aria-label="Expand all layers" title="Expand all layers" onClick={() => setExpanded(new Map(all.filter(node => node.children.length).map(node => [node.id, true])))}><ChevronsUpDown size={15} /></button>
      <button type="button" aria-label="Collapse all layers" title="Collapse all layers" onClick={() => { setExpanded(new Map()); setFocused('body') }}><ChevronsDownUp size={15} /></button>
    </div></header>
    <div className="eds-layer-tree-scroll"><div role="tree" aria-label="Email layers" className="eds-layer-tree">{renderNode(tree)}</div>
      {query && !matches.size && <p className="eds-layer-empty">No matching layers.</p>}
      {!blocks.length && <p className="eds-layer-empty">Add a row or component to start your email.</p>}
    </div>
  </section>
}
