import { useEffect } from 'react'
import { Link, Outlet, Route, Routes, useLocation } from 'react-router'
import ProjectCaseStudyPage from './pages/ProjectCaseStudyPage'
import './App.css'
import ServicesPage from './pages/ServicesPage'
import Header from './components/layout/Header'
import HomePage from './pages/HomePage'
import ProjectsPage from './pages/ProjectsPage'
import AdminLoginPage from './pages/AdminLoginPage'
import AdminDashboardPage from './pages/AdminDashboardPage'
import AdminProjectsPage from './pages/AdminProjectsPage'
import AdminCaseStudiesPage from './pages/AdminCaseStudiesPage'
import AdminJourneyPage from './pages/AdminJourneyPage'
import AdminSiteContentPage from './pages/AdminSiteContentPage'
import AdminEnquiriesPage from './pages/AdminEnquiriesPage'
import RequireAdmin from './components/admin/RequireAdmin'

/**
 * Scroll handling is intentionally limited to public pages.
 * Admin routes retain their existing scroll behaviour.
 */
function PublicScrollManager() {
    const { pathname, hash } = useLocation()

    useEffect(() => {
        const frame = window.requestAnimationFrame(() => {
            if (hash) {
                let targetId = hash.slice(1)
                try {
                    targetId = decodeURIComponent(targetId)
                } catch {
                    // Keep the raw fragment if it contains invalid encoding.
                }

                const target = document.getElementById(targetId)
                if (target) {
                    target.scrollIntoView({ behavior: 'auto', block: 'start' })
                    return
                }
            }

            // Navigating between public pages should start at the top.
            window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
        })

        return () => window.cancelAnimationFrame(frame)
    }, [pathname, hash])

    return null
}

function PublicLayout() {
    return (
        <>
            <PublicScrollManager />
            <Header />
            <Outlet />
        </>
    )
}

function NotFound() {
    return (
        <main className="mx-auto max-w-[1280px] px-5 py-28 md:px-10">
            <p className="text-sm uppercase tracking-widest text-sage">404 / Page Not Found</p>
            <h1 className="mt-5 font-heading text-5xl text-ink">This page doesn't exist.</h1>
            <Link to="/" className="mt-8 inline-block text-sage underline">
                Return to Home
            </Link>
        </main>
    )
}

function App() {
    return (
        <Routes>
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<RequireAdmin><AdminDashboardPage /></RequireAdmin>} />
            <Route path="/admin/projects" element={<RequireAdmin><AdminProjectsPage /></RequireAdmin>} />
            <Route path="/admin/case-studies" element={<RequireAdmin><AdminCaseStudiesPage /></RequireAdmin>} />
            <Route path="/admin/journey" element={<RequireAdmin><AdminJourneyPage /></RequireAdmin>} />
            <Route path="/admin/site-content" element={<RequireAdmin><AdminSiteContentPage /></RequireAdmin>} />
            <Route path="/admin/enquiries" element={<RequireAdmin><AdminEnquiriesPage /></RequireAdmin>} />

            <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/projects/:slug" element={<ProjectCaseStudyPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="*" element={<NotFound />} />
            </Route>
        </Routes>
    )
}

export default App
