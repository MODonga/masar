import fs from 'node:fs'
const PART = 'content-src/parts/game-dev-reading.json'
const part = JSON.parse(fs.readFileSync(PART, 'utf8'))
const KEYS = Array.from({ length: 13 }, (_, i) => `game-dev/8/0/${i}`)
part.questions = part.questions.filter((q) => !KEYS.includes(q.lessonKey))
const QS = [
  ['game-dev/8/0/0','الـ rigid body بيديك سلوك زي إيه؟',['الحركة و الجاذبية و التصادم','الألوان','الـ UI','الصوت'],0],
  ['game-dev/8/0/0','بتظبط الـ rigid body بإيه؟',['كلاس Rigidbody أو الـ component','الـ Canvas','الـ Tilemap','الـ Sprite Renderer'],0],
  ['game-dev/8/0/0','ليه تحتاج colliders؟',['عشان النظام يكتشف التصادم','عشان الشكل','عشان الصوت','عشان الـ build'],0],
  ['game-dev/8/0/1','الـ compound collider إيه؟',['مجموعة colliders على Rigidbody واحد','نوع من الـ prefab','نوع كاميرا','إعداد فيزياء'],0],
  ['game-dev/8/0/1','الـ compound colliders بيتعاملوا كإيه؟',['جسم صلب واحد بمركز كتلة واحد','أجسام منفصلة','كاميرات','مؤثرات'],0],
  ['game-dev/8/0/1','الـ colliders بتتحط فين؟',['على GameObjects ابناء تحت الـ Rigidbody','على الكاميرا','على الـ Canvas','على الـ Terrain'],0],
  ['game-dev/8/0/2','كشف التصادم إيه؟',['عملية محرك الفيزياء لمعرفة إن جسم لمس collider','رسم الجسم','حساب الألوان','تحميل المشهد'],0],
  ['game-dev/8/0/2','ليه فيه أكتر من خوارزمية؟',['عشان تختار الأكفأ لكل جسم','عشان تختار الألوان','عشان الصوت','عشان الـ UI'],0],
  ['game-dev/8/0/2','الاختيار بيتأثر بإيه؟',['إعداد الـ colliders و الأداء','اسم الـ GameObject','لون الـ material','حجم الشاشة'],0],
  ['game-dev/8/0/3','الـ Joint بيربط إيه؟',['Rigidbody بـ Rigidbody أو بنقطة ثابتة','كاميرا بكاميرا','Canvas بالـ scene','sprite بالتاني'],0],
  ['game-dev/8/0/3','الـ joint limits بتعمل إيه؟',['بتقيّد الحركة','بتسرّع الحركة','بتغير اللون','بتحذف الجسم'],0],
  ['game-dev/8/0/3','بتظبط الـ Joint بإيه؟',['كلاس Joint أو الـ component','الـ Canvas','الـ build settings','الـ tilemap'],0],
  ['game-dev/8/0/4','الـ Ray إيه؟',['تمثيل رياضي لخط من الكاميرا لنقطة في العالم','نوع collider','نوع prefab','إعداد جودة'],0],
  ['game-dev/8/0/4','بتحول نقطة على الشاشة لشعاع بإيه؟',['ScreenPointToRay','Rigidbody.AddForce','Instantiate','SetActive'],0],
  ['game-dev/8/0/4','الشعاع بيفيد في إيه؟',['معرفة إيه اللي تحت نقطة معينة','زيادة الـ draw calls','ضبط الصوت','حفظ المشهد'],0],
  ['game-dev/8/0/5','الـ Physics Material بيحدد إيه؟',['خصائص سطح الـ collider','عدد الـ meshes','ألوان الـ UI','سرعة الـ animation'],0],
  ['game-dev/8/0/5','ينفع أكتر من collider يستخدموا نفس المادة؟',['أيوة','لأ','أيوة بس في 2D','أيوة بس في الـ build'],0],
  ['game-dev/8/0/5','الـ project-wide default بيعمل إيه؟',['بيطبق إعدادات افتراضية على كل colliders جديدة','بيحذف المواد','بيغير الكاميرا','بيعمل build'],0],
  ['game-dev/8/0/6','الـ Animator Controller بيرتب إيه؟',['Clips و Transitions','Scenes','Layers','Shaders'],0],
  ['game-dev/8/0/6','بيستخدم إيه لإدارة الحركة؟',['state machines','prefabs','tilemaps','materials'],0],
  ['game-dev/8/0/6','بتعمله منين؟',['نافذة المشروع أو قائمة Assets','من الكاميرا','من الـ Canvas','من الـ build'],0],
  ['game-dev/8/0/7','الـ blend tree بيعمل إيه؟',['بيمزج بين حركتين أو أكتر متشابهة','بيحذف الحركات','بيغير الكاميرا','بيعمل build'],0],
  ['game-dev/8/0/7','المزج بيحصل بإيه؟',['الباراميترات و الوقت المطبع','الألوان','الـ layers','الـ tags'],0],
  ['game-dev/8/0/7','الـ blend tree فين؟',['في نافذة الـ Animator','في الـ Inspector بس','في الـ Canvas','في الـ build settings'],0],
  ['game-dev/8/0/8','الـ Animation Event بيعمل إيه؟',['بينادي دالة في نقطة زمنية محددة','بيحذف الحركة','بيغير الـ material','بيعمل build'],0],
  ['game-dev/8/0/8','الدالة بتاخد كام باراميتر؟',['واحد بس','اتنين','تلاتة','مفيش'],0],
  ['game-dev/8/0/8','أنواع الباراميتر المسموحة فيها إيه؟',['float و int و string و object','bool بس','array بس','مفيش'],0],
  ['game-dev/8/0/9','الـ Body Transform إيه؟',['مركز كتلة الشخصية','نوع كاميرا','نوع prefab','إعداد جودة'],0],
  ['game-dev/8/0/9','الـ Body Transform بيتخزن فين؟',['في الـ Animation Clip','في الكاميرا','في الـ Canvas','في الـ build'],0],
  ['game-dev/8/0/9','الـ Body Orientation بيتحسب إزاي؟',['متوسط اتجاه الجزء العلوي و السفلي','من الكاميرا','من السرعة','من الكتلة'],0],
  ['game-dev/8/0/10','الـ Avatar system بيعرف إيه؟',['إن الموديل humanoid و أجزاؤه','لون الموديل','حجمه','سرعته'],0],
  ['game-dev/8/0/10','الـ retargeting بيعمل إيه؟',['بيعيد استخدام الحركة على موديل تاني','بيحذف الحركة','بيغير الشيدر','بيعمل build'],0],
  ['game-dev/8/0/10','ليه Unity فيها workflow خاص للـ humanoid؟',['لأن الشخصيات دي شائعة','لأنها أسهل','لأنها أسرع','لأنها أرخص'],0],
  ['game-dev/8/0/11','الـ Timeline بيتستخدم في إيه؟',['محتوى سينمائي و تسلسلات','إدارة الحسابات','اختبارات','بناء الـ UI'],0],
  ['game-dev/8/0/11','الـ Timeline بيتكون من إيه؟',['Timeline asset و Timeline instance','Canvas و Camera','Scene و Prefab','Layer و Tag'],0],
  ['game-dev/8/0/11','نافذة الـ Timeline بتعمل إيه؟',['بتعمل و تعدل الـ assets و الـ instances مع بعض','بتحفظ المشهد','بتعمل build','بتظبط الفيزياء'],0],
  ['game-dev/8/0/12','هدف تحسين الفيزياء إيه؟',['الحفاظ على الـ frame rate المستهدف','تقليل عدد الـ scenes','زيادة الـ draw calls','تغيير الألوان'],0],
  ['game-dev/8/0/12','التحسينات مبنية على إيه؟',['قياسات الـ diagnostic tools','التخمين','عدد الـ prefabs','حجم الـ build'],0],
  ['game-dev/8/0/12','قبل التحسين لازم تعمل إيه؟',['تعرف المشكلة بالقياس','تحذف الـ colliders','تغير الكاميرا','تعمل build'],0],
]
for (const [key, prompt, options, correct] of QS) {
  const n = part.questions.filter((x) => x.lessonKey === key).length + 1
  part.questions.push({ id: `${key}#q${n}`, lessonKey: key, phaseKey: key.split('/').slice(0, 2).join('/'), kind: 'concept', prompt, options, correctIndex: correct, why: 'الصفحة المصدر بتقول كده.' })
}
fs.writeFileSync(PART, JSON.stringify(part, null, 1))
console.log('questions:', part.questions.length)
