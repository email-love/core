import { useEffect, useRef, useState } from 'react'
import { canvasPointer, pointerTarget } from './canvasPointer'
import { zoomAt, wheelZoomFactor, FAR_ZOOM, isTyping, leaveFrameText, scrollsItself } from './canvasView'

/**
 * The pan-and-zoom surface. Trackpad scroll pans, pinch or Ctrl/⌘ + scroll zooms at the cursor,
 * and dragging pans with the hand tool, the middle button, or while Space is held. Frames below
 * stay editable in Select mode; Hand/Space intercept gestures before they reach the live editor.
 */
export default function CanvasViewport({ view, onViewChange, tool = 'select', onResize, onBackgroundClick, wheelRef, commenting = false, children }) {
  const root = useRef(null)
  const viewRef = useRef(view)
  viewRef.current = view
  const [space, setSpace] = useState(false)
  const [panning, setPanning] = useState(false)
  const drag = useRef(null)
  const pending = useRef(null)
  const swallowClick = useRef(false)

  useEffect(() => {
    const el = root.current
    const resize = new ResizeObserver(([entry]) => onResize?.({ width: entry.contentRect.width, height: entry.contentRect.height }))
    resize.observe(el)
    // Also used for wheel events forwarded from inside a live email frame (screen coordinates).
    const apply = event => {
      const rect = el.getBoundingClientRect()
      const current = viewRef.current
      if (event.ctrlKey || event.metaKey) {
        onViewChange(zoomAt(current, wheelZoomFactor(event.deltaY), { x: event.clientX - rect.left, y: event.clientY - rect.top }))
      } else {
        const dx = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX
        const dy = event.shiftKey && !event.deltaX ? 0 : event.deltaY
        onViewChange({ ...current, x: current.x - dx, y: current.y - dy })
      }
    }
    const wheel = event => { event.preventDefault(); apply(event) }
    // A pinch (or Ctrl+scroll) over the panels or top bar zooms the board around its middle,
    // rather than the whole browser.
    const elsewhere = event => {
      if (el.contains(event.target)) return
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault()
        const rect = el.getBoundingClientRect()
        apply({ ctrlKey: true, deltaX: 0, deltaY: event.deltaY, clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2 })
        return
      }
      const sideways = Math.abs(event.deltaX) > Math.abs(event.deltaY)
      // The handles, labels and tools float above the board, so scrolling over one still moves it.
      const board = el.closest('.cc-canvas')
      if (board?.contains(event.target) && !scrollsItself(event.target, sideways ? 'x' : 'y', board)) {
        event.preventDefault()
        apply(event)
      // A sideways swipe with nothing to scroll would be the browser's "go back".
      } else if (sideways && !scrollsItself(event.target, 'x')) event.preventDefault()
    }
    el.addEventListener('wheel', wheel, { passive: false })
    window.addEventListener('wheel', elsewhere, { passive: false })
    if (wheelRef) wheelRef.current = apply
    return () => { resize.disconnect(); el.removeEventListener('wheel', wheel); window.removeEventListener('wheel', elsewhere); if (wheelRef) wheelRef.current = null }
  }, [onViewChange, onResize, wheelRef])

  useEffect(() => {
    const down = event => { if (event.code === 'Space' && !isTyping(event)) { event.preventDefault(); setSpace(true) } }
    const up = event => { if (event.code === 'Space') setSpace(false) }
    const cancel = () => {
      const pointerId = drag.current?.pointerId
      if (drag.current?.moved) swallowClick.current = true
      drag.current = null
      pending.current = null
      setPanning(false)
      if (pointerId !== undefined && root.current?.hasPointerCapture(pointerId)) root.current.releasePointerCapture(pointerId)
    }
    const blur = () => { setSpace(false); cancel() }
    const releasePending = () => { pending.current = null }
    window.addEventListener('pointerup', releasePending)
    window.addEventListener('pointercancel', cancel)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', blur); window.removeEventListener('pointerup', releasePending); window.removeEventListener('pointercancel', cancel) }
  }, [])

  const pans = event => event.button === 1 || (event.button === 0 && (tool === 'hand' || space))
  // Preview cards can be dragged to pan. The live editor owns Select-mode gestures inside its
  // iframe, including text selection and block dragging; those must never also move the board.
  const pointerDown = event => {
    if (drag.current) return
    pending.current = null
    swallowClick.current = false
    const point = canvasPointer(event)
    const target = pointerTarget(event)
    const background = event.target === root.current || event.target.dataset?.canvasBackground !== undefined
    if (!pans(event) && !(background && event.button === 0)) {
      if (event.button === 0 && event.pointerType !== 'touch' && target === event.target && !target.closest?.('[data-comment-pin], input, textarea, select, [contenteditable="true"]')) {
        pending.current = { ...point, view: viewRef.current, pointerId: event.pointerId }
      }
      return
    }
    event.preventDefault()
    if (event.button === 0) leaveFrameText()
    drag.current = { ...point, view: viewRef.current, pointerId: event.pointerId, moved: false, background }
    root.current.setPointerCapture(event.pointerId)
    setPanning(true)
  }
  const pointerMove = event => {
    const point = canvasPointer(event)
    const start = pending.current
    if (!drag.current && start && start.pointerId === event.pointerId && Math.abs(point.x - start.x) + Math.abs(point.y - start.y) > 4) {
      pending.current = null
      drag.current = { ...start, moved: true, background: false }
      root.current.setPointerCapture(start.pointerId)
      setPanning(true)
    }
    const d = drag.current
    if (!d || d.pointerId !== event.pointerId) return
    const dx = point.x - d.x, dy = point.y - d.y
    if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true
    onViewChange({ ...d.view, x: d.view.x + dx, y: d.view.y + dy })
  }
  const pointerUp = event => {
    const d = drag.current
    if (pending.current?.pointerId === event.pointerId) pending.current = null
    if (!d || d.pointerId !== event.pointerId) return
    if (d.moved) swallowClick.current = true
    drag.current = null
    setPanning(false)
    if (root.current?.hasPointerCapture(event.pointerId)) root.current.releasePointerCapture(event.pointerId)
    if (event.type !== 'pointercancel' && event.type !== 'lostpointercapture' && d.background && !d.moved && tool !== 'hand' && !space && event.button === 0) onBackgroundClick?.()
  }

  const cursor = panning ? 'grabbing' : (tool === 'hand' || space) ? 'grab' : commenting ? 'crosshair' : 'default'
  return <div ref={root} className={`cc-viewport${tool === 'hand' || space ? ' is-panning-tool' : ''}${panning ? ' is-panning' : ''}${commenting && !space && tool !== 'hand' ? ' is-commenting' : ''}`} style={{ cursor }}
    onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp} onLostPointerCapture={pointerUp}
    onClickCapture={event => { if (swallowClick.current) { swallowClick.current = false; event.preventDefault(); event.stopPropagation() } }}>
    <div className={`cc-world${view.zoom < FAR_ZOOM ? ' is-far' : ''}`} data-canvas-background="" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`, '--inv': 1 / view.zoom }}>
      {children}
    </div>
  </div>
}
