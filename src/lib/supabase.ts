import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !publishableKey) {
    throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY in .env.local')
}

// Never use a Supabase secret/service-role key in client-side code.
export const supabase = createClient(url, publishableKey, {
    auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true },
})

export async function isPortfolioAdmin(): Promise<boolean> {
    const { data, error } = await supabase.rpc('is_portfolio_admin')
    if (error) throw error
    return data === true
}
