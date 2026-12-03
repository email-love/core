import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Monitor } from 'lucide-react'
import CanvasViewport from './CanvasViewport'
import EmailFrame from './EmailFrame'
import CanvasToolbar, { BackToEmails } from './CanvasToolbar'
import { isTyping, layoutRows, fitBounds, focusRect, zoomAt, nextZoomStep, clampZoom, savedView, rememberView, restoreView, lostView, dropTargetAt, COLUMN_GAP, FRAME_WIDTHS, savedHeights, rememberHeights, rowPriority, nearbyRows, pinPoint } from './canvasView'
import { useImagesBlocked } from './imagesBlocked'
import { surroundStyle } from './surroundStyle'

const noop = () => {}
const NO_LABELS = {}
const nothing = () => null
const NO_PREVIEWS = { previews: {}, request: noop, retry: noop }
/**
 * What the board takes from the Builder's server and its live room, passed in as `services` (the Builder's are
 * canvas/builderBoard.js): other emails' previews, warming an email before it opens, who is in each email, live
 * pointers, comments pinned on the board, and the campaign's timing. Without them (the open-source editor) the board
 * shows the one email, and these parts draw nothing. Each is a module-level value, so the hooks among them are the same
 * on every render.
 */
const STANDALONE_BOARD = {
  usePreviewQueue: () => NO_PREVIEWS, warmEmail: noop, PeopleStack: nothing, WaitPills: nothing, timingLine: nothing,
  LiveCursors: nothing, useCursorBroadcast: noop, CommentPins: nothing, PinPopover: nothing, useCommentPlacement: noop,
}

/**
 * The editor's canvas: the email you are editing as a live row (Desktop is the editor itself,
 * Mobile and Dark follow each render). The editor gives each email a page of its own, like
 * Framer's pages; any other `emails` passed show above and below, and clicking one switches to it.
 * `viewKey` remembers where the page was, so moving between emails keeps your zoom and place.
 * Upgrade is in the editor's top bar (components/UpgradeButton.jsx), so this board's toolbar doesn't repeat it.
 * With images blocked (the bar's toggle) every frame shows as an inbox does before pictures load; `live`
 * passes it to the editor, and `decorative` ({ mobile, dark }) says which pictures were marked decorative.
 * `frameHtml(html)`: what the Mobile and Dark frames show of their render when that isn't the render itself (a section
 * set to Turn into an image shows as its picture there, and stays text on Desktop: editor/sectionPictureFrames.js).
 * `surround` (canvasSurround.js): the email's page color behind the board instead of its gray, with the inks its words
 * take, and the Dark mode preview's own page behind that column; null keeps the gray.
 */
export default function CampaignEditorCanvas({ weight = null, viewKey = null, emails, focus, desktopWidth = 600, mobileHtml, mobileDocument, darkFrame, frameHtml = null, projectStyles, onRetryDark, showDark, onShowDark, onSwitchEmail, onBackgroundClick, frameSelected = false, onSelectFrame = null, renderLive, crossDropRef, people = {}, commenting = false, onCommenting = null, cursors = null, comments = null, labels = NO_LABELS, decorative = null, surround = null, services = STANDALONE_BOARD }) {
  const { usePreviewQueue, warmEmail, PeopleStack, WaitPills, timingLine, LiveCursors, useCursorBroadcast, CommentPins, PinPopover, useCommentPlacement } = services
  const { previews, request, retry } = usePreviewQueue()
  const shownInFrame = html => (frameHtml && html ? frameHtml(html) : html)
  const [imagesBlocked, setImagesBlocked] = useImagesBlocked()
  const [view, setView] = useState(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [heights, setHeights] = useState(savedHeights)
  const [tool, setTool] = useState('select')
  const [animating, setAnimating] = useState(false)
  const [viewportEl, setViewportEl] = useState(null)
  const [overlayRoot, setOverlayRoot] = useState(null)
  const [clip, setClip] = useState('inset(0)')
  const [crossDrop, setCrossDrop] = useState(null)
  const wheelRef = useRef(null)
  const anchor = useRef(null)
  const alive = useRef(true)
  useEffect(() => () => { alive.current = false }, [])

  const focusId = String(focus.id)
  const rows = useMemo(() => {
    const list = emails.length ? emails : [focus]
    const merged = list.map(email => String(email.id) === focusId ? { ...email, ...focus } : email)
    return merged.some(email => String(email.id) === focusId) ? merged : [...merged, focus]
  }, [emails, focus, focusId])
  const layout = useMemo(() => layoutRows(rows, heights, { showDark, widths: { [focus.id]: desktopWidth } }), [rows, heights, showDark, focus.id, desktopWidth])
  const focusRow = layout.rows.find(row => String(row.emailId) === focusId)

  // First placement: where you were on this campaign, or the email you are editing at a size
  // that shows Desktop and Mobile side by side.
  useEffect(() => {
    if (view || !size.width || !focusRow) return
    const remembered = viewKey ? savedView(viewKey) : null
    // Placed against the email open now, whichever one the view was remembered on.
    if (remembered) { setView(restoreView({ ...remembered, anchorId: focusId }, layout.rows)); return }
    // The board opens on the email at every size side by side: Desktop, Mobile and Dark.
    const zoom = clampZoom(Math.min(1, (size.width - 96) / (focusRow.width || desktopWidth + COLUMN_GAP + FRAME_WIDTHS.mobile)))
    setView({ zoom, x: 48 - focusRow.frames[0].x * zoom, y: 72 - focusRow.y * zoom })
  }, [view, size, focusRow, viewKey, desktopWidth, layout, focusId])
  // Rows above can change height as their previews load; keep the edited email still on screen.
  useLayoutEffect(() => {
    if (!focusRow) return
    if (anchor.current !== null && anchor.current !== focusRow.y) {
      const shift = focusRow.y - anchor.current
      setView(current => current && { ...current, y: current.y - shift * current.zoom })
    }
    anchor.current = focusRow.y
  }, [focusRow?.y])
  useEffect(() => {
    if (!view || !viewKey) return
    const id = window.setTimeout(() => rememberView(viewKey, view, focusRow && { emailId: focusId, y: focusRow.y }), 250)
    return () => window.clearTimeout(id)
  }, [view, viewKey, focusRow?.y])

  // Overlays from the live editor are drawn in screen space, clipped to this canvas.
  useEffect(() => {
    if (!viewportEl) return
    const update = () => {
      const r = viewportEl.getBoundingClientRect()
      setClip(`inset(${Math.max(0, r.top)}px ${Math.max(0, window.innerWidth - r.right)}px ${Math.max(0, window.innerHeight - r.bottom)}px ${Math.max(0, r.left)}px)`)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(viewportEl)
    window.addEventListener('resize', update)
    return () => { observer.disconnect(); window.removeEventListener('resize', update) }
  }, [viewportEl])

  const currentView = view || { x: 0, y: 0, zoom: 1 }
  // Nothing loads until the view is placed on the email being edited.
  const nearby = useMemo(() => nearbyRows(layout.rows, view, size), [layout, view, size])
  // Nearest the middle of the screen first; each email's light preview before its dark one.
  useEffect(() => {
    for (const row of layout.rows) {
      if (String(row.emailId) === focusId || !nearby.has(String(row.emailId))) continue
      const email = rows.find(item => String(item.id) === String(row.emailId))
      const priority = rowPriority(row, view, size)
      request(email, 'light', priority)
      if (showDark) request(email, 'dark', priority + 1)
    }
  }, [rows, layout, nearby, showDark, previews, request, focusId, view, size])
  useEffect(() => {
    const id = window.setTimeout(() => rememberHeights(heights), 800)
    return () => window.clearTimeout(id)
  }, [heights])

  const measure = useCallback((key, height) => {
    setHeights(current => (Math.abs((current[key] || 0) - height) < 2 ? current : { ...current, [key]: height }))
  }, [])
  const liveBox = useRef(null)
  useEffect(() => {
    const el = liveBox.current
    if (!el) return
    const observer = new ResizeObserver(() => measure(`${focus.id}:desktop`, Math.ceil(el.offsetHeight)))
    observer.observe(el)
    return () => observer.disconnect()
  }, [measure, focus.id])

  const animateTo = next => {
    setAnimating(true)
    setView(next)
    window.setTimeout(() => { if (alive.current) setAnimating(false) }, 320)
  }
  const center = () => ({ x: size.width / 2, y: size.height / 2 })
  const zoomIn = () => animateTo(zoomAt(currentView, nextZoomStep(currentView.zoom, 1) / currentView.zoom, center()))
  const zoomOut = () => animateTo(zoomAt(currentView, nextZoomStep(currentView.zoom, -1) / currentView.zoom, center()))
  const zoomTo = zoom => animateTo(zoomAt(currentView, clampZoom(zoom) / currentView.zoom, center()))
  const fitAll = () => animateTo(fitBounds(layout.bounds, size, 72))
  const fitEditing = () => focusRow && animateTo(focusRect({ x: 0, y: focusRow.y, width: focusRow.width, height: focusRow.height }, size, clampZoom(Math.min(1, (size.width - 96) / focusRow.width)), 72))
  useEffect(() => {
    const keys = event => {
      const mod = event.metaKey || event.ctrlKey
      // Zoom keys never type anything, so they zoom the board from a field too (never the browser).
      if (mod && (event.key === '=' || event.key === '+')) { event.preventDefault(); zoomIn(); return }
      if (mod && event.key === '-') { event.preventDefault(); zoomOut(); return }
      if (isTyping(event)) return
      if (event.shiftKey && event.code === 'Digit1') fitAll()
      else if (event.shiftKey && event.code === 'Digit0') zoomTo(1)
      else if (event.shiftKey && event.code === 'Digit2') fitEditing()
      else if (!mod && !event.altKey && event.key === 'h') setTool('hand')
      else if (!mod && !event.altKey && event.key === 'v') setTool('select')
      else if (!mod && !event.altKey && event.key === 'c' && onCommenting) onCommenting(!commenting)
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  })

  // Dragging from the library over another email shows where it would land there.
  const boxesFor = (emailId, variant) => {
    const doc = viewportEl?.querySelector(`[data-frame="${emailId}:${variant}"] iframe.is-front`)?.contentDocument
    return doc ? [...doc.querySelectorAll('.eds-block')].map(el => { const box = el.getBoundingClientRect(); return { top: box.top, bottom: box.bottom } }) : []
  }
  const targetAt = point => dropTargetAt(point, { viewportRect: viewportEl?.getBoundingClientRect(), view: currentView, rows: layout.rows, skipId: focusId, boxesFor })
  const describe = target => target && { ...target, email: rows.find(email => String(email.id) === String(target.emailId)) }
  useLayoutEffect(() => {
    if (!crossDropRef) return
    crossDropRef.current = {
      hover: point => { const target = describe(targetAt(point)); setCrossDrop(target); return target },
      drop: point => { const target = describe(targetAt(point)); setCrossDrop(null); return target },
      clear: () => setCrossDrop(null),
    }
  })

  // Live pointers: this person's is shared; teammates' on this email are drawn.
  useCursorBroadcast({ update: cursors?.update, viewport: viewportEl?.querySelector('.cc-viewport') || null, view, rows: layout.rows })
  // Comments pinned on the board: a click places one while the comment tool is on.
  useCommentPlacement({ active: commenting && !!comments, viewport: viewportEl?.querySelector('.cc-viewport') || null, view: currentView, rows: layout.rows, onPlace: comments?.onPlace })
  const openThread = comments?.threads.find(thread => thread.id === comments.openId)
  const pinTarget = comments?.draft || (openThread?.anchor ? { emailId: focusId, anchor: openThread.anchor } : null)
  const pinAt = pinTarget && pinPoint(pinTarget.anchor, layout.rows.find(row => String(row.emailId) === String(pinTarget.emailId)))
  // The frame moves on screen when the view does, and when the board's own box does (a bar above it comes or goes).
  const viewVersion = `${currentView.x}:${currentView.y}:${currentView.zoom}:${size.width}:${size.height}`
  const live = {
    overlayRoot, viewportEl, viewVersion, imagesBlocked,
    onFrameWheel: event => wheelRef.current?.(event),
    onReveal: dy => setView(current => current && { ...current, y: current.y - dy }),
  }
  return <section ref={setViewportEl} className={`cc-canvas cc-editor-canvas${animating ? ' is-animating' : ''}${view ? '' : ' is-placing'}${surround ? ' has-surround' : ''}${surround?.dark && showDark ? ' has-dark-surround' : ''}`}
    style={surroundStyle(surround)} aria-label={labels.canvas || 'Campaign canvas'}>
    <CanvasViewport view={currentView} onViewChange={setView} tool={tool} onResize={setSize} onBackgroundClick={onBackgroundClick} wheelRef={wheelRef} commenting={commenting && !!comments}>
      {layout.rows.map(row => {
        const email = rows.find(item => String(item.id) === String(row.emailId))
        const focused = String(row.emailId) === focusId
        return <div key={row.emailId} className={`cc-row${focused ? ' is-focused' : ' is-switchable'}${crossDrop && String(crossDrop.emailId) === String(row.emailId) ? ' is-drop-target' : ''}`}>
          <div className="cc-row-title" style={{ top: row.y }}><strong>{email.name}</strong>{timingLine(email) ? <span>{timingLine(email)}</span> : email.subject && <span>{email.subject}</span>}
            <PeopleStack people={people[String(row.emailId)]} label={`${(people[String(row.emailId)] || []).map(person => person.name).join(', ')} in ${email.name}`} /></div>
          {row.frames.map(frame => {
            // The Desktop label selects the whole email, as a frame's name does in Figma: the email gets a blue border.
            if (focused && frame.variant === 'desktop') return <div key="live" className={`cc-frame is-desktop is-live${frameSelected ? ' is-frame-selected' : ''}`} style={{ left: frame.x, top: frame.y, width: frame.width }}>
              {onSelectFrame ? <button type="button" className="cc-frame-label is-button" aria-pressed={frameSelected} aria-label={`Select the whole email (Desktop, ${frame.width})`} onClick={onSelectFrame}><Monitor size={13} aria-hidden="true" />Desktop<span>{frame.width}</span></button>
                : <div className="cc-frame-label" aria-hidden="true"><Monitor size={13} />Desktop<span>{frame.width}</span></div>}
              <div className="cc-live-frame" ref={liveBox}>{renderLive(live)}</div>
            </div>
            // The Mobile and Dark frames are previews: the email is edited on Desktop, phone settings included (Style, Mobile).
            // Nothing on them is picked, outlined or dragged; a click on one does nothing.
            if (focused) return <EmailFrame key={frame.variant} email={email} frame={frame} mounted
              html={shownInFrame(frame.variant === 'dark' ? darkFrame?.html : mobileHtml)}
              renderedDocument={frame.variant === 'dark' ? darkFrame?.document : mobileDocument} projectStyles={projectStyles}
              state={frame.variant === 'dark' ? (darkFrame?.html ? 'ready' : darkFrame?.state || 'loading') : mobileHtml ? 'ready' : 'loading'}
              selected={false} onSelect={noop} onOpen={noop} onMeasure={measure} onRetry={onRetryDark}
              imagesBlocked={imagesBlocked} isDecorative={frame.variant === 'dark' ? decorative?.dark : decorative?.mobile}
              hitLabel={frame.variant === 'dark' ? 'Dark mode preview. Edit the email on Desktop; dark mode follows.' : labels.mobile || 'Mobile preview. Edit the email on Desktop; phone settings are under Mobile in Style.'} />
            const key = `${email.id}:${frame.variant === 'dark' ? 'dark' : 'light'}`
            const preview = previews[key]
            return <EmailFrame key={frame.variant} email={email} frame={frame} html={preview?.html} state={preview?.state || 'loading'} mounted={nearby.has(String(email.id))}
              selected={false} onSelect={() => onSwitchEmail(email, currentView, { emailId: email.id, y: row.y })} onOpen={() => onSwitchEmail(email, currentView, { emailId: email.id, y: row.y })} onMeasure={measure} onRetry={() => retry(key)}
              onHover={() => warmEmail(email.id, email.design_system_id)} hitLabel={`Edit ${email.name}`} imagesBlocked={imagesBlocked} />
          })}
        </div>
      })}
      <WaitPills emails={rows} rows={layout.rows} />
      <LiveCursors subscribe={cursors?.subscribe} rows={layout.rows} only={focusId} view={currentView} viewport={viewportEl?.querySelector('.cc-viewport') || null} />
      {comments?.visible && <CommentPins threads={comments.threads} rows={layout.rows} openId={comments.openId} draft={comments.draft} onOpen={comments.onOpen} emailIdOf={() => focusId} me={comments.me} />}
      {crossDrop && <div className="cc-cross-drop" aria-hidden="true" style={{ left: crossDrop.frame.x - 8, top: crossDrop.y, width: crossDrop.frame.width + 16 }}><span>Drop here</span></div>}
    </CanvasViewport>
    {crossDrop && <div className="cc-drop-banner" role="status">Adding to <strong>{crossDrop.email?.name || 'this email'}</strong>, {crossDrop.index === 0 ? 'at the top' : crossDrop.index >= crossDrop.count ? 'at the end' : `after block ${crossDrop.index}`}</div>}
    <div className="cc-overlay-root" ref={setOverlayRoot} style={{ clipPath: clip }} />
    {view && !animating && lostView(view, size, layout.rows, layout.bounds) && <BackToEmails label={`Back to ${focus.name || 'this email'}`} onClick={fitEditing} />}
    {comments?.popover && pinAt && <PinPopover point={pinAt} view={currentView} size={size}>{comments.popover}</PinPopover>}
    {commenting && <div className="cc-comment-hint" role="status">Click anywhere to leave a comment · Esc to stop</div>}
    {view && <CanvasToolbar tool={tool} onTool={next => { setTool(next); onCommenting?.(false) }} showDark={showDark} onShowDark={onShowDark} zoom={currentView.zoom} commenting={commenting} onComment={onCommenting}
      imagesBlocked={imagesBlocked} onImagesBlocked={setImagesBlocked}
      onZoomIn={zoomIn} onZoomOut={zoomOut} onZoomTo={zoomTo} onFit={fitAll} onFitSelection={fitEditing} canFitSelection fitSelectionLabel={labels.fit || 'Zoom to this email'} weight={weight} />}
  </section>
}
