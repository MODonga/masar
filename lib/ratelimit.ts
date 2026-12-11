// Login throttling. Two buckets: one per account, one per IP. A bucket blocks when it has
// `max` failures inside `windowMs`; the block lifts by itself as the oldest failure ages out.
export const ACCOUNT_LIMIT = { max: 5, windowMs: 15 * 60_000 }
export const IP_LIMIT = { max: 50, windowMs: 15 * 60_000 }
// Every server action is an endpoint. One shared budget per IP, and a tighter one for sign-up.
export const ACTION_LIMIT = { max: 60, windowMs: 15 * 60_000 }
export const REGISTER_LIMIT = { max: 30, windowMs: 60 * 60_000 }
// A mailed link costs money and lands in someone's inbox. Five an hour is more than a person needs
// and far less than a script would like.
export const FORGOT_LIMIT = { max: 5, windowMs: 60 * 60_000 }
export const RESEND_LIMIT = { max: 5, windowMs: 60 * 60_000 }
export const RESET_LIMIT = { max: 10, windowMs: 60 * 60_000 }
export const PROFILE_LIMIT = { max: 20, windowMs: 60 * 60_000 }

export type Bucket = { key: string; max: number; windowMs: number }

export type AttemptStore = {
  count(key: string, since: Date): Promise<number>
  oldest(key: string, since: Date): Promise<Date | null>
  add(key: string, at: Date): Promise<void>
  clear(key: string): Promise<void>
  prune(before: Date): Promise<void>
}

export function loginBuckets(ip: string, email: string): Bucket[] {
  return [
    { key: 'acct:' + email.trim().toLowerCase(), ...ACCOUNT_LIMIT },
    { key: 'ip:' + ip, ...IP_LIMIT },
  ]
}

export type Verdict = { allowed: true } | { allowed: false; retryAfterSec: number; blockedBy: string }

export async function checkLogin(store: AttemptStore, buckets: Bucket[], now = new Date()): Promise<Verdict> {
  for (const b of buckets) {
    const since = new Date(now.getTime() - b.windowMs)
    const n = await store.count(b.key, since)
    if (n < b.max) continue
    const oldest = await store.oldest(b.key, since)
    const freesAt = oldest ? oldest.getTime() + b.windowMs : now.getTime() + b.windowMs
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((freesAt - now.getTime()) / 1000)), blockedBy: b.key }
  }
  return { allowed: true }
}

export async function noteFailure(store: AttemptStore, buckets: Bucket[], now = new Date()) {
  for (const b of buckets) await store.add(b.key, now)
  await store.prune(new Date(now.getTime() - Math.max(...buckets.map(b => b.windowMs)) * 2))
}

// A successful sign-in wipes the account counter, so a legitimate learner is never locked out by
// someone else guessing at their email. The IP counter keeps its history.
export async function noteSuccess(store: AttemptStore, buckets: Bucket[]) {
  const account = buckets.find(b => b.key.startsWith('acct:'))
  if (account) await store.clear(account.key)
}
