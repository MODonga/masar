// Resend is the mail provider. The key is read from RESEND_API_KEY and never from the repo, and a
// missing key is a logged line, not a crash: an account is still created and a reset token is still
// stored, so the flow keeps working on a machine where mail is not set up yet.
import { ref } from './security-log'

export type MailBody = { subject: string; text: string; html: string }
export type Mail = MailBody & { to: string }
export type MailResult =
  | { sent: true; id?: string }
  | { sent: false; reason: 'not-configured' | 'rejected' | 'unreachable' }

export const mailConfigured = (env: NodeJS.ProcessEnv = process.env) => Boolean(env.RESEND_API_KEY?.trim())

// Without a verified domain Resend only accepts its own test sender, and only to the account
// owner's address. Both are settings: pointing this at a real domain is an env change, not a code
// change.
export const mailFrom = (env: NodeJS.ProcessEnv = process.env) => env.MAIL_FROM?.trim() || 'onboarding@resend.dev'

type Fetcher = (url: string, init: RequestInit) => Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>

export type MailDeps = {
  fetch: Fetcher
  env: NodeJS.ProcessEnv
  log: (line: string, meta?: Record<string, unknown>) => void
}

const liveDeps = (): MailDeps => ({
  fetch: (url, init) => fetch(url, init),
  env: process.env,
  log: (line, meta) => console.log(line, meta ?? ''),
})

// Never throws: a mail that cannot be sent must not take the request with it. The caller decides
// what to tell the learner.
export async function sendMail(mail: Mail, deps: MailDeps = liveDeps()): Promise<MailResult> {
  const key = deps.env.RESEND_API_KEY?.trim()
  if (!key) {
    // The address is logged as a short hash, and the link is never logged at all.
    deps.log('mail: not configured', { to: ref(mail.to), subject: mail.subject })
    return { sent: false, reason: 'not-configured' }
  }
  try {
    const res = await deps.fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: mailFrom(deps.env), to: [mail.to], subject: mail.subject, text: mail.text, html: mail.html }),
    })
    if (!res.ok) {
      deps.log('mail: rejected', { to: ref(mail.to), status: res.status })
      return { sent: false, reason: 'rejected' }
    }
    const body = (await res.json().catch(() => ({}))) as { id?: string }
    return { sent: true, id: body.id }
  } catch (e) {
    deps.log('mail: unreachable', { to: ref(mail.to), error: (e as Error).name })
    return { sent: false, reason: 'unreachable' }
  }
}

function shell(heading: string, lines: string[], url: string, cta: string, footnote: string) {
  const text = [heading, '', ...lines, '', url, '', footnote, '', 'مسار'].join('\n')
  const html = `<div dir="rtl" style="font-family:system-ui,sans-serif;line-height:1.9;color:#1A1C2E">
  <h1 style="font-size:22px">${heading}</h1>
  ${lines.map(l => `<p>${l}</p>`).join('\n  ')}
  <p><a href="${url}" style="display:inline-block;background:#292B68;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none">${cta}</a></p>
  <p style="color:#4A4E68;font-size:14px">لو الزر مش شغال، افتح اللينك ده:<br>${url}</p>
  <p style="color:#6A6E88;font-size:13px">${footnote}</p>
  <p style="color:#6A6E88;font-size:13px">مسار — تعلّم برمجة بمصادر رسمية</p>
</div>`
  return { text, html }
}

export function verificationEmail(name: string, url: string): MailBody {
  return {
    subject: 'أكّد إيميلك في مسار',
    ...shell(`أهلاً ${name}`, ['اضغط على الزر عشان نعرف إن الإيميل ده بتاعك فعلاً.'], url, 'أكّد الإيميل', 'اللينك صالح 24 ساعة و بيشتغل مرة واحدة. لو مش انت اللي عملت الحساب، اتجاهل الرسالة.'),
  }
}

export function resetEmail(name: string, url: string): MailBody {
  return {
    subject: 'باسورد جديد لحسابك في مسار',
    ...shell(`أهلاً ${name}`, ['وصلنا طلب إنك تعمل باسورد جديد. اضغط على الزر و اختار باسورد جديد.'], url, 'اعمل باسورد جديد', 'اللينك صالح ساعة واحدة و بيشتغل مرة واحدة. لو مش انت اللي طلبته، اتجاهل الرسالة و الباسورد القديم هيفضل شغال.'),
  }
}
