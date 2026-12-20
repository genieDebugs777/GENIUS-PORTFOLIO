import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { supabase } from '../lib/supabase'
import { caseStudies } from '../data/caseStudies'
import type { DbProject } from '../lib/portfolioProjects'
import AdminIcon from '../components/admin/AdminIcon'
import '../styles/admin.css'
import '../styles/admin-cms.css'

type FormState = {
  slug: string; title: string; summary: string; description: string; category: string;
  discipline: string; lifecycle_status: string; origin: string; collaborative: boolean;
  year: string; technologies: string; cover_image: string;
  repository_url: string; live_url: string; featured: boolean; featured_order: string;
  display_order: string; status: 'draft'|'published'|'archived';
}
const blank: FormState = {
  slug:'',title:'',summary:'',description:'',category:'Software Engineering',discipline:'application',
  lifecycle_status:'prototype',origin:'academic',collaborative:false,
  year:String(new Date().getFullYear()),technologies:'',cover_image:'',repository_url:'',live_url:'',
  featured:false,featured_order:'',display_order:'0',status:'draft',
}
function projectToForm(p: DbProject): FormState {
  return {
    slug:p.slug,title:p.title,summary:p.summary,description:p.description,category:p.category,
    discipline:p.discipline,lifecycle_status:p.lifecycle_status,origin:p.origin,collaborative:p.collaborative,
    year:String(p.year??''),technologies:(p.technologies??[]).join(', '),cover_image:p.cover_image??'',
    repository_url:p.repository_url??'',live_url:p.live_url??'',featured:p.featured,
    featured_order:String(p.featured_order??''),display_order:String(p.display_order),status:p.status,
  }
}
const options = {
  discipline: [['application','Application'],['security','Security'],['infrastructure','Infrastructure'],['database','Database'],['research','Research']],
  lifecycle_status: [['prototype','Prototype'],['completed','Completed'],['research','Research']],
  origin: [['academic','Academic'],['personal','Personal']],
  status: [['draft','Draft — private'],['published','Published — public'],['archived','Archived — private']],
}
function validHttpUrl(value: string) {
  if (!value) return true
  try {const uri=new URL(value);return uri.protocol==='https:' || (uri.protocol==='http:' && ['localhost','127.0.0.1'].includes(uri.hostname))} catch{return false}
}

export default function AdminProjectsPage(){
 const navigate=useNavigate()
 const [rows,setRows]=useState<DbProject[]>([])
 const [selected,setSelected]=useState<string|null>(null)
 const [form,setForm]=useState<FormState>(blank)
 const [original,setOriginal]=useState(JSON.stringify(blank))
 const [busy,setBusy]=useState(false)
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState('')
 const [success,setSuccess]=useState('')
 const [filter,setFilter]=useState('')
 const [menuOpen,setMenuOpen]=useState(false)
 const dirty=JSON.stringify(form)!==original
 const editing=selected!==null

 useEffect(()=>{
  let active=true
  void supabase.from('projects').select('*').order('display_order',{ascending:true}).then(({data,error:err})=>{
    if(!active)return
    if(err)setError(`Unable to load projects: ${err.message}`)
    else setRows((data??[]) as DbProject[])
    setLoading(false)
  })
  return()=>{active=false}
 },[])

 function choose(item:DbProject|null){
  if(dirty && !window.confirm('Discard your unsaved project changes?'))return
  const next=item?projectToForm(item):{...blank}
  setSelected(item?.id??null);setForm(next);setOriginal(JSON.stringify(next));setError('');setSuccess('')
 }
 function change<K extends keyof FormState>(key:K,value:FormState[K]){setForm(f=>({...f,[key]:value}));setSuccess('')}
 async function save(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(busy)return
  setError('');setSuccess('')
  const slug=form.slug.trim().toLowerCase()
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)){setError('Use a lowercase URL slug such as link-ride.');return}
  if(!form.title.trim()||form.title.length>160){setError('Enter a title of 1–160 characters.');return}
  if(!form.category.trim()){setError('Enter a category.');return}
  if(form.year && (!Number.isInteger(Number(form.year))||Number(form.year)<2000||Number(form.year)>2100)){setError('Enter a valid project year between 2000 and 2100.');return}
  if(![form.repository_url,form.live_url].every(v=>validHttpUrl(v.trim()))){setError('Repository and demo links must be valid HTTPS addresses.');return}
  if(form.cover_image.trim() && !form.cover_image.startsWith('/') && !validHttpUrl(form.cover_image.trim())){setError('Cover image must be a local /images/... path or HTTPS URL.');return}
  const payload={
    slug,title:form.title.trim(),summary:form.summary.trim(),description:form.description.trim(),
    category:form.category.trim(),discipline:form.discipline,lifecycle_status:form.lifecycle_status,
    origin:form.origin,collaborative:form.collaborative,
    project_type:form.origin,year:form.year?Number(form.year):null,
    technologies:Array.from(new Set(form.technologies.split(',').map(v=>v.trim()).filter(Boolean))),
    cover_image:form.cover_image.trim()||null,repository_url:form.repository_url.trim()||null,
    live_url:form.live_url.trim()||null,featured:form.featured,
    featured_order:form.featured&&form.featured_order?Number(form.featured_order):null,
    display_order:Number(form.display_order)||0,status:form.status,
  }
  setBusy(true)
  try{
   // Explicit allowlisted fields: no browser ability to write admin metadata or arbitrary columns.
   const request=selected?supabase.from('projects').update(payload).eq('id',selected).select('*').single():supabase.from('projects').insert(payload).select('*').single()
   const {data,error:saveError}=await request
   if(saveError)throw saveError
   const saved=data as DbProject
   setRows(prev=>[...prev.filter(p=>p.id!==saved.id),saved].sort((a,b)=>a.display_order-b.display_order))
   setSelected(saved.id)
   const next=projectToForm(saved);setForm(next);setOriginal(JSON.stringify(next))
   setSuccess(saved.status==='published'?'Project saved and published. Public pages will show it on reload.':'Project saved privately.')
  }catch(err){setError(err instanceof Error?err.message:'Unable to save project.')}finally{setBusy(false)}
 }
 async function signOut(){
  if(dirty&&!window.confirm('Discard unsaved changes and sign out?'))return
  const {error:outError}=await supabase.auth.signOut()
  if(outError)setError(outError.message)
  else navigate('/admin/login',{replace:true})
 }
 const visible=rows.filter(p=>`${p.title} ${p.slug} ${p.category}`.toLowerCase().includes(filter.toLowerCase()))
 const field=(label:string,key:keyof FormState,extra?:{placeholder?:string;type?:string})=><label className="ga-cms-field"><span>{label}</span><input disabled={busy} type={extra?.type||'text'} placeholder={extra?.placeholder} value={String(form[key])} onChange={e=>change(key,e.target.value as never)} /></label>
 const select=(label:string,key:'discipline'|'lifecycle_status'|'origin'|'status')=><label className="ga-cms-field"><span>{label}</span><select value={form[key]} disabled={busy} onChange={e=>change(key,e.target.value)}>{options[key].map(([value,name])=><option value={value} key={value}>{name}</option>)}</select></label>
 return <main className="ga-dashboard">
  <aside className={`ga-sidebar ${menuOpen?'ga-sidebar-open':''}`}>
   <div className="ga-sidebar-head"><Link to="/" className="ga-sidebar-logo">GENIUS<span>.</span></Link><span className="ga-sidebar-caption">THE PRIVATE STUDIO</span></div>
   <div className="ga-sidebar-workspace"><div className="ga-workspace-icon">G.</div><div><strong>Personal workspace</strong><small>Portfolio management</small></div><AdminIcon name="chevron" size={15}/></div>
   <div className="ga-sidebar-section-label">WORKSPACE</div>
   <nav className="ga-side-nav" aria-label="Admin navigation">
    <Link className="ga-side-link" to="/admin"><AdminIcon name="grid" size={19}/> Overview</Link>
    <Link className="ga-side-link ga-side-active" to="/admin/projects"><AdminIcon name="layers" size={19}/> Projects <span className="ga-current-dot"/></Link>
    <Link className="ga-side-link" to="/admin/case-studies"><AdminIcon name="book" size={19}/> Case studies</Link>
    <Link className="ga-side-link" to="/admin/journey"><AdminIcon name="route" size={19}/> Journey <AdminIcon name="arrowUpRight" size={15} className="ga-side-trail"/></Link>
    <Link className="ga-side-link" to="/admin/site-content"><AdminIcon name="globe" size={19}/> Site content <AdminIcon name="arrowUpRight" size={15} className="ga-side-trail"/></Link>
    <Link className="ga-side-link" to="/admin/enquiries"><AdminIcon name="inbox" size={19}/> Enquiries <AdminIcon name="arrowUpRight" size={15} className="ga-side-trail"/></Link>
   </nav>
   <div className="ga-sidebar-section-label ga-sidebar-section-label-second">EXTERNAL</div>
   <Link className="ga-side-link" to="/" target="_blank" rel="noopener noreferrer"><AdminIcon name="globe" size={19}/> Public website <AdminIcon name="arrowUpRight" size={16} className="ga-side-trail"/></Link>
   <div className="ga-sidebar-bottom"><div className="ga-sidebar-system"><span className="ga-status-dot"/> {import.meta.env.PROD ? 'PRODUCTION WORKSPACE' : 'LOCAL DEVELOPMENT'} <span>v0.2</span></div><button className="ga-side-signout" type="button" onClick={()=>void signOut()}><AdminIcon name="logout" size={19}/> Sign out <AdminIcon name="arrow" size={17}/></button></div>
  </aside>
  {menuOpen&&<button className="ga-side-backdrop" aria-label="Close navigation" onClick={()=>setMenuOpen(false)} />}
  <div className="ga-dashboard-main">
   <header className="ga-dashboard-header"><div className="ga-header-left"><button type="button" className="ga-menu-button" onClick={()=>setMenuOpen(v=>!v)} aria-label="Toggle navigation"><AdminIcon name={menuOpen?'x':'menu'}/></button><span>WORKSPACE</span><AdminIcon name="chevron" size={14}/><strong>Projects</strong></div><div className="ga-header-right"><span className="ga-live-indicator"><span/> PROJECTS MANAGER</span><span className="ga-user-avatar">G</span></div></header>
   <div className="ga-dashboard-content ga-cms-content">
    <div className="ga-dashboard-title-row"><div><div className="ga-section-eyebrow"><span className="ga-mini-rule"/> CONTENT STUDIO / 01</div><h1>Shape the <em>work.</em></h1><p>Edit, organize and publish the projects visitors discover on your portfolio.</p></div><span className="ga-studio-mark">G<span>.</span></span></div>
    <div className="ga-cms-workspace">
     <section className="ga-cms-list" aria-label="Project library">
      <div className="ga-cms-list-head"><div><span className="ga-section-eyebrow">YOUR LIBRARY</span><h2>{rows.length} projects</h2></div><button className="ga-cms-new" type="button" onClick={()=>choose(null)}>+ New</button></div>
      <input className="ga-cms-search" aria-label="Search projects" placeholder="Search by title, slug or category" value={filter} onChange={e=>setFilter(e.target.value)} />
      {loading?<p role="status" className="ga-cms-hint">Loading projects…</p>:visible.length===0?<p className="ga-cms-hint">No matching projects.</p>:<div className="ga-cms-items">{visible.map(p=><button key={p.id} type="button" className={`ga-cms-item ${selected===p.id?'ga-cms-item-active':''}`} onClick={()=>choose(p)}><span><strong>{p.title}</strong><small>{p.category}</small></span><em className={`ga-cms-status ga-cms-${p.status}`}>{p.status}</em></button>)}</div>}
     </section>
     <section className="ga-cms-editor" aria-label="Project editor"><div className="ga-cms-editor-head"><span className="ga-section-eyebrow">{editing?'EDIT PROJECT':'NEW PROJECT'}</span><h2>{editing?form.title||'Untitled project':'Create a project'}</h2><p>{dirty?'Unsaved changes':'All changes saved'}</p></div>
      <form onSubmit={e=>void save(e)} className="ga-cms-form">
       <div className="ga-cms-two">{field('Project title','title',{placeholder:'Link Ride'})}{field('URL slug','slug',{placeholder:'link-ride'})}</div>
       <div className="ga-cms-two">{field('Public category','category',{placeholder:'Mobile & Backend Engineering'})}{field('Year','year',{type:'number'})}</div>
       <label className="ga-cms-field"><span>Card summary (public)</span><textarea rows={3} disabled={busy} value={form.summary} onChange={e=>change('summary',e.target.value)} placeholder="Short description used on project cards"/></label>
       <label className="ga-cms-field"><span>Full project description</span><textarea rows={4} disabled={busy} value={form.description} onChange={e=>change('description',e.target.value)}/></label>
       <div className="ga-cms-two">{select('Discipline / filtering','discipline')}{select('Project maturity','lifecycle_status')}</div>
       <div className="ga-cms-two">{select('Origin','origin')}{select('Publication','status')}</div>
       {field('Technologies (comma separated)','technologies',{placeholder:'React, TypeScript, PostgreSQL'})}
       {field('Cover image path / URL','cover_image',{placeholder:'/images/projects/link-ride-hero.webp'})}
       <div className="ga-cms-two">{field('GitHub repository URL','repository_url',{placeholder:'https://github.com/...'} )}{field('Live demo URL','live_url',{placeholder:'https://...'})}</div>
       <div className="ga-cms-two">{field('Display order','display_order',{type:'number'})}{field('Featured order','featured_order',{type:'number'})}</div>
       <div className="ga-cms-checks"><label><input type="checkbox" checked={form.featured} disabled={busy} onChange={e=>change('featured',e.target.checked)}/> Feature on homepage</label><label><input type="checkbox" checked={form.collaborative} disabled={busy} onChange={e=>change('collaborative',e.target.checked)}/> Collaborative project</label></div>
       <div className="ga-cms-actions"><button className="ga-cms-save" type="submit" disabled={busy}>{busy?'Saving…':editing?'Save changes':'Create project'} <AdminIcon name="arrowUpRight" size={17}/></button>{editing&&form.status==='published'&&Boolean(caseStudies[form.slug])&&<Link className="ga-cms-view" to={`/projects/${form.slug}`} target="_blank" rel="noopener noreferrer">View case study ↗</Link>}</div>
       {error&&<p className="ga-cms-error" role="alert">{error}</p>}{success&&<p className="ga-cms-success" role="status">{success}</p>}
      </form>
      <p className="ga-cms-hint">Publishing is controlled by Supabase RLS. New projects without an existing case study can display in the gallery and link to their repository or demo. Use the Case Study Editor to manage the details behind this project.</p>
     </section>
    </div>
    <footer className="ga-dashboard-footer"><span>GENIUS. / YOUR PRIVATE STUDIO</span><span>CONTENT STUDIO — PROJECTS</span></footer>
   </div>
  </div>
 </main>
}
