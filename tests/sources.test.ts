import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
const sources = JSON.parse(fs.readFileSync('content/sources.json', 'utf8'))
const backend = JSON.parse(fs.readFileSync('content/backend.json', 'utf8'))
const bySlug = new Map(sources.map((s: any) => [s.slug, s]))
const items = backend.flatMap((p: any) => p.topics.flatMap((g: any) => g.items))
describe('source registry', () => {
  it('every entry is https, official, fetched 200 with a real title and a check date', () => {
    expect(sources.length).toBeGreaterThan(40)
    for (const s of sources) {
      expect(s.url.startsWith('https://')).toBe(true)
      expect(['official-docs', 'official-standard', 'university-course', 'industry-practice']).toContain(s.kind)
      expect(s.httpStatus).toBe(200)
      expect(s.pageTitle.length).toBeGreaterThan(1)
      expect(s.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(s.url).not.toMatch(/medium\.com|dev\.to|blogspot|w3schools|geeksforgeeks|youtube\.com/)
    }
  })
  it('no topic points to a source outside the registry', () => {
    for (const i of items) if (i.source) expect(bySlug.has(i.source)).toBe(true)
  })
  it('keeps every topic name and the real counts', () => {
    expect(items.length).toBeGreaterThanOrEqual(329)
    expect(items.every((i: any) => typeof i.name === 'string' && i.name.length > 0)).toBe(true)
    const first2 = backend.filter((p: any) => [1, 2].includes(p.order)).flatMap((p: any) => p.topics.flatMap((g: any) => g.items))
    const sourced = first2.filter((i: any) => i.source).length
    expect(sourced).toBeGreaterThanOrEqual(40)
    expect(sourced + first2.filter((i: any) => !i.source).length).toBe(first2.length)
  })
  it('no field topic points to a source outside the registry', () => {
    const fields = JSON.parse(fs.readFileSync('content/fields.json', 'utf8'))
    const fieldItems = fields.flatMap((f: any) => (f.phaseTopics ?? []).flatMap((e: any) => e.topics.flatMap((g: any) => g.items)))
    for (const i of fieldItems) if (i.source) expect(bySlug.has(i.source)).toBe(true)
    expect(fieldItems.every((i: any) => typeof i.name === 'string' && i.name.length > 0)).toBe(true)
  })
  it('topics that once had no source now cite a real fetched page', () => {
    const byName = new Map(items.map((i: any) => [i.name, i]))
    for (const n of ['Big O Notation', 'Trees & Graphs', 'SOLID Principles']) {
      const it: any = byName.get(n)
      expect(it, n + ' is missing from the curriculum').toBeTruthy()
      expect(it.source, n + ' still has no source').toBeTruthy()
      expect(bySlug.has(it.source), n + ' cites a source outside the registry').toBe(true)
    }
  })
})
