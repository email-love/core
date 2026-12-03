import { useContext, useEffect, useRef, useState } from 'react'
import { inComponentList } from '../../../utils/componentList'
import { Mail, Palette, Sparkles, X } from 'lucide-react'
import { ESP_OPTIONS, UTM_FIELDS, MergeTagButton, EditorTools } from './fields'
import './ai-helpers.css'
import { VariantNote, SUBJECT, PREHEADER } from './variantNotes'
import { ColorInput } from '../ColorPicker'
import { paletteSwatches } from '../brandPalette'

// "Where it's going": a platform with more than one account lists each, as Share does.
const ACCOUNT_SEPARATOR = '::'
const accountLabel = account => account.name || 'First account'
export const espChoices = (options, accountsOf = () => []) => options.flatMap(([key, label]) => {
  const accounts = accountsOf(key)
  return accounts.length > 1 ? [[key, label], ...accounts.map(account => [`${key}${ACCOUNT_SEPARATOR}${account.id}`, `${label} · ${accountLabel(account)}`])] : [[key, label]]
})
export const espChoiceValue = (doc, accountsOf = () => []) => {
  const esp = doc.esp || 'html'
  const accounts = accountsOf(esp)
  return accounts.length > 1 && accounts.some(account => account.id === doc.espAccount) ? `${esp}${ACCOUNT_SEPARATOR}${doc.espAccount}` : esp
}
export const withEspChoice = (doc, value) => {
  const [esp, account] = value.split(ACCOUNT_SEPARATOR)
  const { espAccount: _dropped, ...rest } = doc
  return { ...rest, esp, ...(account ? { espAccount: account } : {}) }
}
const tokenAt = (tokens, path, fallback) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), tokens) ?? fallback
// Older callers (Insights findings, the menu) still ask for a tab by its old name.
const SECTION_FOR = { content: 'sending', canvas: 'brand', utms: 'tracking', template: 'template' }
const UTM_EXAMPLES = { utm_source: 'e.g. newsletter', utm_medium: 'e.g. email', utm_campaign: 'e.g. spring-sale', utm_term: 'e.g. running-shoes', utm_content: 'e.g. hero-cta' }

/** Subject and preview text, with personalisation and a length hint (the email panel's top). Suggest asks the
 * AI for three pairs from the email's content (one AI request); picking one fills both, to edit from there. */
export function InboxFields({ doc, update, readOnly, subjectRef, preheaderRef }) {
  const { suggestSubjects } = useContext(EditorTools)
  const [ideas, setIdeas] = useState(null) // null | 'loading' | [{ subject, preheader, approach }]
  const set = (key, value) => update((d) => ({ ...d, [key]: value }), key)
  const preLen = (doc.preheader || '').length
  const suggest = async () => {
    setIdeas('loading')
    setIdeas(await suggestSubjects().catch(() => null))
  }
  const pick = idea => { update((d) => ({ ...d, subject: idea.subject, preheader: idea.preheader }), 'subject'); setIdeas(null) }
  return <>
    <div className="cc-field">
      <span className="cc-field-head"><label htmlFor="email-subject">Subject</label>{!readOnly && <span className="cc-field-tools">
        {suggestSubjects && <button type="button" className="cc-field-ai" disabled={ideas === 'loading'} onClick={suggest}><Sparkles size={12} aria-hidden="true" />{ideas === 'loading' ? 'Writing…' : 'Suggest'}</button>}
        <MergeTagButton inputRef={subjectRef} value={doc.subject || ''} onChange={(v) => set('subject', v)} />
      </span>}</span>
      <input id="email-subject" ref={subjectRef} value={doc.subject || ''} readOnly={readOnly} placeholder="What the inbox shows first" onChange={(e) => set('subject', e.target.value)} />
      <VariantNote at={SUBJECT} value={doc.subject || ''} />
    </div>
    <div className="cc-field">
      <span className="cc-field-head"><label htmlFor="email-preheader">Preview text</label>{!readOnly && <MergeTagButton inputRef={preheaderRef} value={doc.preheader || ''} onChange={(v) => set('preheader', v)} />}</span>
      <textarea id="email-preheader" ref={preheaderRef} rows={2} value={doc.preheader || ''} readOnly={readOnly} placeholder="Shown after the subject in the inbox" onChange={(e) => set('preheader', e.target.value)} />
      <VariantNote at={PREHEADER} value={doc.preheader || ''} />
      <span className={`cc-field-hint${preLen > 100 ? ' is-warning' : ''}`}>
        <span>{preLen > 100 ? 'Some inboxes cut off text over 100 characters.' : 'Under 100 characters shows best. Added for you on export.'}</span>
        <span>{preLen}/150</span>
      </span>
    </div>
    {Array.isArray(ideas) && <div className="cc-subject-ideas" role="group" aria-label="Subject line ideas">
      {ideas.map((idea, i) => <button key={i} type="button" onClick={() => pick(idea)}>
        <strong>{idea.subject}</strong>{idea.preheader && <span>{idea.preheader}</span>}{idea.approach && <small>{idea.approach}</small>}
      </button>)}
      <button type="button" className="cc-subject-ideas-keep" onClick={() => setIdeas(null)}>Keep mine</button>
    </div>}
  </>
}

/** The email's language: en until someone says otherwise. It can be emptied to retype it, and goes back to en if it's left empty. */
export function LanguageField({ lang, readOnly, onChange }) {
  const [typing, setTyping] = useState(null)
  return (
    <label className="cc-field">Language
      <input value={typing ?? (lang || 'en')} readOnly={readOnly} placeholder="e.g. en, fr" onChange={(e) => { setTyping(e.target.value); onChange(e.target.value) }} onBlur={() => setTyping(null)} />
    </label>
  )
}

/**
 * Email-wide settings, as sections of the email panel: Sending (where it's going, language,
 * direction), Link tracking (UTMs for this email), Template rules (templates only) and the
 * Brand styles the email was made with (set by the design system). With `basics`, the
 * subject and preview text come first. `tab` scrolls to a section (older names still work).
 */
export default function EmailSettingsPanel({ espAccounts = () => [], ds, doc, update, utmDefaults = {}, tab = 'content', onClose, readOnly, readOnlyReason, focusSubject, focusMetadata, templateRules = null, basics = true, embedded = false, onOpenBrandStyles = null, onUpdateBrandStyles = null, brands = null }) {
  const subjectRef = useRef(null)
  const preheaderRef = useRef(null)
  const root = useRef(null)
  useEffect(() => {
    if (focusSubject) subjectRef.current?.focus()
  }, [focusSubject])
  useEffect(() => {
    if (focusMetadata?.field === 'preheader') preheaderRef.current?.focus()
    if (focusMetadata?.field === 'subject') subjectRef.current?.focus()
  }, [focusMetadata])
  const section = SECTION_FOR[tab] || tab
  useEffect(() => {
    root.current?.querySelector(`[data-section="${section}"]`)?.scrollIntoView?.({ block: 'start', behavior: 'smooth' })
  }, [section])
  const set = (key, value) => update((d) => ({ ...d, [key]: value }), key)
  const setUtm = (key, value) => update((d) => {
    const utm = { ...(d.utm || {}) }
    if (value) utm[key] = value
    else delete utm[key]
    return { ...d, utm }
  }, `utm:${key}`)
  const t = ds.tokens || {}
  const swatch = color => <span className="cc-brand-swatch" style={{ background: color }} aria-hidden="true" />
  // The email's own Content background: behind rows with no colour of their own (new rows start that way). Blank, it
  // follows the brand's Content background, so a brand change carries through.
  const setContentBackground = value => update(d => {
    const { contentBackground: _old, ...rest } = d
    return value ? { ...rest, contentBackground: value } : rest
  }, 'contentBackground')
  const brand = [
    ['Email width', `${tokenAt(t, 'layout.width', 600)}px`],
    ['Background', <>{swatch(tokenAt(t, 'color.background', '#f4f4f4'))}{tokenAt(t, 'color.background', '#f4f4f4')}</>],
    ['Content background', <span className="cc-content-background">
      <ColorInput label="Content background" value={doc.contentBackground || ''} placeholder={tokenAt(t, 'color.surface', '#ffffff')} palette={paletteSwatches(t.color)} disabled={readOnly} onChange={setContentBackground} />
    </span>],
    ['Phone margin', `${tokenAt(t, 'layout.gutter_mobile', 20)}px`],
    ['Heading font', tokenAt(t, 'font.heading.family', tokenAt(t, 'font.body.family', 'Inherit'))],
    ['Body font', tokenAt(t, 'font.body.family', 'Inherit')],
    ['Text', <>{swatch(tokenAt(t, 'color.text', '#18181b'))}{tokenAt(t, 'color.text', '#18181b')}</>],
    ['Links', <>{swatch(tokenAt(t, 'color.link', '#2563eb'))}{tokenAt(t, 'color.link', '#2563eb')}</>],
  ]

  return (
    <div ref={root} className={`cc-settings${embedded ? ' is-embedded' : ''}`}>
      {!embedded && <div className="cc-panel-head">
        <span className="cc-panel-icon" aria-hidden="true"><Mail size={14} /></span>
        <span className="cc-panel-title"><strong>Email settings</strong></span>
        {onClose && <button type="button" className="cc-icon-button" aria-label="Close email settings" onClick={onClose}><X size={15} /></button>}
      </div>}
      {readOnly && <p className="cc-note cc-settings-readonly">{readOnlyReason || "View only. Your role can't change email settings."}</p>}
      {basics && <section className="cc-panel-section" data-section="inbox"><InboxFields doc={doc} update={update} readOnly={readOnly} subjectRef={subjectRef} preheaderRef={preheaderRef} /></section>}

      <section className="cc-panel-section" data-section="sending">
        <strong className="cc-panel-label">Sending</strong>
        <label className="cc-field">Where it's going
          <select value={espChoiceValue(doc, espAccounts)} disabled={readOnly} onChange={(e) => update((d) => withEspChoice(d, e.target.value), 'esp')}>
            {espChoices(ESP_OPTIONS, espAccounts).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
          <span className="cc-field-hint"><span>Sets the personalization syntax in exports and test sends.</span></span>
        </label>
        <div className="cc-settings-pair">
          <LanguageField lang={doc.lang} readOnly={readOnly} onChange={(value) => set('lang', value)} />
          <label className="cc-field">Text direction
            <select value={doc.dir || ''} disabled={readOnly} onChange={(e) => set('dir', e.target.value)}>
              <option value="">Default</option>
              <option value="auto">Auto</option>
              <option value="ltr">Left to right</option>
              <option value="rtl">Right to left</option>
            </select>
          </label>
        </div>
        <span className="cc-field-hint"><span>Language helps screen readers pronounce the email. It doesn't translate it.</span></span>
      </section>

      <section className="cc-panel-section" data-section="tracking">
        <strong className="cc-panel-label">Link tracking</strong>
        {UTM_FIELDS.map(([k, label]) => <label key={k} className="cc-prop cc-utm">
          <span>{label}</span>
          <input value={doc.utm?.[k] ?? ''} readOnly={readOnly} aria-label={`${label} (${k})`} placeholder={utmDefaults[k] || UTM_EXAMPLES[k]} onChange={(e) => setUtm(k, e.target.value)} />
        </label>)}
        <span className="cc-field-hint"><span>Added to every link when you export. Leave one blank to use your workspace default.</span></span>
      </section>

      {templateRules && <section className="cc-panel-section" data-section="template">
        <strong className="cc-panel-label">Template rules</strong>
        <label className="cc-prop"><span>Available for emails</span>
          <input type="checkbox" role="switch" checked={!!templateRules.available} disabled={readOnly} onChange={(e) => templateRules.setAvailable(e.target.checked)} />
        </label>
        <span className="cc-field-hint"><span>{templateRules.available ? 'Marketers can start emails from this template.' : 'Only design system owners see this template until it is available.'}</span></span>
        <div className="cc-prop"><span>Layout</span>
          <div className="cc-seg" role="group" aria-label="Email layout">
            <button type="button" aria-pressed={templateRules.templateMode === 'fixed'} disabled={readOnly} onClick={() => templateRules.setTemplateMode('fixed')}>Fixed</button>
            <button type="button" aria-pressed={templateRules.templateMode !== 'fixed'} disabled={readOnly} onClick={() => templateRules.setTemplateMode('flexible')}>Flexible</button>
          </div>
        </div>
        <span className="cc-field-hint"><span>{templateRules.templateMode === 'fixed' ? 'Marketers fill in the open parts only.' : 'Marketers can also add, remove and reorder modules.'}</span></span>
        {templateRules.templateMode !== 'fixed' && <>
          <label className="cc-prop"><span>Any module can be added</span>
            <input type="checkbox" role="switch" checked={templateRules.allowed === null} disabled={readOnly} onChange={(e) => templateRules.setAllowed(e.target.checked ? null : ds.components.filter(inComponentList).map((c) => c.key))} />
          </label>
          {templateRules.allowed !== null && <div className="cc-settings-modules" role="group" aria-label="Modules marketers can add">
            {ds.components.filter(inComponentList).map((c) => <label key={c.key}>
              <input type="checkbox" checked={templateRules.allowed.includes(c.key)} disabled={readOnly}
                onChange={(e) => templateRules.setAllowed(e.target.checked ? [...templateRules.allowed, c.key] : templateRules.allowed.filter((k) => k !== c.key))} />
              <span>{c.name}</span>
            </label>)}
          </div>}
        </>}
        <span className="cc-field-hint"><span>Parts locked on a module are set here and can't be changed in emails made from this template.</span></span>
      </section>}

      <section className="cc-panel-section" data-section="brand">
        <span className="cc-settings-head"><strong className="cc-panel-label">Brand styles</strong><span>from {brands?.profiles.find(p => p.id === brands.current)?.name || ds.name}</span></span>
        {/* One design system, several brands: which one this email is for. Changing it is a new saved version. */}
        {brands && <label className="cc-field">Brand
          <select value={brands.current || ''} disabled={readOnly || !brands.onChange} onChange={(e) => brands.onChange?.(e.target.value || null)}>
            <option value="">{ds.name} (default)</option>
            {brands.profiles.map((profile) => <option key={profile.id} value={profile.id}>{profile.name}</option>)}
            {brands.current && !brands.profiles.some((p) => p.id === brands.current) && <option value={brands.current}>A brand that was removed</option>}
          </select>
          <span className="cc-field-hint"><span>Its logo, colors and fonts. Some components may not be offered for a brand.</span></span>
        </label>}
        <dl className="cc-brand-list">
          {brand.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <span className="cc-field-hint"><span>Content background is behind rows with no color of their own, at email width. Blank, it follows the brand’s.</span>
          {doc.contentBackground && !readOnly && <button type="button" className="eds-setting-link" onClick={() => setContentBackground(null)}>Use brand’s</button>}</span>
        {onOpenBrandStyles && <button type="button" className="cc-secondary cc-settings-brand" onClick={onOpenBrandStyles}><Palette size={14} aria-hidden="true" />Open brand styles</button>}
        {onUpdateBrandStyles
          ? <span className="cc-field-hint eds-brand-update"><span>The design system’s brand styles changed after this email was made.</span><button type="button" className="eds-setting-link" onClick={onUpdateBrandStyles}>Update brand styles</button></span>
          : <span className="cc-field-hint"><span>This email keeps the brand styles it was made with. When they change, use “Check for updates” in the menu to adopt them.</span></span>}
      </section>
    </div>
  )
}
