import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { supabase } from '../lib/supabase'
import type { DbProject } from '../lib/portfolioProjects'
import type { DbCaseStudy, StudySection } from '../lib/portfolioCaseStudies'
import AdminIcon from '../components/admin/AdminIcon'
import '../styles/admin.css'
import '../styles/admin-cms.css'
import '../styles/admin-case-studies.css'

interface StudyForm {
  tagline: string; responsibilities: string; overview: string; problem: string; solution: string;
  architectureNodes: { name: string; detail: string }[]; architectureNote: string;
  features: string; challenges: string; outcomes: string; architectureImage: string
}
const empty: StudyForm = { tagline:'', responsibilities:'', overview:'', problem:'', solution:'', architectureNodes:[], architectureNote:'', features:'', challenges:'', outcomes:'', architectureImage:'' }
const lines = (text: string) => text.split(/\r?\n/).map(s=>s.trim().replace(/^\s*[•*-]\s*/, '')).filter(Boolean)
const section = (sections: StudySection[], type: string) => sections.find(s => s && s.type === type)
const bulletText = (value: string) => lines(value).join('\n')
function fromStudy(row?: DbCaseStudy): StudyForm {
  if (!row) return {...empty}
  const extra = Array.isArray(row.additional_sections) ? row.additional_sections : []
  const nodeItems = section(extra,'architecture_nodes')?.items
  const parsed = Array.isArray(nodeItems) ? nodeItems.filter((n): n is {name:string;detail:string}=>!!n && typeof n==='object' && 'name' in n && typeof n.name==='string' && 'detail' in n && typeof n.detail==='string') : []
  const features = section(extra,'features')?.items
  return {
    tagline: section(extra,'tagline')?.text||'', responsibilities:row.responsibilities||'',
    overview:row.overview||'', problem:row.problem||'', solution:row.solution||'',
    architectureNodes: parsed.length ? parsed.map(n=>({...n})) : lines(row.architecture).map(line=>{
      const ix=line.indexOf(':');return ix<0?{name:line,detail:''}:{name:line.slice(0,ix).trim(),detail:line.slice(ix+1).trim()}
    }),
    architectureNote:section(extra,'architecture_note')?.text||'',
    features:Array.isArray(features)?features.filter((v):v is string=>typeof v==='string').join('\n'):bulletText(row.implementation),
    challenges:bulletText(row.challenges), outcomes:bulletText(row.outcomes), architectureImage:row.architecture_image||'',
  }
}
function preserveSections(existing: StudySection[], form: StudyForm): StudySection[] {
  const managed = new Set(['tagline','architecture_nodes','architecture_note','features'])
  return [
    ...existing.filter(s=>s && !managed.has(s.type)),
    {type:'tagline',text:form.tagline.trim()},
    {type:'architecture_nodes',items:form.architectureNodes.map(n=>({name:n.name.trim(),detail:n.detail.trim()})).filter(n=>n.name)},
    {type:'architecture_note',text:form.architectureNote.trim()},
    {type:'features',items:lines(form.features)},
  ]
}
function validImage(value:string){if(!value)return true;if(value.startsWith('/images/'))return true;try{const url=new URL(value);return url.protocol==='https:'}catch{return false}}

export default function AdminCaseStudiesPage(){
  const navigate=useNavigate()
  const [projects,setProjects]=useState<DbProject[]>([])
  const [studies,setStudies]=useState<DbCaseStudy[]>([])
  const [selected,setSelected]=useState<string|null>(null)
  const [form,setForm]=useState<StudyForm>(empty)
  const [savedSnapshot,setSavedSnapshot]=useState(JSON.stringify(empty))
  const [search,setSearch]=useState('')
  const [loading,setLoading]=useState(true)
  const [saving,setSaving]=useState(false)
  const [error,setError]=useState('')
  const [success,setSuccess]=useState('')
  const [menuOpen,setMenuOpen]=useState(false)
  const dirty=JSON.stringify(form)!==savedSnapshot
  const selectedProject=projects.find(p=>p.id===selected)
  const current=studies.find(s=>s.project_id===selected)

  useEffect(()=>{
    let alive=true
    void Promise.all([
      supabase.from('projects').select('*').order('display_order',{ascending:true}),
      supabase.from('case_studies').select('*'),
    ]).then(([p,s])=>{
      if(!alive)return
      if(p.error||s.error)setError(p.error?.message||s.error?.message||'Unable to load case studies.')
      else {setProjects((p.data||[]) as DbProject[]);setStudies((s.data||[]) as DbCaseStudy[])}
      setLoading(false)
    }).catch(()=>{if(alive){setError('Unable to connect to the database.');setLoading(false)}})
    return()=>{alive=false}
  },[])

  function choose(id:string){
    if(dirty&&!window.confirm('Discard unsaved case-study changes?'))return
    const row=studies.find(s=>s.project_id===id)
    const next=fromStudy(row)
    setSelected(id);setForm(next);setSavedSnapshot(JSON.stringify(next));setError('');setSuccess('')
  }
  function change<K extends keyof StudyForm>(key:K,value:StudyForm[K]){setForm(f=>({...f,[key]:value}));setSuccess('')}
  function updateNode(index:number,key:'name'|'detail',value:string){setForm(f=>({...f,architectureNodes:f.architectureNodes.map((n,i)=>i===index?{...n,[key]:value}:n)}));setSuccess('')}
  async function save(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    if(!selected||saving)return
    setError('');setSuccess('')
    if(!form.overview.trim()||!form.problem.trim()||!form.solution.trim()){setError('Overview, problem and solution are required.');return}
    if(form.architectureNodes.length>25||form.architectureNodes.some(n=>!n.name.trim())){setError('Architecture must have at most 25 named components.');return}
    if(!validImage(form.architectureImage.trim())){setError('Architecture image must be a local /images/... path or HTTPS URL.');return}
    const payload={
      project_id:selected, overview:form.overview.trim(),problem:form.problem.trim(),solution:form.solution.trim(),
      responsibilities:form.responsibilities.trim(), architecture:form.architectureNodes.map(n=>`${n.name.trim()}: ${n.detail.trim()}`).join('\n'),
      implementation:lines(form.features).map(s=>`• ${s}`).join('\n'),
      challenges:lines(form.challenges).map(s=>`• ${s}`).join('\n'),
      outcomes:lines(form.outcomes).map(s=>`• ${s}`).join('\n'),
      architecture_image:form.architectureImage.trim()||null,
      additional_sections:preserveSections(current?.additional_sections||[],form),
    }
    setSaving(true)
    try {
      const request=current
        ?supabase.from('case_studies').update(payload).eq('id',current.id).select('*').single()
        :supabase.from('case_studies').insert(payload).select('*').single()
      const {data,error:dbError}=await request
      if(dbError)throw dbError
      const saved=data as DbCaseStudy
      setStudies(prev=>[...prev.filter(s=>s.id!==saved.id),saved])
      const next=fromStudy(saved);setForm(next);setSavedSnapshot(JSON.stringify(next))
      setSuccess(selectedProject?.status==='published'?'Case study saved. Its public page will show these changes on reload.':'Case study saved privately. Publish the related project when it is ready.')
    } catch(e){setError(e instanceof Error?e.message:'Unable to save case study.')}
    finally{setSaving(false)}
  }
  async function signOut(){
    if(dirty&&!window.confirm('Discard unsaved changes and sign out?'))return
    const {error:e}=await supabase.auth.signOut()
    if(e)setError(e.message);else navigate('/admin/login',{replace:true})
  }
  const visible=projects.filter(p=>`${p.title} ${p.slug}`.toLowerCase().includes(search.trim().toLowerCase()))
  const textarea=(label:string,key:'overview'|'problem'|'solution'|'features'|'challenges'|'outcomes'|'architectureNote',rows=4)=><label className="ga-cms-field"><span>{label}</span><textarea value={form[key]} rows={rows} disabled={saving} onChange={e=>change(key,e.target.value)}/></label>
  return <main className="ga-dashboard">
    <aside className={`ga-sidebar ${menuOpen?'ga-sidebar-open':''}`}>
      <div className="ga-sidebar-head"><Link to="/" className="ga-sidebar-logo">GENIUS<span>.</span></Link><span className="ga-sidebar-caption">THE PRIVATE STUDIO</span></div>
      <div className="ga-sidebar-workspace"><div className="ga-workspace-icon">G.</div><div><strong>Personal workspace</strong><small>Portfolio management</small></div><AdminIcon name="chevron" size={15}/></div>
      <div className="ga-sidebar-section-label">WORKSPACE</div>
      <nav className="ga-side-nav" aria-label="Admin navigation">
        <Link className="ga-side-link" to="/admin"><AdminIcon name="grid" size={19}/> Overview</Link>
        <Link className="ga-side-link" to="/admin/projects"><AdminIcon name="layers" size={19}/> Projects</Link>
        <Link className="ga-side-link ga-side-active" to="/admin/case-studies"><AdminIcon name="book" size={19}/> Case studies <span className="ga-current-dot"/></Link>
        <Link className="ga-side-link" to="/admin/journey"><AdminIcon name="route" size={19}/> Journey <AdminIcon name="arrowUpRight" size={15} className="ga-side-trail"/></Link>
        <Link className="ga-side-link" to="/admin/site-content"><AdminIcon name="globe" size={19}/> Site content <AdminIcon name="arrowUpRight" size={15} className="ga-side-trail"/></Link>
    <Link className="ga-side-link" to="/admin/enquiries"><AdminIcon name="inbox" size={19}/> Enquiries <AdminIcon name="arrowUpRight" size={15} className="ga-side-trail"/></Link>
      </nav>
      <div className="ga-sidebar-section-label ga-sidebar-section-label-second">EXTERNAL</div>
      <Link className="ga-side-link" to="/" target="_blank" rel="noopener noreferrer"><AdminIcon name="globe" size={19}/> Public website <AdminIcon name="arrowUpRight" size={16} className="ga-side-trail"/></Link>
      <div className="ga-sidebar-bottom"><div className="ga-sidebar-system"><span className="ga-status-dot"/> {import.meta.env.PROD ? 'PRODUCTION WORKSPACE' : 'LOCAL DEVELOPMENT'} <span>v0.3</span></div><button className="ga-side-signout" type="button" onClick={()=>void signOut()}><AdminIcon name="logout" size={19}/> Sign out <AdminIcon name="arrow" size={17}/></button></div>
    </aside>
    {menuOpen&&<button type="button" className="ga-side-backdrop" aria-label="Close navigation" onClick={()=>setMenuOpen(false)}/>}
    <div className="ga-dashboard-main">
      <header className="ga-dashboard-header"><div className="ga-header-left"><button type="button" className="ga-menu-button" onClick={()=>setMenuOpen(v=>!v)} aria-label="Toggle navigation"><AdminIcon name={menuOpen?'x':'menu'}/></button><span>WORKSPACE</span><AdminIcon name="chevron" size={14}/><strong>Case studies</strong></div><div className="ga-header-right"><span className="ga-live-indicator"><span/> EDITOR READY</span><span className="ga-user-avatar">G</span></div></header>
      <div className="ga-dashboard-content ga-cms-content">
        <div className="ga-dashboard-title-row"><div><div className="ga-section-eyebrow"><span className="ga-mini-rule"/> CONTENT STUDIO / 02</div><h1>Tell the <em>story.</em></h1><p>Shape the engineering decisions behind each build, from the problem to the outcome.</p></div><span className="ga-studio-mark">G<span>.</span></span></div>
        <div className="ga-cms-workspace">
          <section className="ga-cms-list" aria-label="Case study library">
            <div className="ga-cms-list-head"><div><span className="ga-section-eyebrow">CASE STUDY LIBRARY</span><h2>{studies.length} stories</h2></div></div>
            <input className="ga-cms-search" aria-label="Search case studies" placeholder="Find a project" value={search} onChange={e=>setSearch(e.target.value)}/>
            {loading?<p className="ga-cms-hint" role="status">Loading case studies…</p>:<div className="ga-cms-items">{visible.map(p=><button type="button" key={p.id} className={`ga-cms-item ${selected===p.id?'ga-cms-item-active':''}`} onClick={()=>choose(p.id)}><span><strong>{p.title}</strong><small>{studies.some(s=>s.project_id===p.id)?'Case study exists':'Create first case study'}</small></span><em className={`ga-cms-status ga-cms-${p.status}`}>{p.status}</em></button>)}</div>}
          </section>
          <section className="ga-cms-editor" aria-label="Case study editor">
            <div className="ga-cms-editor-head"><span className="ga-section-eyebrow">{selected?'EDIT STORY':'SELECT A PROJECT'}</span><h2>{selectedProject?.title||'Your next story begins here.'}</h2><p>{selected?dirty?'Unsaved changes':current?'All changes saved':'No case study yet': 'Choose a project from the library to begin.'}</p></div>
            {selected&&<form className="ga-cms-form ga-study-form" onSubmit={e=>void save(e)}>
              <label className="ga-cms-field"><span>Editorial tagline</span><input disabled={saving} value={form.tagline} maxLength={180} onChange={e=>change('tagline',e.target.value)} placeholder="One journey. Multiple possibilities."/></label>
              <label className="ga-cms-field"><span>My role</span><input disabled={saving} value={form.responsibilities} maxLength={240} onChange={e=>change('responsibilities',e.target.value)}/></label>
              {textarea('Project overview','overview',5)}
              <div className="ga-study-divider">01 / THE PROBLEM & SOLUTION</div>
              {textarea('The problem','problem',5)}{textarea('The solution','solution',5)}
              <div className="ga-study-divider">02 / SYSTEM ARCHITECTURE</div>
              <p className="ga-study-help">Each architecture component has a name and purpose. Order them as they should appear on the public diagram.</p>
              {form.architectureNodes.map((node,i)=><div className="ga-study-node" key={i}><span>{String(i+1).padStart(2,'0')}</span><input aria-label={`Architecture component ${i+1} name`} placeholder="Component name" value={node.name} disabled={saving} onChange={e=>updateNode(i,'name',e.target.value)}/><input aria-label={`Architecture component ${i+1} purpose`} placeholder="Responsibility or purpose" value={node.detail} disabled={saving} onChange={e=>updateNode(i,'detail',e.target.value)}/><button type="button" disabled={saving} aria-label={`Remove component ${i+1}`} onClick={()=>change('architectureNodes',form.architectureNodes.filter((_,j)=>j!==i))}>×</button></div>)}
              <button className="ga-study-add" type="button" disabled={saving||form.architectureNodes.length>=25} onClick={()=>change('architectureNodes',[...form.architectureNodes,{name:'',detail:''}])}>+ Add architecture component</button>
              {textarea('Architecture notes','architectureNote',3)}
              <label className="ga-cms-field"><span>Architecture illustration path (optional)</span><input disabled={saving} value={form.architectureImage} onChange={e=>change('architectureImage',e.target.value)} placeholder="/images/projects/..."/></label>
              <div className="ga-study-divider">03 / IMPLEMENTATION & RESULTS</div>
              <p className="ga-study-help">Enter one item per line. The public site will display each line as a separate point.</p>
              {textarea('Implementation features','features',7)}{textarea('Challenges','challenges',5)}{textarea('Outcomes','outcomes',5)}
              <div className="ga-cms-actions"><button className="ga-cms-save" type="submit" disabled={saving}>{saving?'Saving…':current?'Save case study':'Create case study'} <AdminIcon name="arrowUpRight" size={17}/></button>{selectedProject?.status==='published'&&<Link className="ga-cms-view" to={`/projects/${selectedProject.slug}`} target="_blank" rel="noopener noreferrer">View public story ↗</Link>}</div>
              {error&&<p role="alert" className="ga-cms-error">{error}</p>}{success&&<p role="status" className="ga-cms-success">{success}</p>}
            </form>}
            <p className="ga-cms-hint">Case studies are published through their parent project. A draft or archived project remains private under Supabase RLS.</p>
          </section>
        </div>
        <footer className="ga-dashboard-footer"><span>GENIUS. / PRIVATE STUDIO</span><span>CONTENT STUDIO — CASE STUDIES</span></footer>
      </div>
    </div>
  </main>
}
