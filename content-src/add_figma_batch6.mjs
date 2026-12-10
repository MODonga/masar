// ui-design Figma reading lessons, batch 6 (4 lessons): constraints for responsive handoff, FigJam for
// early sketches, comments for handoff, exporting for presentation. Idempotent per key.
import fs from 'node:fs'

const PAGES = {
  'ui-design/3/0/7': ['fig-constraints', 'https://help.figma.com/hc/en-us/articles/360039957734-Apply-constraints-to-define-how-layers-resize'],
  'ui-design/8/0/1': ['fig-figjam', 'https://help.figma.com/hc/en-us/articles/1500004362321-Guide-to-FigJam'],
  'ui-design/10/0/3': ['fig-comments', 'https://help.figma.com/hc/en-us/articles/360039825314-Guide-to-comments-in-Figma'],
  'ui-design/12/0/3': ['fig-export', 'https://help.figma.com/hc/en-us/articles/360040028114-Export-static-designs-from-Figma'],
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
  ['ui-design/3/0/7', 'Constraints in Figma', 8, [
    ['الـ constraints للسكرينات المختلفة',
     'الـ constraints بتقول لـ Figma الطبقة تتصرف إزاي لما الـ frame يتغيّر حجمه، و ده اللي بيخلي التصميم يفضل صح على مقاسات أجهزة مختلفة.',
     [['Constraints tell Figma how layers should respond when you resize their frames.',
       'This helps you to control how designs look across different screen sizes and devices.']]],
    ['اتجاهين للـ constraint',
     'الـ constraint بيتحط على المحور الأفقي و الرأسي، فتقدر تحدد سلوك الطبقة في الاتجاهين.',
     [['You can apply constraints along both the x (horizontal) and y (vertical) axis.']]],
    ['الافتراضي',
     'لو ما حددتش، الطبقة بتاخد Top و Left، يعني ماسكة في الركن الأعلى الشمال.',
     [['We set a layer', 'constraints to Top and Left by default.']]],
    ['Left و Right',
     'Left بيخلي الطبقة تحافظ على مكانها بالنسبة للحد الشمال، و Right بالنسبة للحد اليمين؛ الفرق بينهم هو اللي يحدد هل الطبقة تتمدد ولا تفضل في مكانها.',
     [['Left maintains the layer', 'relative to the left side of the frame.']]],
  ],
  'اعمل frame بعرض 390 و جواه عنصرين، واحد constraint Left و واحد Right، و كبّر الـ frame لـ 768 و اكتب إيه اللي حصل لكل واحد.',
  ['معنى الـ constraints مذكور', 'الافتراضي Top و Left مذكور']],

  ['ui-design/8/0/1', 'FigJam for Early Sketches', 8, [
    ['قبل التصميم',
     'FigJam بتستخدمها قبل ما تفتح ملف تصميم: عصف ذهني و تنظيم أفكار على وايت بورد، و مش محتاج معرفة بأدوات التصميم عشان تبدأ.',
     [['FigJam is an online collaboration tool you and your team can use to brainstorm, develop, and organize ideas.',
       "You don't need to have any prior knowledge of design tools to get jamming."]]],
    ['جلسات المراجعة',
     'من الاستخدامات اللي بتذكرها الصفحة: جلسات نقد و فيدباك على التصاميم، و جمع الأفكار و تنظيم البحث.',
     [['Run critiques or feedback sessions on designs',
       'Collect ideas, note feedback, and organize research']]],
    ['ليه قبل الاسكتش',
     'لأن الملف بيئة خفيفة بيشارك فيها أي حد، فالتفكير الجماعي بيحصل قبل ما الالتزام بالتفاصيل يبدأ في ملف التصميم.',
     [['FigJam files are lightweight, inclusive environments where anyone can take part.']]],
    ['متاحة على أي خطة',
     'FigJam مش محتاجة خطة مدفوعة معينة، الصفحة بتقول إنها متاحة على أي team أو plan.',
     [['FigJam is available on any team or plan']]],
  ],
  'قبل ما تبدأ شاشة، اعمل FigJam فيه تلات أفكار و صوّت عليها مع زميل، و اكتب إيه اللي دخلت بيه ملف التصميم بعد كده.',
  ['FigJam كأداة قبل التصميم مذكورة', 'متاحيتها على أي خطة مذكورة']],

  ['ui-design/10/0/3', 'Comments for Handoff', 8, [
    ['الفيدباك في مكانه',
     'التعليقات بتخلي الفيدباك و التعديل يحصلوا جوه ملف التصميم نفسه، فمفيش نسخ متفرّقة و لا سكرين شوتس بتتبعت.',
     [['Comments takes collaboration to the next level. You can use comments to respond to feedback, tweak your designs, and iterate faster', 'all from the original design file.']]],
    ['التعليق مربوط بالعنصر',
     'التعليق بيظهر على الكانفس في نفس المكان اللي اتحط فيه، فالمطوّر بيفتح الملف و يشوف الملاحظة على العنصر بالظبط.',
     [['When you and your team add comments to a file, they', 'regions or locations they were added to.']]],
    ['مين بيكتب و من فين',
     'التعليقات بتتضاف من المتصفح أو تطبيق الديسكتوب أو الموبايل، على ملفات التصميم و FigJam و الـ prototypes.',
     [['You can add comments to design and FigJam files or prototypes from a browser or the Figma mobile and desktop apps.']]],
    ['المراجعة مش تعديل',
     'و انت في وضع التعليق مش هتقدر تعدّل عناصر، و ده بيخلي المراجعة مراجعة: ملاحظات بس، و التعديل في وقته.',
     [["When you're in comment mode, you won't be able to make any changes to objects in the canvas."]]],
  ],
  'خد ملف و اكتب تلات ملاحظات تسليم على عناصر مختلفة، و بعدين قول إزاي المطوّر هيوصل لكل ملاحظة من غير ما تسأله.',
  ['إن التعليق بيظهر في مكانه مذكور', 'إن وضع التعليق مش للتعديل مذكور']],

  ['ui-design/12/0/3', 'Exporting Designs for Presentation', 8, [
    ['ليه بتصدّر',
     'بتصدّر عشان تشارك التصميم مع ناس، أو تنقله لأداة تانية، أو تحفظ نسخة بره Figma — و ده اللي بيحصل قبل عرض أو تسليم.',
     [['Export content to share designs with others, move content between tools, or save copies of your work outside of Figma.']]],
    ['نسخ سريع بين الأدوات',
     'بعض العناصر تنفع تتنقل بين أدوات التصميم بالنسخ و اللصق، و الصفحة بتشرح الطريقة من قائمة Copy/Paste as.',
     [['Some objects can be copied and pasted between design tools.',
       'Right-click on an object, hover over Copy/Paste as, and select Copy as PNG or Copy as SVG.']]],
    ['حدود النسخ',
     'لو دخولك view بس، لازم مالك الملف يسمح بالنسخ و المشاركة عشان تقدر تصدّر حاجة للعرض.',
     [['If you have view access, the file owner must allow copying and sharing for you to export assets.']]],
    ['الجزء اللي بتصدّره',
     'بتقدر تصدّر جزء محدد من الكانفس بالـ Slice، و الـ slice بتديك تحكم في المسافة حوالين العنصر، فالصورة تطلع نظيفة للعرض.',
     [['Slices also let you control padding around the exported object.']]],
  ],
  'صدّر شاشة كاملة PNG للعرض، و صدّر نفس الشاشة كـ slice بمسافة 16، و اكتب الفرق بين الصورتين.',
  ['سبب التصدير مذكور', 'حدود الصلاحية للتصدير مذكورة']],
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
Q('ui-design/3/0/7', 1, 'الـ constraints بتتحط على كام محور؟',
  ['اتنين: أفقي و رأسي', 'محور واحد بس', 'تلاتة', 'مفيش محاور'], 0, 'الصفحة بتقول على المحورين x و y.')
Q('ui-design/3/0/7', 2, 'الافتراضي إيه؟',
  ['Top و Left', 'Bottom و Right', 'Center', 'Scale'], 0, 'الصفحة بتقول Top و Left افتراضيًا.')
Q('ui-design/3/0/7', 3, 'constraint Right بيحافظ على إيه؟',
  ['مكان الطبقة بالنسبة للحد اليمين', 'مكانها بالنسبة للحد الشمال', 'لونها', 'ترتيبها في الـ layers'], 0,
  'الصفحة بتقول إنه بيحافظ على الموضع بالنسبة للحد اليمين.')

Q('ui-design/8/0/1', 1, 'FigJam بتستخدمها قبل إيه؟',
  ['قبل التصميم، للعصف و تنظيم الأفكار', 'بعد التسليم بس', 'بدل الـ library', 'بدل الـ comments'], 0,
  'الصفحة بتوصفها كأداة عصف و تنظيم أفكار على وايت بورد.')
Q('ui-design/8/0/1', 2, 'محتاجة معرفة سابقة بأدوات التصميم؟',
  ['لأ', 'أيوه', 'أيوه في الخطط المدفوعة', 'أيوه للـ diagrams بس'], 0,
  'الصفحة بتقول إنك مش محتاج معرفة مسبقة.')
Q('ui-design/8/0/1', 3, 'من استخداماتها؟',
  ['جلسات نقد و فيدباك على التصاميم', 'تصدير SVG', 'إدارة الـ variables', 'عمل libraries'], 0,
  'الصفحة بتذكر جلسات النقد و الفيدباك.')

Q('ui-design/10/0/3', 1, 'التعليقات بتخلي الفيدباك يحصل فين؟',
  ['جوه ملف التصميم الأصلي', 'في الإيميل', 'في ملف PDF', 'في الـ FigJam بس'], 0,
  'الصفحة بتقول من ملف التصميم الأصلي.')
Q('ui-design/10/0/3', 2, 'التعليق بيظهر فين؟',
  ['في نفس المكان اللي اتحط فيه على الكانفس', 'في قائمة منفصلة', 'في الشات', 'في الـ prototype بس'], 0,
  'الصفحة بتقول في المناطق اللي اتضافوا فيها.')
Q('ui-design/10/0/3', 3, 'في وضع التعليق تقدر تعدّل؟',
  ['لأ', 'أيوه', 'أيوه للنص بس', 'أيوه في FigJam'], 0, 'الصفحة بتقول إنك مش هتقدر تغيّر عناصر.')

Q('ui-design/12/0/3', 1, 'ليه بتصدّر تصميم؟',
  ['عشان تشاركه أو تنقله أو تحفظ نسخة بره Figma', 'عشان تعمل library', 'عشان تنشر variables', 'عشان تدخل Dev Mode'],
  0, 'الصفحة بتذكر التلات أسباب.')
Q('ui-design/12/0/3', 2, 'إزاي تنقل عنصر لأداة تانية بسرعة؟',
  ['بالنسخ و اللصق من Copy/Paste as', 'بالتصدير PDF', 'بعمل library', 'بالتعليقات'], 0,
  'الصفحة بتذكر Copy/Paste as مع Copy as PNG أو Copy as SVG.')
Q('ui-design/12/0/3', 3, 'الـ slice بتفيد في إيه؟',
  ['تحديد جزء من الكانفس و التحكم في المسافة حواليه', 'عمل component', 'إضافة تعليق', 'تشغيل prototype'], 0,
  'الصفحة بتقول إنها بتديك تحكم في الـ padding حوالين العنصر اللي بيتصدّر.')

fs.writeFileSync(PART, JSON.stringify(part, null, 1))
console.log('part now:', part.lessons.length, 'lessons', part.questions.length, 'questions', part.sources.length, 'sources')
