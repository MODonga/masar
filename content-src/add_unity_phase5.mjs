// game-dev phase 5 (Game Engine Fundamentals): 13 reading lessons from the Unity 6.0 Manual.
// Every quote is cut out of the live page text the verifier fetches. Idempotent per key.
import fs from 'node:fs'
import { manualUrl, fetchPage, matcher } from './unity_lib.mjs'

const SRC = {
  'unity-managing-update-order': 'managing-update-order',
  'unity-scenes': 'working-with-scenes',
  'unity-working-with-gameobjects': 'working-with-gameobjects',
  'unity-transforms': 'class-Transform',
  'unity-monobehaviour': 'class-MonoBehaviour',
  'unity-time-and-frame-rate': 'managing-time-and-frame-rate',
  'unity-prefabs-introduction': 'prefabs-introduction',
  'unity-input-manager': 'class-InputManager',
  'unity-asset-metadata': 'AssetMetadata',
  'unity-collision-layers': 'physics-optimization-cpu-collision-layers',
  'unity-build-profiles': 'build-profiles',
  'unity-csharp-debugging': 'managed-code-debugging',
}

const SPEC = [
  ['game-dev/5/0/0', 'What a Game Engine Does', 8, 'unity-managing-update-order', [
    ['المحرك بيلف في حلقة',
     'أي تطبيق Unity بيشتغل في loop: المحرك بيعيد باستمرار إنه يقرا الإدخال، يحدّث حالة اللعبة، و يرسم الفريم. الحلقة دي اسمها الـ game loop أو الـ Player loop.',
     ['Unity runtime applications run in a loop, where the engine repeatedly processes input, updates game state, and renders frames.']],
    ['انت بتوصل للحلقة إزاي',
     'الطريقة التقليدية إنك تكتب MonoBehaviour، و المحرك بينده على event functions بتاعتك جوه الحلقة، فبتقدر تحدّث الـ GameObjects كل فريم أو ترد على حدث معين.',
     ['Traditional component-based Unity projects use MonoBehaviour script components to hook into the Player loop through a series of built-in callbacks called event functions, which provide the opportunity to update your GameObjects every frame, or in response to specific events.']],
    ['ليه ترتيب التنفيذ يهمك',
     'معرفة الترتيب بتخليك تظبط و تعمل optimize: مثلاً عايز شغل تحضيري يحصل قبل أول فريم، أو سكربت بيدير محرك عربية يشتغل قبل اللي بيدير الستيرنج.',
     ['For example, you might need to ensure some setup work always happens before the first frame update, or that scripts controlling the engine of a vehicle always run before those that control its steering.']],
  ],
  'اكتب في نص صفحة إيه اللي المحرك بيعمله في كل لفة من الـ Player loop، و استخدم مثالين من عندك لترتيب تنفيذ محتاجينه.',
  ['الـ loop و مكوناتها مذكورة', 'الـ event functions كطريقة للوصول للحلقة مذكورة', 'مثال ترتيب تنفيذ مذكور']],

  ['game-dev/5/0/1', 'Scenes & the Editor Workflow', 8, 'unity-scenes', [
    ['الـ scene بتجمع إيه',
     'الـ scene هي الوحدة اللي بتجمع و تنظّم كل محتوى المشروع: مستوى واحد، شاشة قائمة، أو عالم لعبة كامل.',
     ['Use scenes to assemble and organize all the content of your project.']],
    ['كل scene لوحدها',
     'كل scene فيها مجموعة الـ GameObjects بتاعتها، يعني المحتوى مش مشترك بينهم تلقائيًا.',
     ['Each scene contains its own collection of GameObjects.']],
    ['الـ scene بتديك الهيكل',
     'سواء بتبني مستوى واحد أو شاشة قائمة أو عالم كامل، الـ scenes هي اللي بتديك الهيكل اللي تنظّم و تدير بيه المحتوى.',
     ["Whether you're building a single level, a menu screen, or an entire game world, scenes provide the structure to organize and manage your content effectively."]],
  ],
  'اعمل scene فيها كاميرا و ضوء و مكعب، احفظها، و اعمل scene تانية فيها نفس الحاجة — و اكتب إيه اللي بيتكرر و إيه اللي لازم يبقى prefab بدل التكرار.',
  ['فكرة إن الـ scene بتجمع المحتوى مذكورة', 'إن كل scene ليها GameObjects خاصة بيها مذكور']],

  ['game-dev/5/0/2', 'GameObjects & Components', 9, 'unity-working-with-gameobjects', [
    ['الـ GameObject هو الوحدة الأساسية',
     'الـ GameObjects هي البلوكات الأساسية في أي مشروع Unity: كل حاجة بتتعامل معاها في الـ scene هي GameObject، من الشخصيات و البيئة للكاميرات و الأضواء.',
     ['GameObjects are the essential building blocks of any Unity project.',
      'Everything you interact with in a Unity scene is a GameObject, from characters and environments, to cameras and lights.']],
    ['الـ GameObject وعاء',
     'الـ GameObject نفسه بسيط: وعاء بتضيف عليه components عشان تحوّله للعنصر اللي انت عايزه.',
     ['GameObjects are simple containers that you add components to, to transform them into the elements of your application.']],
    ['السلوك جاي من الـ components',
     'السلوك و الشكل مش جوه الـ GameObject، لكن في الـ components اللي بتضيفها: صفحة الصفحة بتقول إنك تضيف و تدير components اللي بتحدد سلوك و وظيفة الـ GameObject.',
     ['Add components to GameObjects Add, create, and manage components that define GameObject behavior and functionality.']],
  ],
  'اعمل GameObject فاضي و ضيف عليه components لحد ما يبقى شخصية بتتحرك و بتتصادم، و اكتب كل component و إيه اللي جابه.',
  ['الـ GameObject كبلوك أساسي مذكور', 'إن السلوك من الـ components مذكور']],

  ['game-dev/5/0/3', 'Transforms: Position, Rotation, Scale', 9, 'unity-transforms', [
    ['الـ Transform بيخزّن إيه',
     'الـ Transform بيخزّن Position و Rotation و Scale و حالة الـ parenting للـ GameObject.',
     ["The Transform stores a GameObject's Position, Rotation, Scale and parenting state."]],
    ['مفيش GameObject من غير Transform',
     'كل GameObject لازم يكون عليه Transform: مش تقدر تشيله و لا تعمل GameObject من غيره.',
     ["A GameObject always has a Transform component attached: you can't remove a Transform or create a GameObject without a Transform component."]],
    ['الـ Transform بيحدد الإحداثيات',
     'الـ Transform هو اللي بيحدد Position و Rotation و Scale لكل GameObject في الـ scene.',
     ['The Transform component determines the Position, Rotation, and Scale of each GameObject in the scene.']],
  ],
  'حرّك مكعب على المحور X بمعدل ثابت في Update باستخدام Transform، و اكتب إيه اللي بيحصل للـ Scale و الـ Rotation و انت بتغيّر الـ Position.',
  ['إن الـ Transform بيخزّن Position/Rotation/Scale مذكور', 'إن كل GameObject لازم يكون عليه Transform مذكور']],

  ['game-dev/5/0/4', 'MonoBehaviour Lifecycle', 10, 'unity-monobehaviour', [
    ['MonoBehaviour بتعملك إيه',
     'الكلاس ده هو الإطار اللي بيخليك تربط السكربت بـ GameObject في المحرر، و بيديك hooks على events زي Start و Update.',
     ['The MonoBehaviour class provides the framework that allows you to attach your script to a GameObject in the Unity Editor.',
      'It also provides hooks into useful Events such as Start and Update.']],
    ['السكربت ملف عادي',
     'بتعمل سكربت MonoBehaviour من المحرر، و الملف بيتفتح في محرر كود (Visual Studio افتراضيًا) و انت بتكتب فيه الكلاس اللي بيورث من MonoBehaviour.',
     ['You can create new MonoBehaviour scripts in the Editor as described in Create scripts.']],
    ['المرجع الكامل',
     'كل عضو في MonoBehaviour و تفاصيله التقنية موجودة في مرجع السكربت، و ده اللي ترجعله لما تحتاج حدث مش متأكد منه.',
     ['For a complete reference of every member of the MonoBehaviour class, and its technical details, refer to the MonoBehaviour script reference.']],
  ],
  'اكتب سكربت MonoBehaviour فيه Start و Update و OnDestroy، حط فيه Log في كل واحد، و اكتب ترتيب ظهور اللوجات لما تشغّل و توقف.',
  ['ربط السكربت بالـ GameObject مذكور', 'Start و Update كـ hooks مذكورين']],

  ['game-dev/5/0/5', 'Update vs FixedUpdate', 9, 'unity-time-and-frame-rate', [
    ['فيه نوعين تحديث',
     'الصفحة بتفرّق بين تحديثات كل فريم، اللي بتحصل مرة كل فريم و ترددها بيعتمد على الـ frame rate، و تحديثات ثابتة بتحصل على فاصل زمني ثابت قابل للضبط.',
     ['Per-frame updates Updates which happen once per frame and whose frequency therefore depends on frame rate.',
      'Fixed updates Updates which happen at a configurable fixed time interval.']],
    ['لو غلطت في الحلقة',
     'لو كودك بيغيّر حاجة في حلقة التحديث الغلط، أو مش عامل حساب لتغيّر الوقت، الحركة تطلع سريعة أو بطيئة أو متقطعة بدل ما تكون ناعمة.',
     ["If your code makes changes in the wrong update loop or doesn't allow for variations in time, effects like movement might be too fast, too slow, or jumpy instead of smooth."]],
    ['ليه المحرك بيهتم بالوقت',
     'المحرك بيعمل تحديثات على فواصل زمنية منتظمة عشان يمسك تغيّرات زي مكان الشخصية و الصحة و النقاط.',
     ['Updates occur at regular time intervals to capture changes to character positions, health status, scores, and so on.']],
  ],
  'حرّك جسم بـ Rigidbody في FixedUpdate و حرّك كاميرا في Update، و اكتب إيه اللي بيتغيّر في الحركة لو نقلت حركة الـ Rigidbody لـ Update.',
  ['الفرق بين per-frame و fixed مذكور', 'أثر اختيار الحلقة الغلط مذكور']],

  ['game-dev/5/0/6', 'Prefabs & Instantiation', 9, 'unity-prefabs-introduction', [
    ['الـ prefab بيعمل إيه',
     'الـ prefab بيخليك تعيد استخدام إعداد GameObject في أكتر من مكان في نفس الـ scene أو بين scenes مختلفة، و النظام بيخلي كل النسخ متزامنة: لو غيّرت الـ prefab asset، Unity بتحدّث كل الـ instances.',
     ['You can use prefabs to reuse GameObject configurations in multiple places in a scene or across different scenes in your project.',
      'The prefab system keeps all copies of a GameObject in sync, so when you make changes to a prefab asset, Unity updates all instances of that prefab automatically.']],
    ['الاستخدامات الشائعة',
     'الصفحة بتعدّ أمثلة: أصول بيئية زي شجرة متكررة، NPC بيتكرر بين مستويات، مقذوفات زي قذيفة بتتعمل كل ما تطلق، و شخصية اللاعب اللي بتحطها في بداية كل scene.',
     ['Common uses for prefabs include: Environmental assets: For example, a specific type of tree used multiple times in a level.',
      "Projectiles: For example, a pirate ship's cannon instantiates a cannonball prefab each time it's fired."]],
    ['الـ instantiation وقت التشغيل',
     'الـ prefabs بتفيد كمان لو عايز تعمل GameObjects وقت التشغيل مش موجودة في الـ scene من الأول، زي عناصر أو مؤثرات أو مقذوفات أو NPCs بتظهر أثناء اللعب.',
     ['Prefabs are also useful when you want to instantiate GameObjects at runtime that don\u2019t exist in your scene at the start.']],
  ],
  'اعمل prefab لقذيفة، اعمل منه 10 نسخ وقت التشغيل، غيّر لون الـ prefab asset، و اكتب إيه اللي حصل للنسخ العشرة.',
  ['فكرة التزامن بين النسخ مذكورة', 'الـ instantiation وقت التشغيل مذكور']],

  ['game-dev/5/0/7', 'Input Basics', 8, 'unity-input-manager', [
    ['المدخلات بتتعرف فين',
     'نافذة Input Manager بتخليك تعرّف محاور الإدخال و الأفعال المرتبطة بيها للمشروع، و بتوصلها من Edit > Project Settings ثم Input Manager.',
     ["The Input Manager window allows you to define input axes and their associated actions for your Project."]],
    ['المحور بيديك رقم',
     'المحور الافتراضي (virtual axis) مربوط بكنترول زي زرار أو مفتاح، و لما المستخدم يفعّله المحور بياخد قيمة بين -1 و 1 تقدر تستخدمها في السكربت.',
     ['A virtual axis (plural: axes) is mapped to a control, such as a button or a key. When the user activates the control, the axis receives a value in the range of [-1..1].']],
    ['التحذير المهم',
     'الصفحة بتحذّر إن Input Manager ميزة قديمة و مش منصوح بيها للمشاريع الجديدة، و إن المشاريع الجديدة تستخدم Input System Package.',
     ['Important: Input Manager is a legacy feature and not recommended for new projects. For new projects you should use the Input System Package.']],
  ],
  'اقرا محور أفقي بحيث تتحرك شخصية يمين و شمال، و اكتب إيه اللي بيحصل لما المستخدم يدوس الشمال — و ليه المشاريع الجديدة بتستخدم Input System Package.',
  ['Input Manager كتعريف محاور مذكور', 'تحذير الـ legacy مذكور']],

  ['game-dev/5/0/8', 'Assets, Import & GUIDs', 9, 'unity-asset-metadata', [
    ['الاستيراد بيعمل metadata',
     'أثناء الاستيراد Unity بتعمل metadata عن كل asset: إعدادات الاستيراد و مكان استخدامه في المشروع، و بتدي الـ asset معرّف فريد و بتعمل ملف .meta و بعدين تعالج الـ asset.',
     ['As part of the importing process, Unity creates metadata about any assets you import into your project.',
      'Assigns the asset a unique ID.']],
    ['الـ ID الفريد',
     'الـ ID معرّف داخلي بتستخدمه Unity عشان تقدر تنقل أو تعيد تسمية الـ asset من غير ما تكسر أي حاجة بتشاور عليه.',
     ['This is an ID that Unity uses internally to reference the asset, so that it can move or rename the asset without breaking anything.']],
    ['ملف الـ .meta',
     'Unity بتعمل ملف .meta لكل فولدر و ملف في Assets و بتخزنه في نفس المكان؛ الملف فيه الـ ID و قيم إعدادات الاستيراد، و لو غيّرت الإعدادات بتتكتب فيه و الـ asset بيتعاد استيراده.',
     ["The.meta files contain the unique ID assigned to the asset, and values for all the asset's import settings."]],
  ],
  'غيّر إعداد استيراد صورة، و اكتب إيه اللي بيتغيّر في ملف الـ .meta و إيه اللي مش بيتغيّر — و ليه نقل الـ asset مش بيكسر المراجع.',
  ['الـ ID الفريد مذكور', 'دور ملف الـ .meta مذكور']],

  ['game-dev/5/0/9', 'Time & Delta Time in Unity', 9, 'unity-time-and-frame-rate', [
    ['كلاس Time',
     'كلاس Time فيه خصائص تقرا منها قياسات و إعدادات متعلقة بالوقت، و بعضها تقدر تغيّره.',
     ['The Time class contains properties through which you can get and in some cases set various time-related measurements and settings.']],
    ['الوقت في اللعبة مقابل الوقت الحقيقي',
     'الصفحة بتفصل بين وقت اللعبة و الوقت الحقيقي و العلاقة القابلة للضبط بينهم و أثرها، و بين تقنيات المحرك للتعويض عن تغيّر الوقت و الـ frame rate.',
     ['In-game time and real time The configurable relationship between in-game time and real time and the potential effects.']],
    ['لو مشيت على الفريمات',
     'لو الكود مش عامل حساب لتغيّر الوقت بين الفريمات، الحركة بتطلع أسرع أو أبطأ حسب الجهاز و الحمل، عشان كده بتضرب في الوقت اللي عدّى مش في عدد فريمات.',
     ["If your code makes changes in the wrong update loop or doesn't allow for variations in time, effects like movement might be too fast, too slow, or jumpy instead of smooth."]],
  ],
  'حرّك كائن بسرعة 5 وحدات في الثانية بحيث تكون نفس المسافة على جهاز بطيء و سريع، و اكتب إزاي تعرف إن الحركة بقت مستقلة عن الـ frame rate.',
  ['كلاس Time مذكور', 'العلاقة بين وقت اللعبة و الوقت الحقيقي مذكورة', 'أثر تجاهل تغيّر الوقت مذكور']],

  ['game-dev/5/0/10', 'Tags, Layers & Collision Matrix', 9, 'unity-collision-layers', [
    ['الـ Layer Collision Matrix بتعمل إيه',
     'المصفوفة بتتحكم في تفاعل الأجسام على layers مختلفة جوه محاكاة الفيزياء: انت بتحط الجسم على layer من الـ Inspector و بعدين تحدد قواعد التفاعل بين الـ layers.',
     ['Use the Layer Collision Matrix to control how objects on different layers interact with each other in the physics simulation.',
      'You can assign objects to a layer in their Inspector, and then use the Layer Collision Matrix to define the interaction rules between them.']],
    ['بتقلل الشغل',
     'تحديد التفاعل على مستوى الـ layer بيقلل عدد فحوصات التقاطع و حسابات التصادم اللي بتتحصل كل فريم.',
     ['Defining how objects interact on a layer basis can reduce the number of overlap checks and collision calculations performed each frame.']],
    ['الفايدة على الأداء',
     'الصفحة بتعدّ الفوايد: حمل أقل في الـ broad phase لأن النظام بيتخطى مجموعات كاملة، و كفاءة أعلى في الـ narrow phase لأنه بيركز على التصادمات اللي ليها معنى.',
     ['Reduced broad phase workload: The physics system skips entire groups of objects when calculating potential collisions.']],
  ],
  'حط الرصاص في layer و الأعداء في layer، اقفل التفاعل بينهم في المصفوفة، و اكتب إزاي تتأكد إنهم بقوا مش بيتصادموا من غير ما تشيل الـ colliders.',
  ['دور المصفوفة مذكور', 'أثر الـ layer-based filtering على الأداء مذكور']],

  ['game-dev/5/0/11', 'Building & Running a Scene', 8, 'unity-build-profiles', [
    ['الـ build profile إيه',
     'الـ build profile مجموعة إعدادات بتستخدمها لبناء التطبيق على منصة معينة؛ و نافذة Build Profiles بتخليك تعمل أكتر من profile لكل منصة، بإعدادات مختلفة للـ release و التطوير.',
     ['A build profile is a set of configuration settings you can use to build your application on a particular platform.',
      'Use the Build Profiles window to create multiple build profiles for each platform you work on, saving different configurations for release and development builds.']],
    ['توصلها منين',
     'من قائمة File > Build Profiles.',
     ['Navigate to File > Build Profiles to access the Build Profiles window.']],
    ['ليه أكتر من profile',
     'الـ build profiles بتخليك تحفظ أكتر من إعداد بناء مستقل، و بتتقدر تحدد scenes معينة لكل profile، و بتتحفظ كـ asset جاهز للـ version control.',
     ['Build profiles allow you to save multiple independent build configurations.']],
  ],
  'اعمل build profile للـ release و profile تاني للتطوير، اكتب الفرق بينهم في الـ scenes و الإعدادات، و اكتب إزاي تعمل build من كل واحد.',
  ['تعريف الـ build profile مذكور', 'مكان النافذة مذكور']],

  ['game-dev/5/0/12', 'Debugging in the Editor', 9, 'unity-csharp-debugging', [
    ['الـ debugger بيعمل إيه',
     'الـ debugger بيخليك تفحص الكود المصدري و التطبيق شغال: بتوقف التنفيذ، تشوف المتغيرات، و تتحرك سطر سطر.',
     ['You can use a debugger to inspect your source code while your application is running.',
      'Although these code editors vary slightly in the debugging features they support, they all provide basic functionality such as break points, single stepping, and variable inspection.']],
    ['الـ breakpoint',
     'الـ breakpoint نقطة بتحددها في الكود عشان التنفيذ يقف عندها، و انت واقف تقدر تشوف محتوى المتغيرات خطوة بخطوة.',
     ['Breakpoints allow you to specify points in your code where you want to pause its execution.']],
    ['بيشتغل فين',
     'الـ debugging للكود بيعمل على كل المنصات ما عدا Web، و بيشتغل مع الـ Mono و الـ IL2CPP scripting backends.',
     ['Managed code debugging in Unity works on all platforms except Web. It works with both the Mono and IL2CPP scripting backends.']],
  ],
  'حط breakpoint في Update، شغّل الـ Play Mode، اكتب قيمة متغير قبل و بعد سطر معين، و اكتب إيه اللي بيحصل للمحرر و انت واقف على الـ breakpoint.',
  ['فايدة الـ debugger مذكورة', 'الـ breakpoints مذكورة', 'الاستثناء (Web) مذكور']],
]

const PART = 'content-src/parts/game-dev-reading.json'
const part = fs.existsSync(PART) ? JSON.parse(fs.readFileSync(PART, 'utf8')) : { sources: [], lessons: [], questions: [] }
for (const k of ['sources', 'lessons', 'questions']) if (!part[k]) part[k] = []
const today = '2026-12-10'
const keys = new Set(SPEC.map((x) => x[0]))
part.lessons = part.lessons.filter((l) => !keys.has(l.key))
part.questions = part.questions.filter((q) => !keys.has(q.lessonKey))

const pages = {}
for (const [, , , slug] of SPEC) if (!pages[slug]) pages[slug] = await fetchPage(manualUrl(SRC[slug]))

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
      slug, name: 'Unity Manual: ' + page.title, url: manualUrl(SRC[slug]),
      version: 'Unity 6.0 (6000.0)', kind: 'official-docs', pageTitle: page.title,
      httpStatus: 200, checkedAt: today, humanUrl: '',
    })
  }
  for (const sec of built) for (const x of sec.quotes) console.log(key, '|', JSON.stringify(x).slice(0, 90))
}

const Q = (key, i, prompt, options, correct, why) => part.questions.push({
  id: `${key}#q${i}`, lessonKey: key, phaseKey: key.split('/').slice(0, 2).join('/'),
  kind: 'concept', prompt, options, correctIndex: correct, why,
})
const QS = [
  ['game-dev/5/0/0', 'المحرك بيلف في حلقة بتعمل إيه؟', ['بتقرا إدخال و تحدّث الحالة و ترسم فريم', 'بتعمل build', 'بتستورد assets', 'بتفتح المحرر'], 0],
  ['game-dev/5/0/0', 'انت بتوصل لحلقة اللعبة إزاي في المشاريع التقليدية؟', ['بـ event functions في MonoBehaviour', 'بـ shader', 'بـ prefab', 'بـ scene'], 0],
  ['game-dev/5/0/1', 'كل scene فيها إيه؟', ['مجموعة الـ GameObjects بتاعتها', 'كل الـ prefabs', 'كل السكربتات', 'إعدادات الـ build'], 0],
  ['game-dev/5/0/1', 'الـ scene بتفيد في إيه؟', ['تجميع و تنظيم محتوى المشروع', 'ضغط الصور', 'إدارة الحسابات', 'تسريع الفيزياء'], 0],
  ['game-dev/5/0/2', 'الـ GameObject بيعمل إيه؟', ['وعاء بتضيف عليه components', 'بيدير الـ scene', 'بيحفظ الملفات', 'بيصنع الشيدر'], 0],
  ['game-dev/5/0/2', 'سلوك الـ GameObject جاي منين؟', ['من الـ components اللي عليه', 'من اسمه', 'من الـ layer', 'من الـ tag'], 0],
  ['game-dev/5/0/3', 'الـ Transform بيخزّن إيه؟', ['Position و Rotation و Scale و الـ parenting', 'الصحة و النقاط', 'الـ layer و الـ tag', 'إعدادات الاستيراد'], 0],
  ['game-dev/5/0/3', 'ينفع تعمل GameObject من غير Transform؟', ['لأ، كل GameObject لازم يكون عليه Transform', 'أيوة دايمًا', 'أيوة لو static', 'أيوة لو prefab'], 0],
  ['game-dev/5/0/4', 'MonoBehaviour بيديك إيه؟', ['hooks على events زي Start و Update', 'محرك فيزياء', 'محرر كود', 'نظام build'], 0],
  ['game-dev/5/0/4', 'بتعمل سكربت MonoBehaviour فين؟', ['من المحرر و بيتفتح في محرر كود', 'من المتصفح', 'من الـ build', 'من الـ prefab'], 0],
  ['game-dev/5/0/5', 'تحديثات الـ FixedUpdate بتحصل إمتى؟', ['على فاصل زمني ثابت قابل للضبط', 'مرة كل فريم', 'مرة كل ثانية بالظبط', 'وقت الـ build'], 0],
  ['game-dev/5/0/5', 'لو حرّكت Rigidbody في Update بدل FixedUpdate، إيه الخطر؟', ['الحركة تطلع غير مستقرة مع تغيّر الـ frame rate', 'الكود ما يشتغلش', 'المحرر يقفل', 'الـ prefab يتكسر'], 0],
  ['game-dev/5/0/6', 'الـ prefab بيفيد في إيه؟', ['إعادة استخدام إعداد GameObject في أماكن متعددة', 'ضغط الـ textures', 'إدارة الـ scenes', 'تسجيل الإدخال'], 0],
  ['game-dev/5/0/6', 'لو غيّرت الـ prefab asset، إيه اللي يحصل للنسخ؟', ['Unity بتحدّث كل الـ instances', 'لازم تحدّثهم بإيدك', 'النسخ تتمسح', 'النسخ تبقى prefabs جديدة'], 0],
  ['game-dev/5/0/7', 'المحور الافتراضي في Input Manager بياخد قيم في أنهي مدى؟', ['من -1 لـ 1', 'من 0 لـ 100', 'من 0 لـ 1 بس', 'من -100 لـ 100'], 0],
  ['game-dev/5/0/7', 'Input Manager مناسب للمشاريع الجديدة؟', ['لأ، legacy و بينصحوا بـ Input System Package', 'أيوة، هو الموصى بيه', 'أيوة لو 2D بس', 'أيوة لو multiplayer'], 0],
  ['game-dev/5/0/8', 'Unity بتعمل إيه لما تستورد asset؟', ['بتديه ID فريد و تعمل .meta و تعالجه', 'بتضغطه و تمسحه', 'بتعمله prefab', 'بتعمله scene'], 0],
  ['game-dev/5/0/8', 'ملف الـ .meta فيه إيه؟', ['الـ ID الفريد و إعدادات الاستيراد', 'الكود المصدري', 'الـ scene', 'الـ build settings'], 0],
  ['game-dev/5/0/9', 'ليه بتضرب الحركة في deltaTime؟', ['عشان تبقى مستقلة عن الـ frame rate', 'عشان تسرّع اللعبة', 'عشان توفر ذاكرة', 'عشان تظبط الـ layer'], 0],
  ['game-dev/5/0/9', 'كلاس Time بيديك إيه؟', ['قياسات و إعدادات متعلقة بالوقت', 'إعدادات الـ build', 'إعدادات الـ prefabs', 'إعدادات الـ input'], 0],
  ['game-dev/5/0/10', 'الـ Layer Collision Matrix بتتحكم في إيه؟', ['تفاعل الأجسام على layers مختلفة في الفيزياء', 'ترتيب الرسم', 'سرعة الـ animation', 'حجم الـ build'], 0],
  ['game-dev/5/0/10', 'إيه فايدة قواعد الـ layers على الأداء؟', ['بتقلل فحوصات التقاطع و حسابات التصادم', 'بتزود عدد التصادمات', 'بتشيل الحاجة للـ colliders', 'بتلغي الفيزياء'], 0],
  ['game-dev/5/0/11', 'الـ build profile إيه؟', ['مجموعة إعدادات لبناء التطبيق على منصة معينة', 'ملف scene', 'نوع prefab', 'سكربت إدخال'], 0],
  ['game-dev/5/0/11', 'توصل لنافذة Build Profiles منين؟', ['File > Build Profiles', 'Edit > Preferences', 'Window > Package Manager', 'Assets > Import'], 0],
  ['game-dev/5/0/12', 'الـ breakpoint بتعمل إيه؟', ['توقف التنفيذ عند نقطة في الكود', 'تحذف السطر', 'تسرّع الـ build', 'تغيّر الـ layer'], 0],
  ['game-dev/5/0/12', 'الـ C# debugging بيشتغل على أنهي منصات؟', ['كل المنصات ما عدا Web', 'Web بس', 'Windows بس', 'مافيش منصة'], 0],
]
const QX = [
  ['game-dev/5/0/0', 'ليه ترتيب التنفيذ مهم؟', ['عشان تضمن شغل تحضيري قبل أول فريم و ترتيب صح بين السكربتات', 'عشان تحفظ الـ scene', 'عشان تصدّر الـ build', 'عشان تضيف layer'], 0],
  ['game-dev/5/0/1', 'الـ scene الواحدة بتغطي إيه؟', ['مستوى أو شاشة قائمة أو عالم كامل', 'المشروع كله', 'الـ prefabs بس', 'إعدادات الـ build'], 0],
  ['game-dev/5/0/2', 'الـ GameObject لوحده بيعمل سلوك؟', ['لأ، السلوك من الـ components اللي بتضيفها', 'أيوة، من اسمه', 'أيوة، من الـ tag', 'أيوة، من الـ layer'], 0],
  ['game-dev/5/0/3', 'بتغيّر مكان الجسم في السكربت منين؟', ['من الـ Transform', 'من الـ Collider', 'من الـ Prefab', 'من الـ Tag'], 0],
  ['game-dev/5/0/4', 'MonoBehaviour بيسمح لك تربط السكربت بإيه؟', ['GameObject في المحرر', 'build profile', 'layer', 'prefab asset بس'], 0],
  ['game-dev/5/0/5', 'تحديثات كل فريم ترددها بيعتمد على إيه؟', ['الـ frame rate', 'الـ layer', 'عدد الـ scenes', 'حجم الـ build'], 0],
  ['game-dev/5/0/6', 'إمتى تحتاج تعمل GameObject وقت التشغيل؟', ['لما تعمل مقذوفات أو عناصر أو NPCs مش موجودة في الـ scene', 'لما تحفظ الـ scene', 'لما تعمل build', 'لما تغيّر الـ layer'], 0],
  ['game-dev/5/0/7', 'المحور الافتراضي مربوط بإيه؟', ['كنترول زي زرار أو مفتاح', 'كلاس MonoBehaviour', 'ملف .meta', 'layer'], 0],
  ['game-dev/5/0/8', 'لو نقلت أو غيّرت اسم asset، ليه المراجع مش بتتكسر؟', ['لأن Unity بتستخدم الـ ID الفريد', 'لأن الاسم بيتحفظ في الكود', 'لأن الـ scene بتتحفظ من جديد', 'لأن الـ layer بيتغيّر'], 0],
  ['game-dev/5/0/9', 'لو شغّلت نفس اللعبة على جهاز أسرع، إيه اللي بيحصل لو الحركة مش معتمدة على الوقت؟', ['الحركة تبقى أسرع', 'الحركة تقف', 'الكود ما يشتغلش', 'الـ scene تتغيّر'], 0],
  ['game-dev/5/0/10', 'قبل ما تستخدم Layer Collision Matrix لازم تعمل إيه؟', ['تعرّف layers و تحط الأجسام عليها', 'تعمل build', 'تعمل prefab', 'تغيّر الـ shader'], 0],
  ['game-dev/5/0/11', 'الـ build profile بيتحفظ كإيه؟', ['asset جاهز للـ version control', 'ملف .meta', 'scene', 'prefab'], 0],
  ['game-dev/5/0/12', 'قبل ما تبدأ debug في المحرر لازم تظبط إيه؟', ['Code Optimization mode على Debug Mode', 'الـ layer', 'الـ prefab', 'الـ build profile'], 0],
]
for (const q of QX) QS.push(q)

for (const [key, prompt, options, correct] of QS) {
  const n = part.questions.filter((x) => x.lessonKey === key).length + 1
  Q(key, n, prompt, options, correct, 'الصفحة المصدر بتقول كده.')
}

fs.writeFileSync(PART, JSON.stringify(part, null, 1))
console.log('part now:', part.lessons.length, 'lessons', part.questions.length, 'questions', part.sources.length, 'sources')
