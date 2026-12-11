# Masar design direction (approved Dec 11, 2026)

Mohamed approved the gamified-journey direction: purple identity, a full light theme and a full
dark theme, a vertical rail of stations with a train that moves as the learner advances, all
levels from zero to professional. This file records what the code now implements. The older
`docs/DESIGN.md` describes the previous warm-paper system and is superseded wherever the two
disagree.

## Where things live

- `app/ds/tokens.css` — every colour, radius, space step and type step, for both themes, plus the
  legacy token names mapped onto them so pages written earlier keep their contrast in dark mode.
- `app/ds/ui.css` — the primitives: shell, top bar, bottom nav, buttons, cards, badges, fields,
  progress, the station rail, topic rows, code blocks.
- `app/ds/` components — `Button`, `Card`, `Badge`, `Field`, `Ring`, `Bar`, `Stat`, `Station`,
  `StateBadge`, `Icon`, `ThemeToggle`, `SiteNav`, `BottomNav`.

A page uses a token or a primitive. It never writes a hex value, a radius or a font size.

## Colour

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `--bg` | `#F6F7FB` | `#111426` | the page ground |
| `--surface` | `#FFFFFF` | `#1C2036` | a card |
| `--surface-2` | `#EFF1F8` | `#232840` | a quiet fill inside a card |
| `--text` | `#20243A` | `#F3F1FF` | body text |
| `--text-2` | `#4C5169` | `#B7BCD8` | secondary text |
| `--text-3` | `#5E6380` | `#9298B6` | the lightest text allowed |
| `--primary` | `#7657F6` | `#8F76FF` | the primary button fill |
| `--on-primary` | `#FFFFFF` | `#111426` | text on it |
| `--primary-ink` | `#5B3FE0` | `#B6A5FF` | primary as text and as the current station |
| `--success` | `#22C7A8` | `#34D3B4` | a completed station, progress |
| `--reward` | `#FFBF55` | `#FFC96B` | a reward, a station in review |
| `--danger` | `#FF718B` | `#FF8FA1` | a failed station, an alert |

Measured text pairs (AA, 4.5:1 or better): text on bg 14.27 / 16.35, text on surface 15.27 / 14.39,
text-2 on bg 7.30 / 9.72, text-3 on bg 4.56 / 6.41, white on `--primary` 4.70, `--on-primary` on the
dark `--primary` 5.39, `--success-ink` on `--success-soft` 5.71 / 8.71, `--reward-ink` on
`--reward-soft` 7.33 / 10.36, `--danger-ink` on `--danger-soft` 7.00 / 8.59.

Every field has one colour (`--track-<slug>`), used on the dot, the rail fill and the ring, never on
body text.

## Station states

One place decides them: `StationState` in `app/ds/Progress.tsx`.

| State | Marker | Word |
| --- | --- | --- |
| `completed` | green disc, check, the connector below is green | اجتزتها |
| `current` | purple disc, train icon, glow ring, tinted row | أنت هنا |
| `open` | outline disc with the number | متاحة |
| `locked` | grey disc, lock, not a link | مقفولة |
| `failed` | red wash, retry icon | لم تجتز |
| `review` | yellow wash, clock | قيد المراجعة |

The rule the UI states is the rule the server enforces: a station opens when the previous one
scored `PASS_PERCENT` (90) or more. The UI never invents a second rule.

## Type and shape

Alexandria for Arabic, Inter for Latin and digits, JetBrains Mono for code. Headings 32–40 / 24 /
18, body 14–16 at line-height 1.85, caption 12. Radius: cards 16, controls 12, modals 20, pills 999.
Space is a 4px scale. One soft shadow on cards, hairlines everywhere else.

## Motion

Two moments only: the train nudges at the current station, and a progress bar eases when its value
changes. Everything stops under `prefers-reduced-motion`.

## Two traps this codebase already hit

1. **CSP forbids inline `style` attributes.** `middleware.ts` sends `style-src 'self' 'nonce-…'`
   with no `'unsafe-inline'`, so a width written as `style={{ width: '21%' }}` is dropped in the
   server-rendered HTML and the element takes the browser default until React hydrates. A value
   that must be right before hydration is a class: `Bar` uses `.m-bar__fill--p0 … --p100`.
2. **`backdrop-filter` on the header makes it the containing block for `position: fixed`.** The
   phone's bottom bar is therefore rendered outside `<header>`, not inside it.

## Theme

`lib/theme.ts` reads the `masar_theme` cookie; `app/layout.tsx` writes it onto `<html data-theme>`
on the first byte, so a dark reader never sees a white flash. The toggle is a server action
(`setTheme` in `app/actions.ts`) that sets the cookie and returns the reader to the page they were
on, so there is no client state to drift out of sync.
