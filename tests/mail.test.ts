import { describe, it, expect } from 'vitest'
import { sendMail, verificationEmail, resetEmail, mailFrom, mailConfigured } from '../lib/mail'

// A stand-in for the provider, so the failure paths are exercised without a network call.
function fakeFetch(reply: { ok: boolean; status?: number; body?: unknown } | 'throws') {
  const calls: { url: string; init: RequestInit }[] = []
  const fn = async (url: string, init: RequestInit) => {
    calls.push({ url, init })
    if (reply === 'throws') throw new Error('ECONNREFUSED')
    return { ok: reply.ok, status: reply.status ?? (reply.ok ? 200 : 422), json: async () => reply.body ?? {} }
  }
  return { fn, calls }
}

const link = 'http://localhost:3100/reset?token=SECRET-TOKEN-123'

describe('with no mail provider configured', () => {
  it('logs "mail: not configured" and carries on instead of throwing', async () => {
    const lines: { line: string; meta?: Record<string, unknown> }[] = []
    const res = await sendMail(
      { to: 'someone@example.com', ...resetEmail('محمد', link) },
      { fetch: fakeFetch({ ok: true }).fn, env: {}, log: (line, meta) => lines.push({ line, meta }) },
    )
    expect(res).toEqual({ sent: false, reason: 'not-configured' })
    expect(lines[0].line).toBe('mail: not configured')
    // The log names the address by hash and never carries the link or the token.
    expect(JSON.stringify(lines)).not.toContain('someone@example.com')
    expect(JSON.stringify(lines)).not.toContain('SECRET-TOKEN-123')
  })
})

describe('with a key', () => {
  it('posts to Resend with the key, the sender and the recipient', async () => {
    const f = fakeFetch({ ok: true, body: { id: 'msg_1' } })
    const res = await sendMail(
      { to: 'someone@example.com', ...verificationEmail('محمد', 'http://localhost:3100/verify?token=abc') },
      { fetch: f.fn, env: { RESEND_API_KEY: 're_test', MAIL_FROM: 'no-reply@masar.dev' }, log: () => {} },
    )
    expect(res).toEqual({ sent: true, id: 'msg_1' })
    expect(f.calls[0].url).toBe('https://api.resend.com/emails')
    expect((f.calls[0].init.headers as Record<string, string>).authorization).toBe('Bearer re_test')
    const body = JSON.parse(String(f.calls[0].init.body))
    expect(body.from).toBe('no-reply@masar.dev')
    expect(body.to).toEqual(['someone@example.com'])
    expect(body.text).toContain('http://localhost:3100/verify?token=abc')
  })

  it('a refused send and an unreachable provider both come back as a result, not an exception', async () => {
    const rejected = await sendMail(
      { to: 'someone@example.com', ...resetEmail('محمد', link) },
      { fetch: fakeFetch({ ok: false, status: 422 }).fn, env: { RESEND_API_KEY: 'k' }, log: () => {} },
    )
    expect(rejected).toEqual({ sent: false, reason: 'rejected' })
    const down = await sendMail(
      { to: 'someone@example.com', ...resetEmail('محمد', link) },
      { fetch: fakeFetch('throws').fn, env: { RESEND_API_KEY: 'k' }, log: () => {} },
    )
    expect(down).toEqual({ sent: false, reason: 'unreachable' })
  })
})

describe('the sender address', () => {
  it('defaults to the provider test sender and takes the setting when it is there', () => {
    expect(mailFrom({})).toBe('onboarding@resend.dev')
    expect(mailFrom({ MAIL_FROM: 'no-reply@masar.dev' })).toBe('no-reply@masar.dev')
    expect(mailConfigured({})).toBe(false)
    expect(mailConfigured({ RESEND_API_KEY: 'k' })).toBe(true)
  })
})

describe('the two messages', () => {
  it('each carries its own link and says what to do', () => {
    const v = verificationEmail('محمد', 'http://x/verify?token=a')
    expect(v.subject).toContain('أكّد')
    expect(v.text).toContain('http://x/verify?token=a')
    expect(v.html).toContain('http://x/verify?token=a')
    expect(v.text).toContain('24')
    const r = resetEmail('محمد', 'http://x/reset?token=b')
    expect(r.subject).toContain('باسورد')
    expect(r.text).toContain('http://x/reset?token=b')
    expect(r.text).toContain('ساعة')
  })
})
