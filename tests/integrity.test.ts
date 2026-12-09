import { describe, it, expect } from 'vitest'
import fs from 'node:fs'

// Integrity of the built content: every lesson points at a real topic, every topic source exists,
// every question belongs to a lesson, and nothing is left dangling. Numbers are read, never assumed.
const rd = (f: string) => JSON.parse(fs.readFileSync('content/' + f, 'utf8'))
const lessons = rd('lessons.json') as any[]
const questions = rd('questions.json') as any[]
const sources = rd('sources.json') as any[]
const backend = rd('backend.json') as any[]
const fields = rd('fields.json') as any[]

const SLUGS: Record<string, string> = {
  'DevOps Engineering': 'devops', 'Penetration Testing & Cybersecurity': 'pentesting',
  'Mobile Application Development': 'mobile', 'Data Engineering': 'data-engineering',
  'QA Automation Engineering': 'qa-automation', 'Desktop Application Development': 'desktop',
  'Game Development Engineering': 'game-dev', 'Odoo ERP Development & Business Systems': 'odoo',
  'Web Frontend Engineering': 'web', 'UI Design': 'ui-design',
}
const phases = new Map<string, { title: string; topics: any[] }>()
for (const p of backend) phases.set('backend/' + p.order, { title: p.title, topics: p.topics })
for (const f of fields) for (const e of f.phaseTopics ?? []) {
  phases.set(SLUGS[f.title] + '/' + e.order, { title: f.phases.find((x: any) => x[0] === e.order)?.[1] ?? '', topics: e.topics })
}

describe('content integrity', () => {
  it('every phase has topic groups, a single group is titled like the phase, and no generic heading is left', () => {
    const generic = ['الموضوعات', 'الموضوعات المطلوبة', 'Topics', 'topics']
    const bad: string[] = []
    for (const [k, ph] of phases) {
      if (!ph.topics?.length) { bad.push('no topics: ' + k); continue }
      if (ph.topics.length === 1 && ph.topics[0].title !== ph.title) bad.push('single group title differs from phase title: ' + k)
      for (const g of ph.topics) {
        if (!g.items?.length) bad.push('empty group: ' + k + '/' + g.title)
        if (generic.includes(g.title)) bad.push('generic group heading: ' + k + '/' + g.title)
      }
    }
    expect(bad, bad.join('; ')).toEqual([])
  })

  it('every topic source exists in the registry, and no item is nameless', () => {
    const srcSlugs = new Set(sources.map(s => s.slug))
    const bad: string[] = []
    for (const [k, ph] of phases) for (const g of ph.topics ?? []) for (const it of g.items ?? []) {
      if (typeof it.name !== 'string' || !it.name.trim()) bad.push('nameless item in ' + k)
      if (it.source && !srcSlugs.has(it.source)) bad.push('dangling source ' + it.source + ' in ' + k)
    }
    expect(bad, bad.join('; ')).toEqual([])
  })

  it('every lesson is attached to a real topic with the same name and source', () => {
    const bad: string[] = []
    for (const l of lessons) {
      const [slug, order, gi, ii] = l.key.split('/')
      const ph = phases.get(slug + '/' + order)
      if (!ph) { bad.push('unknown phase: ' + l.key); continue }
      const it = ph.topics[Number(gi)]?.items?.[Number(ii)]
      if (!it) { bad.push('key out of range: ' + l.key); continue }
      if (it.name !== l.topic) bad.push('topic mismatch: ' + l.key + ' (' + it.name + ' vs ' + l.topic + ')')
      if ((it.source ?? null) !== (l.sourceSlug ?? null)) bad.push('source mismatch: ' + l.key)
    }
    expect(bad, bad.join('; ')).toEqual([])
  })

  it('every lesson carries a recorded output, a real exercise and two pass criteria', () => {
    const bad: string[] = []
    for (const l of lessons) {
      // A reading lesson is a different promise: it cites a page instead of running code, so it has
      // no recorded output and must instead carry quoted sections the verifier can find on the page.
      if (l.lang === 'reading') {
        const sections = l.sections ?? []
        if (sections.length < 2) bad.push('reading lesson with < 2 sections: ' + l.key)
        if (sections.some((s: any) => !s.quotes?.length)) bad.push('reading section without a quote: ' + l.key)
        if (l.code || l.expected) bad.push('reading lesson carries code or output: ' + l.key)
      } else if (!l.expected) bad.push('empty expected: ' + l.key)
      if (!(l.exercise ?? '').trim()) bad.push('empty exercise: ' + l.key)
      if (!Array.isArray(l.passCheck) || l.passCheck.length < 2) bad.push('passCheck < 2: ' + l.key)
      if (!(l.estMinutes > 0)) bad.push('estMinutes: ' + l.key)
      if (!['published', 'draft'].includes(l.status)) bad.push('status: ' + l.key)
    }
    expect(bad, bad.join('; ')).toEqual([])
  })

  it('every lesson has exactly 3 questions, and the output question matches the recorded output', () => {
    const count = new Map<string, number>()
    const bad: string[] = []
    for (const q of questions) {
      if (q.options.length !== 4 || new Set(q.options).size !== 4) bad.push('options: ' + q.id)
      if (!(q.correctIndex >= 0 && q.correctIndex < 4)) bad.push('correctIndex: ' + q.id)
      if (!q.prompt?.trim() || !q.why?.trim()) bad.push('empty text: ' + q.id)
      if (q.phaseKey !== q.lessonKey.split('/').slice(0, 2).join('/')) bad.push('phaseKey: ' + q.id)
      count.set(q.lessonKey, (count.get(q.lessonKey) ?? 0) + 1)
      if (q.kind === 'output') {
        const l = lessons.find(x => x.key === q.lessonKey)
        if (!l) bad.push('output question without lesson: ' + q.id)
        else if (q.options[q.correctIndex] !== l.expected.replace(/\n+$/, '')) bad.push('output answer != recorded output: ' + q.id)
      }
    }
    for (const l of lessons) {
      const n = count.get(l.key) ?? 0
      if (n !== 3) bad.push(l.key + ' has ' + n + ' questions')
    }
    expect(bad, bad.join('; ')).toEqual([])
  })

  it('no source in the registry is orphaned', () => {
    const used = new Set<string>()
    for (const [, ph] of phases) for (const g of ph.topics ?? []) for (const it of g.items ?? []) if (it.source) used.add(it.source)
    const orphans = sources.filter(s => !used.has(s.slug)).map(s => s.slug)
    expect(orphans, orphans.join(', ')).toEqual([])
  })

  it('every source is https, dated, with a live page title and a recognised kind', () => {
    const bad: string[] = []
    for (const s of sources) {
      if (!s.url?.startsWith('https://')) bad.push('not https: ' + s.slug)
      if (!/^\d{4}-\d{2}-\d{2}$/.test(s.checkedAt ?? '')) bad.push('checkedAt: ' + s.slug)
      if (!(s.pageTitle ?? '').trim()) bad.push('no page title: ' + s.slug)
      if (!['official-docs', 'official-standard', 'university-course', 'industry-practice'].includes(s.kind)) bad.push('kind: ' + s.slug)
      if (s.httpStatus !== 200) bad.push('httpStatus: ' + s.slug)
      if (/medium\.com|dev\.to|blogspot|w3schools|geeksforgeeks|youtube\.com/.test(s.url)) bad.push('blog source: ' + s.slug)
    }
    expect(bad, bad.join('; ')).toEqual([])
  })

  it('lesson keys and question ids are unique', () => {
    const lk = lessons.map(l => l.key)
    const qid = questions.map(q => q.id)
    expect(new Set(lk).size).toBe(lk.length)
    expect(new Set(qid).size).toBe(qid.length)
  })
})
