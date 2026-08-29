---
name: impeccable-design
description: Impeccable frontend design skill (impeccable.style / pbakaus). Elevates frontend design by eliminating generic AI slop, enforcing typography scales, tinted neutrals, mathematical spacing, purposeful motion, and 24 anti-pattern bans.
---

# Impeccable Design Skill (impeccable.style)

An open-source design language and operational workflow for AI coding agents to produce high-taste, production-grade frontend design across applications, dashboards, and websites.

---

## 1. Core Philosophy & Modes

Design with mathematical and optical intent. Avoid statistical AI defaults and generic templates.

### A. Product Mode (Dashboards, Enterprise Apps, CRMs, POS, Cockpits)
- **Typographic Scale:** Low to medium contrast (Major Second `1.125` to Minor Third `1.2`).
- **Density:** High information density, compact controls, clear tabular layouts.
- **Palette:** Refined tinted neutrals (warm slate or cool zinc with <5% saturation), purposeful semantic accents.
- **Hierarchy:** Flat surface depth, subtle dividers, no gratuitous card nesting.

### B. Brand Mode (Landing Pages, Portfolios, Marketing, Hero Views)
- **Typographic Scale:** High contrast (Perfect Fourth `1.333` to Golden Ratio `1.618`).
- **Pacing:** Generous whitespace, editorial typography pairing (Display + Body), expressive compositions.

---

## 2. The 24 Banned Design Anti-Patterns (Zero-Tolerance)

1. **Color Gradients:** No cliché purple-to-blue or rainbow background gradients.
2. **Neon / Cyan on Dark:** No unreadable cyan/neon text on dark surfaces.
3. **Pure #000 / #FFF:** Always use tinted neutrals with subtle hue bias.
4. **Gray Text on Color:** Never place muted/gray text on colored backgrounds.
5. **Nested Cards:** Never place cards inside cards. Flatten depth using dividers, whitespace, and typographic contrast.
6. **Side-Accent Borders:** No cards with a thick colored border on just one side.
7. **Conflicting Shapes:** If using thick accent borders, do not mix with heavy border-radii.
8. **Mismatched Radii:** Always obey the nested corner radius formula: `r_inner = max(0, r_outer - padding)`.
9. **Extreme Border Radii:** Cap card radii at 12–16px; reserve 24px+ pills strictly for interactive tags and buttons.
10. **Arbitrary Glassmorphism:** Avoid blurry backdrop-filter glass overlays that obscure readability.
11. **Fluorescent Glowing Shadows:** No neon drop shadows under cards or text.
12. **Identical 3-Column Feature Grids:** Avoid repetitive icon-header-paragraph cards.
13. **Hero Eyebrows Everywhere:** No tiny tracked-out uppercase subtitles over every single heading.
14. **Generic AI Verbs:** Ban lazy marketing hype ("supercharge", "empower", "revolutionize").
15. **Wrapped Badge Text:** Text in pills, badges, tabs, and chips must stay on ONE line (`whitespace-nowrap`).
16. **Button Proportions:** Button horizontal padding must be exactly `2x` vertical padding (e.g., `px-4 py-2`).
17. **Outer vs Inner Padding:** Container outer padding must *always* equal or exceed inner item gaps (`p_outer >= gap_inner`).
18. **Unconstrained Body Width:** Constrain long-form body text to `60–75ch` for comfortable reading.
19. **Skipped Heading Levels:** Never jump directly from H1 to H3 or H4.
20. **Outdated Motion:** No bounce, elastic, or linear easing for UI transitions. Use cubic-bezier ease-out or spring curves.
21. **Overlong Transitions:** Micro-interactions should take `150ms–250ms`; never exceed `350ms` for standard UI feedback.
22. **Overused Fallback Fonts:** Pair thoughtful display typography with refined, readable body fonts.
23. **Canvas Window Sizing:** Never size canvases with `window.innerWidth - X`; use `ResizeObserver`.
24. **Inaccessible Contrast:** Maintain strict WCAG AA contrast ratio (≥ 4.5:1 for body, ≥ 3:1 for large display text).

---

## 3. Design Modules & Formulas

### Module 1: Typography & Hierarchy
- Compute responsive type scales with mathematical step ratios:
  - Base: `16px` (1rem)
  - Scale step: `Step = Base * (Ratio ^ n)`
- Line height: `1.5–1.7` for body, `1.1–1.25` for large headings.
- Tracking (Letter Spacing): Slightly tighter tracking (`-0.02em` to `-0.03em`) on large display titles, normal/slight positive (`0.01em`) on small uppercase labels.

### Module 2: Color Theory & OKLCH Tinted Neutrals
- Base neutral palette with subtle warm (amber/slate) or cool (zinc/sky) tint:
  - Light Background: `hsl(210, 20%, 98%)` or `oklch(0.98 0.01 240)`
  - Surface Card: `hsl(210, 18%, 100%)`
  - High-Contrast Text: `hsl(215, 25%, 12%)`
  - Muted Text: `hsl(215, 12%, 46%)`
- Accent colors should serve distinct semantic purposes (Action = Primary, Success = Emerald, Warning = Amber, Danger = Rose).

### Module 3: Spatial Rhythm & Layout Math
- Follow an 8px grid baseline (`8px`, `16px`, `24px`, `32px`, `48px`, `64px`).
- Hierarchy of grouping: Items that belong together have smaller gaps (`gap-1.5` to `gap-3`), while major sections have generous breathing room (`space-y-6` to `space-y-8`).
- Inner container padding must never feel suffocated (`p-4` to `p-6` minimum for main surface cards).

### Module 4: Motion & Micro-interactions
- Transition duration: `150ms` for hover/active, `250ms` for modals/drawers.
- Use `motion` (`motion/react`) for layout animations, dialog entries, and page transitions.
- Interactive controls must have active press states (`active:scale-[0.98]` or `active:opacity-90`).

---

## 4. Steering Commands Quick Reference

| Command | Action |
|---|---|
| `typeset` | Refines typographic hierarchy, pairings, line-heights, and tracking. |
| `colorize` | Replaces generic colors with intentional OKLCH/tinted neutrals and semantic accents. |
| `layout` | Rebalances spatial rhythm, outer/inner padding math, and container geometry. |
| `animate` | Implements smooth, purposeful micro-interactions with ease-out or spring transitions. |
| `audit` | Evaluates the UI against the 24 anti-patterns and fixes visual flaws. |
| `polish` | Conducts a comprehensive end-to-end craft review of spacing, borders, typography, and contrast. |
