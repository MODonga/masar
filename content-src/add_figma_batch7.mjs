// ui-design Figma reading lessons, batch 7 (4 lessons, the last of the Figma set): plugins,
// prototyping, export settings, version review in FigJam. Idempotent per key.
import fs from 'node:fs'

const PAGES = {
  'ui-design/4/0/11': ['fig-plugins', 'https://help.figma.com/hc/en-us/articles/360042786733-Create-a-classic-plugin-for-development'],
  'ui-design/8/0/0': ['fig-prototype', 'https://help.figma.com/hc/en-us/articles/360040314193-Guide-to-prototyping-in-Figma'],
  'ui-design/10/0/1': ['fig-export', 'https://help.figma.com/hc/en-us/articles/360040028114-Export-static-designs-from-Figma'],
  'ui-design/11/0/4': ['fig-figjam', 'https://help.figma.com/hc/en-us/articles/1500004362321-Guide-to-FigJam'],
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
  ['ui-design/4/0/11', 'Plugins', 9, [
    ['شرط التشغيل',
     'تطوير البلاجن مش من المتصفح: الصفحة بتقول إنه محتاج تطبيق Figma للديسكتوب على macOS أو Windows.',
     [['Requires the Figma desktop app for macOS or Windows']]],
    ['البلاجن بتتعمل إزاي',
     'لما تعمل بلاجن، Figma بتولّد مجلد فيه الفولدرات و الملفات الأساسية اللي هتبني عليها.',
     [["When you create a plugin, Figma generates a directory that includes the folders and critical files that you'll need to build your plugin."]]],
    ['من قائمة Plugins',
     'الطريق: تفتح تطبيق الديسكتوب، تفتح ملف، من قائمة Figma تختار Plugins، و تحت Development تختار New Plugin أو Import new plugin from manifest.',
     [['Select New Plugin... to create a plugin using a plugin template.']]],
    ['لو عندك كود جاهز',
     'لو الكود موجود على جهازك، مش بتبدأ من template: بتستورد من manifest.',
     [['Select Import new plugin from manifest... if you already have your source code on your computer.']]],
    ['templates',
     'الصفحة بتعدّ templates: Default لصفحة فاضية، Run once لبلاجن بيشتغل مرة واحدة من غير واجهة، و Custom UI لو عايز واجهة تفاعلية أو APIs المتصفح.',
     [['Default: A blank slate where you can build your plugin from the ground up.'],
      ['Custom UI: Use this template if you want to create a plugin with an interactive UI or that uses browser APIs.']]],
  ],
  'اعمل بلاجن من template الـ Run once، و اكتب إيه اللي بيميّزه عن Custom UI و إمتى تختار كل واحد.',
  ['شرط تطبيق الديسكتوب مذكور', 'الفرق بين الـ templates مذكور']],

  ['ui-design/8/0/0', 'Prototyping in Figma', 9, [
    ['الـ prototype بيعمل إيه',
     'خصائص الـ prototyping بتخليك تعمل flows تفاعلية تشوف بيها المستخدم بيتعامل إزاي مع التصميم.',
     [['prototyping features allow you to create interactive flows that explore how a user may interact with your designs.']]],
    ['بيتفيد في إيه',
     'الصفحة بتعدّ الفوايد: معاينة التفاعلات و الـ user flows، مشاركة الأفكار و التعديل عليها، و اختبار التفاعلات مع مستخدمين، و عرض التصميم على أصحاب القرار.',
     [['Preview interactions and user flows', 'Test interactions with users']]],
    ['الـ flow إيه',
     'الـ flow هو شبكة الـ frames و الوصلات في صفحة واحدة؛ الـ prototype يقدر يغطي رحلة المستخدم كلها أو جزء معين منها بـ flow لوحده.',
     [['A flow is the network of frames and connections in a single page.']]],
    ['نقطة البداية بتتعمل إمتى',
     'Figma بتعمل flow starting point أول ما تضيف أول وصلة بين frameين، و فيه طرق تانية تضيف بيها نقطة بداية.',
     [['Figma creates a flow starting point when you add your first connection between two frames.']]],
    ['مثال من الصفحة',
     'مثال الصفحة: متجر إلكتروني فيه flows لإنشاء حساب، و إضافة للسلة، و الدفع — كل واحد flow جوه نفس الـ prototype.',
     [["A prototype can map out a user's entire journey through your app or website, or it can focus on a specific segment of it via its own flow."]]],
  ],
  'اعمل flow من تلات شاشات في صفحة واحدة، و اكتب فين نقطة البداية و إزاي تفرّق بين flow و التاني في نفس الصفحة.',
  ['تعريف الـ flow مذكور', 'إزاي بتتعمل نقطة البداية مذكور']],

  ['ui-design/10/0/1', 'Export Settings', 8, [
    ['الإعدادات بتتظبط فين',
     'بعد ما تختار اللي عايز تصدّره، بتعمل إعدادات التصدير من قسم Export في الشريط اليمين.',
     [['After you', 'settings in the Export section.']]],
    ['الصلاحية بتغيّر التجربة',
     'لو دخولك view بس، مالك الملف لازم يسمح بالنسخ و المشاركة قبل ما تصدّر أصول.',
     [['If you have view access, the file owner must allow copying and sharing for you to export assets.']]],
    ['الـ slice بتديك تحكم أدق',
     'الـ slice بتتحكم في المسافة حوالين العنصر اللي بيتصدّر، بدل ما المسافة تتحسب من حدود الشكل و تتغيّر معاه.',
     [['Slices also let you control padding around the exported object.']]],
    ['إيه اللي بيتصدّر',
     'اللي بيتصدّر مش صور بس: طبقات و frames و components و groups، أو جزء بالـ slice، أو صفحة كاملة، أو الملف كله.',
     [['Layers, frames, components, groups, or sections.']]],
  ],
  'صدّر نفس الـ frame مرتين بإعدادين مختلفين، و اكتب إيه اللي اتغيّر في الملف الناتج و ليه.',
  ['مكان إعدادات التصدير مذكور', 'شرط الصلاحية مذكور']],

  ['ui-design/11/0/4', 'Version Review with FigJam', 8, [
    ['المراجعة على نسخة',
     'FigJam بتستخدمها في جلسات نقد و فيدباك على التصاميم، و في جمع الملاحظات و تنظيم البحث — يعني المراجعة بتتحصل في مساحة منفصلة عن ملف التصميم.',
     [['Run critiques or feedback sessions on designs',
       'Collect ideas, note feedback, and organize research']]],
    ['بيئة بيشارك فيها أي حد',
     'ملفات FigJam خفيفة و بيشارك فيها أي حد، فالناس اللي مش بتشتغل على أدوات تصميم تقدر تشارك في المراجعة.',
     [['FigJam files are lightweight, inclusive environments where anyone can take part.']]],
    ['اجتماعات و جلسات',
     'الصفحة بتذكر إنك تقدر تخطّط و تدير اجتماعات و جلسات تفاعلية على الوايت بورد نفسه.',
     [['Plan and run meetings, tutorials, or other interactive sessions']]],
    ['متاحة على أي خطة',
     'زي أي استخدام لـ FigJam، متاحة على أي team أو plan.',
     [['FigJam is available on any team or plan']]],
  ],
  'اعمل جلسة مراجعة على نسخة في FigJam: حط الشاشات، و اجمع الملاحظات، و اكتب إيه اللي هيرجع لملف التصميم بعد الجلسة.',
  ['استخدام FigJam للمراجعة مذكور', 'متاحيتها على أي خطة مذكورة']],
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
Q('ui-design/4/0/11', 1, 'تطوير البلاجن محتاج إيه؟',
  ['تطبيق Figma للديسكتوب على macOS أو Windows', 'المتصفح بس', 'تطبيق الموبايل', 'Dev Mode'], 0,
  'الصفحة بتقول إنه محتاج تطبيق الديسكتوب.')
Q('ui-design/4/0/11', 2, 'إمتى تختار Import new plugin from manifest؟',
  ['لما يكون عندك كود على جهازك', 'لما تبدأ من الصفر', 'لما تعمل template جديد', 'لما تنشر على Community'], 0,
  'الصفحة بتقول لو الكود موجود على جهازك.')
Q('ui-design/4/0/11', 3, 'template الـ Custom UI بتختاره إمتى؟',
  ['لو عايز واجهة تفاعلية أو APIs المتصفح', 'لو البلاجن بيشتغل مرة واحدة', 'لو عايز صفحة فاضية', 'لو بتصدّر PNG'], 0,
  'الصفحة بتقول إنه للواجهات التفاعلية و APIs المتصفح.')

Q('ui-design/8/0/0', 1, 'الـ flow إيه؟',
  ['شبكة frames و وصلات في صفحة واحدة', 'ملف منفصل', 'نوع من الـ components', 'إعداد تصدير'], 0,
  'الصفحة بتعرّفه كشبكة من الـ frames و الوصلات.')
Q('ui-design/8/0/0', 2, 'إمتى بتتعمل نقطة بداية الـ flow؟',
  ['لما تضيف أول وصلة بين frameين', 'لما تصدّر', 'لما تعمل library', 'لما تدخل Dev Mode'], 0,
  'الصفحة بتقول إن Figma بتعملها مع أول وصلة.')
Q('ui-design/8/0/0', 3, 'من فوايد الـ prototypes؟',
  ['معاينة التفاعلات و اختبارها مع مستخدمين', 'تصدير الأصول', 'إدارة الـ variables', 'عمل بلاجن'], 0,
  'الصفحة بتعدّ المعاينة و الاختبار مع المستخدمين.')

Q('ui-design/10/0/1', 1, 'إعدادات التصدير بتتظبط فين؟',
  ['قسم Export في الشريط اليمين', 'في قائمة الملف', 'في الإعدادات العامة', 'في Dev Mode'], 0,
  'الصفحة بتقول من قسم Export.')
Q('ui-design/10/0/1', 2, 'اللي بيتصدّر إيه؟',
  ['طبقات و frames و components و groups و غيرها', 'الصور بس', 'النص بس', 'الـ prototypes بس'], 0,
  'الصفحة بتعدّ الأنواع دي.')
Q('ui-design/10/0/1', 3, 'الـ slice بتضيف إيه؟',
  ['تحكم في المسافة حوالين العنصر المصدّر', 'صلاحية تعديل', 'كود مولّد', 'تعليق'], 0,
  'الصفحة بتقول إنها بتديك تحكم في الـ padding.')

Q('ui-design/11/0/4', 1, 'FigJam بتستخدم في المراجعة إزاي؟',
  ['جلسات نقد و فيدباك على التصاميم', 'تصدير الأصول', 'كتابة كود', 'إدارة الـ libraries'], 0,
  'الصفحة بتذكر جلسات النقد و الفيدباك.')
Q('ui-design/11/0/4', 2, 'ليه FigJam مناسبة للمراجعة مع ناس مش مصممين؟',
  ['لأنها بيئة خفيفة بيشارك فيها أي حد', 'لأنها بتشتغل أوفلاين', 'لأنها بتصدّر PDF', 'لأنها فيها كود'], 0,
  'الصفحة بتقول إنها بيئة خفيفة و شاملة.')
Q('ui-design/11/0/4', 3, 'FigJam متاحة في أنهي خطط؟',
  ['أي team أو plan', 'Enterprise بس', 'Professional بس', 'Free بس'], 0,
  'الصفحة بتقول إنها متاحة على أي team أو plan.')

fs.writeFileSync(PART, JSON.stringify(part, null, 1))
console.log('part now:', part.lessons.length, 'lessons', part.questions.length, 'questions', part.sources.length, 'sources')
