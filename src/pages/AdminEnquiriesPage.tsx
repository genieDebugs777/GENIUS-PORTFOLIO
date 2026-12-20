import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import AdminIcon from '../components/admin/AdminIcon'
import { supabase } from '../lib/supabase'
import '../styles/admin.css'
import '../styles/admin-cms.css'
import '../styles/admin-enquiries.css'

type EnquiryStatus = 'new' | 'in_progress' | 'responded' | 'closed' | 'spam'
type EnquiryCategory = 'career' | 'collaboration' | 'services' | 'general'
type Enquiry = {
  id: string
  category: EnquiryCategory
  sender_name: string
  sender_email: string
  message: string
  status: EnquiryStatus
  internal_notes: string
  created_at: string
  updated_at: string
}
const statuses: {value: EnquiryStatus; label: string}[] = [
  {value:'new',label:'New'}, {value:'in_progress',label:'In progress'},
  {value:'responded',label:'Responded'}, {value:'closed',label:'Closed'}, {value:'spam',label:'Spam'},
]
const categories: Record<EnquiryCategory,string> = {
  career:'Career opportunity', collaboration:'Collaboration', services:'Services', general:'General enquiry',
}
function formatDate(value: string) {
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? 'Date unavailable' : new Intl.DateTimeFormat('en-ZA', { dateStyle:'medium', timeStyle:'short' }).format(d)
}
function replyLink(item: Enquiry) {
  const subject = `Re: Your Project GENIUS. enquiry (${categories[item.category]})`
  return `mailto:${encodeURIComponent(item.sender_email)}?subject=${encodeURIComponent(subject)}`
}
export default function AdminEnquiriesPage() {
  const navigate = useNavigate()
  const [enquiries,setEnquiries] = useState<Enquiry[]>([])
  const [selectedId,setSelectedId] = useState<string | null>(null)
  const [filter,setFilter] = useState<EnquiryStatus | 'all'>('all')
  const [search,setSearch] = useState('')
  const [status,setStatus] = useState<EnquiryStatus>('new')
  const [notes,setNotes] = useState('')
  const [savedSnapshot,setSavedSnapshot] = useState('')
  const [loading,setLoading] = useState(true)
  const [saving,setSaving] = useState(false)
  const [refreshing,setRefreshing] = useState(false)
  const [error,setError] = useState('')
  const [notice,setNotice] = useState('')
  const [menuOpen,setMenuOpen] = useState(false)
  const current = enquiries.find(e=>e.id===selectedId) ?? null
  const dirty = Boolean(current) && JSON.stringify({status,notes}) !== savedSnapshot

  const visible = useMemo(()=> enquiries.filter(e=>{
    const matchesStatus = filter==='all' || e.status===filter
    const needle=search.trim().toLowerCase()
    const matchesSearch = !needle || [e.sender_name,e.sender_email,e.message,categories[e.category]].some(v=>v.toLowerCase().includes(needle))
    return matchesStatus && matchesSearch
  }),[enquiries,filter,search])
  const newCount = enquiries.filter(e=>e.status==='new').length

  useEffect(()=>{
    let active=true
    void supabase.from('enquiries').select('id,category,sender_name,sender_email,message,status,internal_notes,created_at,updated_at')
      .order('created_at',{ascending:false}).limit(500)
      .then(({data,error:dbError})=>{
        if(!active)return
        if(dbError)setError(`Unable to load enquiries: ${dbError.message}`)
        else setEnquiries((data??[]) as Enquiry[])
        setLoading(false)
      })
    return ()=>{active=false}
  },[])

  function select(item: Enquiry) {
    if(item.id===selectedId)return
    if(dirty && !window.confirm('Discard unsaved changes to this enquiry?'))return
    setSelectedId(item.id);setStatus(item.status);setNotes(item.internal_notes)
    setSavedSnapshot(JSON.stringify({status:item.status,notes:item.internal_notes}))
    setError('');setNotice('')
  }
  async function reload() {
    if(dirty && !window.confirm('Discard unsaved changes and refresh enquiries?'))return
    setRefreshing(true);setError('');setNotice('')
    try {
      const {data,error:dbError}=await supabase.from('enquiries')
        .select('id,category,sender_name,sender_email,message,status,internal_notes,created_at,updated_at')
        .order('created_at',{ascending:false}).limit(500)
      if(dbError)throw dbError
      const rows=(data??[]) as Enquiry[]
      setEnquiries(rows)
      if(current){
        const refreshed=rows.find(e=>e.id===current.id)
        if(refreshed){setStatus(refreshed.status);setNotes(refreshed.internal_notes);setSavedSnapshot(JSON.stringify({status:refreshed.status,notes:refreshed.internal_notes}))}
        else {setSelectedId(null);setSavedSnapshot('')}
      }
    }catch(cause){setError(cause instanceof Error?cause.message:'Unable to refresh enquiries.')}
    finally{setRefreshing(false)}
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if(!current||saving||!dirty)return
    setSaving(true);setError('');setNotice('')
    try {
      if(notes.length>10000)throw Error('Private notes must be 10,000 characters or less.')
      const {data,error:dbError}=await supabase.from('enquiries')
        .update({status,internal_notes:notes})
        .eq('id',current.id)
        .select('id,category,sender_name,sender_email,message,status,internal_notes,created_at,updated_at')
        .single()
      if(dbError)throw dbError
      const updated=data as Enquiry
      setEnquiries(list=>list.map(e=>e.id===updated.id?updated:e))
      setStatus(updated.status);setNotes(updated.internal_notes)
      setSavedSnapshot(JSON.stringify({status:updated.status,notes:updated.internal_notes}))
      setNotice('Status and private notes saved. No email was sent.')
    }catch(cause){setError(cause instanceof Error?cause.message:'Unable to save changes.')}
    finally{setSaving(false)}
  }
  async function signOut(){
    if(dirty&&!window.confirm('Discard unsaved changes and sign out?'))return
    const {error:authError}=await supabase.auth.signOut()
    if(authError)setError(authError.message)
    else navigate('/admin/login',{replace:true})
  }
  return <main className="ga-dashboard">
    <aside className={`ga-sidebar ${menuOpen?'ga-sidebar-open':''}`}>
      <div className="ga-sidebar-head"><Link to="/" className="ga-sidebar-logo">GENIUS<span>.</span></Link><span className="ga-sidebar-caption">THE PRIVATE STUDIO</span></div>
      <div className="ga-sidebar-workspace"><div className="ga-workspace-icon">G.</div><div><strong>Personal workspace</strong><small>Portfolio management</small></div><AdminIcon name="chevron" size={15}/></div>
      <div className="ga-sidebar-section-label">WORKSPACE</div>
      <nav className="ga-side-nav" aria-label="Admin navigation">
        <Link className="ga-side-link" to="/admin"><AdminIcon name="grid" size={19}/> Overview</Link>
        <Link className="ga-side-link" to="/admin/projects"><AdminIcon name="layers" size={19}/> Projects</Link>
        <Link className="ga-side-link" to="/admin/case-studies"><AdminIcon name="book" size={19}/> Case studies</Link>
        <Link className="ga-side-link" to="/admin/journey"><AdminIcon name="route" size={19}/> Journey</Link>
        <Link className="ga-side-link" to="/admin/site-content"><AdminIcon name="globe" size={19}/> Site content</Link>
        <Link className="ga-side-link ga-side-active" to="/admin/enquiries"><AdminIcon name="inbox" size={19}/> Enquiries <span className="ga-current-dot"/></Link>
      </nav>
      <div className="ga-sidebar-section-label ga-sidebar-section-label-second">EXTERNAL</div>
      <Link className="ga-side-link" to="/" target="_blank" rel="noopener noreferrer"><AdminIcon name="globe" size={19}/> Public website <AdminIcon name="arrowUpRight" size={16} className="ga-side-trail"/></Link>
      <div className="ga-sidebar-bottom"><div className="ga-sidebar-system"><span className="ga-status-dot"/> {import.meta.env.PROD ? 'PRODUCTION WORKSPACE' : 'LOCAL DEVELOPMENT'} <span>v0.6</span></div><button type="button" className="ga-side-signout" onClick={()=>void signOut()}><AdminIcon name="logout" size={19}/> Sign out <AdminIcon name="arrow" size={17}/></button></div>
    </aside>
    {menuOpen&&<button type="button" className="ga-side-backdrop" aria-label="Close navigation" onClick={()=>setMenuOpen(false)}/>}
    <div className="ga-dashboard-main">
      <header className="ga-dashboard-header"><div className="ga-header-left"><button type="button" className="ga-menu-button" onClick={()=>setMenuOpen(v=>!v)} aria-label="Toggle navigation"><AdminIcon name={menuOpen?'x':'menu'}/></button><span>WORKSPACE</span><AdminIcon name="chevron" size={14}/><strong>Enquiries</strong></div><div className="ga-header-right"><span className="ga-live-indicator"><span/> PRIVATE CORRESPONDENCE</span><span className="ga-user-avatar">G</span></div></header>
      <div className="ga-dashboard-content ga-cms-content ga-enquiries-content">
        <div className="ga-dashboard-title-row"><div><div className="ga-section-eyebrow"><span className="ga-mini-rule"/> CONVERSATIONS / 05</div><h1>Every message, <em>matters.</em></h1><p>A quiet place for opportunities, collaborators and conversations worth continuing.</p></div><span className="ga-studio-mark">G<span>.</span></span></div>
        <div className="ga-enquiries-overview"><div><span>ALL ENQUIRIES</span><strong>{enquiries.length.toString().padStart(2,'0')}</strong></div><div><span>NEW MESSAGES</span><strong>{newCount.toString().padStart(2,'0')}</strong></div><div><span>AWAITING FOLLOW-UP</span><strong>{enquiries.filter(e=>e.status==='in_progress').length.toString().padStart(2,'0')}</strong></div></div>
        <div className="ga-cms-workspace ga-enquiries-workspace">
          <section className="ga-cms-list" aria-label="Enquiry inbox">
            <div className="ga-cms-list-head"><div><span className="ga-section-eyebrow">MESSAGE LIBRARY</span><h2>Your inbox.</h2></div><button className="ga-enquiries-refresh" type="button" onClick={()=>void reload()} disabled={refreshing||loading}><AdminIcon name="refresh" size={16}/> Refresh</button></div>
            <div className="ga-enquiries-filters"><label><span className="ga-enquiries-visually-hidden">Search enquiries</span><input placeholder="Search conversations…" value={search} onChange={e=>setSearch(e.target.value)}/></label><label><span className="ga-enquiries-visually-hidden">Filter by status</span><select value={filter} onChange={e=>setFilter(e.target.value as EnquiryStatus|'all')}><option value="all">All statuses</option>{statuses.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}</select></label></div>
            {loading?<p className="ga-enquiries-placeholder">Loading your inbox…</p>:visible.length===0?<p className="ga-enquiries-placeholder">{enquiries.length===0?'No enquiries received yet. Messages will appear here after the contact form receives them.':'No messages match these filters.'}</p>:<div className="ga-cms-items ga-enquiries-list">{visible.map(item=><button type="button" key={item.id} className={`ga-cms-item ga-enquiries-item ${item.id===selectedId?'ga-cms-item-active':''}`} onClick={()=>select(item)}><span className="ga-enquiries-message-summary"><span className="ga-enquiries-item-top"><strong>{item.sender_name}</strong><small>{formatDate(item.created_at)}</small></span><span className="ga-enquiries-subject">{categories[item.category]}</span><span className="ga-enquiries-preview">{item.message}</span><span className={`ga-enquiries-state ga-enquiries-state-${item.status}`}>{statuses.find(s=>s.value===item.status)?.label}</span></span></button>)}</div>}
            <p className="ga-cms-hint">Showing the most recent 500 enquiries. This workspace does not send or delete messages.</p>
          </section>
          <section className="ga-cms-editor ga-enquiries-editor" aria-label="Selected enquiry">
            {!current?<div className="ga-enquiries-empty"><span className="ga-enquiries-empty-icon"><AdminIcon name="mail" size={30}/></span><span className="ga-section-eyebrow">YOUR CORRESPONDENCE</span><h2>Make room for <em>conversation.</em></h2><p>{loading?'Retrieving your messages.':'Choose a message from the inbox to view its details and manage your response.'}</p></div>:<>
              <div className="ga-cms-editor-head"><span className="ga-section-eyebrow">INQUIRY / {categories[current.category].toUpperCase()}</span><h2>{current.sender_name}<span>.</span></h2><p>Received {formatDate(current.created_at)}</p></div>
              <div className="ga-enquiries-meta"><div><span>FROM</span><strong>{current.sender_email}</strong></div><div><span>LAST UPDATED</span><strong>{formatDate(current.updated_at)}</strong></div></div>
              <div className="ga-enquiries-letter"><span className="ga-section-eyebrow">ORIGINAL MESSAGE</span><p>{current.message}</p></div>
              <a className="ga-enquiries-reply" href={replyLink(current)}><AdminIcon name="mail" size={17}/> Reply in your email app <AdminIcon name="arrowUpRight" size={16}/></a>
              <form className="ga-cms-form ga-enquiries-form" onSubmit={event=>void save(event)}>
                <div className="ga-cms-two"><label className="ga-cms-field"><span>WORKFLOW STATUS</span><select value={status} disabled={saving} onChange={e=>{setStatus(e.target.value as EnquiryStatus);setNotice('')}}>{statuses.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}</select></label><div className="ga-enquiries-guidance"><span>PRIVATE MANAGEMENT</span><p>Status labels and internal notes are visible only to authorized administrators.</p></div></div>
                <label className="ga-cms-field"><span>INTERNAL NOTES</span><textarea rows={6} maxLength={10000} value={notes} disabled={saving} placeholder="Follow-up actions, context and reminders…" onChange={e=>{setNotes(e.target.value);setNotice('')}}/></label>
                {dirty&&<p className="ga-enquiries-dirty">You have unsaved changes.</p>}
                <div className="ga-enquiries-save-row"><button type="submit" className="ga-enquiries-save" disabled={!dirty||saving}>{saving?'Saving…':'Save enquiry changes'} <AdminIcon name="arrow" size={16}/></button><span>No automatic email is sent when saving.</span></div>
              </form>
            </>}
          </section>
        </div>
        {error&&<p className="ga-enquiries-alert" role="alert">{error}</p>}
        {notice&&<p className="ga-enquiries-success" role="status">{notice}</p>}
        <footer className="ga-dashboard-footer"><span>GENIUS. / PRIVATE CORRESPONDENCE</span><span>BUILT WITH PURPOSE — © {new Date().getFullYear()}</span></footer>
      </div>
    </div>
  </main>
}
