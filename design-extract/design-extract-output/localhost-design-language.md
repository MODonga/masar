# Design Language: مسار

> Extracted from `http://localhost:3100/login` on December 5, 2026
> 46 elements analyzed

This document describes the complete design language of the website. It is structured for AI/LLM consumption — use it to faithfully recreate the visual design in any framework.

## Color Palette

### Primary Colors

| Role | Hex | RGB | HSL | Usage Count |
|------|-----|-----|-----|-------------|
| Primary | `#2340e8` | rgb(35, 64, 232) | hsl(231, 81%, 52%) | 1 |

### Tonal Ramps

Generated in OKLCH from each role colour, so the steps are perceptually even. The site's own colour keeps its position in the ladder.

| Role | 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950 |
|------|-----|-----|-----|-----|-----|-----|-----|-----|-----|-----|-----|
| primary | `#c8f2ff` | `#b8e5ff` | `#a1d3ff` | `#82b6ff` | `#5c90ff` | `#406cff` | `#2f55f3` | **`#2340e8`** | `#1930b0` | `#122494` | `#060e5d` |

### Semantic Pairs

| Role | Background | Foreground | Contrast | Level |
|------|------------|------------|----------|-------|
| `surface.page` | `#e8ebef` | `#000000` | 17.56:1 | AAA |
| `action.primary` | `#2340e8` | `#ffffff` | 7.07:1 | AAA |

### Dominance

Share of painted background area — what the page looks like, as opposed to what it declares most often.

- `#e8ebef` — 88%
- `#ffffff` — 8%
- `#2340e8` — 4%
- `#0f1724` — 1%

### Neutral Colors

| Hex | HSL | Usage Count |
|-----|-----|-------------|
| `#000000` | hsl(0, 0%, 0%) | 46 |
| `#ffffff` | hsl(0, 0%, 100%) | 6 |
| `#e8ebef` | hsl(214, 18%, 92%) | 1 |

### Background Colors

Used on large-area elements: `#e8ebef`

### Text Colors

Text color palette: `#0f1724`, `#ffffff`, `#000000`

### Full Color Inventory

| Hex | Contexts | Count |
|-----|----------|-------|
| `#000000` | text, border | 46 |
| `#0f1724` | text, border, background | 43 |
| `#ffffff` | text, border, background | 6 |
| `#e8ebef` | background | 1 |
| `#2340e8` | background | 1 |

## Typography

### Font Families

- **Noto Kufi Arabic** — used for headings (8 elements)

### Type System

- **Scale ratio** — 1.2 (minor third), anchored at 28px · 100% of sizes sit on the ladder
- **Fluid type** — 1 clamp/viewport font sizes, 26px → 34px

### Named Scale

| Role | Size | Weight | Line Height | Tracking |
|------|------|--------|-------------|----------|
| `h1` | 34px / 2.125rem | 600 | 51px | normal |
| `body-sm` | 28px / 1.75rem | 700 | 50.4px | normal |
| `micro` | 17px / 1.0625rem | 400 | 30.6px | normal |
| `sm-3` | 16px / 1rem | 400 | normal | normal |
| `sm-4` | 13.3333px / 0.8333rem | 400 | normal | normal |

### Fluid Declarations

```css
h1 { font-size: clamp(26px, 4vw, 34px); }
```

### Type Scale

| Size (px) | Size (rem) | Weight | Line Height | Letter Spacing | Used On |
|-----------|------------|--------|-------------|----------------|---------|
| 34px | 2.125rem | 600 | 51px | normal | h1 |
| 28px | 1.75rem | 700 | 50.4px | normal | a |
| 17px | 1.0625rem | 400 | 30.6px | normal | body, div, a, header |
| 16px | 1rem | 400 | normal | normal | html, head, meta, link |
| 13.3333px | 0.8333rem | 400 | normal | normal | input |

### Heading Scale

```css
h1 { font-size: 34px; font-weight: 600; line-height: 51px; }
```

### Font Weights in Use

`400` (39x), `600` (6x), `700` (1x)

## Spacing

**Base unit:** 2px

| Token | Value | Rem |
|-------|-------|-----|
| spacing-4 | 4px | 0.25rem |
| spacing-8 | 8px | 0.5rem |
| spacing-10 | 10px | 0.625rem |
| spacing-12 | 12px | 0.75rem |
| spacing-14 | 14px | 0.875rem |
| spacing-18 | 18px | 1.125rem |
| spacing-20 | 20px | 1.25rem |
| spacing-22 | 22px | 1.375rem |
| spacing-26 | 26px | 1.625rem |
| spacing-28 | 28px | 1.75rem |
| spacing-60 | 60px | 3.75rem |
| spacing-64 | 64px | 4rem |
| spacing-90 | 90px | 5.625rem |

## CSS Custom Properties

### Typography

```css
--font: "Noto Kufi Arabic","Noto Kufi Arabic Fallback";
```

### Other

```css
--ground: #E8EBEF;
--ink: #0F1724;
--route: #2340E8;
--here: #FF6B1A;
--done: #1E8E5A;
--lock: #545D6C;
--rule: #c3c9d2;
```

## Transitions & Animations

### Common Transitions

```css
transition: all;
```

## Component Patterns

Detected UI component patterns and their most common styles:

### Buttons (1 instances)

```css
.buttons {
  background-color: rgb(35, 64, 232);
  color: rgb(255, 255, 255);
  font-size: 17px;
  font-weight: 600;
  padding-top: 10px;
  padding-right: 22px;
  border-radius: 0px;
}
```

### Inputs (6 instances)

```css
.inputs {
  background-color: rgb(255, 255, 255);
  color: rgb(0, 0, 0);
  border-color: rgb(0, 0, 0);
  border-radius: 0px;
  font-size: 13.3333px;
  padding-top: 0px;
  padding-right: 0px;
}
```

### Links (4 instances)

```css
.links {
  color: rgb(15, 23, 36);
  font-size: 17px;
  font-weight: 400;
}
```

### Navigation (1 instances)

```css
.navigation {
  color: rgb(15, 23, 36);
  padding-top: 0px;
  padding-bottom: 0px;
  padding-left: 0px;
  padding-right: 0px;
  position: static;
}
```

## Component Clusters

Reusable component instances grouped by DOM structure and style similarity:

### Input — 1 instance, 1 variant

**Variant 1** (1 instance)

```css
  background: rgb(255, 255, 255);
  color: rgb(0, 0, 0);
  padding: 9px 12px 9px 12px;
  border-radius: 0px;
  border: 2px solid rgb(15, 23, 36);
  font-size: 17px;
  font-weight: 600;
```

### Button — 1 instance, 1 variant

**Variant 1** (1 instance)

```css
  background: rgb(35, 64, 232);
  color: rgb(255, 255, 255);
  padding: 10px 22px 10px 22px;
  border-radius: 0px;
  border: 0px none rgb(255, 255, 255);
  font-size: 17px;
  font-weight: 600;
```

## Layout System

**3 grid containers** and **2 flex containers** detected.

### The System

- **Content column** — 1100px wide, 64px gutters (6% edge density)
  - Width ladder: 420px · 1100px
- **Section rhythm** — 28px vertical padding (ladder: 28px · 60px)
- **Gap scale** — 4px · 12px · 20px · 26px
- **Fluid layout** — 2 clamp/viewport declarations

```css
header.top { padding: 18px 5vw 12px; }
main { padding: 28px 5vw 60px; }
```

### Container Widths

| Max Width | Padding |
|-----------|---------|
| 1100px | 64px |
| 420px | 0px |

### Grid Column Patterns

| Columns | Usage Count |
|---------|-------------|
| 1-column | 3x |

### Grid Templates

```css
grid-template-columns: 498px;
gap: 12px;
grid-template-columns: 498px;
gap: 4px;
grid-template-columns: 498px;
gap: 4px;
```

### Flex Patterns

| Direction/Wrap | Count |
|----------------|-------|
| row/wrap | 2x |

**Gap values:** `4px`, `12px`, `20px`, `26px`

## Accessibility (WCAG 2.1)

**Overall Score: 100%** — 2 passing, 0 failing color pairs

### Passing Color Pairs

| Foreground | Background | Ratio | Level |
|------------|------------|-------|-------|
| `#ffffff` | `#0f1724` | 17.97:1 | AAA |
| `#ffffff` | `#2340e8` | 7.07:1 | AAA |

## Design System Score

**Overall: 94/100 (Grade: A)**

| Category | Score |
|----------|-------|
| Color Discipline | 100/100 |
| Typography Consistency | 100/100 |
| Spacing System | 100/100 |
| Shadow Consistency | 85/100 |
| Border Radius Consistency | 100/100 |
| Accessibility | 100/100 |
| CSS Tokenization | 75/100 |

**Strengths:** Tight, disciplined color palette, Consistent typography system, Well-defined spacing scale, Clean elevation system, Consistent border radii, Strong accessibility compliance, Good CSS variable tokenization

**Issues:**
- 81% of CSS is unused — consider purging
- 58 duplicate CSS declarations

## Z-Index Map

**1 unique z-index values** across 1 layers.

| Layer | Range | Elements |
|-------|-------|----------|
| base | 9,9 | a.s.k.i.p |

## Font Files

| Family | Source | Weights | Styles |
|--------|--------|---------|--------|
| Noto Kufi Arabic | self-hosted | 100 900 | normal |

## Brand Voice

**Tone:** neutral · **Pronoun:** third-person · **Headings:** all-lowercase (tight)

### Button Copy Patterns

- "ادخل" (1×)

### Sample Headings

> دخول

## Page Intent

**Type:** `auth` (confidence 0.95)
**Description:** طريقك من أول سطر كود لأول شغل

## Section Roles

Reading order (top→bottom): nav → nav → hero

| # | Role | Heading | Confidence |
|---|------|---------|------------|
| 0 | nav | — | 0.4 |
| 1 | nav | — | 0.9 |
| 2 | hero | دخول | 0.85 |

## Material Language

**Label:** `flat` (confidence 0.55)

| Metric | Value |
|--------|-------|
| Avg saturation | 0.292 |
| Shadow profile | none |
| Avg shadow blur | 0px |
| Max radius | 0px |
| backdrop-filter in use | no |
| Gradients | 0 |

## Quick Start

To recreate this design in a new project:

1. **Install fonts:** Add `Noto Kufi Arabic` from Google Fonts or your font provider
2. **Import CSS variables:** Copy `variables.css` into your project
3. **Tailwind users:** Use the generated `tailwind.config.js` to extend your theme
4. **Design tokens:** Import `design-tokens.json` for tooling integration
