// game-dev phase 8 (Game Physics & Animation): reading lessons from the Unity 6.0 Manual.
import fs from 'node:fs'
import { manualUrl, fetchPage, matcher } from './unity_lib.mjs'

const SRC = {
  'unity-rigidbody-dynamics': 'rigidbody-physics-section',
  'unity-compound-colliders': 'compound-colliders',
  'unity-collision-detection': 'collision-detection',
  'unity-joints': 'joints-section',
  'unity-raycasting': 'CameraRays-introduction',
  'unity-physics-material': 'create-apply-physics-material',
  'unity-animator-states': 'animation-animator-controller',
  'unity-blend-trees': 'animation-blend-trees',
  'unity-animation-events': 'script-AnimationWindowEvent',
  'unity-root-motion': 'RootMotion',
  'unity-humanoid-avatar': 'AvatarCreationandSetup',
  'unity-timeline': 'https://docs.unity3d.com/Packages/com.unity.timeline@1.8/manual/index.html',
  'unity-physics-performance': 'physics-optimization',
}

const SPEC = [
  ['game-dev/8/0/0', 'Rigidbody Dynamics Basics', 9, 'unity-rigidbody-dynamics', [
    ['الحركة من الفيزياء', 'الأجسام الصلبة بتديك سلوك مبني على الفيزياء زي الحركة و الجاذبية و التصادم.', ['In physics simulation, rigid bodies enable physics-based behaviour such as movement, gravity, and collision.']],
    ['بتظبطه إزاي', 'بتظبط الأجسام دي بـ كلاس Rigidbody أو الـ component المقابل.', ['In Unity, you can configure rigid bodies with the Rigidbody class, or the corresponding Rigidbody component.']],
    ['التصادم محتاج collider', 'لازم تضبط الـ colliders على الـ Rigidbody عشان النظام يكتشف التصادم بدقة.', ['Configure Rigidbody colliders How to configure Colliders on a Rigidbody so that the physics system can accurately detect collisions.']],
  ], 'حط Rigidbody على مكعب و خليه يقع، و اكتب إيه اللي بيتغيّر لما تزوّد الـ mass.',
  ['سلوك الـ rigid body مذكور', 'ضبط الـ colliders مذكور']],

  ['game-dev/8/0/1', 'Colliders & Compound Colliders', 9, 'unity-compound-colliders', [
    ['الـ compound collider إيه', 'الـ compound colliders مجموعة colliders على نفس الـ Rigidbody GameObject، و كل واحد فيهم على GameObject ابن و الأب هو اللي عليه الـ Rigidbody.', ['Compound colliders are collections of multiple colliders on a single Rigidbody GameObject.']],
    ['مركز كتلة واحد', 'المجموعة كلها بتتعامل كأنها مركز كتلة واحد.', ['Compound colliders are a combination of multiple other colliders, which together have a single center of mass.']],
    ['أشكال معقدة', 'ده بيخليك تجمّع و ترتب colliders في أشكال معقدة، و نظام الفيزياء يعاملهم كجسم صلب واحد.', ['This allows you to group and arrange colliders into complex shapes, and have the physics system treat them as a single rigid body.']],
  ], 'اعمل شكل معقد من 3 colliders على Rigidbody واحد، و اكتب إزاي النظام بيتعامل معاهم.',
  ['تعريف الـ compound colliders مذكور', 'مركز الكتلة الواحد مذكور']],

  ['game-dev/8/0/2', 'Collision Detection Modes', 9, 'unity-collision-detection', [
    ['التصادم بيتكشف إزاي', 'كشف التصادم هو عملية محرك الفيزياء لمعرفة إن جسم فيزيائي لمس collider.', ["Collision detection is the physics engine's process for detecting when a physics body (Rigidbody or ArticulationBody) comes into contact with a collider."]],
    ['خوارزميات مختلفة', 'Unity بتدي خوارزميات كشف تصادم مختلفة لمواقف مختلفة، عشان تختار الأكفأ لكل جسم.', ['Unity provides different collision detection algorithms for different situations, so that you can choose the most efficient approach for each individual physics body (Rigi']],
    ['الاختيار على الأداء', 'الاختيار بيتأثر بترتيب الـ colliders و بالأداء، مش بشيء واحد بس.', ['How PhysX detects collisions in Unity, and how to select the right algorithm depending on your collider configuration for optimal performance.']],
  ], 'قارن الوضع الافتراضي مع Continuous Detection على جسم سريع، و اكتب إيه اللي بيتغيّر.',
  ['تعريف كشف التصادم مذكور', 'وجود خوارزميات متعددة مذكور']],

  ['game-dev/8/0/3', 'Joints & Constraints', 9, 'unity-joints', [
    ['الـ Joint بيعمل إيه', 'الـ Joint بيربط Rigidbody بـ Rigidbody تاني أو بنقطة ثابتة في الفضاء.', ['A Joint connects a Rigidbody to another Rigidbody, or to a fixed point in space.']],
    ['قوى و حدود', 'الـ Joints بتطبق قوى تحرك الأجسام، و حدود الـ joint بتقدر تقيّد الحركة دي.', ['Joints can apply forces that move rigid bodies, and joint limits can restrict that movement.']],
    ['إزاي تظبطه', 'بتظبط الـ Joints من كلاس Joint أو من الـ component المناسب.', ['You can configure Joints via the Joint class, or the appropriate Joint component.']],
  ], 'اربط جسمين بـ Hinge Joint، حدد حد للزاوية، و اكتب إيه اللي بيتغيّر في الحركة.',
  ['دور الـ Joint مذكور', 'حدود الحركة مذكورة']],

  ['game-dev/8/0/4', 'Raycasting', 9, 'unity-raycasting', [
    ['الشعاع إيه', 'أي نقطة في رؤية الكاميرا بتمثل خط في فضاء العالم، و Unity بتديك تمثيل رياضي للخط ده في شكل كائن Ray.', ["In the section Understanding the View Frustum, it was explained that any point in the camera's view corresponds to a line in world space.", 'It is sometimes useful to have a mathematical representation of that line and Unity can provide this in the form of a Ray object.']],
    ['من الكاميرا', 'الـ Ray بيربط دايمًا بنقطة في الرؤية، و كلاس Camera بيدي ScreenPointToRay لتحويل نقطة على الشاشة لشعاع.', ['The Ray always corresponds to a point in the view, so the Camera class provides the ScreenPointToRay and Viewpor']],
    ['بيستخدم في إيه', 'الشعاع بيفيد لما تحتاج تعرف إيه اللي تحت نقطة معينة، زي التقاط جسم بالماوس.', ['Learn about rays that point from the camera to a position in world space.']],
  ], 'اعمل Ray من مكان الماوس، اطبع اسم الجسم اللي اتلمس، و اكتب إيه اللي بيحصل لو مفيش جسم.',
  ['تعريف الـ Ray مذكور', 'ScreenPointToRay مذكور']],

  ['game-dev/8/0/5', 'Physics Materials & Friction', 9, 'unity-physics-material', [
    ['الـ Physics Material بيعمل إيه', 'بتعمل Physics Material يحدد خصائص سطح الـ collider، و بتطبقه على الـ collider.', ["Create and configure a Physics Material to define a collider's surface properties, and apply it to a collider."]],
    ['أكتر من collider بنفس المادة', 'تقدر تعمل عدد ما تحب من Physics Material، و أكتر من collider يقدر يشاركوا نفس المادة.', ['You can create as many custom Physics Material assets as you need, and apply them to colliders in your scene.', 'Several colliders can have the same Physics Material asset assigned to them, and you can set a project-wide default to apply new default settings to all colliders in the project.']],
    ['الافتراضي للمشروع', 'تقدر تحدد default على مستوى المشروع يتطبق على كل colliders جديدة.', ['Several colliders can have the same Physics Material asset assigned to them, and you can set a project-wide default to apply new default settings to all colliders in the project.']],
  ], 'اعمل مادة بفرك عالي و مادة بفرك منخفض، جرّب جسم على كل واحدة، و اكتب الفرق.',
  ['دور الـ Physics Material مذكور', 'المشاركة و الافتراضي مذكورين']],

  ['game-dev/8/0/6', 'Animator Controller & States', 9, 'unity-animator-states', [
    ['الـ controller بيرتب إيه', 'بتستخدمه ترتب و تحافظ على مجموعة Animation Clips و الـ Transitions المرتبطة بيها لشخصية أو GameObject متحرك.', ['Use an Animator Controller to arrange and maintain a set of Animation Clips and associated Animation Transitions for a character or an animated GameObject.']],
    ['State machines', 'الـ controller بيبني state machines بتدير الـ clips و الانتقالات و تدفق الحركة.', ['Build state machines that drive clips, transitions, and character animation flow.']],
    ['إنشاؤه', 'بتعمل Animator Controller asset من نافذة المشروع أو قائمة Assets.', ['Create an Animator Controller Build an Animator Controller asset from the Project window or Assets menu.']],
  ], 'اعمل controller بحالتين و transition بينهم بشرط بولياني، و اكتب إزاي تختبر الانتقال.',
  ['دور الـ controller مذكور', 'الـ state machines مذكورة']],

  ['game-dev/8/0/7', 'Blend Trees', 9, 'unity-blend-trees', [
    ['الـ blend tree بيعمل إيه', 'بتستخدمه تمزج بين اتنين أو أكتر من الحركات المتشابهة، زي المشي و الجري.', ['Use blend trees to blend between two or more similar motions, such as between walking and running animations.']],
    ['في نافذة الـ Animator', 'نافذة الـ Animator فيها blend tree بصري تمزج بيه أكتر من حركة بسلاسة.', ['The Animator window contains a visual blend tree which you can use to smoothly blend multiple animations together.']],
    ['المزج بالباراميترات', 'المزج بيتحصل بالباراميترات و الوقت المطبع.', ['Blend similar motions smoothly using parameters and normalized time.']],
  ], 'اعمل blend tree بين مشي و جري بباراميتر للسرعة، و اكتب إيه اللي بيحصل عند 0.5.',
  ['استخدام الـ blend tree مذكور', 'المزج بالباراميترات مذكور']],

  ['game-dev/8/0/8', 'Animation Events', 9, 'unity-animation-events', [
    ['الـ Animation Event بيعمل إيه', 'بيستخدم لنداء دالة في نقطة زمنية محددة.', ['Use an Animation Event to call a function at a specific point in time.']],
    ['الدالة في أي سكربت', 'الدالة تقدر تكون في أي سكربت على الـ GameObject، بس لازم تاخد باراميتر واحد بس من نوع float أو int أو string أو object أو AnimationEvent.', ['This function can be in any script attached to the GameObject but must only accept a single parameter of type float, int, string, an object reference, or an AnimationEvent object.']],
    ['مثال', 'مثال الصفحة بيسجل الوقت و قيمة باراميتر نصي لما الحدث بيتنفذ.', ['For example, the following script accepts a string.']],
  ], 'حط Animation Event عند نص الحركة بينادي دالة بتطبع رسالة، و اكتب اللوج اللي ظهر.',
  ['دور الـ Animation Event مذكور', 'قيد الباراميتر الواحد مذكور']],

  ['game-dev/8/0/9', 'Root Motion', 9, 'unity-root-motion', [
    ['الـ Body Transform إيه', 'الـ Body Transform هو مركز كتلة الشخصية، و بيستخدم في محرك الـ retargeting و بيدي أنسب موديل للإزاحة.', ['The Body Transform is the mass center of the character.', "It is used in Mecanim's retargeting engine and provides the most stable displacement model."]],
    ['اتجاه الجسم', 'اتجاه الجسم (Body Orientation) هو متوسط اتجاه الجزء العلوي و السفلي بالنسبة لـ Avatar T-Pose.', ['The Body Orientation is an average of the lower and upper body orientation relative to the Avatar T-Pose.']],
    ['بيتخزن فين', 'الـ Body Transform و الاتجاه بيتخزنوا في الـ Animation Clip باستخدام تعريفات الـ Muscle.', ['The Body Transform and Orientation are stored in the Animation Clip (using the Muscle definitions set up in the A']],
  ], 'فعّل Apply Root Motion على شخصية، شغّل حركة، و اكتب إيه اللي بيتغيّر في مكان الجسم.',
  ['تعريف الـ Body Transform مذكور', 'تخزينه في الـ clip مذكور']],

  ['game-dev/8/0/10', 'IK & Avatar Setup', 9, 'unity-humanoid-avatar', [
    ['الـ Avatar بيعرف إيه', 'الـ Avatar system هو اللي Unity بتعرف بيه إن الموديل humanoid، و أنهي أجزاء الموديل بتمثل الرجلين و الدراعات و الراس و الجسم.', ["The Avatar system is how Unity identifies that a particular animated model is a humanoid, and which parts of the model correspond to the legs, arms, head, and body."]],
    ['ليه فيه نظام خاص', 'بسبب إن الشخصيات الـ humanoid شائعة، Unity بتدي workflow متخصص و أدوات موسعة لحركات الـ humanoid.', ["Unity's Animation System has special features for working with humanoid characters."]],
    ['Retargeting', 'نظام الـ Avatar بيخلي Unity تعيد استخدام الحركات على موديلات تانية.', ['Set up humanoid avatars so Unity can map and retarget character animation.']],
  ], 'ظبط Avatar لموديل humanoid، و اكتب إيه اللي بيتغيّر لما تربط حركة من موديل تاني.',
  ['دور الـ Avatar مذكور', 'الـ retargeting مذكور']],

  ['game-dev/8/0/11', 'Timeline for Cutscenes', 9, 'unity-timeline', [
    ['Timeline بيعمل إيه', 'بتستخدم Timeline تعمل محتوى سينمائي و تسلسلات لعب و صوت و تأثيرات جزيئات معقدة.', ["Use Unity's Timeline to create cinematic content, gameplay sequences, audio sequences, and complex particle effects."]],
    ['Asset و instance', 'كل مشهد سينمائي أو تسلسل بيتكون من Timeline asset و Timeline instance.', ["Each cut-scene, cinematic, or gameplay sequence that you create with Unity's Timeline consists of a Timeline asset and a Timeline instance."]],
    ['النافذة', 'نافذة الـ Timeline بتعمل و تعدل الـ assets و الـ instances في نفس الوقت.', ['The Timeline window creates and modifies Timeline assets and Timeline instances simultaneously.']],
  ], 'اعمل Timeline فيه مسار حركة لكاميرا و مقطع صوت، و اكتب الفرق بين الـ asset و الـ instance.',
  ['دور الـ Timeline مذكور', 'الفرق بين asset و instance مذكور']],

  ['game-dev/8/0/12', 'Physics & Animation Performance', 9, 'unity-physics-performance', [
    ['الهدف', 'الصفحة بتدي إرشادات لتحسين نظام الفيزياء عشان تحافظ على الـ frame rate المستهدف و لعب سلس.', ['Use the guidance in these pages to optimize the physics system so you can maintain your target frame rate and ensure smooth, responsive gameplay.']],
    ['مبنية على قياس', 'الإرشادات دي بتعالج مشاكل الـ diagnostic tools في المحرر بتحددها.', ['The instructions in these pages address issues identified by Unity Editor diagnostic tools.']],
    ['قبل التحسين', 'قبل ما تطبق التحسينات، لازم تعرف فين المشكلة بالقياس مش بالتخمين.', ['Before you apply the optimizations described in the documentation in this section and throughout']],
  ], 'قيس الـ physics time في الـ Profiler، طبّق تحسين واحد، و اكتب الفرق قبل و بعد.',
  ['هدف التحسين مذكور', 'الاعتماد على القياس مذكور']],
]

const PART = 'content-src/parts/game-dev-reading.json'
const part = JSON.parse(fs.readFileSync(PART, 'utf8'))
const today = '2026-12-12'
const keys = new Set(SPEC.map((x) => x[0]))
part.lessons = part.lessons.filter((l) => !keys.has(l.key))
part.questions = part.questions.filter((q) => !keys.has(q.lessonKey))
const pages = {}
for (const [, , , slug] of SPEC) if (!pages[slug]) pages[slug] = await fetchPage(SRC[slug].startsWith('http') ? SRC[slug] : manualUrl(SRC[slug]))
for (const [key, topic, mins, slug, sections, exercise, passCheck] of SPEC) {
  const page = pages[slug]
  const q = matcher(page.text)
  const built = sections.map(([heading, body, quotes]) => ({ heading, body, quotes: quotes.map((a) => q(a)) }))
  part.lessons.push({ key, trackSlug: 'game-dev', phaseOrder: Number(key.split('/')[1]), topic, sourceSlug: slug, lang: 'reading', status: 'published', checkedAt: today, estMinutes: mins, sections: built, exercise, passCheck })
  if (!part.sources.some((s) => s.slug === slug)) {
    part.sources.push({ slug, name: 'Unity Manual: ' + page.title, url: SRC[slug].startsWith('http') ? SRC[slug] : manualUrl(SRC[slug]), version: slug === 'unity-timeline' ? 'Timeline 1.8' : 'Unity 6.0 (6000.0)', kind: 'official-docs', pageTitle: page.title, httpStatus: 200, checkedAt: today, humanUrl: '' })
  }
  console.log(key, '|', page.title)
}
fs.writeFileSync(PART, JSON.stringify(part, null, 1))
console.log('part now:', part.lessons.length, 'lessons', part.sources.length, 'sources')
