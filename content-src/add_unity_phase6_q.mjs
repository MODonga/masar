// game-dev phase 6 questions: three per lesson, one of them the recorded output style the other
// tracks use is not applicable here, so all three are concept questions on the cited page.
import fs from 'node:fs'
const PART = 'content-src/parts/game-dev-reading.json'
const part = JSON.parse(fs.readFileSync(PART, 'utf8'))
const KEYS = ['game-dev/6/0/0','game-dev/6/0/1','game-dev/6/0/2','game-dev/6/0/3','game-dev/6/0/4','game-dev/6/0/5','game-dev/6/0/7','game-dev/6/0/8','game-dev/6/0/9','game-dev/6/0/10','game-dev/6/0/11','game-dev/6/0/12']
part.questions = part.questions.filter((q) => !KEYS.includes(q.lessonKey))
const QS = [
  ['game-dev/6/0/0', 'الـ sprite في Unity إيه؟', ['أصل 2D قريب من الـ texture العادي', 'نوع من الـ prefabs', 'إعداد في الكاميرا', 'ملف scene'], 0],
  ['game-dev/6/0/0', 'قبل استخدام الـ sprites لازم تتأكد من إيه؟', ['إن 2D Sprite package متثبت', 'إن المشروع 3D', 'إن الكاميرا perspective', 'إن فيه Rigidbody'], 0],
  ['game-dev/6/0/0', 'إيه اللي بيرسم الـ sprite على الشاشة؟', ['الـ Sprite Renderer', 'الـ Collider 2D', 'الـ Canvas', 'الـ Tilemap'], 0],
  ['game-dev/6/0/1', 'ليه بنعمل sprite atlas؟', ['لتقليل عدد الـ draw calls', 'لزيادة عدد الـ textures', 'لتغيير الألوان', 'لتسريع الـ animation'], 0],
  ['game-dev/6/0/1', 'الـ atlas بيعمل إيه؟', ['بيجمع أكتر من texture في texture واحدة', 'بيقسم الـ texture لـ sprites', 'بيحول الصورة لـ 3D', 'بيغير إعدادات الكاميرا'], 0],
  ['game-dev/6/0/1', 'لو كل sprite في texture لوحده، إيه اللي بيحصل؟', ['Unity بتعمل draw call منفصل لكل texture', 'Unity بتدمجهم تلقائيًا', 'الـ sprites مش بتظهر', 'الأداء بيتحسن'], 0],
  ['game-dev/6/0/2', 'الـ Rigidbody 2D بيعمل إيه؟', ['بيخلي الجسم يتحرك تحت تحكم الفيزياء', 'بيرسم الـ sprite', 'بيحدد شكل التصادم', 'بيظبط الكاميرا'], 0],
  ['game-dev/6/0/2', 'الـ Collider 2D مسؤوله عن إيه؟', ['شكل التصادم', 'الرسم', 'الحركة', 'الترتيب'], 0],
  ['game-dev/6/0/2', 'فيزياء 2D بتستفيد من إيه؟', ['تحسينات متاحة في 2D', 'إعدادات الـ 3D بس', 'الـ UI', 'الـ build'], 0],
  ['game-dev/6/0/3', 'الـ tile palette إيه؟', ['مجموعة tile assets بترسم بيها', 'مساحة الرسم', 'نوع كاميرا', 'إعداد استيراد'], 0],
  ['game-dev/6/0/3', 'الـ tilemap إيه؟', ['المساحة اللي بترسم عليها الـ tiles', 'ملف حفظ', 'نوع sprite', 'إعداد فيزياء'], 0],
  ['game-dev/6/0/3', 'الخطوة الأولى في الشغل بالـ tilemaps؟', ['تعمل tile palette', 'تعمل build', 'تحط كاميرا', 'تعمل animation'], 0],
  ['game-dev/6/0/4', 'الـ Sprite Editor بيعمل إيه؟', ['بيحوّل texture واحدة لـ أكتر من sprite', 'بيرندر الـ scene', 'بيظبط الفيزياء', 'بيعمل build'], 0],
  ['game-dev/6/0/4', 'لو الـ Sprite Mode متظبط على Polygon، التاب اسمه إيه؟', ['Sprite Polygon Mode Editor', 'Sprite Editor', 'Custom Outline', 'Skinning Editor'], 0],
  ['game-dev/6/0/4', 'الـ sprite sheet بتستخدم في إيه؟', ['عمل animation clips من إطارات', 'زيادة الـ draw calls', 'ضبط الكاميرا', 'إدارة الـ scenes'], 0],
  ['game-dev/6/0/5', 'الفرق بين perspective و orthographic بيهمك في إيه؟', ['شكل العرض في 2D', 'عدد الـ sprites', 'حجم الـ build', 'سرعة الفيزياء'], 0],
  ['game-dev/6/0/5', 'الكاميرا بتعمل إيه في الـ scene؟', ['بتعرض و ترندر الـ scene', 'بتحفظ الملف', 'بتعمل prefabs', 'بتظبط الـ layers'], 0],
  ['game-dev/6/0/5', 'ينفع يبقى فيه أكتر من كاميرا في الـ scene؟', ['أيوة، فيه موارد لاستخدام أكتر من كاميرا', 'لأ، كاميرا واحدة بس', 'أيوة بس في 3D', 'أيوة بس في الـ build'], 0],
  ['game-dev/6/0/7', 'الـ Pixel Perfect Camera بتيجي منين في مشروع 2D؟', ['جاهزة مع Universal 2D template', 'لازم تثبت 2D Pixel Perfect package', 'لازم تعملها من الصفر', 'مش موجودة في URP'], 0],
  ['game-dev/6/0/7', 'Pixels Per Unit بتحدد إيه؟', ['كام بكسل يقابل وحدة في العالم', 'حجم الشاشة', 'عدد الكاميرات', 'سرعة الحركة'], 0],
  ['game-dev/6/0/7', 'ليه لازم Pixels Per Unit تطابق كل sprites الـ scene؟', ['عشان الـ pixel art يفضل دقيق و متشوّهش', 'عشان الـ build يبقى أصغر', 'عشان الفيزياء تشتغل', 'عشان الـ UI يظهر'], 0],
  ['game-dev/6/0/8', 'الترتيب في 2D بيتحكم فيه بإيه؟', ['sorting layers و sorting groups و المسافة', 'الـ Rigidbody بس', 'الـ Collider بس', 'حجم الـ sprite'], 0],
  ['game-dev/6/0/8', 'Unity بتقرر مين يترسم قدام بناءً على إيه؟', ['معايير ترتيب الرسم 2D', 'اسم الـ GameObject', 'وقت الإنشاء', 'لون الـ sprite'], 0],
  ['game-dev/6/0/8', 'تقدر تغيّر الترتيب جوه الـ layer إزاي؟', ['بتحديد order جوه الـ layer', 'بتغيير الكاميرا', 'بمسح الـ sprite', 'بتغيير الـ collider'], 0],
  ['game-dev/6/0/9', 'حركة الـ platformer بتيجي منين؟', ['من تحكم الفيزياء على Rigidbody 2D', 'من تغيير الـ sprite كل فريم', 'من الـ Canvas', 'من الـ tilemap'], 0],
  ['game-dev/6/0/9', 'الفيزياء بتديك ردود فعل زي إيه؟', ['الجاذبية و الكتلة و السحب و الزخم', 'الألوان و الخطوط', 'الـ layers و الـ tags', 'الـ scenes'], 0],
  ['game-dev/6/0/9', 'Body Type بيثأثر على إيه؟', ['سلوك الجسم', 'لون الـ sprite', 'ترتيب الرسم', 'حجم الـ build'], 0],
  ['game-dev/6/0/10', 'الـ trigger collider بيعمل تصادم؟', ['لأ، بيكتشف الأجسام اللي بتعدي منه', 'أيوة، زي أي collider', 'أيوة بس في 3D', 'أيوة لو عليه Rigidbody'], 0],
  ['game-dev/6/0/10', 'OnTriggerEnter بتتنادى إمتى؟', ['أول ما يلمس collider تاني', 'كل فريم', 'لما يبطل لمس', 'وقت الـ build'], 0],
  ['game-dev/6/0/10', 'OnTriggerStay بتتنادى إمتى؟', ['كل فريم طول ما فيه collider جوه', 'مرة واحدة بس', 'بعد الخروج', 'وقت الحفظ'], 0],
  ['game-dev/6/0/11', 'uGUI نظام واجهات مبني على إيه؟', ['GameObjects', 'Canvas بس', 'Sprites بس', 'Tilemaps'], 0],
  ['game-dev/6/0/11', 'الـ Canvas إيه؟', ['مساحة بتحط فيها عناصر الواجهة', 'نوع كاميرا', 'ملف scene', 'إعداد فيزياء'], 0],
  ['game-dev/6/0/11', 'uGUI بيستخدم إيه لترتيب الواجهة؟', ['Components و الـ Game view', 'الـ build settings', 'الـ Rigidbody', 'الـ Tilemap'], 0],
  ['game-dev/6/0/12', 'الـ Tilemap بيتستخدم في إيه؟', ['بناء مستويات 2D', 'عمل UI', 'ضبط الفيزياء', 'إدارة الحسابات'], 0],
  ['game-dev/6/0/12', 'الـ Brush Pick بيعمل إيه؟', ['بيحفظ tile أو مجموعة tiles بإعداداتها لإعادة الاستخدام', 'بيحذف الـ tilemap', 'بيغيّر الكاميرا', 'بيعمل build'], 0],
  ['game-dev/6/0/12', 'بتبني المستوى إزاي؟', ['برسم tiles على الـ scene', 'بكتابة كود بس', 'بتحميل scene جاهزة', 'بتغيير الـ layer'], 0],
]
for (const [key, prompt, options, correct] of QS) {
  const n = part.questions.filter((x) => x.lessonKey === key).length + 1
  part.questions.push({ id: `${key}#q${n}`, lessonKey: key, phaseKey: key.split('/').slice(0, 2).join('/'), kind: 'concept', prompt, options, correctIndex: correct, why: 'الصفحة المصدر بتقول كده.' })
}
fs.writeFileSync(PART, JSON.stringify(part, null, 1))
console.log('questions now:', part.questions.length)
