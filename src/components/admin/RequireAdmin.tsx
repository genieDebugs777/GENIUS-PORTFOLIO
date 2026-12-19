import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate } from 'react-router'
import { isPortfolioAdmin, supabase } from '../../lib/supabase'

export default function RequireAdmin({ children }: { children: ReactNode }) {
    const [status, setStatus] = useState<'loading' | 'allowed' | 'anonymous' | 'denied' | 'error'>('loading')

    useEffect(() => {
        let active = true
        let sequence = 0
        async function verify() {
            const current = ++sequence
            if (active) setStatus('loading')
            try {
                const { data, error } = await supabase.auth.getUser()
                if (error || !data.user) {
                    if (active && current === sequence) setStatus('anonymous')
                    return
                }
                const allowed = await isPortfolioAdmin()
                if (active && current === sequence) setStatus(allowed ? 'allowed' : 'denied')
            } catch {
                if (active && current === sequence) setStatus('error')
            }
        }
        void verify()
        const { data: listener } = supabase.auth.onAuthStateChange(() => {
            // Avoid awaiting Supabase API calls inside the auth callback.
            void verify()
        })
        return () => {
            active = false
            sequence++
            listener.subscription.unsubscribe()
        }
    }, [])

    if (status === 'loading') return <main className="genius-admin-shell"><p role="status">Checking administrator access…</p></main>
    if (status === 'anonymous') return <Navigate to="/admin/login" replace />
    if (status === 'allowed') return <>{children}</>
    return <main className="genius-admin-shell">
        <section className="genius-admin-panel">
            <p className="genius-admin-overline">GENIUS. / PRIVATE WORKSPACE</p>
            <h1>{status === 'denied' ? 'Access restricted.' : 'Unable to verify access.'}</h1>
            <p>{status === 'denied' ? 'This account does not have administrator permission.' : 'Check your local Supabase connection and try again.'}</p>
            <Link to="/admin/login" className="genius-admin-link">Return to sign in</Link>
        </section>
    </main>
}
