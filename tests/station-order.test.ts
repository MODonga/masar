import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// The order a learner meets the Backend stations in, and the order of the topic groups inside the
// station that mixes two languages. Both are curriculum decisions, so they are written here once:
// a reorder that skips a prerequisite fails this test instead of shipping.
const APPROVED = [
  'Programming & Computer Science Fundamentals',
  'PHP Professional Development',
  'Databases & SQL Engineering',
  'Networking & Web Fundamentals',
  'Laravel Professional Engineering',
  'Backend Architecture & API Development',
  'Node.js & TypeScript Backend Development',
  'NestJS Professional Engineering',
  'Security Engineering',
  'Testing & Software Quality',
  'DevOps & Deployment',
  'Performance & Scalability',
  'System Design',
  'Professional Portfolio & Job Readiness',
]

const backend = JSON.parse(readFileSync('content/backend.json', 'utf8')) as {
  order: number; title: string; topics: { title: string; items: { name: string }[] }[]
}[]

describe('the Backend track order', () => {
  it('runs PHP, then SQL and networking, then Laravel, then the JavaScript stations', () => {
    expect([...backend].sort((a, b) => a.order - b.order).map((p) => p.title)).toEqual(APPROVED)
  })

  it('numbers the stations from 1 with no gaps and no repeats', () => {
    const orders = [...backend].map((p) => p.order).sort((a, b) => a - b)
    expect(orders).toEqual(Array.from({ length: APPROVED.length }, (_, i) => i + 1))
  })

  it('opens the Backend track with what a variable is, before syntax that uses one', () => {
    const first = backend.find((p) => p.order === 1)!
    expect(first.topics[0].items[0].name).toBe('المتغيرات: أول قيمة')
    expect(first.topics[0].items[1].name).toBe('Programming Fundamentals')
  })

  it('teaches TypeScript before the Node.js station uses it', () => {
    const node = backend.find((p) => p.order === 7)!
    expect(node.topics[0].title).toBe('TypeScript')
    expect(node.topics[1].title).toBe('Node.js and TypeScript Backend')
  })
})
