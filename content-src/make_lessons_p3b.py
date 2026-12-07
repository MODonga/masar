import json
P='content/lessons.json'
L=json.load(open(P,encoding='utf8'))
have={l['key'] for l in L}
def add(ii,topic,source,explanation,code,exercise,passcheck,minutes):
    k=f"backend/3/0/{ii}"
    if k in have: return
    L.append(dict(key=k,trackSlug="backend",phaseOrder=3,topic=topic,sourceSlug=source,lang="sql",
                  explanation=explanation,code=code.strip("\n"),expected="",exercise=exercise,
                  passCheck=passcheck,estMinutes=minutes,status="published",checkedAt="2026-12-06"))

add(12,"Window Functions","pg-window",
 "الـ window function بتحسب على مجموعة صفوف من غير ما تلغي الصفوف نفسها، عكس `group by` اللي بيلمّهم في صف واحد.\n`over (partition by ... order by ...)` بتحدد النافذة، فتقدر تعمل ترقيم و مجاميع تراكمية جنب كل صف.",
 """create table sales (id int primary key, region text, amount int);
insert into sales values
  (1, 'cairo', 100), (2, 'cairo', 250), (3, 'cairo', 80),
  (4, 'giza', 200), (5, 'giza', 60);
select id, region, amount,
       row_number() over (partition by region order by amount desc) as rn,
       sum(amount) over (partition by region) as region_total,
       sum(amount) over (order by id) as running_total
from sales
order by region, rn;""",
 "احسب لكل region الفرق بين كل صف و أعلى قيمة في نفس الـ region باستخدام `max(...) over`.",
 ["الـ `max over` مستخدم مش subquery", "الفرق محسوب لكل صف صح"], 40)

add(13,"Views","pg-view",
 "الـ view اسم محفوظ لاستعلام، فبتستخدمه كأنه جدول و الاستعلام بيتنفذ وقت القراءة.\nفايدتها إنك تخفي التعقيد و تمنع تكرار نفس الـ join في كل مكان، لكنها مش نسخة من البيانات.",
 """create table orders (id int primary key, customer text, total numeric(10,2));
insert into orders values (1, 'Mona', 250.00), (2, 'Ali', 80.00), (3, 'Mona', 120.00);
create view big_orders as
  select id, customer, total
  from orders
  where total >= 100;
select * from big_orders order by total desc;
select viewname from pg_views where schemaname = 'lesson';
insert into orders values (4, 'Sara', 500.00);
select count(*) as after_insert from big_orders;""",
 "اعمل view بيجمع مجموع الطلبات لكل customer، و استخدمه في استعلام بيفلتر على المجموع.",
 ["الـ view موجود في `pg_views`", "الاستعلام اللي فوقه بيستخدم الـ view مش الجدول"], 35)

add(14,"Stored Procedures","pg-procedure",
 "الـ procedure كود بيعيش في قاعدة البيانات و بيتنادى بـ `call`، و بيقدر يعمل تعديلات على بيانات كتير.\nاستخدمها لما المنطق لازم يشتغل جوه الـ database، مش بديل عن كود التطبيق في كل حاجة.",
 """create table accounts (id int primary key, balance numeric(10,2) not null);
insert into accounts values (1, 1000.00), (2, 500.00);
create procedure transfer(src int, dst int, amount numeric)
language plpgsql as $$
begin
  if amount <= 0 then
    raise exception 'amount must be positive';
  end if;
  update accounts set balance = balance - amount where id = src;
  update accounts set balance = balance + amount where id = dst;
end;
$$;
call transfer(1, 2, 250.00);
select id, balance from accounts order by id;""",
 "ضيف للـ procedure تحقق إن الرصيد كافي قبل التحويل، و جرّب تحويل أكبر من الرصيد.",
 ["التحقق جوه الـ procedure مش في التطبيق", "التحويل الغلط بيرمي exception"], 45)

add(15,"Constraints","pg-constraints",
 "الـ constraints هي قواعد بتمنع البيانات الغلط: `not null`، `unique`، `check`، `primary key`، `foreign key`.\nقيمتها إنها بتشتغل مهما كان مصدر البيانات (تطبيق، script، إنسان)، فمش بتعتمد على انتباه الكود.",
 """create table products (
  id int primary key,
  name text not null unique,
  price numeric(10,2) not null check (price > 0),
  stock int not null default 0 check (stock >= 0)
);
select conname, contype, pg_get_constraintdef(oid) as definition
from pg_constraint
where conrelid = 'products'::regclass
order by conname;""",
 "حاول تدخل صف بـ `price = -5` و صف بـ `name` مكرر، و سجل رسالة الخطأ لكل واحد.",
 ["الرفض جاي من الـ database مش من التطبيق", "الرسالة بتسمي الـ constraint"], 35)

add(16,"Indexes","pg-indexes",
 "الـ index structure إضافية بتخلي البحث بمفتاح يقرا صفحات أقل بدل ما يمر على الجدول كله.\nالثمن: مساحة أكبر و كتابة أبطأ، فمتعملش index على كل عمود من غير سبب.",
 """create table events (id int primary key, kind text, created_at date);
insert into events
select g, 'kind-' || (g % 10), date '2026-01-01' + (g % 100)
from generate_series(1, 2000) g;
select count(*) from events where kind = 'kind-3';
create index events_kind_idx on events (kind);
set enable_seqscan = off;
explain select count(*) from events where kind = 'kind-3';""",
 "قارن خطة الاستعلام قبل و بعد الـ index، و اكتب في كومنت إمتى الـ planner مش هيستخدمه.",
 ["الخطة بتفرق بين Seq Scan و Index/Bitmap scan", "فيه كومنت بيشرح إن الجداول الصغيرة بتخلي الـ index مش مستخدم"], 40)

add(17,"Composite Indexes","pg-indexes-multicolumn",
 "الـ composite index على أكتر من عمود بيفيد لو الاستعلام بيفلتر على العمود الأول في الـ index.\nالترتيب مهم: index على (a, b) بيخدم `where a = ...` و `where a = ... and b = ...`، مش `where b = ...` لوحده.",
 """create table logs (id int primary key, service text, level text, msg text);
insert into logs
select g, 'svc-' || (g % 5), case when g % 7 = 0 then 'error' else 'info' end,
       'msg ' || g
from generate_series(1, 3000) g;
create index logs_service_level_idx on logs (service, level);
set enable_seqscan = off;
explain select id from logs where service = 'svc-1' and level = 'error';
explain select id from logs where level = 'error';""",
 "اعمل index على (service, level, id) و شوف الاستعلام اللي بياخد الأعمدة التلاتة بيعمل إيه، و اكتب ليه الـ index ده مش هيخدم `where level = ...` لوحده.",
 ["الاستعلام اللي بيستخدم العمود الأول بياخد index scan", "الاستعلام اللي على العمود التاني لوحده مش بيستخدمه"], 40)

add(18,"Query Execution Plans","pg-explain",
 "الـ `explain` بيوريك خطة التنفيذ اللي الـ planner اختارها: أي جدول اتقرا إزاي، و التكلفة التقديرية.\n`explain analyze` بينفذ الاستعلام فعلاً و يحط الزمن و عدد الصفوف الحقيقي، و ده اللي بيفرق بين تخمين و قياس.",
 """create table users (id int primary key, email text not null, city text);
insert into users
select g, 'user' || g || '@example.com', 'city-' || (g % 20)
from generate_series(1, 5000) g;
explain (analyze, costs off, timing off)
select id from users where email = 'user42@example.com';""",
 "شغّل نفس الاستعلام بـ `analyze` قبل و بعد ما تضيف index على `email`، و قارن عدد الصفوف اللي اتقرأت.",
 ["الخطة قبل و بعد موثقة", "الفرق في rows مقاس مش متوقع"], 40)

add(19,"Query Optimization","pg-performance",
 "أول خطوة في التحسين هي القياس: `explain analyze` يقولك فين الوقت راح، مش تخمين.\nبعدها الأسباب المعتادة: index ناقص، استعلام بيجيب صفوف أكتر من اللازم، أو N+1 من التطبيق.",
 """create table items (id int primary key, sku text, price int, active bool);
insert into items
select g, 'sku-' || g, g % 500, (g % 4) <> 0
from generate_series(1, 5000) g;
explain (analyze, costs off, timing off)
select id, sku from items where active and price > 400;
create index items_active_price_idx on items (active, price);
explain (analyze, costs off, timing off)
select id, sku from items where active and price > 400;""",
 "خد استعلام بطيء عندك، قيسه بـ `explain analyze`، ضيف index مناسب، و قيس تاني و سجل الفرق.",
 ["القياس قبل و بعد موجود", "التحسين مبني على الخطة مش على تخمين"], 45)

add(20,"Transactions","pg-transactions",
 "الـ transaction مجموعة أوامر بتتنفذ كلها أو مفيش ولا واحد، و `commit` بيثبّت و `rollback` بيلغي.\n`savepoint` بيخليك تلغي جزء من الشغل من غير ما تلغي الـ transaction كلها.",
 """create table wallet (id int primary key, balance numeric(10,2));
insert into wallet values (1, 500.00);
begin;
update wallet set balance = balance - 100 where id = 1;
savepoint after_debit;
update wallet set balance = balance - 1000 where id = 1;
rollback to savepoint after_debit;
commit;
select balance from wallet where id = 1;
begin;
insert into wallet values (2, 50.00);
rollback;
select count(*) as after_rollback from wallet;""",
 "جرّب `rollback` كامل بعد تعديلين، و اكتب في كومنت الفرق بينه و بين `rollback to savepoint`.",
 ["النتيجة بعد الـ savepoint صح", "الصف اللي في الـ transaction الملغية مش موجود"], 40)

add(21,"ACID Properties","pg-glossary",
 "ACID أربع ضمانات: Atomicity (كلها أو ولا حاجة)، Consistency (القواعد محفوظة)، Isolation (المعاملات مش بتشوف شغل بعض ناقص)، Durability (المثبت بيفضل).\nالـ PostgreSQL بتوفرهم بالمحرك نفسه: WAL للـ durability و MVCC للـ isolation.",
 """create table ledger (id int primary key, amount numeric(10,2) not null check (amount <> 0));
begin;
insert into ledger values (1, 100);
rollback;
select count(*) as atomicity_check from ledger;
insert into ledger values (1, 100);
begin;
insert into ledger values (2, 0);
rollback;
select id, amount from ledger order by id;""",
 "اكتب في كومنت مثال لكل حرف من ACID، و حدد أي واحد فيهم الكود ده بيثبته.",
 ["مفيش صف اتسجل من الـ transaction الملغية", "الـ check constraint منع القيمة الغلط"], 40)

add(22,"Isolation Levels","pg-isolation",
 "مستوى الـ isolation بيحدد إيه اللي المعاملة بتشوفه من شغل المعاملات التانية: `read committed` هو الافتراضي، و `repeatable read` بيثبّت الرؤية.\n`serializable` بيحمي من كل الحالات الشاذة، و ثمنه إعادة محاولة المعاملة لما تتعارض.",
 """create table counters (id int primary key, hits int not null);
insert into counters values (1, 0);
show transaction_isolation;
begin isolation level repeatable read;
select hits from counters where id = 1;
update counters set hits = hits + 1 where id = 1;
select hits from counters where id = 1;
commit;
select current_setting('transaction_isolation') as back_to_default;""",
 "شغّل نفس الكود بـ `serializable`، و اكتب في كومنت إيه الفرق اللي بيتوقع يحصل لو معاملة تانية عدّلت نفس الصف.",
 ["مستوى الـ isolation ظاهر في الـ output", "الفرق بين المستويات مكتوب بوضوح"], 45)

L.sort(key=lambda l:l['key'])
json.dump(L,open(P,'w',encoding='utf8'),ensure_ascii=False,indent=1)
print(len(L),'total;',sum(1 for l in L if l.get('lang')=='sql'),'sql')
