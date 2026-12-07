// Grading is quiz-only now. The platform grades what it can actually check:
// a fixed-size multiple-choice test per phase, drawn from that phase's question pool.
// Threshold set by Mohamed (Dec 6, 13:22): 90%.
export const PASS_PERCENT = 90
export const TEST_SIZE = 20 // questions drawn per phase test (fewer if the pool is smaller)

export function scoreOf(correct: number, total: number): number {
  return total ? Math.round((correct / total) * 100) : 0
}
export function passed(score: number | null | undefined): boolean {
  return score != null && score >= PASS_PERCENT
}
// Phase n+1 unlocks only when phase n passed its test. First phase always open.
export function unlockedOrders(passedOrders: number[], count: number): number[] {
  const set = new Set(passedOrders)
  const out: number[] = []
  for (let o = 1; o <= count; o++) { if (o === 1 || set.has(o - 1)) out.push(o); else break }
  return out
}
export function trackPercent(passedCount: number, count: number) { return count ? Math.round((passedCount / count) * 100) : 0 }

// Deterministic draw so the same test can be graded against the questions it showed.
export function drawQuestions<T>(pool: T[], size: number, seed: string): T[] {
  const n = Math.min(size, pool.length)
  const arr = [...pool]
  let h = 2166136261
  for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) }
  for (let i = arr.length - 1; i > 0; i--) {
    h ^= h << 13; h ^= h >>> 17; h ^= h << 5
    const j = Math.abs(h) % (i + 1)
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr.slice(0, n)
}
