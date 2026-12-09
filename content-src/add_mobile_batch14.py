import json, re, sys

PART = 'content-src/parts/mobile-reading.json'
part = json.load(open(PART))
today = '2026-12-09'

def L(key, topic, slug, mins, sections, exercise, passCheck):
    return {
        'key': key, 'trackSlug': 'mobile', 'phaseOrder': int(key.split('/')[1]),
        'topic': topic, 'sourceSlug': slug, 'lang': 'reading', 'status': 'published',
        'checkedAt': today, 'estMinutes': mins,
        'sections': [{'heading': h, 'body': b, 'quotes': q} for (h, b, q) in sections],
        'exercise': exercise, 'passCheck': passCheck,
    }

lessons = []

lessons.append(L('mobile/1/0/7', 'Setting Up the Development Environment', 'rn-env-setup', 9, [
 ('الطريق الرسمي بيبدأ بـ Framework',
  'صفحة Get Started مش بتبدأ بالكود، بتبدأ بقرار: أحسن طريقة تجرب بيها React Native هي Framework، يعني toolbox فيه الـ APIs اللي محتاجها عشان تبني تطبيق جاهز للإنتاج.',
  ['We believe that the best way to experience React Native is through a Framework, a toolbox with all the necessary APIs to let you build production ready apps.']),
 ('ليه Framework مش React Native لوحده',
  'الصفحة بتقول إن أغلب التطبيقات محتاجة نفس الحاجات الأساسية، و الـ Framework بيجي بيها من أول يوم. من غيره هتكتب الحلول بنفسك أو تجمّع مكتبات عشان تعمل هيكل Framework، و ده شغل وقت الإعداد و وقت الصيانة.',
  ['Most apps need these core features. A React Native Framework provides them from the start of your app.',
   'This takes real work, both when starting your app, then later when maintaining it.']),
 ('Expo هو الـ Framework اللي الصفحة بترشحه',
  'Expo متوصّف على إنه Framework بدرجة إنتاجية، و بيضيف file-based routing و مكتبة native modules، و شغّال مع فريق React Native نفسه.',
  ['Expo is a production-grade React Native Framework. Expo provides developer tooling that makes developing apps easier, such as file-based routing, a standard library of native modules, and much more.',
   'The Expo team works in close collaboration with the React Native team at Meta to bring the latest React Native features to the Expo SDK.']),
 ('إمتى تسيب الـ Framework',
  'لو التطبيق عنده قيود غريبة مش مناسبة لـ Framework، الصفحة بتسمح إنك تبنيه بـ Android Studio و Xcode من غير Framework.',
  ['If your app has unusual constraints that are not served well by a Framework, or you prefer to solve these problems yourself, you can make a React Native app without a Framework using Android Studio, Xcode.']),
 ('أول أمر في التيرمنال',
  'بعد القرار، الصفحة بتدّي أمر واحد لإنشاء مشروع Expo جديد، و بعدها بتحوّلك على بقية دليل Expo.',
  ['To create a new Expo project, run the following in your terminal:']),
 ('EAS حاجة تانية غير الـ Framework',
  'Expo Application Services اختياري و بيكمّل الـ Framework في كل خطوة من خطوات التطوير، يعني مش شرط عشان تبني.',
  ['The team at Expo also provides Expo Application Services (EAS), an optional set of services that complements Expo, the Framework, in each step of the development process.']),
], 'افتح صفحة Get Started و اكتب في سطرين: ليه React Native بترشح Framework، إيه اللي بيقدمه Expo كـ Framework، و إيه الفرق بين Expo و EAS.',
 ['سبب الترشيح لـ Framework مذكور من الصفحة',
  'الفرق بين Expo الـ Framework و EAS مذكور']))

lessons.append(L('mobile/1/0/8', 'Expo vs Bare React Native', 'expo-create-project', 8, [
 ('Expo بيعمل إيه',
  'الصفحة بتعرّف Expo على إنه React Native framework بيخفف بناء تطبيقات Android و iOS، و بيضيف file-based routing و مكتبة native modules.',
  ['Expo is a React Native framework that makes developing Android and iOS apps easier. Our framework provides file-based routing, a standard library of native modules, and much more.']),
 ('متطلبات التشغيل',
  'قبل أي أمر، الصفحة بتحط شرطين: Node.js نسخة LTS، و نظام تشغيل مدعوم.',
  ['Node.js (LTS).', 'macOS, Windows (Powershell and WSL 2), and Linux are supported.']),
 ('المشروع الافتراضي',
  'التوصية إنك تبدأ بالمشروع الافتراضي اللي بيعمله create-expo-app، لأنه بيجي بكود أمثلة يساعدك تبدأ.',
  ['We recommend starting with the default project created by create-expo-app. The default project includes example code to help you get started.']),
 ('templates و examples',
  'في اختيارين غير الافتراضي: template مختلف بنفس الأمر، أو example جاهز بيوريك ميزة معينة زي Expo Router أو شاشة كاميرا.',
  ['You can choose a different template by adding the --template option.',
   'Instead of the default project, you can start from one of the Expo examples. These are small apps that each demonstrate a specific feature or integration, such as Expo Router, Expo Widgets, or a camera screen.']),
 ('الصفحة دي مش بتقارن بـ bare',
  'الصفحة مكتوبة عن إنشاء مشروع Expo بس؛ مفيش فيها فقرة بتقارن Expo بـ React Native من غير Framework. المقارنة دي في صفحة Get Started بتاعة reactnative.dev، و اللي هنا: المتطلبات، أمر الإنشاء، و خيارات templates و examples.',
  ['Learn how to create a new Expo project.']),
], 'اعمل مشروع Expo افتراضي، و بعدين مشروع تاني من example معروف، و اكتب إيه اللي زاد أو نقص في ملفات المشروع.',
 ['شرط Node.js LTS و الأنظمة المدعومة مذكورين',
  'الفرق بين --template و --example مذكور']))

lessons.append(L('mobile/3/0/0', 'View & Layout Containers', 'rn-view', 8, [
 ('View هو أساس الواجهة',
  'View هو المكوّن الأساسي لبناء الواجهة: container بيدعم layout بـ flexbox، و style، و شوية touch handling، و accessibility controls.',
  ['The most fundamental component for building a UI, View is a container that supports layout with flexbox, style, some touch handling, and accessibility controls.']),
 ('View بيتحوّل لـ native view',
  'الصفحة بتقول إن View بيقابل الـ native view بتاع المنصة اللي التطبيق شغّال عليها، فمفيش طبقة رسم زيادة بتخترع شكلها.',
  ['View maps directly to the native view equivalent on whatever platform React Native is running on']),
 ('التداخل و الأولاد',
  'View مصمم إنه يتداخل جوه views تانية، و ممكن يكون جواه من صفر لأي عدد من الأولاد بأي نوع.',
  ['View is designed to be nested inside other views and can have 0 to many children of any type.']),
 ('StyleSheet مش inline',
  'الصفحة بتفضّل StyleSheet على الـ inline styles للوضوح و الأداء، مع إن الـ inline مدعوم.',
  ['are designed to be used with StyleSheet for clarity and performance, although inline styles are also supported.']),
 ('اللمس بيوصل كـ PressEvent',
  'لو استخدمت responder props زي onResponderMove، الحدث اللي بيوصلك هو synthetic touch event من نوع PressEvent.',
  ['For View responder props (e.g., onResponderMove), the synthetic touch event passed to them are in form of PressEvent.']),
], 'افتح صفحة View و اكتب: إيه اللي بيدعمه View، إيه اللي بيقابله في المنصة، و إزاي بتستقبل أحداث اللمس.',
 ['دعم flexbox و style و touch و accessibility مذكور',
  'PressEvent كشكل الحدث مذكور']))

lessons.append(L('mobile/10/0/3', 'End-to-End Testing', 'rn-testing-overview', 9, [
 ('E2E يعني إيه',
  'في اختبار E2E بتتأكد إن التطبيق شغّال زي المتوقع على جهاز أو simulator أو emulator، من ناحية المستخدم مش من ناحية الكود.',
  ['In end-to-end (E2E) tests, you verify your app is working as expected on a device (or a simulator / emulator) from the user perspective.']),
 ('بيتشاف على release build',
  'الاختبار بيتبني على نسخة release و بيتشغّل عليها، مش على نسخة التطوير.',
  ['This is done by building your app in the release configuration and running the tests against it.']),
 ('جوه E2E مفيش React',
  'في الاختبار ده بتنسى الـ components و الـ APIs و الـ stores و الـ business logic، لأنها مش متاحة أصلاً في المرحلة دي.',
  ['In E2E tests, you no longer think about React components, React Native APIs, Redux stores or any business logic.']),
 ('بتلمس الشاشة زي المستخدم',
  'مكتبات E2E بتلاقي عناصر الشاشة و تتحكم فيها: تدوس زرار، تكتب في TextInput، و بعدين تعمل assertion إن العنصر موجود أو ظاهر أو فيه نص معين.',
  ['E2E testing libraries allow you to find and control elements in the screen of your app: for example, you can actually tap buttons or insert text into TextInputs the same way a real user would.']),
 ('التكلفة و إيه اللي تغطيه',
  'الصفحة بتحذّر إن الاختبارات دي أبطأ و أكثر عرضة للـ flakiness، فغطّي الأجزاء المهمة بس: تسجيل الدخول، الوظائف الأساسية، المدفوعات.',
  ['they are more prone to flakiness', 'Try to cover the vital parts of your app with E2E tests: authentication flow, core functionalities, payments, etc.']),
 ('الأدوات',
  'الصفحة بتذكر Detox كخيار شائع في مجتمع React Native، و Appium أو Maestro كخيارات معروفة لتطبيقات iOS و Android.',
  ['There are several E2E testing tools available', 'Another popular library in the space of iOS and Android apps is Appium or Maestro.']),
], 'اكتب قائمة بثلاث شاشات في تطبيقك تعتبرها vital، و قول أنهي نوع اختبار (unit أو E2E) ينفع لكل واحدة و ليه.',
 ['شرط الـ release build مذكور',
  'سبب عدم تغطية كل حاجة بـ E2E مذكور']))

lessons.append(L('mobile/11/0/3', 'Firebase Cloud Messaging Basics', 'fcm', 9, [
 ('FCM إيه',
  'Firebase Cloud Messaging حل مراسلة cross-platform بيبعت رسايل بشكل موثوق، و بيستخدم كمان عشان تقول للتطبيق إن في داتا جديدة تتزامن.',
  ['Firebase Cloud Messaging (FCM) is a cross-platform messaging solution that lets you reliably send messages.',
   'Using FCM, you can notify a client app that new email or other data is available to sync.']),
 ('نوعين رسايل',
  'في notification messages بتظهر للمستخدم على طول، و data messages بتقرر انت إيه اللي يحصل في كود التطبيق.',
  ['Send notification messages that are displayed to your user. Or send data messages and determine completely what happens in your application code.']),
 ('الاستهداف',
  'الرسالة تروح لجهاز واحد، أو لمجموعة أجهزة، أو لأجهزة مشتركة في topic.',
  ['to single devices, to groups of devices, or to devices subscribed to topics.']),
 ('حد الـ payload',
  'الصفحة بتحط رقم صريح للـ payload في حالات زي الشات: 4096 بايت للرسالة الواحدة.',
  ['For use cases such as instant messaging, a message can transfer a payload of up to 4096 bytes to a client app.']),
 ('مكوّنين أساسيين',
  'أي تنفيذ لـ FCM فيه جزء بيبعت (بيئة موثوقة زي Cloud Functions أو app server) و جزء بيستقبل (تطبيق iOS أو Android أو Web).',
  ['An FCM implementation includes two main components for sending and receiving',
   'A trusted environment such as Cloud Functions for Firebase or an app server on which to build, target, and send messages.']),
 ('مين بيبعت الرسالة',
  'الإرسال بيتم بالـ Firebase Admin SDK أو بـ FCM server protocol، و للاختبار فيه Notifications composer في الكونسول.',
  ['You can send messages using the Firebase Admin SDK or the FCM server protocol.']),
], 'اكتب رسالتين افتراضيتين: واحدة notification و واحدة data، و حدد لكل واحدة مين بيبعت و مين بيعرضها.',
 ['الفرق بين notification و data message مذكور',
  'حد 4096 بايت و المكوّنين مذكورين']))

questions = []
def Q(key, i, kind, prompt, options, correct, why):
    questions.append({'id': f'{key}#q{i}', 'lessonKey': key, 'phaseKey': key.rsplit('/', 2)[0],
                      'kind': kind, 'prompt': prompt, 'options': options,
                      'correctIndex': correct, 'why': why})

Q('mobile/1/0/7', 1, 'concept', 'أحسن طريقة تجرب بيها React Native حسب صفحة Get Started إيه؟',
  ['Framework فيه الـ APIs اللي تحتاجها لتطبيق جاهز للإنتاج', 'React Native لوحده من غير أي مكتبات',
   'WebView جاهز', 'مشروع Android Studio فاضي'], 0,
  'الصفحة بتبدأ بـ Framework كأول توصية.')
Q('mobile/1/0/7', 2, 'concept', 'EAS بالنسبة لـ Expo Framework إيه؟',
  ['جزء إلزامي في الـ Framework', 'مجموعة خدمات اختيارية بتكمّل الـ Framework', 'بديل لـ React Native',
   'أداة تصميم'], 1, 'الصفحة بتوصفه كـ optional set of services.')
Q('mobile/1/0/7', 3, 'concept', 'إمتى الصفحة بتسمح إنك تبني من غير Framework؟',
  ['لما التطبيق عنده قيود غير معتادة مش مناسبة لـ Framework', 'لما تكون مبتدئ', 'لما تستخدم TypeScript',
   'لما التطبيق يكون صغير'], 0, 'الصفحة بتربط الحالة دي بالقيود الغريبة أو إنك تفضل تحل المشاكل بنفسك.')

Q('mobile/1/0/8', 1, 'concept', 'شرط Node.js في صفحة Create a project إيه؟',
  ['أي نسخة حديثة', 'نسخة LTS', 'نسخة 18 بالتحديد', 'مفيش شرط'], 1, 'الصفحة بتكتب Node.js (LTS).')
Q('mobile/1/0/8', 2, 'concept', 'إيه اللي بيجيبه خيار --example؟',
  ['template فاضي', 'تطبيق example جاهز بيوري ميزة معينة', 'مشروع React Native من غير Expo', 'بيانات تجريبية بس'], 1,
  'الصفحة بتقول إن الـ examples تطبيقات صغيرة كل واحدة بتوري ميزة أو integration.')
Q('mobile/1/0/8', 3, 'concept', 'المشروع الافتراضي فيه إيه؟',
  ['مفيش كود خالص', 'كود أمثلة يساعدك تبدأ', 'مشروع Detox جاهز', 'إعدادات نشر على المتاجر'], 1,
  'الصفحة بتقول إن الافتراضي بيضم كود أمثلة.')

Q('mobile/3/0/0', 1, 'concept', 'View بيدعم إيه من اللي ذكرته الصفحة؟',
  ['Layout بـ flexbox و style و touch handling و accessibility', 'قواعد بيانات محلية', 'توجيه الشاشات',
   'إشعارات push'], 0, 'الصفحة بتعدّد الأربعة دول كخصائص الـ View.')
Q('mobile/3/0/0', 2, 'concept', 'View بيتحوّل لإيه على المنصة؟',
  ['WebView', 'الـ native view المقابل على المنصة', 'ملف JSON', 'شاشة HTML'], 1,
  'الصفحة بتقول إنه بيقابل الـ native view equivalent.')
Q('mobile/3/0/0', 3, 'concept', 'الصفحة بتفضّل إيه للـ styles؟',
  ['inline styles', 'StyleSheet', 'CSS files', 'styled-components'], 1,
  'StyleSheet للوضوح و الأداء، و الـ inline مدعوم بس مش مفضّل.')

Q('mobile/10/0/3', 1, 'concept', 'اختبار E2E بيتشغّل على أنهي نسخة؟',
  ['نسخة التطوير', 'نسخة release', 'أي نسخة', 'نسخة الويب'], 1,
  'الصفحة بتقول إن البناء و الاختبار على release configuration.')
Q('mobile/10/0/3', 2, 'concept', 'إيه اللي مبيبقاش متاح في اختبار E2E؟',
  ['عناصر الشاشة', 'الـ React components و الـ business logic', 'الأزرار', 'حقل الكتابة'], 1,
  'الصفحة بتقول إنك بتنسى الـ components و الـ APIs و الـ stores.')
Q('mobile/10/0/3', 3, 'concept', 'أهم عيبين للـ E2E حسب الصفحة إيه؟',
  ['أبطأ و أكثر عرضة للـ flakiness', 'أرخص و أسرع', 'مش بيشتغل على iOS', 'محتاج سيرفر داتابيز'], 0,
  'الصفحة بتحذّر من الوقت و الـ flakiness.')

Q('mobile/11/0/3', 1, 'concept', 'حد الـ payload في FCM حسب الصفحة كام؟',
  ['1024 بايت', '2048 بايت', '4096 بايت', 'مفيش حد'], 2, 'الصفحة بتذكر 4096 bytes في حالة الشات.')
Q('mobile/11/0/3', 2, 'concept', 'الفرق بين notification message و data message إيه؟',
  ['مفيش فرق', 'الـ notification بتظهر للمستخدم، و الـ data انت بتقرر إيه اللي يحصل في كودك', 'الـ data أسرع بس',
   'الـ notification للإنتاج بس'], 1, 'الصفحة بتفرّق بينهم بالسطر ده.')
Q('mobile/11/0/3', 3, 'concept', 'مكوّني تنفيذ FCM إيه؟',
  ['بيئة موثوقة بتبعت، و تطبيق عميل بيستقبل', 'داتابيز و كاش', 'سيرفرين للـ push', 'كونسول بس'], 0,
  'الصفحة بتقول مكوّنين: بيئة موثوقة للإرسال و تطبيق عميل للاستقبال.')

keys = {l['key'] for l in lessons}
assert len(keys) == 5
part['lessons'] = [l for l in part['lessons'] if l['key'] not in keys] + lessons
part['questions'] = [q for q in part['questions'] if q['lessonKey'] not in keys] + questions

# keep the part's own registry complete for author-mode runs
reg = {s['slug']: s for s in json.load(open('content/sources.json'))}
have = {s['slug'] for s in part['sources']}
for slug in ['rn-env-setup', 'expo-create-project', 'rn-view', 'fcm']:
    if slug not in have:
        s = dict(reg[slug]); s['checkedAt'] = today
        part['sources'].append(s)

json.dump(part, open(PART, 'w'), ensure_ascii=False, indent=1)
print('part lessons', len(part['lessons']), 'questions', len(part['questions']), 'sources', len(part['sources']))

# local smoke check of every quote against the fetched page text (markdown, not the HTML the leg uses)
pages = open('/tmp/p1.txt', encoding='utf-8').read() + open('/tmp/p2.txt', encoding='utf-8').read() + open('/tmp/p3.txt', encoding='utf-8').read()
def norm(t):
    t = t.replace('`', '').replace('\u200b', '')
    return re.sub(r'\s+', ' ', t)
page = norm(pages)
bad = 0
for l in lessons:
    for sec in l['sections']:
        for q in sec['quotes']:
            if norm(q) not in page:
                bad += 1
                print('MISS', l['key'], '|', q[:90])
print('quote misses', bad)
