// PROJECT GENIUS. — public enquiry Edge Function
// Deployment: verify_jwt = false. Security is enforced here via validation,
// Cloudflare Turnstile, per-source rate limiting and restricted service credentials.
import { createClient } from 'npm:@supabase/supabase-js@2'

const allowedCategories = new Set(['career', 'collaboration', 'services', 'general'])
const labels: Record<string, string> = {
  career: 'Career opportunity', collaboration: 'Collaboration',
  services: 'Project / service enquiry', general: 'General enquiry',
}

function localBackend() {
  try {
    const url = new URL(Deno.env.get('SUPABASE_URL') ?? '')
    return ['127.0.0.1', 'localhost', 'host.docker.internal', 'kong'].includes(url.hostname)
  } catch { return false }
}

function allowedOrigins(): string[] {
  const configured = (Deno.env.get('PUBLIC_SITE_ORIGINS') ?? '').split(',').map(s => s.trim()).filter(Boolean)
  return localBackend() ? [...configured, 'http://localhost:5173', 'http://127.0.0.1:5173'] : configured
}

function cors(origin: string | null): HeadersInit {
  const valid = origin && allowedOrigins().includes(origin)
  return {
    'Access-Control-Allow-Origin': valid ? origin : 'null',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Vary': 'Origin',
  }
}

function json(body: Record<string, unknown>, status: number, origin: string | null) {
  return new Response(JSON.stringify(body), {
    status, headers: { ...cors(origin), 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}

const getString = (value: unknown) => typeof value === 'string' ? value.trim() : ''
const validEmail = (s: string) => s.length <= 254 && s.length >= 3 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)

function addressForLimit(req: Request) {
  // Supabase's edge gateway supplies the connecting address. The Turnstile
  // challenge is the primary anti-bot control because forwarded headers may
  // not be trustworthy in every reverse-proxy configuration.
  const cloudflare = req.headers.get('cf-connecting-ip')
  const forwarded = req.headers.get('x-forwarded-for')
  return (cloudflare || forwarded?.split(',')[0] || 'unidentified').trim().slice(0, 128)
}

async function sha256Hex(value: string) {
  const bytes = new TextEncoder().encode(value)
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  return Array.from(digest, n => n.toString(16).padStart(2, '0')).join('')
}

async function verifyChallenge(token: string, secret: string, ip: string) {
  if (!token || token.length > 2048) return false
  const params = new URLSearchParams({ secret, response: token })
  if (ip && ip !== 'unidentified') params.set('remoteip', ip)
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST', body: params, signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) return false
  const result = await response.json() as { success?: boolean; hostname?: string }
  // Keep hostname bound to known public origins when Cloudflare supplies it.
  const publicHosts = allowedOrigins().map(o => new URL(o).hostname)
  return result.success === true && (!result.hostname || publicHosts.includes(result.hostname))
}

// EmailJS sends a predefined owner-notification template; a Linked Template
// in the EmailJS dashboard sends the visitor acknowledgement automatically.
// One REST request triggers the pair and consumes two quota units.
// Credentials remain ONLY in Supabase Edge Function server secrets.
async function requestEmailJS(templateParams: Record<string, string>): Promise<boolean> {
  const serviceId = Deno.env.get('EMAILJS_SERVICE_ID')?.trim()
  const templateId = Deno.env.get('EMAILJS_OWNER_TEMPLATE_ID')?.trim()
  const publicKey = Deno.env.get('EMAILJS_PUBLIC_KEY')?.trim()
  const privateKey = Deno.env.get('EMAILJS_PRIVATE_KEY')?.trim()

  // If not yet configured, skip email but retain the successfully saved enquiry.
  if (!serviceId || !templateId || !publicKey || !privateKey) return false

  try {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        accessToken: privateKey,
        template_params: templateParams,
      }),
      signal: AbortSignal.timeout(10000),
    })
    if (!response.ok) {
      // Log only status. The provider response may include personal details.
      console.error('GENIUS. EmailJS request rejected', response.status)
      return false
    }
    return true
  } catch (error) {
    console.error('GENIUS. EmailJS request failed', error instanceof Error ? error.name : 'Unknown')
    return false
  }
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get('origin')
  if (!origin || !allowedOrigins().includes(origin)) {
    return json({ error: 'This request is not permitted.' }, 403, origin)
  }
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) })
  if (req.method !== 'POST') return json({ error: 'Method not allowed.' }, 405, origin)

  const declaredLength = Number(req.headers.get('content-length') || 0)
  if (declaredLength > 12_000) return json({ error: 'Your message is too large.' }, 413, origin)

  let payload: Record<string, unknown>
  try {
    const raw = await req.text()
    if (raw.length > 12_000) return json({ error: 'Your message is too large.' }, 413, origin)
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw Error('Invalid payload')
    payload = parsed as Record<string, unknown>
  } catch { return json({ error: 'Invalid form submission.' }, 400, origin) }

  // A hidden honeypot reduces low-effort form spam without revealing details.
  if (getString(payload.website)) return json({ received: true, email_sent: false }, 200, origin)

  const category = getString(payload.category)
  const sender_name = getString(payload.sender_name)
  const sender_email = getString(payload.sender_email).toLowerCase()
  const message = getString(payload.message)
  if (!allowedCategories.has(category) || sender_name.length < 1 || sender_name.length > 100 ||
      !validEmail(sender_email) || message.length < 10 || message.length > 3000) {
    return json({ error: 'Please check the required fields and try again.' }, 400, origin)
  }

  const backendUrl = Deno.env.get('SUPABASE_URL')
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || Deno.env.get('SUPABASE_SECRET_KEY')
  if (!backendUrl || !serviceKey) return json({ error: 'The enquiry service is unavailable. Please use email for now.' }, 503, origin)

  const devBypass = Deno.env.get('ENQUIRY_LOCAL_TEST_MODE') === 'true' && localBackend() &&
    (origin === 'http://localhost:5173' || origin === 'http://127.0.0.1:5173')
  if (!devBypass) {
    const turnstileSecret = Deno.env.get('TURNSTILE_SECRET_KEY')
    if (!turnstileSecret) return json({ error: 'Secure submissions are not configured. Please use email for now.' }, 503, origin)
    try {
      const ok = await verifyChallenge(getString(payload.turnstile_token), turnstileSecret, addressForLimit(req))
      if (!ok) return json({ error: 'Security verification expired or failed. Please try again.' }, 403, origin)
    } catch { return json({ error: 'Security verification is temporarily unavailable.' }, 503, origin) }
  }

  const supabase = createClient(backendUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const secretSalt = Deno.env.get('ENQUIRY_RATE_SALT') || (devBypass ? 'local-testing-only-salt' : '')
  if (!secretSalt) return json({ error: 'The enquiry service is not configured. Please use email.' }, 503, origin)
  // Independent per-source and per-email budgets. Both identities are stored
  // only as salted hashes. Turnstile remains the main production bot check.
  const hashes = [
    await sha256Hex(`${secretSalt}|ip|${addressForLimit(req)}`),
    await sha256Hex(`${secretSalt}|email|${sender_email}`),
  ]
  for (const actorHash of hashes) {
    const { data: allowed, error: rateError } = await supabase.rpc('reserve_enquiry_slot', { p_actor_hash: actorHash })
    if (rateError) {
      console.error('Enquiry rate-limit check failed', rateError.code)
      return json({ error: 'The enquiry service is temporarily unavailable.' }, 503, origin)
    }
    if (!allowed) return json({ error: 'Too many enquiries have been submitted. Please try again later.' }, 429, origin)
  }

  const { error: insertError } = await supabase.from('enquiries').insert({
    category, sender_name, sender_email, message,
  })
  if (insertError) {
    console.error('Enquiry database insert failed', insertError.code)
    return json({ error: 'Your enquiry could not be recorded. Please try again or email me.' }, 503, origin)
  }

  // The database write has succeeded. Email can fail independently.
  // EmailJS account Security > API access must be Hybrid or Server-side.
  // The owner template must link the visitor-confirmation template in EmailJS.
  // A positive API response means accepted for processing, never inbox delivery.
  const ownerAddress = Deno.env.get('ENQUIRY_NOTIFY_EMAIL')?.trim() || 'geniuskekana11@gmail.com'
  const linkedReplyConfigured = Deno.env.get('EMAILJS_LINKED_REPLY_ENABLED') === 'true'
  const emailAccepted = await requestEmailJS({
    owner_email: ownerAddress,
    sender_name,
    sender_email,
    category_label: labels[category],
    enquiry_message: message,
  })

  return json({
    received: true,
    email_sent: emailAccepted, // existing UI backwards compatibility
    notification_email_accepted: emailAccepted,
    // True only if the owner request was accepted AND the operator has
    // explicitly confirmed a linked auto-reply template is configured.
    // This does not prove the linked message reached the recipient.
    confirmation_email_accepted: emailAccepted && linkedReplyConfigured,
  }, 200, origin)
})
