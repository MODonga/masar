// ui-design Figma reading lessons, batch 1 (7 lessons). Parent's call: the Figma topics are written as
// reading lessons from the official Figma help pages, counted as reading, never claimed as verified by
// code. Every quote is extracted from the page text as the verifier sees it (tags stripped, entities
// decoded, whitespace collapsed), so an inline element cannot turn a true quote into a failed one.
import fs from 'node:fs'

const PAGES = {
  'ui-design/4/0/0': ['fig-intro', 'https://help.figma.com/hc/en-us/articles/14563969806359-What-is-Figma'],
  'ui-design/4/0/1': ['fig-frames', 'https://help.figma.com/hc/en-us/articles/360041539473-Frames-in-Figma-Design'],
  'ui-design/4/0/2': ['fig-autolayout', 'https://help.figma.com/hc/en-us/articles/360040451373-Guide-to-auto-layout-in-Figma'],
  'ui-design/4/0/3': ['fig-constraints', 'https://help.figma.com/hc/en-us/articles/360039957734-Apply-constraints-to-define-how-layers-resize'],
  'ui-design/4/0/4': ['fig-text', 'https://help.figma.com/hc/en-us/articles/360039956634-Explore-text-properties'],
  'ui-design/4/0/5': ['fig-color', 'https://help.figma.com/hc/en-us/articles/360041003694-Guide-to-fills'],
  'ui-design/4/0/6': ['fig-vectors', 'https://help.figma.com/hc/en-us/articles/360040450213-Vector-networks'],
}

const plain = html => html
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&#x([0-9a-fA-F]+);/g, (m, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(parseInt(d, 10)))
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/\s+/g, ' ').trim()

const cache = new Map()
const pageText = async url => {
  if (cache.has(url)) return cache.get(url)
  const res = await fetch(url, {
    headers: {
      'user-agent': 'masar-verify/1.0 (+lesson check)',
      accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'accept-language': 'en-US,en;q=0.9',
      'cache-control': 'no-cache',
    },
  })
  if (res.status !== 200) { console.error('fetch failed', res.status, url); process.exit(1) }
  const t = plain(await res.text())
  cache.set(url, t)
  return t
}

const today = '2026-12-09'
const SPEC = [
  ['ui-design/4/0/0', 'What is Figma', 8, [
    ['Figma بيعمل إيه',
     'الصفحة بتبدأ من الفكرة مش من الأدوات: Figma مكان تحوّل فيه فكرة كبيرة لمنتج حقيقي، و تشتغل فيه مع فريقك من الأول للآخر.',
     [['Figma lets you turn big ideas into real products.', 'Brainstorm, design, and build with your team.']]],
    ['Figma Design هي الأداة الأساسية',
     'التصميم نفسه بيتعمل في Figma Design: مواقع و تطبيقات موبايل و منتجات رقمية، و مش للمصممين بس — صفحة المنتج و الكاتب و المطوّر كلهم بيشاركوا في نفس الملف.',
     [['Figma Design is the primary tool for people to create, share, and test designs', 'contribute, give feedback, and make better decisions, faster.']]],
    ['Dev Mode بيحوّل التصميم لكود',
     'Dev Mode مش أداة تانية، هو مجموعة خصائص جوه Figma Design هدفها تحويل التصميم لكود، و بتخلي المصمم و المطوّر على نفس الصفحة عشان التفاصيل متضيعش في التسليم.',
     [['Dev Mode unlocks a feature set within Figma Design that helps transform your designs into code.',
       'With Dev Mode, designers and developers can stay on the same page']]],
    ['FigJam للوايت بورد',
     'FigJam مكان تاني خالص: وايت بورد أونلاين للاجتماعات و العصف الذهني و الرسومات و التخطيط، بأدوات زي النوت اللاصقة و الأشكال و الرسم.',
     [['FigJam lets you create online whiteboards where anyone can take part.']]],
    ['فيه أدوات تانية جنبهم',
     'الصفحة بتعدّد منتجات أكتر زي Figma Slides للعروض، و بتقول إن كل واحدة ليها صفحتها. يعني Figma دلوقتي عيلة منتجات مش ملف تصميم واحد.',
     [['Figma Slides is a slide deck creation tool that lets you and your team create beautiful, interactive presentations.']]],
  ],
  'اكتب في أربع سطور: إيه اللي بيتعمل في Figma Design، و إيه اللي Dev Mode بيضيفه، و إمتى تفتح FigJam مش ملف تصميم.',
  ['الفرق بين Figma Design و Dev Mode مذكور', 'FigJam كوايت بورد مذكور']],

  ['ui-design/4/0/1', 'Frames', 9, [
    ['Frame هو الـ container',
     'الـ frame طبقة بتحتوي طبقات تانية — أشكال و صور و نص — و تنظّمهم في تصميم واحد. و ممكن تحط frame جوه frame، و ده اللي بيخليك تبني من أيقونة صغيرة لحد شاشة كاملة.',
     [['Frames are layers that act as containers to organize other layers', 'into cohesive designs.']]],
    ['top-level و parent و child',
     'الصفحة بتسمّي كل حالة باسم: الـ frame اللي على الكانفس على طول top-level، اللي جواه طبقات parent، و اللي جوه الـ parent child.',
     [['Frames that sit directly on the canvas are called top-level frames', 'inside a parent frame are called child objects.']]],
    ['الـ frame بيفتح لك خصائص',
     'الـ frame مش بس صندوق: بيوصّلك لـ layout guides و auto layout و constraints و prototyping، و بتقدر تعدّل أبعاده و الـ fill بتاعه زي أي طبقة.',
     [['Frames also give you access to other features including layout guides, auto layout, constraints, and prototyping.']]],
    ['أداة الـ frame و اختصاراتها',
     'بتشغّل أداة الـ Frame من التولبار أو بالكيبورد، و الصفحة بتحدد الاختصارين: F أو A.',
     [['Enable the Frame tool by selecting it in the toolbar, or by using one of the keyboard shortcuts: F or A.']]],
    ['أول frame و الحجم الافتراضي',
     'لو ده أول top-level frame في الجلسة، الحجم بيبقى 100 x 100. بعد كده Figma بياخد مقاس آخر top-level frame عملته. و ممكن كمان تعمل frame حوالين طبقات موجودة بالاختصار.',
     [['If this is the first top-level frame you', 'the frame']],
    ],
  ],
  'افتح ملف فاضي و اعمل frame بمقاس تليفون من الـ presets، و بعدين frame تاني جواه، و اكتب إيه اللي اتغيّر في الـ Layers panel.',
  ['الفرق بين top-level و parent و child مذكور', 'طريقة إنشاء frame و اختصارها مذكورين']],

  ['ui-design/4/0/2', 'Auto Layout', 9, [
    ['Auto Layout بيعمل إيه',
     'في frame فيه auto layout العناصر بتترتب لوحدها على حسب الاتجاه و المسافات و الـ padding و المحاذاة، و لما المحتوى يتغيّر أو عنصر يتضاف أو يتشال التصميم بيتظبط من غير ما تحرّك حاجة بإيدك.',
     [['Elements in an auto layout frame are automatically arranged in a frame based on direction, spacing, padding, alignment, and other auto layout properties.',
       'the layout adjusts without requiring manual repositioning.']]],
    ['أمثلة بيحلها',
     'الصفحة بتضرب أمثلة من الشغل الحقيقي: زرار بيكبر و يصغر مع تغيير النص، قايمة بتطول مع العناصر، و صفحة بتتظبط على مقاسات شاشات مختلفة.',
     [['Buttons that grow or shrink as you edit the text label']]],
    ['إزاي تشغّله',
     'بتختار طبقة أو أكتر و بتضغط الاختصار أو بتدوس Add auto layout من الشريط اليمين، و Figma بيحاول يخمّن الاتجاه، و تقدر تغيّره في أي وقت.',
     [['To start using auto layout on designs, select one or more layers and press', 'Add auto layout from the right sidebar.']]],
    ['تلات اتجاهات',
     'بعد ما الـ auto layout يشتغل بتختار من تلاتة: Vertical أو Horizontal أو Grid، و كل واحد بيحدد اتجاه الترتيب.',
     [['Once auto layout is being used on a frame, you can choose from three options to determine the flow and arrangement of objects in the frame:']]],
    ['Wrap',
     'مع الأفقي و الرأسي فيه Wrap: العناصر بتروح سطر جديد أو عمود جديد لما المساحة تخلص، و ده اللي بيخليك تعمل أعمدة متعددة بارتفاع ثابت.',
     [['Wrap moves child objects to a new row or column when they no longer fit in the frame.']]],
  ],
  'خد frame فيه تلات أزرار و شغّل عليه auto layout، جرّب Vertical و Horizontal و بعدين Wrap، و اكتب إيه اللي حصل لكل واحد.',
  ['الخصائص اللي بيترتب عليها الـ auto layout مذكورة', 'التلات اتجاهات مذكورين']],

  ['ui-design/4/0/3', 'Constraints', 8, [
    ['Constraints بتحدد سلوك الطبقة',
     'الـ constraints بتقول لـ Figma الطبقة تتصرف إزاي لما تكبّر أو تصغّر الـ frame اللي جواها، و ده اللي بيخليك تتحكم في شكل التصميم على مقاسات شاشات مختلفة.',
     [['Constraints tell Figma how layers should respond when you resize their frames.',
       'This helps you to control how designs look across different screen sizes and devices.']]],
    ['اتجاهين',
     'بتقدر تحط constraints على المحورين: الأفقي x و الرأسي y، كل واحد لوحده.',
     [['You can apply constraints along both the x (horizontal) and y (vertical) axis.']]],
    ['الافتراضي Top و Left',
     'لو ما اخترتش حاجة، Figma بيحط الطبقة على Top و Left، يعني ماسكة في الركن الأعلى الشمال.',
     [['We set a layer', 'constraints to Top and Left by default.']]],
    ['Left و Right معناهم إيه',
     'Left بيحافظ على مكان الطبقة بالنسبة للحد الشمال، و Right بيحافظ عليه بالنسبة للحد اليمين. الفرق بينهم هو اللي بيحدد هل الطبقة تتحرك مع التكبير ولا تفضل ثابتة.',
     [['Left maintains the layer', 'relative to the left side of the frame.'],
      ['Right maintains the layer', 'relative to the right side of the frame.']]],
  ],
  'اعمل frame بعرض 360 و جواه أيقونة على اليمين، و جرّب constraint اليمين مرة Left و مرة Right و انت بتكبّر الـ frame، و اكتب الفرق.',
  ['معنى الـ constraints مذكور', 'الافتراضي Top و Left مذكور']],

  ['ui-design/4/0/4', 'Text Properties', 8, [
    ['خصائص النص',
     'خصائص النوع (type) هي اللي بتتحكم في ستايل النص و تنسيقه، لحد خصائص OpenType و إعدادات الـ variable fonts.',
     [['Type properties are text-specific properties that allow you to control everything from the style and format of the text, to specific OpenType features and variable font settings.']]],
    ['مكانها في الشريط اليمين',
     'كل خصائص النص موجودة في الشريط اليمين، و اللي تقدر تعمله فيها بيعتمد على صلاحيتك على الملف: تعديل، أو استعراض في Dev Mode، أو مشاهدة كـ viewer.',
     [['You can find text-specific properties in the right sidebar.',
       'Your access and permissions will determine how you interact with text properties.']]],
    ['مجمّعة حسب مكانها',
     'بما إن الخصائص كتير، الصفحة بتجمّعها حسب مكانها في Figma، و أشهرها في قسم Typography، و كل خاصية ليها شرح لما تدوس على اسمها.',
     [['As there are a number of typography properties available, we', 'grouped them by their location in Figma.']]],
    ['مش صفحة واحدة',
     'الصفحة دي عن خصائص النص بس، و بتوريك صفحات تانية للنص نفسه: دليل النص، إضافة خطوط، أبعاد النص و إعادة تحجيمه، و حل مشاكل الخطوط.',
     [['This article covers just one aspect of working with text and type properties.']]],
  ],
  'افتح نص في ملف Figma و اكتب تلات خصائص من قسم Typography، و لكل واحدة اكتب إيه اللي بتتحكم فيه.',
  ['مكان الخصائص مذكور', 'إن الوصول بيعتمد على الصلاحية مذكور']],

  ['ui-design/4/0/5', 'Fills', 8, [
    ['الـ fill إيه',
     'الـ fill ممكن يكون لون سادة، أو gradient، أو pattern، أو صورة، أو فيديو.',
     [['Fills can be solid colors, gradients, patterns, images, or videos.']]],
    ['layer fill و stroke fill',
     'فيه فرق بين الاتنين: layer fill بيتحط جوه الطبقة (frame أو شكل أو نص)، و stroke fill هو الحد الظاهر للشكل أو المسار المفتوح. كل واحد ليه قسمه في الشريط اليمين.',
     [['A layer fill is any fill applied to the inside of a layer, such as a frame, shape, or text layer.',
       'A stroke fill is the visible outline of a closed layer or open vector path.']]],
    ['أكتر من fill للطبقة',
     'الطبقة ممكن يكون فيها أكتر من fill أو stroke، و كل واحد ليه خصائصه اللي تتظبط لوحده.',
     [['Objects can have multiple layer or stroke fills. Each fill has its own set of properties that can be adjusted individually.']]],
    ['خمس أنواع',
     'الصفحة بتعدّ الأنواع الخمسة، و منهم Video اللي متاح في الخطط المدفوعة بس.',
     [['There are five types of fills:', 'Video is only available on paid plans.']]],
  ],
  'اعمل شكل واحد و حط عليه layer fill و stroke fill بلونين مختلفين، و اكتب إيه اللي شايفه في كل حالة و فين ظهر كل لون.',
  ['الفرق بين layer fill و stroke fill مذكور', 'عدد أنواع الـ fills مذكور']],

  ['ui-design/4/0/6', 'Vector Networks', 8, [
    ['Vector network إيه',
     'الـ vector networks طبقات شكل مكوّنة من مسارات vector، و المسارات دي هي اللي بتقول لـ Figma ترسم الشكل إزاي و فين تحط الـ stroke و الـ fill.',
     [['Vector networks are shape layers consisting of vector paths.',
       'These paths tell Figma how to render that shape on the canvas']]],
    ['إيه اللي بيفرقها',
     'أدوات كتير بتسمح ترسم مسار في اتجاه واحد بس و ترجع لنقطة البداية. الـ vector networks مش كده: مش محتاجة اتجاه محدد، و تقدر تعمل مسارات بتتفرّع من غير ما تعمل مسارات منفصلة و تجمّعها.',
     [['Vector networks are unique in that they', 'require a specific direction.'],
      ['They can have multiple paths that branch out in various directions', 'combining separate paths.']]],
    ['Pen tool',
     'أداة الـ Pen هي اللي بتعمل vector network من الصفر، و بتحدد مكان كل نقطة على الكانفس بدقة، و بتعمل منحنيات بالسحب.',
     [['The Pen tool allows you to create vector networks', 'where you want them on the canvas.']]],
    ['بتستخدمها في إيه',
     'أشكال من عندك، أيقونات مفصّلة، و حتى رسومات معقّدة — و كمان تقدر تعدّل أي طبقة vector موجودة بالدخول لوضع التعديل.',
     [['Use vector networks to create your own unique shapes, detailed icons, and even intricate illustrations.']]],
  ],
  'ارسم أيقونة بسيطة بالـ Pen tool و اكتب عدد النقط و المسارات، و بعدين عدّل نقطة واحدة و اكتب إيه اللي اتغيّر في الشكل.',
  ['معنى vector network مذكور', 'فرقها عن المسار باتجاه واحد مذكور']],
]

const part = {
  branch: 'platform/ui-figma-reading',
  note: 'Figma reading lessons for the ui-design track: official help.figma.com pages, reading format (no code, no expected, every quote verbatim on the live page). Written because the Figma topics need the Figma canvas, which cannot be executed here.',
  sources: [],
  lessons: [],
  questions: [],
}

const registry = Object.fromEntries(JSON.parse(fs.readFileSync('content/sources.json', 'utf8')).map(s => [s.slug, s]))
const asked = []
for (const [key, topic, mins, sections, exercise, passCheck] of SPEC) {
  const [slug, url] = PAGES[key]
  const page = await pageText(url)
  // An inline element leaves a space before the punctuation that follows it ("top-level frames ."),
  // so an anchor is matched exactly first and then with optional whitespace before punctuation. The
  // stored quote is always the page's own text, never the anchor.
  const toRe = (s) => {
    let out = ''
    for (const ch of s) {
      if (".,;:!?)".includes(ch)) out += '\\s*' + ch
      else if (ch === "'") out += "['\u2019]"
      else if ('\\^$*+?()[]{}|/'.includes(ch)) out += '\\' + ch
      else out += ch
    }
    return new RegExp(out)
  }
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
  const built = sections.map(([heading, body, pairs]) => ({
    heading, body, quotes: pairs.map(([a, b]) => q(a, b)),
  }))
  part.lessons.push({
    key, trackSlug: 'ui-design', phaseOrder: Number(key.split('/')[1]), topic,
    sourceSlug: slug, lang: 'reading', status: 'published', checkedAt: today,
    estMinutes: mins, sections: built, exercise, passCheck,
  })
  const src = registry[slug]
  if (!src) { console.error('source not in registry', slug); process.exit(1) }
  part.sources.push({ ...src, checkedAt: today })
  for (const sec of built) for (const x of sec.quotes) console.log(key, '|', JSON.stringify(x))
}

const Q = (key, i, prompt, options, correct, why) => part.questions.push({
  id: `${key}#q${i}`, lessonKey: key, phaseKey: key.split('/').slice(0, 2).join('/'),
  kind: 'concept', prompt, options, correctIndex: correct, why,
})
Q('ui-design/4/0/0', 1, 'Figma Design بتعمل إيه؟',
  ['بتصمم و تختبر تصميمات لمواقع و تطبيقات', 'بتحوّل التصميم لكود بس', 'بتعمل وايت بورد للاجتماعات', 'بتعمل عروض تقديمية'],
  0, 'الصفحة بتوصفها كأداة إنشاء و مشاركة و اختبار التصميمات.')
Q('ui-design/4/0/0', 2, 'Dev Mode بيعمل إيه؟',
  ['بيضيف خصائص جوه Figma Design بتحوّل التصميم لكود', 'بيديلك صلاحية تعديل الملف', 'بيصدّر PDF', 'بيدير اللايبراري'],
  0, 'الصفحة بتقول إنه feature set جوه Figma Design لتحويل التصميم لكود.')
Q('ui-design/4/0/0', 3, 'FigJam بتستخدم في إيه؟',
  ['وايت بورد أونلاين للاجتماعات و العصف الذهني', 'كتابة كود', 'تصدير الأصول', 'إدارة الصلاحيات'], 0,
  'الصفحة بتوصفها كوايت بورد بيتشارك فيه الكل.')

Q('ui-design/4/0/1', 1, 'Frame في Figma إيه؟',
  ['طبقة بتحتوي طبقات تانية و تنظّمهم', 'صورة ثابتة', 'نوع من الـ fill', 'أداة تعليق'], 0,
  'الصفحة بتعرّفه كـ container للطبقات.')
Q('ui-design/4/0/1', 2, 'الـ frame اللي على الكانفس على طول اسمه إيه؟',
  ['child object', 'top-level frame', 'parent object', 'component'], 1,
  'الصفحة بتسميه top-level frame.')
Q('ui-design/4/0/1', 3, 'اختصار أداة الـ Frame؟',
  ['F أو A', 'R أو O', 'T أو V', 'P أو B'], 0, 'الصفحة بتذكر F أو A.')

Q('ui-design/4/0/2', 1, 'الـ auto layout بيرتّب العناصر على أساس إيه؟',
  ['الاتجاه و المسافات و الـ padding و المحاذاة', 'لون العناصر', 'ترتيب الأسماء أبجديًا', 'حجم الملف'], 0,
  'الصفحة بتعدّ الخصائص دي.')
Q('ui-design/4/0/2', 2, 'الاتجاهات المتاحة في الـ auto layout؟',
  ['Vertical و Horizontal و Grid', 'Left و Right بس', 'Row و Column بس', 'Static و Fluid'], 0,
  'الصفحة بتقول تلاتة: Vertical، Horizontal، Grid.')
Q('ui-design/4/0/2', 3, 'Wrap بيعمل إيه؟',
  ['بينقل العناصر لسطر أو عمود جديد لما المساحة تخلص', 'بيحذف العناصر الزيادة', 'بيحوّل الـ frame لصورة', 'بيقفل الـ auto layout'],
  0, 'الصفحة بتقول إنه بينقل الأبناء لسطر أو عمود جديد.')

Q('ui-design/4/0/3', 1, 'Constraints بتحدد إيه؟',
  ['الطبقة تتصرف إزاي لما الـ frame يتغيّر حجمه', 'لون الطبقة', 'ترتيب الطبقات', 'سرعة الـ prototype'], 0,
  'الصفحة بتقول إنها بتحدد رد فعل الطبقة على تغيير حجم الـ frame.')
Q('ui-design/4/0/3', 2, 'الـ constraint الافتراضي؟',
  ['Top و Left', 'Bottom و Right', 'Center', 'Scale'], 0, 'الصفحة بتقول Top و Left افتراضيًا.')
Q('ui-design/4/0/3', 3, 'constraint Right بيعمل إيه؟',
  ['بيحافظ على مكان الطبقة بالنسبة للحد اليمين', 'بيحافظ على مكانها بالنسبة للحد الشمال', 'بيوسّطها', 'بيحوّلها لـ component'],
  0, 'الصفحة بتقول إنه بيحافظ على الموضع بالنسبة للحد اليمين.')

Q('ui-design/4/0/4', 1, 'خصائص النوع (type properties) بتتحكم في إيه؟',
  ['ستايل النص و تنسيقه و OpenType و إعدادات variable fonts', 'ترتيب الطبقات', 'الـ prototype', 'صلاحيات الملف'], 0,
  'الصفحة بتعدّ دي كخصائص نصية.')
Q('ui-design/4/0/4', 2, 'فين تلاقي خصائص النص؟',
  ['في الشريط اليمين', 'في قائمة الملف', 'في الـ Layers panel بس', 'في الإعدادات'], 0,
  'الصفحة بتقول إنها في الشريط اليمين.')
Q('ui-design/4/0/4', 3, 'إيه اللي بيحدد إزاي تتعامل مع خصائص النص؟',
  ['صلاحيتك على الملف', 'نوع الخطة بس', 'حجم الملف', 'عدد الصفحات'], 0,
  'الصفحة بتقول إن الوصول و الصلاحيات هي اللي بتحدد التعامل.')

Q('ui-design/4/0/5', 1, 'أنواع الـ fills كام؟',
  ['خمسة', 'تلاتة', 'سبعة', 'اتنين'], 0, 'الصفحة بتقول خمسة أنواع.')
Q('ui-design/4/0/5', 2, 'الفرق بين layer fill و stroke fill؟',
  ['الاول جوه الطبقة و التاني الحد الظاهر', 'الاتنين نفس الحاجة', 'الاول للصور بس', 'التاني للنص بس'], 0,
  'الصفحة بتفرّق بينهم بالتعريف.')
Q('ui-design/4/0/5', 3, 'أنهي نوع fill متاح في الخطط المدفوعة بس؟',
  ['Video', 'Solid', 'Gradient', 'Image'], 0, 'الصفحة بتقول Video على الخطط المدفوعة بس.')

Q('ui-design/4/0/6', 1, 'Vector networks مكوّنة من إيه؟',
  ['مسارات vector', 'صور نقطية', 'طبقات نص', 'مكوّنات'], 0, 'الصفحة بتقول إنها طبقات شكل من مسارات vector.')
Q('ui-design/4/0/6', 2, 'إيه اللي بيميّز vector networks عن أدوات vector تانية؟',
  ['مش محتاجة اتجاه محدد و المسارات بتتفرّع', 'بتشتغل على النص بس', 'بتصدّر PDF', 'بتشتغل في Dev Mode بس'], 0,
  'الصفحة بتقول إنها مش محتاجة اتجاه و المسارات بتتفرّع.')
Q('ui-design/4/0/6', 3, 'أنهي أداة تعمل vector network من الصفر؟',
  ['Pen tool', 'Frame tool', 'Slice tool', 'Comment tool'], 0, 'الصفحة بتذكر الـ Pen tool.')

fs.writeFileSync('content-src/parts/ui-figma-reading.json', JSON.stringify(part, null, 1))
console.log('wrote part:', part.lessons.length, 'lessons', part.questions.length, 'questions', part.sources.length, 'sources')
