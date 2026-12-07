import json
L = []
def add(ii, topic, source, explanation, code, exercise, passcheck, minutes):
    L.append(dict(key=f"backend/1/0/{ii}", trackSlug="backend", phaseOrder=1, topic=topic, sourceSlug=source,
                  explanation=explanation, code=code.strip("\n"), expected="", exercise=exercise,
                  passCheck=passcheck, estMinutes=minutes, status="draft", checkedAt="2026-12-06"))

add(0, "Programming Fundamentals", "php-basic-syntax",
 "الـ PHP بيتكتب جوه tag اسمه `<?php`، و كل statement بينتهي بـ `;`، و الكود بيتنفذ من فوق لتحت بالترتيب.\nأي حاجة برة الـ tag بتطلع نص زي ما هي، فخلي بالك من المسافات و السطور.",
 """<?php
declare(strict_types=1);
echo "line 1\\n";
$total = 2 + 3;
echo "total = " . $total . "\\n";
echo "line 3\\n";""",
 "اكتب برنامج بيطبع اسمك في سطر، و مجموعه 7 + 5 في السطر اللي بعده، باستخدام متغير واحد للنتيجة.",
 ["البرنامج بيطبع 3 سطور بالترتيب الصح", "المجموع محسوب في متغير، مش مكتوب جاهز"], 20)

add(1, "Variables & Data Types", "php-types",
 "المتغير في PHP بيبدأ بـ `$` و مش محتاج تعرّف نوعه، بس النوع الحقيقي موجود و بيبان بـ `gettype()` أو `var_dump()`.\nمع `strict_types=1` الـ PHP مايحوّلش الأنواع لوحده، فـ `int` مش هيتحول لـ `string` بالغلط.",
 """<?php
declare(strict_types=1);
$age = 24;
$price = 99.5;
$name = "Mohamed";
$active = true;
var_dump($age, $price, $name, $active);
echo gettype($age), " ", gettype($price), "\\n";""",
 "اعمل 4 متغيرات (عدد صحيح، عدد عشري، نص، true/false) و اطبع نوع كل واحد بـ `gettype()` في سطر واحد.",
 ["الأربعة أنواع ظاهرة صح في الـ output", "الملف فيه `declare(strict_types=1);`"], 25)

add(2, "Operators & Expressions", "php-operators",
 "الـ operators بتنفذ حسابات و مقارنات، و الأولوية بتحدد مين بيتنفذ الأول: `*` قبل `+`، و الأقواس بتغيّر الترتيب.\n`==` بيقارن القيمة بعد التحويل، و `===` بيقارن القيمة و النوع، فاستخدم `===` دايماً.",
 """<?php
declare(strict_types=1);
$a = 7;
$b = 2;
echo $a + $b, " ", $a - $b, " ", $a * $b, " ", intdiv($a, $b), " ", $a % $b, "\\n";
echo 2 + 3 * 4, "\\n";
echo (2 + 3) * 4, "\\n";
var_dump($a > $b, $a === 7, $a === "7");""",
 "اطبع ناتج 2 + 3 * 4 و ناتج (2 + 3) * 4، و اشرح في كومنت ليه النتيجتين مختلفين.",
 ["النتيجتين 14 و 20 ظاهرين", "في كومنت سطر واحد يشرح الأولوية"], 25)

add(3, "Conditions & Loops", "php-control-structures",
 "الـ `if` بيختار طريق، و الـ loops (`for`، `foreach`، `while`) بتكرر شغل على مجموعة بيانات.\n`foreach` هو اللي هتستخدمه أكتر حاجة مع الـ arrays، و `break` بيوقف اللف و `continue` بينط للي بعده.",
 """<?php
declare(strict_types=1);
foreach ([3, 8, 12] as $n) {
    echo $n, $n % 2 === 0 ? " even" : " odd", "\\n";
}
$sum = 0;
for ($i = 1; $i <= 5; $i++) {
    $sum += $i;
}
echo "sum=", $sum, "\\n";""",
 "اكتب loop بتطبع الأرقام من 1 لـ 10، بس تتخطى المضاعفات of 3 بـ `continue`.",
 ["الأرقام 3 و 6 و 9 مش ظاهرين", "الـ loop بتستخدم `continue` مش `if` متداخل"], 30)

add(4, "Functions & Scope", "php-functions",
 "الـ function بتغلّف منطق و تاخد parameters و ترجّع قيمة، و `declare(strict_types=1)` بتخلي الأنواع إجبارية.\nالمتغير اللي جوه الـ function مبيشوفش اللي برة (scope)، فلو محتاج تعدّل متغير خارجي مرّره بـ reference أو استخدم `global`.",
 """<?php
declare(strict_types=1);
function vat(float $amount, float $rate = 0.14): float
{
    return round($amount * $rate, 2);
}
$counter = 0;
function bump(): void
{
    global $counter;
    $counter++;
}
bump();
bump();
echo vat(100.0), "\\n", vat(100.0, 0.10), "\\n", $counter, "\\n";""",
 "اعمل function اسمها `discount(float $price, float $percent = 10): float` بترجّع السعر بعد الخصم، و جرّبها بالقيمة الافتراضية و بقيمة تانية.",
 ["النتيجتين مختلفتين و صح", "الـ function فيها return type `: float`"], 30)

add(5, "Arrays & Strings", "php-array",
 "الـ array في PHP هي map مرتبة: تقدر تخزّن فيها قيم بمفاتيح أرقام أو نصوص، و هي الـ structure اللي هتستخدمها في كل حاجة تقريباً.\nالنصوص بتتعامل معاها بـ functions جاهزة زي `trim` و `strlen` و `implode`، مش بتعديل يدوي.",
 """<?php
declare(strict_types=1);
$order = ['id' => 12, 'status' => 'paid', 'total' => 250.5];
$order['status'] = 'shipped';
echo count($order), " keys: ", implode(',', array_keys($order)), "\\n";
$items = ['pen', 'book'];
$items[] = 'bag';
echo implode(' | ', $items), "\\n";
$title = "  Laravel API  ";
echo "[", trim($title), "] len=", strlen(trim($title)), "\\n";
echo strtoupper(substr(trim($title), 0, 7)), "\\n";""",
 "عندك array فيها أسعار. اطبع مجموعها، و اطبع أغلى سعر باستخدام `max`، و اطبع الأسعار مرتبة تنازلي من غير ما تعدّل الأصل.",
 ["المجموع و الأغلى صح", "الـ array الأصلية ما اتغيرتش (استخدمت نسخة)"], 30)

add(6, "Error Handling", "php-error-handling",
 "الـ exception هي طريقة PHP تقول بيها إن حاجة غلط حصلت و مش قادر تكمل، و `try/catch` بيستقبلها بدل ما السكربت يقع.\n`finally` بيتنفذ في كل الحالات، و ده مكان مناسب لتنضيف الموارد.",
 """<?php
declare(strict_types=1);
function divide(float $a, float $b): float
{
    if ($b === 0.0) {
        throw new InvalidArgumentException('division by zero');
    }
    return $a / $b;
}
try {
    echo divide(10, 2), "\\n";
    echo divide(10, 0), "\\n";
} catch (InvalidArgumentException $e) {
    echo "caught: ", $e->getMessage(), "\\n";
} finally {
    echo "done\\n";
}""",
 "اعمل function `parseAge(string $value): int` بترمي `InvalidArgumentException` لو القيمة مش رقم أو أصغر من صفر، و استقبلها في `try/catch`.",
 ["الاستثناء بيظهر برسالة واضحة", "السكربت بيكمل بعد الـ catch (مش بيقع)"], 35)

add(7, "Classes & Objects", "php-oop-basics",
 "الـ class هي الشكل اللي بتوصف بيه حاجة (order، user)، و الـ object هو نسخة منها في الذاكرة.\nالـ constructor بيجهّز الـ object، و promoted properties (زي `public readonly int $id`) بتختصر التعريف و الإسناد في سطر.",
 """<?php
declare(strict_types=1);
class Order
{
    public function __construct(
        public readonly int $id,
        private float $total = 0.0,
    ) {
    }
    public function add(float $amount): void
    {
        $this->total += $amount;
    }
    public function total(): float
    {
        return $this->total;
    }
}
$order = new Order(12);
$order->add(100);
$order->add(50.5);
echo $order->id, " ", $order->total(), "\\n";""",
 "اعمل class `Product` فيها `id` و `price` و method `priceWithVat()` بترجّع السعر + 14%، و اعمل منها object و اطبع الناتج.",
 ["الـ object بيشتغل و بيطبع السعر بالضريبة", "الـ properties معرّفة في الـ constructor"], 35)

add(8, "Encapsulation", "php-visibility",
 "الـ encapsulation معناه تخلي البيانات جوه الـ object و تمنع التعديل المباشر عليها من برة، و تسمح بس من خلال methods بتتحقق من القيمة.\nده اللي بيمنع حالة زي رصيد سالب أو كمية مخزون تحت الصفر.",
 """<?php
declare(strict_types=1);
class Wallet
{
    private float $balance = 0.0;
    public function deposit(float $amount): void
    {
        if ($amount <= 0) {
            throw new InvalidArgumentException('amount must be positive');
        }
        $this->balance += $amount;
    }
    public function balance(): float
    {
        return $this->balance;
    }
}
$wallet = new Wallet();
$wallet->deposit(50);
echo $wallet->balance(), "\\n";
try {
    $wallet->deposit(-10);
} catch (InvalidArgumentException $e) {
    echo "rejected: ", $e->getMessage(), "\\n";
}""",
 "اعمل class `Stock` فيها `private int $quantity`، و method `remove(int $n)` بترفض السحب لو الكمية مش كافية.",
 ["الـ property مش بتتعدل من برة (private)", "محاولة سحب أكبر من المخزون بترمي exception"], 30)

add(9, "Inheritance", "php-inheritance",
 "الـ inheritance بتخلي class تورث خصائص و methods من class تانية، و تستخدم `parent::` عشان تنادي نسخة الأب.\nاستخدمها بس لما يكون فيه علاقة حقيقية (User هو Model)، لأن الوراثة الزيادة بتعقّد الكود.",
 """<?php
declare(strict_types=1);
class Model
{
    public function __construct(protected string $table)
    {
    }
    public function describe(): string
    {
        return "table: {$this->table}";
    }
}
class User extends Model
{
    public function describe(): string
    {
        return parent::describe() . " (user)";
    }
}
$user = new User('users');
echo $user->describe(), "\\n";
var_dump($user instanceof Model);""",
 "اعمل class `Shape` فيها method `area(): float` بترجّع 0، و class `Rectangle extends Shape` بتحسب المساحة صح، و اطبع مساحة مستطيل.",
 ["الـ child class بتعمل override صح", "الـ object بيعدّي `instanceof Shape`"], 35)

for x in L:
    x["expected"] = ""
json.dump(L, open('content/lessons.json','w',encoding='utf8'), ensure_ascii=False, indent=1)
print(len(L), "lessons written")
