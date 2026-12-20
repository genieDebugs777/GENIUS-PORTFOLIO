import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import AdminIcon from '../components/admin/AdminIcon'
import { supabase } from '../lib/supabase'
import type { DbJourneyMilestone, PublicationStatus } from '../lib/portfolioJourney'
import '../styles/admin.css'
import '../styles/admin-cms.css'
import '../styles/admin-journey.css'

type FormValues = {
  year_label: string; chapter_number: string; title: string; subtitle: string;
  narrative: string; highlights: string; image_url: string; image_alt: string;
  display_order: string; status: PublicationStatus
}
const blank: FormValues = {
  year_label: '', chapter_number: '1', title: '', subtitle: '', narrative: '',
  highlights: '', image_url: '', image_alt: '', display_order: '0', status: 'draft',
}
function toForm(row: DbJourneyMilestone): FormValues {
  return {
    year_label: row.year_label, chapter_number: String(row.chapter_number), title: row.title,
    subtitle: row.subtitle, narrative: row.narrative, highlights: (row.highlights || []).join('\n'),
    image_url: row.image_url || '', image_alt: row.image_alt,
    display_order: String(row.display_order), status: row.status,
  }
}
function validImage(value: string) {
  if (!value) return true
  if (value.startsWith('/images/')) return !value.startsWith('//')
  try { return new URL(value).protocol === 'https:' } catch { return false }
}
function asLines(text: string) { return text.split(/\r?\n/).map(v => v.trim().replace(/^[-*•]\s*/, '')).filter(Boolean) }

export default function AdminJourneyPage() {
  const navigate = useNavigate()
  const [milestones, setMilestones] = useState<DbJourneyMilestone[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [form, setForm] = useState<FormValues>({ ...blank })
  const [snapshot, setSnapshot] = useState(JSON.stringify(blank))
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const dirty = JSON.stringify(form) !== snapshot
  const editing = milestones.find(m => m.id === selectedId)

  useEffect(() => {
    let active = true
    void supabase.from('journey_milestones').select('*')
      .order('display_order', { ascending: true })
      .order('chapter_number', { ascending: true })
      .then(({ data, error: dbError }) => {
        if (!active) return
        if (dbError) setError(`Unable to load Journey: ${dbError.message}`)
        else setMilestones((data ?? []) as DbJourneyMilestone[])
        setLoading(false)
      })
    return () => { active = false }
  }, [])

  function select(row: DbJourneyMilestone | null) {
    if (dirty && !window.confirm('Discard unsaved Journey changes?')) return
    const next = row ? toForm(row) : { ...blank, chapter_number: String(milestones.length + 1), display_order: String(milestones.length + 1) }
    setSelectedId(row?.id ?? null)
    setForm(next)
    setSnapshot(JSON.stringify(next))
    setError('')
    setSuccess('')
  }
  function update<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setForm(current => ({ ...current, [key]: value }))
    setSuccess('')
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    setError(''); setSuccess('')
    const chapter = Number(form.chapter_number)
    const order = Number(form.display_order)
    if (!form.title.trim() || !form.year_label.trim() || !form.narrative.trim()) {
      setError('Chapter title, period and narrative are required.'); return
    }
    if (!Number.isSafeInteger(chapter) || chapter < 1 || chapter > 999 || !Number.isSafeInteger(order) || order < 0 || order > 9999) {
      setError('Enter a valid positive chapter number and an order from 0 to 9999.'); return
    }
    if (!validImage(form.image_url.trim())) { setError('Image must be a /images/... path or an HTTPS URL.'); return }
    if (form.image_url.trim() && !form.image_alt.trim()) { setError('Provide alternative text for the image.'); return }
    const payload = {
      year_label: form.year_label.trim(), chapter_number: chapter, title: form.title.trim(),
      subtitle: form.subtitle.trim(), narrative: form.narrative.trim(),
      highlights: asLines(form.highlights), image_url: form.image_url.trim() || null,
      image_alt: form.image_alt.trim(), display_order: order, status: form.status,
    }
    setSaving(true)
    try {
      const query = selectedId
        ? supabase.from('journey_milestones').update(payload).eq('id', selectedId).select('*').single()
        : supabase.from('journey_milestones').insert(payload).select('*').single()
      const { data, error: dbError } = await query
      if (dbError) throw dbError
      const saved = data as DbJourneyMilestone
      setMilestones(current => [...current.filter(item => item.id !== saved.id), saved].sort((a,b) => a.display_order - b.display_order || a.chapter_number - b.chapter_number))
      setSelectedId(saved.id)
      const next = toForm(saved)
      setForm(next); setSnapshot(JSON.stringify(next))
      setSuccess(saved.status === 'published' ? 'Chapter saved and published. Public Journey will reflect the update on reload.' : 'Chapter saved privately.')
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to save this chapter.') }
    finally { setSaving(false) }
  }
  async function signOut() {
    if (dirty && !window.confirm('Discard unsaved changes and sign out?')) return
    const { error: err } = await supabase.auth.signOut()
    if (err) setError(err.message)
    else navigate('/admin/login', { replace: true })
  }
  const filtered = milestones.filter(m => `${m.title} ${m.year_label} ${m.subtitle}`.toLowerCase().includes(search.toLowerCase()))
  const field = (label: string, key: 'year_label'|'title'|'subtitle'|'image_url'|'image_alt'|'chapter_number'|'display_order', hint = '') => <label className="ga-cms-field"><span>{label}</span><input disabled={saving} value={form[key]} placeholder={hint} onChange={event => update(key, event.target.value)} /></label>

  return <main className="ga-dashboard">
    <aside className={`ga-sidebar ${menuOpen ? 'ga-sidebar-open' : ''}`}>
      <div className="ga-sidebar-head"><Link to="/" className="ga-sidebar-logo">GENIUS<span>.</span></Link><span className="ga-sidebar-caption">THE PRIVATE STUDIO</span></div>
      <div className="ga-sidebar-workspace"><div className="ga-workspace-icon">G.</div><div><strong>Personal workspace</strong><small>Portfolio management</small></div><AdminIcon name="chevron" size={15}/></div>
      <div className="ga-sidebar-section-label">WORKSPACE</div>
      <nav className="ga-side-nav" aria-label="Admin navigation">
        <Link className="ga-side-link" to="/admin"><AdminIcon name="grid" size={19}/> Overview</Link>
        <Link className="ga-side-link" to="/admin/projects"><AdminIcon name="layers" size={19}/> Projects</Link>
        <Link className="ga-side-link" to="/admin/case-studies"><AdminIcon name="book" size={19}/> Case studies</Link>
        <Link className="ga-side-link ga-side-active" to="/admin/journey"><AdminIcon name="route" size={19}/> Journey <span className="ga-current-dot"/></Link>
        <Link className="ga-side-link" to="/admin/site-content"><AdminIcon name="globe" size={19}/> Site content <AdminIcon name="arrowUpRight" size={15} className="ga-side-trail"/></Link>
    <Link className="ga-side-link" to="/admin/enquiries"><AdminIcon name="inbox" size={19}/> Enquiries <AdminIcon name="arrowUpRight" size={15} className="ga-side-trail"/></Link>
      </nav>
      <div className="ga-sidebar-section-label ga-sidebar-section-label-second">EXTERNAL</div>
      <Link className="ga-side-link" to="/" target="_blank" rel="noopener noreferrer"><AdminIcon name="globe" size={19}/> Public website <AdminIcon name="arrowUpRight" size={16} className="ga-side-trail"/></Link>
      <div className="ga-sidebar-bottom"><div className="ga-sidebar-system"><span className="ga-status-dot"/> {import.meta.env.PROD ? 'PRODUCTION WORKSPACE' : 'LOCAL DEVELOPMENT'} <span>v0.4</span></div><button className="ga-side-signout" type="button" onClick={() => void signOut()}><AdminIcon name="logout" size={19}/> Sign out <AdminIcon name="arrow" size={17}/></button></div>
    </aside>
    {menuOpen && <button type="button" className="ga-side-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)}/>}
    <div className="ga-dashboard-main">
      <header className="ga-dashboard-header"><div className="ga-header-left"><button type="button" className="ga-menu-button" onClick={() => setMenuOpen(value => !value)} aria-label="Toggle navigation"><AdminIcon name={menuOpen ? 'x' : 'menu'}/></button><span>WORKSPACE</span><AdminIcon name="chevron" size={14}/><strong>Journey</strong></div><div className="ga-header-right"><span className="ga-live-indicator"><span/> JOURNEY MANAGER</span><span className="ga-user-avatar">G</span></div></header>
      <div className="ga-dashboard-content ga-cms-content">
        <div className="ga-dashboard-title-row"><div><div className="ga-section-eyebrow"><span className="ga-mini-rule"/> CONTENT STUDIO / 03</div><h1>Shape your <em>journey.</em></h1><p>Every chapter is part of the story. Edit, reorder and publish milestones without changing code.</p></div><span className="ga-studio-mark">G<span>.</span></span></div>
        <div className="ga-cms-workspace">
          <section className="ga-cms-list" aria-label="Journey chapters">
            <div className="ga-cms-list-head"><div><span className="ga-section-eyebrow">CHAPTER LIBRARY</span><h2>Your timeline.</h2></div><button className="ga-cms-new" type="button" onClick={() => select(null)}>+ New</button></div>
            <input className="ga-cms-search" type="search" aria-label="Search journey chapters" placeholder="Search chapters…" value={search} onChange={event => setSearch(event.target.value)}/>
            <div className="ga-cms-items">
              {loading ? <p className="ga-journey-placeholder">Loading chapters…</p> : filtered.map(m => <button key={m.id} type="button" onClick={() => select(m)} className={`ga-cms-item ${selectedId === m.id ? 'ga-cms-item-active' : ''}`}><span><strong>{m.title}</strong><small>{m.year_label} · Chapter {String(m.chapter_number).padStart(2,'0')}</small></span><em className={`ga-cms-status ${m.status === 'published' ? 'ga-cms-published' : m.status === 'archived' ? 'ga-cms-archived' : ''}`}>{m.status}</em></button>)}
            </div><p className="ga-cms-hint">{milestones.length} saved chapters. Draft and archived entries stay private.</p>
          </section>
          <section className="ga-cms-editor" aria-label="Journey chapter editor">
            <div className="ga-cms-editor-head"><span className="ga-section-eyebrow">{selectedId ? 'EDIT EXISTING CHAPTER' : 'CREATE A CHAPTER'}</span><h2>{editing?.title || 'A new chapter.'}</h2><p>{selectedId ? 'Changes to published chapters appear on the public homepage after reload.' : 'Draft first, publish whenever the chapter is ready.'}</p></div>
            <form className="ga-cms-form" onSubmit={event => void save(event)}>
              <div className="ga-cms-two">{field('Chapter title', 'title', 'Finding My Direction')}{field('Period / year label','year_label','2026 or BEYOND')}</div>
              {field('Subtitle','subtitle','What this chapter represents')}
              <label className="ga-cms-field"><span>Chapter narrative</span><textarea disabled={saving} rows={7} required value={form.narrative} onChange={event => update('narrative',event.target.value)}/></label>
              <label className="ga-cms-field"><span>Highlights — one per line</span><textarea disabled={saving} rows={4} value={form.highlights} onChange={event => update('highlights',event.target.value)} placeholder={'Software Engineering\nCloud Engineering\nContinuous Learning'}/></label>
              <div className="ga-cms-two">{field('Image URL / /images path','image_url','/images/journey/journey-2026-direction.webp')}{field('Image alt text','image_alt','Editorial photograph representing this chapter')}</div>
              {form.image_url && validImage(form.image_url) && <div className="ga-journey-preview"><img src={form.image_url} alt={form.image_alt || 'Selected chapter image'} onError={event => {event.currentTarget.style.display = 'none'}}/><span>IMAGE PREVIEW · ASSETS IN /public/images/ ARE REFERENCED FROM THE SITE ROOT</span></div>}
              <div className="ga-cms-two">{field('Chapter number','chapter_number','1')}{field('Display order (smaller appears first)','display_order','1')}</div>
              <label className="ga-cms-field"><span>Publication status</span><select disabled={saving} value={form.status} onChange={event => update('status', event.target.value as PublicationStatus)}><option value="draft">Draft — private</option><option value="published">Published — public</option><option value="archived">Archived — private</option></select></label>
              {error && <p className="ga-cms-error" role="alert">{error}</p>}
              {success && <p className="ga-cms-success" role="status">{success}</p>}
              <div className="ga-cms-actions"><button type="submit" className="ga-cms-save" disabled={saving}>{saving ? 'Saving chapter…' : 'Save chapter'} <AdminIcon name="arrowUpRight" size={17}/></button><Link className="ga-cms-view" to="/#journey" target="_blank" rel="noopener noreferrer">View public Journey ↗</Link>{dirty && <small className="ga-journey-dirty">Unsaved changes</small>}</div>
            </form>
          </section>
        </div>
        <footer className="ga-dashboard-footer"><span>GENIUS. / PRIVATE STUDIO</span><span>BUILD THE STORY THAT BUILDS YOU — © 2026</span></footer>
      </div>
    </div>
  </main>
}
