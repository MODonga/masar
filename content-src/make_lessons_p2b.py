import json
L = json.load(open('content/lessons.json', encoding='utf8'))
have = {l['key'] for l in L}
def add(gi, ii, topic, source, explanation, code, exercise, passcheck, minutes):
    k = f"backend/2/{gi}/{ii}"
    if k in have: return
    L.append(dict(key=k, trackSlug="backend", phaseOrder=2, topic=topic, sourceSlug=source,
                  explanation=explanation, code=code.strip("\n"), expected="", exercise=exercise,
                  passCheck=passcheck, estMinutes=minutes, status="published", checkedAt="2026-12-06"))

add(0, 10, "Composer & PSR Standards", "composer-basic",
 "Composer هو مدير الحزم في PHP: بيكتب الاعتماديات في `composer.json` و يثبّت النسخ في `composer.lock` و يولّد autoloader.\nالـ PSR هي معايير المجتمع (زي PSR-4 للأسماء و الملفات)، و الـ autoloader بيشتغل بقاعدة بسيطة: اسم الـ class = مسار الملف.",
 """<?php
declare(strict_types=1);
$root = sys_get_temp_dir() . '/psr4-demo-' . getmypid();
@mkdir($root . '/src', 0777, true);
file_put_contents($root . '/src/User.php', "<?php\\nnamespace App;\\nclass User { public function hi(): string { return 'hi from PSR-4'; } }\\n");
spl_autoload_register(function (string $class) use ($root): void {
    $prefix = 'App\\\\';
    if (!str_starts_with($class, $prefix)) {
        return;
    }
    $relative = substr($class, strlen($prefix));
    $file = $root . '/src/' . str_replace('\\\\', '/', $relative) . '.php';
    if (is_file($file)) {
        echo '[autoload] ', $class, "\\n";
        require $file;
    }
});
$user = new App\\User();
echo $user->hi(), "\\n";""",
 "اكتب `composer.json` صغير فيه `autoload` من نوع psr-4 لـ `App\\\\` على مجلد `src/`، و اشرح كل مفتاح في كومنت.",
 ["الملف valid JSON", "الـ psr-4 mapping واضح و مطابق لمسار الملفات"], 40)

add(0, 11, "Dependency Management", "composer-versions",
 "الاعتماديات بتتكتب بنطاق نسخة (`^8.2` يعني 8.x من 8.2 و طالع)، و `composer.lock` بيثبّت النسخة الفعلية لكل بيئة.\nمن غير lock هتلاقي جهازك و السيرفر بيشغلوا نسخ مختلفة و bugs مش متكررة.",
 """<?php
declare(strict_types=1);
var_dump(
    version_compare('8.4.1', '8.4.0', '>'),
    version_compare('9.0.0-beta', '9.0.0', '<'),
    version_compare('8.2.0', '8.2', '==='),
);
echo PHP_VERSION, "\\n";""",
 "اكتب 3 مقارنات نسخ تثبت إن `^8.2` بيقبل 8.4 و مايقبلش 9.0، و اشرح الفرق بين `^` و `~` في كومنت.",
 ["المقارنات بتطلع النتيجة الصح", "الفرق بين `^` و `~` مكتوب بوضوح"], 30)

add(0, 12, "PHP Memory Management", "php-gc",
 "الـ PHP بتحرر الذاكرة تلقائي لما مفيش مرجع للقيمة، و `memory_get_usage` بيوريك الاستهلاك الحقيقي.\nالمشكلة الشائعة مش إن الذاكرة كبيرة، بل إنك بتقرا dataset كله في array مرة واحدة بدل ما تتعامل معاه على دفعات.",
 """<?php
declare(strict_types=1);
$before = memory_get_usage();
$numbers = range(1, 100000);
$after = memory_get_usage();
unset($numbers);
echo 'grew: ', $after > $before ? 'yes' : 'no', "\\n";
echo 'freed: ', memory_get_usage() < $after ? 'yes' : 'no', "\\n";
echo 'peak above zero: ', memory_get_peak_usage() > 0 ? 'yes' : 'no', "\\n";""",
 "قارن الذاكرة بين `range(1, 100000)` و نسخة generator بتولّد نفس الأرقام، و سجل الفرق.",
 ["الفرق موثق برقمين من `memory_get_usage`", "الكود بينضف بـ `unset`"], 35)

add(0, 13, "PHP Sessions & Cookies", "php-sessions",
 "الـ session بتخزن حالة المستخدم على السيرفر، و المتصفح بيحمل `session_id` بس في cookie.\nالـ cookie لازم تكون `HttpOnly` و `Secure` و `SameSite`، و أي بيانات حساسة تفضل على السيرفر مش في الـ cookie.",
 """<?php
declare(strict_types=1);
$secret = 'demo-secret';
$payload = 'user_id=7';
$signature = hash_hmac('sha256', $payload, $secret);
$cookie = $payload . '|' . substr($signature, 0, 12);
echo $cookie, "\\n";
[$data, $sent] = explode('|', $cookie);
$expected = substr(hash_hmac('sha256', $data, $secret), 0, 12);
var_dump(hash_equals($expected, $sent));""",
 "غيّر الـ payload في الكود و شغّله من غير ما تحسب التوقيع من جديد، و شوف الـ `hash_equals` بترجّع إيه.",
 ["التحقق بيرفض التعديل", "الكود بيوضح إن التوقيع هو اللي بيحمي القيمة"], 35)

add(0, 14, "File Handling", "php-filesystem",
 "PHP بتقرا و تكتب ملفات بـ functions جاهزة: `file_put_contents` للكتابة، `file` للقراءة سطر سطر، `filesize` للحجم.\nقبل أي كتابة تحقق من المسار و الصلاحيات، و بعد الاستخدام اقفل الملف أو امسحه لو مؤقت.",
 """<?php
declare(strict_types=1);
$path = sys_get_temp_dir() . '/masar-demo.txt';
file_put_contents($path, "line1\\nline2\\n");
echo 'size: ', filesize($path), "\\n";
$lines = file($path, FILE_IGNORE_NEW_LINES);
echo count($lines), ' ', $lines[1], "\\n";
unlink($path);
var_dump(is_file($path));""",
 "اكتب سكريبت بيضيف سطر جديد لملف log في كل تشغيل، و اطبع عدد السطور بعد كل إضافة.",
 ["الملف بينمو سطر كل تشغيل", "الكتابة بـ `FILE_APPEND` مش استبدال"], 30)

add(0, 15, "Streams", "php-streams",
 "الـ stream هي طريقة موحدة للتعامل مع أي مصدر بيانات: ملف، HTTP، أو الذاكرة (`php://temp`).\n`fopen` و `fwrite` و `stream_get_contents` بيشتغلوا بنفس الشكل على أي stream، و ده اللي بيخلي الكود قابل لإعادة الاستخدام.",
 """<?php
declare(strict_types=1);
$handle = fopen('php://temp', 'r+');
fwrite($handle, "abc");
rewind($handle);
echo stream_get_contents($handle), "\\n";
echo get_resource_type($handle), "\\n";
fclose($handle);
var_dump(is_resource($handle));""",
 "استخدم `php://temp` بدل ملف حقيقي لتوليد CSV صغير في الذاكرة و اطبع أول سطر منه.",
 ["الـ CSV اتولد في الذاكرة من غير ملف", "الـ stream اتقفل بعد الاستخدام"], 35)

add(0, 16, "Reflection", "php-reflection",
 "الـ Reflection بتقرا شكل الكود وقت التشغيل: أسماء الـ classes، الـ methods، الـ parameters، و الـ attributes.\nframeworks بتستخدمها في الـ routing و الـ dependency injection، لكن في كود التطبيق العادي استخدمها بحساب لأنها أبطأ.",
 """<?php
declare(strict_types=1);
class User
{
    public int $id = 0;
    public function setName(string $name): void
    {
    }
}
$reflection = new ReflectionClass(User::class);
echo $reflection->getName(), ' props=', count($reflection->getProperties()), ' methods=', count($reflection->getMethods()), "\\n";
foreach ($reflection->getMethods() as $method) {
    echo $method->getName(), ' params=', $method->getNumberOfParameters(), "\\n";
}""",
 "اعمل class فيها method بـ 2 parameters، و اقرا أسماء الـ parameters و أنواعهم بـ Reflection.",
 ["الأسماء و الأنواع مطبوعة صح", "الكود بيشتغل على class موجودة مش على نص"], 35)

add(0, 17, "PHP 8.x Features", "php-migration82",
 "PHP 8.x جابت features بتقلل الكود: named arguments، `match`، nullsafe (`?->`)، first-class callable، و `readonly`.\nالمهم تعرف تستخدمها في المكان الصح، مش تحطها في كل سطر عشان تبان حديث.",
 """<?php
declare(strict_types=1);
final class Config
{
    public function __construct(public readonly array $data = [])
    {
    }
}
$config = new Config(['debug' => true]);
echo $config->data['debug'] ? 'debug on' : 'debug off', "\\n";
$status = 'paid';
echo match ($status) {
    'paid' => 'ok',
    default => 'unknown',
}, "\\n";
$length = strlen(...);
echo $length('masar'), "\\n";
$missing = null;
var_dump($missing?->name);""",
 "استخدم named arguments في استدعاء function فيها 3 parameters، و اكتب نسخة بـ `match` بدل `switch`.",
 ["الاستدعاء بـ named arguments شغال", "`match` بيرجّع قيمة مش بيعمل echo جواه"], 35)

add(1, 1, "Clean Code", "psr-12",
 "الكود النضيف معناه أسماء واضحة، function بتعمل حاجة واحدة، و تنسيق موحد زي PSR-12 عشان أي حد يقرا بسرعة.\nده مش ترف: الكود اللي مش مفهوم بيستهلك وقت في المراجعة و بيولّد bugs في التعديل.",
 """<?php
declare(strict_types=1);
final class Invoice
{
    public function __construct(private readonly array $lines)
    {
    }
    public function total(): float
    {
        $total = 0.0;
        foreach ($this->lines as $line) {
            $total += $line['price'] * $line['quantity'];
        }
        return round($total, 2);
    }
}
$invoice = new Invoice([
    ['price' => 10.0, 'quantity' => 2],
    ['price' => 2.5, 'quantity' => 4],
]);
echo $invoice->total(), "\\n";""",
 "خد function طويلة (أكتر من 20 سطر) من كودك و قسّمها لـ 2-3 functions بأسماء واضحة، و قارن قبل و بعد.",
 ["كل function بقت بتعمل حاجة واحدة", "مفيش أسماء زي `$data2` أو `$x`"], 40)

add(1, 3, "Dependency Injection", "psr-11",
 "الـ dependency injection معناه الـ class بتاخد اللي محتاجاه من برة (في الـ constructor) بدل ما تعمله بنفسها.\nالنتيجة: تقدر تبدل التنفيذ (logger حقيقي أو fake) في الاختبار من غير ما تلمس الـ class.",
 """<?php
declare(strict_types=1);
interface Logger
{
    public function log(string $message): string;
}
final class ArrayLogger implements Logger
{
    public array $lines = [];
    public function log(string $message): string
    {
        $this->lines[] = $message;
        return 'logged';
    }
}
final class OrderService
{
    public function __construct(private Logger $logger)
    {
    }
    public function place(int $id): string
    {
        return $this->logger->log("order {$id} placed");
    }
}
$logger = new ArrayLogger();
$service = new OrderService($logger);
echo $service->place(12), ' lines=', count($logger->lines), "\\n";""",
 "اعمل `FakeLogger` تاني و مرّره لنفس `OrderService` في الاختبار، و أثبت إن الـ class ما اتغيرتش.",
 ["الـ class بتاخد الـ logger في الـ constructor", "التنفيذ اتبدل من غير تعديل الكود"], 40)

L.sort(key=lambda l: l['key'])
json.dump(L, open('content/lessons.json','w',encoding='utf8'), ensure_ascii=False, indent=1)
print(len(L), 'lessons;', sum(1 for l in L if l['phaseOrder']==2), 'in phase 2')
