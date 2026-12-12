import fs from 'node:fs'
const PART = 'content-src/parts/game-dev-reading.json'
const part = JSON.parse(fs.readFileSync(PART, 'utf8'))
const KEYS = Array.from({ length: 13 }, (_, i) => `game-dev/9/0/${i}`)
part.questions = part.questions.filter((q) => !KEYS.includes(q.lessonKey))
const QS = [
  ['game-dev/9/0/0','إيه المشكلتين اللي لازم تحلهم عشان تحرك agent بذكاء؟',['تحديد الـ destination و التحرك لها','الألوان و الصوت','الحساب و الشبكة','الـ UI و الـ input'],0],
  ['game-dev/9/0/0','الـ global navigation بتعمل إيه؟',['بتدور على الـ corridor في العالم','بتظبط الأنيميشن','بتضبط الصوت','بتعمل build'],0],
  ['game-dev/9/0/0','الـ local navigation بتفكر في إيه؟',['أقرب corner من غير تصادم','عدد الـ scenes','حجم الـ texture','سرعة النت'],0],
  ['game-dev/9/0/1','الـ NavMesh بيعرّف إيه؟',['المساحة اللي الشخصية تتحرك فيها','ألوان المشهد','سرعة الأنيميشن','إعدادات الصوت'],0],
  ['game-dev/9/0/1','بتبني الـ NavMesh بإيه؟',['NavMesh Surface و Bake','Canvas و Button','Sprite و Tilemap','Rigidbody و Collider'],0],
  ['game-dev/9/0/1','امتى تعيد الـ bake؟',['لما تغيّر الـ geometry أو الإعدادات','كل frame','كل ثانية','بعد كل build'],0],
  ['game-dev/9/0/2','بتأمر الـ agent يتحرك بإيه؟',['تحط قيمة في NavMeshAgent.destination','تدوس Play','تحذف الـ collider','تغير الـ material'],0],
  ['game-dev/9/0/2','بعد حساب الـ path الـ agent بيعمل إيه؟',['بيمشي لوحده لحد الهدف','بيقف','بينادي Scene','بينشئ prefab'],0],
  ['game-dev/9/0/2','السكربت بيفترض إيه؟',['إن الـ NavMeshAgent مضاف و مظبوط','إن فيه 2 كاميرات','إن اللعبة online','إن فيه صوت'],0],
  ['game-dev/9/0/3','ليه أقصر مسار بين نقطتين مش كفاية للـ patrol؟',['بيخلي الدورية محدودة و متوقعة','بيكسر اللعبة','بيزوّد الـ draw calls','بيحذف الـ NavMesh'],0],
  ['game-dev/9/0/3','إزاي تعمل patrol مقنع؟',['نقاط مهمة و ترتيب زيارتها','مسار عشوائي كل frame','كاميرا متحركة','صوت متكرر'],0],
  ['game-dev/9/0/3','مثال نقاط مهمة في maze إيه؟',['المفترقات و الأركان','الـ UI','الـ materials','الـ shaders'],0],
  ['game-dev/9/0/4','SetDestination بيعمل إيه؟',['بيحدد أو يحدّث الـ destination و يبدأ حساب path','بيحذف الـ agent','بيغير الكاميرا','بيوقف الفيزياء'],0],
  ['game-dev/9/0/4','pathPending بتبقى true امتى؟',['طول ما الـ path بيتحسب','لما الـ agent يقف','لما الـ scene تحمّل','لما الـ build يخلص'],0],
  ['game-dev/9/0/4','لما path صالح يتوفر؟',['الـ agent بيرجع يتحرك','الـ agent بيتحذف','الـ scene بتقفل','الـ NavMesh بيتحفر'],0],
  ['game-dev/9/0/5','امتى تستخدم NavMesh Link؟',['لما المسار يعدي برة سطح الـ NavMesh','لما تعمل UI','لما تغير الألوان','لما تعمل build'],0],
  ['game-dev/9/0/5','إمتى الـ pathfinder بيختار الـ link؟',['لو المسار بيه أقصر','دايمًا','أبدًا','لو الـ agent واقف'],0],
  ['game-dev/9/0/5','الـ bake بيعمل links إيه أوتوماتيك؟',['النطات و النزلات الشائعة','الـ UI','الصوت','الـ shaders'],0],
  ['game-dev/9/0/6','الـ NavMesh Obstacle بيأثر على الـ agent إزاي؟',['بالتعطيل أو بالحفر','بالألوان','بالصوت','بالسرعة بس'],0],
  ['game-dev/9/0/6','الـ Carve بيعمل إيه؟',['بيحفر فتحة في الـ NavMesh و العائق واقف','بيحذف الـ agent','بيغير الـ layer','بيبطّأ الوقت'],0],
  ['game-dev/9/0/6','إمتى الحفر أفضل خيار؟',['لعائق بيسد الطريق بس بيتحرك','لعائق ثابت خالص','للكاميرا','للـ UI'],0],
  ['game-dev/9/0/7','الـ state machine بتتمثل بإيه؟',['حالات و انتقالات','ألوان و خطوط','أصوات و صور','ملفات و مجلدات'],0],
  ['game-dev/9/0/7','كام حالة في نفس الوقت؟',['واحدة','اتنين','تلاتة','مفيش حد'],0],
  ['game-dev/9/0/7','امتى تنتقل لحالة تانية؟',['لما شروط الانتقال تتحقق','كل frame','كل ثانية','لما الـ scene تقفل'],0],
  ['game-dev/9/0/8','Unity Behavior بيتحكم في إيه؟',['سلوك الـ NPCs و منطق اللعب','إعدادات الشبكة','الـ database','الـ CI'],0],
  ['game-dev/9/0/8','Unity بتسمي الـ behavior trees إيه؟',['behavior graphs','state charts','flow maps','node sets'],0],
  ['game-dev/9/0/8','إيه اللي بيميز الـ behavior graphs؟',['بنية غير خطية الفروع ترجع تدمج','إنها أسرع','إنها مجانية بس','إنها للـ UI'],0],
  ['game-dev/9/0/9','OverlapSphere بتحسب إيه؟',['الـ colliders اللي جوه أو بتلمس الكورة','الألوان','الأصوات','الـ animations'],0],
  ['game-dev/9/0/9','OverlapSphere بترجع إيه؟',['array بكل الـ colliders','رقم واحد','نص','صورة'],0],
  ['game-dev/9/0/9','الـ layer mask بتعمل إيه؟',['بتحدد الـ layers اللي تتضمنها','بتحدد الألوان','بتحدد السرعة','بتحدد الوقت'],0],
  ['game-dev/9/0/10','الـ Navigation Area بتحدد إيه؟',['صعوبة المشي على مساحة','عدد الـ agents','سرعة النت','حجم الـ build'],0],
  ['game-dev/9/0/10','الـ Area Mask بتاعة الـ agent بتحدد إيه؟',['المساحات اللي يقدر يتحرك عليها','ألوانه','صوته','سرعته القصوى'],0],
  ['game-dev/9/0/10','ليه مساحة الماء بتاخد cost أعلى؟',['لأن المشي في ماء ضحل أبطأ','لأنها أجمل','لأنها أرخص','لأنها أعمق'],0],
  ['game-dev/9/0/11','الـ agents بتتفادى بعض من غير إيه؟',['colliders فيزيائية','NavMesh','cameras','scripts'],0],
  ['game-dev/9/0/11','عشان اللاعب يعدي وسط الزحمة تعمل إيه؟',['avoidance priority صغير (أولوية عالية)','تحذف الـ agent','تكبّر الـ radius','توقف الـ NavMesh'],0],
  ['game-dev/9/0/11','الأولويات بتنفع في إيه كمان؟',['تخلي agents معينة تتفادى أكتر','تسرّع الـ build','تقلل الـ draw calls','تغير الألوان'],0],
  ['game-dev/9/0/12','الـ AI Navigation overlay بتتحكم في إيه؟',['عرض الـ surfaces و الـ agents و الـ GameObjects','سرعة اللعبة','عدد المستخدمين','الـ build'],0],
  ['game-dev/9/0/12','الـ overlay بتفيد في إيه؟',['تصحيح مشاكل الـ navigation','تغيير الألوان','زيادة الـ FPS','عمل deploy'],0],
  ['game-dev/9/0/12','خيار Show Path Query Nodes بيعرض إيه؟',['الـ nodes اللي اتفحصت في الاستعلام','الـ materials','الأصوات','الـ prefabs'],0],
]
for (const [key, prompt, options, correct] of QS) {
  const n = part.questions.filter((x) => x.lessonKey === key).length + 1
  part.questions.push({ id: `${key}#q${n}`, lessonKey: key, phaseKey: key.split('/').slice(0, 2).join('/'), kind: 'concept', prompt, options, correctIndex: correct, why: 'الصفحة المصدر بتقول كده.' })
}
fs.writeFileSync(PART, JSON.stringify(part, null, 1))
console.log('questions:', part.questions.length)
