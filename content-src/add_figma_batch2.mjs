// ui-design Figma reading lessons, batch 2 (4 lessons): styles, export, comments, components.
import fs from 'node:fs'

const PAGES = {
  'ui-design/4/0/7': ['fig-styles', 'https://help.figma.com/hc/en-us/articles/360038746534-Create-and-edit-styles'],
  'ui-design/4/0/8': ['fig-export', 'https://help.figma.com/hc/en-us/articles/360040028114-Export-static-designs-from-Figma'],
  'ui-design/4/0/9': ['fig-comments', 'https://help.figma.com/hc/en-us/articles/360039825314-Guide-to-comments-in-Figma'],
  'ui-design/5/0/6': ['fig-components', 'https://help.figma.com/hc/en-us/articles/360038662654-Guide-to-components-in-Figma'],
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
  ['ui-design/4/0/7', 'Styles', 8, [
    ['الـ style إيه',
     'الـ style مجموعة خصائص قابلة لإعادة الاستخدام، بتحطها على عناصر التصميم بدل ما تكرّر نفس القيم كل مرة.',
     [['Styles are reusable collections of properties that you can apply to elements in your designs.']]],
    ['بتعمل style لأنواع إيه',
     'الصفحة بتعدّ الأنواع: ألوان (fill و stroke و صورة و gradient و pattern)، و نص (خط و حجم و ارتفاع السطر)، و تأثيرات (ظل و blur)، و layout guides، و أنيميشن.',
     [['You can create styles for:', 'Animations: Position, scale, rotation, size, opacity, path']]],
    ['Local styles',
     'الـ local styles معرّفة جوه الملف نفسه، و بتوصلها من الشريط اليمين لما مفيش حاجة محددة، أو من الـ style picker لما تكون محدد عنصر.',
     [['Local styles are style definitions that exist in the current file.',
       'You can access local styles from the right sidebar when nothing is selected, or from the style picker when an object is selected.']]],
    ['تعمل style من عنصر موجود',
     'أسرع طريق إنك تختار عنصر و تعمل منه style: تختار العنصر، تدوس Apply styles أو variables جنب القسم، بعدين New style، و تسميه و تظبط خصائصه.',
     [['Select the object you', 'create a style from.']]],
    ['استثناء الأنيميشن',
     'في حالة واحدة بس الـ style بيتعمل من العنصر: أنيميشن، و ده جوه Figma Motion.',
     [['Animation styles can only be created from objects while in Figma Motion.']]],
  ],
  'اعمل style لون واحد و استخدمه على تلات عناصر، و بعدين غيّر اللون من الـ style نفسه و اكتب إيه اللي حصل للعناصر التلاتة.',
  ['معنى الـ style مذكور', 'أنواع الـ styles مذكورة']],

  ['ui-design/4/0/8', 'Export Designs', 8, [
    ['الـ export ليه',
     'بتصدّر عشان تشارك التصميم، أو تنقله بين أدوات، أو تحفظ نسخة منه بره Figma.',
     [['Export content to share designs with others, move content between tools, or save copies of your work outside of Figma.']]],
    ['الصلاحية بتحدد',
     'لو دخولك view بس، لازم مالك الملف يسمح بالنسخ و المشاركة عشان تقدر تصدّر.',
     [['If you have view access, the file owner must allow copying and sharing for you to export assets.']]],
    ['بتصدّر إيه',
     'الصفحة بتعدّ اللي ينفع يطلع: طبقات و frames و components و groups، أو جزء من الكانفس بأداة Slice، أو صفحة كاملة، أو الملف كله بصيغة .fig.',
     [['Layers, frames, components, groups, or sections.', 'The entire file as a', 'file.']]],
    ['أداة Slice',
     'لو عندك صلاحية تعديل، الـ Slice tool بتختار بيها جزء من الكانفس و تصدّره، و تفيد في سكرين شوتس بجودة عالية أو مشاركة جزء من الشغل.',
     [['If you have can edit access', 'portion of your canvas.']]],
    ['الـ padding في الـ slice',
     'الـ slice بتديك تحكم في المسافة حوالين العنصر اللي بيتصدّر، بدل ما المسافة تتحسب من حدود الشكل و تتغيّر مع تغيّر حجمه.',
     [['Slices also let you control padding around the exported object.']]],
  ],
  'صدّر frame مرة PNG و مرة SVG، و اكتب الفرق اللي شوفته في الملفين و إمتى تستخدم كل واحد.',
  ['صلاحية التصدير مذكورة', 'أداة Slice و استخدامها مذكورين']],

  ['ui-design/4/0/9', 'Comments', 8, [
    ['التعليقات للشغل مع الفريق',
     'التعليقات بتخليك ترد على الفيدباك و تعدّل التصميم و تلف أسرع، كله من نفس ملف التصميم.',
     [['Comments takes collaboration to the next level. You can use comments to respond to feedback, tweak your designs, and iterate faster', 'all from the original design file.']]],
    ['بتعلّق فين',
     'بتضيف تعليقات على ملفات التصميم و FigJam و الـ prototypes، من المتصفح أو تطبيق الموبايل أو الديسكتوب.',
     [['You can add comments to design and FigJam files or prototypes from a browser or the Figma mobile and desktop apps.']]],
    ['وضع التعليق',
     'بتدخل وضع التعليق من التولبار أو بالاختصار C، و المؤشر بيتغيّر و انت بتحط التعليق على المكان اللي عايزه.',
     [['Click in the toolbar, or press C to enter comment mode.']]],
    ['التعليقات بتظهر فين',
     'التعليقات بتظهر على الكانفس في نفس المكان اللي اتحطت فيه، و تقدر ترد عليها من هناك، أو تديرها من الشريط اليمين، و تقدر تخفيها من العرض في أي وقت.',
     [['When you and your team add comments to a file, they', 'regions or locations they were added to.']]],
    ['و انت في وضع التعليق مش بتعدّل',
     'و انت في وضع التعليق مش هتقدر تغيّر أي عنصر في الكانفس؛ لازم تخرج منه أو تختار أداة تانية عشان تكمّل تعديل.',
     [["When you're in comment mode, you won't be able to make any changes to objects in the canvas."]]],
  ],
  'علّق على عنصر في ملف، و بعدين حاول تعدّل نفس العنصر و انت لسه في وضع التعليق، و اكتب إيه اللي حصل.',
  ['اختصار وضع التعليق مذكور', 'إن التعديل ممنوع في وضع التعليق مذكور']],

  ['ui-design/5/0/6', 'Components in Figma', 9, [
    ['الـ component إيه',
     'الـ components عناصر بتعيد استخدامها في تصاميمك، و بتساعدك تحافظ على تصميم متسق بين المشاريع.',
     [['Components are elements you can reuse across your designs. They help to create and manage consistent designs across projects.']]],
    ['من أي طبقة تعمل component',
     'بتعمل component من أي طبقة أو عنصر صمّمته، مش من نوع معين بس.',
     [['You can create components from any layers or objects you', 'designed.']]],
    ['main component و instance',
     'فيه ناحية main بتحدد خصائص الـ component، و ناحية instance هي نسخة تعيد استخدامها، و بتفضل مربوطة بالـ main و بتاخد أي تحديث بيتعمل عليه.',
     [['A main component defines the properties of the component.',
       'An instance is a copy of the component you can reuse in your designs. Instances are linked to the main component and receive any updates made to the component.']]],
    ['جوه الملف ولا بين الملفات',
     'تقدر تعمل components تستخدمها في ملف واحد، أو تستخدم team library تشارك بيها الـ components و الـ styles بين ملفات و مجلدات.',
     [['You can create components to use within a single file. Or, you can use a team library to share components and styles across files and folders.']]],
    ['الصلاحية',
     'عشان تعمل أو تعدّل component لازم يكون عندك صلاحية تعديل على الملف.',
     [['To create or edit components, you need edit access to the file.']]],
  ],
  'اعمل component لزرار، و استخدم منه تلات instances، و بعدين غيّر لون الـ main و اكتب إيه اللي حصل للتلاتة.',
  ['الفرق بين main component و instance مذكور', 'شرط صلاحية التعديل مذكور']],
]

const PART = 'content-src/parts/ui-figma-reading.json'
const part = JSON.parse(fs.readFileSync(PART, 'utf8'))
const registry = Object.fromEntries(JSON.parse(fs.readFileSync('content/sources.json', 'utf8')).map(s => [s.slug, s]))
const today = '2026-12-09'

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
Q('ui-design/4/0/7', 1, 'الـ style في Figma إيه؟',
  ['مجموعة خصائص قابلة لإعادة الاستخدام تتطبق على عناصر', 'نوع من الـ prototype', 'ملف منفصل', 'صلاحية على الملف'], 0,
  'الصفحة بتعرّفه كمجموعة خصائص بتتطبق على العناصر.')
Q('ui-design/4/0/7', 2, 'فين تلاقي الـ local styles؟',
  ['في الشريط اليمين أو من الـ style picker', 'في قائمة الملف', 'في الـ Layers panel بس', 'في الإعدادات'], 0,
  'الصفحة بتقول الشريط اليمين لما مفيش تحديد، أو الـ style picker لما فيه عنصر محدد.')
Q('ui-design/4/0/7', 3, 'أنهي نوع style بيتعمل من العنصر بس جوه Figma Motion؟',
  ['الأنيميشن', 'الألوان', 'النص', 'الـ layout guides'], 0, 'الصفحة بتقول إن animation styles بتتعمل من العناصر في Figma Motion بس.')

Q('ui-design/4/0/8', 1, 'إمتى تحتاج إذن مالك الملف عشان تصدّر؟',
  ['لما يكون دخولك view', 'لما تكون مالك الملف', 'لما تكون في Dev Mode', 'لما تصدّر SVG'], 0,
  'الصفحة بتقول إن مالك الملف لازم يسمح بالنسخ و المشاركة لو دخولك view.')
Q('ui-design/4/0/8', 2, 'أداة Slice بتعمل إيه؟',
  ['بتختار جزء من الكانفس و تصدّره', 'بتعمل component', 'بتضيف تعليق', 'بتعمل style'], 0,
  'الصفحة بتقول إنها بتختار و تصدّر جزء من الكانفس.')
Q('ui-design/4/0/8', 3, 'الملف كله بيتصدّر بصيغة إيه؟',
  ['.fig', '.svg', '.png', '.pdf'], 0, 'الصفحة بتذكر تصدير الملف كله كـ .fig.')

Q('ui-design/4/0/9', 1, 'اختصار وضع التعليق؟',
  ['C', 'F', 'A', 'P'], 0, 'الصفحة بتقول اضغط C لدخول وضع التعليق.')
Q('ui-design/4/0/9', 2, 'و انت في وضع التعليق تقدر تعدّل العناصر؟',
  ['لأ، لازم تخرج من الوضع أو تختار أداة تانية', 'أيوه عادي', 'أيوه بس في FigJam', 'أيوه لو عندك صلاحية تعديل'], 0,
  'الصفحة بتقول إنك مش هتقدر تعمل تغييرات على العناصر في وضع التعليق.')
Q('ui-design/4/0/9', 3, 'التعليقات بتتضاف على إيه؟',
  ['ملفات التصميم و FigJam و الـ prototypes', 'ملفات الكود بس', 'الـ components بس', 'الـ styles بس'], 0,
  'الصفحة بتذكر الملفات و FigJam و الـ prototypes.')

Q('ui-design/5/0/6', 1, 'الفرق بين main component و instance؟',
  ['الـ main بيحدد الخصائص و الـ instance نسخة مربوطة بيه', 'الاتنين نسخ مستقلة', 'الـ instance هو الأصل', 'مفيش فرق'],
  0, 'الصفحة بتقول إن الـ main بيحدد الخصائص و الـ instance بياخد التحديثات.')
Q('ui-design/5/0/6', 2, 'تعمل component من إيه؟',
  ['من أي طبقة أو عنصر صمّمته', 'من الـ frames بس', 'من النص بس', 'من الصور بس'], 0,
  'الصفحة بتقول من أي طبقات أو عناصر.')
Q('ui-design/5/0/6', 3, 'عشان تشارك components بين ملفات تعمل إيه؟',
  ['تستخدم team library', 'تصدّر PNG', 'تعمل نسخة من الملف', 'تفتح Dev Mode'], 0,
  'الصفحة بتذكر team library للمشاركة بين الملفات و المجلدات.')

fs.writeFileSync(PART, JSON.stringify(part, null, 1))
console.log('part now:', part.lessons.length, 'lessons', part.questions.length, 'questions', part.sources.length, 'sources')
