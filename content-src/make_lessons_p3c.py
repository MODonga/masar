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

add(24,"Locks","pg-locking",
 "الـ lock بيمنع تعديل نفس الصف من اتنين في نفس الوقت، و `select ... for update` بيقفل الصف لحد نهاية الـ transaction.\nبعد القفل تقدر تقرا و تعدل بأمان، و أي جلسة تانية تستنى أو ترفض حسب `nowait` و `skip locked`.",
 """create table jobs (id int primary key, state text not null);
insert into jobs values (1, 'queued'), (2, 'queued');
begin;
select id, state from jobs where id = 1 for update;
select locktype, mode, granted
from pg_locks
where pid = pg_backend_pid()
order by locktype, mode;
commit;
select count(*) as still_two from jobs;""",
 "اكتب استعلام بيقفل صف واحد بـ `for update skip locked` و يشرح إزاي ده بيخلي عاملين ياخدوا صفوف مختلفة.",
 ["القفل ظاهر في `pg_locks` جوه الـ transaction", "الكود بيوضح إن القفل بيخلص بالـ commit"], 40)

add(25,"MVCC","pg-mvcc",
 "الـ MVCC معناه إن كل تعديل بيكتب نسخة جديدة من الصف، و القراءة بتشوف النسخة اللي تنفع لوقتها من غير ما تستنى الكتابة.\nعشان كده القراءة و الكتابة مش بيتعارضوا، و النسخ القديمة بتتنضف بعدين بـ vacuum.",
 """create table docs (id int primary key, body text not null);
insert into docs values (1, 'v1');
select ctid, body from docs where id = 1;
update docs set body = 'v2' where id = 1;
select ctid, body from docs where id = 1;
select count(*) as visible_rows from docs;""",
 "اعمل تحديثين ورا بعض و اطبع `ctid` بعد كل واحد، و اكتب في كومنت إيه اللي حصل للنسخة القديمة.",
 ["الـ ctid بيتغير بعد الـ update", "عدد الصفوف الظاهرة بيفضل 1"], 40)

add(27,"Backup & Recovery","pg-backup",
 "النسخة الاحتياطية في PostgreSQL نوعين: logical (زي `pg_dump` و `copy`) و physical (نسخة من ملفات الـ cluster).\nالمهم تجرب الاسترجاع، مش تعمل النسخة و تفتكر إنها شغالة.",
 """create table orders (id int primary key, total numeric(10,2) not null);
insert into orders values (1, 100.00), (2, 250.50);
-- الـ copy بيرجّع البيانات في stdout، هنا مش بنطبعها
copy (select * from orders order by id) to stdout with (format csv, header true);
create table orders_backup as select * from orders;
delete from orders;
select (select count(*) from orders) as after_delete,
       (select count(*) from orders_backup) as backup_rows;
insert into orders select * from orders_backup;
select count(*) as restored from orders;""",
 "خد نسخة logical لجدول، امسح الجدول، و رجّعه، و أثبت إن عدد الصفوف و القيم رجعوا زي ما كانوا.",
 ["الاسترجاع اتعمل و اتقاس", "عدد الصفوف مطابق قبل و بعد"], 40)

add(28,"Migrations","pg-alter",
 "الـ migration تغيير في شكل الـ schema بيتطبق بنفس الترتيب على كل بيئة، و لازم يكون قابل للتراجع أو على الأقل آمن.\nالقاعدة العملية: ضيف العمود nullable، املأ البيانات، بعدها خليه `not null`.",
 """create table users (id int primary key, email text not null);
insert into users values (1, 'a@example.com'), (2, 'b@example.com');
alter table users add column created_at date;
update users set created_at = date '2026-01-01' where created_at is null;
alter table users alter column created_at set not null;
alter table users add constraint users_email_key unique (email);
select column_name, is_nullable
from information_schema.columns
where table_name = 'users'
order by ordinal_position;
select conname from pg_constraint where conrelid = 'users'::regclass order by conname;""",
 "اعمل migration تانية بتضيف عمود `status` بقيمة افتراضية، و اكتب في كومنت إزاي هترجعها لو حصلت مشكلة.",
 ["العمود الجديد اتضاف من غير ما يكسر الصفوف الموجودة", "فيه خطوة تراجع مكتوبة"], 45)

add(29,"PostgreSQL بعمق","pg-intro",
 "الـ PostgreSQL مش بس SQL: فيها types و extensions و إعدادات بتحكم الذاكرة و التزامن و التسجيل.\nقبل ما تظبط أي إعداد، اعرف قيمته الحالية من `pg_settings` بدل ما تعتمد على مقال.",
 """select current_setting('server_version') as version,
       current_setting('server_encoding') as encoding,
       current_setting('default_transaction_isolation') as default_isolation,
       current_setting('max_connections') as max_connections;
select datname from pg_database order by datname;
select count(*) as settings_available from pg_settings;""",
 "اعرض كل الإعدادات اللي اسمها فيه `wal` من `pg_settings`، و اختار 3 منهم و اشرح كل واحد بيعمل إيه.",
 ["القيم مقروءة من الـ database نفسها", "الشرح مبني على وصف الإعداد في `pg_settings`"], 45)

L.sort(key=lambda l:l['key'])
json.dump(L,open(P,'w',encoding='utf8'),ensure_ascii=False,indent=1)
print(len(L),'total;',sum(1 for l in L if l.get('lang')=='sql'),'sql')
