import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import AdminIcon from '../components/admin/AdminIcon'
import { supabase } from '../lib/supabase'
import { defaultProfile, normalizeProfile, SITE_CONTENT_KEY, type SiteProfile } from '../lib/siteContent'
import '../styles/admin.css'
import '../styles/admin-cms.css'
import '../styles/admin-site-content.css'

type Status = 'draft' | 'published' | 'archived'
type Section = 'identity' | 'about' | 'contact'
const navigation: {key:Section;title:string;subtitle:string}[] = [
  {key:'identity',title:'Identity & hero',subtitle:'Your opening impression'},
  {key:'about',title:'About me',subtitle:'The blueprint behind the work'},
  {key:'contact',title:'Contact & social links',subtitle:'Where opportunities reach you'},
]
function validPublicLink(url:string) {
  if (!url) return true
  if (url.startsWith('/')) return !url.startsWith('//') && !url.includes('\\')
  try { const parsed=new URL(url); return parsed.protocol === 'https:' } catch {return false}
}
export default function AdminSiteContentPage() {
  const navigate=useNavigate()
  const [section,setSection]=useState<Section>('identity')
  const [form,setForm]=useState<SiteProfile>(()=>structuredClone(defaultProfile))
  const [snapshot,setSnapshot]=useState(JSON.stringify(defaultProfile))
  const [recordId,setRecordId]=useState<string|null>(null)
  const [status,setStatus]=useState<Status>('draft')
  const [savedStatus,setSavedStatus]=useState<Status>('draft')
  const [loading,setLoading]=useState(true)
  const [saving,setSaving]=useState(false)
  const [error,setError]=useState('')
  const [notice,setNotice]=useState('')
  const [menuOpen,setMenuOpen]=useState(false)
  const dirty=JSON.stringify(form)!==snapshot || status!==savedStatus

  useEffect(()=>{
    let active=true
    void supabase.from('site_content').select('id,content,status').eq('content_key',SITE_CONTENT_KEY).maybeSingle()
      .then(({data,error:dbError})=>{
        if(!active)return
        if(dbError)setError(`Unable to retrieve site content: ${dbError.message}`)
        else if(data){
          const next=normalizeProfile(data.content)
          setRecordId(data.id as string);setForm(next);setSnapshot(JSON.stringify(next))
          setStatus(data.status as Status);setSavedStatus(data.status as Status)
        }
        setLoading(false)
      })
    return()=>{active=false}
  },[])

  function update<K extends keyof SiteProfile>(key:K,value:SiteProfile[K]) {
    setForm(current=>({...current,[key]:value}));setNotice('')
  }
  function updateChapter(index:number,key:'title'|'subtitle'|'text',value:string){
    setForm(current=>({...current,aboutChapters:current.aboutChapters.map((ch,i)=>i===index?{...ch,[key]:value}:ch)}))
    setNotice('')
  }
  function select(next:Section){setSection(next);setError('');setNotice('')}
  async function save(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    if(saving||loading)return
    setError('');setNotice('')
    if(!form.name.trim()||!form.title.trim()||!form.heroLine1.trim()||!form.heroLine2.trim()||!form.heroIntro.trim()) {
      setError('Your name, title and hero messaging cannot be empty.');return
    }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {setError('Enter a valid public contact email address.');return}
    if(!validPublicLink(form.githubUrl.trim())||!validPublicLink(form.linkedinUrl.trim())||!validPublicLink(form.cvUrl.trim())) {
      setError('Social and CV links must be HTTPS addresses or valid /public asset paths.');return
    }
    if(form.aboutChapters.some(ch=>!ch.title.trim()||!ch.text.trim())) {setError('Every About chapter needs a title and description.');return}
    if(form.name.length>120||form.heroIntro.length>700||form.availability.length>700){setError('One or more text fields exceed the allowed length.');return}
    setSaving(true)
    try{
      const content={...form,name:form.name.trim(),title:form.title.trim(),email:form.email.trim(),
        githubUrl:form.githubUrl.trim(),linkedinUrl:form.linkedinUrl.trim(),cvUrl:form.cvUrl.trim()}
      const payload={content_key:SITE_CONTENT_KEY,content,status}
      const operation=recordId
        ?supabase.from('site_content').update(payload).eq('id',recordId).select('id,content,status').single()
        :supabase.from('site_content').insert(payload).select('id,content,status').single()
      const {data,error:dbError}=await operation
      if(dbError)throw dbError
      const normalized=normalizeProfile(data.content)
      setForm(normalized);setSnapshot(JSON.stringify(normalized))
      setRecordId(data.id as string);setStatus(data.status as Status);setSavedStatus(data.status as Status)
      setNotice(data.status==='published'?'Changes published. Reload the public homepage to view them.':'Changes saved privately. Public website shows editorial defaults while this record is private.')
    }catch(cause){setError(cause instanceof Error?cause.message:'Unable to save site content.')}
    finally{setSaving(false)}
  }
  async function signOut(){
    if(dirty&&!window.confirm('Discard unsaved edits and sign out?'))return
    const {error:authError}=await supabase.auth.signOut()
    if(authError)setError(authError.message)
    else navigate('/admin/login',{replace:true})
  }
  const field=(key:Exclude<keyof SiteProfile,'aboutChapters'>,label:string,options?:{multiline?:boolean;placeholder?:string})=>
    <label className="ga-cms-field"><span>{label}</span>{options?.multiline
      ? <textarea rows={3} disabled={saving||loading} value={form[key]} placeholder={options.placeholder} onChange={event=>update(key,event.target.value)}/>
      : <input disabled={saving||loading} value={form[key]} placeholder={options?.placeholder} onChange={event=>update(key,event.target.value)}/>}
    </label>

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
        <Link className="ga-side-link ga-side-active" to="/admin/site-content"><AdminIcon name="globe" size={19}/> Site content <span className="ga-current-dot"/></Link>
        <Link className="ga-side-link" to="/admin/enquiries"><AdminIcon name="inbox" size={19}/> Enquiries <AdminIcon name="arrowUpRight" size={15} className="ga-side-trail"/></Link>
      </nav>
      <div className="ga-sidebar-section-label ga-sidebar-section-label-second">EXTERNAL</div>
      <Link className="ga-side-link" to="/" target="_blank" rel="noopener noreferrer"><AdminIcon name="globe" size={19}/> Public website <AdminIcon name="arrowUpRight" size={16} className="ga-side-trail"/></Link>
      <div className="ga-sidebar-bottom"><div className="ga-sidebar-system"><span className="ga-status-dot"/> {import.meta.env.PROD ? 'PRODUCTION WORKSPACE' : 'LOCAL DEVELOPMENT'} <span>v0.5</span></div><button className="ga-side-signout" type="button" onClick={()=>void signOut()}><AdminIcon name="logout" size={19}/> Sign out <AdminIcon name="arrow" size={17}/></button></div>
    </aside>
    {menuOpen&&<button type="button" className="ga-side-backdrop" aria-label="Close navigation" onClick={()=>setMenuOpen(false)}/>}
    <div className="ga-dashboard-main">
      <header className="ga-dashboard-header"><div className="ga-header-left"><button type="button" className="ga-menu-button" onClick={()=>setMenuOpen(v=>!v)} aria-label="Toggle navigation"><AdminIcon name={menuOpen?'x':'menu'}/></button><span>WORKSPACE</span><AdminIcon name="chevron" size={14}/><strong>Site content</strong></div><div className="ga-header-right"><span className="ga-live-indicator"><span/> CONTENT STUDIO</span><span className="ga-user-avatar">G</span></div></header>
      <div className="ga-dashboard-content ga-cms-content">
        <div className="ga-dashboard-title-row"><div><div className="ga-section-eyebrow"><span className="ga-mini-rule"/> CONTENT STUDIO / 04</div><h1>Shape your <em>voice.</em></h1><p>Keep the GENIUS. visual identity. Refine the words and connections that represent you.</p></div><span className="ga-studio-mark">G<span>.</span></span></div>
        <div className="ga-cms-workspace">
          <section className="ga-cms-list" aria-label="Content sections">
            <div className="ga-cms-list-head"><div><span className="ga-section-eyebrow">CONTENT LIBRARY</span><h2>Your narrative.</h2></div></div>
            <div className="ga-cms-items">{navigation.map(item=><button type="button" key={item.key} className={`ga-cms-item ${section===item.key?'ga-cms-item-active':''}`} onClick={()=>select(item.key)}><span><strong>{item.title}</strong><small>{item.subtitle}</small></span><AdminIcon name="chevron" size={16}/></button>)}</div>
            <p className="ga-cms-hint">One controlled content record. All sections are saved together. Unsaved edits remain when switching sections.</p>
          </section>
          <section className="ga-cms-editor" aria-label="Site content editor"><div className="ga-cms-editor-head"><span className="ga-section-eyebrow">EDIT / {section.toUpperCase()}</span><h2>{navigation.find(item=>item.key===section)?.title}.</h2><p>{recordId?'Your saved site profile is loaded.':'First save creates a site profile using your existing homepage copy.'}</p></div>
            <form className="ga-cms-form" onSubmit={event=>void save(event)}>
              {section==='identity'&&<>
                <div className="ga-cms-two">{field('name','Display name')}{field('title','Professional title')}</div>
                <div className="ga-cms-two">{field('heroLine1','Hero first line',{multiline:true})}{field('heroLine2','Hero highlighted line',{multiline:true})}</div>
                {field('heroIntro','Hero introduction',{multiline:true})}
                {field('cvUrl','CV path or URL',{placeholder:'/cv/Genius_Kekana_CV.pdf'})}
                <p className="ga-site-note">The signature wordmark, hero artwork and visual layout remain unchanged. A local CV path must correspond to a file inside your public folder.</p>
              </>}
              {section==='about'&&<>
                {field('aboutIntro','About section introduction',{multiline:true})}
                {form.aboutChapters.map((chapter,i)=><fieldset className="ga-site-chapter" key={i}><legend>CHAPTER {String(i+1).padStart(2,'0')}</legend>
                  <div className="ga-cms-two"><label className="ga-cms-field"><span>Chapter heading</span><input disabled={saving} value={chapter.title} onChange={event=>updateChapter(i,'title',event.target.value)}/></label><label className="ga-cms-field"><span>Subtitle</span><input disabled={saving} value={chapter.subtitle} onChange={event=>updateChapter(i,'subtitle',event.target.value)}/></label></div>
                  <label className="ga-cms-field"><span>Chapter narrative</span><textarea disabled={saving} rows={4} value={chapter.text} onChange={event=>updateChapter(i,'text',event.target.value)}/></label>
                </fieldset>)}
              </>}
              {section==='contact'&&<>
                {field('contactHeading','Contact section heading')}
                {field('contactIntro','Contact section introduction',{multiline:true})}
                {field('availability','Availability message',{multiline:true})}
                <div className="ga-cms-two">{field('email','Public contact email')}{field('location','Location')}</div>
                {field('githubUrl','GitHub profile URL',{placeholder:'https://github.com/...'})}
                {field('linkedinUrl','LinkedIn profile URL (optional)',{placeholder:'https://www.linkedin.com/in/...'})}
                <p className="ga-site-note">Leave LinkedIn empty until your profile is ready. This changes your public contact link, not the server-side destination for enquiry notification emails.</p>
              </>}
              <label className="ga-cms-field"><span>Publication status</span><select disabled={saving||loading} value={status} onChange={event=>{setStatus(event.target.value as Status);setNotice('')}}><option value="draft">Draft — private</option><option value="published">Published — public</option><option value="archived">Archived — private</option></select></label>
              {loading&&<p role="status">Loading site content…</p>}
              {error&&<p className="ga-cms-error" role="alert">{error}</p>}
              {notice&&<p className="ga-cms-success" role="status">{notice}</p>}
              <div className="ga-cms-actions"><button className="ga-cms-save" type="submit" disabled={saving||loading}>{saving?'Saving site content…':'Save all sections'} <AdminIcon name="arrowUpRight" size={17}/></button><Link to="/" target="_blank" rel="noopener noreferrer" className="ga-cms-view">View public homepage ↗</Link>{dirty&&<small className="ga-site-unsaved">Unsaved changes</small>}</div>
            </form>
          </section>
        </div><footer className="ga-dashboard-footer"><span>GENIUS. / PRIVATE STUDIO</span><span>MORE THAN A NAME — © 2026</span></footer>
      </div>
    </div>
  </main>
}
