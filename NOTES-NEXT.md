# حالة البناء - ملاحظات للجلسة الجاية

## المنصة (أخضر)
- `npx tsc --noEmit` نضيف، `npx next build` ناجح، vitest 19/19، Playwright 4/4.
- الاختبارات هي اللي بتفتح المراحل: 90% اجتياز، 20 سؤال لكل اختبار، سحب deterministic، التصحيح على السيرفر، بعد التصحيح redirect لصفحة المحطة.
- الدرجات اليدوية اتشالت خلاص (مفيش theory/practice/project/problem/final). الفاضي الوحيد: لينك الريبو (بيتحفظ، مفيش فحص) + تيك المواضيع.
- فحص الريبو التلقائي اتشال بالكامل.

## المحتوى
- 66 درس (Backend 1-3) + 60 سؤال (مرحلة 1 بس).
- `content/questions.json` = 3 أسئلة لكل درس مرحلة 1. المرحلتين 2 و 3 لسه من غير أسئلة (محتاجين 120 سؤال).
- مرحلة 3: 26 من 30 موضوع ليهم درس؛ الباقي محتاج engines مش موجودة.

## الجاي
1. أسئلة للمرحلتين 2 و 3 (`content-src/q_phase2.py` / `q_phase3.py` بنفس شكل `q_phase1_a.py`).
2. دمج شغل الوكلاء: `python3 content-src/merge_parts.py` ثم التحقق ثم seed ثم الاختبارات.
3. مرحلة 4 (Networking) لو مفيش وكيل عليها.

## أدوات
- PHP: `node content-src/run_lessons.mjs --write`
- SQL: `node content-src/run_lessons_sql.mjs --write` (PGlite = PostgreSQL 19)
- أسئلة: `node content-src/check_questions.mjs`
- دمج: `python3 content-src/merge_parts.py` (بيقرا `content-src/parts/*.json`)
- سيرفر: `(nohup npx next start -p 3100 > /tmp/next.log 2>&1 &)` بعد `next build`.
