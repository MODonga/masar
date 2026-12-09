// Two lessons retargeted to reactnative.dev/docs/hermes (parent's call): "How React Native Runs Your
// Code" and "Startup Time & Bundle". Quotes are extracted from the page text as the verifier sees it,
// by start and end anchor, so an inline <code> element cannot turn a true quote into a failed one.
import fs from 'node:fs'

const URL_ = 'https://reactnative.dev/docs/hermes'
const plain = html => html
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&#x([0-9a-fA-F]+);/g, (m, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(parseInt(d, 10)))
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/\s+/g, ' ').trim()

const res = await fetch(URL_, { headers: { 'user-agent': 'masar-verify/1.0 (+lesson check)' } })
if (res.status !== 200) { console.error('fetch failed', res.status); process.exit(1) }
const page = plain(await res.text())
const q = (a, b = a) => {
  const s = page.indexOf(a)
  if (s < 0) { console.error('ANCHOR MISSING', JSON.stringify(a)); process.exit(1) }
  const e = page.indexOf(b, s)
  if (e < 0) { console.error('END MISSING', JSON.stringify(b)); process.exit(1) }
  return page.slice(s, e + b.length)
}

const today = '2026-12-09'
const mk = (key, topic, mins, sections, exercise, passCheck) => ({
  key, trackSlug: 'mobile', phaseOrder: Number(key.split('/')[1]), topic,
  sourceSlug: 'rn-hermes', lang: 'reading', status: 'published', checkedAt: today, estMinutes: mins,
  sections: sections.map(([heading, body, quotes]) => ({ heading, body, quotes })),
  exercise, passCheck,
})

const lessons = [
  mk('mobile/1/0/0', 'How React Native Runs Your Code', 9, [
    ['الكود بيشتغل على JavaScript engine',
     'الكود اللي بتكتبه JavaScript بيتنفّذ على JS engine جوه التطبيق. الصفحة بتعرّف Hermes على إنه engine مفتوح المصدر معمول مخصوص لـ React Native، و إنه الافتراضي من غير أي إعداد.',
     [q('Hermes is an open-source JavaScript engine optimized for React Native.'),
      q('Hermes is used by default by React Native and no additional configuration is required to enable it.')]],
    ['Hermes مش مجرد تفسير للكود',
     'في البناء للـ release الكود بيتحوّل لـ Hermes Bytecode وقت الـ build، و ده اللي بيخفف شغل الإقلاع على الجهاز. الصفحة بتحذّر إنك لو بتحمّل الـ bundle بطريقة غير قياسية ممكن تلاقي HermesInternal موجود و انت مش مستفيد من الـ bytecode المتجمّع.',
     [q('This will compile JavaScript to Hermes Bytecode during build time which will improve your app'),
      q('If you are using a non-standard way of loading the JS bundle', 'pre-compiled bytecode.')]],
    ['نسخة Hermes بتيجي مع نسخة React Native',
     'React Native بيجي مع نسخة Hermes مبنية معاه، بتتعمل مع كل إصدار جديد، عشان النسختين يبقوا متوافقين من غير ما تجمّع حاجة بنفسك.',
     [q('React Native comes with a bundled version of Hermes.'),
      q('We are building a version of Hermes for you whenever we release a new version of React Native.')]],
    ['إزاي تتأكد إن Hermes هو الشغّال',
     'فيه global اسمه HermesInternal في الـ JavaScript تقدر تسأل بيه هل Hermes شغّال فعلاً، بدل ما تفترض.',
     [q('A HermesInternal global variable will be available in JavaScript', 'verify that Hermes is in use:')]],
    ['بديل: JavaScriptCore',
     'React Native بيدعم كمان JavaScriptCore كـ JS engine، بس لازم تخرج من Hermes بنفسك.',
     [q('React Native also supports using JavaScriptCore as the JavaScript engine .')]],
  ],
  'اكتب فحص واحد في تطبيقك بيطبع هل Hermes شغّال ولا لأ، و بعدين قول إيه اللي بيتغيّر في الإقلاع لو بنيت نسخة release.',
  ['Hermes كـ JS engine افتراضي مذكور', 'فرق الـ bytecode وقت البناء مذكور']),

  mk('mobile/10/0/10', 'Startup Time & Bundle', 8, [
    ['وقت الإقلاع',
     'الصفحة بتربط Hermes بوقت الإقلاع: تحسين في الـ start-up، و السبب إن الكود بيتجمّع لـ bytecode وقت الـ build فالشغل بيبقى اتعمل قبل ما التطبيق يفتح على الجهاز.',
     [q('For many apps, using Hermes will result in improved start-up time', 'compared to JavaScriptCore.'),
      q('This will compile JavaScript to Hermes Bytecode during build time which will improve your app')]],
    ['حجم التطبيق',
     'نفس الجملة بتحط حجم التطبيق في القايمة: أصغر من JavaScriptCore. الصفحة بتتكلم عن الحجم كجزء من المقارنة، مش كرقم.',
     [q('decreased memory usage, and smaller app size', 'compared to JavaScriptCore.')]],
    ['متقيسهاش بالتخمين',
     'الصفحة بتقول اعمل release build و قارن، و بتطلب منك تعمل benchmark قبل و بعد. مفيش رقم محدد هنا، و مفيش أداة قياس مذكورة في الصفحة دي.',
     [q('To see the benefits of Hermes, try making a release build/deployment of your app to compare.'),
      q('Confirm that you are using the', 'benchmark the before/after as detailed below.')]],
    ['إيه اللي الصفحة مش بتغطيه',
     'الصفحة دي بتغطي المحرّك و إن الـ bytecode بيتجمّع وقت البناء. مش فيها تفكيك لحجم الـ bundle و لا خطوات تحليل bundle و لا أرقام متوقعة لوقت الإقلاع، فمتستنّاش منها كده.',
     [q('Hermes is an open-source JavaScript engine optimized for React Native.')]],
  ],
  'خد تطبيق عندك، ابني نسخة release، و اكتب فرق وقت الإقلاع قبل و بعد ما تتأكد إن Hermes شغّال، مع الأمر اللي استخدمته.',
  ['الربط بين Hermes و وقت الإقلاع مذكور', 'شرط المقارنة بـ release build مذكور']),
]

const PART = 'content-src/parts/mobile-reading.json'
const part = JSON.parse(fs.readFileSync(PART, 'utf8'))
const keys = new Set(lessons.map(l => l.key))
part.lessons = part.lessons.filter(l => !keys.has(l.key)).concat(lessons)

const questions = []
const Q = (key, i, prompt, options, correct, why) => questions.push({
  id: `${key}#q${i}`, lessonKey: key, phaseKey: key.split('/').slice(0, 2).join('/'),
  kind: 'concept', prompt, options, correctIndex: correct, why,
})
Q('mobile/1/0/0', 1, 'إيه Hermes؟',
  ['JavaScript engine معمول لـ React Native و هو الافتراضي', 'مكتبة UI', 'قاعدة بيانات محلية', 'أداة بناء للـ Android'],
  0, 'الصفحة بتعرّفه كـ JS engine مفتوح المصدر و بيقول إنه بيستخدم افتراضيًا.')
Q('mobile/1/0/0', 2, 'بيحصل إيه للـ JavaScript وقت الـ build؟',
  ['بيتحوّل لـ Hermes Bytecode', 'بيتحوّل لـ Swift', 'بيتشال خالص', 'بيتحوّل لـ HTML'], 0,
  'الصفحة بتقول إن البناء بيجمّع الـ JS لـ Hermes Bytecode.')
Q('mobile/1/0/0', 3, 'إزاي تتأكد إن Hermes شغّال؟',
  ['تقيس وقت الإقلاع بس', 'تسأل عن الـ HermesInternal global', 'تبص على package.json', 'تفتح الـ Dev Menu'], 1,
  'الصفحة بتقول إن HermesInternal متاح في الـ JavaScript لهذا الغرض.')
Q('mobile/10/0/10', 1, 'إيه اللي الصفحة بتربطه بـ Hermes من ناحية وقت الإقلاع؟',
  ['إن تحسين الـ start-up بيجي من تجميع الـ bytecode وقت البناء', 'إن الإقلاع بيعتمد على حجم الشاشة',
   'إن الإقلاع بيتحسّن في dev mode', 'إن Hermes بيأجّل تحميل الكود'], 0,
  'الصفحة بتذكر improved start-up time و إن الكود بيتجمّع وقت البناء.')
Q('mobile/10/0/10', 2, 'الصفحة بتقول إيه عن حجم التطبيق؟',
  ['أصغر من JavaScriptCore في حالات كتير', 'أكبر دايمًا', 'مش بتتكلم عن الحجم', 'الحجم بيعتمد على عدد الشاشات'], 0,
  'الجملة بتذكر smaller app size في المقارنة مع JavaScriptCore.')
Q('mobile/10/0/10', 3, 'إيه اللي مش موجود في الصفحة؟',
  ['أرقام محددة لوقت الإقلاع و أدوات تحليل bundle', 'ذكر الـ bytecode', 'ذكر JavaScriptCore', 'ذكر الذاكرة'], 0,
  'الصفحة بتطلب benchmark قبل و بعد بس، من غير أرقام أو أدوات تحليل bundle.')
part.questions = part.questions.filter(x => !keys.has(x.lessonKey)).concat(questions)

if (!part.sources.some(s => s.slug === 'rn-hermes')) {
  part.sources.push({
    slug: 'rn-hermes', name: 'React Native: Using Hermes', url: URL_, version: '',
    kind: 'official-docs', pageTitle: 'Using Hermes · React Native', httpStatus: res.status,
    checkedAt: today, humanUrl: '',
  })
}
fs.writeFileSync(PART, JSON.stringify(part, null, 1))

// The mapping that survives a merge, and the notes those two topics no longer need.
const mapPath = 'content-src/topic-sources.json'
const map = JSON.parse(fs.readFileSync(mapPath, 'utf8'))
map['mobile/1/0/0'] = 'rn-hermes'
map['mobile/10/0/10'] = 'rn-hermes'
fs.writeFileSync(mapPath, JSON.stringify(map, null, 1) + '\n')
const notePath = 'content-src/topic-notes.json'
const notes = JSON.parse(fs.readFileSync(notePath, 'utf8'))
delete notes['mobile/1/0/0']
delete notes['mobile/10/0/10']
fs.writeFileSync(notePath, JSON.stringify(notes, null, 1))
console.log('lessons', part.lessons.length, 'questions', part.questions.length, 'notes', Object.keys(notes).length)
for (const l of lessons) for (const s of l.sections) for (const x of s.quotes) console.log(l.key, '|', JSON.stringify(x))
