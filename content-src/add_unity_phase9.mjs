// game-dev phase 9 (AI for Games): reading lessons from the AI Navigation package and Unity Manual.
import fs from 'node:fs'
import { fetchPage, matcher } from './unity_lib.mjs'

const NAV = 'https://docs.unity3d.com/Packages/com.unity.ai.navigation@2.0/manual/'
const SRC = {
  'unity-nav-inner-workings': [NAV + 'NavInnerWorkings.html', 'AI Navigation 2.0.17'],
  'unity-nav-bake': [NAV + 'CreateNavMesh.html', 'AI Navigation 2.0.17'],
  'unity-nav-move': [NAV + 'NavMoveToDestination.html', 'AI Navigation 2.0.17'],
  'unity-nav-patrol': [NAV + 'NavAgentPatrol.html', 'AI Navigation 2.0.17'],
  'unity-nav-set-destination': ['https://docs.unity3d.com/6000.0/Documentation/ScriptReference/AI.NavMeshAgent.SetDestination.html', 'Unity 6.0 (6000.0)'],
  'unity-nav-link': [NAV + 'CreateNavMeshLink.html', 'AI Navigation 2.0.17'],
  'unity-nav-obstacle': [NAV + 'AboutObstacles.html', 'AI Navigation 2.0.17'],
  'unity-state-machine': ['https://docs.unity3d.com/6000.0/Documentation/Manual/StateMachineBasics.html', 'Unity 6.0 (6000.0)'],
  'unity-behavior': ['https://docs.unity3d.com/Packages/com.unity.behavior@1.0/manual/index.html', 'Behavior 1.0'],
  'unity-overlap-sphere': ['https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Physics.OverlapSphere.html', 'Unity 6.0 (6000.0)'],
  'unity-nav-areas': [NAV + 'AreasAndCosts.html', 'AI Navigation 2.0.17'],
  'unity-nav-mixing': [NAV + 'MixingComponents.html', 'AI Navigation 2.0.17'],
  'unity-nav-overlay': [NAV + 'NavigationOverlay.html', 'AI Navigation 2.0.17'],
}

const SPEC = [
  ['game-dev/9/0/0', 'AI in Games: Reactive vs Planned', 9, 'unity-nav-inner-workings', [
    ['مشكلتين لازم تحلهم', 'عشان تحرك شخصية بذكاء، عندك مشكلتين: إزاي تفكر في الـ level عشان تلاقي الـ destination، و إزاي تتحرك لها فعليًا.', ['When you want to intelligently move characters in your game (or agents as they are called in AI circles), you have to solve two problems: how to reason about the level to find the destination, then how to move there.']],
    ['الـ global planning', 'التخطيط البعيد (global) هو اللي بيدور على الـ corridor في العالم كله، و هو تشغيل غالي بياخد معالجة و ذاكرة.', ['Global navigation is used to find the corridor across the world.']],
    ['الـ local reaction', 'التصرف المحلي (local) بيحدد إزاي تتحرك ناحية أقرب corner من غير ما تخبط في agents أو أجسام متحركة.', ['Local navigation tries to figure out how to efficiently move towards the next corner without colliding with other agents or moving objects.']],
  ], 'اكتب مثال من لعبة تعرفها: أنهي قرار فيها planned و أنهي قرار reactive، و ليه.',
  ['المشكلتين مذكورين', 'الفرق بين global و local مذكور']],

  ['game-dev/9/0/1', 'NavMesh Baking', 9, 'unity-nav-bake', [
    ['الـ NavMesh بيعمل إيه', 'بتعمل NavMesh عشان تحدد المساحة اللي الشخصية تقدر تتحرك فيها بذكاء.', ['You need to create a NavMesh to define an area of your scene within which a character can navigate intelligently.']],
    ['بتبنه إزاي', 'بتضيف NavMesh Surface على الـ geometry، تظبط الإعدادات، و تدوس Bake.', ['Select the scene geometry where you want to add the NavMesh.']],
    ['الـ bake بيتكرر', 'كل ما تغيّر الـ geometry أو الـ modifiers أو إعدادات الـ surface أو نوع الـ agent، تعيد الـ bake.', ['You can bake the NavMesh again to update it each time you make changes to either the scene geometry, the NavMesh modifiers, the properties of the NavMesh Surface component, or the settings of the selected agent type.']],
  ], 'اعمل bake لـ scene فيها سلم و سور، و اكتب إيه اللي اتغير في الـ NavMesh بعد ما عدلت السور.',
  ['خطوة الـ bake مذكورة', 'إعادة الـ bake بعد التغيير مذكورة']],

  ['game-dev/9/0/2', 'NavMeshAgent Movement', 9, 'unity-nav-move', [
    ['الحركة بأمر واحد', 'بتأمر الـ agent يحسب path بمجرد إنك تحط الـ destination في خاصية NavMeshAgent.destination.', ['You can tell an agent to start calculating a path simply by setting the NavMeshAgent.destination property with the point you want the agent to move to.']],
    ['بعد الحساب', 'أول ما الحساب يخلص، الـ agent بيمشي على الـ path لوحده لحد ما يوصل.', ['As soon as the calculation is finished, the agent will automatically move along the path until it reaches its destination.']],
    ['شرط السكربت', 'السكربت بيفترض إنك ضفت و ظبطت الـ NavMeshAgent من المحرر.', ['Note that the script assumes you have already added and configured the NavMeshAgent component from the editor.']],
  ], 'حط agent على cylinder و هدف على sphere، شغّل المشهد، و اكتب إيه اللي حصل في الـ Console.',
  ['طريقة بدء الحركة مذكورة', 'شرط وجود الـ component مذكور']],

  ['game-dev/9/0/3', 'Patrol & Waypoints', 9, 'unity-nav-patrol', [
    ['الـ patrol إيه', 'كتير من الألعاب فيها NPCs بتلف المنطقة لوحدها في دورية.', ['Many games feature NPCs that patrol automatically around the playing area.']],
    ['ليه مش أقصر path', 'لو استخدمت أقصر مسار بين نقطتين بس، الدوريات تبقى محدودة و متوقعة.', ['merely using the shortest path between two points makes for a limited and predictable patrol route']],
    ['الحل', 'بتحدد نقاط مهمة الـ NPC يعدي عليها و تمشي عليها بترتيب معين، زي المفترقات و الأركان في maze.', ['You can get a more convincing patrol pattern by keeping a set of key points that are “useful” for the NPC to pass through and visiting them in some kind of sequence.']],
  ], 'حط 4 نقاط patrol في مربع، شغّل الـ agent، و اكتب إزاي بيتصرف عند كل نقطة.',
  ['فكرة الـ patrol مذكورة', 'سبب اختيار النقاط مذكور']],

  ['game-dev/9/0/4', 'Chase & Flee Behaviors', 9, 'unity-nav-set-destination', [
    ['تحديث الهدف كل frame', 'SetDestination بيحدد أو يحدّث الـ destination، و بالتالي يبدأ حساب path جديد.', ['Sets or updates the destination thus triggering the calculation for a new path.']],
    ['الـ path مش فوري', 'الـ path ممكن ما يبقاش جاهز غير بعد كام frame، و طول ما هو بيتحسب pathPending بتبقى true.', ['Note that the path may not become available until after a few frames later. While the path is being computed, NavMeshAgent.pathPending will be true.']],
    ['لما الـ path يبقى صالح', 'أول ما path صالح يتوفر، الـ agent بيرجع يتحرك.', ['If a valid path becomes available then the agent will resume movement.']],
  ], 'اعمل حالة chase بتحدّث الـ destination كل frame، و اكتب إيه اللي بيحصل لما الهدف يبقى برة الـ NavMesh.',
  ['تحديث الـ destination مذكور', 'pathPending مذكور']],

  ['game-dev/9/0/5', 'Off-Mesh Links', 9, 'unity-nav-link', [
    ['امتى تستخدم Link', 'الـ NavMesh Links بتستخدمها لما تحتاج مسار يعدي برة سطح الـ NavMesh، زي نطة فوق خندق أو سور.', ['Use NavMesh Links when you want to create paths that cross outside of the walkable navigation mesh surface.']],
    ['إمتى الـ pathfinder يختاره', 'الـ pathfinder بيرجع المسار اللي بيعدي على الـ link لو كان أقصر من المشي على الـ NavMesh.', ['Pathfinding returns the path going through the NavMesh link if that path is shorter than walking along the NavMesh.']],
    ['النطة بتتولد لوحدها', 'الـ bake بيقدر يكتشف و يعمل links للنطات و النزلات الشائعة أوتوماتيك.', ['The NavMesh bake process can detect and create common jump-across and drop-down links automatically.']],
  ], 'اعمل link بين منصة عالية و الأرض، شغّل الـ agent، و اكتب إمتى اختار الـ link و إمتى لأ.',
  ['استخدام الـ link مذكور', 'توليد الـ links التلقائي مذكور']],

  ['game-dev/9/0/6', 'Dynamic Obstacles', 9, 'unity-nav-obstacle', [
    ['طريقتين للتأثير', 'الـ NavMesh Obstacle بيأثر على حركة الـ agent أثناء اللعب بطريقتين: إنه يعطّل، أو إنه يحفر في الـ NavMesh.', ['NavMesh Obstacles can affect the NavMesh Agent’s navigation during the game in two ways:']],
    ['الحفر بيعمل إيه', 'لما تفعّل الـ Carve، العائق بيحفر فتحة في الـ NavMesh و هو واقف، فالـ pathfinder بيلف حواليه.', ['When Carve is enabled, the obstacle carves a hole in the NavMesh when stationary.']],
    ['إمتى تفعّله', 'الأفضل تفعّل الحفر للعوائق اللي بتسد الطريق بس بتتحرك، زي صناديق و براميل اللاعب يزقها.', ['It’s good practice to turn on carving for NavMesh Obstacles that generally block navigation but can be moved by the player or other game events like explosions (for example, crates or barrels).']],
  ], 'جرّب صندوق بـ Carve مقفول و مفتوح، و اكتب الفرق في مسار الـ agent.',
  ['الطريقتين مذكورتين', 'نصيحة تفعيل الحفر مذكورة']],

  ['game-dev/9/0/7', 'State Machines for Enemies', 9, 'unity-state-machine', [
    ['الـ state machine إيه', 'الـ state machine رسم بياني بيمثل سلوك نظام أو كائن، و فيه nodes بتمثل الحالات و خطوط بتمثل الانتقالات.', ['A state machine is a diagram that represents the behavior of a system or an object.']],
    ['حالة واحدة بس', 'الـ state machine بتبقى في حالة واحدة في أي لحظة.', ['A state machine is only in one state at a time.']],
    ['امتى تنتقل', 'بتفضل في نفس الحالة لحد ما شروط الانتقال تتحقق أو حركة معينة تخلص.', ['It remains in the same state until the conditions for a transition are met or when a specific action completes.']],
  ], 'ارسم state machine لعدو فيه idle و patrol و chase و attack، و اكتب شرط كل انتقال.',
  ['تعريف الـ state machine مذكور', 'شرط الانتقال مذكور']],

  ['game-dev/9/0/8', 'Behavior Trees Concept', 9, 'unity-behavior', [
    ['Unity Behavior بيعمل إيه', 'هو أداة بصرية لتأليف سلوكيات بتتحكم في الـ NPCs و منطق اللعب و الكائنات و تفاعلات المشهد.', ['Unity Behavior is a visual tool for authoring behaviors that control non-player characters (NPCs), gameplay logic, objects, and scene interactions in Unity.']],
    ['تسمية الـ graphs', 'Unity بتسمي الـ behavior trees «behavior graphs» عشان توضح القدرات الإضافية بتاعتها.', ['Unity refers to behavior trees as behavior graphs to highlight its advanced capabilities and added features.']],
    ['الفرق عن الشجرة التقليدية', 'غير الشجرة التقليدية، الـ behavior graphs بتسمح ببنية غير خطية الفروع فيها ترجع تدمج تاني.', ['Unlike traditional behavior trees, behavior graphs in Unity Behavior allow for non-linear structures where branches can merge back, enabling more complex and interconnected behaviors.']],
  ], 'قارن behavior tree بسيط لعدو مع state machine من الدرس اللي فات، و اكتب مين أنسب لمين.',
  ['دور الأداة مذكور', 'فرق الـ graphs عن الشجرة التقليدية مذكور']],

  ['game-dev/9/0/9', 'Perception: Vision & Hearing', 9, 'unity-overlap-sphere', [
    ['كشف بالقرب', 'OverlapSphere بتحسب و تخزن الـ colliders اللي بتلمس أو جوه الكورة.', ['Computes and stores colliders touching or inside the sphere.']],
    ['بترجع إيه', 'بترجع array فيه كل الـ colliders اللي بتلمس الكورة أو جواها.', ['Returns an array with all colliders touching or inside the sphere.']],
    ['الـ layer mask', 'الـ layer mask بتحدد أنهي layers تتضمنها في الاستعلام، و بتحمي الأداء.', ['A Layer mask defines which layers of colliders to include in the query.']],
  ], 'اعمل نطاق سمع بكورة نصف قطرها 5، اطبع الأجسام اللي جواها، و اكتب إزاي تستخدم layer mask تفلتر اللاعب بس.',
  ['دور OverlapSphere مذكور', 'الـ layer mask مذكورة']],

  ['game-dev/9/0/10', 'Pathfinding Cost & Areas', 9, 'unity-nav-areas', [
    ['الـ area بتحدد إيه', 'الـ Navigation Area بتحدد مدى صعوبة المشي على مساحة معينة، و ده مهم لاختيار المسار الأقل تكلفة.', ['The Navigation Area defines how difficult it is to walk across a specific area.']],
    ['الـ Area Mask', 'كل agent عنده Area Mask بتحدد المساحات اللي يقدر يتحرك عليها.', ['In addition, each NavMesh Agent has an Area Mask which you can use to specify which areas the agent can move on.']],
    ['مثال الماء', 'مساحة الماء بتتصعب بزيادة الـ cost، عشان المشي في ماء ضحل أبطأ.', ['The Water area is made more costly to walk through by assigning it a higher cost, to deal with a scenario where walking in shallow water is slower.']],
  ], 'اعمل area اسمها Mud بـ cost 3، خلي agent يعديها، و اكتب إزاي اتغير المسار.',
  ['تعريف الـ area مذكور', 'الـ Area Mask مذكورة']],

  ['game-dev/9/0/11', 'Group Coordination & Spawning', 9, 'unity-nav-mixing', [
    ['مش محتاج colliders', 'الـ agents بتتفادى بعض من غير ما تضيف colliders فيزيائية.', ['You don’t need to add physics colliders to NavMesh Agents for them to avoid each other']],
    ['أولوية التفادي', 'بتدي الـ agent رقم صغير في avoidance priority (أولوية عالية) عشان اللاعب يعدي وسط الزحمة.', ['Set players agent’s avoidance priority to a small number (high priority), to allow the player to brush through crowds']],
    ['بديل تاني', 'أو تستخدم الأولويات عشان تخلي agents معينة تتفادى أكتر.', ['Alternatively you can use priorities to make certain agents to be avoided more']],
  ], 'حط 10 agents في ممر ضيق و لاعب وسطهم، و اكتب إزاي الأولويات غيرت التصرف.',
  ['الاستغناء عن الـ colliders مذكور', 'الأولويات مذكورة']],

  ['game-dev/9/0/12', 'AI Debugging & Tuning', 9, 'unity-nav-overlay', [
    ['الـ overlay بيعرض إيه', 'الـ AI Navigation overlay بتتحكم في عرض الـ surfaces و الـ agents و الـ GameObjects في الـ Scene view.', ['The AI Navigation overlay allows you to control the display of NavMesh surfaces, agents, and GameObjects in the Scene view.']],
    ['بتفيد في إيه', 'بتستخدمها تساعدك في تصحيح مشاكل الـ navigation و الـ pathfinding.', ['You can use it to help you debug any issues with AI Navigation and pathfinding.']],
    ['تفاصيل مسار الـ agent', 'فيها خيارات تعرض polygons المسار و nodes الاستعلام و الـ neighbors و الحوائط و التفادي.', ['Display the path nodes explored during the pathfinding query in yellow.']],
  ], 'شغّل الـ overlay على agent و اكتب أنهي خيار كشف لك مشكلة المسار.',
  ['دور الـ overlay مذكور', 'خيارات التصحيح مذكورة']],
]

const PART = 'content-src/parts/game-dev-reading.json'
const part = JSON.parse(fs.readFileSync(PART, 'utf8'))
const today = '2026-12-12'
const keys = new Set(SPEC.map((x) => x[0]))
part.lessons = part.lessons.filter((l) => !keys.has(l.key))
part.questions = part.questions.filter((q) => !keys.has(q.lessonKey))
const pages = {}
for (const [, , , slug] of SPEC) if (!pages[slug]) pages[slug] = await fetchPage(SRC[slug][0])
for (const [key, topic, mins, slug, sections, exercise, passCheck] of SPEC) {
  const page = pages[slug]
  const q = matcher(page.text)
  const built = sections.map(([heading, body, quotes]) => ({ heading, body, quotes: quotes.map((a) => q(a)) }))
  part.lessons.push({ key, trackSlug: 'game-dev', phaseOrder: 9, topic, sourceSlug: slug, lang: 'reading', status: 'published', checkedAt: today, estMinutes: mins, sections: built, exercise, passCheck })
  if (!part.sources.some((s) => s.slug === slug)) {
    part.sources.push({ slug, name: 'Unity docs: ' + page.title, url: SRC[slug][0], version: SRC[slug][1], kind: 'official-docs', pageTitle: page.title, httpStatus: 200, checkedAt: today, humanUrl: '' })
  }
  console.log(key, '|', page.title)
}
fs.writeFileSync(PART, JSON.stringify(part, null, 1))
console.log('part now:', part.lessons.length, 'lessons', part.sources.length, 'sources')
