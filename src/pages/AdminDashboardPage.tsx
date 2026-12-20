import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { supabase } from '../lib/supabase'
import AdminIcon from '../components/admin/AdminIcon'
import '../styles/admin.css'

type DataCounts = { projects: number; caseStudies: number; journey: number; enquiries: number }
const initial: DataCounts = { projects: 11, caseStudies: 11, journey: 4, enquiries: 0 }

const modules = [
    { label: 'Projects', note: 'Portfolio & featured work', icon: 'layers' as const, key: 'projects' as const, number: '01' },
    { label: 'Case studies', note: 'The stories behind the builds', icon: 'book' as const, key: 'caseStudies' as const, number: '02' },
    { label: 'Journey', note: 'Milestones & chapters', icon: 'route' as const, key: 'journey' as const, number: '03' },
    { label: 'Enquiries', note: 'Conversations & opportunities', icon: 'inbox' as const, key: 'enquiries' as const, number: '04' },
]

async function fetchCounts(): Promise<DataCounts> {
    const [p, c, j, e] = await Promise.all([
        supabase.from('projects').select('id', { count: 'exact', head: true }),
        supabase.from('case_studies').select('id', { count: 'exact', head: true }),
        supabase.from('journey_milestones').select('id', { count: 'exact', head: true }),
        supabase.from('enquiries').select('id', { count: 'exact', head: true }),
    ])
    const error = p.error || c.error || j.error || e.error
    if (error) throw error
    return {
        projects: p.count ?? 0,
        caseStudies: c.count ?? 0,
        journey: j.count ?? 0,
        enquiries: e.count ?? 0,
    }
}

export default function AdminDashboardPage() {
    const navigate = useNavigate()
    const [busy, setBusy] = useState(false)
    const [menuOpen, setMenuOpen] = useState(false)
    const [counts, setCounts] = useState<DataCounts>(initial)
    const [loaded, setLoaded] = useState(false)
    const [loadError, setLoadError] = useState(false)
    const [refreshing, setRefreshing] = useState(false)

    // The initial fetch updates React state only after its promise resolves.
    // This avoids synchronous state updates inside the mount effect.
    useEffect(() => {
        let active = true

        void fetchCounts()
            .then(result => {
                if (!active) return
                setCounts(result)
                setLoaded(true)
                setLoadError(false)
            })
            .catch(() => {
                if (active) setLoadError(true)
            })

        return () => { active = false }
    }, [])

    async function loadCounts() {
        setRefreshing(true)
        try {
            const result = await fetchCounts()
            setCounts(result)
            setLoaded(true)
            setLoadError(false)
        } catch {
            setLoadError(true)
        } finally {
            setRefreshing(false)
        }
    }

    async function signOut() {
        setBusy(true)
        try {
            const { error } = await supabase.auth.signOut()
            if (error) throw error
            navigate('/admin/login', { replace: true })
        } catch (error) {
            alert(error instanceof Error ? error.message : 'Unable to sign out')
        } finally {
            setBusy(false)
        }
    }

    return <main className="ga-dashboard">
        <aside className={`ga-sidebar ${menuOpen ? 'ga-sidebar-open' : ''}`}>
            <div className="ga-sidebar-head"><Link to="/" className="ga-sidebar-logo">GENIUS<span>.</span></Link><span className="ga-sidebar-caption">THE PRIVATE STUDIO</span></div>
            <div className="ga-sidebar-workspace"><div className="ga-workspace-icon">G.</div><div><strong>Personal workspace</strong><small>Portfolio management</small></div><AdminIcon name="chevron" size={15}/></div>
            <div className="ga-sidebar-section-label">WORKSPACE</div>
            <nav className="ga-side-nav" aria-label="Admin navigation">
                <Link to="/admin" className="ga-side-link ga-side-active" onClick={() => setMenuOpen(false)}><AdminIcon name="grid" size={19}/> Overview <span className="ga-current-dot"/></Link>
                <Link to="/admin/projects" className="ga-side-link"><AdminIcon name="layers" size={19}/> Projects <AdminIcon name="arrowUpRight" size={15} className="ga-side-trail"/></Link>
                <Link className="ga-side-link" to="/admin/case-studies"><AdminIcon name="book" size={19}/> Case studies <AdminIcon name="arrowUpRight" size={15} className="ga-side-trail"/></Link>
                <Link className="ga-side-link" to="/admin/journey"><AdminIcon name="route" size={19}/> Journey <AdminIcon name="arrowUpRight" size={15} className="ga-side-trail"/></Link>
<Link className="ga-side-link" to="/admin/site-content"><AdminIcon name="globe" size={19}/> Site content <AdminIcon name="arrowUpRight" size={15} className="ga-side-trail"/></Link>
                <Link className="ga-side-link" to="/admin/enquiries"><AdminIcon name="inbox" size={19}/> Enquiries <AdminIcon name="arrowUpRight" size={15} className="ga-side-trail"/></Link>
            </nav>
            <div className="ga-sidebar-section-label ga-sidebar-section-label-second">EXTERNAL</div>
            <Link className="ga-side-link" to="/" target="_blank" rel="noopener noreferrer"><AdminIcon name="globe" size={19}/> Public website <AdminIcon name="arrowUpRight" size={16} className="ga-side-trail"/></Link>
            <div className="ga-sidebar-bottom"><div className="ga-sidebar-system"><span className="ga-status-dot"/> {import.meta.env.PROD ? 'PRODUCTION WORKSPACE' : 'LOCAL DEVELOPMENT'} <span>v0.1</span></div><button type="button" className="ga-side-signout" onClick={signOut} disabled={busy}><AdminIcon name="logout" size={19}/> {busy ? 'Signing out…' : 'Sign out'} <AdminIcon name="arrow" size={17}/></button></div>
        </aside>
        {menuOpen && <button type="button" className="ga-side-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)}/>}

        <div className="ga-dashboard-main">
            <header className="ga-dashboard-header"><div className="ga-header-left"><button type="button" className="ga-menu-button" onClick={() => setMenuOpen(s => !s)} aria-label="Toggle navigation"><AdminIcon name={menuOpen ? 'x' : 'menu'}/></button><span>WORKSPACE</span><AdminIcon name="chevron" size={14}/><strong>Overview</strong></div><div className="ga-header-right"><span className="ga-live-indicator"><span/> {loaded ? 'DATABASE CONNECTED' : loadError ? 'CONNECTION ISSUE' : 'SYNCING DATABASE'}</span><span className="ga-user-avatar" title="Administrator">G</span></div></header>
            <div className="ga-dashboard-content">
                <div className="ga-dashboard-title-row"><div><div className="ga-section-eyebrow"><span className="ga-mini-rule"/> YOUR COMMAND CENTRE <span className="ga-eyebrow-number">/ 01</span></div><h1>Good to have<br/><em>you back.</em></h1><p>Your space to shape, manage and grow the work you put into the world.</p></div><span className="ga-studio-mark">G<span>.</span></span></div>
                <section className="ga-feature-panel" aria-label="Workspace overview"><div className="ga-feature-glow"/><div className="ga-feature-content"><div className="ga-feature-pill"><AdminIcon name="spark" size={16}/> THE WORK IN PROGRESS</div><h2>Everything you're building.<br/><em>One place to shape it.</em></h2><p>Your portfolio content is in PostgreSQL, and administrator access is working. Projects, case studies, Journey chapters, public site copy and incoming enquiries can now be managed directly from your workspace.</p><div className="ga-feature-bottom"><span><span className="ga-feature-check"><AdminIcon name="check" size={13}/></span> CONTENT IMPORTED</span><span><span className="ga-feature-check"><AdminIcon name="check" size={13}/></span> ACCESS VERIFIED</span></div></div><div className="ga-feature-illustration" aria-hidden="true"><div className="ga-feature-ring ga-feature-ring-a"/><div className="ga-feature-ring ga-feature-ring-b"/><div className="ga-feature-core">G.</div></div></section>
                <div className="ga-section-heading"><div><span className="ga-section-eyebrow">AT A GLANCE</span><h2>Your workspace, in numbers.</h2></div><button className="ga-refresh-button" type="button" onClick={() => void loadCounts()} disabled={refreshing}><AdminIcon name="refresh" size={16} className={refreshing ? 'ga-spin' : ''}/> Refresh data</button></div>
                {loadError && <div role="status" className="ga-metric-notice">Couldn't retrieve live counts. Showing the last available values; check your Supabase connection and refresh.</div>}
                <section className="ga-stat-grid" aria-label="Content totals">
                    {modules.map((module, i) => <article className="ga-stat-card" key={module.key}><div className="ga-stat-top"><span className="ga-stat-icon"><AdminIcon name={module.icon} size={21}/></span><span className="ga-stat-index">{module.number}</span></div><div className="ga-stat-total">{counts[module.key].toString().padStart(2, '0')}</div><h3>{module.label}</h3><p>{module.note}</p><div className="ga-stat-base"><span>{loaded ? 'LIVE COUNT' : 'IMPORTED COUNT'}</span><span className="ga-stat-mini-mark" aria-hidden="true">{i === 3 ? '↗' : '—'}</span></div></article>)}
                </section>
                <div className="ga-bottom-grid"><section className="ga-next-panel"><div className="ga-section-eyebrow">THE NEXT CHAPTER</div><h2>A studio that's<br/><em>ready to grow.</em></h2><p>Projects, case studies, Journey, Site Content and Enquiries are editable.</p><span className="ga-coming-label"><span className="ga-coming-pulse"/> PRIVATE STUDIO CMS — READY</span></section><section className="ga-system-panel"><div className="ga-section-eyebrow">SYSTEM STATUS</div><h2>Foundation is in place.</h2><div className="ga-system-list"><div><span><AdminIcon name="check" size={15}/> Authentication</span><strong>ACTIVE</strong></div><div><span><AdminIcon name="check" size={15}/> Database</span><strong>{loaded ? 'CONNECTED' : loadError ? 'CHECK CONNECTION' : 'CHECKING'}</strong></div><div><span><AdminIcon name="check" size={15}/> Admin permissions</span><strong>VERIFIED</strong></div><div><span><AdminIcon name="lock" size={15}/> Content editing</span><strong className="ga-system-pending">CMS ACTIVE</strong></div></div><p>Projects, case studies, Journey and Site Content editing are enabled. Enquiries are now manageable in your Private Studio.</p></section></div>
                <footer className="ga-dashboard-footer"><span>GENIUS. / YOUR PRIVATE STUDIO</span><span>BUILT WITH PURPOSE — © 2026</span></footer>
            </div>
        </div>
    </main>
}
