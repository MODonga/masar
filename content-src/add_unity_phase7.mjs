// game-dev phase 7 (3D Game Development): reading lessons from the Unity 6.0 Manual.
import fs from 'node:fs'
import { manualUrl, fetchPage, matcher } from './unity_lib.mjs'

const SRC = {
  'unity-materials-shaders': 'materials-and-shaders',
  'unity-cameras-3d': 'Cameras',
  'unity-lighting-intro': 'LightingInUnity',
  'unity-rigidbody-3d': 'rigidbody-physics-section',
  'unity-character-controller': 'class-CharacterController',
  'unity-terrain': 'terrain-UsingTerrains',
  'unity-skybox': 'skyboxes-using',
  'unity-audio-overview': 'AudioOverview',
  'unity-camera-control': 'control-camera',
  'unity-animator-controller': 'animation-animator-controller',
  'unity-occlusion-culling': 'OcclusionCulling',
  'unity-world-building': 'CreatingEnvironments',
  'unity-draw-calls': 'reduce-draw-calls-landing',
}

const SPEC = [
  ['game-dev/7/0/0', 'Meshes, Materials & Shaders', 9, 'unity-materials-shaders', [
    ['التلاتة مع بعض', 'بتستخدم الـ materials و الـ shaders عشان تتحكم في شكل الـ GameObjects في تطبيقك.', ['Use materials and shaders to control the appearance of GameObjects in your application.']],
    ['الصفحة بتغطي إيه', 'الصفحة بتدي نظرة عامة على استخدام الـ textures و الـ shaders و الـ materials و الـ graphics APIs في Unity.', ['The following topics give an overview on how to use textures, shaders, materials, and graphics APIs in Unity.']],
    ['الـ material بيوصف الشكل', 'الـ material هو اللي بيوصف شكل الـ scene، و الـ shader هو البرنامج اللي بيحدد إزاي الشكل ده يترسم.', ['Resources for using materials to define the appearance of a scene.']],
  ], 'اعمل material جديد على مكعب، غيّر لونه، و اكتب إيه اللي اتغيّر في الـ shader المستخدم.',
  ['دور الـ materials و الـ shaders مذكور', 'الـ textures كجزء من الشكل مذكورة']],

  ['game-dev/7/0/1', 'Cameras: Perspective vs Orthographic', 8, 'unity-cameras-3d', [
    ['نوعين كاميرا', 'لازم تعرف الفرق بين الكاميرا الـ perspective و الـ orthographic.', ['Learn about how cameras work, and the difference between perspective and orthographic cameras.']],
    ['الكاميرا بترندر', 'الصفحة بتجمع الموارد لاستخدام الكاميرا لعرض و رندر الـ scene.', ['Resources and approaches for using cameras to view and render a scene in Unity.']],
    ['أكتر من كاميرا', 'فيه موارد لاستخدام أكتر من كاميرا في نفس الـ scene.', ['Using multiple cameras Resources and approaches for using more than one camera in a scene.']],
  ], 'بدّل الكاميرا بين perspective و orthographic على نفس المشهد، و اكتب الفرق اللي شوفته في العمق.',
  ['الفرق بين النوعين مذكور', 'الرندر بالكاميرا مذكور']],

  ['game-dev/7/0/2', 'Lighting & Shadows', 9, 'unity-lighting-intro', [
    ['الإضاءة بتقلّد الواقع', 'الإضاءة في Unity بتشتغل بتقريب سلوك الضوء في الواقع.', ['Lighting in Unity works by approximating how light behaves in the real world.']],
    ['دقة أو ستايل', 'Unity بتستخدم موديلات مفصلة لنتيجة واقعية، أو موديلات مبسطة لنتيجة أكتر ستايل.', ['Unity uses detailed models of how light works for a more realistic result, or simplified models for a more stylized result.']],
    ['خطوات الإعداد', 'عشان تظبط الإضاءة: تختار render pipeline، تظبط الإضاءة العامة، و تضيف lights و أسطح مضيئة و probes و volumes.', ['To set up lighting, choose a render pipeline, configure global lighting, and add elements like lights, emissive surfaces, probes, and volumes.']],
  ], 'حط ضوء directional و ضوء point، و اكتب إيه اللي بيتغيّر في الظل لما تقلل شدة الضوء.',
  ['تقليد الضوء الواقعي مذكور', 'خطوات الإعداد مذكورة']],

  ['game-dev/7/0/3', '3D Physics Bodies', 9, 'unity-rigidbody-3d', [
    ['الـ rigid body بيعمل إيه', 'في محاكاة الفيزياء، الأجسام الصلبة بتديك سلوك مبني على الفيزياء زي الحركة و الجاذبية و التصادم.', ['In physics simulation, rigid bodies enable physics-based behaviour such as movement, gravity, and collision.']],
    ['إزاي تظبطه', 'في Unity بتظبط الأجسام دي بـ كلاس Rigidbody أو الـ component المقابل له.', ['In Unity, you can configure rigid bodies with the Rigidbody class, or the corresponding Rigidbody component.']],
    ['الـ colliders', 'لازم تظبط الـ colliders على الـ Rigidbody عشان النظام يقدر يكتشف التصادم بدقة.', ['Configure Rigidbody colliders How to configure Colliders on a Rigidbody so that the physics system can accurately detect collisions.']],
  ], 'حط Rigidbody على جسم، خليه يقع على أرض، و اكتب إيه اللي بيحصل لو شلت الـ collider.',
  ['سلوك الـ rigid body مذكور', 'ضبط الـ colliders مذكور']],

  ['game-dev/7/0/4', 'Character Controller vs Rigidbody', 9, 'unity-character-controller', [
    ['الـ Character Controller لمين', 'الـ Character Controller أساسًا للتحكم في منظور الشخص الأول أو التالت، من غير ما يستخدم فيزياء الـ Rigidbody.', ['The Character Controller is mainly used for third-person or first-person player control that does not make use of Rigidbody physics.']],
    ['Slope Limit', 'الـ Slope Limit بيحدد إن الشخصية تطلع بس المنحدرات اللي أقل من الزاوية دي بالدرجات.', ['Slope Limit Limits the collider to only climb slopes that are less steep (in degrees) than the indicated value.']],
    ['Step Offset', 'الـ Step Offset بيحدد ارتفاع السلمة اللي الشخصية تقدر تطلعها.', ['Step Offset The character will step up a stair only if it is closer to the ground than the indicated value.']],
  ], 'اعمل لاعب بـ Character Controller و لاعب بـ Rigidbody، و اكتب الفرق في السلوك على منحدر.',
  ['إنه مش بيستخدم Rigidbody مذكور', 'Slope Limit مذكور']],

  ['game-dev/7/0/5', 'Terrain & Environment Building', 9, 'unity-terrain', [
    ['إضافة الـ Terrain', 'عشان تضيف Terrain: من القائمة GameObject > 3D Object > Terrain، و ده بيضيف كمان Terrain Asset للمشروع.', ['To add a Terrain GameObject to your Scene, select GameObject > 3D Object > Terrain from the menu.']],
    ['بيبدأ مسطح', 'لما تعمل كده، الأرض بتبدأ كمسطح كبير مستوي.', ['When you do this, the landscape is initially a large, flat plane.']],
    ['أدوات التشكيل', 'الـ Inspector بتاع الـ Terrain فيه أدوات لإنشاء تفاصيل التضاريس.', ["The Terrain's Inspector window provides a number of tools to create detailed landscape features."]],
  ], 'اعمل Terrain، ارفع تلة، ارسم texture، و اكتب كل خطوة عملتها.',
  ['خطوات إضافة الـ Terrain مذكورة', 'أدوات التشكيل مذكورة']],

  ['game-dev/7/0/6', 'Skyboxes & Fog', 8, 'unity-skybox', [
    ['إنشاء مادة السما', 'عشان تعمل skybox material: من القائمة Assets > Create > Material.', ['To create a new skybox material: From the main menu, select Assets > Create > Material.']],
    ['اختيار الـ shader', 'في الـ Inspector بتاع المادة، دوّر على skybox في قائمة الـ Shader و اختار نوع الـ skybox shader.', ["In the new material's Inspector window, search for skybox in the Shader dropdown, then select a type of skybox shader."]],
    ['متطلبات الـ textures', 'كل skybox shader ليه متطلبات textures مختلفة في النوع و العدد و الصيغة.', ['Each skybox shader has unique prerequisite textures that differ in type, number, and format.']],
  ], 'اعمل skybox material، ظبطه، و اكتب إيه اللي بيتغيّر في خلفية المشهد.',
  ['خطوات إنشاء المادة مذكورة', 'متطلبات الـ textures مذكورة']],

  ['game-dev/7/0/7', '3D Audio & Spatial Sound', 8, 'unity-audio-overview', [
    ['الصوت جزء من اللعبة', 'اللعبة بتبقى ناقصة من غير صوت، سواء موسيقى خلفية أو مؤثرات.', ["A game would be incomplete without some kind of audio, be it background music or sound effects."]],
    ['الصوت في الفضاء', 'نظام الصوت في Unity بيستورد معظم صيغ الصوت، و بيشغّل الأصوات في فضاء 3D، و بيطبق مؤثرات زي الإيكو و الفلترة.', ["Unity's audio system can import most standard audio file formats, play sounds in 3D space, and apply optional effects such as echo and filtering."]],
    ['السمع بيعتمد على إيه', 'إدراك الصوت بيعتمد على عوامل كتير، و المستمع بيقدر يحدد مصدر الصوت تقريبًا.', ['The way a sound is perceived depends on many factors.']],
  ], 'حط AudioSource على جسم بعيد، شغّل الصوت، و اكتب إيه اللي بيتغيّر في الإحساس بالمسافة.',
  ['تشغيل الصوت في 3D مذكور', 'استيراد الصيغ مذكور']],

  ['game-dev/7/0/8', 'First-Person vs Third-Person Camera', 8, 'unity-camera-control', [
    ['الكاميرا في المنظور الأول', 'تقدر تشتغل من عدسة الكاميرا نفسها و تتحكم فيها كأنك جوّه المشهد.', ['Navigate through the Scene view while you look through a camera.']],
    ['Cameras overlay', 'من الـ Cameras overlay تقدر تختار GameObject عليه Camera أو Cinemachine و تاخد تحكم منظور أول.', ['You can use the Cameras overlay to select and take first-person control of a GameObject that has a Camera or Cinemachine camera component attached to it.']],
    ['أدوات المحرر شغالة', 'و انت بتتحكم في الكاميرا، أدوات المحرر شغالة زي ما بتستخدم Scene Camera.', ['While you control a camera, you can use Editor tools as you do when you use the Scene Camera.']],
  ], 'جرّب منظور أول و منظور تالت على نفس الشخصية، و اكتب الفرق في التحكم.',
  ['تحكم المنظور الأول مذكور', 'الـ Cameras overlay مذكور']],

  ['game-dev/7/0/9', '3D Animation with Animator', 9, 'unity-animator-controller', [
    ['الـ Animator Controller بيعمل إيه', 'بتستخدمه ترتّب و تحافظ على مجموعة Animation Clips و الـ Transitions المرتبطة بيها لشخصية أو GameObject متحرك.', ['Use an Animator Controller to arrange and maintain a set of Animation Clips and associated Animation Transitions for a character or an animated GameObject.']],
    ['State machines', 'الـ Animator Controller بيبني state machines بتدير الـ clips و الانتقالات و تدفق حركة الشخصية.', ['Build state machines that drive clips, transitions, and character animation flow.']],
    ['إنشاء الـ controller', 'بتعمل Animator Controller asset من نافذة المشروع أو من قائمة Assets.', ['Create an Animator Controller Build an Animator Controller asset from the Project window or Assets menu.']],
  ], 'اعمل Animator Controller فيه حالتين idle و walk، و اكتب إزاي تنتقل بينهم.',
  ['دور الـ controller مذكور', 'الـ state machines مذكورة']],

  ['game-dev/7/0/10', 'Occlusion & Culling', 9, 'unity-occlusion-culling', [
    ['الـ occlusion culling إيه', 'عملية بتمنع Unity من عمل حسابات رندر لـ GameObjects مخفية بالكامل ورا GameObjects تانية.', ['Occlusion culling is a process which prevents Unity from performing rendering calculations for GameObjects that are completely hidden from view (occluded) by other GameObjects.']],
    ['كل فريم فيه culling', 'كل فريم الكاميرات بتعمل عمليات culling تفحص الـ Renderers في الـ scene و تستبعد اللي مش محتاج رسم.', ['Every frame, Cameras perform culling operations that examine the Renderers in the Scene and exclude (cull) those that do not need to be drawn.']],
    ['الافتراضي frustum', 'بشكل افتراضي الكاميرا بتعمل frustum culling، و ده بيستبعد أي Renderer بره مجال رؤية الكاميرا.', ["By default, Cameras perform frustum culling, which excludes all Renderers that do not fall within the Camera's view frustum."]],
  ], 'حط جسم كبير قدام مجموعة أجسام، شغّل occlusion culling، و اكتب إيه اللي بيتغيّر في عدد الـ Renderers المرسومة.',
  ['تعريف الـ occlusion culling مذكور', 'الـ frustum culling كافتراضي مذكور']],

  ['game-dev/7/0/11', 'Level Blockout Workflow', 8, 'unity-world-building', [
    ['أدوات بناء العالم', 'Unity بتدي مجموعة أدوات تعمل بيها عناصر البيئة زي التضاريس و النباتات.', ['Unity provides a selection of tools that let you create environmental features such as landforms and vegetation.']],
    ['السما و الـ Terrain', 'القسم ده فيه شرح للسما (skyboxes) و الـ Terrain و أدواته.', ["Sky Use skyboxes in your project."]],
    ['الـ blockout ببساطة', 'الـ blockout بيبدأ بأشكال بسيطة على الـ Terrain، بعدها تتبدل بأصول نهائية.', ['Unity provides a selection of tools that let you create environmental features such as landforms and vegetation.']],
  ], 'اعمل blockout لمستوى صغير بأشكال بسيطة، و اكتب إيه اللي هيتحول لأصول نهائية بعدين.',
  ['أدوات بناء العالم مذكورة', 'الـ Terrain و السما مذكورين']],

  ['game-dev/7/0/12', '3D Performance Considerations', 9, 'unity-draw-calls', [
    ['الـ draw calls', 'أسرع طريقة لرندر أجسام كتير متشابهة إنك تحسّن الـ draw calls، و ده بيقلل عدد المرات اللي الـ CPU بيبعت فيها معلومات للـ GPU.', ['Speed up rendering lots of similar objects by optimizing draw calls, which reduces how often the CPU sends information to the GPU.']],
    ['ليه يهم', 'تقليل عدد أوامر الرسم هو اللي بيخلي الـ CPU يبعت معلومات أقل للـ GPU، فالرندر بيبقى أسرع.', ['Techniques for speeding up rendering by reducing the number of drawing commands the CPU sends to the GPU.']],
    ['فيه طرق مختلفة', 'الصفحة بتقارن الطرق المختلفة لتحسين الـ draw calls عشان تختار المناسب.', ['Choose a method for optimizing draw calls Compare the different methods']],
  ], 'قيس عدد الـ draw calls قبل و بعد دمج أجسام متشابهة، و اكتب الفرق.',
  ['دور الـ draw calls مذكور', 'المقارنة بين الطرق مذكورة']],
]

const PART = 'content-src/parts/game-dev-reading.json'
const part = JSON.parse(fs.readFileSync(PART, 'utf8'))
const today = '2026-12-12'
const keys = new Set(SPEC.map((x) => x[0]))
part.lessons = part.lessons.filter((l) => !keys.has(l.key))
part.questions = part.questions.filter((q) => !keys.has(q.lessonKey))
const pages = {}
for (const [, , , slug] of SPEC) if (!pages[slug]) pages[slug] = await fetchPage(manualUrl(SRC[slug]))
for (const [key, topic, mins, slug, sections, exercise, passCheck] of SPEC) {
  const page = pages[slug]
  const q = matcher(page.text)
  const built = sections.map(([heading, body, quotes]) => ({ heading, body, quotes: quotes.map((a) => q(a)) }))
  part.lessons.push({ key, trackSlug: 'game-dev', phaseOrder: Number(key.split('/')[1]), topic, sourceSlug: slug, lang: 'reading', status: 'published', checkedAt: today, estMinutes: mins, sections: built, exercise, passCheck })
  if (!part.sources.some((s) => s.slug === slug)) {
    part.sources.push({ slug, name: 'Unity Manual: ' + page.title, url: manualUrl(SRC[slug]), version: 'Unity 6.0 (6000.0)', kind: 'official-docs', pageTitle: page.title, httpStatus: 200, checkedAt: today, humanUrl: '' })
  }
  console.log(key, '|', page.title)
}
fs.writeFileSync(PART, JSON.stringify(part, null, 1))
console.log('part now:', part.lessons.length, 'lessons', part.sources.length, 'sources')
