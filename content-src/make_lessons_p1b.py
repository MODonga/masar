import json
L = json.load(open('content/lessons.json', encoding='utf8'))
have = {l['key'] for l in L}
def add(ii, topic, source, explanation, code, exercise, passcheck, minutes):
    k = f"backend/1/0/{ii}"
    if k in have: return
    L.append(dict(key=k, trackSlug="backend", phaseOrder=1, topic=topic, sourceSlug=source,
                  explanation=explanation, code=code.strip("\n"), expected="", exercise=exercise,
                  passCheck=passcheck, estMinutes=minutes, status="published", checkedAt="2026-12-06"))

add(11, "Polymorphism", "php-interfaces",
 "الـ polymorphism معناه: كود واحد بينادي method بنفس الاسم، و كل class بتنفذها بطريقتها.\nده اللي بيخليك تضيف طريقة دفع أو إشعار جديدة من غير ما تلمس الكود اللي بينادي.",
 """<?php
declare(strict_types=1);
interface Notifier
{
    public function send(string $to, string $body): string;
}
class EmailNotifier implements Notifier
{
    public function send(string $to, string $body): string
    {
        return "email to {$to}: {$body}";
    }
}
class SmsNotifier implements Notifier
{
    public function send(string $to, string $body): string
    {
        return "sms to {$to}: " . substr($body, 0, 10);
    }
}
function notifyAll(array $notifiers, string $to, string $body): void
{
    foreach ($notifiers as $notifier) {
        echo $notifier->send($to, $body), "\\n";
    }
}
notifyAll([new EmailNotifier(), new SmsNotifier()], "+201000000000", "order shipped");""",
 "ضيف class تالت `PushNotifier` بنفس الـ interface، و مرّره في نفس الـ function من غير ما تعدّل `notifyAll`.",
 ["الـ function ما اتعدلتش و بتشتغل مع الـ class الجديد", "التلاتة بيتنادوا بنفس الاسم `send`"], 35)

add(12, "Abstraction", "php-abstract",
 "الـ abstract class بتحدد الهيكل و الخطوات المشتركة، و تسيب التفاصيل اللي بتختلف لكل class تنفذها بنفسها.\nاللي بيستخدم الـ class بيشوف method واحدة واضحة، مش كل التفاصيل الداخلية.",
 """<?php
declare(strict_types=1);
abstract class PaymentGateway
{
    public function charge(float $amount): string
    {
        if ($amount <= 0) {
            throw new InvalidArgumentException('amount must be positive');
        }
        return $this->doCharge($amount);
    }
    abstract protected function doCharge(float $amount): string;
}
class FakeGateway extends PaymentGateway
{
    protected function doCharge(float $amount): string
    {
        return 'charged ' . number_format($amount, 2);
    }
}
$gateway = new FakeGateway();
echo $gateway->charge(250.5), "\\n";
try {
    $gateway->charge(0);
} catch (InvalidArgumentException $e) {
    echo 'rejected: ', $e->getMessage(), "\\n";
}""",
 "اعمل abstract class `Report` فيها method نهائية `render()` بتنادي `abstract protected function body(): string`، و class `SalesReport` بتنفذها.",
 ["الـ class الأب مش بيتعمل منه object (abstract)", "التحقق المشترك في الأب و التنفيذ في الابن"], 35)

add(13, "Interfaces", "php-interfaces",
 "الـ interface عقد: أي class بتنفذه لازم تعمل كل الـ methods اللي فيه، و من غير كود جواها.\nلما تكتب `Repository $repo` في parameter، انت بتقبل أي تنفيذ بيحترم العقد، و ده اللي بيخليك تبدل database بـ fake في الاختبارات.",
 """<?php
declare(strict_types=1);
interface Repository
{
    public function all(): array;
    public function find(int $id): ?string;
}
class InMemoryUsers implements Repository
{
    private array $rows = [1 => 'Mohamed', 2 => 'Sara'];
    public function all(): array
    {
        return $this->rows;
    }
    public function find(int $id): ?string
    {
        return $this->rows[$id] ?? null;
    }
}
function show(Repository $repo): void
{
    echo count($repo->all()), ' rows, find(2)=', $repo->find(2) ?? 'null', "\\n";
}
show(new InMemoryUsers());
var_dump(new InMemoryUsers() instanceof Repository);""",
 "ضيف method `count()` للـ interface و نفذها في الـ class، و اتأكد إن الكود لسه بيشتغل من غير تعديل في `show`.",
 ["الـ interface فيه 3 methods و الـ class منفذهم كلهم", "الكود اللي بياخد `Repository` ما اتغيرش"], 35)

add(15, "Data Structures", "php-spl",
 "الـ SPL فيها structures جاهزة مبنية بـ C و أسرع من إنك تعملها بنفسك: stack، queue، linked list، و fixed array.\nاختار الـ structure على حسب العملية اللي هتكررها: إضافة و حذف من الآخر (stack)، من الأول (queue)، وصول بمفتاح (array).",
 """<?php
declare(strict_types=1);
$stack = new SplStack();
$stack->push(1);
$stack->push(2);
$queue = new SplQueue();
$queue->enqueue(1);
$queue->enqueue(2);
echo 'stack pop: ', $stack->pop(), "\\n";
echo 'queue dequeue: ', $queue->dequeue(), "\\n";
$fixed = new SplFixedArray(3);
$fixed[0] = 'a';
echo 'fixed size: ', $fixed->getSize(), ' first: ', $fixed[0], "\\n";""",
 "اعمل stack و حط فيه 3 قيم، و طلعهم كلهم في loop، و اطبع القيم بالترتيب اللي خرجت بيه.",
 ["القيم بتخرج بترتيب معاكس للدخول", "الكود بيستخدم `SplStack` مش array عادي"], 30)

add(16, "Arrays & Linked Lists", "php-spldoublylinkedlist",
 "الـ linked list بتخزن كل عنصر مع رابط للي بعده، فالإضافة و الحذف من النص رخيصة، لكن الوصول للعنصر رقم 50 محتاج تمشي عليه.\nالـ array العادية أسرع في الوصول بالمفتاح، فالاختيار بيعتمد على العملية الأكتر تكراراً عندك.",
 """<?php
declare(strict_types=1);
$list = new SplDoublyLinkedList();
$list->push('b');
$list->push('c');
$list->unshift('a');
echo 'count: ', $list->count(), ' first: ', $list->bottom(), ' last: ', $list->top(), "\\n";
$list->rewind();
$out = [];
while ($list->valid()) {
    $out[] = $list->current();
    $list->next();
}
echo implode(' -> ', $out), "\\n";""",
 "حط 4 عناصر، احذف اللي في النص بـ `offsetUnset`، و اطبع القايمة قبل و بعد.",
 ["الحذف من النص بيشتغل من غير إعادة بناء القايمة", "الطباعة بتلف بالـ iterator مش بـ for على index"], 30)

add(17, "Stacks & Queues", "php-splqueue",
 "الـ stack بيطلع آخر حاجة دخلت (LIFO)، و الـ queue بتطلع أول حاجة دخلت (FIFO).\nفي الأنظمة الحقيقية: الـ queue للطلبات و الـ jobs اللي بتتنفذ بالترتيب، و الـ stack للتراجع (undo) و الـ parsing.",
 """<?php
declare(strict_types=1);
$stack = new SplStack();
$queue = new SplQueue();
foreach ([1, 2, 3] as $n) {
    $stack->push($n);
    $queue->enqueue($n);
}
$stackOut = [];
while (!$stack->isEmpty()) {
    $stackOut[] = $stack->pop();
}
$queueOut = [];
while (!$queue->isEmpty()) {
    $queueOut[] = $queue->dequeue();
}
echo 'stack out: ', implode(',', $stackOut), "\\n";
echo 'queue out: ', implode(',', $queueOut), "\\n";""",
 "اكتب function بتاخد نص و ترجّعه معكوس باستخدام `SplStack` بس (من غير `strrev`).",
 ["النتيجة معكوسة صح", "المدخلات و المخرجات في نفس الترتيب المتوقع للـ stack"], 30)

add(18, "Hash Tables", "php-array",
 "الـ array في PHP هي hash table: بتحول المفتاح لموقع في الذاكرة، فالوصول لقيمة بمفتاح تقريباً ثابت السرعة مهما كبر الحجم.\nده اللي بيخليها مناسبة للـ cache و العدّ (count) و التجميع (group by).",
 """<?php
declare(strict_types=1);
$cache = [];
$cache['user:1'] = 'Mohamed';
$cache['user:2'] = 'Sara';
var_dump(isset($cache['user:1']), isset($cache['user:9']));
echo count($cache), " keys\\n";
$counts = [];
foreach (['a', 'b', 'a', 'c', 'a'] as $key) {
    $counts[$key] = ($counts[$key] ?? 0) + 1;
}
print_r($counts);""",
 "اعمل array بتجمّع الطلبات حسب الحالة (paid، shipped) و اطبع عدد كل حالة، من غير ما تكرر على الحالات يدوي.",
 ["الناتج فيه 3 مفاتيح بعددها الصح", "الكود بيستخدم `?? 0` مش `isset` متداخل"], 30)

add(19, "Sets & Maps", "php-splobjectstorage",
 "الـ set بتخزن عناصر من غير تكرار، و الـ map بتربط مفتاح بقيمة، و في PHP الاتنين بيتعملوا بـ array أو بـ `SplObjectStorage` لما المفاتيح تكون objects.\n`SplObjectStorage` بتعرف تعمل set للـ objects (كل object مرة واحدة) و في نفس الوقت map لقيمة مع كل object.",
 """<?php
declare(strict_types=1);
$set = new SplObjectStorage();
$first = new stdClass();
$first->id = 1;
$second = new stdClass();
$second->id = 2;
$set->attach($first);
$set->attach($second);
$set->attach($first);
echo 'objects: ', count($set), "\\n";
var_dump($set->contains($second));
$map = new SplObjectStorage();
$map[$first] = 'owner';
echo $map[$first], "\\n";""",
 "اعمل set بأرقام فيها تكرار، و اطبع الأرقام من غير تكرار باستخدام array بمفاتيح، و قارن العدد قبل و بعد.",
 ["العدد قبل التكرار و بعده مختلفين", "مفيش loop مكرر على الناتج"], 30)

add(20, "Searching & Sorting", "php-sort",
 "البحث و الترتيب في PHP بيتموا بـ functions جاهزة مكتوبة بـ C: `sort` للترتيب، `usort` للترتيب بقاعدة من عندك، `in_array` و `array_search` للبحث.\nالفرق بينهم في الأداء و في إن `sort` بتعيد ترتيب المفاتيح، فلو المفاتيح مهمة استخدم `asort` أو `uasort`.",
 """<?php
declare(strict_types=1);
$prices = [250, 99.5, 400, 12];
sort($prices);
echo implode(',', $prices), "\\n";
$orders = [
    ['id' => 2, 'total' => 50.0],
    ['id' => 1, 'total' => 300.0],
];
usort($orders, fn (array $a, array $b): int => $b['total'] <=> $a['total']);
echo $orders[0]['id'], ' ', $orders[0]['total'], "\\n";
var_dump(in_array(400, $prices, true));
echo 'found at ', var_export(array_search(99.5, $prices, true), true), "\\n";""",
 "عندك array فيها أسماء و أعمار. رتّبها بالعمر تنازلياً بـ `usort`، و ابحث عن عمر معين بـ `array_search`.",
 ["الترتيب تنازلي صح بأسماء متماسكة مع أعمارها", "البحث بيستخدم `true` للمقارنة الصارمة"], 30)

L.sort(key=lambda l: l['key'])
json.dump(L, open('content/lessons.json','w',encoding='utf8'), ensure_ascii=False, indent=1)
print(len(L), 'lessons total;', sum(1 for l in L if l['phaseOrder']==1), 'in phase 1')
