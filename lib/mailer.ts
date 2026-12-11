// Outgoing mail. One function, two providers behind an environment variable, and a third state that
// matters more than both: not configured. A missing key is logged and reported to the caller, never
// thrown, so a sign-up, a password reset or a verification resend keeps working while the key is
// being arranged. The token is stored either way; only the delivery waits.
export type MailInput = { to: string; subject: string; text: string; html: string }
export type MailResult = { ok: true; provider: string; id?: string } | { ok: false; reason: 'not_configured' | 'rejected' | 'error'; detail: string }

type Provider = 'resend' | 'brevo'

function provider(): Provider | null {
  const p = (process.env.MAIL_PROVIDER || '').toLowerCase()
  return p === 'resend' || p === 'brevo' ? p : null
}

function fromAddress(): string {
  return process.env.MAIL_FROM || 'مسار <onboarding@resend.dev>'
}

export function mailConfigured(): boolean {
  return !!provider() && !!process.env.MAIL_API_KEY
}

export function appUrl(): string {
  return (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '')
}

// The plain log line is the whole point of the not-configured branch: it says what would have been
// sent, to whom, and that nothing was. It never carries the token itself.
export async function sendMail(mail: MailInput): Promise<MailResult> {
  const p = provider()
  if (!p || !process.env.MAIL_API_KEY) {
    console.log(`mail: not configured (provider=${p ?? 'none'}) - skipped "${mail.subject}" to ${mail.to}`)
    return { ok: false, reason: 'not_configured', detail: 'MAIL_PROVIDER / MAIL_API_KEY are not set' }
  }
  const body = p === 'resend'
    ? { from: fromAddress(), to: [mail.to], subject: mail.subject, text: mail.text, html: mail.html }
    : { sender: { email: stripName(fromAddress()), name: displayName(fromAddress()) }, to: [{ email: mail.to }], subject: mail.subject, textContent: mail.text, htmlContent: mail.html }
  const url = p === 'resend' ? 'https://api.resend.com/emails' : 'https://api.brevo.com/v3/smtp/email'
  const headers: Record<string, string> = { 'content-type': 'application/json' }
  if (p === 'resend') headers.authorization = `Bearer ${process.env.MAIL_API_KEY}`
  else headers['api-key'] = process.env.MAIL_API_KEY
  try {
    const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) })
    const text = await res.text()
    if (!res.ok) {
      console.error(`mail: ${p} rejected "${mail.subject}" (${res.status}): ${text.slice(0, 300)}`)
      return { ok: false, reason: 'rejected', detail: `${res.status} ${text.slice(0, 200)}` }
    }
    return { ok: true, provider: p, id: safeId(text) }
  } catch (e) {
    console.error(`mail: ${p} failed: ${(e as Error).message}`)
    return { ok: false, reason: 'error', detail: (e as Error).message }
  }
}

function displayName(from: string): string {
  const m = from.match(/^\s*"?([^"<]*)"?\s*</)
  return (m?.[1] || 'Masar').trim() || 'Masar'
}
function stripName(from: string): string {
  const m = from.match(/<([^>]+)>/)
  return (m?.[1] || from).trim()
}
function safeId(text: string): string | undefined {
  try { return (JSON.parse(text) as { id?: string }).id } catch { return undefined }
}

export function verificationMail(name: string, url: string): MailInput['html'] extends string ? { subject: string; text: string; html: string } : never {
  const hello = name.trim() || 'يا صديقي'
  return {
    subject: 'أكد إيميلك في مسار',
    text: `${hello}،\n\nأكد إيميلك من اللينك ده (صالح 24 ساعة):\n${url}\n\nلو مش انت اللي عملت الحساب، اتجاهل الرسالة.`,
    html: `<div dir="rtl" style="font-family:system-ui,sans-serif;line-height:1.9"><p>${hello}،</p><p>أكد إيميلك في مسار من اللينك ده. اللينك صالح 24 ساعة.</p><p><a href="${url}">${url}</a></p><p style="color:#666">لو مش انت اللي عملت الحساب، اتجاهل الرسالة.</p></div>`,
  }
}

export function resetMail(name: string, url: string): { subject: string; text: string; html: string } {
  const hello = name.trim() || 'يا صديقي'
  return {
    subject: 'استعادة الباسورد في مسار',
    text: `${hello}،\n\nلينك تغيير الباسورد (صالح ساعة واحدة):\n${url}\n\nلو مش انت اللي طلبه، اتجاهل الرسالة و باسوردك مش هيتغير.`,
    html: `<div dir="rtl" style="font-family:system-ui,sans-serif;line-height:1.9"><p>${hello}،</p><p>لينك تغيير الباسورد. صالح ساعة واحدة.</p><p><a href="${url}">${url}</a></p><p style="color:#666">لو مش انت اللي طلبه، اتجاهل الرسالة و باسوردك مش هيتغير.</p></div>`,
  }
}
