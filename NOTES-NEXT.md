# حالة البناء - ملاحظات للجلسة الجاية

آخر تحديث: 7 ديسمبر 2026. كل رقم هنا متعدّد من `content/*.json` أو من تشغيل حقيقي.

## المنصة (أخضر)
- `npm run lint` 0 errors، `npx tsc --noEmit` نضيف، `npx next build` ناجح، `npx vitest run` **37 اختبار في 7 ملفات**، `npx playwright test` **8 اختبارات**.
- الاختبارات هي اللي بتفتح المراحل: 90% اجتياز، 20 سؤال لكل اختبار، سحب deterministic، التصحيح على السيرفر، بعد التصحيح redirect لصفحة المحطة.
- الدرجات اليدوية اتشالت (مفيش theory/practice/project/problem/final). الفاضي الوحيد: لينك الريبو (بيتحفظ، مفيش فحص) + تيك المواضيع.
- فحص الريبو التلقائي اتشال بالكامل.
- تحديد محاولات الدخول: 5 محاولات فاشلة للحساب و 50 للـ IP في 15 دقيقة، متخزّن في `LoginAttempt` و متغطي بـ `tests/ratelimit.test.ts`.

## الـ CI (أخضر على GitHub)
- `ci`: install → lint → tsc → `prisma db push` → seed → vitest → build → playwright.
- `lesson-engines`: Redis 8 + MongoDB 8.0 + Odoo 18 (على postgres 16) كـ service containers، و بيعيد تشغيل **23 درس** بـ `scripts/verify-engines.mjs` و بيفشل الـ job لو المخرج اختلف.
- **الأمانة بالرقم:** الـ CI بيغطي 23 درس من 611 (4%). الـ 588 الباقيين بيتحققوا محليًا بـ `handoff/verify_part.mjs` بس.

## المحتوى
- 877 مصدر، **611 درس (611 published، 0 draft)**، **1833 سؤال (3 لكل درس)**، 134 مرحلة، **1926 موضوع**.
- **1315 موضوع (68%) من غير درس** — اسم + مصدر بس. دول شغل ما بعد التسليم.
- 56 موضوع (3%) من غير مصدر رسمي خالص ("مفيش مصدر رسمي" في الواجهة).

## الجاي (بعد تسليم 12 ديسمبر)
1. دروس للمواضيع الـ1315 اللي من غير درس، على نفس المعيار (كود + مخرج حقيقي + 3 أسئلة).
2. job في GitHub للـ 588 درس اللي بيتحققوا محليًا بس (php/sql/js/ts/react/python/bash/csharp).
3. مصادر رسمية للمواضيع الـ56 اللي من غير مصدر.

## أدوات
- دروس المحركات (Redis/Mongo/Odoo): `node scripts/verify-engines.mjs --require-all` (محتاج سيرفرات شغالة)
- فاحص ملف وكيل واحد: `node handoff/verify_part.mjs content-src/parts/<name>.json`
- PHP: `node content-src/run_lessons.mjs --write` | SQL: `node content-src/run_lessons_sql.mjs --write` (PGlite = PostgreSQL 19)
- أسئلة: `node content-src/check_questions.mjs`
- دمج: `python3 content-src/merge_parts.py` (بيقرا `content-src/parts/*.json`) — لازم يتشغّل بعد `build_questions.py`
- سيرفر: `(nohup npx next start -p 3100 > /tmp/next.log 2>&1 &)` بعد `next build`.
