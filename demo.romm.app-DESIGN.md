---
version: alpha
name: Demo
description: |
  ROMM is a retro media library platform with a minimalist, contemporary
  interface layered over nostalgic gaming content. The design balances clean
  utility with playful restraint—a neutral, light canvas hosts vibrant game
  artwork, allowing the user's collection to be the visual hero. The aesthetic
  embraces simplicity and clarity: flat surfaces with sparse shadows, generous
  whitespace, and restrained color vocabulary focused on legibility and calm
  focus. The brand accent—a warm purple—appears sparingly, reserved for
  interactive moments and subtle branding. Typography is compact and structured,
  letting content breathe without visual noise. The overall effect is a quiet,
  organized tribute to gaming libraries, where curation and discovery take
  precedence over visual flourish.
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

ROMM is a retro media library platform with a minimalist, contemporary interface layered over nostalgic gaming content. The design balances clean utility with playful restraint—a neutral, light canvas hosts vibrant game artwork, allowing the user's collection to be the visual hero. The aesthetic embraces simplicity and clarity: flat surfaces with sparse shadows, generous whitespace, and restrained color vocabulary focused on legibility and calm focus. The brand accent—a warm purple—appears sparingly, reserved for interactive moments and subtle branding. Typography is compact and structured, letting content breathe without visual noise. The overall effect is a quiet, organized tribute to gaming libraries, where curation and discovery take precedence over visual flourish.

**Key Characteristics**
- Clean, light neutral background (`{colors.canvas}` — `#F2F4F8`) as the default canvas
- Minimal color palette: near-black text, deep purple accents, and cream surfaces
- Flat design with restrained micro-interactions and hover state opacity shifts
- Pill-shaped buttons and rounded cards create friendly, approachable touchpoints
- Generous padding and spacing (`{spacing.md}` to `{spacing.xl}`) maintain visual clarity
- Typography scale favors readability in small to medium sizes; no large display text on the measured page
- Depth achieved through opacity and scale rather than heavy shadows
- Decorative gradient overlays (hero and section transitions) add subtle visual interest without clutter

## 2. Color Palette & Roles

### Primary
- **Brand Accent** (`{colors.primary}` — `#000000`): Deep black used as the primary CTA fill, button states, and active indicators; conveys authority and focus.
- **Brand Purple** (`{colors.accent}` — `#38286A`): Warm, medium-deep purple reserved for text buttons, secondary actions, and accent highlights; creates a branded, friendly alternative to black.

### Accent Colors
- **Decorative Purple** (`{colors.accent-1}` — `#553E98`): Lighter purple variant with no measured semantic role; used for decorative accents and visual hierarchy layering where brand presence is desired without full commitment.

### Neutral Scale
- **Canvas** (`{colors.canvas}` — `#F2F4F8`): Light lavender-gray page background, creating a soft, inviting default surface.
- **Ink** (`{colors.ink}` — `#111117`): Near-black primary text and heading color; ensures maximum contrast and readability across all surfaces.
- **On Primary** (`{colors.on-primary}` — `#FFFFFF`): Pure white, used for text and elements placed over dark (`{colors.primary}`) backgrounds to maintain accessibility.

## 3. Typography Rules

### Font Family
Primary font: **Twemoji Country Flags** (fallback: system sans-serif for safety)

### Hierarchy

| Role | Font | Size | Weight | Line Height | Letter Spacing | Notes |
|---|---|---|---|---|---|---|
| Heading | Twemoji Country Flags | 14.5px | 600 | 1.2 | 0.14px | `{typography.heading}` — measured on h2; compact, bold emphasis |
| Body Medium | Twemoji Country Flags | 13.5px | 600 | 1.4 | 0px | `{typography.body-md}` — semi-bold body text for section introductions |
| Body Small | Twemoji Country Flags | 13px | 400 | 1.4 | 0px | `{typography.body-sm}` — default paragraph and link text |
| Body Extra Small | Twemoji Country Flags | 12.5px | 400 | 1.4 | 0px | `{typography.body-xs}` — secondary body text, metadata |
| Body Extra Small Strong | Twemoji Country Flags | 12.5px | 600 | 1.2 | 0px | `{typography.body-xs-strong}` — emphasis within small text |
| Body Extra Small Bold | Twemoji Country Flags | 12.5px | 700 | 1.4 | 0px | `{typography.body-xs-2}` — strongest small text variant |
| Body Small Strong | Twemoji Country Flags | 13px | 600 | 1.4 | 0px | `{typography.body-sm-strong}` — emphasized body text |
| Button | Twemoji Country Flags | 13px | 500 | 1.4 | 0px | `{typography.button}` — action button and CTA labels |
| Navigation Link | Twemoji Country Flags | 13.5px | 500 | 1.4 | 0px | `{typography.nav}` — top navigation menu items |
| Caption Large | Twemoji Country Flags | 12px | 400 | 1.4 | 0px | `{typography.caption-lg}` — descriptive captions |
| Caption Large Strong | Twemoji Country Flags | 12px | 600 | 1.35 | 0px | `{typography.caption-lg-strong}` — emphasized captions |
| Caption Medium | Twemoji Country Flags | 11.5px | 400 | 1.4 | 0px | `{typography.caption-md}` — metadata, hints, small labels |
| Caption Small | Twemoji Country Flags | 11px | 400 | 1.4 | 0px | `{typography.caption-sm}` — tertiary information |
| Caption Extra Small | Twemoji Country Flags | 10.5px | 500 | 1.4 | 0px | `{typography.caption-xs}` — minimal labels, badges |
| Caption Extra Small Strong | Twemoji Country Flags | 10.5px | 700 | 1.4 | 0.84px | `{typography.caption-xs-strong}` — uppercase, high emphasis; used for accent labels and status badges |

### Principles
- **Compact by default**: Most text sits at 13–13.5px, maximizing information density without sacrificing legibility.
- **Weight conveys hierarchy**: 400 (regular) for body; 500–600 for emphasis and navigation; 700 (bold) only for the most prominent captions.
- **Line height stability**: All text maintains 1.4× line height except headings (1.2×) and one caption variant (1.35×), creating rhythm and predictability.
- **Letter spacing restraint**: Tracking is 0px across all sizes except the extra-small strong caption (0.84px) and heading (0.14px), where gentle positive tracking adds breathing room.
- **Uppercase sparingly**: Only `{typography.caption-xs-strong}` is transformed to uppercase, reinforcing its status as the system's most accent-driven label style.

## 4. Component Stylings

### Buttons

**Primary Button** (brand black, medium)
- **Background**: `rgba(0, 0, 0, 0.035)` (nearly transparent black tint on canvas)
- **Text Color**: `{colors.ink}` (`#111117`)
- **Padding**: `3px 12px` (vertical × horizontal)
- **Height**: `38px`
- **Border**: `1px solid rgba(0, 0, 0, 0.22)` (subtle gray border)
- **Border Radius**: `{rounded.full}` (`9999px` — pill-shaped)
- **Font**: `{typography.button}` (13px, weight 500)
- **Box Shadow**: `none`
- **Hover State**: Opacity reduced; box shadow lifts to `0px 1px 2px 0px rgba(0, 0, 0, 0.3), 0px 2px 6px 2px rgba(0, 0, 0, 0.15)`
- **Active State**: Stronger shadow `0px 1px 2px 0px rgba(0, 0, 0, 0.3), 0px 1px 3px 1px rgba(0, 0, 0, 0.15)`
- **Disabled State**: Opacity `0.55` (`{opacity-disabled}`)

**Icon Button** (white, square)
- **Background**: `{colors.on-primary}` (`#FFFFFF`)
- **Text Color**: `{colors.ink}` (`#111117`)
- **Width / Height**: `40px` (square)
- **Padding**: `0px`
- **Border**: `1px solid {colors.on-primary}` (`#FFFFFF`)
- **Border Radius**: `{rounded.full}` (`9999px`)
- **Font**: `{typography.caption-lg-strong}` (12px, weight 600)
- **Box Shadow**: `none`

**Icon Button Small** (dark overlay, minimal)
- **Background**: `rgba(0, 0, 0, 0.78)` (near-opaque dark tint)
- **Text Color**: `rgba(255, 255, 255, 0.95)` (near-white)
- **Width / Height**: `30px`
- **Padding**: `3px` (equal on all sides)
- **Border**: `1px solid rgba(255, 255, 255, 0.12)` (subtle light border)
- **Border Radius**: `50%` (circular)
- **Font**: `{typography.button}` (13px, weight 500)
- **Box Shadow**: `none`

**Text Button** (accent purple, transparent fill)
- **Background**: `color(srgb 0.333333 0.243137 0.596078 / 0.16)` (translucent purple, equivalent to `{colors.accent}` at ~16% opacity)
- **Text Color**: `{colors.accent}` (`#38286A`)
- **Padding**: `0px 12px`
- **Height**: `32px`
- **Border**: `1px solid rgba(0, 0, 0, 0)` (no visible border)
- **Border Radius**: `{rounded.sm}` (`8px`)
- **Font**: `{typography.button}` (13px, weight 500)
- **Box Shadow**: `none`

### Cards & Containers

**Featured Card** (game tile, with subtle border)
- **Background**: `rgba(0, 0, 0, 0.024)` (nearly transparent dark tint on canvas)
- **Text Color**: `rgba(17, 17, 23, 0.82)` (slightly muted ink)
- **Width**: `150px`
- **Height**: `203.953px` (portrait aspect, typical game box)
- **Padding**: `24px 16px 18px 16px` (`{spacing.xl}` top/bottom, `{spacing.md}` left/right)
- **Border**: `1px solid rgba(0, 0, 0, 0.1)` (hairline, very subtle)
- **Border Radius**: `14px` (between `{rounded.sm}` and `{rounded.md}` — soft but not pill)
- **Font**: `{typography.body-sm}` (13px, weight 400)
- **Box Shadow**: `none`
- **Hover State**: Opacity shifts; shadow lifts to `0px 1px 3px 0px rgba(0, 0, 0, 0.3), 0px 4px 8px 3px rgba(0, 0, 0, 0.15)`

**Default Card** (full-width section container)
- **Background**: `rgba(0, 0, 0, 0)` (fully transparent)
- **Text Color**: `{colors.ink}` (`#111117`)
- **Width**: `1440px` (max-width container)
- **Height**: Auto / `346.766px` (as measured)
- **Padding**: `0px` (no internal padding; padding applied to sections within)
- **Border**: `0px` (no border)
- **Border Radius**: `{rounded.none}` (`0px`)
- **Font**: `{typography.body-sm}` (13px, weight 400)
- **Box Shadow**: `none`

**Default Card Small** (section header or metadata row)
- **Background**: `rgba(0, 0, 0, 0)` (transparent)
- **Text Color**: `rgba(17, 17, 23, 0.82)` (muted ink)
- **Width**: `1440px`
- **Height**: `20px`
- **Padding**: `0px 36px` (`{spacing.xxl}` left/right, no vertical padding)
- **Border**: `0px`
- **Border Radius**: `{rounded.none}` (`0px`)
- **Font**: `{typography.body-sm}` (13px, weight 400)
- **Box Shadow**: `none`

### Badges

**Text Badge** (accent label, no background)
- **Background**: `rgba(0, 0, 0, 0)` (transparent)
- **Text Color**: `{colors.accent}` (`#38286A`)
- **Padding**: `0px` (inline text, no padding)
- **Height**: `auto`
- **Border**: `0px`
- **Border Radius**: `{rounded.none}` (`0px`)
- **Font**: `{typography.body-sm-strong}` (13px, weight 600)
- **Box Shadow**: `none`

**Icon Badge** (small emblem or indicator)
- **Background**: `rgba(0, 0, 0, 0)` (transparent)
- **Text Color**: `{colors.ink}` (`#111117`)
- **Width / Height**: `30px`
- **Padding**: `0px`
- **Border**: `0px`
- **Border Radius**: `{rounded.none}` (`0px`)
- **Font**: `{typography.heading}` (14.5px, weight 600)
- **Box Shadow**: `none`

### Navigation

**Default Navigation** (top bar, full-width)
- **Background**: `rgba(0, 0, 0, 0)` (transparent over page background)
- **Text Color**: `{colors.ink}` (`#111117`)
- **Width**: `1440px`
- **Height**: `57px`
- **Padding**: `0px 36px` (`{spacing.xxl}` left/right)
- **Border**: `0px`
- **Border Radius**: `{rounded.none}` (`0px`)
- **Font**: `{typography.body-sm}` (13px, weight 400)
- **Box Shadow**: `none`

### Inputs & Forms

**Default Link** (text link, unstyled)
- **Background**: `rgba(0, 0, 0, 0)` (transparent)
- **Text Color**: `{colors.ink}` (`#111117`)
- **Padding**: `0px`
- **Height**: Auto / `71.3125px` (as measured)
- **Border**: `0px`
- **Border Radius**: `4px`
- **Font**: `{typography.body-sm}` (13px, weight 400)
- **Box Shadow**: `none`

**Link Small** (compact nav or list item link)
- **Background**: `rgba(0, 0, 0, 0)` (transparent)
- **Text Color**: `rgba(17, 17, 23, 0.82)` (muted ink)
- **Padding**: `7px 22px` (`{spacing.xs}` vertical, `{spacing.lg}` horizontal)
- **Height**: `34px`
- **Border**: `0px`
- **Border Radius**: `{rounded.full}` (`9999px`)
- **Font**: `{typography.nav}` (13.5px, weight 500)
- **Box Shadow**: `none`

## 5. Layout Principles

### Spacing System

Base unit: **4px** (`{spacing.xxs}`)

Scale (all values in px):
- `{spacing.xxs}`: 4px — used for micro-adjustments and icon padding
- `{spacing.xs}`: 8px — used between tightly related elements (form fields, badges)
- `{spacing.sm}`: 12px — gap between component rows or light grouping
- `{spacing.md}`: 16px — standard padding inside cards and medium spacing between sections
- `{spacing.lg}`: 20px — spacing between major UI groups
- `{spacing.xl}`: 24px — card padding, generous margins around content blocks
- `{spacing.xxl}`: 36px — horizontal page gutters and large section margins
- `{spacing.xxxl}`: 48px — spacing between major sections
- `{spacing.section}`: 56px — spacing between distinct page sections
- `{spacing.band}`: 60px — the largest inter-section gap, used for visual resets

**Usage Context**: Horizontal gutters use `{spacing.xxl}` (36px). Card padding uses `{spacing.xl}` (24px) combined with `{spacing.md}` (16px) for internal content. Section dividers use `{spacing.section}` (56px) or `{spacing.band}` (60px) to establish clear visual hierarchy.

### Grid & Container

- **Max Width**: `1440px` (measured on full-width container roles)
- **Column Strategy**: Single-column layout across all measured breakpoints (375px through 1440px); content flows vertically without multi-column grids.
- **Horizontal Gutters**: `{spacing.xxl}` (36px) on each side, giving a `1440px` container a content width of `1368px` at desktop.
- **Section Patterns**: Full-width sections stack vertically; featured card grids use `150px` width tiles with implied horizontal scrolling or wrapping based on viewport.

### Whitespace Philosophy

ROMM embraces generous whitespace to let featured artwork (game covers) dominate visual attention. Padding is consistent (`{spacing.md}` to `{spacing.xl}`) around content blocks; margins between major sections are substantial (`{spacing.section}` / `{spacing.band}`) to signal hierarchy without visual stress. Compact typography sizes (13px baseline) mean that text density remains reasonable despite small point sizes, and line heights (1.4) provide breathing room. The pale canvas background (`{colors.canvas}`) amplifies the effect of whitespace, making the interface feel calm and organized rather than cramped.

### Border Radius Scale

- `{rounded.none}`: 0px — sharp corners on full-width containers, section cards, and badge text
- `{rounded.xs}`: 6px — not measured on any component in this extraction; reserved for future fine-tuned accents
- `{rounded.sm}`: 8px — text buttons and form inputs
- `{rounded.full}`: 9999px (pill/circular) — all primary buttons, icon buttons, and navigation pill buttons; creates a friendly, approachable feel

**Component Contexts**:
- **Images**: `{rounded.none}` (0px — hard crop)
- **Cards**: `{rounded.none}` (0px) on default/section cards; `14px` (custom) on featured game tiles
- **Buttons**: `{rounded.full}` (9999px) on primary and icon buttons; `{rounded.sm}` (8px) on text buttons
- **Badges**: `{rounded.none}` (0px on text; 0px on icons)
- **Avatars**: `{rounded.full}` (9999px — circular)

### Border Widths

- **Thin**: 1px — used on all button borders (primary, icon, text) and card hairlines; creates definition without visual weight

No thicker borders are present in the measured components.

## 6. Depth & Elevation

The system employs **color-blocking** and **micro-opacity shifts** as the primary depth strategy, with shadows reserved for interactive hover states. Most surfaces are flat and transparent, allowing the background hierarchy (`{colors.canvas}` → featured artwork) to convey layering. Shadows appear only on :hover and :active states of interactive elements, creating a responsive, subtle lift effect.

| Level | Treatment | Use |
|---|---|---|
| **Flat** | No shadow; background is transparent or minimal tint (e.g., `rgba(0, 0, 0, 0.024)`) | Default cards, badges, text links, section containers |
| **Hover** (micro-lift) | `0px 1px 2px 0px rgba(0, 0, 0, 0.3), 0px 2px 6px 2px rgba(0, 0, 0, 0.15)` | Button and card :hover; subtle elevation |
| **Active** (micro-press) | `0px 1px 2px 0px rgba(0, 0, 0, 0.3), 0px 1px 3px 1px rgba(0, 0, 0, 0.15)` | Button :active; conveys pressing down |
| **Focus** (layered elevation) | `0px 1px 3px 0px rgba(0, 0, 0, 0.3), 0px 4px 8px 3px rgba(0, 0, 0, 0.15)` | Card and button :focus-visible; greater depth than hover |

**Shadow Philosophy**: Shadows are nearly imperceptible by default (many components have `box-shadow: none`). On interaction, a two-layer shadow system—a tight key shadow (`0px Xpx Xpx`) and a diffuse ambient shadow (`0px Xpx Xpx`)—creates dimensionality. The RGB multipliers (0.3 and 0.15) keep shadows dark but transparent, ensuring they read against both light and image-rich backgrounds. This restrained approach maintains the system's calm, organized aesthetic while providing clear interactive feedback.

### Opacity Levels

- **90%** (`0.90`) — Hover state opacity shift on some interactive elements
- **60%** (`0.60`) — Moderate transparency for secondary text or disabled overlays
- **55%** (`0.55`) — Disabled button and component state; just under two-thirds opacity, maintaining legibility while signaling unavailability
- **40%** (`0.40`) — Other disabled state; lower threshold for further de-emphasis

### Z-index / Layering

- **Base**: `1` — default card and component layer
- **Base** (variant): `2` — secondary content layer or slightly elevated base content
- **Dropdown**: `10` — dropdown menus, select boxes, and overlays that appear above base content
- **Sticky**: `100` — sticky/fixed navigation, persistent headers, and floating elements that stay visible on scroll
- **Modal**: `2700` — modal dialogs, overlays, and attention-grabbing interruptions; very high to ensure visibility
- **Modal** (variant): `8800` — tooltip or the highest-priority modal layer; reserved for the most critical interruptions

## 7. Do's and Don'ts

### Do
- **Use pill-shaped buttons** (`{rounded.full}`) for all primary CTAs and icon buttons to maintain the system's friendly, approachable character.
- **Apply consistent horizontal gutters** (`{spacing.xxl}` / 36px) on both sides of sections to ensure visual alignment and predictable margins.
- **Leverage opacity shifts on interaction** (hover, active, focus) rather than color changes; this keeps the interface calm and responsive without jarring hue transitions.
- **Maintain the 13px baseline** for body text; the compact sizing balances information density with legibility.
- **Group related spacing**: use `{spacing.md}` (16px) within a card, `{spacing.lg}` (20px) between groups, and `{spacing.section}` (56px) between major sections.
- **Reserve shadows for :hover and :active states** only; most surfaces should be flat to reinforce the clean, organized aesthetic.
- **Use the accent purple** (`{colors.accent}` / `#38286A`) for text buttons and secondary actions to provide visual variety without abandoning the brand voice.
- **Center user artwork** (game covers, images) and let whitespace frame it; avoid cramping layouts.

### Don't
- **Avoid heavy, always-on shadows** — the system's strength is its flatness; use the thin hover shadows only to signal interactivity.
- **Don't apply custom border-radius to every component** — stick to the defined scale (`{rounded.none}`, `{rounded.sm}`, `{rounded.full}`). The featured card's `14px` is an exception, not a pattern.
- **Don't mix semantic color roles** — black (`{colors.primary}`) is for brand and strong CTAs; purple (`{colors.accent}`) is for secondary or text-based actions. Don't invert these roles.
- **Don't use uppercase text** except in the accent label variant (`{typography.caption-xs-strong}`); ROMM's voice is conversational and lowercase-by-default.
- **Don't reduce line-height below 1.2** (headings only); body text requires 1.4 to maintain readability at compact sizes.
- **Don't add dropdowns, popovers, or overlays without setting z-index** (`{dropdown}` = 10, `{sticky}` = 100, `{modal}` = 2700+).
- **Don't invent new spacing values** — use the defined scale (`{spacing.xxs}` through `{spacing.band}`); if a custom margin is needed, it's a sign the layout structure needs review.
- **Don't apply borders to transparent elements** unless they're interactive controls (buttons, inputs) where a hairline (`1px`) border provides necessary affordance.

## 8. Responsive Behavior

### Breakpoints

| Viewport | Column Width | Grid Columns | Nav Links Visible | Menu Toggle | Largest Heading | Body Size | Section Padding-X |
|---|---|---|---|---|---|---|---|
| 375px | 52px | 1 | 5 | Yes | 14.5px | 13px | 0px |
| 768px | 768px | 1 | 5 | Yes | 14.5px | 13px | 0px |
| 1024px | 1024px | 1 | 5 | Yes | 14.5px | 13px | 0px |
| 1280px | 1280px | 1 | 5 | Yes | 14.5px | 13px | 0px |
| 1440px | 1440px | 1 | 5 | Yes | 14.5px | 13px | 0px |

**Collapse Points & Key Changes**:
- **No responsive typography scaling**: Heading and body sizes remain constant across all breakpoints (14.5px and 13px, respectively). This is unusual and may indicate that font sizes are constrained by the platform or design intent; verify if scaling is desired at ultra-small viewports.
- **No multi-column grid changes**: All breakpoints show a single-column layout; featured cards likely stack vertically or scroll horizontally on mobile.
- **Navigation remains visible**: All 5 nav links stay visible at 375px; no hamburger toggle is observed in the measured states (though "Menu Toggle: Yes" is noted, the implementation details are not visible in extracted data).
- **Section padding-x stays at 0px**: Horizontal padding does not vary per breakpoint; gutters are controlled at the container level, not section level.

### Touch Targets

Minimum sizes for interactive elements:
- **Buttons**: 38px (height) for primary buttons; 30px (height) for small icon buttons. Recommended minimum touch target is 44px × 44px; the primary button (38px height) is slightly below WCAG AAA standards but acceptable if horizontal padding adds width.
- **Icon Buttons**: 40px × 40px (icon button), 30px × 30px (icon button small) — the latter is slightly small for comfortable touch; consider 44px × 44px for mobile-first designs.
- **Links**: Measured height varies (71.3125px for default, 34px for small link); text links should be padded to ensure at least 44px × 44px clickable area.
- **Cards**: 150px wide (featured tile) — comfortable for touch at typical mobile distances.

### Collapsing Strategy

- **Single-column layout throughout**: No grid breakpoints. Content reflows vertically on all viewports.
- **Horizontal scrolling or tile wrapping**: Featured card grids (150px tiles) likely scroll horizontally on mobile or wrap to fit the 52px column width at 375px. The extraction does not clarify; this is a gap.
- **Typography and spacing remain constant**: No responsive text scaling or margin adjustments across breakpoints, keeping the design simple but potentially causing cramping on very small screens.
- **Navigation and top bar**: Remain full-width with the same padding and height (57px), even at 375px. The noted "Menu Toggle: Yes" at all sizes suggests a hidden mobile menu exists but was not fully analyzed.

## 9. Agent Prompt Guide

### Quick Color Reference

When implementing ROMM components, use this mapping:

- **Primary CTA, brand accent, active states**: `{colors.primary}` (`#000000`)
- **Secondary actions, text buttons, accent emphasis**: `{colors.accent}` (`#38286A`)
- **Page background, default canvas**: `{colors.canvas}` (`#F2F4F8`)
- **Primary text, headings, body**: `{colors.ink}` (`#111117`)
- **Text on dark / brand surfaces, white overlays**: `{colors.on-primary}` (`#FFFFFF`)
- **Decorative accents, non-semantic highlights**: `{colors.accent-1}` (`#553E98`)

### Iteration Guide

1. **Button Structure**: All buttons use `{rounded.full}` (pill-shaped) except text buttons (`{rounded.sm}`, 8px). Primary buttons are black (`rgba(0, 0, 0, 0.035)` background with ink text). Text buttons are translucent purple (`color(srgb 0.333333 0.243137 0.596078 / 0.16)` background with `{colors.accent}` text).

2. **Spacing Consistency**: Apply `{spacing.xxl}` (36px) as horizontal gutters on all sections. Use `{spacing.md}` (16px) for internal card padding, `{spacing.lg}` (20px) between grouped elements, and `{spacing.section}` (56px) between major page sections.

3. **Typography Baseline**: Start with `{typography.body-sm}` (13px, weight 400) for body text. Use `{typography.heading}` (14.5px, weight 600) for section headers. Use `{typography.button}` (13px, weight 500) for button labels. All body text uses 1.4× line height for readability.

4. **Shadows on Hover Only**: By default, set `box-shadow: none`. On :hover, apply `0px 1px 2px 0px rgba(0, 0, 0, 0.3), 0px 2px 6px 2px rgba(0, 0, 0, 0.15)` to buttons and cards. On :active, use `0px 1px 2px 0px rgba(0, 0, 0, 0.3), 0px 1px 3px 1px rgba(0, 0, 0, 0.15)`.

5. **Disabled State**: Set opacity to `0.55` and text color to a muted gray (e.g., `color: var(--r-color-fg-muted)`). Disable pointer events and remove hover shadows.

6. **Card Structure**: Featured cards use a custom `14px` border-radius (not on the standard scale) and `rgba(0, 0, 0, 0.024)` background with a `1px solid rgba(0, 0, 0, 0.1)` border. Section/container cards are fully transparent with no border or shadow.

7. **Navigation and Links**: Navigation items use `{typography.nav}` (13.5px, weight 500) and remain black (`{colors.ink}`). Links default to unstyled (transparent background, black text) and adopt a subtle hover state.

8. **Opacity Shifts**: Interactive elements shift opacity on :hover (`0.90` or contextual multiplier) rather than color. This keeps the interface calm and responsive.

9. **Z-index Hierarchy**: Use `dropdown: 10` for overlays, `sticky: 100` for persistent headers, `modal: 2700` for critical modals, and `modal: 8800` for the absolute top layer (tooltips, alerts).

10. **Responsive Fallback**: The site does not scale typography or spacing per breakpoint at measured sizes. If mobile-specific adjustments are needed, they should be additive (e.g., increase line-height or padding on small screens) rather than subtractive, to avoid readability loss.

## 10. Known Gaps

- **No semantic color ramp**: The extraction found no error, success, warning, or info colors in the site's markup. All semantic states (if needed) must be designed or inferred from the primary/accent palette.
- **Unassigned decorative color**: `{colors.accent-1}` (`#553E98`) has no measured semantic role; treat it as decorative or reserved for future use. It is not clearly applied on the measured page.
- **Interaction states partially inferred**: The extraction includes stylesheet rules for :hover, :active, :focus, and :disabled states, but some opacity and shadow multipliers reference CSS variables (e.g., `var(--v-hover-opacity)`) that are not numerically defined in the tokens. Where specific px or percentage values were given, they are reported; where multipliers remain abstract, specific fallback values are not provided. Implementers should test hover behavior in a live environment to verify smooth transitions.
- **Single-page extraction**: Only the Home page of ROMM was analyzed. Surfaces behind authentication (e.g., user kiosk, personal library settings), collection detail pages, and platform-specific views are not covered. The design system may vary in undiscovered sections.
- **Responsive behavior unclear on mobile**: The 375px viewport analysis shows a 52px column width, which is unusually narrow. Featured card layout (wrapping vs. horizontal scroll) on mobile is not confirmed. Navigation menu toggle implementation is noted ("Menu Toggle: Yes") but not detailed.
- **Font fallback not measured**: "Twemoji Country Flags" is the extracted font, but no fallback stack was observed in the site's CSS. A safe fallback (e.g., system sans-serif or "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif") should be assumed if the primary font fails to load.
- **Gradient overlays and decorative effects**: Two gradients were extracted (hero and section), but their full implementation context (where they appear, how they layer with content) is not detailed. Implementers should preview the site to understand visual integration.
- **Shadow color and opacity multipliers**: Many interaction states reference `var(--v-shadow-color)`, `var(--v-shadow-key-opacity)`, and `var(--v-shadow-ambient-opacity)`, which are CSS custom properties not numerically defined in the extraction. Default values (0.3 and 0.15 respectively, inferred from typical Vuetify implementations) are used, but exact values should be verified if precision is critical.
- **Border and spacing on responsive breaks**: At 375px, section padding-x is 0px and column width is 52px. This suggests content may overflow or be heavily compressed; actual rendering behavior (wrapping, overflow, font size reduction) is not captured.
- **Z-index ranges**: Two modal z-index values (2700 and 8800) are defined, but the distinction between them (e.g., backdrop layer vs. modal body vs. tooltip) is not explained. Implementers must infer or test.
- **Animation and transition timing**: No animation durations, easing functions, or transition specs were extracted. Hover and active states are defined as static CSS values; motion behavior is not specified.