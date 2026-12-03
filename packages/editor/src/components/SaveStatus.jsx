import { AlertCircle, Check, Loader2 } from 'lucide-react'

/** The editor's save status in its top bar (EditorToolbar, and the open-source editor's bar): saved, saving, unsaved or failed. */
export default function SaveStatus({ status }) {
  return <span className="builder-save-status" role="status" aria-live="polite" data-state={status || 'idle'}>
    {status === 'saved' && <><Check size={13} />Saved</>}
    {status === 'saving' && <><Loader2 size={13} className="animate-spin" />Saving…</>}
    {status === 'pending' && 'Unsaved'}
    {status === 'error' && <><AlertCircle size={13} />Save failed</>}
  </span>
}
