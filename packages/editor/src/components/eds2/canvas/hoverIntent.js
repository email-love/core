/**
 * Run `task` when the pointer rests on an element, not while dragging or just passing over
 * (frames slide under a still pointer while the canvas pans). `timer` is a ref that outlives
 * renders, so leaving always cancels what entering started.
 */
export function hoverIntent(task, timer, wait = 150) {
  return {
    onPointerEnter: event => { if (event.buttons) return; clearTimeout(timer.current); timer.current = setTimeout(task, wait) },
    onPointerLeave: () => clearTimeout(timer.current),
  }
}
