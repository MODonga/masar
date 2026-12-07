import json
P='content/lessons.json'
L=json.load(open(P,encoding='utf8'))
have={l['key'] for l in L}
def add(gi,ii,topic,source,explanation,code,exercise,passcheck,minutes):
    k=f"backend/3/{gi}/{ii}"
    if k in have: return
    L.append(dict(key=k,trackSlug="backend",phaseOrder=3,topic=topic,sourceSlug=source,lang="sql",
                  explanation=explanation,code=code.strip("\n"),expected="",exercise=exercise,
                  passCheck=passcheck,estMinutes=minutes,status="published",checkedAt="2026-12-06"))

add(0,0,"Database Concepts","pg-tutorial",
 "قاعدة البيانات فيها schemas، و الـ schema فيها tables، و الجدول هو اللي بيشيل البيانات فعلاً.\nكل استعلام بتكتبه بيشتغل جوه schema واحد افتراضياً، و ده اللي بيخليك تنظم جداول المشروع في مكان واحد.",
 """-- قاعدة البيانات = schemas، و الـ schema = tables
create table students (
  id integer primary key,
  name text not null
);
insert into students (id, name) values (1, 'Mona'), (2, 'Ali');
select table_schema, table_name
from information_schema.tables
where table_name = 'students';
select * from students order by id;""",
 "اعمل schema اسمه `training` و فيه جدول `courses`، و اطبع أسماء الجداول اللي جوه `training` من `information_schema.tables`.",
 ["الجدول ظاهر تحت schema `training`", "الاستعلام بيرجّع صف واحد بس"], 30)

add(0,1,"Relational Database Model","pg-queries-overview",
 "الموديل العلائقي بيمثل كل حاجة كـ relation (جدول) من صفوف، و العلاقة بين جدولين بتتعمل بقيمة مفتاح مش بـ pointer.\nعشان كده الاستعلام بيوصف النتيجة اللي عايزها، مش الخطوات اللي توصلها، و الـ planner هو اللي يقرر التنفيذ.",
 """create table customers (id integer primary key, name text not null);
create table orders (
  id integer primary key,
  customer_id integer not null references customers(id),
  total numeric(10,2) not null
);
insert into customers values (1, 'Mona'), (2, 'Ali');
insert into orders values (10, 1, 250.00), (11, 1, 80.50), (12, 2, 99.99);
select c.name, o.id as order_id, o.total
from customers c
join orders o on o.customer_id = c.id
order by o.id;""",
 "اكتب استعلام بيرجّع كل customer مع مجموع طلباته، و فكّر: هل محتاج تعرف إزاي الـ join بيتنفذ عشان تكتبه؟",
 ["النتيجة فيها 2 صفوف (Mona و Ali)", "المجموع محسوب بـ `sum` جوه `group by`"], 30)

add(0,2,"Tables, Rows, Columns","pg-ddl-basics",
 "الجدول بيتعرّف بأعمدة ليها types، و كل صف لازم يحترم الـ types و الـ constraints.\n`generated always as identity` بيخلي الـ id يتولد تلقائي، و `default` بيغطي الأعمدة اللي مش بتبعتلها قيمة.",
 """create table products (
  id integer generated always as identity primary key,
  name text not null,
  price numeric(10,2) not null,
  in_stock boolean not null default true
);
insert into products (name, price) values ('Keyboard', 45.00), ('Mouse', 20.00);
select id, name, price, in_stock from products order by id;
select column_name, data_type, is_nullable
from information_schema.columns
where table_name = 'products'
order by ordinal_position;""",
 "ضيف عمود `sku text unique` للجدول بـ `alter table`، و اطبع الأعمدة تاني و شوف ترتيبه في الآخر.",
 ["العمود الجديد ظاهر في `information_schema.columns`", "`is_nullable` بيوضح إنه nullable"], 30)

add(0,3,"Primary & Foreign Keys","pg-constraints",
 "الـ primary key بيمنع التكرار و بيعمل index تلقائي، و الـ foreign key بيمنع وجود صف بيشاور على صف مش موجود.\nالقيدين دول شغلهم إن البيانات الغلط تترفض من قاعدة البيانات نفسها، مش من الكود بس.",
 """create table authors (
  id integer generated always as identity primary key,
  name text not null unique
);
create table books (
  id integer generated always as identity primary key,
  title text not null,
  author_id integer not null references authors(id) on delete restrict
);
select conrelid::regclass::text as tbl, conname, contype
from pg_constraint
where conrelid in ('authors'::regclass, 'books'::regclass)
order by tbl, conname;""",
 "حاول تعمل `insert` لكتاب بـ `author_id = 999` (مش موجود) و شوف رسالة الخطأ، و بعدها امسح author عنده كتب و شوف الرفض.",
 ["رسالة الخطأ بتقول إن الـ foreign key اتخالف", "الحذف اترفض بسبب `on delete restrict`"], 35)

add(0,4,"Relationships","pg-fk",
 "أشهر علاقة في التطبيقات هي one-to-many: author واحد ليه كتب كتير، و الكتاب ليه author واحد.\nالمفتاح الأجنبي بيتحط في الجدول اللي في ناحية الـ many، و `left join` بيوريك اللي مالوش صف مقابل بـ 0.",
 """create table authors (id integer primary key, name text not null);
create table books (
  id integer primary key,
  title text not null,
  author_id integer not null references authors(id)
);
insert into authors values (1, 'Mona'), (2, 'Ali'), (3, 'Sara');
insert into books values (10, 'SQL Basics', 1), (11, 'Indexes', 1), (12, 'Testing', 2);
select a.name, count(b.id) as books
from authors a
left join books b on b.author_id = a.id
group by a.name
order by books desc, a.name;""",
 "اعمل علاقة many-to-many بين `books` و `tags` بجدول وسيط، و اطبع كل كتاب و الـ tags بتاعته.",
 ["جدول الوسيط فيه مفتاحين أجنبيين", "الاستعلام بيرجّع صف لكل كتاب مع tag"], 35)

add(0,5,"SELECT, INSERT, UPDATE, DELETE","pg-select",
 "الأربع أوامر دول هما أساس التعامل مع البيانات: `select` بيقرا، `insert` بيضيف، `update` بيعدل، `delete` بيمسح.\n`returning` بيرجّع الصفوف اللي اتغيرت، و ده بيوفر استعلام تاني بعد كل تعديل.",
 """create table tasks (
  id integer primary key,
  title text not null,
  done boolean not null default false
);
insert into tasks (id, title) values (1, 'read docs'), (2, 'write code')
returning id, title;
update tasks set done = true where id = 1
returning id, done;
delete from tasks where id = 2
returning id;
select * from tasks order by id;""",
 "اكتب `update` بيعدل صفوف كتير مرة واحدة بشرط، و اطبع عدد الصفوف اللي اتعدلت من غير ما تعمل استعلام تاني.",
 ["`returning` بيرجّع الصفوف المعدلة", "العدد مطابق للشرط"], 30)

add(0,6,"Joins بأنواعها","pg-table-expr",
 "الـ `join` بيجمع صفوف من جدولين على شرط، و نوعه بيحدد مصير الصفوف اللي ملهاش مقابل.\n`inner join` بيرمي اللي مالوش مقابل، و `left join` بيحتفظ بيهم و يحط `NULL` في أعمدة الجدول التاني.",
 """create table students (id integer primary key, name text not null);
create table enrollments (
  student_id integer not null references students(id),
  course text not null
);
insert into students values (1, 'Mona'), (2, 'Ali'), (3, 'Sara');
insert into enrollments values (1, 'SQL'), (1, 'PHP'), (2, 'SQL');
select s.name, e.course
from students s
inner join enrollments e on e.student_id = s.id
order by s.name, e.course;
select s.name, e.course
from students s
left join enrollments e on e.student_id = s.id
order by s.name, e.course nulls last;""",
 "اعمل `full outer join` بين جدولين صغيرين و اشرح في كومنت مين الصفوف اللي ظهرت من غير مقابل.",
 ["النتيجتين مختلفتين في عدد الصفوف", "الصفوف اللي ملهاش مقابل ظاهرة بـ `NULL`"], 40)

add(0,7,"Subqueries","pg-table-expr",
 "الـ subquery استعلام جوه استعلام، و بيتحسب قبل أو مع الاستعلام الخارجي حسب مكانه.\nلو رجّع قيمة واحدة بيتقارن بيها مباشرة، و لو رجّع عمود كامل بيتقارن بـ `in` أو `exists`.",
 """create table orders (id integer primary key, customer text not null, total numeric(10,2) not null);
insert into orders values (1, 'Mona', 250.00), (2, 'Ali', 80.00), (3, 'Mona', 120.00);
select round(avg(total), 2) as avg_total from orders;
select id, customer, total
from orders
where total > (select avg(total) from orders)
order by total desc;
select customer
from orders
group by customer
having sum(total) > (select 100);""",
 "استخدم `exists` عشان تجيب الـ customers اللي عندهم طلب أكبر من 200، و قارن النتيجة بـ `in`.",
 ["الـ `exists` بيرجّع نفس النتيجة الصح", "مفيش صفوف مكررة"], 40)

add(0,8,"CTEs","pg-cte",
 "الـ CTE هو `with` بيسمّي استعلام فرعي، فتقرا الاستعلام من فوق لتحت بدل ما تلف حوالين subqueries متداخلة.\nو النسخة `with recursive` بتلف على نفسها، و هي الطريقة الصح للتعامل مع شجرة أو هرمية.",
 """create table sales (id integer primary key, region text not null, amount numeric(10,2) not null);
insert into sales values (1, 'cairo', 100), (2, 'cairo', 250), (3, 'giza', 80), (4, 'giza', 20);
with by_region as (
  select region, sum(amount) as total
  from sales
  group by region
)
select region, total
from by_region
where total > 100
order by total desc;
with recursive nums(n) as (
  select 1
  union all
  select n + 1 from nums where n < 5
)
select n from nums;""",
 "اعمل CTE بيرجّع أعلى 2 regions بالمبيعات، و استخدمه في استعلام تاني بدل ما تكرر الـ aggregation.",
 ["الـ CTE اسمه واضح و مستخدم مرة واحدة بس", "الترتيب و العدد صح"], 40)

add(0,9,"Aggregate Functions","pg-aggregate",
 "الـ aggregate بتاخد صفوف كتير و ترجّع قيمة واحدة: `count`، `sum`، `avg`، `min`، `max`.\nمع `group by` بتحسب لكل مجموعة لوحدها، و `having` بيفلتر المجموعات بعد الحساب مش الصفوف.",
 """create table orders (id integer primary key, customer text not null, total numeric(10,2) not null);
insert into orders values (1, 'Mona', 250.00), (2, 'Ali', 80.00), (3, 'Mona', 120.00), (4, 'Sara', 40.00);
select count(*) as orders,
       count(distinct customer) as customers,
       sum(total) as sum_total,
       round(avg(total), 2) as avg_total,
       min(total) as min_total,
       max(total) as max_total
from orders;
select customer, count(*) as orders, sum(total) as total
from orders
group by customer
having count(*) > 1
order by total desc;""",
 "احسب متوسط قيمة الطلب لكل customer، و اطبع الـ customers اللي متوسطهم أعلى من متوسط كل الطلبات.",
 ["`group by` مع `having` شغالين", "المتوسطات مطابقة للحساب اليدوي"], 35)

L.sort(key=lambda l:l['key'])
json.dump(L,open(P,'w',encoding='utf8'),ensure_ascii=False,indent=1)
print(len(L),'lessons total;',sum(1 for l in L if l.get('lang')=='sql'),'sql')
