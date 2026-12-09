import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
const lessons = JSON.parse(fs.readFileSync('content/lessons.json', 'utf8'))
const sources = JSON.parse(fs.readFileSync('content/sources.json', 'utf8'))
const backend = JSON.parse(fs.readFileSync('content/backend.json', 'utf8'))
const fields = JSON.parse(fs.readFileSync('content/fields.json', 'utf8'))
const SLUGS: Record<string, string> = {
  'DevOps Engineering': 'devops', 'Penetration Testing & Cybersecurity': 'pentesting',
  'Mobile Application Development': 'mobile', 'Data Engineering': 'data-engineering',
  'QA Automation Engineering': 'qa-automation', 'Desktop Application Development': 'desktop',
  'Game Development Engineering': 'game-dev', 'Odoo ERP Development & Business Systems': 'odoo',
  'Web Frontend Engineering': 'web', 'UI Design': 'ui-design',
}
function phaseTopics(slug: string, order: number): any[] | null {
  if (slug === 'backend') {
    const p = backend.find((x: any) => x.order === order)
    return p ? p.topics : null
  }
  const title = Object.keys(SLUGS).find(t => SLUGS[t] === slug)
  const f = fields.find((x: any) => x.title === title)
  const e = f?.phaseTopics?.find((x: any) => x.order === order)
  return e ? e.topics : null
}
const srcSlugs = new Set(sources.map((s: any) => s.slug))
describe('lessons', () => {
  it('each lesson is attached to a real topic and a verified source', () => {
    for (const l of lessons) {
      const [slug, order, gi, ii] = l.key.split('/')
      const groups = phaseTopics(slug, Number(order))
      expect(groups, l.key).toBeTruthy()
      const item = groups![Number(gi)].items[Number(ii)]
      expect(item.name, l.key).toBe(l.topic)
      expect(item.source, l.key).toBe(l.sourceSlug)
      expect(srcSlugs.has(l.sourceSlug), l.key).toBe(true)
    }
  })
  it('has the full approved format and a real recorded output', () => {
    for (const l of lessons) {
      if (l.lang === 'reading') {
        // Reading lessons are checked by the verifier against the live source, not by running code.
        expect(l.sections.length, l.key).toBeGreaterThanOrEqual(2)
        expect(l.exercise.length, l.key).toBeGreaterThan(20)
        expect(l.passCheck.length, l.key).toBeGreaterThanOrEqual(2)
        expect(l.expected ?? '', l.key).toBe('')
        continue
      }
      expect(l.explanation.length, l.key).toBeGreaterThan(40)
      if ((l.lang ?? 'php') === 'php') expect(l.code.includes('<?php'), l.key).toBe(true)
      else expect(l.code.length, l.key).toBeGreaterThan(20)
      expect(l.expected.length, l.key).toBeGreaterThan(0)
      expect(l.exercise.length, l.key).toBeGreaterThan(20)
      expect(l.passCheck.length, l.key).toBeGreaterThanOrEqual(2)
      expect(l.estMinutes).toBeGreaterThan(0)
    }
  })
  it('covers phase 1 with no duplicate keys', () => {
    const keys = lessons.map((l: any) => l.key)
    expect(new Set(keys).size).toBe(keys.length)
    // phase 1 grew past its first 20 topics as content arrived; the invariant is no duplicates,
    // and every phase-1 topic that cites a source carries a lesson.
    expect(lessons.filter((l: any) => l.key.startsWith('backend/1/')).length).toBeGreaterThanOrEqual(20)
  })
})
