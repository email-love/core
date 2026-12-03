import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Monitor, Smartphone, Moon, RotateCw } from 'lucide-react'
import { hoverIntent } from './hoverIntent'
import { blockImages } from './imagesBlocked'
import { frameColorScheme } from '../../../../../core/src/edsFrameColorScheme.mjs'

const LABELS = {
  desktop: { Icon: Monitor, name: 'Desktop', note: '600' },
  // Previews of the email as phones and dark mode show it, never separate things to edit.
  mobile: { Icon: Smartphone, name: 'Mobile preview', note: '375' },
  dark: { Icon: Moon, name: 'Dark mode preview', note: 'Apple Mail' },
}

/** The block, or a row's text or button, under a point on a rendered email (annotated renders only). */
export function partAt(doc, x, y) {
  const element = doc?.elementFromPoint?.(x, y)
  const block = element?.closest?.('[class*="eds-block-"]')
  const blockId = /(?:^|\s)eds-block-([\w-]+)/.exec(block?.className || '')?.[1] || null
  const item = element?.closest?.('[class*="eds-layout-item-"]')
  const at = item && block?.contains(item) ? /eds-layout-item-(\d+)-(\d+)/.exec(item.className || '') : null
  const field = element?.closest?.('[class*="eds-responsive-field-"]')
  const key = field && block?.contains(field) ? /(?:^|\s)eds-responsive-field-([a-zA-Z_][\w]*)/.exec(field.className || '')?.[1] : null
  return { blockId, path: at ? `column_${at[1]}[${at[2]}]` : key || null }
}

/**
 * How tall an email's content is. A document is never shorter than the frame showing it, so
 * its scroll height can only grow; the bottom of the body's content can shrink too.
 */
export function contentHeight(doc) {
  const body = doc?.body
  if (!body) return 0
  let bottom = 0
  for (const child of body.children) bottom = Math.max(bottom, child.getBoundingClientRect().bottom)
  const margin = parseFloat(doc.defaultView?.getComputedStyle?.(body).marginBottom) || 0
  return Math.ceil(bottom + (doc.defaultView?.scrollY || 0) + margin)
}

/** The element to outline for a selection on a rendered email. */
export function partElement(doc, { blockId, path } = {}) {
  const id = String(blockId || '').replace(/[^\w-]/g, '')
  const block = id ? doc?.querySelector?.(`.eds-block-${id}`) : null
  const at = /^column_(\d+)\[(\d+)\]$/.exec(path || '')
  const field = /^[a-zA-Z_][\w]{0,79}$/.test(path || '') ? block?.querySelector(`.eds-responsive-field-${path}`) : null
  return (at && block?.querySelector(`.eds-layout-item-${at[1]}-${at[2]}`)) || field || block || null
}

/**
 * One email at one size, drawn from saved HTML in a scriptless frame. The frame never takes
 * pointer events; a transparent button on top selects the email (double-click opens it).
 * The first version shows as it draws (fading in). After that, two frames take turns: a new
 * version draws out of sight and swaps in once it has loaded, so the email never blanks.
 *
 * A frame that can be clicked into (onPick) names what's under the pointer with `pickAt(doc, x, y)`
 * and finds it again with `locate(doc, place)` (by default, the email editor's annotated blocks).
 * `hoverable` outlines what's under the pointer; `tools` hang under the selection's bottom right, as
 * the desktop canvas's bar does; look 'canvas' draws the selection in the canvas's blue.
 */
export default function EmailFrame({ email, frame, html, renderedDocument, projectStyles, state = 'loading', mounted, selected, onSelect, onOpen, onMeasure, onRetry, hitLabel, onPick, onHover, outline, active = false, badge, imagesBlocked = false, isDecorative = null, pickAt = partAt, locate = partElement, hoverable = false, tools = null, look = null }) {
  const { Icon, name, note } = LABELS[frame.variant]
  const frames = useRef({})
  const loadedFrames = useRef({})
  const [slots, setSlots] = useState({ a: null, b: null, front: null, next: null })
  const [loads, setLoads] = useState(0)
  const [box, setBox] = useState(null)
  const [hover, setHover] = useState(null)
  const hoverFrame = useRef(0)
  useEffect(() => {
    if (!html) return // nothing to show yet
    // Each frame shows its own appearance, whatever the viewer's computer is set to: Desktop and Mobile as designed, Dark in dark.
    const shown = frameColorScheme(html, frame.variant === 'dark' ? 'dark' : 'light')
    setSlots(current => {
      if (!current.front) return current.a === shown ? current : { a: shown, aDocument: renderedDocument, b: null, front: 'a', next: null }
      if (current.next ? current[current.next] === shown : current[current.front] === shown) return current
      const next = current.next || (current.front === 'a' ? 'b' : 'a')
      return { ...current, [next]: shown, [`${next}Document`]: renderedDocument, next }
    })
  }, [html])
  // Measured on load and whenever the content resizes (late images, removed blocks).
  const observer = useRef(null)
  const hoverTimer = useRef(null)
  useEffect(() => () => { observer.current?.disconnect(); clearTimeout(hoverTimer.current); globalThis.cancelAnimationFrame?.(hoverFrame.current) }, [])
  // Images blocked: each loaded frame's document is shown that way (display only; the HTML is unchanged).
  const blockers = useRef({})
  const loadedDocs = useRef(new WeakSet())
  const blockedRef = useRef(imagesBlocked)
  blockedRef.current = imagesBlocked
  const decorativeRef = useRef(isDecorative)
  decorativeRef.current = isDecorative
  const syncBlocked = () => {
    for (const slot of ['a', 'b']) {
      const doc = frames.current[slot]?.contentDocument || null
      const held = blockers.current[slot]
      const wanted = blockedRef.current && !!doc && loadedDocs.current.has(doc)
      if (held && (!wanted || held.doc !== doc)) { held.stop(); blockers.current[slot] = null }
      if (wanted && !blockers.current[slot]) blockers.current[slot] = { doc, stop: blockImages(doc, { isDecorative: img => decorativeRef.current?.(img) ?? null }) }
    }
  }
  useEffect(syncBlocked, [imagesBlocked, slots, loads, mounted])
  useEffect(() => () => { for (const held of Object.values(blockers.current)) held?.stop() }, [])
  const loaded = slot => event => {
    const doc = event.currentTarget.contentDocument
    loadedFrames.current[slot] = { doc, source: slots[`${slot}Document`] }
    projectStyles?.(doc, slots[`${slot}Document`], frame.variant)
    if (doc) loadedDocs.current.add(doc)
    syncBlocked()
    setSlots(current => current.next !== slot ? current : { ...current, front: slot, next: null, ...(current.front ? { [current.front]: null } : {}) })
    if (slot !== slots.next && slot !== slots.front) return
    const report = () => { const height = contentHeight(doc); if (height > 0) onMeasure(`${email.id}:${frame.variant}`, height) }
    report()
    observer.current?.disconnect()
    if (doc?.body && typeof ResizeObserver !== 'undefined') {
      observer.current = new ResizeObserver(report)
      for (const child of doc.body.children) observer.current.observe(child)
    }
    setLoads(count => count + 1)
  }
  const front = () => (slots.front ? frames.current[slots.front] : null)
  // Keep the visible board responsive while the debounced server render is in flight.
  // Each iframe retains the document that actually produced its HTML, even during a swap.
  useLayoutEffect(() => {
    if (!projectStyles) return
    for (const [slot, loaded] of Object.entries(loadedFrames.current)) {
      if (frames.current[slot]?.contentDocument === loaded.doc) projectStyles(loaded.doc, loaded.source, frame.variant)
    }
    const doc = front()?.contentDocument
    const height = contentHeight(doc)
    if (height > 0) onMeasure(`${email.id}:${frame.variant}`, height)
  }, [projectStyles, loads])
  // The selection, outlined on this rendered size (frame pixels are canvas units).
  const rectOf = place => {
    const rect = place ? locate(front()?.contentDocument, place)?.getBoundingClientRect() : null
    return rect?.height ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height } : null
  }
  const outlineKey = outline ? JSON.stringify(outline) : ''
  useLayoutEffect(() => { setBox(rectOf(outline)); setHover(null) }, [outlineKey, loads, projectStyles])
  const pick = event => {
    const element = front(), rect = element?.getBoundingClientRect()
    if (!rect) return null
    const scale = rect.width / (element.clientWidth || rect.width || 1)
    return pickAt(element.contentDocument, (event.clientX - rect.left) / scale, (event.clientY - rect.top) / scale)
  }
  // What's under the pointer, outlined as the desktop canvas outlines it: once a frame, never over the selection.
  const hoverAt = event => {
    if (!hoverable || !onPick) return
    const point = { clientX: event.clientX, clientY: event.clientY }
    globalThis.cancelAnimationFrame?.(hoverFrame.current)
    hoverFrame.current = (globalThis.requestAnimationFrame || (fn => setTimeout(fn, 0)))(() => {
      const place = pick(point), next = rectOf(place)
      const same = next && box && ['left', 'top', 'width', 'height'].every(key => Math.abs(next[key] - box[key]) < 1)
      setHover(next && !same ? { ...next, row: !!place?.isRow } : null)
    })
  }
  const endHover = () => { globalThis.cancelAnimationFrame?.(hoverFrame.current); setHover(null) }
  const shown = !!slots.front
  const canvasLook = look === 'canvas'
  return <div className={`cc-frame is-${frame.variant}${selected ? ' is-selected' : ''}${active ? ' is-active' : ''}${canvasLook ? ' is-canvas-look' : ''}`} data-frame={`${email.id}:${frame.variant}`} style={{ left: frame.x, top: frame.y, width: frame.width, height: frame.height }}>
    <div className="cc-frame-label" aria-hidden="true"><Icon size={13} />{name}<span>{frame.variant === 'desktop' ? frame.width : note}</span>{badge && <b>{badge}</b>}</div>
    <div className="cc-frame-paper">
      {mounted && ['a', 'b'].map(slot => slots[slot] != null && <iframe key={slot} ref={element => { frames.current[slot] = element }}
        className={slot === slots.front ? `is-front${loads <= 1 ? ' is-first' : ''}` : 'is-next'} aria-hidden={slot !== slots.front || undefined}
        title={`${email.name}, ${name.toLowerCase().replace(/ preview$/, '')} preview`} tabIndex={-1} sandbox="allow-same-origin" referrerPolicy="no-referrer"
        srcDoc={slots[slot]} onLoad={loaded(slot)} style={{ width: frame.width, height: frame.height }} />)}
      {hover && <div className={`cc-frame-hover${hover.row ? ' is-row' : ''}`} aria-hidden="true" style={{ left: hover.left, top: hover.top, width: hover.width, height: hover.height }} />}
      {box && <div className={`cc-frame-outline${canvasLook ? ' is-canvas' : ''}`} aria-hidden="true" style={box} />}
      {state === 'loading' && !shown && <div className="cc-frame-skeleton" aria-hidden="true"><span /><span /><span /><span /></div>}
      {state === 'error' && <div className="cc-frame-error"><p>This preview didn’t load.</p><button type="button" onClick={onRetry}><RotateCw size={14} aria-hidden="true" />Try again</button></div>}
    </div>
    <button type="button" className="cc-frame-hit" aria-label={hitLabel || `${email.name}, ${name}. Double-click to edit.`} title={hitLabel} aria-pressed={selected}
      {...(onHover ? hoverIntent(onHover, hoverTimer) : {})} onPointerMove={hoverable ? hoverAt : undefined} onPointerLeave={hoverable ? endHover : undefined}
      onClick={event => onPick ? onPick(pick(event)) : onSelect(email.id)} onDoubleClick={() => onOpen(email)} onKeyDown={event => { if (event.key === 'Enter') onOpen(email) }} />
    {box && tools && <div className="cc-frame-tools" style={{ right: frame.width - box.left - box.width, top: box.top + box.height }}>{tools}</div>}
  </div>
}
