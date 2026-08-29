<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

# Impeccable Design System (impeccable.style)

Adhere strictly to the Impeccable Frontend Design principles across all user interface development:

## 1. Zero-Tolerance Anti-Pattern Bans (24 Anti-Patterns)
- **Colors & Effects**: No cliché purple-to-blue gradients, no neon/cyan text on dark surfaces, no pure #000 or #FFF (always use subtly tinted neutrals with <5% saturation), no gray text on colored backgrounds, no arbitrary glassmorphism overlays, and no fluorescent glowing shadows.
- **Layout & Structure**: No nested cards (never put cards inside cards; flatten depth with clean dividers, borders, and whitespace). No identical 3-column feature grids with stacked icons. No left-border-only colored card accents. No mixing thick accent borders with heavy border-radii.
- **Corner Radii**: Strictly follow the nested corner radius math: `Inner Radius = max(0, Outer Radius - Padding)`. Standard cards capped at 12–16px radius; reserve 24px+ pills strictly for interactive chips/buttons.
- **Typography & Labels**: No hero eyebrows on every section. No generic SaaS verbs. Text inside buttons, pills, chips, and badges must remain on a single line (`whitespace-nowrap`). Constrain body width to 60–75ch. Never skip heading levels.
- **Spacing & Padding**: Outer container padding must always equal or exceed inner item gaps (`Padding_outer >= Gap_inner`). Button horizontal padding must be exactly 2x vertical padding (`px = 2 * py`).
- **Motion & Accessibility**: No linear or outdated bounce/elastic easing. Use cubic-bezier ease-out or spring transitions (150–250ms). Pass WCAG AA contrast (≥4.5:1). Always use `ResizeObserver` for dynamic canvas/stage containers.

## 2. Design Modes & Execution
- **Product Mode (Application/Dashboards/Cockpits)**: Prioritize dense, legible layouts, major second (1.125) typographic scales, clear semantic color accents (Emerald for success/inflow, Rose for expenses/danger, Amber for warnings, Primary for core actions), and crisp tabular data views.
- **Brand Mode (Marketing/Storefront Landing Views)**: High-contrast display typography, balanced negative space, and refined editorial pacing.

## 3. Steering Operations
Always support and apply `typeset`, `colorize`, `layout`, `animate`, `audit`, and `polish` operations during UI design and component authoring.

