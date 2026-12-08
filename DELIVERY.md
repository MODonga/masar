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
| `npx vitest run` | 54 اختبار في 9 ملفات، كلهم ناجحين |
| `npx playwright test` | 14 اختبار، كلهم ناجحين |
| `npm audit` | 0 ثغرات |
| `node handoff/verify_part.mjs content/lessons.json --run-only --lang php` | 95 درس، 0 problems (و نفس الأمر لكل لغة) |

## حاجات لازم تعرفها

- **محلي بس.** مفيش استضافة، و ده قرار Mohamed (6 ديسمبر). المشروع بيشتغل على جهازك.
- **قاعدة البيانات** في `prisma/dev.db`، و المسار في `DATABASE_URL` جوه `.env` هو `file:./prisma/dev.db`. نسخة احتياطية = نسخ الملف ده.
- **`.env` و `prisma/dev.db` مش في الريبو** عن قصد. على جهاز جديد لازم تعملهم بالخطوتين 2 و 3.
- **الحساب الأول** بيتعمل من `/register` عادي؛ مفيش حساب أدمن و لا لوحة إدارة (متسجلين في `LIMITATIONS.md` كـ features مش bugs).
- **الاختبار** 20 سؤال من بنك المحطة، الاجتياز 90%، و أحسن محاولة هي اللي بتتحسب.
