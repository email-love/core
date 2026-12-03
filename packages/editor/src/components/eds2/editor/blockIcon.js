import { createElement as h } from 'react'

/**
 * A block's mark in the email's lists (EmailOutline, Layers): a purple diamond for a component, in Figma's component purple
 * as the canvas selects one, and a blue box split by its columns for a row.
 */
export function BlockIcon({ row = false, columns = 1, size = 12, className }) {
  const base = { className, width: size, height: size, viewBox: '0 0 24 24', fill: 'none', strokeWidth: 2, strokeLinejoin: 'round', 'aria-hidden': 'true' }
  if (!row) return h('svg', { ...base, stroke: '#9747FF' }, h('path', { d: 'M12 2 7 7l5 5 5-5Z' }), h('path', { d: 'm12 12-5 5 5 5 5-5Z' }))
  const count = Math.max(1, Math.min(Number(columns) || 1, 6))
  return h('svg', { ...base, stroke: '#18A0FB', strokeLinecap: 'round' }, h('rect', { width: 18, height: 18, x: 3, y: 3, rx: 2 }),
    ...Array.from({ length: count - 1 }, (_, i) => { const x = 3 + 18 * (i + 1) / count; return h('path', { key: i, d: `M${x} 3v18` }) }))
}
