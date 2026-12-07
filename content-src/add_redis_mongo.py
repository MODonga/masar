# -*- coding: utf-8 -*-
"""Adds the 5 Redis/MongoDB lessons + questions and fixes odoo/5/0/11.

Run once; every string here was produced by a real run:
  redis  : /tmp/redis-8.12.1/src/redis-cli --raw -p 6390
  mongo  : mongosh 8.0.38 --quiet --norc
  odoo   : odoo-bin shell 18.0 on PostgreSQL 16.4
"""
import json

DAY = '2026-12-07'
P = 'content-src/parts/'


def load(f):
    return json.load(open(P + f, encoding='utf8'))


def save(f, d):
    with open(P + f, 'w', encoding='utf8') as fh:
        json.dump(d, fh, ensure_ascii=False, indent=1)
        fh.write('\n')


def touch_source(d, slug):
    for s in d.get('sources', []):
        if s['slug'] == slug:
            s['checkedAt'] = DAY
            return True
    return False


def add_source(d, src):
    if not touch_source(d, src['slug']):
        d.setdefault('sources', []).append(src)


REDIS_WITH = 'Redis 8.12.1 (redis-server + redis-cli, built from source)'
MONGO_WITH = 'MongoDB 8.0.38 (mongod + mongosh)'
ODOO_WITH = 'Odoo 18.0 shell on PostgreSQL 16.4 (owner re-run)'

lessons = [
    {
        'key': 'backend/3/0/30',
        'trackSlug': 'backend',
        'phaseOrder': 3,
        'topic': 'Redis للتخزين المؤقت وإدارة البيانات المؤقتة',
        'sourceSlug': 'redis-develop',
        'lang': 'redis',
        'explanation': 'Redis مخزن key/value بياناته في الـ memory، بتخزّن قيمة تحت اسم (key) و ترجّعها في خطوة واحدة بدل ما تسأل الداتابيز كل مرة.\nالـ TTL بيحدد مدة الصلاحية بالثواني، فأول ما الوقت يخلص الـ key بيختفي لوحده، و ده اللي بيمنع الـ cache إنه يفضل قديم.',
        'code': 'SET user:1:name "Mona"\nGET user:1:name\nEXPIRE user:1:name 60\nEXISTS user:1:name\nDEL user:1:name\nEXISTS user:1:name',
        'expected': 'OK\nMona\n1\n1\n1\n0\n',
        'exercise': 'خزّن key اسمه `user:2:name` بالقيمة `Ali`، حدد له 30 ثانية بـ `EXPIRE`، و اطبع `EXISTS` قبل الحذف و بعده.',
        'passCheck': ['الـ `GET` بيرجع نفس القيمة اللي اتخزنت', '`EXISTS` بترجع 0 بعد `DEL`'],
        'estMinutes': 25,
        'status': 'published',
        'checkedAt': DAY,
        'executedWith': REDIS_WITH,
        'executedAt': DAY,
    },
    {
        'key': 'backend/3/0/31',
        'trackSlug': 'backend',
        'phaseOrder': 3,
        'topic': 'MongoDB لفهم قواعد البيانات غير العلائقية ومتى تكون مناسبة',
        'sourceSlug': 'mongo-intro',
        'lang': 'mongo',
        'explanation': 'MongoDB بيخزّن documents بصيغة JSON-like جوه collections، و الـ collection مش بتفرض schema ثابت زي الجدول في SQL.\nعشان كده documents في نفس الـ collection ممكن يختلف شكلها، و بتسأل بـ filter زي `{ age: { $gt: 25 } }` بدل `WHERE`.',
        'code': "const d = db.getSiblingDB('masar_demo');\nd.users.drop();\nd.users.insertMany([\n  { name: 'Mona', age: 24, tags: ['php', 'sql'] },\n  { name: 'Ali', age: 31, tags: ['js'] },\n]);\nprint('count', d.users.countDocuments());\nprint('mona', d.users.findOne({ name: 'Mona' }).tags.join(','));\nprint('older', d.users.countDocuments({ age: { $gt: 25 } }));",
        'expected': 'count 2\nmona php,sql\nolder 1\n',
        'exercise': 'ضيف document تالت باسم `Sara` و عمرها 28، و اطبع عدد اللي أعمارهم أكبر من 25 بعد الإضافة.',
        'passCheck': ['عدد الـ documents المطبوع 2', 'الـ filter ب `$gt` بيرجع 1'],
        'estMinutes': 30,
        'status': 'published',
        'checkedAt': DAY,
        'executedWith': MONGO_WITH,
        'executedAt': DAY,
    },
    {
        'key': 'backend/6/0/29',
        'trackSlug': 'backend',
        'phaseOrder': 6,
        'topic': 'Redis',
        'sourceSlug': 'laravel-redis',
        'lang': 'redis',
        'explanation': "Laravel بيوصل Redis بالـ facade: `Redis::set('name', 'Taylor')` و `Redis::get('name')`، و تحت الكواليس ده أمر `SET` و `GET` على نفس السيرفر.\nالـ connection config فيه `prefix`، فلو ظابطه هتلاقي الـ key في Redis بالشكل `<prefix>name` بدل `name`.",
        'code': 'SET name "Taylor"\nGET name\nEXISTS name\nDEL name',
        'expected': 'OK\nTaylor\n1\n1\n',
        'exercise': "خزّن `user:profile:15` بالقيمة `Mona` بالأمر `SET` و اقراها بـ `GET`، زي ما `Redis::get('user:profile:15')` بيعمل.",
        'passCheck': ['`SET` رجّع `OK`', '`GET` رجّع نفس القيمة اللي اتخزنت'],
        'estMinutes': 20,
        'status': 'published',
        'checkedAt': DAY,
        'executedWith': REDIS_WITH,
        'executedAt': DAY,
    },
    {
        'key': 'backend/11/2/4',
        'trackSlug': 'backend',
        'phaseOrder': 11,
        'topic': 'Redis',
        'sourceSlug': 'd-redis',
        'lang': 'redis',
        'explanation': 'في السيرفر Redis بيشتغل process مستقلة، و أول حاجة تتأكد منها بعد النشر إنه بيرد على `PING` بـ `PONG`.\nبعد كده بتكتب key و تقراه، و `TYPE` بيقولك نوع الـ value اللي متخزن فعلاً.',
        'code': 'PING\nSET deploy:health "ok"\nGET deploy:health\nTYPE deploy:health',
        'expected': 'PONG\nOK\nok\nstring\n',
        'exercise': 'اعمل `HSET deploy:info role cache` و اطبع `TYPE deploy:info`، و قارن الناتج بـ `TYPE` بتاع الـ key اللي فوق.',
        'passCheck': ['`PING` بيرجع `PONG`', '`TYPE` بيرجع `string` للـ key اللي اتخزن بـ `SET`'],
        'estMinutes': 20,
        'status': 'published',
        'checkedAt': DAY,
        'executedWith': REDIS_WITH,
        'executedAt': DAY,
    },
    {
        'key': 'backend/12/0/3',
        'trackSlug': 'backend',
        'phaseOrder': 12,
        'topic': 'Redis Internals Basics',
        'sourceSlug': 'p-evict',
        'lang': 'redis',
        'explanation': 'لما الذاكرة توصل لـ `maxmemory`، Redis بيطبّق `maxmemory-policy`: `noeviction` بيرجع error للكتابة، و `allkeys-lru` بيشيل الـ key الأقل استخدامًا مؤخرًا.\nالـ policy بتتغير على السيرفر الشغال بأمر `CONFIG SET` من غير restart، و بتتقرأ بـ `CONFIG GET`.',
        'code': 'CONFIG SET maxmemory-policy allkeys-lru\nCONFIG GET maxmemory-policy\nCONFIG SET maxmemory-policy noeviction\nCONFIG GET maxmemory-policy',
        'expected': 'OK\nmaxmemory-policy\nallkeys-lru\nOK\nmaxmemory-policy\nnoeviction\n',
        'exercise': 'غيّر الـ policy لـ `allkeys-lfu` و اقراها بـ `CONFIG GET`، و رجّعها `noeviction` في الآخر.',
        'passCheck': ['`CONFIG SET` بيرجع `OK`', '`CONFIG GET` بيرجع الـ policy الجديدة بعد التغيير'],
        'estMinutes': 30,
        'status': 'published',
        'checkedAt': DAY,
        'executedWith': REDIS_WITH,
        'executedAt': DAY,
    },
]

OUT_PROMPT = 'لو شغّلت مثال الدرس ده زي ما هو، الـ output هيبقى إيه؟'
OUT_WHY = 'ده الـ output اللي طلع فعلاً لما المثال اتشغل.'

questions = [
    # ---- backend/3/0/30 ----
    {'id': 'backend/3/0/30#q1', 'lessonKey': 'backend/3/0/30', 'phaseKey': 'backend/3', 'kind': 'concept',
     'prompt': 'إيه فايدة الـ TTL على key في Redis؟',
     'options': ['الـ key بيتشال تلقائيًا بعد المدة', 'القيمة بتتشفر', 'بيعمل backup للـ key', 'بيغيّر نوع القيمة'],
     'correctIndex': 0, 'why': '`EXPIRE` بيحدد مدة بالثواني، و أول ما تخلص الـ key بيختفي لوحده.'},
    {'id': 'backend/3/0/30#q2', 'lessonKey': 'backend/3/0/30', 'phaseKey': 'backend/3', 'kind': 'concept',
     'prompt': '`EXISTS` بترجع إيه لو الـ key اتحذف؟',
     'options': ['0', '1', 'nil', 'error'],
     'correctIndex': 0, 'why': '`EXISTS` بترجع عدد الـ keys الموجودة، فبعد `DEL` بترجع 0.'},
    {'id': 'backend/3/0/30#q3', 'lessonKey': 'backend/3/0/30', 'phaseKey': 'backend/3', 'kind': 'output',
     'prompt': OUT_PROMPT,
     'options': ['OK\nMona\n1\n1\n1\n0', 'Mona\nOK\n1\n1\n0\n1', 'OK\nMona\n1\n0\n1\n0', 'OK\nmona\n1\n1\n1\n0'],
     'correctIndex': 0, 'why': OUT_WHY},
    # ---- backend/3/0/31 ----
    {'id': 'backend/3/0/31#q1', 'lessonKey': 'backend/3/0/31', 'phaseKey': 'backend/3', 'kind': 'concept',
     'prompt': 'الـ collection في MongoDB بتفرض schema ثابت زي الجدول في SQL؟',
     'options': ['لأ، documents في نفس الـ collection ممكن تختلف', 'أيوة، بنفس صرامة الجدول', 'أيوة، بس في الـ sharding بس', 'لأ، لأنها مش بتخزّن documents'],
     'correctIndex': 0, 'why': 'الـ collection مش بتفرض شكل ثابت، و ده اللي بيسمح بـ flexible schema.'},
    {'id': 'backend/3/0/31#q2', 'lessonKey': 'backend/3/0/31', 'phaseKey': 'backend/3', 'kind': 'concept',
     'prompt': '`{ age: { $gt: 25 } }` معناه إيه؟',
     'options': ['age أكبر من 25', 'age أصغر من 25', 'age يساوي 25', 'age مش موجود خالص'],
     'correctIndex': 0, 'why': '`$gt` اختصار greater than.'},
    {'id': 'backend/3/0/31#q3', 'lessonKey': 'backend/3/0/31', 'phaseKey': 'backend/3', 'kind': 'output',
     'prompt': OUT_PROMPT,
     'options': ['count 2\nmona php,sql\nolder 1', 'count 2\nmona php,sql\nolder 2', 'count 3\nmona php,sql\nolder 1', 'count 2\nmona sql,php\nolder 1'],
     'correctIndex': 0, 'why': OUT_WHY},
    # ---- backend/6/0/29 ----
    {'id': 'backend/6/0/29#q1', 'lessonKey': 'backend/6/0/29', 'phaseKey': 'backend/6', 'kind': 'concept',
     'prompt': "`Redis::set('name', 'Taylor')` بيبعت للسيرفر أنهي أمر؟",
     'options': ['SET', 'GET', 'HSET', 'PUBLISH'],
     'correctIndex': 0, 'why': 'الـ facade بتنادي أمر `SET` على نفس الـ key.'},
    {'id': 'backend/6/0/29#q2', 'lessonKey': 'backend/6/0/29', 'phaseKey': 'backend/6', 'kind': 'concept',
     'prompt': 'الـ `prefix` في connection config بيعمل إيه؟',
     'options': ['بيتضاف قبل اسم الـ key', 'بيتشال من اسم الـ key', 'بيغيّر البورت', 'بيشفّر الاتصال'],
     'correctIndex': 0, 'why': 'كل الـ keys بتبقى `<prefix><name>`، فمينفعش تلاقي `name` لوحده.'},
    {'id': 'backend/6/0/29#q3', 'lessonKey': 'backend/6/0/29', 'phaseKey': 'backend/6', 'kind': 'output',
     'prompt': OUT_PROMPT,
     'options': ['OK\nTaylor\n1\n1', 'OK\ntaylor\n1\n1', 'Taylor\nOK\n1\n1', 'OK\nTaylor\n0\n1'],
     'correctIndex': 0, 'why': OUT_WHY},
    # ---- backend/11/2/4 ----
    {'id': 'backend/11/2/4#q1', 'lessonKey': 'backend/11/2/4', 'phaseKey': 'backend/11', 'kind': 'concept',
     'prompt': 'بعد نشر Redis، أنهي أمر بيتأكد بسرعة إن السيرفر شغال و بيرد؟',
     'options': ['PING', 'SAVE', 'SELECT', 'BGREWRITEAOF'],
     'correctIndex': 0, 'why': '`PING` أرخص فحص: بيرد `PONG` على طول.'},
    {'id': 'backend/11/2/4#q2', 'lessonKey': 'backend/11/2/4', 'phaseKey': 'backend/11', 'kind': 'concept',
     'prompt': '`TYPE` بترجع إيه لـ key متخزن بـ `SET`؟',
     'options': ['string', 'hash', 'list', 'none'],
     'correctIndex': 0, 'why': '`SET` بيخزّن string، حتى لو القيمة رقم.'},
    {'id': 'backend/11/2/4#q3', 'lessonKey': 'backend/11/2/4', 'phaseKey': 'backend/11', 'kind': 'output',
     'prompt': OUT_PROMPT,
     'options': ['PONG\nOK\nok\nstring', 'PONG\nOK\nok\nnone', 'PING\nOK\nok\nstring', 'PONG\nOK\nOK\nstring'],
     'correctIndex': 0, 'why': OUT_WHY},
    # ---- backend/12/0/3 ----
    {'id': 'backend/12/0/3#q1', 'lessonKey': 'backend/12/0/3', 'phaseKey': 'backend/12', 'kind': 'concept',
     'prompt': '`noeviction` لما الذاكرة توصل لـ `maxmemory` بيعمل إيه؟',
     'options': ['بيرجع error للكتابة الجديدة', 'بيشيل أقدم key', 'بيرفع الـ maxmemory لوحده', 'بيوقف السيرفر'],
     'correctIndex': 0, 'why': '`noeviction` مش بيشيل حاجة، فالأمر اللي محتاج ذاكرة زيادة بيرجع error.'},
    {'id': 'backend/12/0/3#q2', 'lessonKey': 'backend/12/0/3', 'phaseKey': 'backend/12', 'kind': 'concept',
     'prompt': '`allkeys-lru` بتشيل أنهي key؟',
     'options': ['الأقل استخدامًا مؤخرًا (LRU)', 'الأكبر حجمًا', 'اللي ملهاش TTL', 'الأقدم في تاريخ الإنشاء'],
     'correctIndex': 0, 'why': 'LRU = least recently used، يعني اللي لسه مستخدمش من مدة.'},
    {'id': 'backend/12/0/3#q3', 'lessonKey': 'backend/12/0/3', 'phaseKey': 'backend/12', 'kind': 'output',
     'prompt': OUT_PROMPT,
     'options': ['OK\nmaxmemory-policy\nallkeys-lru\nOK\nmaxmemory-policy\nnoeviction',
                 'OK\nmaxmemory-policy\nnoeviction\nOK\nmaxmemory-policy\nallkeys-lru',
                 'maxmemory-policy\nallkeys-lru\nOK\nmaxmemory-policy\nnoeviction',
                 'OK\nmaxmemory-policy\nallkeys-lfu\nOK\nmaxmemory-policy\nnoeviction'],
     'correctIndex': 0, 'why': OUT_WHY},
]

# ---- write part files ----
d46 = load('backend-4-6.json')
add_source(d46, {'slug': 'redis-develop', 'name': 'Redis: Develop with Redis', 'url': 'https://redis.io/docs/latest/develop/',
                 'version': 'Redis 8', 'kind': 'official-docs', 'pageTitle': 'Develop with Redis',
                 'httpStatus': 200, 'checkedAt': DAY})
add_source(d46, {'slug': 'mongo-intro', 'name': 'MongoDB: Introduction', 'url': 'https://www.mongodb.com/docs/manual/introduction/',
                 'version': 'MongoDB 8.0', 'kind': 'official-docs',
                 'pageTitle': 'What is MongoDB? An Overview of the Database - Database Manual - MongoDB Docs',
                 'httpStatus': 200, 'checkedAt': DAY})
touch_source(d46, 'laravel-redis')
d46['lessons'] = [l for l in d46['lessons'] if l['key'] not in {x['key'] for x in lessons}] + lessons[:3]
d46['questions'] = [q for q in d46['questions'] if q['lessonKey'] not in {'backend/3/0/30', 'backend/3/0/31', 'backend/6/0/29'}] + [q for q in questions if q['lessonKey'] in {'backend/3/0/30', 'backend/3/0/31', 'backend/6/0/29'}]
save('backend-4-6.json', d46)

d714 = load('backend-7-14.json')
touch_source(d714, 'd-redis')
touch_source(d714, 'p-evict')
d714['lessons'] = [l for l in d714['lessons'] if l['key'] not in {x['key'] for x in lessons}] + lessons[3:]
d714['questions'] = [q for q in d714['questions'] if q['lessonKey'] not in {'backend/11/2/4', 'backend/12/0/3'}] + [q for q in questions if q['lessonKey'] in {'backend/11/2/4', 'backend/12/0/3'}]
save('backend-7-14.json', d714)

# ---- odoo/5/0/11: stable facts only ----
f2 = load('fields-2.json')
touch_source(f2, 'od-orm')
ODOO_EXPECTED = "name res.partner\ntable res_partner\ndelegates {'res.partner': 'partner_id'}\nvia res.partner\nsame_model True\n"
for l in f2['lessons']:
    if l['key'] == 'odoo/5/0/11':
        l['explanation'] = ('الوراثة في Odoo نوعين: `_inherit` بتوسّع نفس الموديل و نفس الجدول، فـ `_name` و `_table` مبيتغيروش مهما زادت الموديولات اللي بتورث فيه.\n'
                            'و `_inherits` (بالـ s) تفويض: الموديل بيعتمد على موديل تاني عن طريق many2one، فالحقول بتيجي من هناك.')
        l['code'] = ("Partner = env['res.partner']\n"
                     "Users = env['res.users']\n"
                     "print('name', Partner._name)\n"
                     "print('table', Partner._table)\n"
                     "print('delegates', Users._inherits)\n"
                     "print('via', Users._fields['partner_id'].comodel_name)\n"
                     "print('same_model', Users._inherits['res.partner'] == 'partner_id')")
        l['expected'] = ODOO_EXPECTED
        l['exercise'] = 'اطبع `env[\'res.users\']._table` و قارنه بـ `res_partner`: ليه الجدولين مختلفين رغم إن `_inherits` بيورث من `res.partner`؟'
        l['passCheck'] = ['`_name` و `_table` مطبوعين زي ما هما متعرّفين', 'خريطة الـ delegation مطبوعة زي ما هي متعرّفة']
        l['status'] = 'published'
        l['checkedAt'] = DAY
        l['executedWith'] = ODOO_WITH
        l['executedAt'] = DAY
for q in f2['questions']:
    if q['id'] == 'odoo/5/0/11#q3':
        q['options'] = ["name res.partner\ntable res_partner\ndelegates {'res.partner': 'partner_id'}\nvia res.partner\nsame_model True",
                        "name res.partner\ntable res_partner\ndelegates {}\nvia res.partner\nsame_model False",
                        "name res.users\ntable res_users\ndelegates {'res.partner': 'partner_id'}\nvia res.partner\nsame_model True",
                        "name res.partner\ntable res_partner\ndelegates {'res.users': 'partner_id'}\nvia res.users\nsame_model True"]
        q['correctIndex'] = 0
        q['why'] = OUT_WHY
save('fields-2.json', f2)

print('lessons added:', len(lessons), '| questions added:', len(questions))
