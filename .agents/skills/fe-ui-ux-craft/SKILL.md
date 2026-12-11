---
name: fe-ui-ux-craft
description: >-
  Frontend UI/UX design craft skill for building editorial-grade, high-contrast,
  signature web interfaces without generic SaaS "card soup". Activate whenever
  designing, reviewing, or refactoring frontend HTML/CSS/JS or React interfaces,
  dashboards, study apps, or interactive visualizations.
---

# Frontend UI/UX Craft Skill

Use this skill to move beyond generic boxed-card templates and craft interfaces
with editorial hierarchy, purposeful color, signature data visualizations, and
rock-solid responsiveness.

## 1. Visual Identity & Anti-"Card Soup" Rules
1. **Pick One Signature Visual Anchor:** Every flagship workspace deserves a
   bespoke hero visual—such as an interactive SVG Metro Route Map, spatial
   architecture canvas, or proportional timeline—placed prominently in the
   header or primary canvas.
2. **Eliminate Box-Inside-Box Clutter:** Never wrap every list item, metric, and
   paragraph inside rounded bordered cards (`border-radius: 12px` everywhere).
   Prefer:
   - Generous section breathing room (`clamp(20px, 3vw, 40px) max(5vw, 16px)`).
   - Hairline dividers (`1.5px solid var(--rule)`) and clean editorial grids.
   - Tinted callout panels (`color-mix(in srgb, var(--accent) 8%, var(--bg))`)
     with a single bold left accent bar (`border-left: 4px solid var(--accent)`)
     instead of heavy 4-sided borders.
3. **Editorial Typography:**
   - Pair an expressive geometric/humanist sans (`Figtree` or `Plus Jakarta Sans`,
     weights `400/500/600/800`, fallback `system-ui, sans-serif`) with
     `tabular-nums` for all counters, timers, and KPIs.
   - Use fluid display headings (`clamp(30px, 4.5vw, 46px)`, `font-weight: 800`,
     `letter-spacing: -0.02em`, `line-height: 1.05`, `text-wrap: balance`).
   - Keep prose comfortable (`15.5px–16.5px`, `line-height: 1.55–1.65`,
     readable measure `65ch–75ch`).

## 2. Color & Light/Dark Theme Architecture
1. **High-Contrast Canvas:** Use crisp white (`#ffffff`) / deep obsidian
   (`#0e1116`) backgrounds with near-black / near-white ink (`#111418` /
   `#eef1f5`) and neutral slate muted text (`#5a6370` / `#9ba5b3`). Avoid muddy
   mid-blue SaaS backgrounds.
2. **Domain / Category Color System:** Define 4–6 semantic accent tokens
   (`--d1`..`--d5`) that stay legible in both light and dark modes (e.g., via CSS
   `light-dark(...)` or `[data-theme]` overrides). Reuse those exact colors
   across navigation lines, progress bars, SVG diagrams, and chips so color
   carries meaning rather than decoration.

## 3. Interactive Pedagogy & Micro-UX
1. **Inline Jargon Clarity:** Automatically wrap domain abbreviations in
   `<abbr title="Full Expansion: Meaning">` with subtle dotted underlines so
   learners can hover or tap to expand terms inline without losing reading flow.
2. **Progressive Disclosure:** Surface a 1–2 sentence summary and plain-words
   analogy first; tuck deep tables, step-by-step worked reasoning (`<details>`),
   and personal note boxes cleanly so the page never feels like a wall of text.
3. **Target-Line Data Visualizations:** Progress bars for exams or SLAs should
   display a dashed vertical target marker (e.g., `75%` pass threshold) so users
   can judge readiness at a glance.
4. **Contextual Prompt / Coach Drawer:** For learning apps running statically
   without a live backend, provide a floating "Ask the Coach" drawer that
   captures selected page text + active topic context and copies a ready-to-paste
   prompt to the clipboard.

## 4. Accessibility & Responsive Craft
- **Minimum `44px` touch targets** on all interactive buttons, inputs, tabs, and
  SVG hit areas.
- **Sticky Navigation + Mobile Fallback:** Use a sticky side-index on desktop
  (`> 860px`) that collapses cleanly into a compact dropdown picker on mobile.
- **Keyboard & Motion:** Support `:focus-visible` outlines (`3px solid`),
  keyboard navigation (`Space`, `ArrowLeft`, `ArrowRight`), and
  `@media (prefers-reduced-motion: reduce)`.
- **Overflow Safety:** Set `min-width: 0` on grid/flex children and wrap wide
  SVG diagrams and comparison tables in `overflow-x: auto` containers.

## 5. Verification Checklist
Before completing any UI/UX task:
1. Inspect the rendered layout on both **desktop (`1280px`)** and **mobile (`360px`)**
   to verify zero horizontal page overflow (`overflow-x: clip`) and readable text.
2. Verify both **Light** and **Dark** modes maintain strong text/surface contrast.
3. Verify keyboard focus, interactive SVG hit targets, and JS syntax (`node --check`).
