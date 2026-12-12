# تسليم مسار — من الصفر في 5 خطوات

محتاج بس Node 22 و npm. مفيش Docker، مفيش سيرفر خارجي، مفيش قاعدة بيانات تتنصب.

```bash
npm install                                   # 1) الحزم + توليد Prisma client
cp .env.example .env                          # 2) الإعدادات
printf 'SESSION_SECRET=%s\n' "$(openssl rand -hex 32)" >> .env
npx prisma db push                            # 3) جداول قاعدة البيانات
npx tsx scripts/seed.ts                       # 4) تحميل المحتوى
npx next dev                                  # 5) التشغيل على http://localhost:3000
```

بعد الخطوة الخامسة: افتح `/register` و اعمل حساب، بعدها `/tracks` و اختار مسار.

## إيه اللي المفروض تشوفه بعد الخطوة 4

`11 tracks 134 phases 6 resources 877 sources 611 lessons 1833 questions`

لو الأرقام دي مختلفة، المحتوى مش اللي اتسلّم.

## التحقق قبل ما تسلّم

| الأمر | النتيجة المتوقعة |
| --- | --- |
| `npm run lint` | 0 errors |
| `npx tsc --noEmit` | 0 |
| `npx vitest run` | 74 اختبار في 12 ملف، كلهم ناجحين |
| `npx playwright test` | 14 اختبار، كلهم ناجحين |
| `npm audit` | 0 ثغرات |
| `node handoff/verify_part.mjs content/lessons.json --run-only --lang php` | 95 درس، 0 problems (و نفس الأمر لكل لغة) |

## حاجات لازم تعرفها

- **محلي بس.** مفيش استضافة، و ده قرار Mohamed (6 ديسمبر). المشروع بيشتغل على جهازك.
- **قاعدة البيانات** في `prisma/dev.db`، و المسار في `DATABASE_URL` جوه `.env` هو `file:./prisma/dev.db`. نسخة احتياطية = نسخ الملف ده.
- **`.env` و `prisma/dev.db` مش في الريبو** عن قصد. على جهاز جديد لازم تعملهم بالخطوتين 2 و 3.
- **الإيميل اختياري في التشغيل**: من غير `RESEND_API_KEY` الحساب بيتعمل و لينك التأكيد و لينك استعادة الباسورد بيتولدوا و يتخزنوا، و الإرسال بيتسجل في اللوج كـ `mail: not configured`. عشان الإرسال يشتغل: مفتاح Resend في `RESEND_API_KEY`، و `MAIL_FROM`، و `APP_URL` بالعنوان اللي اللينكات هتفتح عليه. من غير دومين متأكد في Resend، الإرسال بيوصل لعنوان صاحب الحساب بس (`onboarding@resend.dev`).
- **الحساب الأول** بيتعمل من `/register` عادي؛ مفيش حساب أدمن و لا لوحة إدارة (متسجلين في `LIMITATIONS.md` كـ features مش bugs).
- **الاختبار** 20 سؤال من بنك المحطة، الاجتياز 90%، و أحسن محاولة هي اللي بتتحسب.

## Editing content: part files only

Content lives in `content-src/parts/*.json`. `content/lessons.json`, `content/questions.json` and
`content/sources.json` are build output: `python3 content-src/merge_parts.py` rebuilds them from the
parts every time, so any edit made directly to the merged file is silently thrown away by the next
merge. Fix content in the part that owns it (and in the matching `fields-*.json` when an item's
source or position changes), then merge.

This cost real time once: sentence fixes applied to `content/lessons.json` kept disappearing after
each merge, so the readability count kept climbing back to where it started. After moving the same
fixes into the part files the count held (147 to 29 flags).

## Curriculum standard

The governing document for any curriculum review is `docs/CURRICULUM-AUDIT.md`. It holds the
framework in the user's own words plus the version 1.1 data correction and the operative rules
(Backend first through all 14 stations as the reference model; other fields inventory-only until
then; one verdict per lesson). Do not work from an older summary of it.
