import { useEffect, useRef, useState } from 'react'
import { MousePointer2, Hand, ChevronDown, LocateFixed, MessageCircle, AlertTriangle, ImageOff } from 'lucide-react'
import { weightLabel } from '../../../../../core/src/edsEmailWeight.mjs'

/** The floating bar at the bottom of the canvas: tools, zoom (with dark previews), images blocked, and an upgrade offer (upgrade: the page's own <UpgradeButton className="cc-upgrade" />, components/UpgradeButton.jsx, so the open-source editor's board never imports it). */
export default function CanvasToolbar({ weight = null, tool, onTool, showDark, onShowDark, zoom, onZoomIn, onZoomOut, onZoomTo, onFit, onFitSelection, canFitSelection, fitSelectionLabel = 'Zoom to selected email', commenting = false, onComment = null, imagesBlocked = false, onImagesBlocked = null, upgrade = null }) {
  const [menu, setMenu] = useState(false)
  const root = useRef(null)
  useEffect(() => {
    if (!menu) return
    const close = event => { if (!root.current?.contains(event.target)) setMenu(false) }
    const escape = event => { if (event.key === 'Escape') setMenu(false) }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', escape) }
  }, [menu])
  const pick = action => () => { setMenu(false); action() }
  const shownWeight = weightLabel(weight)
  return <div className="cc-toolbar" ref={root} role="toolbar" aria-label="Canvas tools">
    <button type="button" aria-label="Select (V)" title="Select (V)" aria-pressed={tool === 'select'} className={tool === 'select' ? 'is-on' : ''} onClick={() => onTool('select')}><MousePointer2 size={17} /></button>
    <button type="button" aria-label="Hand tool (H or hold Space)" title="Hand tool (H or hold Space)" aria-pressed={tool === 'hand'} className={tool === 'hand' ? 'is-on' : ''} onClick={() => onTool('hand')}><Hand size={17} /></button>
    {onComment && <button type="button" aria-label="Comment (C)" title="Comment (C): click anywhere on the board" aria-pressed={commenting} className={commenting ? 'is-on' : ''} onClick={() => onComment(!commenting)}><MessageCircle size={17} /></button>}
    <span className="cc-toolbar-divider" aria-hidden="true" />
    <div className="cc-zoom">
      <button type="button" className="cc-zoom-button" aria-haspopup="menu" aria-expanded={menu} aria-label={`Zoom ${Math.round(zoom * 100)} percent`} onClick={() => setMenu(!menu)}>
        {Math.round(zoom * 100)}%<ChevronDown size={13} aria-hidden="true" />
      </button>
      {menu && <div className="cc-zoom-menu" role="menu">
        <button type="button" role="menuitem" onClick={pick(onZoomIn)}>Zoom in<kbd>⌘ +</kbd></button>
        <button type="button" role="menuitem" onClick={pick(onZoomOut)}>Zoom out<kbd>⌘ −</kbd></button>
        <button type="button" role="menuitem" onClick={pick(() => onZoomTo(0.5))}>Zoom to 50%</button>
        <button type="button" role="menuitem" onClick={pick(() => onZoomTo(1))}>Zoom to 100%<kbd>⇧ 0</kbd></button>
        <button type="button" role="menuitem" onClick={pick(onFit)}>Fit all<kbd>⇧ 1</kbd></button>
        <button type="button" role="menuitem" disabled={!canFitSelection} onClick={pick(onFitSelection)}>{fitSelectionLabel}<kbd>⇧ 2</kbd></button>
        {onShowDark && <>
          <span className="cc-menu-divider" role="separator" />
          <button type="button" role="menuitemcheckbox" aria-checked={showDark} onClick={pick(() => onShowDark(!showDark))}>Dark mode previews<span className="cc-menu-check" aria-hidden="true">{showDark ? '✓' : ''}</span></button>
        </>}
      </div>}
    </div>
    <button type="button" className="cc-fit" onClick={onFit}>Fit all</button>
    {/* Every preview as an inbox shows it with images blocked (imagesBlocked.js); display only. */}
    {onImagesBlocked && <button type="button" aria-label="Show with images blocked" title={imagesBlocked ? 'Show images' : 'Show with images blocked'} aria-pressed={imagesBlocked} className={imagesBlocked ? 'is-on' : ''} onClick={() => onImagesBlocked(!imagesBlocked)}><ImageOff size={17} /></button>}
    {shownWeight && <>
      <span className="cc-toolbar-divider" aria-hidden="true" />
      <span className={`cc-weight is-${shownWeight.level}`} title={shownWeight.title} role="status">{shownWeight.level !== 'ok' && <AlertTriangle size={14} aria-hidden="true" />}{shownWeight.text}</span>
    </>}
    {upgrade && <>
      <span className="cc-toolbar-divider" aria-hidden="true" />
      {upgrade}
    </>}
  </div>
}

/** Shown when the emails are off screen or tiny: one click brings them back. */
export function BackToEmails({ label, onClick }) {
  return <button type="button" className="cc-back-to-emails" onClick={onClick}><LocateFixed size={14} aria-hidden="true" />{label}</button>
}
