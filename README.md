# مسار — منصة تعلّم وتحضير للشغل

منصة محلية (Next.js 16 + TypeScript + Prisma 7 / SQLite) بتعرض منهج تعلّم على شكل مسارات و مراحل، وكل مرحلة فيها مواضيع بمصادرها، دروس بأمثلة متشغّلة فعلاً، و اختبار بيتسحب من بنك أسئلة المحطة.

## التشغيل

```bash
npm install                 # بينصّب الحزم و بيولّد Prisma client (postinstall)
cp .env.example .env
# مفتاح الجلسات: 32 حرف على الأقل. من غيره السيرفر بيرفض يشتغل في وضع production
printf 'SESSION_SECRET=%s\n' "$(openssl rand -hex 32)" >> .env
npx prisma generate         # لو غيّرت prisma/schema.prisma
npx prisma db push
npx tsx scripts/seed.ts     # يحمّل المحتوى من content/*.json في قاعدة البيانات
npx next dev
```

قاعدة البيانات في `prisma/dev.db`، و `DATABASE_URL` في `.env` هو `file:./prisma/dev.db` (المسار بيتقرأ من جذر المشروع). Prisma 7 بيبني الـ client على driver adapter (`@prisma/adapter-better-sqlite3`)، و مبقاش بيقرأ `.env` لوحده، فـ `prisma.config.ts` و `scripts/seed.ts` و `tests/setup.ts` هما اللي بيحمّلوا `dotenv`. إعدادات الـ CLI (مسار الـ schema، الـ seed، رابط القاعدة) بقت في `prisma.config.ts` مش في `schema.prisma`.

الاختبارات:

```bash
npm run lint         # eslint (0 errors)
npx tsc --noEmit     # فحص الأنواع
npx vitest run       # 74 اختبار في 12 ملف: المحتوى، سلامة المراجع، التصحيح، الجلسات و الباسورد، تحديد المحاولات، الأمان و العزل بين مستخدمين
npx playwright test  # 14 اختبار: رحلة المتعلم كاملة، حد الـ 90%، القفل، رؤوس الأمان، التخطيط على 4 عروض (بيشغّل السيرفر لوحده على 3100)
```

## اللي جوه

- `content/` — المحتوى نفسه: `sources.json` (المصادر)، `lessons.json` (الدروس)، `questions.json` (الأسئلة)، `backend.json` و `fields.json` (المراحل والمواضيع).
- `content-src/` — سكربتات بناء المحتوى والدمج والفحص، و `parts/` فيها ملفات المحتوى اللي اتجمّعت.
- `handoff/verify_part.mjs` — الفاحص: بيشغّل مثال كل درس فعليًا (PHP, SQL, JS, TS, React, Python, Bash, C#) وبيقارن المخرجات بالمسجّل.
- `app/`, `lib/`, `prisma/` — المنصة.

## قواعد المحتوى

- كل مصدر اتفتح لايف واتسجل رابطه وعنوان الصفحة وتاريخ التحقق. لو مفيش مصدر رسمي، الموضوع بيقول كده صريح بدل ما يخترع لينك.
- كل درس فيه `expected` جاي من تشغيل حقيقي للمثال، مش مكتوب بالإيد.
- الدروس اللي مش قابلة لإعادة التشغيل هنا (زي Odoo ORM و C# على Unity) بتظهر بشارة "اتنفذت على جهاز المؤلف، مش متحقق تلقائيًا".
- التقييم على الاختبار بس: 20 سؤال بيتسحبوا من بنك المحطة، و الاجتياز 90%، ومفيش مؤقت.

## إزاي اتأكدنا إن الأمثلة بتشتغل

كل `expected` في المنصة جه من تشغيل حقيقي، بالأدوات دي:

| اللغة | المشغّل |
|---|---|
| PHP | php-wasm 8.4.1 (من غير openssl/mbstring/curl/composer) |
| SQL | PGlite 0.6.1 (PostgreSQL 19) |
| JavaScript | node 22 |
| TypeScript / React | tsx + react-dom/server + jsdom (NestJS مركّب) |
| Python | python 3.10.12 |
| Bash | bash في مجلد مؤقت |
| C# | dotnet 9.0.321 |
| Spark | pyspark 4.2.1 + Temurin JRE 17 |
| Redis | Redis 8.12.1 مبني من السورس (`redis-server` + `redis-cli --raw`) |
| MongoDB | MongoDB 8.0.38 (`mongod` + `mongosh` 8.0.38) |
| Odoo | Odoo 18.0 (فرع 18.0) على PostgreSQL 16.4، عن طريق `odoo shell` و XML-RPC على 8070 |

اللي لسه من غير مشغّل: Docker و Unity و أدوات مشابهة. المواضيع دي موجودة بمصادرها الرسمية بدون درس، لحد ما يبقى فيه مشغّل حقيقي.

## الأمان

- **تحديد محاولات الدخول**: 5 محاولات فاشلة لنفس الحساب خلال 15 دقيقة تقفل الحساب لحد ما أقدم محاولة تخرج من النافذة، و 50 محاولة فاشلة من نفس الـ IP خلال 15 دقيقة تقفل الـ IP. العدّ محفوظ في قاعدة البيانات (`LoginAttempt`) فمش بيتمسح بإعادة تشغيل السيرفر، و الدخول الناجح بيصفّر عدّاد الحساب.
- **كلمة السر**: bcrypt (cost 10)، و الحد الأدنى 10 حروف.
- **لينكات الإيميل**: تأكيد الإيميل و استعادة الباسورد بيمشوا بتوكن عشوائي (32 بايت) متخزن SHA-256 بس في `AuthToken`، صلاحية 24 ساعة للتأكيد و ساعة للاستعادة، استخدام واحد، و طلب جديد بيلغي اللينك القديم. الإرسال عبر Resend (`RESEND_API_KEY`، `MAIL_FROM`، `APP_URL`)؛ لو المفتاح مش موجود بيتسجل `mail: not configured` في اللوج و التوكن بيتخزن و التدفق بيكمل. `/forgot` و `/resend` عليهم rate limit لكل IP و لكل حساب، و رد `/forgot` واحد سواء الإيميل موجود أو لأ.
- **الجلسة**: JWT موقّع HS256، كوكي `httpOnly` + `sameSite=lax` + `secure` في production، صلاحية 30 يوم. في production السيرفر بيرفض يشتغل من غير `SESSION_SECRET` (32 حرف على الأقل).
- **التصحيح على السيرفر**: المتصفح بياخد نص السؤال و اختياراته بس، مفيش إجابة صحيحة و لا حقل درجة بيتبعت للعميل. السيرفر بيرفض أي محاولة إرسال مش مطابقة لمجموعة الأسئلة اللي هو نفسه اختارها (`QUESTIONS_MISMATCH`)، و بيحسب `total` و النتيجة عنده. الاختبار ده موجود في `tests/progress.test.ts` (إرسال سؤال واحد مرفوض، و إرسال 19 بدل 20 مرفوض، و إرسال id مش من المجموعة مرفوض).
- **القفل على السيرفر مش في الواجهة بس**: `toggleTopic` و `saveRepoUrl` و `gradePhaseTest` كلهم بيرفضوا المحطة المقفولة (`PHASE_LOCKED`) و بيرفضوا التصحيح من غير تسجيل في المجال (`NOT_ENROLLED`)، حتى لو حد بعت الفورم بإيده. الاختبارات في `tests/progress.test.ts` و `tests/isolation.test.ts`.
- **العزل بين المستخدمين**: مفيش أي مسار بياخد `userId` من المتصفح؛ كل استعلام بيتبني على المستخدم بتاع الجلسة. `tests/isolation.test.ts` بيعمل اتنين على نفس المجال و بيتأكد إن B مش شايف تقدّم A و لا محاولاته و لا لينك الريبو بتاعه.
- **رؤوس الأمان** (`next.config.mjs`): CSP (`default-src 'self'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`)، HSTS سنة كاملة، `X-Frame-Options: DENY`، `X-Content-Type-Options: nosniff`، `Referrer-Policy: no-referrer`. الـ CSP بيتبني لكل request بـ nonce في `middleware.ts`: `script-src 'self' 'nonce-…' 'strict-dynamic'` و `style-src 'self' 'nonce-…'`، من غير `'unsafe-inline'` خالص، و Next بيختم الـ bootstrap script بتاعه بنفس الـ nonce.
- **IP وراء proxy**: `x-forwarded-for` مش بيتقري غير لو `TRUSTED_PROXY=1` (أو `true`) في البيئة؛ غير كده كل الترافيك بيتحسب على مفتاح واحد `direct` و بالتالي حد الـ 50 محاولة بيبقى على مستوى الموقع كله. الافتراض ده مكتوب هنا و في `LIMITATIONS.md`: وراء proxy حقيقي (nginx, Cloudflare) لازم يتظبط `TRUSTED_PROXY=1` و إلا تحديد المحاولات بالـ IP بيبقى أوسع من اللازم، و لو السيرفر مكشوف على النت مباشرة تسيبه فاضي عشان الهيدر بيبقى مزوّر من العميل.
- **الحزم**: `npm audit` بيطلع 0 ثغرات (كان 4 high قبل ترقية `prisma@7`). `effect` مثبّت بـ `overrides` على 3.22.6 لأن `@prisma/config` بيثبّت 3.20.0 اللي واقع في نطاق CVE-2026-121707. التفاصيل في `docs/SECURITY-FINDINGS.md`.
- الملفات السرية (`​.env`, `prisma/dev.db`) مش بتترفع للريبو.

## الـ CI

فيه workflowين، و الاتنين بيشتغلوا على كل push و PR:

- `.github/workflows/ci.yml` — `npm ci` → `prisma generate` → lint → `tsc --noEmit` → `prisma db push` → seed → `vitest` → `next build` → `playwright test`، و بيرفع تقرير Playwright لو فشل حاجة.
- job `ui-quality` في `ci.yml` — بيبني المشروع و يشغّل `scripts/audit-ui.mjs` على 8 صفحات: label لكل حقل، h1 واحد و ترتيب عناوين سليم، مفيش overflow على 390/768/1280/1440، focus ظاهر، contrast، أبعاد الصور، طول الـ title و الوصف، `lang` و landmarks. أي مخالفة بترجّع exit 1.
- `.github/workflows/lessons.yml` — بيشغّل الدروس اللي محتاجة سيرفر حقيقي جوه GitHub Actions: Redis 8 و MongoDB 8.0 و Odoo 18 (على PostgreSQL 16) كـ service containers، و بيعيد تشغيل 23 درس (`scripts/verify-engines.mjs`) و يقارن المخرج المسجّل بالمخرج الجديد. أي اختلاف بيرجّع exit 1 فالـ job بيفشل، مش بيسجل بس.

**حدود التحقق بالرقم:** الـ CI بيعيد تشغيل **23 درس من 611** (Redis و MongoDB و Odoo). الـ **588** الباقيين (php, js, ts, sql, python, bash, react, csharp) بيتحققوا محليًا بـ `handoff/verify_part.mjs` بس — مفيش job ليهم على GitHub لحد الآن. فمش صح يقال إن المنصة "متحققة بالكامل في CI".

### لو درس فشل في Actions

1. افتح تبويب Actions → الـ run اللي عليه علامة حمراء → job `engines` → خطوة **Re-run every engine lesson and compare with the recorded output**.
2. في اللوج، كل درس ليه سطر: `ok <key> <engine>` لو مطابق، و `FAIL <key> <engine>` لو لأ.
3. تحت الجدول فيه بلوك `MISMATCH <key>` فيه سطرين: `recorded` (اللي في `content/lessons.json`) و `fresh` (اللي السيرفر طلعه دلوقتي)، و الفرق بينهم هو اللي بيتصلّح.
4. لو الرسالة `SKIP <key> (engine not configured)` يبقى الـ env مش متظبط (`REDIS_ADDR` / `MONGO_URI` / `ODOO_SHELL`)، و مع `--require-all` ده بيفشل الـ job كمان.
5. بعد التصليح: عدّل الدرس في `content-src/parts/*.json`، شغّل `python3 content-src/merge_parts.py`، و جرّب محليًا بنفس الـ env، و بعدين ارفع.

## حالة المحتوى

11 مجال، 134 مرحلة، 877 مصدر، 611 درس، 1833 سؤال. كل درس مخرجه المسجّل جه من تشغيل حقيقي، و 611 كلهم published — مفيش درس draft. منهم 23 درس بيتشغّلوا على سيرفرات حقيقية (Redis 8.12.1، MongoDB 8.0.38، Odoo 18.0 + PostgreSQL 16.4) و بيتعاد تشغيلهم في CI على GitHub Actions. مش كل مرحلة عندها دروس لكل مواضيعها: المواضيع اللي مفيش لها محرك قابل للتشغيل (Docker, Unity, و أدوات مشابهة) موجودة بمواضيعها و مصادرها الرسمية بدون درس.
