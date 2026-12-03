import { useRef } from 'react'

// A slim vertical icon rail of tabs on the left of a panel (as in Figma or Beefree): one button per
// section, its name as the tooltip and label. Up and Down (or Home and End) move to the next section
// and open it; Tab leaves the rail. The panel it controls is `${id}-panel`, named by its tab.
// items: [{ key, label, Icon }]
export const railTabId = (id, key) => `${id}-tab-${key}`

export default function PanelRail({ id, label, items, value, onChange }) {
  const buttons = useRef([])
  const current = Math.max(0, items.findIndex(item => item.key === value))
  const keyDown = (event, at) => {
    const target = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: items.length - 1 }[event.key]
    if (target === undefined) return
    event.preventDefault()
    const next = (target + items.length) % items.length
    onChange(items[next].key)
    buttons.current[next]?.focus()
  }
  return <div className="cc-rail" role="tablist" aria-label={label} aria-orientation="vertical">
    {items.map(({ key, label: name, Icon }, at) => <button key={key} ref={node => { buttons.current[at] = node }} type="button" role="tab"
      id={railTabId(id, key)} aria-controls={`${id}-panel`} aria-selected={key === value} aria-label={name} title={name}
      tabIndex={at === current ? 0 : -1} className={key === value ? 'is-on' : undefined}
      onClick={() => onChange(key)} onKeyDown={event => keyDown(event, at)}>
      <Icon size={18} aria-hidden="true" />
    </button>)}
  </div>
}
