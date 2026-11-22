---
version: alpha
name: Demo
description: |
  ROMM's design language is minimalist and content-forward, emphasizing the
  user's game collection as the primary visual focus. The interface employs a
  soft, neutral canvas with subtle surface divisions and rounded interactive
  elements that feel approachable and modern. The palette is deliberately
  restrained—dominated by near-white backgrounds and deep charcoal text—allowing
  game artwork and vibrant collection cards to command attention. Interactions
  are understated, relying on opacity shifts and gentle shadows rather than
  color blocking. This creates a gallery-like experience where the user's
  library becomes the hero, while the UI infrastructure remains transparent and
  responsive to navigation and discovery.
source:
  url: "https://demo.romm.app/"
  pagesAnalyzed: 1
  extractedAt: 2026-11-21
  tokensMeasured: true
colors:
  primary: "#000000"
  accent: "#38286A"
  canvas: "#F2F4F8"
  on-primary: "#FFFFFF"
  ink: "#111117"
  accent-1: "#553E98"
typography:
  heading:
    fontFamily: "Twemoji Country Flags"
    fontSize: 14.5px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0.14px
  body-md:
    fontFamily: "Twemoji Country Flags"
    fontSize: 13.5px
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: 0px
  body-sm:
    fontFamily: "Twemoji Country Flags"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0px
  body-sm-strong:
    fontFamily: "Twemoji Country Flags"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: 0px
  body-xs:
    fontFamily: "Twemoji Country Flags"
    fontSize: 12.5px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0px
  body-xs-strong:
    fontFamily: "Twemoji Country Flags"
    fontSize: 12.5px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0px
  body-xs-2:
    fontFamily: "Twemoji Country Flags"
    fontSize: 12.5px
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: 0px
  nav:
    fontFamily: "Twemoji Country Flags"
    fontSize: 13.5px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0px
  button:
    fontFamily: "Twemoji Country Flags"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0px
  caption-lg:
    fontFamily: "Twemoji Country Flags"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0px
  caption-lg-strong:
    fontFamily: "Twemoji Country Flags"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: 0px
  caption-md:
    fontFamily: "Twemoji Country Flags"
    fontSize: 11.5px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0px
  caption-sm:
    fontFamily: "Twemoji Country Flags"
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0px
  caption-xs:
    fontFamily: "Twemoji Country Flags"
    fontSize: 10.5px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0px
  caption-xs-strong:
    fontFamily: "Twemoji Country Flags"
    fontSize: 10.5px
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: 0.84px
    textTransform: uppercase
rounded:
  none: 0px
  xs: 6px
  sm: 8px
  full: 9999px
spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 20px
  xl: 24px
  xxl: 36px
  xxxl: 48px
  section: 56px
  band: 60px
borderWidths:
  thin: 1px
elevationStrategy: color-blocking
themes:
  derived: dark   # the other theme is the site's measured palette
  light:
    bg: "#F2F4F8"
    surface: "#EBEDF1"
    surfaceRaised: "#E2E4E8"
    text: "#111117"
    textMuted: "#606066"
    border: "#D7D9DD"
    accent: "#38286A"
    accentFg: "#FFFFFF"
    focusRing: "#38286A"
    elevation: shadow
  dark:
    bg: "#0E0D12"
    surface: "#1C1C20"
    surfaceRaised: "#29282C"
    text: "#F7F6F9"
    textMuted: "#9E9DA1"
    border: "#353438"
    accent: "#836DC8"
    accentFg: "#0B0B0C"
    focusRing: "#6A50BD"
    elevation: "border+surface"
gradients:
  - context: hero
    kind: linear
    value: "linear-gradient(color(srgb 0.960784 0.960784 0.980392 / 0.88) 0%, color(srgb 0.960784 0.960784 0.980392 / 0.84) 40%, color(srgb 0.960784 0.960784 0.980392 / 0.93) 100%)"
  - context: section
    kind: linear
    value: "linear-gradient(rgba(0, 0, 0, 0.45) 0%, rgba(0, 0, 0, 0.1) 35%, rgba(0, 0, 0, 0.1) 55%, rgba(0, 0, 0, 0.6) 100%)"
components:
  button-primary:
    textColor: "{colors.ink}"
    border: "1px solid rgba(0, 0, 0, 0.22)"
    height: 38px
    padding: "3px 12px 3px 3px"
    fontSize: 14px
    fontFamily: "Twemoji Country Flags"
    fontWeight: 500
    lineHeight: 1.4
    rounded: 100px
    backgroundColor: "rgba(0, 0, 0, 0.035)"
  button-icon:
    typography: "{typography.body-sm-strong}"
    textColor: "{colors.ink}"
    border: "1px solid {colors.on-primary}"
    height: 40px
    rounded: 100px
    backgroundColor: "{colors.on-primary}"
  button-icon-sm:
    textColor: "rgba(255, 255, 255, 0.95)"
    border: "1px solid rgba(255, 255, 255, 0.12)"
    height: 30px
    padding: "3px 3px 3px 3px"
    fontSize: 11px
    fontFamily: "Twemoji Country Flags"
    fontWeight: 500
    lineHeight: 1.4
    rounded: "50%"
    backgroundColor: "rgba(0, 0, 0, 0.78)"
  button-text:
    typography: "{typography.button}"
    textColor: "{colors.accent-1}"
    height: 32px
    padding: "0px 12px 0px 12px"
    rounded: "{rounded.sm}"
    backgroundColor: "color(srgb 0.333333 0.243137 0.596078 / 0.16)"
  card-featured:
    typography: "{typography.body-sm}"
    textColor: "rgba(17, 17, 23, 0.82)"
    border: "1px solid rgba(0, 0, 0, 0.1)"
    padding: "24px 16px 18px 16px"
    rounded: 14px
    backgroundColor: "rgba(0, 0, 0, 0.024)"
  card:
    typography: "{typography.body-sm}"
    textColor: "{colors.ink}"
  card-sm:
    typography: "{typography.body-sm}"
    textColor: "rgba(17, 17, 23, 0.82)"
    padding: "0px 36px 0px 36px"
  badge-text:
    typography: "{typography.body-sm-strong}"
    textColor: "{colors.accent-1}"
  badge-icon:
    textColor: "{colors.ink}"
    height: 30px
    fontSize: 14px
    fontFamily: "Twemoji Country Flags"
    fontWeight: 500
    lineHeight: 1.4
  navigation:
    typography: "{typography.body-sm}"
    textColor: "{colors.ink}"
    height: 57px
    padding: "0px 36px 0px 36px"
  link:
    typography: "{typography.body-sm}"
    textColor: "{colors.ink}"
    rounded: 4px
  link-sm:
    typography: "{typography.nav}"
    textColor: "rgba(17, 17, 23, 0.82)"
    padding: "7px 22px 7px 22px"
    rounded: 100px
states:
  button-hover:
    target: button
    state: hover
    opacity: 1
  button-focus-visible:
    target: button
    state: focus-visible
    outline: "solid 2px"
    outlineWidth: 2px
  other-hover:
    target: other
    state: hover
    transform: "scale(2)"
  card-hover:
    target: card
    state: hover
    opacity: 1
  input-active:
    target: input
    state: active
    outline: none
  other-active:
    target: other
    state: active
    outline: none
  input-hover:
    target: input
    state: hover
    opacity: 1
  input-focus-visible:
    target: input
    state: focus-visible
    outline: none
  button-active:
    target: button
    state: active
    opacity: 0.18
  button-focus:
    target: button
    state: focus
    outline: none
  button-disabled:
    target: button
    state: disabled
    opacity: 0.55
  badge-hover:
    target: badge
    state: hover
    opacity: 1
  other-disabled:
    target: other
    state: disabled
    opacity: 0.4
breakpoints:
  - width: 375
    containerWidth: 52
    gridColumns: 0
    navLinksVisible: 5
    menuToggleVisible: true
    headingPx: 15
    bodyPx: 13
    sectionPaddingX: 0
  - width: 768
    containerWidth: 768
    gridColumns: 1
    navLinksVisible: 5
    menuToggleVisible: true
    headingPx: 15
    bodyPx: 13
    sectionPaddingX: 0
  - width: 1024
    containerWidth: 1024
    gridColumns: 1
    navLinksVisible: 5
    menuToggleVisible: true
    headingPx: 15
    bodyPx: 13
    sectionPaddingX: 0
  - width: 1280
    containerWidth: 1280
    gridColumns: 1
    navLinksVisible: 5
    menuToggleVisible: true
    headingPx: 15
    bodyPx: 13
    sectionPaddingX: 0
  - width: 1440
    containerWidth: 1440
    gridColumns: 1
    navLinksVisible: 5
    menuToggleVisible: true
    headingPx: 15
    bodyPx: 13
    sectionPaddingX: 0
coverage:
  statesFound: 61
  gradientsFound: 2
  rolesUnassigned: 1
  archetypesUnnamed: 0
  archetypesDetected: 0
  responsiveMeasured: true
  stylesheetsBlocked: false
  semanticRampDeclared: false
---

# Design System Inspired by ROMM

## 1. Visual Theme & Atmosphere

ROMM's design language is minimalist and content-forward, emphasizing the user's game collection as the primary visual focus. The interface employs a soft, neutral canvas with subtle surface divisions and rounded interactive elements that feel approachable and modern. The palette is deliberately restrained—dominated by near-white backgrounds and deep charcoal text—allowing game artwork and vibrant collection cards to command attention. Interactions are understated, relying on opacity shifts and gentle shadows rather than color blocking. This creates a gallery-like experience where the user's library becomes the hero, while the UI infrastructure remains transparent and responsive to navigation and discovery.

**Key Characteristics**
- Neutral-first palette with careful accent restraint
- Pill-shaped, highly rounded primary interactions
- Content-driven layout with minimal chrome
- Soft surface differentiation via opacity and subtle elevation
- Approachable, modern aesthetic emphasizing user collections
- Typography hierarchy favors clarity over visual drama

## 2. Color Palette & Roles

### Primary
- **Primary / Brand** (`{colors.primary}` — `#000000`): Deep black used for primary CTAs, active states, and brand accent in UI elements; also applied to button fills and core interactive surfaces.
- **Brand Accent** (`{colors.accent}` — `#38286A`): Rich purple used as a secondary brand hue; deployed in badge text, label accents, and decorative UI elements that require visual hierarchy beyond black.

### Accent Colors
- **Decorative Accent** (`{colors.accent-1}` — `#553E98`): Slightly lighter purple with no assigned UI role; available for future expansion or thematic decoration.

### Neutral Scale
- **Canvas** (`{colors.canvas}` — `#F2F4F8`): Light off-white page background; provides the default surface for all content and card containers.
- **Ink** (`{colors.ink}` — `#111117`): Darkest neutral; used for headings, primary body text, and high-contrast typographic elements.
- **On Primary** (`{colors.on-primary}` — `#FFFFFF`): Pure white; reserved for text and elements placed atop brand-colored surfaces.

## 3. Typography Rules

### Font Family
**Primary**: Twemoji Country Flags (all text roles use this family; fallback stack not specified in extraction)

### Hierarchy

| Role | Font | Size | Weight | Line Height | Letter Spacing | Notes |
|---|---|---|---|---|---|---|
| Heading | Twemoji Country Flags | 14.5px | 600 | 1.2 | 0.14px | Primary headings; measured on h2 |
| Body – Medium | Twemoji Country Flags | 13.5px | 600 | 1.4 | 0px | Strong body text; mid-weight emphasis |
| Body – Small | Twemoji Country Flags | 13px | 400 | 1.4 | 0px | Regular body and link text; standard weight |
| Body – Extra Small | Twemoji Country Flags | 12.5px | 400 | 1.4 | 0px | Compact body text; supplementary content |
| Body – Extra Small Strong | Twemoji Country Flags | 12.5px | 600 | 1.2 | 0px | Emphasized compact text |
| Body – Extra Small Bold | Twemoji Country Flags | 12.5px | 700 | 1.4 | 0px | Highest emphasis in compact sizes |
| Button | Twemoji Country Flags | 13px | 500 | 1.4 | 0px | Interactive button labels |
| Navigation | Twemoji Country Flags | 13.5px | 500 | 1.4 | 0px | Top-level navigation links |
| Caption – Large Strong | Twemoji Country Flags | 12px | 600 | 1.35 | 0px | Emphasized smaller labels |
| Caption – Large | Twemoji Country Flags | 12px | 400 | 1.4 | 0px | Standard caption size |
| Caption – Medium | Twemoji Country Flags | 11.5px | 400 | 1.4 | 0px | Supplementary metadata |
| Caption – Small | Twemoji Country Flags | 11px | 400 | 1.4 | 0px | Compact metadata and hints |
| Caption – Extra Small Strong | Twemoji Country Flags | 10.5px | 700 | 1.4 | 0.84px | All-caps labels; used for metadata badges |
| Caption – Extra Small | Twemoji Country Flags | 10.5px | 500 | 1.4 | 0px | Smallest caption variant |

### Principles
- The typography stack is minimal and single-family; all text uses Twemoji Country Flags.
- Hierarchy is achieved through size and weight variation, not multiple typefaces.
- Line heights remain generous across all sizes (`1.2–1.4`), ensuring readability in a content-rich interface.
- Letter spacing is uniform at `0px` except for all-caps captions (`0.84px`), which use tracking for visual separation.
- Body text maxes out at `13.5px`, keeping the interface compact and scannable.
- Heading sizes remain modest (`14.5px`), prioritizing content over typographic drama.

## 4. Component Stylings

### Buttons

**Primary Button**
- Background: `rgba(0, 0, 0, 0.035)`
- Text Color: `{colors.ink}` (`#111117`)
- Padding: `3px 12px 3px 3px`
- Border Radius: `{rounded.full}` (100px / pill shape)
- Border: `1px solid rgba(0, 0, 0, 0.22)`
- Font: `{typography.button}` (13px, 500)
- Height: 38px
- Box Shadow: none (flat)
- Hover: Opacity modifier applied; shadow elevation to `0px 1px 2px 0px rgba(var(--v-shadow-color), var(--v-shadow-key-opacity,.3)), 0px 2px 6px 2px rgba(var(--v-shadow-color), var(--v-shadow-ambient-opacity,.15))`
- Active: Shadow reduces to `0px 1px 2px 0px rgba(var(--v-shadow-color), var(--v-shadow-key-opacity,.3)), 0px 1px 3px 1px rgba(var(--v-shadow-color), var(--v-shadow-ambient-opacity,.15))`
- Disabled: Opacity `0.55`

**Icon Button**
- Background: `{colors.on-primary}` (`#FFFFFF`)
- Text Color: `{colors.ink}` (`#111117`)
- Padding: `0px`
- Border Radius: `{rounded.full}` (100px / pill)
- Border: `1px solid {colors.on-primary}` (`#FFFFFF`)
- Font: `{typography.caption-lg-strong}` (13px, 600)
- Width / Height: 40px (square, rendered as circle)
- Box Shadow: none
- Hover: Scale or opacity shift; shadow lift

**Icon Button – Small**
- Background: `rgba(0, 0, 0, 0.78)`
- Text Color: `rgba(255, 255, 255, 0.95)`
- Padding: `3px`
- Border Radius: `50%` (circle)
- Border: `1px solid rgba(255, 255, 255, 0.12)`
- Font: `{typography.caption-sm}` (11px, 500)
- Width / Height: 30px
- Box Shadow: none
- Hover: Opacity and transform effects

**Text Button**
- Background: `color(srgb 0.333333 0.243137 0.596078 / 0.16)` (purple tint, ~16% opacity on brand accent)
- Text Color: `{colors.accent}` (`#553E98`)
- Padding: `0px 12px`
- Border Radius: `{rounded.sm}` (8px)
- Border: `1px solid rgba(0, 0, 0, 0)` (no border)
- Font: `{typography.button}` (13px, 500)
- Height: 32px
- Box Shadow: none
- Hover: Color and border shift

### Cards & Containers

**Featured Card**
- Background: `rgba(0, 0, 0, 0.024)` (nearly white; slight dark overlay)
- Text Color: `rgba(17, 17, 23, 0.82)` (soft black, slightly transparent)
- Padding: `{spacing.xl}` 24px horizontal, `{spacing.lg}` 20px vertical (24px 16px 18px 16px)
- Border Radius: `{rounded.xs}` (6px on measurement, but token shows 14px in styles; use 14px as coded)
- Border: `1px solid rgba(0, 0, 0, 0.1)` (hairline)
- Font: `{typography.body-sm}` (13px, 400)
- Width: 150px (typical featured card width)
- Box Shadow: none (flat)
- Hover: Opacity and shadow elevation to `0px 1px 3px 0px rgba(var(--v-shadow-color), var(--v-shadow-key-opacity,.3)), 0px 4px 8px 3px rgba(var(--v-shadow-color), var(--v-shadow-ambient-opacity,.15))`

**Default Card**
- Background: `rgba(0, 0, 0, 0)` (transparent)
- Text Color: `{colors.ink}` (`#111117`)
- Padding: `0px`
- Border Radius: `{rounded.none}` (0px; sharp corners)
- Border: `0px` (no border)
- Font: `{typography.body-sm}` (13px, 400)
- Box Shadow: none
- Hover: Opacity and shadow shifts

**Default Card – Small**
- Background: `rgba(0, 0, 0, 0)` (transparent)
- Text Color: `rgba(17, 17, 23, 0.82)` (soft black)
- Padding: `0px {spacing.xxl} 0px {spacing.xxl}` (0px 36px)
- Border Radius: `{rounded.none}` (0px)
- Border: `0px`
- Font: `{typography.body-sm}` (13px, 400)
- Height: 20px (compact)

### Inputs & Forms
No form inputs were explicitly measured in the extraction. Interaction states for inputs show focus-visible styles with outline and shadow effects, but baseline input styling is not available. See Known Gaps.

### Navigation

**Default Navigation**
- Background: `rgba(0, 0, 0, 0)` (transparent)
- Text Color: `{colors.ink}` (`#111117`)
- Padding: `0px {spacing.xxl} 0px {spacing.xxl}` (0px 36px)
- Border Radius: `{rounded.none}` (0px)
- Border: `0px`
- Font: `{typography.nav}` (13.5px, 500)
- Height: 57px
- Box Shadow: none
- Z-index: `{z-index.sticky}` (100)

### Badges

**Badge – Text**
- Background: `rgba(0, 0, 0, 0)` (transparent)
- Text Color: `{colors.accent}` (`#553E98`)
- Padding: `0px` (no padding; inline)
- Border Radius: `{rounded.none}` (0px)
- Border: `0px`
- Font: `{typography.body-sm-strong}` (13px, 600)
- Height: auto
- Box Shadow: none
- Hover: Opacity to `1`

**Badge – Icon**
- Background: `rgba(0, 0, 0, 0)` (transparent)
- Text Color: `{colors.ink}` (`#111117`)
- Padding: `0px`
- Border Radius: `{rounded.none}` (0px)
- Border: `0px`
- Font: `{typography.button}` (13px, 500)
- Width / Height: 30px
- Box Shadow: none

### Links

**Default Link**
- Background: `rgba(0, 0, 0, 0)` (transparent)
- Text Color: `{colors.ink}` (`#111117`)
- Padding: `0px`
- Border Radius: `{rounded.xs}` (4px)
- Border: `0px`
- Font: `{typography.body-sm}` (13px, 400)
- Box Shadow: none
- Hover: Color and border shift

**Default Link – Small**
- Background: `rgba(0, 0, 0, 0)` (transparent)
- Text Color: `rgba(17, 17, 23, 0.82)` (soft black)
- Padding: `{spacing.xs} {spacing.xl} {spacing.xs} {spacing.xl}` (7px 22px)
- Border Radius: `{rounded.full}` (100px / pill)
- Border: `0px`
- Font: `{typography.nav}` (13.5px, 500)
- Box Shadow: none
- Hover: Opacity and background shift

## 5. Layout Principles

### Spacing System

The system employs an 8px-derived base unit with a non-linear scale for flexible composition:

- `{spacing.xxs}` = 4px — micro spacing for inline elements and tight padding
- `{spacing.xs}` = 8px — compact spacing between adjacent elements
- `{spacing.sm}` = 12px — standard interior padding and gaps
- `{spacing.md}` = 16px — default spacing between components
- `{spacing.lg}` = 20px — moderate spacing for section divisions
- `{spacing.xl}` = 24px — generous padding inside containers and cards
- `{spacing.xxl}` = 36px — horizontal padding for page sections and navigation
- `{spacing.xxxl}` = 48px — large block spacing
- `{spacing.section}` = 56px — between major content sections
- `{spacing.band}` = 60px — between full-width bands and hero areas

**Usage context**: Cards use `{spacing.xl}` for internal padding. Page sections use `{spacing.xxl}` horizontally and `{spacing.section}` vertically. Navigation and footers often employ `{spacing.xxl}` for horizontal balance.

### Grid & Container

The layout operates on a full-width, single-column structure at all measured breakpoints (375px through 1440px). There is no multi-column grid; all content stacks vertically. The maximum content width is equivalent to the viewport width at each breakpoint, with horizontal padding applied via `{spacing.xxl}` (36px) on smaller screens and maintained consistently across larger viewports.

- **Mobile (375px)**: Full width minus no padding at the edge; content constrained to 52px column width (indicating very tight padding or breakpoint-specific adjustment)
- **Tablet (768px)** through **Desktop (1440px)**: Single column; width scales with viewport

### Whitespace Philosophy

The design prioritizes breathing room through generous line heights (`1.2–1.4`), tall section gaps (`{spacing.section}` / 56px), and transparent or very low-opacity surfaces. Whitespace is not used for hierarchy but for legibility and visual rest, allowing the user's game collection cards to be the focal point. Sections are divided by opacity shifts rather than visible borders, keeping the interface open and approachable.

### Border Radius Scale

- `{rounded.none}` = 0px — Cards, default containers, and sharp-edged backgrounds (e.g., featured card in certain states, default card)
- `{rounded.xs}` = 6px — Links and containers requiring subtle roundness
- `{rounded.sm}` = 8px — Text buttons and small interactive elements
- `{rounded.full}` = 9999px — All primary buttons, icon buttons, and avatar-like elements (pill / circular)

The system favors sharp (`0px`) for large containers and full-pill (`9999px`) for interactive elements, creating a clear visual distinction between navigational chrome and content.

### Border Widths

- `thin` = 1px — Applied to button borders and hairline card dividers; provides subtle definition without weight

## 6. Depth & Elevation

ROMM uses a **progressive shadow system** with multiple layers of increasing elevation. The strategy is layered-micro: near-transparent black shadows stack to create barely-there depth for flat interactions, with lifting to more pronounced shadows on significant elevation changes (e.g., hovered cards, modals).

### Elevation Levels

| Level | Treatment | Use |
|---|---|---|
| Base (flat) | `0px 0px 0px` (no shadow) | Default buttons, cards at rest, navigation |
| Hover / Focus | `0px 1px 2px 0px rgba(var(--v-shadow-color), var(--v-shadow-key-opacity,.3)), 0px 1px 3px 1px rgba(var(--v-shadow-color), var(--v-shadow-ambient-opacity,.15))` | Input focus, light interactive lift |
| Elevated | `0px 1px 2px 0px rgba(var(--v-shadow-color), var(--v-shadow-key-opacity,.3)), 0px 2px 6px 2px rgba(var(--v-shadow-color), var(--v-shadow-ambient-opacity,.15))` | Button hover, slight lift |
| Card Hover | `0px 1px 3px 0px rgba(var(--v-shadow-color), var(--v-shadow-key-opacity,.3)), 0px 4px 8px 3px rgba(var(--v-shadow-color), var(--v-shadow-ambient-opacity,.15))` | Featured card interaction, moderate lift |
| Dropdown / Popover | `0px 2px 3px 0px rgba(var(--v-shadow-color), var(--v-shadow-key-opacity,.3)), 0px 6px 10px 4px rgba(var(--v-shadow-color), var(--v-shadow-ambient-opacity,.15))` | Floating menus and overlays |
| Modal | `0px 4px 4px 0px rgba(var(--v-shadow-color), var(--v-shadow-key-opacity,.3)), 0px 8px 12px 6px rgba(var(--v-shadow-color), var(--v-shadow-ambient-opacity,.15))` | Dialog and modal surfaces |

**Shadow Philosophy**: Depth is achieved through color-blocking (opacity shifts on surfaces) and micro-shadows. The system avoids heavy, dramatic drops; instead, it layers multiple transparent black layers (`0.3` key opacity, `0.15` ambient) to create a subtle, modern aesthetic. Shadows only activate on interactive states (hover, focus) or high-prominence surfaces (modals), keeping the default state flat and content-forward.

### Opacity Levels

- `90%` (`0.90`) — Slightly reduced surfaces and text for secondary emphasis
- `60%` (`0.60`) — Muted text or disabled content (partial transparency)
- `55%` (`0.55`) — Disabled buttons; significant reduction in prominence

Opacity is used to signal disabled or secondary states rather than creating a full opacity ramp. Featured cards use very low opacity overlays (`0.024` to `0.035`) to maintain near-white backgrounds while introducing subtle depth.

### Z-index / Layering

- `base` (`z-index: 1–2`) — Default page content, cards, standard components
- `dropdown` (`z-index: 10`) — Dropdown menus and popover overlays
- `sticky` (`z-index: 100`) — Fixed navigation headers and sticky elements
- `modal` (`z-index: 2700–8800`) — Dialog and modal dialogs; high stacking for system-level overlays

## 7. Do's and Don'ts

### Do
- Use `{colors.primary}` (`#000000`) for primary CTAs and brand-defining elements; pair with `{colors.on-primary}` (`#FFFFFF`) for text on dark surfaces.
- Keep typography hierarchy minimal; rely on weight and size rather than typeface switches.
- Apply spacing in multiples of the `{spacing.*}` scale; do not introduce arbitrary spacing values.
- Use pill-shaped buttons (`{rounded.full}` / 100px) for all primary interactive elements; reserve sharp corners for large containers and cards.
- Layer shadows progressively for depth; avoid single, heavy shadows.
- Maintain generous line heights (`1.2–1.4`) for readability in content-rich layouts.
- Deploy opacity (`60%–90%`) for secondary or disabled states; do not introduce new colors.
- Reserve `{colors.accent}` (`#38286A`) for badges, secondary labels, and accent text; do not overuse on large surfaces.

### Don't
- Do not introduce colors outside the defined palette; the system intentionally minimizes chromatic range.
- Do not use sharp corners (`0px` border-radius) on interactive buttons; maintain pill-shaped primary actions.
- Do not apply shadows to flat, default button states; only activate on hover, focus, or elevated contexts.
- Do not mix font families; all text uses Twemoji Country Flags.
- Do not exceed `13.5px` for body text; the system is deliberately compact.
- Do not invent spacing values; all gaps and padding must use the `{spacing.*}` scale.
- Do not create a multi-column layout on mobile; the design is single-column at all breakpoints.
- Do not apply strong, saturated colors to large surfaces; use low-opacity tints or flat backgrounds instead.

## 8. Responsive Behavior

### Breakpoints

| Viewport | Max Width | Column Count | Nav Links | Menu Toggle | Heading Size | Body Size | Section Padding-X |
|---|---|---|---|---|---|---|---|
| 375px | 52px | 1 | 5 | yes | 14.5px | 13px | 0px |
| 768px | 768px | 1 | 5 | yes | 14.5px | 13px | 0px |
| 1024px | 1024px | 1 | 5 | yes | 14.5px | 13px | 0px |
| 1280px | 1280px | 1 | 5 | yes | 14.5px | 13px | 0px |
| 1440px | 1440px | 1 | 5 | yes | 14.5px | 13px | 0px |

**Key insights**: The layout is single-column at all breakpoints. No collapse point is observed (nav links remain visible across all sizes at `5` links). Typography does not scale with viewport; heading and body sizes remain constant. The meaningful shift occurs between mobile (375px) and tablet (768px), where the available width jumps from 52px to full 768px.

### Touch Targets

Interactive elements are designed with generous tap areas:
- Icon buttons: 30px × 30px (small), 40px × 40px (standard)
- Primary buttons: 38px height minimum
- Navigation links: 57px container height
- Card hover zones: Full featured card dimensions (150px × ~204px)

Touch targets meet or exceed 44px–48px recommendations where possible; smaller buttons (30px) are grouped or isolated to prevent accidental taps.

### Collapsing Strategy

The single-column layout requires minimal responsive adjustment. As viewport width decreases:
1. **Content width** contracts to fit available space; `{spacing.xxl}` (36px) horizontal padding remains constant on mobile, resulting in narrower content (52px at 375px).
2. **Typography and spacing** remain unchanged across all breakpoints; no scaling or font-size reduction occurs.
3. **Navigation** does not collapse; all 5 links remain visible and are likely re-arranged or compressed horizontally rather than hidden behind a menu toggle.
4. **Cards and sections** maintain their proportions and simply stack vertically; no breakpoint-specific reflow is triggered.

The design philosophy is to scale width linearly with the viewport and avoid redundant state management across breakpoints.

## 9. Agent Prompt Guide

### Quick Color Reference
- **Primary CTA**: Primary / Brand (`{colors.primary}` — `#000000`)
- **Secondary CTA**: Brand Accent (`{colors.accent}` — `#38286A`)
- **Background**: Canvas (`{colors.canvas}` — `#F2F4F8`)
- **Heading text**: Ink (`{colors.ink}` — `#111117`)
- **Body text**: Ink (`{colors.ink}` — `#111117`) or soft variant (`rgba(17, 17, 23, 0.82)`)
- **Text on dark**: On Primary (`{colors.on-primary}` — `#FFFFFF`)
- **Accent label**: Brand Accent (`{colors.accent}` — `#38286A`)
- **Decorative**: Accent / Decorative (`{colors.accent-1}` — `#553E98`)

### Iteration Guide

1. **All buttons use pill-shaped borders** (`{rounded.full}` / 100px or 50% for circles). Primary action buttons have transparent dark overlay on `{colors.canvas}`, with hairline `1px` borders and `{typography.button}` (13px, 500).

2. **Cards default to flat** (`0px` shadow). Apply progressive shadow elevation only on `:hover` or `:focus-visible` states; do not default to elevated appearance.

3. **Text hierarchy is size + weight, not typeface**. All text uses Twemoji Country Flags. Vary size between `10.5px` (caption) and `14.5px` (heading), and weight between `400` (regular) and `700` (bold).

4. **Spacing is scalar**: use `{spacing.xs}` (8px) through `{spacing.band}` (60px). Do not invent intermediate values; composition must align to the discrete scale.

5. **Navigation and large containers are transparent** (`rgba(0, 0, 0, 0)` backgrounds) with `0px` border-radius. Section and featured cards use `{rounded.xs}` or full pill for interactive elements.

6. **Opacity, not color inversion, signals disabled or secondary state**. Reduce opacity to `0.55–0.60` for disabled; apply `90%` opacity for subtle secondary text.

7. **The layout is single-column at all breakpoints**. No multi-column grid exists; content stacks vertically and scales width with viewport. Horizontal padding remains `{spacing.xxl}` (36px) across most breakpoints.

8. **Shadows are layered micro-transparencies**, never single heavy drops. Default state is flat; hover/focus/elevated states apply `0px Npx Mpx 0px rgba(...)` + `0px Npx Mpx Npx rgba(...)` combinations.

9. **Badge and accent text uses Brand Accent** (`{colors.accent}` / `#38286A`). Featured cards and soft text use `rgba(17, 17, 23, 0.82)` for visual recession.

10. **Line height is generous across all sizes** (`1.2–1.4`). Letter spacing is `0px` except for all-caps metadata badges (`0.84px` tracking). No typography role scales font-size on breakpoint change.

## 10. Known Gaps

- **No explicit form input baseline styles**: The extraction captured focus-visible states and hover modifiers for inputs but did not measure default input background, border, or placeholder styles. Use the focus ring color (`var(--r-color-focus)`) and the hover overlay approach as a guide, but baseline input appearance must be inferred or measured separately.

- **No semantic color ramp**: The site does not expose error, success, warning, or info state colors. No red, green, or yellow palette exists in the measured data. These states should be added if the product requires them.

- **No interaction states for disabled cards or secondary buttons**: Disabled state is defined for buttons (`0.55` opacity) but not explicitly measured for cards or other components. Assume opacity reduction follows the same pattern.

- **1 color with no measured role**: `{colors.accent-1}` (`#553E98`) was extracted but has no documented UI usage in the measured page. Treat it as decorative or reserve for future expansion.

- **Single-page analysis**: Only the home page (`/`) was analyzed. Authentication-gated pages, deep navigation, or feature-specific surfaces (e.g., settings, game detail views) were not captured and may have additional components or style overrides.

- **No dark mode variant**: The extraction captured a light theme only. No dark mode is evident in the measured styles, and no `prefers-color-scheme: dark` media query rules were extracted. The design system as documented applies to the light theme exclusively.

- **Navigation collapse behavior not observed**: The responsive data shows that all 5 nav links remain visible at 375px; the extraction does not clarify how narrow screens below that width or future mobile breakpoints will handle overflow. The "Menu toggle" column indicates one may exist, but its trigger point and behavior are not defined.

- **Gradient definitions are raw CSS**: Two gradients were extracted (`hero` and `section`) as raw `linear-gradient(...)` values in legacy color space syntax. Implementation should reproduce these exactly as provided; modern color space conversion may alter appearance.

- **Z-index scale is incomplete**: Only a partial stacking scale was measured (base, dropdown, sticky, modal with multiple modal levels). Intermediate layers or component-specific z-index overrides may exist but are not documented.

- **No explicit focus ring color** in the light theme: Extracted data references `var(--r-color-focus)` and `var(--r-focus-ring-width)` but does not specify their values. These CSS variables must be defined elsewhere in the theme configuration.