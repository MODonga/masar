// The first station of the Backend track opened with "Basic syntax", whose example stores a value in
// a variable before anything says what a variable is. This adds that foundation in front of it, from
// the official PHP manual, and moves every key in the station one slot down.
//
// One pass, no repair: every file is changed in memory, the whole tree is checked for a lesson whose
// output question no longer matches its own recorded output, and only then is anything written.
import fs from 'node:fs'
import { fetchPage, matcher } from './unity_lib.mjs'

const KEY = 'backend/1/0/0'
const PREFIX = 'backend/1/0/'
const TOPIC = 'المتغيرات: أول قيمة'
const URL = 'https://www.php.net/manual/en/language.variables.basics.php'
const PART = 'content-src/parts/backend-1-3.json'

const page = await fetchPage(URL)
const q = matcher(page.text)
const sections = [
  ['المتغير اسم لقيمة', 'المتغير في PHP علامة $ و بعدها اسم، و الاسم ده بتحط فيه قيمة عشان تستخدمها بعدين بدل ما تكررها كل مرة. زي إنك تكتب على درج اسمه speed و تحط جواه 5، و بعد كده تقول speed بدل ما تقول 5.', ['Variables in PHP are represented by a dollar sign followed by the name of the variable.']],
  ['الاسم بيفرق بين الحروف', 'الحرف الكبير و الصغير مش نفس الحاجة في الاسم، فـ Speed و speed متغيرين مختلفين.', ['The variable name is case-sensitive.']],
  ['الاسم الصالح شكله إيه', 'الاسم لازم يبدأ بحرف (A-Z أو a-z) أو underscore، و بعده أي عدد من الحروف أو الأرقام أو underscore. يعني $speed و $player_1 صالحين، و $1speed مش صالح لأنه بيبدأ برقم.', ['A valid variable name starts with a letter ( A-Z, a-z, or the bytes from 128 through 255) or underscore, followed by any number of letters, numbers, or underscores.']],
].map(([heading, body, quotes]) => ({ heading, body, quotes: quotes.map((a) => q(a)) }))

const lesson = {
  key: KEY, trackSlug: 'backend', phaseOrder: 1, topic: TOPIC, sourceSlug: 'php-variables',
  lang: 'reading', status: 'published', checkedAt: '2026-12-12', estMinutes: 6, sections,
  exercise: 'اكتب على ورقة 3 أسماء متغيرات صالحة في PHP و 3 مش صالحة، و حدد لكل واحد ليه صالح أو لأ.',
  passCheck: ['تقدر تقول المتغير إيه و ليه بنستخدمه', 'تعرف الشروط اللي الاسم الصالح لازم يحققها'],
}
const questions = [
  ['المتغير في PHP بيبدأ بإيه؟', ['علامة $ و بعدها اسم', 'رقم و بعده اسم', 'كلمة var', 'علامة @']],
  ['الاسم الصالح للمتغير لازم يبدأ بإيه؟', ['حرف أو underscore', 'رقم', 'علامة $', 'مسافة']],
  ['الحروف الكبيرة و الصغيرة في اسم المتغير؟', ['بتفرق', 'مش بتفرق', 'بتفرق في الأرقام بس', 'بتفرق في الـ functions بس']],
]

const shift = (k) => {
  const m = /^backend\/1\/0\/(\d+)(#q\d+)?$/.exec(k)
  return m ? `${PREFIX}${Number(m[1]) + 1}${m[2] ?? ''}` : k
}

// ---- in memory first ----
const be = JSON.parse(fs.readFileSync('content/backend.json', 'utf8'))
const items = be.find((p) => p.order === 1).topics[0].items
if (!items.some((i) => i.name === TOPIC)) items.unshift({ name: TOPIC, source: 'php-variables' })

const files = ['content/lessons.json', 'content/questions.json',
  ...fs.readdirSync('content-src/parts').filter((f) => f.endsWith('.json')).map((f) => 'content-src/parts/' + f)]
const doc = new Map(files.map((f) => [f, JSON.parse(fs.readFileSync(f, 'utf8'))]))

let moved = 0
for (const [f, d] of doc) {
  // a part holds lessons and questions side by side; both arrays have to move, not whichever is first
  const arrays = Array.isArray(d) ? [d] : [d.lessons, d.questions].filter(Boolean)
  for (const l of arrays.flat()) {
    for (const fld of ['key', 'lessonKey', 'id']) {
      if (typeof l[fld] === 'string' && l[fld].startsWith(PREFIX)) { const nk = shift(l[fld]); if (nk !== l[fld]) { l[fld] = nk; moved++ } }
    }
  }
}

const part = doc.get(PART)
part.lessons = part.lessons.filter((l) => l.key !== KEY)
part.questions = part.questions.filter((x) => x.lessonKey !== KEY)
part.lessons.push(lesson)
questions.forEach(([prompt, options], i) => part.questions.push({
  id: `${KEY}#q${i + 1}`, lessonKey: KEY, phaseKey: 'backend/1', kind: 'concept',
  prompt, options, correctIndex: 0, why: 'صفحة المتغيرات في دوكيومنتيشن PHP بتقول كده.',
}))
if (!part.sources.some((s) => s.slug === 'php-variables')) part.sources.push({
  slug: 'php-variables', name: 'PHP Manual: Variables — Basics', url: URL, humanUrl: '',
  version: 'PHP 8', kind: 'official-docs', pageTitle: 'PHP: Variables - Basics - Manual', httpStatus: 200, checkedAt: '2026-12-12',
})

// ---- the gate: after the shift every lesson must still own the questions it had ----
const lessons = []
const qs = []
for (const [f, d] of doc) {
  if (Array.isArray(d)) continue
  if (d.lessons) lessons.push(...d.lessons)
  if (d.questions) qs.push(...d.questions)
}
const byLesson = new Map()
for (const x of qs) { if (!byLesson.has(x.lessonKey)) byLesson.set(x.lessonKey, []); byLesson.get(x.lessonKey).push(x) }
const problems = []
for (const l of lessons) {
  if (!l.key.startsWith(PREFIX)) continue
  const mine = byLesson.get(l.key) || []
  if (mine.length !== 3) { problems.push(`${l.key}: ${mine.length} questions`); continue }
  if (!l.expected) continue
  const out = mine.find((x) => x.id.endsWith('#q3'))
  if (out && out.options[out.correctIndex].trim() !== l.expected.trim()) problems.push(`${l.key}: output question does not match the lesson`)
}
if (problems.length) {
  console.error('STOP, nothing written:\n' + problems.join('\n'))
  process.exit(1)
}

for (const [f, d] of doc) fs.writeFileSync(f, JSON.stringify(d, null, 1))
fs.writeFileSync('content/backend.json', JSON.stringify(be, null, 1))
console.log(JSON.stringify({ inserted: KEY, moved, stationLessons: lessons.filter((l) => l.key.startsWith(PREFIX)).length }))
