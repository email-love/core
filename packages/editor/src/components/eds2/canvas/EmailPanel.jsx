import { useEffect, useRef, useState } from 'react'
import { Mail, ChevronDown, ChevronRight } from 'lucide-react'
import { avatarColor, initials } from '../editor/commentPeople'
import { InboxFields } from '../editor/EmailSettingsPanel'

const STATUS = { draft: 'Draft', in_review: 'In review', changes_requested: 'Changes requested', approved: 'Approved' }

/**
 * The Style panel with nothing selected (the CanvasDrop board): the email itself. Name,
 * subject and preview text, when it sends in its campaign, where it stands, and who else is in
 * it. Rarer settings sit under More settings. `mobile`: the email's Mobile group (what differs on phones, and a way
 * to put phones back to desktop), when anything does.
 */
export default function EmailPanel({ name, onRename, kindLabel = 'Email', status = 'draft', doc, update, readOnly, approval, issues = 0, onOpenInsights, peopleHere = [], blockNames = {}, onFollow, moreSettings, timing = null, openMore = 0, focusSubject = 0, focusMetadata = null, variants = null, mobile = null }) {
  const [more, setMore] = useState(false)
  // Email settings from the menu or Insights open here, at their section.
  useEffect(() => { if (openMore) setMore(true) }, [openMore])
  const subjectRef = useRef(null)
  const preheaderRef = useRef(null)
  useEffect(() => { if (focusSubject) subjectRef.current?.focus() }, [focusSubject])
  useEffect(() => {
    if (focusMetadata?.field === 'preheader') preheaderRef.current?.focus()
    if (focusMetadata?.field === 'subject') subjectRef.current?.focus()
  }, [focusMetadata])
  const statusLabel = STATUS[status] || 'Draft'
  return <div className="cc-email-panel">
    <div className="cc-panel-head">
      <span className="cc-panel-icon" aria-hidden="true"><Mail size={14} /></span>
      <span className="cc-panel-title">
        <input aria-label="Email name" value={name} placeholder="Untitled email" readOnly={readOnly} onChange={event => onRename(event.target.value)} />
        <small>{kindLabel}{status ? ` · ${statusLabel}` : ''}</small>
      </span>
    </div>
    {variants}
    <div className="cc-panel-section">
      <InboxFields doc={doc} update={update} readOnly={readOnly} subjectRef={subjectRef} preheaderRef={preheaderRef} />
    </div>
    {timing && <TimingSection timing={timing} />}
    {status && <div className="cc-panel-section">
      <div className="cc-panel-row"><strong>Status</strong><span className="cc-status-chip" data-status={status}>{statusLabel}</span></div>
      {approval}
      {issues > 0 && <button type="button" className="cc-insights-link" onClick={onOpenInsights}><i aria-hidden="true" />{issues} {issues === 1 ? 'thing' : 'things'} to look at in Insights</button>}
    </div>}
    {peopleHere.length > 0 && <div className="cc-panel-section">
      <strong className="cc-panel-label">In this email now</strong>
      {peopleHere.map(person => <div key={person.id} className="cc-person">
        <span className="cc-person-face" style={{ background: person.color || avatarColor(person.name) }} aria-hidden="true">{initials(person.name)}</span>
        <span className="cc-person-name">{person.name}<small>{person.presence.blockId ? `${person.presence.editing ? 'Editing' : 'On'} ${blockNames[person.presence.blockId] || 'a block'}` : 'Looking'}</small></span>
        {person.presence.blockId && <button type="button" onClick={() => onFollow(person.presence.blockId)}>Follow</button>}
      </div>)}
    </div>}
    {mobile && <div className="cc-panel-section">{mobile}</div>}
    {moreSettings && <div className="cc-panel-more">
      <button type="button" aria-expanded={more} onClick={() => setMore(open => !open)}>{more ? <ChevronDown size={13} /> : <ChevronRight size={13} />}More settings</button>
      {more && moreSettings}
    </div>}
  </div>
}

/**
 * When this email sends in its campaign: a day counted from the start (0 = the day someone
 * joins) and a short note. Saved when you leave a field; the ESP decides the real send.
 */
function TimingSection({ timing }) {
  const [day, setDay] = useState(timing.sendDay ?? '')
  const [note, setNote] = useState(timing.note || '')
  useEffect(() => { setDay(timing.sendDay ?? ''); setNote(timing.note || '') }, [timing.sendDay, timing.note])
  const save = () => {
    const sendDay = String(day).trim() === '' ? null : Number(day)
    if (sendDay !== null && !(Number.isInteger(sendDay) && sendDay >= 0 && sendDay <= 365)) { setDay(timing.sendDay ?? ''); return }
    if (sendDay === (timing.sendDay ?? null) && note.trim() === (timing.note || '')) return
    timing.onSave({ sendDay, note: note.trim() })
  }
  const enter = event => { if (event.key === 'Enter') event.currentTarget.blur() }
  return <div className="cc-panel-section cc-timing">
    <div className="cc-panel-row"><strong>Timing</strong>{timing.relation && <span title={timing.relation}>{timing.relation}</span>}</div>
    <div className="cc-timing-fields">
      <label className="cc-timing-day">Day
        <input type="number" inputMode="numeric" min="0" max="365" step="1" value={day} placeholder="–" readOnly={timing.readOnly}
          aria-label="Send day, counted from the start of the campaign" onChange={event => setDay(event.target.value)} onBlur={save} onKeyDown={enter} />
      </label>
      <input className="cc-timing-note" value={note} maxLength={120} placeholder="Note, e.g. sends on sign-up" readOnly={timing.readOnly}
        aria-label="Timing note" onChange={event => setNote(event.target.value)} onBlur={save} onKeyDown={enter} />
    </div>
    <p className="cc-timing-help">A planning note for your team. Your ESP decides when it actually sends.</p>
  </div>
}
