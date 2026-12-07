import { describe, it, expect } from 'vitest'
import {
  ACCOUNT_LIMIT, IP_LIMIT, checkLogin, loginBuckets, noteFailure, noteSuccess,
  type AttemptStore,
} from '../lib/ratelimit'

// Same contract as the Prisma store, backed by arrays so the test needs no database.
function memStore(): AttemptStore & { rows: Map<string, number[]> } {
  const rows = new Map<string, number[]>()
  return {
    rows,
    async count(key, since) { return (rows.get(key) ?? []).filter(t => t >= since.getTime()).length },
    async oldest(key, since) {
      const hits = (rows.get(key) ?? []).filter(t => t >= since.getTime()).sort((a, b) => a - b)
      return hits.length ? new Date(hits[0]) : null
    },
    async add(key, at) { rows.set(key, [...(rows.get(key) ?? []), at.getTime()]) },
    async clear(key) { rows.delete(key) },
    async prune(before) {
      for (const [k, v] of rows) rows.set(k, v.filter(t => t >= before.getTime()))
    },
  }
}

const t0 = new Date('2026-12-07T10:00:00Z')
const buckets = () => loginBuckets('203.0.113.7', 'Learner@Example.com')

describe('login throttle', () => {
  it('blocks the account after 5 failures and reports a retry window', async () => {
    const store = memStore()
    for (let i = 0; i < ACCOUNT_LIMIT.max; i++) {
      expect((await checkLogin(store, buckets(), t0)).allowed).toBe(true)
      await noteFailure(store, buckets(), t0)
    }
    const verdict = await checkLogin(store, buckets(), t0)
    expect(verdict.allowed).toBe(false)
    if (!verdict.allowed) {
      expect(verdict.blockedBy).toBe('acct:learner@example.com')
      expect(verdict.retryAfterSec).toBeGreaterThan(0)
      expect(verdict.retryAfterSec).toBeLessThanOrEqual(ACCOUNT_LIMIT.windowMs / 1000)
    }
  })

  it('lifts the block once the oldest failure ages out of the window', async () => {
    const store = memStore()
    for (let i = 0; i < ACCOUNT_LIMIT.max; i++) await noteFailure(store, buckets(), t0)
    expect((await checkLogin(store, buckets(), t0)).allowed).toBe(false)
    const later = new Date(t0.getTime() + ACCOUNT_LIMIT.windowMs + 1000)
    expect((await checkLogin(store, buckets(), later)).allowed).toBe(true)
  })

  it('a successful sign-in clears the account counter', async () => {
    const store = memStore()
    for (let i = 0; i < ACCOUNT_LIMIT.max; i++) await noteFailure(store, buckets(), t0)
    await noteSuccess(store, buckets())
    expect((await checkLogin(store, buckets(), t0)).allowed).toBe(true)
  })

  it('the IP bucket trips on its own, across different accounts', async () => {
    const store = memStore()
    for (let i = 0; i < IP_LIMIT.max; i++) {
      await noteFailure(store, loginBuckets('198.51.100.9', `user${i}@example.com`), t0)
    }
    const verdict = await checkLogin(store, loginBuckets('198.51.100.9', 'brand-new@example.com'), t0)
    expect(verdict.allowed).toBe(false)
    if (!verdict.allowed) expect(verdict.blockedBy).toBe('ip:198.51.100.9')
    // another address is unaffected
    expect((await checkLogin(store, loginBuckets('198.51.100.10', 'brand-new@example.com'), t0)).allowed).toBe(true)
  })

  it('normalises the account key so casing cannot be used to dodge the limit', async () => {
    const store = memStore()
    for (let i = 0; i < ACCOUNT_LIMIT.max; i++) await noteFailure(store, loginBuckets('203.0.113.7', 'LEARNER@example.com'), t0)
    expect((await checkLogin(store, loginBuckets('203.0.113.7', 'learner@EXAMPLE.com'), t0)).allowed).toBe(false)
  })
})
