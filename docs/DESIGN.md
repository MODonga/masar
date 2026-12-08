# DESIGN.md — the Masar design system

This is the contract a page is written against. It is a port of the AutoLuxe system
(`MODonga/autoluxe`, `docs/DESIGN.md` and `frontend/src/app/globals.css`) translated to
hand-written CSS and adapted for Arabic. The visual language is AutoLuxe's: warm bone
ground, near-black ink, a single forest accent, square corners, edges carried by hairlines
instead of shadows. What changed is the script.

Every value below lives in `app/globals.css` under `:root`. No page writes a hex value, a
pixel font size, a radius or a shadow. If a page needs one of those, it uses a token or a
primitive from `app/ui`.

## The rules, in priority order

1. **One soft shadow, on cards only.** `--shadow-card` and `--shadow-lift` are the only two
   elevations; everything that is not a card keeps its edge on a 1px border.
2. **Radius comes from the scale.** `--r-card` 18px, `--r-panel` 14px, `--r-control` 10px,
   `--r-pill` 999px, `--r-hairline` 1px. A card is round, a control is rounder, a hairline stays a
   hairline. No page writes a radius of its own. Old rule text: `--r-control` was 2px; that is no
   rounded cards.
3. **No hue outside the palette.** Five values carry everything: bone, band, ink, forest,
   paper. An error is structure (a 3px start border, `role="alert"`), not red.
4. **No letter-spacing anywhere.** It breaks Arabic joining. Zero, everywhere, including
   the eyebrow and the badge.
5. **Indigo is the primary, violet is the accent, mint is the done state.** Indigo carries links,
   the primary button and focus; violet carries a bar, a ring, a dot and the accent pill; mint
   carries a completed state with `--success-ink` on it. Violet and mint are fills and indicators,
   never body text (`--accent` is 3.91:1 on the ground, `--accent-ink` 7.15:1 is the text violet).
   Old rule text: Forest appeared on one element at a time: the primary button,
   or the current station, not both.
6. **Noto Naskh Arabic carries the largest line on the page; Plex Sans Arabic carries
   everything a reader has to scan.** No third family. Monospace only for code.
7. **Body text is 16px minimum and sets at line-height 1.95–2.05.** Arabic needs the
   leading; below 1.9 the marks collide.
8. **Latin technical terms stay Latin and stay isolated** (`<bdi>`), never translated and
   never wrapped into an Arabic word.
9. **Motion is colour and border only**, 180ms, and it stops under
   `prefers-reduced-motion`. Nothing moves a box.
10. **A page opens one thing by default.** A list of collapsible items has its first item
    open, and a visible affordance (the chevron) says so.

## Colour

Measured by `node scripts/contrast.mjs`, which reads the token values straight out of
`app/globals.css`. Last run: **15/15 pairs meet WCAG AA.**

| Token | Hex | Role |
| --- | --- | --- |
| `--bone` | `#F3EDE2` | the page ground |
| `--paper` | `#FAF6EF` | card, panel, summary surface |
| `--band` | `#E7DDCB` | the one warm strip on a page |
| `--ink` | `#181510` | text, full-strength rules, the near-black band |
| `--ink-2` | `#4E483E` | secondary text, descriptions, meta |
| `--ink-3` | `#665F54` | fine print, disabled control text |
| `--forest` | `#16382A` | the accent |
| `--forest-deep` | `#0D2419` | hover and pressed of the accent |
| `--on-forest` | `#F7F2E7` | text on forest |
| `--line` | `rgba(24,21,16,.15)` | hairline |
| `--line-strong` | `rgba(24,21,16,.34)` | divider that must be seen |
| `--line-control` | `rgba(24,21,16,.55)` | input border |
| `--line-on-dark` | `rgba(243,237,226,.55)` | hairline on ink |
| `--on-dark` | `#F3EDE2` | text on ink |
| `--on-dark-muted` | `#C9C1B2` | secondary text on ink |
| `--on-dark-label` | `#B9B0A0` | eyebrow on ink |

Measured pairs (all AA for body text, 4.5:1):

| Pair | Ratio |
| --- | --- |
| ink on bone | 15.62:1 |
| ink on paper | 16.90:1 |
| ink on band | 13.53:1 |
| ink-2 on bone | 7.77:1 |
| ink-2 on paper | 8.40:1 |
| ink-3 on bone | 5.41:1 |
| ink-3 on paper | 5.85:1 |
| forest on bone | 11.04:1 |
| forest on paper | 11.94:1 |
| forest on band | 9.55:1 |
| on-forest on forest | 11.52:1 |
| on-forest on forest-deep | 14.65:1 |
| on-dark on ink | 15.62:1 |
| on-dark-muted on ink | 10.19:1 |
| on-dark-label on ink | 8.48:1 |

`--ink-3` is the floor: it is the lightest text the system allows, at 5.41:1 on bone. If a
pair is not in this table it is not approved; add it to `scripts/contrast.mjs` first, and
CI will hold the number.

## Type

| Step | Size | Line-height | Family | Use |
| --- | --- | --- | --- | --- |
| `--text-display-1` | clamp(46px, 7.6vw, 108px) | 1.1 | Noto Naskh 700 | one number or one word as the page's statement |
| `--text-display-2` | clamp(34px, 4.4vw, 60px) | 1.28 | Noto Naskh 700 | `h1` |
| `--text-display-3` | clamp(28px, 3.3vw, 44px) | 1.3 | Noto Naskh 700 | `h2`, section title |
| `--text-display-4` | clamp(22px, 2.1vw, 30px) | 1.35 | Noto Naskh 700 | card title in a wide card |
| `--text-display-5` | clamp(19px, 1.8vw, 24px) | 1.42 | Noto Naskh 700 | `h3`, lesson title |
| `--text-lede` | clamp(15px, 1.15vw, 17px) | 1.85 | Plex 400 | the paragraph under an `h1` |
| `--text-body` | 16px | 1.98 | Plex 400 | body |
| `--text-body-sm` | 14.5px | 1.9 | Plex 400/500 | dense body, nav, button label |
| `--text-caption` | 13px | 1.8 | Plex 500 | label, table cell |
| `--text-small` | 12px | 1.7 | Plex 400 | fine print, hint |
| `--text-micro` | 11px | 1.6 | Plex 400 | meta line |
| `--text-eyebrow` | 10.5px | 1.4 | Plex 600 | the one label above a section title |
| `--text-badge` | 9.5px | 1.8 | Plex 600 | badge text |

Noto Naskh Arabic is loaded at 400 and 700, Plex Sans Arabic at 400/500/600/700, both from
`next/font/google` with `display: swap`. Both families ship Arabic and Latin, so a Latin
term in an Arabic sentence needs no second family.

## Spacing — the ten steps

Every gap, padding and margin on a page is one of these ten. No other numbers.

| Token | Value | Use |
| --- | --- | --- |
| `--space-pad` | clamp(20px, 3.4vw, 44px) | the page's outer padding |
| `--space-gutter` | clamp(20px, 2.4vw, 32px) | between columns |
| `--space-section` | clamp(40px, 5vw, 68px) | between sections |
| `--space-block` | clamp(22px, 2.6vw, 34px) | between blocks inside a section |
| `--space-roomy` | 30px | between groups |
| `--space-panel` | 22px | panel padding |
| `--space-card` | 18px | card padding |
| `--space-inner` | 13px | inside a control row |
| `--space-snug` | 9px | label to control |
| `--space-tight` | 6px | inside a line |

`--measure: 1320px` is the widest a page column gets. A text column stops at `68ch`; a lede
at `62ch`. Arabic runs long, and a paragraph that spans the full width loses the reader.

## Radius and motion

`--r-control: 2px` for every control, card and badge. `--r-hairline: 1px`. Nothing else.
`--dur-state: 180ms` with `--ease-soft: cubic-bezier(.2,.6,.2,1)`, applied to colour and
border only. `prefers-reduced-motion` removes what is left.

## Arabic rules

- **Letter-spacing is 0.** Arabic is a joined script; tracking breaks the joins. This
  overrides the AutoLuxe eyebrow and badge tracking, which is why those two steps set
  `letter-spacing: 0` explicitly.
- **Line-height 1.95–2.05 for body.** Set on `body`, `main p`, `main li`. Display
  lines run 1.28–1.42, because at display sizes the leading is optical, not readable text.
- **Latin numerals, not Arabic-Indic.** `0 1 2 3`, never `٠١٢٣`. Counts and percentages
  carry `font-variant-numeric: tabular-nums` so a changing number does not reflow.
- **No text-transform.** Arabic has no case. Uppercase in the port becomes a smaller size
  and a heavier weight instead.
- **Isolate Latin runs.** A Latin term inside an Arabic sentence sits in `<bdi>`, or carries
  `.ltr`, so the bidi algorithm cannot reorder the words around it. Code is
  `font-family: var(--font-mono)` and isolated the same way. This is the CSS side of the
  `mixed()` rule the content pipeline already applies: the design system respects it, it
  does not replace it.
- **Technical terms stay in English.** `useEffect` is `useEffect`, not a transliteration.
  The type system does not touch words; that rule lives in the content pipeline and the
  design system must not break it (no `font-style: italic` on a term, no
  `text-transform`, no forced direction).
- **Punctuation is Arabic where the sentence is Arabic** (`،` `؟`), Latin inside a code
  span. A page never rewrites content punctuation.
- **The word space is the face's own: 0.21em, in both families** (measured: 0.207em at
  14.5px in Plex, 0.213em at 56px in Noto Naskh, 0.214em at 14px in Plex). U+0020 sits in
  each family's `latin` subset, which is loaded, so the space is never drawn by the fallback.
  It is tight next to a 24px gap between nav items; that is the face, not a missing glyph.
  Do not patch it with `word-spacing` in one place: if the whole scale wants a wider word
  gap, that is a decision for the type scale, made once.
- **Minimum 16px body, and never a fixed height on a line that holds Arabic** — the marks
  extend above and below the Latin em box.

## Components — `app/ui`

The ported primitives, and the only way a page should build a control.

| Component | Class it emits | Use |
| --- | --- | --- |
| `Button` | `.ui-btn--primary/-secondary/-dark/-quiet`, `--sm`, `--block` | form submit and in-page action |
| `ButtonLink` | same | a navigation that must look like a button |
| `Field`, `Label`, `Hint`, `ErrorText` | `.ui-field`, `.ui-label`, `.ui-hint`, `.ui-error-text` | one labelled control with its hint and error |
| `Input`, `Select`, `Textarea` | `.ui-input`, `.ui-select`, `.ui-textarea` | the control itself |
| `Badge` | `.ui-badge--solid/-filled/-muted` | a short state word, never a sentence |
| `Card` | `.ui-card`, `--flat` | one unit of content on paper |
| `Band` | `.ui-band--warm/-bone/-paper/-dark` | a full-bleed strip; at most one warm and one dark per page |
| `Container` | `.ui-container`, `--text` | the page column and the text column |
| `SectionHeading` | `.ui-section-head` | eyebrow, `h2`, optional action |
| `Chevron` | `.ui-chevron` | the open affordance; turns on `[data-open=true]` |
| `EmptyState`, `ErrorState` | `.ui-empty`, `.ui-error` | the two states every list needs |
| `cx` | — | class join |

Shell classes (`header.top`, `.logo`, `nav`, `footer.foot`) live in `app/globals.css` and
are set once by `app/layout.tsx`. A page does not style the shell.

### The lesson card

The one pattern that is Masar's own rather than AutoLuxe's: a lesson is
`<details>` / `<summary>`, the summary is sticky, the title is inside the summary, the
chevron is visible and turns when open, and the first lesson on a phase page is open by
default. Content nobody can tell how to open is a defect, not a style choice.

## What a page may not do

- Write a hex value, a `px` font size, a `box-shadow`, or a `border-radius` other than a
  token. `scripts/audit-ui.mjs` fails CI on a raw colour in `app/**/*.tsx`.
- Invent a second accent, a second display family, or a red for errors.
- Use `text-transform`, `letter-spacing`, or `font-style: italic` on Arabic.
- Fix the height of a line that holds Arabic.
- Rewrite a word of the content. Content is the content team's; the shell and the type are
  this system's.

## The gates

- `node scripts/contrast.mjs` — every pair above, measured from `globals.css`. Runs in the
  `ui-quality` CI job before the build.
- `scripts/audit-ui.mjs` — rendered-page audit (labels, headings, overflow at 390/768/1280/
  1440, focus visibility, contrast on the page, image dimensions, lang, landmarks). Runs in
  the same job.
- `e2e/flow.spec.ts` (the layout test) — no horizontal overflow at 320/390/768/1280, tap targets, the
  lesson card's sticky summary and chevron.

## The display family: why not Amiri

The brief named Amiri for display. It is not used, because its Arabic does not read as joined
in this browser.

What was measured, in the same Chromium that renders this app:

- `CSS.getPlatformFontsForNode` on the `h1`: `Amiri`, `isCustomFont: true`, 15 glyphs. The
  font is applying; it is not falling back. `next/font` emits the `arabic` subset with
  `unicode-range: U+6??` (the Arabic block) and that file is the one requested and loaded.
- The file is complete: `GSUB` with `ccmp init medi fina rlig liga` registered under the
  `arab` script, 5286 glyphs, the Arabic block in its `cmap`. Shaped advances confirm the
  features run: `لا` measures 65 units against 82 for `ل` + `ا`.
- The same word, same size, same page, five other families: Noto Naskh Arabic, Cairo,
  Almarai, Reem Kufi and Tajawal all render joined. Amiri renders with the letters visually
  detached, and the same happens with the official `Amiri-Bold.ttf` from the aliftype 1.003
  release and with HarfBuzz through Pillow.

So the defect is in how Amiri's Arabic draws here, not in the loading path, and no token can
fix it. A display face that reads as broken to a native reader cannot carry the headings, so
the display family is Noto Naskh Arabic: the same Naskh character Amiri was chosen for, and
it renders. Swapping it is one value, `--font-display`.


## Direction 02: the identity in the branch

The user's own brief replaced the Bone & Forest palette. The tokens are:

| token | value | what it is |
| --- | --- | --- |
| `--bone` | `#F7F8FC` | the page ground |
| `--paper` | `#FFFFFF` | a card or a panel |
| `--band` | `#EDEFF9` | a quiet fill, a lesson body |
| `--ink` | `#1A1C2E` | text |
| `--forest` | `#292B68` | the indigo primary: links, the primary button, focus |
| `--accent` | `#7867F5` | the violet: bars, rings, dots (graphics only) |
| `--accent-ink` | `#4B3ACB` | violet that carries text |
| `--success` | `#46CFA5` | a done state, with `--success-ink` on it |

Type: Arabic is Alexandria, Latin and every digit is Inter, both through `next/font`. Alexandria was
render-tested at 56, 27 and 16px before it was committed: joined Arabic, correct digits and
parentheses (the same harness that rejected Amiri, Reem Kufi and Aref Ruqaa).

Three components carry the identity: **FieldCard** (`.fieldcard` in a `.field-grid`) for a track,
**LessonSidebar** (`.rail`) for the phase page, **ProgressCard** (the numbers in that rail: topics
done, best score, bank size, lesson minutes). A progress number is only ever a real one: a track
that is not joined shows no progress, and the bar is a native `<progress>` fed by the database.

Measured by `scripts/contrast.mjs`, 24 pairs, all AA: the tightest are `--accent` on the ground
3.91:1 (a graphic, needs 3), `--success-ink` on `--success` 6.40:1, `--accent-ink` on
`--accent-tint` 6.58:1, and `--ink-3` on the ground 4.71:1.
