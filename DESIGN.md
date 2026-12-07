# DESIGN.md: مسار (Masar)

Written from anthropics/skills frontend-design (plan, review against brief, critique) and the DESIGN.md format from VoltAgent/awesome-design-md. Reviewed code against vercel-labs/web-interface-guidelines. Visual checks by real browser screenshots.

## Brief
A learning path platform for Arabic-speaking developers going for a first tech job. Primary job: show where you are on a route and the next step. Users: Egyptian junior developers. Language: Egyptian Arabic, technical terms in English, RTL.

## Review of directions A and B against the skill's "defaults" list
- A (cream paper, hard outlines, red and yellow): matches the cream and hairline-rule defaults. Kept only because the user approved that style for his portfolio.
- B (rounded white cards, soft shadows, dark green sidebar): the "SaaS card kit" default. Generic.
- Revision: direction C builds around the one thing specific to the product, the route. No cards. Phases are stations on a line.

## Tokens (direction C)
- Ground #E8EBEF, Ink #0F1724, Route #2340E8, You-are-here #FF6B1A, Done #1E8E5A, Locked #9AA3AF
- Type: Noto Kufi Arabic only. Phase titles 600 weight at 34px, body 400 at 17px, line length under 70ch.
- Layout: right-aligned RTL column, a thick route line on the right edge with stations; content for the current station opens beside it.
- Principles: one memorable element (the route). No cards, no shadows, no gradients, no eyebrow labels, no numbering except phases (which are a real sequence).
- Motion: none on load. Expand and check-off respond to the user's click only; respect prefers-reduced-motion.
- Accessibility floor: visible :focus-visible rings, skip link, real buttons, tabular-nums for scores, semantic headings, aria-labels on icon-only buttons.

## Per-track colour (accent on the route line only)
Backend #2340E8, DevOps #0B7285, Pentesting #B42318, Mobile #7A3EF0 avoided (purple default), so Mobile #C026D3 is replaced by #D97706, Data #1E8E5A, QA #0E7490, Desktop #475569, Game #BE185D, Odoo #7C5E10.
