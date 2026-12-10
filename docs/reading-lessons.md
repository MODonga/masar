# Reading lessons

A reading lesson teaches a page instead of running code. It exists because a real part of the
curriculum is a concept, a guideline set, a policy or a course index: nothing in it is an API call
you can execute and compare, so a runnable lesson would have to invent output to look verified.

A reading lesson makes a smaller and honest promise: **every quoted line in it is on the page it
cites, right now.** The verifier fetches the page and checks that. It does not claim the platform
ran anything.

## Shape

```json
{
  "key": "web/10/0/4",
  "trackSlug": "web",
  "phaseOrder": 10,
  "topic": "Web Performance Overview",
  "sourceSlug": "mdn-perf",
  "lang": "reading",
  "status": "published",
  "checkedAt": "2026-12-09",
  "estMinutes": 8,
  "sections": [
    {
      "heading": "الأداء مش رقم واحد",
      "body": "الأداء عند MDN حاجتين مع بعض: قياسات موضوعية ... (40+ characters of Arabic prose)",
      "quotes": ["Web performance is the objective measurements and the perceived user experience of load time and runtime."]
    }
  ],
  "exercise": "افتح صفحة الموقع على موبايل ... (a reading task, 20+ characters)",
  "passCheck": ["الاقتباس موجود في صفحة المصدر", "الفرق بين القياس و الإحساس مكتوب بكلامك"]
}
```

Rules the schema and the verifier enforce:

- `lang` is `"reading"`.
- **No `code` and no `expected`.** Both are refused: a reading lesson that carries either would be
  counted as a runnable lesson that passed.
- At least **2 sections**. Each section needs a `heading` (3+ characters), a `body` (40+
  characters) and at least one `quotes` entry.
- `exercise` 20+ characters and `passCheck` with 2+ lines, exactly like every other lesson.
- `sourceSlug` must be a slug in `content/sources.json`, with `https://`, `httpStatus: 200` and a
  `checkedAt` date. There is no invented link and no "no source" reading lesson.

## The quote rule

Every string in `quotes` must appear **verbatim** in the text of the source page as it is served at
verification time, after whitespace is normalised (runs of whitespace collapse to one space; HTML
tags, scripts and styles are stripped; `&amp;` and friends are decoded).

That means:

- Copy the sentence from the page, do not retype it from memory.
- Keep the source's own punctuation and capitalisation. Do not translate a quote, do not trim it
  mid-word, do not join two sentences with your own words in between.
- One quote per claim. A section with three claims should carry three quotes, not one long block.
- If the page changes and a quote disappears, the lesson **fails**. That is the point: it is a
  check that the lesson still cites something the source says.

The prose (`body`) is yours and is in Egyptian Arabic with English technical terms left in English.
Only the quotes are the source's words.

## Questions

A reading lesson carries 3 MCQ questions like every other lesson, drawn from the same source and
written from what the page actually says. Grading does not change: 20 questions from the phase bank,
90% to pass.

## Verifying locally

In a part file (what an author has), the part carries its own `sources`, so the reading leg reads the
registry from the file and no extra flag is needed:

```bash
node handoff/verify_part.mjs parts/<your-name>.json --lang reading
```

Against the merged tree (what CI runs), the lessons file has no registry beside it, so it is passed
explicitly:

```bash
node handoff/verify_part.mjs content/lessons.json --run-only --lang reading --sources content/sources.json
```

Expected output per lesson:

```
ok reading web/10/0/4 (3 quotes on the page)
```

A quote that is not on the page:

```
FAIL reading web/10/0/4 -> 1 quote(s) not on https://developer.mozilla.org/en-US/docs/Web/Performance: <the quote>
```

CI runs this leg on every push (the `lessons (reading)` job in `.github/workflows/ci.yml`), so a
lesson whose source changed fails in CI rather than sitting green on a local machine.

## What the UI shows

The lesson card shows a `قراءة` label, the sections with their quoted lines in LTR blocks, the
reading exercise and the pass criteria. There is no code block and no "expected output" block.
Reading lessons are **not** counted in the verified-lessons number; the phase card reports them
separately, because counting a reading lesson as verified would be the same lie as counting a draft
as published.

## What a reading lesson is not

- It is not a substitute for a runnable lesson where one is possible. If the topic can be executed,
  execute it.
- It is not a place to put a code sample the reader runs themselves. That mixes "the platform
  checked this" with "trust the author", and the two never share a badge.
- It is not for a topic that needs a tool to be true (the Unity editor, the Figma canvas, a phone).
  Those stay held and say why.

## Copying a quote that contains inline code

The leg compares each quote against the page with the tags stripped and the whitespace collapsed, so
an inline code element leaves a space where the reader sees none. A sentence that renders as
`a Framework, a toolbox` is compared as `a Framework , a toolbox`, and one that renders as
`(LTS).` is compared as `(LTS) .`. Copy the quote from the compared text, not from the rendered
sentence, or the leg reports a quote that is plainly on the page as missing.

`content-src/fix_batch14_quotes.mjs` does this mechanically: give it a start anchor and an end anchor
for each quote and it stores the exact page substring. That is faster and safer than hand-editing a
quote twice.

The leg now normalises the space before punctuation on both sides, because the same page serves both
variants: firebase.google.com and reactnative.dev answered `Maestro .` on one fetch and `Maestro.` on
another. The comparison is still exact for every other character; only that artefact is ignored.
