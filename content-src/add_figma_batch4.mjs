// ui-design Figma reading lessons, batch 4 (4 lessons): Dev Mode, shared libraries for handoff,
// variables for handoff, comments for review. Idempotent per key.
import fs from 'node:fs'

const PAGES = {
  'ui-design/10/0/0': ['fig-devmode', 'https://help.figma.com/hc/en-us/articles/15023124644247-Guide-to-Dev-Mode-in-Figma'],
  'ui-design/10/0/2': ['fig-libraries', 'https://help.figma.com/hc/en-us/articles/360041051154-Guide-to-libraries-in-Figma'],
  'ui-design/10/0/5': ['fig-variables', 'https://help.figma.com/hc/en-us/articles/15339657135383-Guide-to-variables-in-Figma'],
  'ui-design/11/0/3': ['fig-comments', 'https://help.figma.com/hc/en-us/articles/360039825314-Guide-to-comments-in-Figma'],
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
  ['ui-design/10/0/0', 'Dev Mode', 9, [
    ['Dev Mode إيه',
     'Dev Mode مساحة شغل للمطوّرين جوه Figma: تفتيش التصميم، خصائص و كود مولّد، تنزيل الأصول، مقارنة التغييرات، و إدارة التسليم.',
     [["Figma's Dev Mode is a developer-focused workspace for inspecting designs, viewing properties and generated code, downloading assets, comparing changes, and managing design handoff."]]],
    ['الدخول و الخروج',
     'بتدخل Dev Mode من ملف Figma Design بتوجل في التولبار أو بالاختصار Shift D، و بنفس الاختصار بترجع لوضع التصميم.',
     [['Click the Dev Mode toggle in the toolbar', 'Shift D.']]],
    ['بيستخدمه المطوّر في إيه',
     'الصفحة بتعدّ استخدامات: تفتيش متقدم و لغات codegen أكتر، و مقارنة نسخ الـ frame عشان يبني على آخر spec، و مراجعة التصميمات الجاهزة بحالات و تعليقات.',
     [['Access advanced inspection capabilities and more codegen languages',
       'Make sure they', 'easily comparing frame versions']]],
    ['الـ variants من غير تعديل',
     'من غير ما يبقى له صلاحية تعديل، المطوّر يقدر يستعرض كل الـ variants في الـ component set.',
     [['Explore all variants in a component set without editing the file']]],
    ['مين عنده Dev Mode',
     'زي الـ libraries، Dev Mode مش في كل الخطط؛ الصفحة بتحدد الخطط اللي فيه.',
     [['Professional, Education, Organization, Government, and Enterprise plans']]],
  ],
  'افتح ملف تصميم و ادخل Dev Mode، و اكتب تلات حاجات شوفتها فيه مش موجودة في وضع التصميم.',
  ['الخطط اللي فيها Dev Mode مذكورة', 'الاختصار و طريقة الدخول مذكورين']],

  ['ui-design/10/0/2', 'Shared Libraries', 8, [
    ['الـ library بتتشارك إزاي',
     'الـ library أصولها عايشة في ملف واحد بس بتتستخدم في ملفات و مجلدات تانية، و ده اللي يخليها مشتركة.',
     [['These design assets live in a single file, but can be reused across different files or folders.']]],
    ['التحديث بيروح للملفات التانية',
     'لما الأصول تتغيّر، اللي شغالين في الملفات التانية بياخدوا إشعار إن فيه تحديث، و يراجعوا و يقبلوا لما يبقوا جاهزين.',
     [['When someone changes assets in a library, people can quickly review the changes and automatically update their designs.',
       'People can review the component, and accept the update when they', 'ready.']]],
    ['الـ library بتضم إيه',
     'الأصول اللي بتتشارك مش components بس: كمان styles و variables.',
     [['In Figma, a library is a collection of design assets, like components, styles, and variables.']]],
    ['خطط الـ libraries',
     'المشاركة عن طريق libraries مرتبطة بخطط معينة، و الصفحة بتسميها.',
     [['Professional, Education, Organization, Government, and Enterprise plans']]],
  ],
  'انشر library فيها component و style، و استخدمهم في ملف تاني، و اكتب إزاي تعرف إن فيه تحديث متاح.',
  ['فكرة الملف الواحد و الاستخدام في ملفات تانية مذكورة', 'طريقة استلام التحديث مذكورة']],

  ['ui-design/10/0/5', 'Variables for Handoff', 8, [
    ['الـ variables في التسليم',
     'الـ variables بتخزّن قيم قابلة لإعادة الاستخدام بتتطبق على خصائص التصميم و على خطوات الـ prototyping، و ده اللي بيخلي التسليم دقيق: القيم اسمها و مكانها مش أرقام مكتوبة باليد.',
     [['Variables in Figma Design store reusable values that can be applied to all kinds of design properties and prototyping actions.']]],
    ['design tokens و الـ modes',
     'مع الـ variables و الـ modes بتعمل design tokens و تبدّل التصميم بين سياقات زي light و dark، و المطوّر بياخد نفس الأسماء.',
     [['Use variables and modes to implement design tokens for your design system, switch designs between different contexts']]],
    ['فين تنشرها',
     'نشر الـ variables على team libraries متاح في خطط معينة، و الصفحة بتحددها.',
     [['Publishing variables to team libraries is available on Professional, Education, Organization, Government, and Enterprise plans.']]],
    ['تلات استخدامات',
     'الصفحة بتقسّم استخدامات الـ variables: التصميم و الـ design systems، الـ prototyping المتقدم، و Figma APIs.',
     [['There are three main ways to use variables in Figma:']]],
  ],
  'اعمل variable لمسافة، استخدمها في frame، و بعدين غيّر قيمتها و اكتب إيه اللي حصل لكل العناصر اللي عليها.',
  ['معنى الـ variables مذكور', 'شرط نشرها على team libraries مذكور']],

  ['ui-design/11/0/3', 'Comments in Figma for Review', 8, [
    ['المراجعة بتحصل في الملف',
     'التعليقات بتخلي الفيدباك و التعديل و التكرار يحصلوا في نفس ملف التصميم، مش في إيميلات أو سكرين شوتس.',
     [['Comments takes collaboration to the next level. You can use comments to respond to feedback, tweak your designs, and iterate faster', 'all from the original design file.']]],
    ['بتعلّق على إيه',
     'التعليقات بتتضاف على ملفات التصميم و FigJam و الـ prototypes، من المتصفح أو التطبيق.',
     [['You can add comments to design and FigJam files or prototypes from a browser or the Figma mobile and desktop apps.']]],
    ['التعليق مربوط بمكانه',
     'التعليق بيظهر على الكانفس في نفس المنطقة اللي اتحط فيها، فالمعلّق و صاحب الشغل بيتكلموا عن نفس الجزء بالظبط.',
     [['When you and your team add comments to a file, they', 'regions or locations they were added to.']]],
    ['و انت بتعلّق مش بتعدّل',
     'في وضع التعليق مش هتقدر تغيّر عناصر؛ لازم تخرج منه عشان تكمّل شغل، و ده اللي بيمنع تعديل بالغلط و انت بتراجع.',
     [["When you're in comment mode, you won't be able to make any changes to objects in the canvas."]]],
  ],
  'خد ملف و علّق على تلات عناصر، و بعدين اكتب إزاي المعلّق يعرف أنهي جزء بالظبط تقصده.',
  ['إن التعليقات على الكانفس مذكورة', 'منع التعديل في وضع التعليق مذكور']],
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
Q('ui-design/10/0/0', 1, 'Dev Mode مساحة شغل لمين؟',
  ['للمطوّرين: تفتيش و كود مولّد و تسليم', 'للمصممين بس', 'للمديرين', 'للعملاء'], 0,
  'الصفحة بتوصفه كمساحة شغل للمطوّرين.')
Q('ui-design/10/0/0', 2, 'اختصار الدخول لـ Dev Mode؟',
  ['Shift D', 'Shift A', 'Ctrl K', 'Alt G'], 0, 'الصفحة بتقول Shift D.')
Q('ui-design/10/0/0', 3, 'المطوّر يقدر يستعرض الـ variants من غير صلاحية تعديل؟',
  ['أيوه', 'لأ', 'أيوه في FigJam بس', 'أيوه لو عنده library'], 0,
  'الصفحة بتذكر استعراض الـ variants من غير تعديل الملف.')

Q('ui-design/10/0/2', 1, 'الـ library بتعيش فين؟',
  ['في ملف واحد بس بتتستخدم في ملفات تانية', 'في كل ملف نسخة', 'في الـ FigJam بس', 'بره Figma'], 0,
  'الصفحة بتقول إنها في ملف واحد و تتستخدم في ملفات و مجلدات.')
Q('ui-design/10/0/2', 2, 'لما الـ library تتغيّر، الملفات التانية تعمل إيه؟',
  ['تاخد إشعار و تراجع و تقبل التحديث', 'تتحدّث غصب عنها', 'توقف عن الشغل', 'تتحوّل لملف جديد'], 0,
  'الصفحة بتقول إنهم بياخدوا إشعار و يقبلوا التحديث لما يبقوا جاهزين.')
Q('ui-design/10/0/2', 3, 'الـ library بتضم إيه؟',
  ['components و styles و variables', 'components بس', 'styles بس', 'ملفات الـ PDF'], 0,
  'الصفحة بتعدّ التلاتة.')

Q('ui-design/10/0/5', 1, 'الـ variables بتفيد التسليم إزاي؟',
  ['قيم قابلة لإعادة الاستخدام بدل أرقام مكتوبة باليد', 'بتزوّد حجم الملف', 'بتشيل الحاجة للـ components', 'بتمنع التعليقات'],
  0, 'الصفحة بتقول إنها بتخزّن قيم قابلة لإعادة الاستخدام للخصائص و الـ prototyping.')
Q('ui-design/10/0/5', 2, 'الـ modes بتعمل إيه؟',
  ['تبديل التصميم بين سياقات زي light و dark', 'تصدير الأصول', 'عمل components', 'إضافة تعليقات'], 0,
  'الصفحة بتذكر تبديل السياقات بالـ modes.')
Q('ui-design/10/0/5', 3, 'نشر الـ variables على team libraries متاح في أنهي خطط؟',
  ['Professional و Education و Organization و Government و Enterprise', 'كل الخطط', 'Free بس', 'Enterprise بس'], 0,
  'الصفحة بتحدد الخطط دي.')

Q('ui-design/11/0/3', 1, 'المراجعة بالتعليقات بتحصل فين؟',
  ['في نفس ملف التصميم', 'في الإيميل', 'في ملف PDF', 'في FigJam بس'], 0,
  'الصفحة بتقول إن كل حاجة بتحصل من ملف التصميم الأصلي.')
Q('ui-design/11/0/3', 2, 'التعليق بيظهر فين؟',
  ['على الكانفس في نفس المكان اللي اتحط فيه', 'في قائمة منفصلة', 'في الـ Layers panel', 'في ملف تاني'], 0,
  'الصفحة بتقول إنهم بيظهروا في المناطق اللي اتضافوا فيها.')
Q('ui-design/11/0/3', 3, 'و انت في وضع التعليق تقدر تعدّل العناصر؟',
  ['لأ، لازم تخرج من الوضع', 'أيوه', 'أيوه بس للنص', 'أيوه لو عندك Dev Mode'], 0,
  'الصفحة بتقول إنك مش هتقدر تعمل تغييرات في وضع التعليق.')

fs.writeFileSync(PART, JSON.stringify(part, null, 1))
console.log('part now:', part.lessons.length, 'lessons', part.questions.length, 'questions', part.sources.length, 'sources')
