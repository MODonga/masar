// ui-design Figma reading lessons, batch 5 (4 lessons): layout guides, FigJam, prototype triggers
// (prototyping phase), smart animate (prototyping phase). Idempotent per key.
import fs from 'node:fs'

const PAGES = {
  'ui-design/3/0/6': ['fig-layout-grid', 'https://help.figma.com/hc/en-us/articles/360040450513-Create-layout-guides'],
  'ui-design/4/0/10': ['fig-figjam', 'https://help.figma.com/hc/en-us/articles/1500004362321-Guide-to-FigJam'],
  'ui-design/8/0/2': ['fig-interactions', 'https://help.figma.com/hc/en-us/articles/360040035834-Prototype-triggers'],
  'ui-design/8/0/3': ['fig-smart-animate', 'https://help.figma.com/hc/en-us/articles/360039818874-Smart-animate-layers-between-frames'],
}

const plain = html => html
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&#x([0-9a-fA-F]+);/g, (m, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(parseInt(d, 10)))
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/\s+/g, ' ').replace(/\s+([.,;:!?)\]])/g, '$1').trim()

const pageText = async url => {
  const res = await fetch(url, {
    headers: {
      'user-agent': 'masar-verify/1.0 (+lesson check)',
      accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'accept-language': 'en-US,en;q=0.9',
      'cache-control': 'no-cache',
    },
  })
  if (res.status !== 200) { console.error('fetch failed', res.status, url); process.exit(1) }
  return plain(await res.text())
}

const SPEC = [
  ['ui-design/3/0/6', 'Layout Guides in Figma', 8, [
    ['الاسم اتغيّر',
     'الصفحة بتبدأ بتصحيح: اللي كان اسمه layout grid بقى layout guide من مايو 2025، و هو حاجة مختلفة عن خيار الـ grid في الـ auto layout.',
     [['The Figma feature "layout grid" has been renamed to "layout guide" as of May 2025, and is a different feature from the grid option in auto layout.']]],
    ['الـ layout guide إيه',
     'الـ layout guides أدوات بصرية بتتحط على الـ frames عشان العناصر تتصفّ بضبط، و عشان التصميم يبقى منطقي و متسق على منصات و أجهزة مختلفة.',
     [['Layout guides are visual aids added to frames to ensure objects are precisely aligned and to help provide structure so we can keep designs logical and consistent across different platforms and devices.']]],
    ['تلات أنواع',
     'فيه تلات أنواع: uniform grid، و column، و row. كل واحد ليه استخدامه.',
     [['There are three types of layout guides: Uniform grid, column, and row.']]],
    ['Uniform grid',
     'الـ uniform grid شبكة مربعات، و بتفيد لما تحتاج دقة زي تصميم الرموز و الأيقونات، و بتقدر تظبط لونها و مقاسها.',
     [['A uniform grid is square grid, useful when you require precision such as designing symbols or icons.']]],
    ['Column و Row',
     'الأعمدة خطوط رأسية بتاخد ارتفاع الـ frame، و الصفوف خطوط أفقية بتاخد عرضه، و الاتنين مناسبين للواجهات المتجاوبة على الويب و الموبايل.',
     [['Columns are vertical guides that span the height of a frame. Rows are horizontal guides that span the width of a frame.']]],
  ],
  'حط uniform grid بمقاس 10 على frame، و بعدين بدّله لـ columns، و اكتب إيه اللي اتغيّر في محاذاة العناصر.',
  ['الأنواع التلاتة مذكورة', 'فرق العمود و الصف مذكور']],

  ['ui-design/4/0/10', 'FigJam', 8, [
    ['FigJam إيه',
     'FigJam أداة تعاون أونلاين للعصف الذهني و التطوير و تنظيم الأفكار، و مش محتاج خبرة في أدوات التصميم عشان تبدأ.',
     [['FigJam is an online collaboration tool you and your team can use to brainstorm, develop, and organize ideas.']]],
    ['وايت بورد رقمي',
     'ملفات FigJam بيئات خفيفة بيشارك فيها أي حد، و بتتخيّلها وايت بورد رقمي بتكتشف و تستكشف و تنفّذ الأفكار عليه.',
     [['FigJam files are lightweight, inclusive environments where anyone can take part.',
       'Think of them as digital whiteboards where you and your team discover, explore, and execute on ideas.']]],
    ['بتستخدمها في إيه',
     'الصفحة بتعدّ: العصف الذهني، و عمل decision trees و diagrams و mind maps، و جلسات مراجعة على التصاميم، و تنظيم البحث، و إدارة الاجتماعات.',
     [['Create decision trees, diagrams, and mind maps']]],
    ['متاحة في كل الخطط',
     'FigJam مش مربوطة بخطة معينة زي الـ libraries أو Dev Mode: الصفحة بتقول إنها متاحة على أي team أو plan.',
     [['FigJam is available on any team or plan']]],
  ],
  'اعمل ملف FigJam و ارسم فيه شجرة قرار بسيطة، و اكتب إيه اللي يفرّقها عن ملف تصميم عادي.',
  ['FigJam كوايت بورد مذكورة', 'إنها متاحة على أي خطة مذكور']],

  ['ui-design/8/0/2', 'Prototype Triggers', 8, [
    ['التفاعل بيتكوّن من إيه',
     'أي prototype بيبدأ بتفاعل واحد، و كل تفاعل فيه trigger و action. ده التعريف اللي بيبني عليه باقي الصفحة.',
     [['All prototypes start with a single interaction. Each interaction has a trigger and an action.']]],
    ['الـ trigger بيحدد إيه',
     'الـ trigger هو نوع التفاعل اللي بيحصل على الـ hotspot و بيخلي الـ prototype يتقدّم؛ مش أي لمسة في الشاشة، لازم تكون على الـ hotspot.',
     [['The trigger determines what type of interaction with the hotspot will cause the prototype to advance.']]],
    ['أنواع من التفاعل',
     'من التفاعلات اللي بتشتغل كـ trigger: tap، drag، click، و غيرهم — يعني ماوس على الديسكتوب و لمس على الموبايل.',
     [['This could be a mouse or touch interaction like tap, drag, click, and more.']]],
    ['الـ hotspots فين',
     'بتقدر تحط trigger من نوع click أو tap على عناصر كتير في الشاشة، فالتفاعل مش مربوط بعنصر واحد.',
     [['You can add click or tap triggers to lots of different elements in a screen.']]],
  ],
  'خد شاشة فيها تلات عناصر و حط trigger مختلف لكل واحد، و اكتب إزاي كل trigger بيوصل لشاشة مختلفة.',
  ['تعريف الـ trigger مذكور', 'أنواع التفاعل المذكورة في الصفحة مذكورة']],

  ['ui-design/8/0/3', 'Smart Animate', 9, [
    ['بتعمل إيه',
     'الـ Smart animate بتلاقي الطبقات المتطابقة و تشوف الفرق و تحرّكها بين الـ frames في الـ prototype.',
     [['Smart animate looks for matching layers, recognizes differences, and animates layers between frames in a prototype.']]],
    ['ممكن تتدمج',
     'بتختارها من لستة الـ transitions، و ممكن تستخدمها مع transitions تانية عشان تعمل أنيميشن متصل.',
     [['You can select Smart animate from the list of transitions, when building a prototype.',
       'You can also apply Smart animate with other transitions to create seamless animations.']]],
    ['حالات بتتكرر',
     'الصفحة بتعدّ حالات بتتعمل بيها: loading sequences، parallax، إيماءات اللمس، sliders و toggles، و expanding content، و pull to refresh.',
     [['Use Smart animate to replicate:', 'Pull to refresh']]],
    ['شرطها',
     'كل ده مبني على إن فيه طبقات متطابقة بين الـ frames؛ لو مفيش تطابق مفيش حركة.',
     [['Smart animate looks for matching layers, recognizes differences']]],
  ],
  'اعمل شاشتين لنفس الكارت و حرّكه بينهم بـ Smart animate، و اكتب أنهي طبقة اتطابقت و أنهي طبقة ما اتطابقتش.',
  ['شرط تطابق الطبقات مذكور', 'أمثلة الاستخدام مذكورة']],
]

const PART = 'content-src/parts/ui-figma-reading.json'
const part = JSON.parse(fs.readFileSync(PART, 'utf8'))
const registry = Object.fromEntries(JSON.parse(fs.readFileSync('content/sources.json', 'utf8')).map(s => [s.slug, s]))
const today = '2026-12-09'
const keys = new Set(SPEC.map(x => x[0]))
part.lessons = part.lessons.filter(l => !keys.has(l.key))
part.questions = part.questions.filter(q => !keys.has(q.lessonKey))

const toRe = (s) => {
  let out = ''
  for (const ch of s) {
    if ('.,;:!?)'.includes(ch)) out += '\\s*' + ch
    else if (ch === "'") out += "['\u2019]"
    else if ('\\^$*+?()[]{}|/'.includes(ch)) out += '\\' + ch
    else out += ch
  }
  return new RegExp(out)
}

for (const [key, topic, mins, sections, exercise, passCheck] of SPEC) {
  const [slug, url] = PAGES[key]
  const page = await pageText(url)
  const find = (needle, from = 0) => {
    const exact = page.indexOf(needle, from)
    if (exact >= 0) return { at: exact, len: needle.length }
    const m = toRe(needle).exec(page.slice(from))
    return m ? { at: from + m.index, len: m[0].length } : null
  }
  const q = (a, b = a) => {
    const s = find(a)
    if (!s) { console.error('ANCHOR MISSING', key, JSON.stringify(a)); process.exit(1) }
    const e = find(b, s.at)
    if (!e) { console.error('END MISSING', key, JSON.stringify(b)); process.exit(1) }
    return page.slice(s.at, e.at + e.len)
  }
  const built = sections.map(([heading, body, pairs]) => ({ heading, body, quotes: pairs.map(([a, b, c]) => q(a, c ?? b)) }))
  part.lessons.push({
    key, trackSlug: 'ui-design', phaseOrder: Number(key.split('/')[1]), topic,
    sourceSlug: slug, lang: 'reading', status: 'published', checkedAt: today,
    estMinutes: mins, sections: built, exercise, passCheck,
  })
  if (!part.sources.some(s => s.slug === slug)) {
    const src = registry[slug]
    if (!src) { console.error('source not in registry', slug); process.exit(1) }
    part.sources.push({ ...src, checkedAt: today })
  }
  for (const sec of built) for (const x of sec.quotes) console.log(key, '|', JSON.stringify(x))
}

const Q = (key, i, prompt, options, correct, why) => part.questions.push({
  id: `${key}#q${i}`, lessonKey: key, phaseKey: key.split('/').slice(0, 2).join('/'),
  kind: 'concept', prompt, options, correctIndex: correct, why,
})
Q('ui-design/3/0/6', 1, 'أنواع الـ layout guides إيه؟',
  ['Uniform grid و column و row', 'Row و wrap بس', 'Grid و flex', 'Fixed و fluid'], 0,
  'الصفحة بتقول تلاتة: uniform grid و column و row.')
Q('ui-design/3/0/6', 2, 'الـ uniform grid بتفيد في إيه؟',
  ['الدقة زي تصميم الرموز و الأيقونات', 'تصدير الصور', 'التعليقات', 'الـ prototyping'], 0,
  'الصفحة بتقول إنها بتفيد في الدقة زي الأيقونات.')
Q('ui-design/3/0/6', 3, 'الفرق بين column و row؟',
  ['الأعمدة رأسية بارتفاع الـ frame و الصفوف أفقية بعرضه', 'الاتنين رأسيين', 'الاتنين أفقيين', 'مفيش فرق'], 0,
  'الصفحة بتفرّق بينهم بالاتجاه.')

Q('ui-design/4/0/10', 1, 'FigJam محتاجة خبرة في أدوات التصميم؟',
  ['لأ', 'أيوه', 'أيوه بس في الخطط المدفوعة', 'أيوه للأدوات المتقدمة بس'], 0,
  'الصفحة بتقول إنك مش محتاج معرفة مسبقة بأدوات التصميم.')
Q('ui-design/4/0/10', 2, 'FigJam بتتخيّل إيه؟',
  ['وايت بورد رقمي للفريق', 'محرر كود', 'أداة تصدير', 'مكتبة components'], 0,
  'الصفحة بتشبّهها بوايت بورد رقمي.')
Q('ui-design/4/0/10', 3, 'FigJam متاحة في أنهي خطط؟',
  ['أي team أو plan', 'Enterprise بس', 'Professional بس', 'Free بس'], 0,
  'الصفحة بتقول إنها متاحة على أي team أو plan.')

Q('ui-design/8/0/2', 1, 'الـ prototype بيبدأ بإيه؟',
  ['تفاعل واحد فيه trigger و action', 'component', 'style', 'library'], 0,
  'الصفحة بتقول إن كل prototype بيبدأ بتفاعل واحد.')
Q('ui-design/8/0/2', 2, 'الـ trigger بيشتغل على إيه؟',
  ['على الـ hotspot', 'على أي حتة في الشاشة', 'على الـ frame', 'على الـ style'], 0,
  'الصفحة بتقول إن التفاعل بيحصل على الـ hotspot.')
Q('ui-design/8/0/2', 3, 'أمثلة على الـ triggers؟',
  ['tap و drag و click', 'fill و stroke', 'main و instance', 'light و dark'], 0,
  'الصفحة بتذكر tap و drag و click.')

Q('ui-design/8/0/3', 1, 'Smart animate بتعتمد على إيه؟',
  ['تطابق الطبقات بين الـ frames', 'أسماء الشاشات', 'عدد الـ layers', 'لون الخلفية'], 0,
  'الصفحة بتقول إنها بتدوّر على الطبقات المتطابقة.')
Q('ui-design/8/0/3', 2, 'ممكن تتدمج مع transitions تانية؟',
  ['أيوه، لصنع أنيميشن متصل', 'لأ خالص', 'أيوه بس في FigJam', 'أيوه بس للـ loading'], 0,
  'الصفحة بتقول إنك تقدر تستخدمها مع transitions تانية.')
Q('ui-design/8/0/3', 3, 'أي حالة من اللي الصفحة بتذكرها؟',
  ['Pull to refresh', 'تصدير SVG', 'عمل library', 'تعليق على التصميم'], 0,
  'الصفحة بتعدّ الحالات دي ضمن الأمثلة.')

fs.writeFileSync(PART, JSON.stringify(part, null, 1))
console.log('part now:', part.lessons.length, 'lessons', part.questions.length, 'questions', part.sources.length, 'sources')
