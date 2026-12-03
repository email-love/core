// The campaign canvas works in "world" pixels: an email's desktop frame is 600 wide, as in the
// inbox. The view maps world to screen: screen = world * zoom + (x, y).

export const MIN_ZOOM = 0.1
export const MAX_ZOOM = 2
// Below this, frame labels are too small to read and are hidden; email titles stay.
export const FAR_ZOOM = 0.2
export const FRAME_WIDTHS = { desktop: 600, mobile: 375, dark: 600 }
export const COLUMN_GAP = 80
export const ROW_GAP = 400
export const DEFAULT_FRAME_HEIGHT = 900

export const clampZoom = zoom => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number.isFinite(zoom) ? zoom : 1))

/** Zoom by `factor`, keeping the world point under `point` (screen px) still. */
export function zoomAt(view, factor, point) {
  const zoom = clampZoom(view.zoom * factor)
  const worldX = (point.x - view.x) / view.zoom
  const worldY = (point.y - view.y) / view.zoom
  return { zoom, x: point.x - worldX * zoom, y: point.y - worldY * zoom }
}

/** The view that fits `bounds` (world) inside a viewport of `size` (screen), with padding. */
export function fitBounds(bounds, size, padding = 64) {
  if (!bounds || bounds.width <= 0 || bounds.height <= 0 || size.width <= 0 || size.height <= 0) return { x: padding, y: padding, zoom: 1 }
  const zoom = clampZoom(Math.min((size.width - padding * 2) / bounds.width, (size.height - padding * 2) / bounds.height))
  return {
    zoom,
    x: (size.width - bounds.width * zoom) / 2 - bounds.x * zoom,
    y: Math.max(padding, (size.height - bounds.height * zoom) / 2) - bounds.y * zoom,
  }
}

/** Centre a world rect horizontally and put its top near the top of the viewport. */
export function focusRect(rect, size, zoom, top = 96) {
  return { zoom, x: (size.width - rect.width * zoom) / 2 - rect.x * zoom, y: top - rect.y * zoom }
}

/**
 * Bring one email's whole row into view: its previews side by side across the board, its top near the top. Zooms out
 * as far as it takes to fit them all, and in to at most `most` on a wide screen.
 */
export function showRow(row, size, { padding = 48, most = 0.75, top = 96 } = {}) {
  const zoom = clampZoom(Math.min(most, (size.width - padding * 2) / row.width))
  return focusRect({ x: 0, y: row.y, width: row.width, height: row.height }, size, zoom, top)
}
/** Whether a row's top and most of its width are on screen already (nothing needs to move to see it). */
export function rowInView(row, view, size) {
  const top = row.y * view.zoom + view.y, left = view.x, right = row.width * view.zoom + view.x
  return top >= 0 && top <= size.height * 0.5 && left >= -row.width * view.zoom * 0.1 && right <= size.width + row.width * view.zoom * 0.1
}

/**
 * One row per email: desktop, mobile, then dark (when shown). Row height follows the tallest
 * measured frame so rows never overlap once previews load.
 */
/**
 * How wide an email is, read from its rendered HTML: its rows' max-width (MJML draws each at the email's width). The
 * Overview drew every email 600 wide, so a 640px email's columns, sized for 640, ran into each other (24 Nov 2026).
 * null when it can't tell (the frame keeps its default).
 */
export function emailWidthOf(html) {
  // Only the body: the head's phone rules say max-width too (@media (max-width:479px)), and come first.
  const text = String(html || ''), body = text.search(/<body\b/i)
  const m = /max-width:\s*(\d{3,4})px/i.exec(body >= 0 ? text.slice(body) : text)
  const width = m ? Number(m[1]) : NaN
  return width >= 320 && width <= 1200 ? width : null
}

export function layoutRows(emails, heights = {}, { showDark = true, widths = {} } = {}) {
  const variants = showDark ? ['desktop', 'mobile', 'dark'] : ['desktop', 'mobile']
  let y = 0
  let width = 0
  const rows = emails.map(email => {
    let x = 0
    const frames = variants.map(variant => {
      // An email's design system can set a different desktop width; dark mode matches desktop.
      const frameWidth = variant === 'mobile' ? FRAME_WIDTHS.mobile : widths[email.id] || FRAME_WIDTHS[variant]
      const frame = { variant, x, y, width: frameWidth, height: heights[`${email.id}:${variant}`] || DEFAULT_FRAME_HEIGHT }
      x += frameWidth + COLUMN_GAP
      return frame
    })
    const height = Math.max(...frames.map(frame => frame.height))
    const row = { emailId: email.id, y, height, width: x - COLUMN_GAP, frames }
    width = Math.max(width, row.width)
    y += height + ROW_GAP
    return row
  })
  return { rows, bounds: { x: 0, y: 0, width, height: rows.length ? y - ROW_GAP : 0 } }
}

/** The world rect currently on screen. */
export function visibleWorld(view, size) {
  return { x: -view.x / view.zoom + 0, y: -view.y / view.zoom + 0, width: size.width / view.zoom, height: size.height / view.zoom }
}

export const intersects = (a, b, margin = 0) =>
  a.x - margin < b.x + b.width && a.x + a.width + margin > b.x && a.y - margin < b.y + b.height && a.y + a.height + margin > b.y

/**
 * Lost on the canvas: no email on screen, or everything zoomed out so small it can't be worked
 * with. The canvas then offers a way back (Figma's "Back to content").
 */
export function lostView(view, size, rows = [], bounds = null) {
  if (!view || !size?.width || !size?.height || !rows.length) return false
  const world = visibleWorld(view, size)
  if (!rows.some(row => intersects({ x: 0, y: row.y, width: row.width, height: row.height }, world))) return true
  return !!bounds && bounds.width * view.zoom < size.width * 0.2 && bounds.height * view.zoom < size.height * 0.2
}

/** Where a campaign opens: everything when it is still readable, otherwise the first email. */
export function initialView(layout, size, padding = 72) {
  const all = fitBounds(layout.bounds, size, padding)
  const first = layout.rows[0]
  if (all.zoom >= FAR_ZOOM || !first) return all
  const zoom = clampZoom(Math.min(0.4, (size.width - padding * 2) / first.width))
  return focusRect({ x: 0, y: first.y, width: first.width, height: first.height }, size, zoom)
}

/** A wheel notch from a mouse is ~100; a trackpad pinch sends small deltas. Both zoom smoothly. */
export const wheelZoomFactor = deltaY => Math.exp(-Math.max(-50, Math.min(50, deltaY)) * 0.01)

/** Step through the zoom presets the way Figma and Framer do with +/- . */
export const ZOOM_STEPS = [0.1, 0.25, 0.33, 0.5, 0.67, 0.75, 1, 1.5, 2]
export function nextZoomStep(zoom, direction) {
  if (direction > 0) return ZOOM_STEPS.find(step => step > zoom + 0.001) ?? MAX_ZOOM
  return [...ZOOM_STEPS].reverse().find(step => step < zoom - 0.001) ?? MIN_ZOOM
}

// Frame heights measured on earlier visits ("emailId:variant" -> px), so rows open at their real
// size instead of shifting as each preview arrives. A guess until the frame measures itself.
const HEIGHTS = 'campaign-canvas-heights'
const HEIGHTS_LIMIT = 600
export function savedHeights() {
  try {
    const all = JSON.parse(localStorage.getItem(HEIGHTS) || '{}')
    return all && typeof all === 'object' && !Array.isArray(all) ? all : {}
  } catch { return {} }
}
export function rememberHeights(heights) {
  try {
    const all = { ...savedHeights() }
    for (const [key, height] of Object.entries(heights)) if (Number.isFinite(height) && height > 0) { delete all[key]; all[key] = Math.round(height) }
    const keys = Object.keys(all)
    for (const key of keys.slice(0, Math.max(0, keys.length - HEIGHTS_LIMIT))) delete all[key]
    localStorage.setItem(HEIGHTS, JSON.stringify(all))
  } catch { /* private mode */ }
}

/**
 * The emails worth drawing (as ids): rows on screen or within `margin` screen px of it, plus one
 * more each way, so the next email is ready before it scrolls in however tall the rows are.
 */
export function nearbyRows(rows, view, size, margin = 900) {
  if (!view || !size?.width) return new Set()
  const world = visibleWorld(view, size)
  const hits = []
  rows.forEach((row, index) => { if (intersects({ x: 0, y: row.y, width: row.width, height: row.height }, world, margin / view.zoom)) hits.push(index) })
  if (!hits.length) return new Set()
  return new Set(rows.slice(Math.max(0, hits[0] - 1), hits[hits.length - 1] + 2).map(row => String(row.emailId)))
}

/** How urgently a row's previews load: its distance from the middle of the screen. */
export function rowPriority(row, view, size) {
  if (!view || !size?.height) return 0
  const world = visibleWorld(view, size)
  return Math.abs(row.y + row.height / 2 - (world.y + world.height / 2))
}

/** Remember where you were on a campaign's canvas while you move between its emails. */
export function savedView(campaignId) {
  try { return JSON.parse(sessionStorage.getItem(`campaign-canvas-view:${campaignId}`) || 'null') } catch { return null }
}
/**
 * Remember where the canvas was. With an anchor ({ emailId, y }: an email's row), the view is
 * kept relative to that email, because rows above it change height as their previews load.
 */
export function rememberView(campaignId, view, anchor = null) {
  const saved = { x: Math.round(view.x), y: Math.round(view.y), zoom: view.zoom }
  if (anchor && anchor.emailId != null && Number.isFinite(anchor.y)) Object.assign(saved, { anchorId: String(anchor.emailId), anchorTop: Math.round(view.y + anchor.y * view.zoom) })
  try { sessionStorage.setItem(`campaign-canvas-view:${campaignId}`, JSON.stringify(saved)) } catch { /* private mode */ }
}

/** A remembered view, placed against its email's row as the rows are laid out now. */
export function restoreView(saved, rows = []) {
  if (!saved || !Number.isFinite(saved.zoom) || !Number.isFinite(saved.x) || !Number.isFinite(saved.y)) return null
  const row = saved.anchorId != null ? rows.find(item => String(item.emailId) === String(saved.anchorId)) : null
  return row && Number.isFinite(saved.anchorTop) ? { x: saved.x, zoom: saved.zoom, y: saved.anchorTop - row.y * saved.zoom } : { x: saved.x, y: saved.y, zoom: saved.zoom }
}

/** Opening another email from a list: show it where the current one was on screen. */
export function retargetView(campaignId, emailId) {
  const saved = savedView(campaignId)
  if (!saved?.anchorId) return
  try { sessionStorage.setItem(`campaign-canvas-view:${campaignId}`, JSON.stringify({ ...saved, anchorId: String(emailId) })) } catch { /* private mode */ }
}

/** The row in the middle of the screen: what a remembered view stays on. */
export function rowAtCenter(view, size, rows = []) {
  if (!view || !size?.height || !rows.length) return null
  const middle = (size.height / 2 - view.y) / view.zoom
  const above = rows.filter(row => row.y <= middle)
  const row = above.length ? above[above.length - 1] : rows[0]
  return { emailId: row.emailId, y: row.y }
}

/** The email row a board point belongs to: the one it's on (or in the gap beside), else the nearest. */
export function rowNear(rows = [], y) {
  if (!rows.length) return null
  return rows.find(row => y >= row.y - ROW_GAP / 2 && y <= row.y + row.height + ROW_GAP / 2)
    || rows.reduce((best, row) => (Math.abs(row.y - y) < Math.abs(best.y - y) ? row : best))
}

/** A comment pin's place on an email (shared/edsCommentAnchor): inside the frame under the point, else from the row. */
export function anchorAt(point, row) {
  const frame = row.frames.find(f => point.x >= f.x && point.x <= f.x + f.width && point.y >= f.y && point.y <= f.y + f.height)
  return frame ? { variant: frame.variant, x: Math.round(point.x - frame.x), y: Math.round(point.y - frame.y) }
    : { variant: null, x: Math.round(point.x), y: Math.round(point.y - row.y) }
}

/** Where a pin sits on the board now. A pin on a frame that's hidden (dark previews off) waits beside the email. */
export function pinPoint(anchor, row) {
  if (!anchor || !row) return null
  if (!anchor.variant) return { x: anchor.x, y: row.y + anchor.y }
  const frame = row.frames.find(f => f.variant === anchor.variant)
  if (frame) return { x: frame.x + anchor.x, y: frame.y + Math.min(anchor.y, frame.height) }
  const last = row.frames[row.frames.length - 1]
  return last ? { x: last.x + last.width + 24, y: row.y + anchor.y } : null
}

/**
 * Keep what's on screen still while rows change height (their real previews arriving): the row
 * you picked stays put if it's on screen, else the first row on screen. Only for the same emails
 * in the same order, since a reorder moves rows on purpose.
 */
export function anchorView(view, size, before = [], after = [], preferId = null) {
  if (!view || !size?.height || before.length !== after.length || before.some((row, i) => row.emailId !== after[i].emailId)) return view
  const onScreen = row => row.y * view.zoom + view.y < size.height && (row.y + row.height) * view.zoom + view.y > 0
  let index = preferId == null ? -1 : before.findIndex(row => row.emailId === preferId && onScreen(row))
  if (index < 0) index = before.findIndex(onScreen)
  const moved = index < 0 ? 0 : after[index].y - before[index].y
  return moved ? { ...view, y: view.y - moved * view.zoom } : view
}

/**
 * Where a drag at `point` (screen px) would land in another email on the canvas: the frame under
 * the pointer and the gap between its blocks nearest the pointer. `boxesFor(emailId, variant)`
 * returns that frame's block boxes in its own pixels ({ top, bottom }), which equal world units.
 */
export function dropTargetAt(point, { viewportRect, view, rows, skipId, boxesFor }) {
  if (!point || !viewportRect || !view) return null
  if (point.x < viewportRect.left || point.x > viewportRect.right || point.y < viewportRect.top || point.y > viewportRect.bottom) return null
  const wx = (point.x - viewportRect.left - view.x) / view.zoom
  const wy = (point.y - viewportRect.top - view.y) / view.zoom
  const slack = 40 / view.zoom
  for (const row of rows) {
    if (String(row.emailId) === String(skipId)) continue
    const frame = row.frames.find(f => wx >= f.x && wx <= f.x + f.width && wy >= f.y - slack && wy <= f.y + f.height + slack)
    if (!frame) continue
    const boxes = boxesFor(row.emailId, frame.variant) || []
    const local = wy - frame.y
    const index = boxes.filter(box => (box.top + box.bottom) / 2 < local).length
    const y = !boxes.length ? 0 : index < boxes.length ? boxes[index].top : boxes[boxes.length - 1].bottom
    return { emailId: row.emailId, variant: frame.variant, frame, index, count: boxes.length, y: frame.y + y }
  }
  return null
}

/**
 * Whether a key press is typing, so the board's single-key tools leave it alone. The email canvas passes keys
 * from the email's iframe up to the page as copies aimed at the iframe; the original says where they were typed.
 */
export const isTyping = event => !!(event?.frameEvent?.target || event?.target)?.closest?.('input, textarea, select, [contenteditable]')

/** Ends typing in an email's frame. For presses that are cancelled, where the browser leaves focus where it was. */
export const leaveFrameText = (doc = document) => {
  const typing = doc.activeElement?.contentDocument?.activeElement
  if (typing?.closest?.('[contenteditable]')) typing.blur()
}

/** Whether a panel, menu or list under the pointer scrolls along this axis itself, up to (not including) `stop`. */
export const scrollsItself = (target, axis, stop = null) => {
  for (let node = target; node && node !== stop && node.nodeType === 1; node = node.parentElement) {
    const style = getComputedStyle(node)
    const horizontal = axis === 'x'
    if (/auto|scroll/.test(horizontal ? style.overflowX : style.overflowY) &&
      (horizontal ? node.scrollWidth > node.clientWidth : node.scrollHeight > node.clientHeight)) return true
  }
  return false
}
