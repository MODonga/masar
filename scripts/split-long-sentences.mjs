// Beginner readability: split Arabic sentences longer than the limit at a clause boundary.
// A sentence over 22 words is split at the comma nearest its middle (، و / ، ), the comma
// becomes a full stop, and the next word keeps its capitalisation-free Arabic form. Only prose
// is touched: explanation and reading-section bodies. Code, expected output and quotes are not.
import fs from 'node:fs'
import path from 'node:path'

const MAX = 22
// A split is only taken when the second half starts a real clause. Splitting before a
// preposition or a conjunction leaves a fragment ("من الشخصيات...", "لكن في...") which reads
// worse than the long sentence it replaced.
const BAD_START = new Set(['من','في','إلى','الى','على','عن','أو','او','لكن','و','ثم','حتى','مع','بين','خلال','بعد','قبل','عند','كل','أي','اي','ده','دي'])
const splitOnce = (sentence) => {
  const words = sentence.trim().split(/\s+/)
  if (words.length <= MAX) return [sentence]
  const parts = sentence.split(/(?<=،)\s+/)
  if (parts.length < 2) return [sentence]
  // choose the comma whose left side is closest to half the words
  let best = 1
  let bestDiff = Infinity
  let acc = 0
  for (let i = 0; i < parts.length - 1; i++) {
    acc += parts[i].split(/\s+/).length
    const diff = Math.abs(acc - words.length / 2)
    if (diff < bestDiff) { bestDiff = diff; best = i + 1 }
  }
  // pick the comma whose right side starts a real clause, closest to the middle
  const candidates = []
  for (let i = 1; i < parts.length; i++) {
    const firstWord = (parts[i].trim().split(/\s+/)[0] || '').replace(/[،.:؛]/g, '')
    if (BAD_START.has(firstWord)) continue
    const leftWords = parts.slice(0, i).join(' ').split(/\s+/).length
    candidates.push({ i, diff: Math.abs(leftWords - words.length / 2) })
  }
  if (!candidates.length) return [sentence]
  candidates.sort((a, b) => a.diff - b.diff)
  const cut = candidates[0].i
  const leftSentence = parts.slice(0, cut).join(' ').replace(/،\s*$/, '.')
  const rightSentence = parts.slice(cut).join(' ')
  return [leftSentence, rightSentence]
}
const fixText = (text) => {
  if (!text) return text
  return text
    .split(/(?<=[.!؟?])\s+/)
    .flatMap((s) => {
      let out = [s]
      for (let guard = 0; guard < 4; guard++) {
        const next = out.flatMap((x) => (x.trim().split(/\s+/).length > MAX ? splitOnce(x) : [x]))
        if (next.length === out.length) break
        out = next
      }
      return out
    })
    .join(' ')
}
const partsDir = 'content-src/parts'
const files = [...fs.readdirSync(partsDir).filter((f) => f.endsWith('.json')).map((f) => path.join(partsDir, f)), 'content/lessons.json']
let changed = 0
for (const p of files) {
  const d = JSON.parse(fs.readFileSync(p, 'utf8'))
  const isBase = !p.startsWith(partsDir)
  const list = isBase ? d : d.lessons || []
  let dirty = false
  for (const l of list) {
    const before = l.explanation || ''
    const after = fixText(before)
    if (after !== before) { l.explanation = after; dirty = true; changed++ }
    if (Array.isArray(l.sections)) {
      for (const s of l.sections) {
        const b = s.body || ''
        const a = fixText(b)
        if (a !== b) { s.body = a; dirty = true }
      }
    }
  }
  if (dirty) fs.writeFileSync(p, JSON.stringify(d, null, 1) + (isBase ? '\n' : ''))
}
console.log('lessons with a split sentence:', changed)
