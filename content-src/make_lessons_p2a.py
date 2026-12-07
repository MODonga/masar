import json
L = json.load(open('content/lessons.json', encoding='utf8'))
have = {l['key'] for l in L}
def add(gi, ii, topic, source, explanation, code, exercise, passcheck, minutes):
    k = f"backend/2/{gi}/{ii}"
    if k in have: return
    L.append(dict(key=k, trackSlug="backend", phaseOrder=2, topic=topic, sourceSlug=source,
                  explanation=explanation, code=code.strip("\n"), expected="", exercise=exercise,
                  passCheck=passcheck, estMinutes=minutes, status="published", checkedAt="2026-12-06"))

add(0, 0, "PHP Type System", "php-types",
 "PHP فيها أنواع أساسية: int، float، string، bool، array، object، null، و كل قيمة ليها نوع حقيقي بيتشيك عليه بـ `gettype`.\n`==` بيقارن بعد تحويل النوع، و `===` بيقارن النوع و القيمة، و ده اللي بيوفر عليك أخطاء صامتة.",
 """<?php
declare(strict_types=1);
function add(int $a, int $b): int
{
    return $a + $b;
}
echo add(2, 3), "\\n";
echo gettype(2.0), " ", gettype("2"), " ", gettype(null), " ", gettype([1]), "\\n";
var_dump(2 <=> 3, "10" == 10, "10" === 10);""",
 "اعمل function بتاخد `mixed $value` و ترجّع اسم النوع بتاعها، و جرّبها على 4 قيم مختلفة الأنواع.",
 ["الأنواع الأربعة ظهرت صح", "الفرق بين `==` و `===` موضح بكود مش بكلام"], 30)

add(0, 1, "Strict Types", "php-type-declarations",
 "`declare(strict_types=1);` بتخلي الـ PHP مايحوّلش الأنواع تلقائي في parameters و return values، فأي نوع غلط بيرمي `TypeError`.\nمن غيرها `\"10\"` هيتحول لـ 10 و انت مش واخد بالك، و ده مصدر bugs صامتة.",
 """<?php
declare(strict_types=1);
function total(float ...$amounts): float
{
    return array_sum($amounts);
}
echo total(10, 20.5), "\\n";
try {
    echo total("10"), "\\n";
} catch (TypeError $e) {
    echo 'TypeError caught', "\\n";
}
var_dump(total(1, 2) === 3.0);""",
 "شيل `declare(strict_types=1);` في نسخة تجريبية و شغّل نفس الكود، و سجل الفرق في الناتج.",
 ["النسختين اشتغلوا و الفرق موثق", "النسخة الصارمة بترمي TypeError على النص"], 30)

add(0, 2, "Functions & Closures", "php-functions",
 "الـ function بتغلّف منطق، و الـ closure هي function من غير اسم بتتقفل على متغيرات من برة بـ `use`.\n`fn` هي صيغة مختصرة للـ closure بسطر واحد، و `array_map` و `usort` بياخدوا closures كـ callback.",
 """<?php
declare(strict_types=1);
function vat(float $amount, float $rate = 0.14): float
{
    return round($amount * $rate, 2);
}
$discount = function (float $price, float $percent): float {
    return round($price * (1 - $percent / 100), 2);
};
$double = fn (float $x): float => $x * 2;
echo vat(100), " ", $discount(200, 10), " ", $double(21), "\\n";
echo get_class($discount), "\\n";""",
 "اعمل closure بياخد سعر و بيرجّعه بعد خصم 15%، و استخدمه في `array_map` على 3 أسعار.",
 ["الناتج 3 أسعار بعد الخصم", "الكود بيستخدم closure مش function عادية"], 35)

add(0, 3, "Anonymous Functions", "php-closures",
 "`use ($var)` بتاخد نسخة من القيمة وقت تعريف الـ closure، و `use (&$var)` بتاخد reference فتقدر تعدلها.\nده الفرق اللي بيخلي عدّاد جوه closure يشتغل أو مايشتغلش، و هو أساس فكرة الـ callback اللي بتحفظ حالة.",
 """<?php
declare(strict_types=1);
$counter = 0;
$byValue = function () use ($counter): int {
    return $counter;
};
$byRef = function () use (&$counter): int {
    return ++$counter;
};
$counter = 5;
echo $byValue(), " ", $byRef(), " ", $byRef(), " counter=", $counter, "\\n";
$prices = [100, 200];
$withVat = array_map(fn (float $p): float => round($p * 1.14, 2), $prices);
echo implode(',', $withVat), "\\n";""",
 "اعمل closure بتحسب مجموع مصفوفة، و جرّب تعديل المتغير من برة بعد التعريف، و اشرح الناتج في كومنت.",
 ["الناتج بيوضح الفرق بين by value و by reference", "في كومنت سطر واحد يفسر الناتج"], 30)

add(0, 4, "Namespaces & Autoloading", "php-namespaces",
 "الـ namespace بتمنع تعارض الأسماء لما المشروع يكبر، و الـ autoloading بيخلي PHP تحمّل ملف الـ class وقت الحاجة بس.\nمن غير الـ autoload هتكتب عشرات `require`، و أول ما تنسى واحد الكود يقع.",
 """<?php
declare(strict_types=1);
namespace App\\Billing;
class Invoice
{
    public function label(): string
    {
        return 'invoice';
    }
}
namespace App\\Http;
use App\\Billing\\Invoice;
$invoice = new Invoice();
echo $invoice->label(), "\\n";
echo Invoice::class, "\\n";
echo \\strlen('abc'), "\\n";""",
 "قسّم class-ين على namespace-ين مختلفين في نفس الملف، و استدعي واحد منهم بـ `use` و التاني بالاسم الكامل.",
 ["الاتنين اشتغلوا", "الاسم الكامل (`\\App\\...`) مستخدم مرة واحدة على الأقل"], 35)

add(0, 5, "Traits & Interfaces", "php-traits",
 "الـ interface بتفرض عقد (methods لازم تتنفذ)، و الـ trait بتديك كود جاهز تشاركه بين classes من غير وراثة.\nالفكرة: الـ interface للاتفاق، و الـ trait لإعادة الاستخدام، و الاتنين بيفضلوا الوراثة المتعددة اللي PHP مش بتدعمها.",
 """<?php
declare(strict_types=1);
interface HasTimestamps
{
    public function touched(): string;
}
trait Timestamps
{
    private string $touchedAt = '2026-12-06';
    public function touched(): string
    {
        return $this->touchedAt;
    }
}
class Post implements HasTimestamps
{
    use Timestamps;
}
class Comment implements HasTimestamps
{
    use Timestamps;
}
foreach ([new Post(), new Comment()] as $item) {
    echo get_class($item), ': ', $item->touched(), "\\n";
}""",
 "اعمل trait اسمها `Sluggable` فيها method بتحول النص لـ slug، و استخدمها في class-ين.",
 ["الـ trait مستخدمة في الاتنين من غير تكرار الكود", "الـ class بتحقق الـ interface لو موجود"], 35)

add(0, 6, "Exceptions", "php-error-handling",
 "الـ exception بتحمل نوع و رسالة، و نوعها هو اللي بيحدد أي `catch` هيمسكها، فتقدر تعمل exception خاصة بمجال شغلك.\n`finally` بيتنفذ في كل الحالات، و ترتيب الـ catch من الأخص للأعم مهم.",
 """<?php
declare(strict_types=1);
class PaymentFailed extends RuntimeException
{
}
function charge(float $amount): string
{
    if ($amount > 1000) {
        throw new PaymentFailed('limit exceeded');
    }
    return 'charged ' . $amount;
}
try {
    echo charge(500), "\\n";
    echo charge(5000), "\\n";
} catch (PaymentFailed $e) {
    echo 'PaymentFailed: ', $e->getMessage(), "\\n";
} catch (Throwable $e) {
    echo "other error\\n";
} finally {
    echo "finally\\n";
}""",
 "اعمل exception خاصة `InsufficientStock` و ارميها من method، و امسكها في `catch` مختلف عن `Throwable`.",
 ["الـ catch المخصص اتمسك قبل العام", "الـ finally اتنفذ في الحالتين"], 35)

add(0, 7, "Enums", "php-enums",
 "الـ enum بتحصر القيم المسموحة في مكان واحد، فبدل نصوص حرة زي `'paid'` عندك `OrderStatus::Paid` و الـ IDE بيساعدك.\nالـ backed enum ليها قيمة (`->value`) و بتتحول من و لإلى النص بـ `from` و `tryFrom`.",
 """<?php
declare(strict_types=1);
enum OrderStatus: string
{
    case Paid = 'paid';
    case Shipped = 'shipped';
    public function label(): string
    {
        return match ($this) {
            self::Paid => 'مدفوع',
            self::Shipped => 'اتشحن',
        };
    }
}
$status = OrderStatus::from('paid');
echo $status->name, ' ', $status->value, ' ', $status->label(), "\\n";
var_dump($status === OrderStatus::Paid, OrderStatus::tryFrom('nope'));
echo implode(',', array_column(OrderStatus::cases(), 'value')), "\\n";""",
 "اعمل enum للحالات (pending، paid، cancelled) و method بترجّع اللون المناسب لكل حالة، و استخدمها في `match`.",
 ["القيم محصورة في الـ enum مش نصوص حرة", "`tryFrom` بترجّع null للقيمة الغلط"], 30)

add(0, 8, "Generators", "php-generators",
 "الـ generator function بتستخدم `yield` فترجّع قيمة قيمة بدل ما تبني array كاملة في الذاكرة.\nده بيفرق جداً لما تقرا ملف كبير أو مليون صف من الـ database، لأن الذاكرة بتفضل ثابتة.",
 """<?php
declare(strict_types=1);
function squares(int $n): Generator
{
    for ($i = 1; $i <= $n; $i++) {
        yield $i => $i * $i;
    }
}
$sum = 0;
foreach (squares(5) as $index => $square) {
    $sum += $square;
}
echo 'sum=', $sum, "\\n";
$generator = squares(3);
var_dump($generator instanceof Generator, iterator_to_array($generator));""",
 "اعمل generator بتقرا أسماء من array و ترجّعها واحدة واحدة، و قارن الذاكرة المستخدمة قبل و بعد بـ `memory_get_usage`.",
 ["الفرق في الذاكرة موثق برقم", "الكود بيستخدم `yield` مش array"], 35)

add(0, 9, "Attributes", "php-attributes",
 "الـ attribute بيانات إضافية مربوطة بـ class أو method أو property، بتتقرا بـ Reflection مش بتتنفذ لوحدها.\nده اللي frameworks بتستخدمه للـ routing و الـ validation بدل ملفات إعدادات كبيرة.",
 """<?php
declare(strict_types=1);
#[Attribute(Attribute::TARGET_METHOD)]
class Route
{
    public function __construct(public string $path)
    {
    }
}
class UserController
{
    #[Route('/users')]
    public function index(): string
    {
        return 'list';
    }
}
$method = new ReflectionMethod(UserController::class, 'index');
$attributes = $method->getAttributes(Route::class);
echo $attributes[0]->newInstance()->path, "\\n";
echo count($method->getAttributes()), "\\n";""",
 "اعمل attribute `Validate` فيها اسم الحقل، و اقراها من method بـ Reflection و اطبع الأسماء.",
 ["الـ attribute اتقرت من غير ما تتنفذ لوحدها", "الـ Reflection هو اللي بيقراها"], 35)

L.sort(key=lambda l: l['key'])
json.dump(L, open('content/lessons.json','w',encoding='utf8'), ensure_ascii=False, indent=1)
print(len(L), 'lessons;', sum(1 for l in L if l['phaseOrder']==2), 'in phase 2')
