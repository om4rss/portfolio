---
name: Omar Sherif Portfolio
description: Strict 3-color editorial systems portfolio anchored by Notion Dark/Light neutrals and coral hero accents.
colors:
  coral-accent: "#FF7D6C"
  coral-pastel: "#FFB0A5"
  notion-obsidian: "#191919"
  notion-alabaster: "#EBEBEB"
  pure-white: "#FFFFFF"
  notion-charcoal: "#37352F"
typography:
  display:
    fontFamily: "Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    fontSize: "5.4rem"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    fontSize: "3.3rem"
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  label:
    fontFamily: "Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.06em"
rounded:
  sm: "6px"
  md: "8px"
  lg: "10px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "44px"
components:
  button-primary:
    backgroundColor: "{colors.coral-accent}"
    textColor: "{colors.notion-obsidian}"
    rounded: "{rounded.md}"
    padding: "9px 16px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.notion-alabaster}"
    rounded: "{rounded.md}"
    padding: "9px 15px"
  chip-active:
    backgroundColor: "{colors.coral-accent}"
    textColor: "{colors.notion-obsidian}"
    rounded: "{rounded.pill}"
    padding: "7px 14px"
---

# Design System: Omar Sherif Portfolio

## Overview

**Creative North Star: "The Precision Lab Notebook"**

The visual system pairs an uncluttered technical canvas with quiet architectural restraint. Content sits directly on a flat, hairline-bordered grid anchored by a fixed left timecode rail and a single floating pill topbar, letting project architecture diagrams, credentials, and workshop photography carry visual weight without decorative noise.

**Key Characteristics:**
- Strict 3-color discipline per theme (background, ink, single coral accent) derived through alpha opacity rather than extra hues.
- Flat, hairline-bordered surfaces that scale cleanly on hover (`1.012x`–`1.03x`) with zero upward lift.
- Unified container rhythm (`1080px` max width) and persistent single-row bottom footer across every route.
- Signature tactile details: live `CAI HH:MM:SS` rail readout, half-white / half-accent split overlap circle cursor with smooth text I-beam morph, and `120ms` blur cross-fade navigation.

## Colors

Every surface, border, and state derives strictly from three base colors in each theme.

### Primary
- **Coral Hero** (`#FF7D6C`): Primary interactive accent in Dark Mode for CTA buttons (`Projects ->`), active filter pills, SVG headline underline, navigation drawer canvas, and clickable cursor overlap.
- **Pastel Coral** (`#FFB0A5`): Softer Light Mode hero accent for buttons, active filter pills, and focus/selection highlights while keeping `#37352F` foreground contrast high (`>= 4.5:1`).

### Neutral
- **Notion Obsidian** (`#191919`): Dark Mode page canvas and text color on `#FF7D6C` accent surfaces.
- **Notion Alabaster** (`#EBEBEB`): Dark Mode primary ink (`74%` and `54%` alpha variants for secondary/muted hierarchy; `4.5%`–`8.5%` alpha for surfaces; `12%`–`28%` alpha for hairlines).
- **Pure White** (`#FFFFFF`): Light Mode page canvas.
- **Notion Charcoal** (`#37352F`): Light Mode primary ink and text on `#FFB0A5` accent surfaces.

**The Strict Three-Color Rule.** Never introduce a 4th hue or un-derived gray outside the 3 base theme tokens. Every tint, border, and glass backdrop uses alpha steps of ink, background, or accent.

## Typography

**Display Font:** Inter (`400`–`900` variable Latin `woff2`, system-ui fallback)
**Body Font:** Inter (`400`–`900` variable Latin `woff2`, system-ui fallback)

**Character:** Tight, high-contrast geometric sans-serif with tabular numerals (`font-variant-numeric: tabular-nums`) for timestamps and experience years.

### Hierarchy
- **Display** (800, `clamp(2.9rem, 6.2vw, 5.4rem)`, `0.98`, `-0.035em`): Hero headline on `/` only.
- **Headline** (800, `clamp(2.1rem, 4.4vw, 3.3rem)`, `1.04`, `-0.03em`): Top-level page `<h1>` headers (`Projects`, `Certificates`, `About Omar Sherif`) with no kickers above them.
- **Title** (700, `17px`–`20px`, `1.3`): Card titles, role titles, and project section headings.
- **Body** (400–500, `15.5px`–`16.5px`, `1.6`–`1.7`, max `700px` measure): Descriptions, bio paragraphs, and project technical write-ups.
- **Label** (600–700, `11px`–`13px`, uppercase, `0.04em`–`0.06em`): Column titles, spec labels, and certificate categories.

## Layout

Desktop uses a fixed `64px` left rail (`.left-rail`) paired with a centered `1080px` content frame (`112px 44px 56px` padding). Project detail pages narrow to `860px` for comfortable reading. Below `1024px`, the left rail collapses, a top-left `OM4R` pill appears, and multi-column grids (`2`-column Projects, `3`-column Certificates) stack to `2` columns (`<=1023px`) and `1` column (`<=560px`). `body` uses a flex column (`min-height: 100dvh`) with `<main>` set to `flex: 1 0 auto` so the single-row `.site-footer` sits consistently at the bottom of every page.

## Elevation & Depth

Surfaces are completely flat (`box-shadow: none`). Hierarchy relies solely on `1px solid` hairline borders (`--border` / `--border-strong`), subtle background tint shifts (`--surface` -> `--surface-hover`), and `backdrop-filter: blur(12px)` on fixed navigation chrome (`.left-rail`, `.ayah-link`, `.theme-btn`).

**The Flat-By-Default Rule.** Never add drop shadows to cards or buttons; separate regions with `1px` hairlines and generous spacing.

## Shapes

Three intentional corner radii govern the system: crisp medium rectangles (`8px` for buttons, skill tags, and diagrams; `10px` for project cards, certificate cards, and the drawer panel) and full pills (`999px` for topbar controls, filter chips, and the `OM4R` rail badge). Inline SVG links and buttons avoid decorative arrows or status dots inside card footers.

## Components

### Buttons
- **Shape:** `8px` rectangular radius (`999px` for floating chrome pills).
- **Primary:** `#FF7D6C` (`#FFB0A5` in Light Mode) fill with `#191919` (`#37352F`) ink and `9px 16px` padding.
- **Hover / Focus:** `scale(1.02)` with `2px solid var(--accent)` focus-visible outline (`2px` offset); safe `4px` container padding prevents outline clipping.
- **Secondary:** Hairline-bordered `--surface` background (`9px 15px`), shifting to `--surface-hover` and `--border-strong` on hover.

### Chips
- **Style:** `999px` pill with `1px solid var(--border)`, `7px 14px` padding, muted ink at rest.
- **State:** Selected `.filter-btn.active` switches to `var(--accent)` background with bold `var(--on-accent)` text.

### Cards / Containers
- **Corner Style:** `10px` radius.
- **Background:** `var(--surface)` (`4.5%` dark / `3.5%` light ink tint), shifting to `var(--surface-hover)` on hover.
- **Shadow Strategy:** Flat (`none`).
- **Border:** `1px solid var(--border)`, strengthening to `var(--border-strong)` on hover.
- **Internal Padding:** `20px` uniform padding on project and certificate cards (single seamless card layer, no nested inner boxes).

### Navigation
- Desktop left rail (`64px`) holds live Cairo time (`CAI HH:MM:SS`), subtle equalizer bars, and `OM4R` home pill. Floating top-right bar holds frosted `54:10` Ayah pill, theme toggle pill, and `Menu` pill. Opening `Menu` slides in the right-aligned `--accent` drawer where the active route is full-contrast `var(--on-accent)` and unselected routes are dimmed (`var(--ink-dim)`).

## Do's and Don'ts

### Do:
- **Do** keep every hover interaction as a subtle `scale(1.012)`–`scale(1.03)` enlargement with zero upward `translateY` motion.
- **Do** invert light-on-dark SVG marks in Light Mode (`filter: invert(0.82)`) so icons maintain contrast on `#FFFFFF`.
- **Do** place `<h1>` headings cleanly at the top of `.page-header` without kickers or eyebrows above them.

### Don't:
- **Don't** add upward hover lifts (`translateY(-...)`), tooltip labels on the custom cursor, nested card borders, or arrow/date badges on project cards.
- **Don't** expose `.html` extensions or `<a>` preview bars in navigation controls.
- **Don't** introduce extra brand colors outside the 3-color theme palette.
