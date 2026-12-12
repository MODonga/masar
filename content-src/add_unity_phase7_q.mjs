import fs from 'node:fs'
const PART = 'content-src/parts/game-dev-reading.json'
const part = JSON.parse(fs.readFileSync(PART, 'utf8'))
const KEYS = Array.from({ length: 13 }, (_, i) => `game-dev/7/0/${i}`)
part.questions = part.questions.filter((q) => !KEYS.includes(q.lessonKey))
const QS = [
  ['game-dev/7/0/0','الـ material و الـ shader بيتحكموا في إيه؟',['شكل الـ GameObjects','سرعة الفيزياء','عدد الـ scenes','حجم الـ build'],0],
  ['game-dev/7/0/0','الـ material بيعمل إيه في الـ scene؟',['بيوصف الشكل','بيحدد الحركة','بيظبط الـ layer','بيعمل prefab'],0],
  ['game-dev/7/0/0','الـ shader إيه؟',['برنامج بيحدد إزاي الشكل يترسم','نوع texture','ملف scene','إعداد فيزياء'],0],
  ['game-dev/7/0/1','الفرق بين perspective و orthographic في إيه؟',['طريقة عرض العمق','عدد الألوان','سرعة الرندر','حجم الـ mesh'],0],
  ['game-dev/7/0/1','ينفع تستخدم أكتر من كاميرا في الـ scene؟',['أيوة، فيه موارد لده','لأ','أيوة بس في 2D','أيوة بس في الـ build'],0],
  ['game-dev/7/0/1','الكاميرا بتعمل إيه؟',['بتعرض و ترندر الـ scene','بتحفظ الـ scene','بتعمل prefabs','بتظبط الـ layers'],0],
  ['game-dev/7/0/2','الإضاءة في Unity بتشتغل إزاي؟',['بتقريب سلوك الضوء في الواقع','بحساب بسيط بدون ظل','بصور جاهزة','بـ shader ثابت'],0],
  ['game-dev/7/0/2','إيه اللي بيحدد واقعية الإضاءة؟',['نوع الموديل: مفصل أو مبسط','عدد الـ scenes','حجم الـ mesh','عدد الـ layers'],0],
  ['game-dev/7/0/2','خطوات إعداد الإضاءة بتبدأ بإيه؟',['اختيار render pipeline','إضافة prefab','عمل build','حفظ الـ scene'],0],
  ['game-dev/7/0/3','الـ rigid body بيديك سلوك زي إيه؟',['الحركة و الجاذبية و التصادم','الألوان','الـ UI','الـ animation'],0],
  ['game-dev/7/0/3','بتظبط الـ rigid body بإيه؟',['كلاس Rigidbody أو الـ component','الـ Canvas','الـ Sprite Renderer','الـ Tilemap'],0],
  ['game-dev/7/0/3','ليه لازم تضبط الـ colliders؟',['عشان النظام يكتشف التصادم بدقة','عشان الشكل يبان','عشان الصوت يشتغل','عشان الـ build'],0],
  ['game-dev/7/0/4','الـ Character Controller بيستخدم Rigidbody؟',['لأ، مش بيستخدم فيزياء الـ Rigidbody','أيوة دايمًا','أيوة في 2D','أيوة في الـ build'],0],
  ['game-dev/7/0/4','الـ Slope Limit بيحدد إيه؟',['أقصى زاوية منحدر تطلعها الشخصية','سرعة الشخصية','وزن الشخصية','ارتفاع القفزة'],0],
  ['game-dev/7/0/4','الـ Step Offset بيحدد إيه؟',['ارتفاع السلمة اللي تتطلع','سرعة المشي','حجم الـ collider','زاوية الكاميرا'],0],
  ['game-dev/7/0/5','إزاي تضيف Terrain؟',['GameObject > 3D Object > Terrain','Assets > Create','Window > Terrain','Edit > Terrain'],0],
  ['game-dev/7/0/5','الـ Terrain بيبدأ إزاي؟',['مسطح كبير مستوي','جبل جاهز','نهر','غابة'],0],
  ['game-dev/7/0/5','أدوات تشكيل التضاريس فين؟',['في Inspector بتاع الـ Terrain','في الكاميرا','في الـ Canvas','في الـ build settings'],0],
  ['game-dev/7/0/6','أول خطوة لإنشاء skybox؟',['Assets > Create > Material','GameObject > Sky','Window > Skybox','Edit > Sky'],0],
  ['game-dev/7/0/6','بتختار نوع الـ skybox منين؟',['قائمة الـ Shader في الـ Inspector','قائمة الـ File','إعدادات الـ build','الـ Canvas'],0],
  ['game-dev/7/0/6','كل skybox shader ليه إيه؟',['متطلبات textures مختلفة','نفس الـ texture دايمًا','مفيش textures','كاميرا خاصة'],0],
  ['game-dev/7/0/7','نظام الصوت في Unity بيعمل إيه؟',['بيستورد صيغ الصوت و يشغّلها في 3D','بيرندر الـ meshes','بيظبط الإضاءة','بيحفظ الـ scene'],0],
  ['game-dev/7/0/7','الأصوات بتتطبق عليها مؤثرات زي إيه؟',['الإيكو و الفلترة','الظل','الانعكاس','الضباب'],0],
  ['game-dev/7/0/7','إدراك الصوت بيعتمد على إيه؟',['عوامل كتير','المسافة بس','السرعة بس','حجم الـ mesh'],0],
  ['game-dev/7/0/8','الـ Cameras overlay بتخليك تعمل إيه؟',['تاخد تحكم منظور أول على كاميرا','تغير الـ render pipeline','تعمل build','تحفظ الـ scene'],0],
  ['game-dev/7/0/8','و انت متحكم في الكاميرا، أدوات المحرر شغالة؟',['أيوة زي Scene Camera','لأ خالص','أيوة بس في 2D','أيوة بس في الـ build'],0],
  ['game-dev/7/0/8','تحكم المنظور الأول معناه إيه؟',['تشوف من عدسة الكاميرا','تشوف من فوق','تشوف من تحت','تشوف من الجنب'],0],
  ['game-dev/7/0/9','الـ Animator Controller بيرتب إيه؟',['Animation Clips و الـ Transitions','الـ scenes','الـ layers','الـ build settings'],0],
  ['game-dev/7/0/9','الـ Animator Controller بيبني إيه؟',['state machines','prefabs','scenes','shaders'],0],
  ['game-dev/7/0/9','بتعمل Animator Controller منين؟',['من نافذة المشروع أو قائمة Assets','من الكاميرا','من الـ Canvas','من الـ build'],0],
  ['game-dev/7/0/10','الـ occlusion culling بيمنع إيه؟',['حسابات رندر لأجسام مخفية بالكامل','حركة الأجسام','الأصوات','الـ animation'],0],
  ['game-dev/7/0/10','الـ culling بيحصل إمتى؟',['كل فريم على الكاميرات','مرة عند الحفظ','وقت الـ build','وقت التشغيل الأول'],0],
  ['game-dev/7/0/10','الـ frustum culling بيعمل إيه؟',['بيستبعد Renderers بره مجال الرؤية','بيستبعد الأصوات','بيستبعد الـ layers','بيستبعد الـ prefabs'],0],
  ['game-dev/7/0/11','أدوات بناء العالم بتعمل إيه؟',['تضاريس و نباتات','أصوات','واجهات','اختبارات'],0],
  ['game-dev/7/0/11','قسم بناء العالم فيه إيه؟',['السما و الـ Terrain','الـ UI','الـ networking','الـ IAP'],0],
  ['game-dev/7/0/11','الـ blockout بيبدأ بإيه؟',['أشكال بسيطة','أصول نهائية','شيدرز','سكربتات'],0],
  ['game-dev/7/0/12','تحسين الـ draw calls بيعمل إيه؟',['بيقلل عدد مرات إرسال معلومات للـ GPU','بيزود عدد الـ meshes','بيبطّئ الـ CPU','بيغيّر الألوان'],0],
  ['game-dev/7/0/12','الـ draw calls بتخص مين؟',['الـ CPU اللي بيبعت للـ GPU','الـ GPU بس','الشاشة','الصوت'],0],
  ['game-dev/7/0/12','ليه تقلل أوامر الرسم؟',['عشان الرندر يبقى أسرع','عشان الشكل يبقى أحسن','عشان الصوت يشتغل','عشان الـ build'],0],
]
for (const [key, prompt, options, correct] of QS) {
  const n = part.questions.filter((x) => x.lessonKey === key).length + 1
  part.questions.push({ id: `${key}#q${n}`, lessonKey: key, phaseKey: key.split('/').slice(0, 2).join('/'), kind: 'concept', prompt, options, correctIndex: correct, why: 'الصفحة المصدر بتقول كده.' })
}
fs.writeFileSync(PART, JSON.stringify(part, null, 1))
console.log('questions:', part.questions.length)
