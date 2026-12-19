import { useState, type FormEvent, type PointerEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { isPortfolioAdmin, supabase } from '../lib/supabase'
import AdminIcon from '../components/admin/AdminIcon'
import '../styles/admin.css'

export default function AdminLoginPage() {
    const navigate = useNavigate()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [busy, setBusy] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')
    const [signedIn, setSignedIn] = useState(false)
    const [point, setPoint] = useState({ x: 0, y: 0 })

    function moveScene(event: PointerEvent<HTMLElement>) {
        if (event.pointerType === 'touch') return
        const rect = event.currentTarget.getBoundingClientRect()
        setPoint({ x: ((event.clientX - rect.left) / rect.width - .5) * 2, y: ((event.clientY - rect.top) / rect.height - .5) * 2 })
    }

    async function onSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (busy) return
        setErrorMessage('')
        setBusy(true)
        try {
            const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
            if (error) throw error
            if (!(await isPortfolioAdmin())) {
                await supabase.auth.signOut()
                setErrorMessage('This account is not authorized to manage GENIUS.')
                return
            }
            setSignedIn(true)
            navigate('/admin', { replace: true })
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : 'Sign-in failed. Please try again.')
        } finally {
            setBusy(false)
        }
    }

    if (signedIn) return <Navigate to="/admin" replace />

    return <main className="ga-login">
        <section className="ga-login-art" aria-label="GENIUS. studio identity" onPointerMove={moveScene} onPointerLeave={() => setPoint({ x: 0, y: 0 })}>
            <div className="ga-art-grain" aria-hidden="true" />
            <div className="ga-art-top"><Link to="/" className="ga-art-logo">GENIUS<span>.</span></Link><span className="ga-art-index">EST. 2026 / PRIVATE STUDIO</span></div>
            <div className="ga-orbit-scene" aria-hidden="true" style={{ transform: `perspective(850px) rotateY(${point.x * 5}deg) rotateX(${-point.y * 5}deg)` }}>
                <div className="ga-orbit-halo ga-orbit-halo-one" />
                <div className="ga-orbit-halo ga-orbit-halo-two" />
                <div className="ga-orbit-halo ga-orbit-halo-three" />
                <div className="ga-orbit-sphere"><span>G.</span></div>
                <span className="ga-orbit-star ga-orbit-star-one">✳</span><span className="ga-orbit-star ga-orbit-star-two">✳</span>
            </div>
            <div className="ga-art-bottom"><span className="ga-art-chapter">01 / YOUR WORKSPACE</span><h2>Where ideas<br/><em>take shape.</em></h2><p>Build with intention. Refine with purpose. Leave things better than you found them.</p></div>
            <div className="ga-art-footer"><span>THE WORK BEHIND THE WORK</span><span>PRETORIA / SOUTH AFRICA</span></div>
        </section>

        <section className="ga-login-content">
            <div className="ga-login-top"><span className="ga-login-secure"><AdminIcon name="shield" size={16}/> SECURE ADMIN ACCESS</span><Link to="/" className="ga-back-link">View portfolio <AdminIcon name="arrowUpRight" size={16}/></Link></div>
            <div className="ga-login-body">
                <div className="ga-mobile-brand">GENIUS.</div>
                <div className="ga-login-kicker"><span className="ga-mini-rule"/> WELCOME TO YOUR STUDIO</div>
                <h1>Make room for<br/><em>what's next.</em></h1>
                <p className="ga-login-description">Sign in to your private workspace and pick up right where you left off.</p>
                <form onSubmit={onSubmit} className="ga-login-form">
                    <label htmlFor="admin-email">Email address</label>
                    <div className="ga-input-wrap"><AdminIcon name="mail" size={19}/><input id="admin-email" type="email" autoComplete="username" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required disabled={busy}/></div>
                    <div className="ga-password-label"><label htmlFor="admin-password">Password</label><span>PRIVATE ACCESS ONLY</span></div>
                    <div className="ga-input-wrap"><AdminIcon name="lock" size={19}/><input id="admin-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} required disabled={busy}/><button type="button" className="ga-toggle-password" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(s => !s)}><AdminIcon name={showPassword ? 'eyeOff' : 'eye'} size={19}/></button></div>
                    {errorMessage && <p className="ga-login-error" role="alert">{errorMessage}</p>}
                    <button type="submit" className="ga-login-submit" disabled={busy}><span>{busy ? 'Signing in…' : 'Enter workspace'}</span><AdminIcon name={busy ? 'refresh' : 'arrowUpRight'} size={19} className={busy ? 'ga-spin' : ''}/></button>
                </form>
                <div className="ga-login-footnote"><AdminIcon name="lock" size={15}/><span>Protected by Supabase authentication and database-level access policies.</span></div>
            </div>
            <div className="ga-login-bottom"><span>PROJECT GENIUS. / ADMIN SYSTEM</span><span>DESIGNED FOR THE WORK AHEAD</span></div>
        </section>
    </main>
}
