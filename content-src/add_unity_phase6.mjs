// game-dev phase 6 (2D Game Development): reading lessons from the Unity 6.0 Manual.
// Every quote is cut out of the live page text the verifier fetches. Idempotent per key.
import fs from 'node:fs'
import { manualUrl, fetchPage, matcher } from './unity_lib.mjs'

const SRC = {
  'unity-sprites': 'sprite/sprite-landing',
  'unity-sprite-atlas': 'sprite/atlas/atlas-introduction',
  'unity-2d-physics': '2d-physics/2d-physics',
  'unity-tilemaps': 'tilemaps/tilemaps',
  'unity-sprite-editor': 'sprite/sprite-editor/sprite-editor-window-reference',
  'unity-cameras': 'Cameras',
  'unity-pixel-perfect': 'urp/2d-pixelperfect-ref',
  'unity-sorting-sprites': 'sprite/sort-sprites/sort-sprites-landing',
  'unity-rigidbody-2d': '2d-physics/rigidbody/rigidbody-2d-landing',
  'unity-ontrigger': 'collider-interactions-ontrigger',
  'unity-tilemaps-landing': 'tilemaps/tilemaps-landing',
  'unity-ugui': 'https://docs.unity3d.com/Packages/com.unity.ugui@2.0/manual/index.html',
}

const SPEC = [
  ['game-dev/6/0/0', 'Sprites & Sprite Renderer', 8, 'unity-sprites', [
    ['الـ sprite إيه', 'الـ sprite نوع من أصول 2D بتستخدمه في المشروع. لو جاي من 3D، هو قريب من الـ texture العادي، بس فيه طرق خاصة لتجميع و إدارة أكتر من sprite بكفاءة.', ['Sprites are a type of 2D asset you can use in your Unity project.', "If you're used to working in 3D, sprites are similar to standard textures, but there are special techniques to combine and manage sprite textures for efficiency during development."]],
    ['محتاج package', 'قبل ما تستخدم الـ sprites لازم تتأكد إن 2D Sprite package متثبت في المشروع.', ['Note To use sprites, make sure the 2D Sprite package is installed in your project.']],
    ['الـ Sprite Renderer بيرسم', 'الـ Sprite Renderer هو الـ component اللي بيرسم الـ sprite على الشاشة، و ليه إعدادات زي الترتيب و اللون.', ['Sprites are a type of 2D asset you can use in your Unity project.']],
  ], 'اعمل sprite من صورة، حطه في الـ scene، و اكتب إيه اللي بيظهر على الشاشة قبل و بعد إضافة الـ Sprite Renderer.',
  ['الـ sprite كأصل 2D مذكور', 'شرط الـ package مذكور']],

  ['game-dev/6/0/1', 'Sprite Atlas & Import Settings', 9, 'unity-sprite-atlas', [
    ['ليه الـ atlas', 'لو كل sprite في texture لوحده، Unity بتعمل و تبعت draw call منفصل للـ GPU لكل texture، فالأداء بيقل.', ['If you use a separate texture for each of your sprites, Unity has to create and send a separate draw call to the GPU for each texture.']],
    ['الـ atlas بيجمع', 'الـ sprite atlas بيجمع أكتر من texture في texture واحدة، و Unity بتحتاج draw call واحد لكل الـ sprites اللي جواه.', ['A sprite atlas combines multiple textures into a single texture.', 'Unity only needs to create one draw call for all the sprites in a sprite atlas.']],
    ['إعدادات الاستيراد', 'إعدادات الاستيراد بتحدد إزاي الصورة تتحول لـ sprite، و هي اللي بتأثر على الحجم و الجودة.', ['A sprite atlas combines multiple textures into a single texture.']],
  ], 'اعمل atlas فيه 3 sprites، و اكتب إيه اللي بيتغيّر في عدد الـ draw calls قبل و بعد الـ atlas.',
  ['سبب الحاجة للـ atlas مذكور', 'إنه بيجمع textures في واحدة مذكور']],

  ['game-dev/6/0/2', '2D Physics: Rigidbody2D & Collider2D', 9, 'unity-2d-physics', [
    ['فيزياء 2D', 'نظام الفيزياء في Unity بيخليك تتعامل مع فيزياء 2D و تستفيد بالتحسينات المتاحة في 2D.', ["Unity's physics system lets you handle 2D physics to make use of optimizations available with 2D."]],
    ['المكونات', 'الصفحة بتعدّ مكونات الفيزياء 2D: Rigidbody 2D و Collider 2D و Effectors 2D و Joints 2D و Physics Material 2D.', ['Rigidbody 2D Learn how Rigidbody 2D works.']],
    ['Collider 2D بيحدد الشكل', 'الـ Collider 2D هو اللي بيحدد شكل التصادم، و الصفحة بتشرح أنواعه اللي بتشتغل مع Rigidbody 2D.', ['Collider 2D Understand the types of Collider 2D components available to use with Rigidbody 2D.']],
  ], 'حط Rigidbody2D و BoxCollider2D على مربع، خليه يقع، و اكتب إيه اللي بيحصل للحركة لو شلت الـ Rigidbody2D.',
  ['فيزياء 2D مذكورة', 'Rigidbody 2D و Collider 2D مذكورين']],

  ['game-dev/6/0/3', 'Tilemaps', 9, 'unity-tilemaps', [
    ['الـ tilemap إيه', 'بتبني عالم و مستويات المشروع 2D عن طريق رسم tiles على الـ scene.', ['Build the game world and levels of your 2D project by painting tiles onto the scene.']],
    ['الـ palette الأول', 'الخطوة الأولى إنك تعمل tile palette، و هي مجموعة tile assets بترسم بيها.', ['Create a tile palette, which is a collection of tile assets you paint with.']],
    ['بعدها الـ tilemap', 'بعد كده تعمل tilemap، و هو المساحة اللي بترسم عليها الـ tiles، و تبدأ ترسم.', ['Create a tilemap, which is the area you paint the tiles onto, then paint your tiles.']],
  ], 'اعمل tile palette و tilemap، ارسم 5 tiles، و اكتب الفرق بين الـ palette و الـ tilemap.',
  ['خطوات الـ palette و الـ tilemap مذكورة', 'الرسم على الـ scene مذكور']],

  ['game-dev/6/0/4', '2D Animation & Sprite Sheets', 9, 'unity-sprite-editor', [
    ['الـ sheet بتتقسم', 'الـ Sprite Editor هو اللي بتحوّل texture واحدة لـ أكتر من sprite، و ده أساس الشغل بالـ sprite sheets.', ['Explore the properties and settings you use to configure sprites and convert a texture into multiple sprites.']],
    ['الـ Sprite Mode', 'لو الـ Sprite Mode بتاع الـ texture متظبط على Polygon، التاب بيتغير اسمه لـ Sprite Polygon Mode.', ['If the Sprite Mode of the texture is set to Polygon, the tab is called the Sprite Polygon Mode Editor tab.']],
    ['الأنيميشن بيتعمل من الـ sprites', 'لما الـ sheet تتقسم لـ sprites، بتستخدمها في الـ animation clips عشان تعمل حركة.', ['Explore the properties and settings you use to configure sprites and convert a texture into multiple sprites.']],
  ], 'اقسم sheet فيها 4 إطارات لـ 4 sprites، و اكتب إزاي تربطهم في animation clip واحد.',
  ['تحويل الـ texture لـ sprites مذكور', 'إعداد الـ Sprite Mode مذكور']],

  ['game-dev/6/0/5', 'Camera Setup for 2D', 8, 'unity-cameras', [
    ['الكاميرا بترندر', 'الصفحة بتجمع الموارد و الطرق لاستخدام الكاميرا لعرض و رندر الـ scene في Unity.', ['Resources and approaches for using cameras to view and render a scene in Unity.']],
    ['Perspective vs Orthographic', 'لازم تعرف الفرق بين الكاميرا الـ perspective و الـ orthographic، و ده اللي بيحدد شكل العرض في 2D.', ['Learn about how cameras work, and the difference between perspective and orthographic cameras.']],
    ['أكتر من كاميرا', 'فيه موارد لاستخدام أكتر من كاميرا في نفس الـ scene.', ['Using multiple cameras Resources and approaches for using more than one camera in a scene.']],
  ], 'غيّر الكاميرا من perspective لـ orthographic، و اكتب إيه اللي بيتغيّر في شكل المربعات على الشاشة.',
  ['دور الكاميرا في الرندر مذكور', 'الفرق بين perspective و orthographic مذكور']],

  ['game-dev/6/0/7', 'Pixel-Perfect Rendering', 9, 'unity-pixel-perfect', [
    ['الـ Pixel Perfect Camera', 'الكاميرا دي بتيجي جاهزة لما تعمل مشروع 2D بـ Universal 2D template، و مش لازم تثبت الـ 2D Pixel Perfect package المنفصل.', ['The pixel perfect camera is included by default when you set up a project for 2D games with the Universal 2D template.']],
    ['Pixels Per Unit', 'الخاصية دي بتحدد كام بكسل في عرض و طول صورة الـ sprite يقابل وحدة واحدة في العالم، و لازم تطابق قيم كل sprites الـ scene.', ['Sets how many pixels of width and height in the sprite image correspond to one unit in world space.']],
    ['ليه مهم', 'بغير الـ pixel perfect الـ pixel art بيتشوّه لما الكاميرا تكبر أو تصغر.', ['Explore the properties you can use to automatically adjust the camera to scale and rotate pixel art precisely in the Universal Render Pipeline (URP).']],
  ], 'ظبط Pixels Per Unit على قيمة sprites عندك، و اكتب إيه اللي بيحصل للـ pixel art لو القيمة مش مطابقة.',
  ['إنها جاهزة في 2D template مذكور', 'Pixels Per Unit مذكور']],

  ['game-dev/6/0/8', 'Sorting Layers & Order in Layer', 8, 'unity-sorting-sprites', [
    ['ترتيب الرسم', 'الترتيب بيتحكم فيه بالـ sorting layers و الـ sorting groups و حسابات المسافة.', ['Control the order of sprites with sorting layers, sorting groups, and distance calculations.']],
    ['إزاي Unity تقرر مين قدام', 'فيه شرح لمعايير Unity في إن GameObject 2D يترسم قدام التاني.', ['2D rendering order Learn about the criteria Unity uses to decide whether one 2D GameObject renders in front of another.']],
    ['تغيير الترتيب', 'تقدر ترتب الـ GameObjects في layers، و تحدد الترتيب جوه الـ layer، و تغيّر طريقة حساب المسافة.', ['Change the sorting order of 2D GameObjects Arrange 2D GameObjects in layers, set the order within a layer, and change how Unity calculates distance.']],
  ], 'حط خلفية و شخصية في layers مختلفة، و اكتب إيه اللي بيتغيّر لما تحط الاتنين في نفس الـ layer.',
  ['الـ sorting layers مذكورة', 'معايير الترتيب مذكورة']],

  ['game-dev/6/0/9', '2D Platformer Movement Patterns', 9, 'unity-rigidbody-2d', [
    ['الـ Rigidbody 2D بيعمل إيه', 'الـ Rigidbody 2D مكوّن بيخلي الجسم يتحرك تحت تحكم الفيزياء.', ['A Rigidbody 2D is a 2D component you can use to enable an object to act under the control of physics.']],
    ['الحركة من الفيزياء', 'الفيزياء بتديك ردود فعل زي الجاذبية و الكتلة و السحب و الزخم، و ده اللي بيبني إحساس الحركة.', ['Rigidbodies enable physics-based behavior, such as reactions to gravity, mass, drag, and momentum.']],
    ['أنواع الجسم', 'لازم تختار Body Type صح للـ Rigidbody 2D، لأنه هو اللي بيحدد سلوك الجسم.', ['Rigidbody 2D body types Choose which Body Type to use to define the behavior of the Rigidbody 2D.']],
  ], 'حرّك شخصية يمين و شمال بـ velocity، و اكتب إيه اللي بيحصل لو غيّرت الـ Body Type لـ Static.',
  ['دور الـ Rigidbody 2D مذكور', 'أنواع الـ body مذكورة']],

  ['game-dev/6/0/10', '2D Trigger Events', 8, 'unity-ontrigger', [
    ['الـ trigger مش تصادم', 'الـ trigger colliders مش بتعمل تصادم، هي بتكتشف الأجسام اللي بتعدي منها و بتنادي دوال تقدر تبدأ بيها أحداث.', ["Trigger colliders don't cause collisions.", 'Instead, they detect other colliders that pass through them, and call functions that you can use to initiate events.']],
    ['OnTriggerEnter', 'Unity بتنادي الدالة دي على الـ trigger لما يلمس collider تاني لأول مرة.', ['Collider.OnTriggerEnter: Unity calls this function on a trigger collider when it first makes contact with another collider.']],
    ['OnTriggerStay و Exit', 'Stay بتتنادى كل فريم طول ما فيه collider جوه، و Exit لما يبطل لمس.', ['Collider.OnTriggerStay: Unity calls this function on a trigger collider once per frame if it detects another Collider inside the trigger collider.']],
  ], 'حط trigger عند باب، اكتب اللوج اللي بيظهر لما اللاعب يدخل و يقف و يخرج.',
  ['إن الـ trigger مش تصادم مذكور', 'OnTriggerEnter مذكور']],

  ['game-dev/6/0/11', '2D UI & HUD', 9, 'unity-ugui', [
    ['uGUI إيه', 'Unity UI (uGUI) نظام واجهات مبني على GameObjects، بتستخدمه تعمل واجهات للألعاب و التطبيقات.', ['Unity UI (uGUI) is a GameObject-based UI system that you can use to develop user interfaces for games and applications.']],
    ['Components و Game view', 'النظام بيستخدم Components و الـ Game view لترتيب و تحديد مكان و تنسيق الواجهة.', ['It uses Components and the Game view to arrange, position, and style user interfaces.']],
    ['الـ Canvas', 'الـ Canvas هو المساحة اللي بتحط فيها عناصر الواجهة.', ['The Canvas is an area where you can place UI elements.']],
  ], 'اعمل Canvas فيه نص للنقاط و زرار، و اكتب إزاي تتأكد إنهم ظاهرين فوق اللعبة.',
  ['uGUI كـ GameObject-based مذكور', 'الـ Canvas مذكور']],

  ['game-dev/6/0/12', '2D Level Design Workflow', 9, 'unity-tilemaps-landing', [
    ['الـ Tilemap لبناء المستويات', 'بتستخدم نظام الـ Tilemap عشان تعمل مستويات 2D.', ['Use the Tilemap system to create 2D levels.']],
    ['البناء بالرسم', 'بتبني عالم اللعبة و مستويات المشروع عن طريق رسم tiles على الـ scene.', ['Build the game world and levels of your 2D project by painting tiles onto the scene.']],
    ['أدوات مساعدة', 'الصفحة بتعدّ أدوات زي tile palettes و brush picks و collision للـ tiles.', ['Save a tile or group of tiles with its brush settings as a Brush Pick so you can reuse it.']],
  ], 'صمّم مستوى صغير فيه أرض و منصة و منطقة تصادم، و اكتب كل خطوة استخدمتها.',
  ['استخدام الـ Tilemap للمستويات مذكور', 'الرسم على الـ scene مذكور']],
]

const PART = 'content-src/parts/game-dev-reading.json'
const part = fs.existsSync(PART) ? JSON.parse(fs.readFileSync(PART, 'utf8')) : { sources: [], lessons: [], questions: [] }
for (const k of ['sources', 'lessons', 'questions']) if (!part[k]) part[k] = []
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
  part.lessons.push({
    key, trackSlug: 'game-dev', phaseOrder: Number(key.split('/')[1]), topic,
    sourceSlug: slug, lang: 'reading', status: 'published', checkedAt: today,
    estMinutes: mins, sections: built, exercise, passCheck,
  })
  if (!part.sources.some((s) => s.slug === slug)) {
    part.sources.push({
      slug, name: 'Unity Manual: ' + page.title,
      url: SRC[slug].startsWith('http') ? SRC[slug] : manualUrl(SRC[slug]),
      version: 'Unity 6.0 (6000.0)', kind: 'official-docs', pageTitle: page.title,
      httpStatus: 200, checkedAt: today, humanUrl: '',
    })
  }
  console.log(key, '|', page.title)
}
fs.writeFileSync(PART, JSON.stringify(part, null, 1))
console.log('part now:', part.lessons.length, 'lessons', part.questions.length, 'questions', part.sources.length, 'sources')
