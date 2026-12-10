// ui-design Figma reading lessons, batch 3 (5 lessons): variants, libraries, variables, prototype
// triggers, smart animate. Idempotent: re-running replaces those keys instead of duplicating them.
import fs from 'node:fs'

const PAGES = {
  'ui-design/5/0/7': ['fig-variants', 'https://help.figma.com/hc/en-us/articles/360056440594-Create-and-use-variants'],
  'ui-design/5/0/8': ['fig-libraries', 'https://help.figma.com/hc/en-us/articles/360041051154-Guide-to-libraries-in-Figma'],
  'ui-design/5/0/9': ['fig-variables', 'https://help.figma.com/hc/en-us/articles/15339657135383-Guide-to-variables-in-Figma'],
  'ui-design/6/0/6': ['fig-interactions', 'https://help.figma.com/hc/en-us/articles/360040035834-Prototype-triggers'],
  'ui-design/6/0/7': ['fig-smart-animate', 'https://help.figma.com/hc/en-us/articles/360039818874-Smart-animate-layers-between-frames'],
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
  ['ui-design/5/0/7', 'Variants in Figma', 9, [
    ['المشكلة اللي بيحلها',
     'و انت بتبني design system بتلاقي components متشابهة و الفرق بينهم بسيط: حالات و مقاسات و light و dark. الصفحة بتبدأ من الحالة دي.',
     [["As you create components and build out your design system, you'll find the need for components that are similar to each other, with only slight differences."]]],
    ['الـ variant إيه',
     'الـ variants بتجمّع الـ components المتشابهة في container واحد، فمكتبتك تبقى أبسط و أسهل في البحث.',
     [['Variants allow you to group and organize similar components into a single container.']]],
    ['properties و values',
     'لكل variant properties و values: الـ property هو الوجه المتغيّر (زي size أو state أو color)، و الـ value هو الخيار (default، hover، pressed، disabled).',
     [['Variant properties and their values allow you to define the attributes of your variants.']]],
    ['نفس الـ properties لكل الـ variants',
     'كل الـ variants في نفس الـ set لازم تستخدم نفس الـ properties و الـ values، لكن كل variant لازم يكون تركيبة مختلفة. مش لازم تعمل component لكل تركيبة ممكنة.',
     [['All variants within the component set should use the same properties and values, but each variant needs to be a unique combination of them.',
       'You don', 'combination of properties and values.']]],
    ['التسمية بالسلاش',
     'Figma بتنظّم الـ components بالاسم بالسلاش: كل / في الاسم بتعمل مستوى جديد في الهرم، و بنفس الطريقة تحوّل components قديمة لـ variants.',
     [['Figma uses the slash naming system to organize components in the assets tab and instance menu.',
       'Each `/` in a component', 'another level of hierarchy.']]],
    ['تحذير الأيقونات',
     'الصفحة بتحذّر إن الـ variants مش المكان المناسب لتجميع أيقونات مختلفة؛ لو نفس الأيقونة بمقاسات مختلفة، ساعتها ينفع.',
     [["We don't recommend using variants to group different icons."]]],
  ],
  'اعمل component لزرار فيه properties للحالة و المقاس، و اعمل منه أربع variants، و اكتب إزاي الاسم بالسلاش ظهر في قائمة الـ instances.',
  ['معنى variant properties و values مذكور', 'قاعدة التسمية بالسلاش مذكورة']],

  ['ui-design/5/0/8', 'Libraries in Figma', 8, [
    ['الـ library إيه',
     'الـ library مجموعة أصول تصميم: components و styles و variables، عايشة في ملف واحد بس بتتستخدم في ملفات و مجلدات تانية.',
     [['In Figma, a library is a collection of design assets, like components, styles, and variables.',
       'These design assets live in a single file, but can be reused across different files or folders.']]],
    ['بتستخدمها في إيه',
     'أكتر استخدام ليها مشاركة عناصر مشتركة زي الأزرار و الأيقونات و الألوان، عشان الكل يبقى متسق و يبني على الموجود.',
     [['People often use libraries for sharing common design elements, like buttons, icons, pieces of UI, colors, or values for certain properties.']]],
    ['التحديث بيوصل إزاي',
     'لما حد يغيّر حاجة في الـ library، الناس بتشوف التغيير و تقدر تحدّث تصميماتها، و التحديث بيتطبق على الـ instances اللي مستخدمة.',
     [['When someone changes assets in a library, people can quickly review the changes and automatically update their designs.'],
      ['People can review the component, and accept the update when they', 'ready.']]],
    ['مين يقدر يستخدمها',
     'الـ libraries مش في كل الخطط: الصفحة بتحدد الخطط اللي فيها الخدمة.',
     [['Professional, Education, Organization, Government, and Enterprise plans']]],
  ],
  'اعمل ملف فيه component واحد، انشره library، و استخدمه في ملف تاني، و بعدين عدّل الأصل و اكتب إزاي ظهر التحديث في الملف التاني.',
  ['معنى الـ library مذكور', 'الخطط اللي فيها libraries مذكورة']],

  ['ui-design/5/0/9', 'Variables in Figma', 9, [
    ['الـ variables إيه',
     'الـ variables بتخزّن قيم قابلة لإعادة الاستخدام و بتتطبق على خصائص التصميم و على خطوات الـ prototyping، و بتوفر وقت في بناء الأنظمة و الـ flows المعقّدة.',
     [['Variables in Figma Design store reusable values that can be applied to all kinds of design properties and prototyping actions.']]],
    ['أمثلة من الصفحة',
     'الصفحة بتضرب أمثلة: design tokens، و تبديل مقاس الـ frame فالمسافات تتحدّث لوحدها، و معاينة نص بلغات مختلفة، و سلة بتجمع الإجمالي.',
     [['Create design tokens for better efficiency when managing design systems',
       'Switch a frame between different device sizes and have spacing immediately update']]],
    ['تلات استخدامات',
     'الصفحة بتقسّم الاستخدام لتلاتة: التصميم و الـ design systems، و الـ prototyping المتقدم، و Figma APIs.',
     [['There are three main ways to use variables in Figma:']]],
    ['modes و الثيمات',
     'مع الـ variables و الـ modes تعمل design tokens و تبدّل التصميم بين سياقات مختلفة زي light و dark، و الـ modes هي اللي بتحمل الفرق.',
     [['Use variables and modes to implement design tokens for your design system, switch designs between different contexts']]],
    ['نشر الـ variables',
     'نشر الـ variables على team libraries متاح في خطط معينة بس، زي الـ libraries نفسها.',
     [['Publishing variables to team libraries is available on Professional, Education, Organization, Government, and Enterprise plans.']]],
  ],
  'اعمل variable للون، و mode تاني بتبدّل نفس اللون، و اكتب إيه اللي حصل للعناصر لما غيّرت الـ mode.',
  ['معنى الـ variables مذكور', 'الفرق بين الـ variables و الـ modes مذكور']],

  ['ui-design/6/0/6', 'Prototype Triggers in Figma', 8, [
    ['كل prototype بيبدأ بتفاعل واحد',
     'أي prototype بيبدأ بتفاعل واحد، و كل تفاعل فيه trigger و action. الصفحة بتحط القاعدة دي في أول سطر.',
     [['All prototypes start with a single interaction. Each interaction has a trigger and an action.']]],
    ['الـ trigger إيه',
     'الـ trigger بيحدد نوع التفاعل على الـ hotspot اللي هيخلي الـ prototype يتقدّم: دوس، سحب، كليك، و غيرهم.',
     [['The trigger determines what type of interaction with the hotspot will cause the prototype to advance.',
       'This could be a mouse or touch interaction like tap, drag, click, and more.']]],
    ['On click و On tap',
     'أشهر trigger هو الضغط: على الديسكتوب كليك، على الموبايل tap، و بيتحط على عناصر كتير في الشاشة.',
     [['Triggers the action when the user Clicks (desktop) or Taps (mobile) on a hotspot in your prototype.']]],
    ['الـ hotspot مش الشاشة كلها',
     'الـ trigger مربوط بالـ hotspot اللي انت محدده، فالتفاعل بيحصل في المكان ده تحديدًا مش في أي حتة في الشاشة.',
     [['You can add click or tap triggers to lots of different elements in a screen.']]],
  ],
  'اعمل شاشتين، و اربط بينهم trigger من نوع On tap على زرار واحد، و اكتب إيه اللي بيحصل لما تدوس بره الزرار.',
  ['تعريف الـ trigger مذكور', 'الفرق بين On click و On tap مذكور']],

  ['ui-design/6/0/7', 'Smart Animate in Figma', 9, [
    ['Smart animate بتعمل إيه',
     'الـ Smart animate بتدوّر على الطبقات المتطابقة، و تشوف الفرق بينها، و تحرّكها بين الـ frames في الـ prototype.',
     [['Smart animate looks for matching layers, recognizes differences, and animates layers between frames in a prototype.']]],
    ['فين تلاقيها',
     'بتختارها من لستة الـ transitions و انت بتبني الـ prototype، و ممكن تدمجها مع transitions تانية.',
     [['You can select Smart animate from the list of transitions, when building a prototype.']]],
    ['بتعمل إيه في الشغل',
     'بها بتعمل أنيميشن متقدم بسرعة، و الصفحة بتعدّ حالات بتتكرر: loading، parallax، إيماءات اللمس، و sliders و toggles.',
     [['Smart animate allows you to quickly create advanced animations.',
       'Touch gestures, for example Drag, Swipe, Long-Press']]],
    ['شرطها: طبقات متطابقة',
     'الشرط اللي بتشتغل عليه هو تطابق الطبقات بين الـ frames؛ لو الطبقة مختلفة أو اسمها اتغيّر، مش هتلاقيها تطابقها.',
     [['Smart animate looks for matching layers, recognizes differences']]],
  ],
  'اعمل شاشتين فيهم نفس الطبقات بمقاسات مختلفة، و اعمل transition بـ Smart animate، و اكتب إيه اللي اتحرك و إيه اللي محصلوش حركة.',
  ['شرط تطابق الطبقات مذكور', 'مكان اختيار Smart animate مذكور']],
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
Q('ui-design/5/0/7', 1, 'الـ variants بتعمل إيه؟',
  ['بتجمّع components متشابهة في container واحد', 'بتصدّر التصميم', 'بتعمل library جديدة', 'بتحوّل التصميم لكود'], 0,
  'الصفحة بتقول إنها بتجمّع و تنظّم الـ components المتشابهة.')
Q('ui-design/5/0/7', 2, 'الـ property و الـ value معناهم إيه؟',
  ['الـ property وجه متغيّر و الـ value خيار من خياراته', 'الاتنين نفس الحاجة', 'الـ property اسم الملف', 'الـ value هو الـ frame'],
  0, 'الصفحة بتفرّق بينهم بمثال size و state و color.')
Q('ui-design/5/0/7', 3, 'لازم يكون فيه component لكل تركيبة ممكنة؟',
  ['لأ، مش لازم', 'أيوه لازم', 'أيوه بس في الخطط المدفوعة', 'لأ، بس للأيقونات'], 0,
  'الصفحة بتقول إنك مش محتاج component لكل تركيبة.')

Q('ui-design/5/0/8', 1, 'الـ library بتضم إيه؟',
  ['components و styles و variables', 'الكود بس', 'التعليقات بس', 'ملفات الـ PDF'], 0,
  'الصفحة بتعدّ الأصول دي.')
Q('ui-design/5/0/8', 2, 'التحديث في الـ library بيحصل إزاي؟',
  ['الناس بتراجع التغيير و تقبل التحديث', 'بيتطبق غصب عن الكل', 'بيتشال خالص', 'بيتحوّل لملف جديد'], 0,
  'الصفحة بتقول إن الناس بتراجع و تقبل التحديث.')
Q('ui-design/5/0/8', 3, 'الـ libraries متاحة في أنهي خطط؟',
  ['Professional و Education و Organization و Government و Enterprise', 'Free بس', 'كل الخطط', 'Enterprise بس'], 0,
  'الصفحة بتحدد الخطط دي.')

Q('ui-design/5/0/9', 1, 'الـ variables بتخزّن إيه؟',
  ['قيم قابلة لإعادة الاستخدام للخصائص و الـ prototyping', 'ملفات التصميم', 'التعليقات', 'الـ plugins'], 0,
  'الصفحة بتقول إنها بتخزّن قيم قابلة لإعادة الاستخدام.')
Q('ui-design/5/0/9', 2, 'تلات استخدامات للـ variables إيه؟',
  ['التصميم و design systems، prototyping متقدم، Figma APIs', 'التصدير، الطباعة، النشر', 'التعليقات، الـ variants، الـ plugins',
   'الـ frames، الـ slices، الـ grids'], 0, 'الصفحة بتقسّمهم كده.')
Q('ui-design/5/0/9', 3, 'الـ modes بتساعد في إيه؟',
  ['تبديل التصميم بين سياقات زي light و dark', 'تصدير الملف', 'عمل components', 'حذف الطبقات'], 0,
  'الصفحة بتذكر تبديل السياقات و الثيمات بالـ modes.')

Q('ui-design/6/0/6', 1, 'كل تفاعل في الـ prototype فيه إيه؟',
  ['trigger و action', 'component و instance', 'style و variable', 'frame و slice'], 0,
  'الصفحة بتقول إن كل تفاعل فيه trigger و action.')
Q('ui-design/6/0/6', 2, 'الـ trigger بيحدد إيه؟',
  ['نوع التفاعل على الـ hotspot اللي بيخلي الـ prototype يتقدّم', 'لون الـ hotspot', 'مقاس الشاشة', 'سرعة الإنترنت'], 0,
  'الصفحة بتقول إنه بيحدد نوع التفاعل اللي بيقدّم الـ prototype.')
Q('ui-design/6/0/6', 3, 'الفرق بين On click و On tap؟',
  ['كليك للديسكتوب و tap للموبايل', 'الاتنين للموبايل', 'الاتنين للديسكتوب', 'مفيش فرق خالص'], 0,
  'الصفحة بتقول Clicks على الديسكتوب و Taps على الموبايل.')

Q('ui-design/6/0/7', 1, 'Smart animate بتشتغل على أساس إيه؟',
  ['تطابق الطبقات بين الـ frames', 'أسماء الشاشات', 'الألوان بس', 'ترتيب الملفات'], 0,
  'الصفحة بتقول إنها بتدوّر على الطبقات المتطابقة.')
Q('ui-design/6/0/7', 2, 'فين تختار Smart animate؟',
  ['من لستة الـ transitions و انت بتبني الـ prototype', 'من قائمة الملف', 'من الإعدادات', 'من الـ Layers panel'], 0,
  'الصفحة بتقول من لستة الـ transitions.')
Q('ui-design/6/0/7', 3, 'أي مثال من اللي الصفحة بتقول إنها بتعمله؟',
  ['Loading sequences و parallax و إيماءات اللمس', 'تصدير SVG', 'عمل libraries', 'كتابة تعليقات'], 0,
  'الصفحة بتعدّ الأمثلة دي.')

fs.writeFileSync(PART, JSON.stringify(part, null, 1))
console.log('part now:', part.lessons.length, 'lessons', part.questions.length, 'questions', part.sources.length, 'sources')
