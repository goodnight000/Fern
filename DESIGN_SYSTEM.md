# Fern Design System

**Version:** 1.0
**Last Updated:** January 2026
**Purpose:** A comprehensive design system for Fern, a psychology-powered task intelligence app designed exclusively for high-performers.

---

## Table of Contents

1. [Design Philosophy](#1-design-philosophy)
2. [Color Palette](#2-color-palette)
3. [Typography](#3-typography)
4. [Spacing & Layout](#4-spacing--layout)
5. [Visual Elements](#5-visual-elements)
6. [Component Styling](#6-component-styling)
7. [Iconography](#7-iconography)
8. [Motion & Animation](#8-motion--animation)
9. [Sample UI Descriptions](#9-sample-ui-descriptions)
10. [CSS Variables](#10-css-variables)

---

## 1. Design Philosophy

### What Makes Premium Apps Feel Premium?

Premium digital experiences share distinct characteristics that elevate them above commodity software:

**Restraint Over Abundance**
- Every element earns its place; nothing exists without purpose
- Negative space is treated as a design element, not empty canvas
- Feature density is low; cognitive load is minimal
- The interface recedes; the content advances

**Precision in Details**
- Pixel-perfect alignment creates subconscious trust
- Consistent spacing creates rhythm and harmony
- Subtle shadows and gradients suggest depth without distraction
- Transitions feel intentional, never jarring

**Confidence in Simplicity**
- Premium apps don't explain themselves excessively
- UI copy is concise, assuming intelligence
- Onboarding is minimal because the interface is self-evident
- Empty states feel designed, not overlooked

**Sensory Cohesion**
- Colors, typography, spacing, and motion share a unified language
- Every interaction feels like it belongs to the same family
- Sound (if used) is subtle and satisfying
- The app has a "feel" that's instantly recognizable

### How Exclusive Brands Communicate Exclusivity

**Selective Aesthetics**
- Dark modes default because they feel exclusive (think private members' clubs)
- Color palettes avoid commodity associations (no "default blue")
- Typography choices signal intentionality (not system defaults)
- Imagery (when used) is editorial, not stock

**Implied Scarcity**
- Language suggests the user is part of a select group
- Features are revealed progressively, not all at once
- Complexity is hidden, not absent
- The app rewards investment of time and attention

**Quality Over Accessibility**
- Premium apps don't try to be for everyone
- UI patterns may deviate from conventions when purposeful
- The learning curve is accepted as part of the value
- Power is available to those who seek it

### Reference Applications

| App | What They Do Well | Fern Application |
|-----|-------------------|------------------|
| **Linear** | Information density without clutter; keyboard-first; dark mode mastery | Task presentation, keyboard navigation, dark theme execution |
| **Raycast** | Command-centric, instant response, glassy depth | Chat interface, quick actions, surface layering |
| **Vercel** | Extreme restraint, monochromatic confidence, typography hierarchy | Overall minimalism, type scale, whitespace |
| **Arc Browser** | Playful premium, personality through color, spatial innovation | Dopamine tagging, personality in utility |
| **Superhuman** | Speed as luxury, email reimagined, onboarding as theater | Core interaction patterns, perceived performance |

### Fern's Design Principles

1. **Signal Clarity** - The most important thing is always obvious
2. **Cognitive Calm** - The interface reduces anxiety, never adds to it
3. **Intelligent Restraint** - Power is present but not presented
4. **Earned Complexity** - Depth reveals itself to engaged users
5. **Purposeful Beauty** - Aesthetics serve function; nothing is decorative only

---

## 2. Color Palette

### Design Rationale

Fern's palette rejects the saturated blues and greens of typical productivity apps. Instead, we embrace:

- **Warm blacks** that feel organic, not sterile
- **Muted earth tones** that evoke growth and groundedness (the fern metaphor)
- **Selective saturation** reserved for moments of meaning
- **High contrast ratios** for accessibility without sacrificing sophistication

### Dark Mode (Primary)

Dark mode is Fern's native state. It communicates focus, exclusivity, and reduces visual fatigue for users who spend significant time in the app.

#### Backgrounds

| Token | Hex | RGB | Usage |
|-------|-----|-----|-------|
| `--bg-base` | `#09090B` | `9, 9, 11` | App background, deepest level |
| `--bg-elevated` | `#121215` | `18, 18, 21` | Sidebars, secondary panels |
| `--bg-surface` | `#1A1A1F` | `26, 26, 31` | Cards, primary containers |
| `--bg-overlay` | `#222228` | `34, 34, 40` | Modals, dropdowns, popovers |
| `--bg-subtle` | `#2A2A32` | `42, 42, 50` | Hover states, selected items |

#### Surfaces

| Token | Hex | RGB | Usage |
|-------|-----|-----|-------|
| `--surface-primary` | `#1E1E24` | `30, 30, 36` | Input fields, interactive surfaces |
| `--surface-secondary` | `#252530` | `37, 37, 48` | Secondary inputs, disabled-like surfaces |
| `--surface-interactive` | `#2D2D3A` | `45, 45, 58` | Hover state on surfaces |
| `--surface-glass` | `rgba(255, 255, 255, 0.03)` | - | Glassmorphism overlays |

#### Borders

| Token | Hex | RGB | Usage |
|-------|-----|-----|-------|
| `--border-subtle` | `#1F1F26` | `31, 31, 38` | Subtle dividers, container borders |
| `--border-default` | `#2A2A35` | `42, 42, 53` | Standard borders |
| `--border-strong` | `#3A3A48` | `58, 58, 72` | Emphasized borders, focus rings |
| `--border-interactive` | `#4A4A5C` | `74, 74, 92` | Hover borders |

#### Text

| Token | Hex | RGB | Usage |
|-------|-----|-----|-------|
| `--text-primary` | `#F4F4F5` | `244, 244, 245` | Primary content, headings |
| `--text-secondary` | `#A1A1AA` | `161, 161, 170` | Secondary content, descriptions |
| `--text-muted` | `#71717A` | `113, 113, 122` | Placeholders, disabled text |
| `--text-subtle` | `#52525B` | `82, 82, 91` | Timestamps, metadata |

#### Accent Colors

| Token | Hex | RGB | Usage |
|-------|-----|-----|-------|
| `--accent-primary` | `#8B7CF6` | `139, 124, 246` | Primary actions, links, focus states |
| `--accent-primary-hover` | `#A08EF8` | `160, 142, 248` | Hover state |
| `--accent-primary-muted` | `rgba(139, 124, 246, 0.15)` | - | Backgrounds, subtle highlights |
| `--accent-secondary` | `#D4A574` | `212, 165, 116` | Secondary accent, warmth |
| `--accent-secondary-hover` | `#E0B88A` | `224, 184, 138` | Hover state |
| `--accent-secondary-muted` | `rgba(212, 165, 116, 0.15)` | - | Backgrounds |

### Light Mode (Secondary)

Light mode is available for users who prefer it or need it in bright environments. It maintains the premium feel through warmth and restraint.

#### Backgrounds

| Token | Hex | RGB | Usage |
|-------|-----|-----|-------|
| `--bg-base` | `#FAFAF9` | `250, 250, 249` | App background |
| `--bg-elevated` | `#FFFFFF` | `255, 255, 255` | Sidebars, secondary panels |
| `--bg-surface` | `#FFFFFF` | `255, 255, 255` | Cards, containers |
| `--bg-overlay` | `#FFFFFF` | `255, 255, 255` | Modals, dropdowns |
| `--bg-subtle` | `#F5F5F4` | `245, 245, 244` | Hover states, selected items |

#### Surfaces

| Token | Hex | RGB | Usage |
|-------|-----|-----|-------|
| `--surface-primary` | `#FFFFFF` | `255, 255, 255` | Input fields |
| `--surface-secondary` | `#F7F7F6` | `247, 247, 246` | Secondary inputs |
| `--surface-interactive` | `#F0F0EE` | `240, 240, 238` | Hover state |
| `--surface-glass` | `rgba(255, 255, 255, 0.8)` | - | Glassmorphism |

#### Borders

| Token | Hex | RGB | Usage |
|-------|-----|-----|-------|
| `--border-subtle` | `#F0F0EE` | `240, 240, 238` | Subtle dividers |
| `--border-default` | `#E5E5E3` | `229, 229, 227` | Standard borders |
| `--border-strong` | `#D4D4D2` | `212, 212, 210` | Emphasized borders |
| `--border-interactive` | `#C4C4C2` | `196, 196, 194` | Hover borders |

#### Text

| Token | Hex | RGB | Usage |
|-------|-----|-----|-------|
| `--text-primary` | `#1A1A1F` | `26, 26, 31` | Primary content |
| `--text-secondary` | `#525259` | `82, 82, 89` | Secondary content |
| `--text-muted` | `#8A8A94` | `138, 138, 148` | Placeholders |
| `--text-subtle` | `#ACACB4` | `172, 172, 180` | Timestamps |

#### Accent Colors

| Token | Hex | RGB | Usage |
|-------|-----|-----|-------|
| `--accent-primary` | `#6D5DD3` | `109, 93, 211` | Primary actions (darker for contrast) |
| `--accent-primary-hover` | `#5C4DC2` | `92, 77, 194` | Hover state |
| `--accent-primary-muted` | `rgba(109, 93, 211, 0.10)` | - | Backgrounds |
| `--accent-secondary` | `#B8864A` | `184, 134, 74` | Secondary accent |
| `--accent-secondary-hover` | `#A67838` | `166, 120, 56` | Hover state |
| `--accent-secondary-muted` | `rgba(184, 134, 74, 0.10)` | - | Backgrounds |

### Semantic Colors

These colors communicate meaning and remain consistent across themes (with minor adjustments for contrast).

#### Signal vs Noise

| Token | Dark Mode | Light Mode | Usage |
|-------|-----------|------------|-------|
| `--signal-bg` | `#1A1520` | `#FBF7F4` | Signal task card background |
| `--signal-border` | `#3D2E4A` | `#E8D8CC` | Signal task border |
| `--signal-text` | `#E8D4F0` | `#4A3A52` | Signal emphasis text |
| `--signal-accent` | `#C4A6D4` | `#8B6A9E` | Signal indicator |
| `--noise-bg` | `#14141A` | `#F8F8F6` | Noise task card background |
| `--noise-border` | `#28283A` | `#E8E8E4` | Noise task border |
| `--noise-text` | `#8888A0` | `#7A7A88` | Noise de-emphasized text |
| `--noise-accent` | `#5A5A72` | `#9A9AA8` | Noise indicator |

#### Dopamine Tags

| Tag | Token | Dark Mode | Light Mode | Feeling |
|-----|-------|-----------|------------|---------|
| **Rewarding** | `--tag-rewarding-bg` | `#1A2018` | `#F0F8EE` | Motivating, positive |
| | `--tag-rewarding-text` | `#8BC67A` | `#3D6B32` | |
| | `--tag-rewarding-border` | `#2D3A28` | `#C8E4C0` | |
| **Grind** | `--tag-grind-bg` | `#1A1618` | `#F8F4F2` | Serious, important |
| | `--tag-grind-text` | `#C4A088` | `#6B4D3A` | |
| | `--tag-grind-border` | `#3A2E28` | `#E4D0C4` | |
| **Quick Win** | `--tag-quickwin-bg` | `#18181C` | `#F6F6F8` | Light, easy |
| | `--tag-quickwin-text` | `#90A0C4` | `#4A5A7A` | |
| | `--tag-quickwin-border` | `#282838` | `#D0D8E8` | |
| **Deep Work** | `--tag-deepwork-bg` | `#161420` | `#F4F2F8` | Focused, intensive |
| | `--tag-deepwork-text` | `#A890C8` | `#5A4878` | |
| | `--tag-deepwork-border` | `#302848` | `#D8CCE8` | |

#### Status Colors

| Status | Token | Dark Mode | Light Mode | Usage |
|--------|-------|-----------|------------|-------|
| **Success** | `--success-bg` | `#0F1F18` | `#F0FAF4` | Completed, positive outcomes |
| | `--success-text` | `#4ADE80` | `#166534` | |
| | `--success-border` | `#1A3D28` | `#BBF7D0` | |
| **Warning** | `--warning-bg` | `#1F1A0F` | `#FFFBEB` | Attention needed |
| | `--warning-text` | `#FBBF24` | `#92400E` | |
| | `--warning-border` | `#3D3018` | `#FDE68A` | |
| **Error** | `--error-bg` | `#1F0F14` | `#FEF2F2` | Problems, failures |
| | `--error-text` | `#F87171` | `#991B1B` | |
| | `--error-border` | `#3D1820` | `#FECACA` | |

### Gradient Specifications

Premium apps use gradients sparingly but effectively. These gradients add depth without distraction.

```css
/* Hero gradient - for login screens, empty states */
--gradient-hero: linear-gradient(
  135deg,
  var(--bg-base) 0%,
  #12101A 50%,
  #0A0A10 100%
);

/* Subtle card gradient - adds dimensionality */
--gradient-card: linear-gradient(
  180deg,
  rgba(255, 255, 255, 0.03) 0%,
  rgba(255, 255, 255, 0) 100%
);

/* Accent gradient - for CTAs, special moments */
--gradient-accent: linear-gradient(
  135deg,
  #8B7CF6 0%,
  #6366F1 50%,
  #8B5CF6 100%
);

/* Signal shimmer - subtle animation on signal tasks */
--gradient-signal: linear-gradient(
  90deg,
  transparent 0%,
  rgba(196, 166, 212, 0.05) 50%,
  transparent 100%
);
```

---

## 3. Typography

### Font Selection

**Primary Font: Inter**
- Available on Google Fonts
- Excellent legibility at all sizes
- Comprehensive weight range
- Variable font support for fine-tuning
- Widely respected in premium interfaces

**Monospace Font: JetBrains Mono**
- For code, timestamps, and data
- Excellent readability
- Distinctive but not distracting

```css
--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
--font-mono: 'JetBrains Mono', 'SF Mono', 'Fira Code', 'Fira Mono', monospace;
```

### Type Scale

Based on a 1.25 ratio (Major Third), optimized for screen readability.

| Token | Size | Line Height | Weight | Usage |
|-------|------|-------------|--------|-------|
| `--text-xs` | 11px | 1.5 | 400 | Timestamps, metadata |
| `--text-sm` | 13px | 1.5 | 400 | Captions, secondary text |
| `--text-base` | 15px | 1.6 | 400 | Body text, default |
| `--text-lg` | 17px | 1.5 | 500 | Emphasized body, labels |
| `--text-xl` | 20px | 1.4 | 500 | Card titles, section headers |
| `--text-2xl` | 24px | 1.3 | 600 | Page titles |
| `--text-3xl` | 30px | 1.2 | 600 | Hero text |
| `--text-4xl` | 38px | 1.1 | 700 | Display text |

### Font Weights

| Weight | Value | Usage |
|--------|-------|-------|
| Regular | 400 | Body text, descriptions |
| Medium | 500 | Labels, emphasized text, navigation |
| Semibold | 600 | Headings, titles |
| Bold | 700 | Hero text, strong emphasis (use sparingly) |

### Letter Spacing

| Token | Value | Usage |
|-------|-------|-------|
| `--tracking-tighter` | -0.02em | Large headings (3xl+) |
| `--tracking-tight` | -0.01em | Medium headings (xl-2xl) |
| `--tracking-normal` | 0 | Body text |
| `--tracking-wide` | 0.02em | All caps labels, buttons |
| `--tracking-wider` | 0.04em | Small all caps (badges, tags) |

### Line Heights

| Token | Value | Usage |
|-------|-------|-------|
| `--leading-none` | 1 | Single line display text |
| `--leading-tight` | 1.2 | Headings |
| `--leading-snug` | 1.4 | Subheadings, large text |
| `--leading-normal` | 1.5 | General text |
| `--leading-relaxed` | 1.6 | Body copy, long-form |
| `--leading-loose` | 1.75 | Maximum readability |

### Typography Rules

1. **Never use font weights below 400** - Light weights reduce legibility on screens
2. **Headings should use tighter tracking** - Tighten as size increases
3. **Body text should be 15-17px** - Smaller is premium only when contrast is high
4. **Line length should be 60-75 characters** - Optimal reading width
5. **Use sentence case for most text** - Title case only for proper nouns
6. **All caps sparingly** - Only for badges, tags, and labels; always with wide tracking

---

## 4. Spacing & Layout

### Spacing Scale

Based on a 4px base unit, doubling for major increments. This creates rhythm and consistency.

| Token | Value | Usage |
|-------|-------|-------|
| `--space-0` | 0px | No spacing |
| `--space-0.5` | 2px | Micro adjustments |
| `--space-1` | 4px | Tight internal spacing |
| `--space-1.5` | 6px | Between related inline items |
| `--space-2` | 8px | Icon-to-text gaps |
| `--space-3` | 12px | Small component padding |
| `--space-4` | 16px | Standard component padding |
| `--space-5` | 20px | Medium component padding |
| `--space-6` | 24px | Section spacing |
| `--space-8` | 32px | Large section spacing |
| `--space-10` | 40px | Major section dividers |
| `--space-12` | 48px | Page section spacing |
| `--space-16` | 64px | Hero spacing |
| `--space-20` | 80px | Maximum section spacing |
| `--space-24` | 96px | Page margins on large screens |

### Container Widths

| Token | Value | Usage |
|-------|-------|-------|
| `--container-xs` | 320px | Narrow modals, dropdowns |
| `--container-sm` | 480px | Small modals, forms |
| `--container-md` | 640px | Standard modals, chat width |
| `--container-lg` | 800px | Wide content areas |
| `--container-xl` | 1024px | Main content area |
| `--container-2xl` | 1280px | Maximum content width |
| `--container-full` | 100% | Full width contexts |

### Layout Patterns

**Sidebar Width**
```css
--sidebar-collapsed: 64px;
--sidebar-expanded: 260px;
--sidebar-wide: 320px;
```

**Card Padding**
```css
--card-padding-sm: var(--space-3);  /* 12px - compact cards */
--card-padding-md: var(--space-4);  /* 16px - standard cards */
--card-padding-lg: var(--space-6);  /* 24px - feature cards */
```

### Whitespace Philosophy

Premium design uses space as a feature, not a luxury. Follow these principles:

1. **Generous page margins** - Minimum 24px on mobile, 48-96px on desktop
2. **Breathing room around text** - Never crowd headlines
3. **Consistent vertical rhythm** - Use multiples of base spacing
4. **Asymmetric when purposeful** - Not everything needs centering
5. **Density by choice** - Compact modes should feel intentional, not cramped

**Density Modes**

```css
/* Comfortable - default */
--density-comfortable: 1;

/* Compact - power users, more items visible */
--density-compact: 0.75;

/* Spacious - focus mode, less distraction */
--density-spacious: 1.25;
```

---

## 5. Visual Elements

### Border Radius

Premium apps in 2024-2026 favor softer corners but avoid the "bubbly" feel of overly rounded elements.

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-none` | 0px | Sharp edges (rare) |
| `--radius-sm` | 4px | Small elements, badges |
| `--radius-md` | 8px | Buttons, inputs, small cards |
| `--radius-lg` | 12px | Cards, modals |
| `--radius-xl` | 16px | Large cards, panels |
| `--radius-2xl` | 24px | Hero cards, feature sections |
| `--radius-full` | 9999px | Pills, avatars, toggles |

**Philosophy:**
- Larger elements get larger radii proportionally
- Nested elements should have smaller radii than their parents
- Inner corners = Outer corners - Border width (for proper nesting)

### Shadow System

Shadows in premium apps are subtle and layered. Avoid harsh drop shadows.

```css
/* Elevation 1 - Subtle lift */
--shadow-xs:
  0 1px 2px rgba(0, 0, 0, 0.05);

/* Elevation 2 - Cards, buttons */
--shadow-sm:
  0 1px 3px rgba(0, 0, 0, 0.08),
  0 1px 2px rgba(0, 0, 0, 0.06);

/* Elevation 3 - Dropdowns, popovers */
--shadow-md:
  0 4px 6px -1px rgba(0, 0, 0, 0.08),
  0 2px 4px -1px rgba(0, 0, 0, 0.04);

/* Elevation 4 - Modals, dialogs */
--shadow-lg:
  0 10px 15px -3px rgba(0, 0, 0, 0.08),
  0 4px 6px -2px rgba(0, 0, 0, 0.04);

/* Elevation 5 - Command palette, overlays */
--shadow-xl:
  0 20px 25px -5px rgba(0, 0, 0, 0.08),
  0 10px 10px -5px rgba(0, 0, 0, 0.04);

/* Elevation 6 - Maximum depth */
--shadow-2xl:
  0 25px 50px -12px rgba(0, 0, 0, 0.20);

/* Inner shadow for inputs */
--shadow-inner:
  inset 0 1px 2px rgba(0, 0, 0, 0.06);

/* Colored glow for focus states */
--shadow-glow:
  0 0 0 3px rgba(139, 124, 246, 0.15);

/* Signal task highlight */
--shadow-signal:
  0 0 20px rgba(196, 166, 212, 0.1),
  0 0 40px rgba(196, 166, 212, 0.05);
```

### Glassmorphism

Use glassmorphism sparingly for floating elements. It works best in dark mode.

```css
/* Light glass - overlays, command palette */
--glass-light: {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.05);
}

/* Dark glass - alternative style */
--glass-dark: {
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.03);
}
```

### Gradients

```css
/* Mesh gradient for backgrounds */
--gradient-mesh:
  radial-gradient(at 0% 0%, rgba(139, 124, 246, 0.08) 0px, transparent 50%),
  radial-gradient(at 100% 0%, rgba(212, 165, 116, 0.05) 0px, transparent 50%),
  radial-gradient(at 100% 100%, rgba(139, 124, 246, 0.05) 0px, transparent 50%);

/* Button gradient */
--gradient-button:
  linear-gradient(180deg,
    rgba(255, 255, 255, 0.08) 0%,
    rgba(255, 255, 255, 0) 100%
  );

/* Border gradient (for special elements) */
--gradient-border:
  linear-gradient(135deg,
    rgba(139, 124, 246, 0.5) 0%,
    rgba(99, 102, 241, 0.2) 50%,
    rgba(139, 92, 246, 0.5) 100%
  );
```

### Micro-Animation Philosophy

1. **Speed is respect** - Animations should never make users wait
2. **Purpose over flair** - Every animation should provide feedback or context
3. **Subtle is premium** - Large, bouncy animations feel juvenile
4. **Consistency is trust** - Same interactions should animate the same way

---

## 6. Component Styling

### Buttons

#### Primary Button
```
- Background: var(--accent-primary)
- Text: white (#FFFFFF)
- Border: none
- Border Radius: var(--radius-md) (8px)
- Padding: 10px 20px
- Font: 15px, weight 500
- Letter Spacing: 0.01em
- Shadow: var(--shadow-sm)
- Transition: all 150ms ease-out

Hover:
- Background: var(--accent-primary-hover)
- Shadow: var(--shadow-md)
- Transform: translateY(-1px)

Active:
- Transform: translateY(0)
- Shadow: var(--shadow-xs)

Disabled:
- Opacity: 0.5
- Cursor: not-allowed
```

#### Secondary Button
```
- Background: transparent
- Text: var(--text-primary)
- Border: 1px solid var(--border-default)
- Border Radius: var(--radius-md)
- Padding: 10px 20px
- Font: 15px, weight 500

Hover:
- Background: var(--surface-interactive)
- Border: 1px solid var(--border-interactive)
```

#### Ghost Button
```
- Background: transparent
- Text: var(--text-secondary)
- Border: none
- Padding: 10px 16px

Hover:
- Background: var(--surface-subtle)
- Text: var(--text-primary)
```

### Cards

#### Signal Task Card
```
- Background: var(--signal-bg)
- Border: 1px solid var(--signal-border)
- Border-left: 3px solid var(--signal-accent)
- Border Radius: var(--radius-lg)
- Padding: var(--card-padding-md)
- Shadow: var(--shadow-signal)

Hover:
- Border: 1px solid var(--signal-accent)
- Transform: translateX(2px)
```

#### Noise Task Card
```
- Background: var(--noise-bg)
- Border: 1px solid var(--noise-border)
- Border Radius: var(--radius-lg)
- Padding: var(--card-padding-md)
- Opacity: 0.8

Hover:
- Opacity: 1
- Border: 1px solid var(--border-interactive)
```

### Inputs

#### Text Input
```
- Background: var(--surface-primary)
- Border: 1px solid var(--border-default)
- Border Radius: var(--radius-md)
- Padding: 10px 14px
- Font: 15px
- Color: var(--text-primary)
- Placeholder: var(--text-muted)
- Shadow: var(--shadow-inner)

Focus:
- Border: 1px solid var(--accent-primary)
- Shadow: var(--shadow-glow)
- Outline: none
```

### Badges

#### Signal Badge
```
- Background: var(--signal-bg)
- Border: 1px solid var(--signal-border)
- Color: var(--signal-text)
- Border Radius: var(--radius-full)
- Padding: 4px 10px
- Font: 11px, weight 500
- Letter Spacing: 0.04em
- Text Transform: uppercase
```

#### Noise Badge
```
- Background: var(--noise-bg)
- Border: 1px solid var(--noise-border)
- Color: var(--noise-text)
- Border Radius: var(--radius-full)
- Padding: 4px 10px
- Font: 11px, weight 500
- Text Transform: uppercase
```

#### Dopamine Tag Badges

Each tag follows the same structure but uses its respective color tokens:

```
- Border Radius: var(--radius-sm)
- Padding: 4px 8px
- Font: 12px, weight 500
- Background: var(--tag-{type}-bg)
- Border: 1px solid var(--tag-{type}-border)
- Color: var(--tag-{type}-text)
```

### Navigation

#### Sidebar Navigation Item
```
- Background: transparent
- Color: var(--text-secondary)
- Border Radius: var(--radius-md)
- Padding: 10px 12px
- Font: 14px, weight 500

Hover:
- Background: var(--surface-subtle)
- Color: var(--text-primary)

Active:
- Background: var(--accent-primary-muted)
- Color: var(--accent-primary)
- Font Weight: 500
```

### Modals/Dialogs

```
- Background: var(--bg-overlay)
- Border: 1px solid var(--border-subtle)
- Border Radius: var(--radius-xl)
- Shadow: var(--shadow-xl)
- Max Width: var(--container-sm)
- Padding: var(--space-6)

Backdrop:
- Background: rgba(0, 0, 0, 0.6)
- Backdrop Filter: blur(4px)
```

---

## 7. Iconography

### Style Guidelines

1. **Outline icons preferred** - Filled icons only for active/selected states
2. **Consistent stroke width** - 1.5px or 2px throughout
3. **Rounded joins and caps** - Matches our soft border radius philosophy
4. **Optical sizing** - Smaller icons slightly bolder for visibility

### Recommended Library

**Lucide Icons** (Primary)
- Open source, MIT licensed
- Consistent 24x24 grid
- 1.5px stroke weight
- Extensive coverage
- React integration available

**Phosphor Icons** (Secondary)
- Excellent alternative
- Multiple weights available (thin, light, regular, bold, fill)
- Useful when Lucide lacks a specific icon

### Icon Sizes

| Token | Size | Usage |
|-------|------|-------|
| `--icon-xs` | 14px | Inline with small text |
| `--icon-sm` | 16px | Buttons, inputs, navigation |
| `--icon-md` | 20px | Default size, cards |
| `--icon-lg` | 24px | Feature icons, headers |
| `--icon-xl` | 32px | Empty states, heroes |
| `--icon-2xl` | 48px | Large empty states |

### Icon Colors

- Default: `var(--text-secondary)`
- Hover: `var(--text-primary)`
- Active: `var(--accent-primary)`
- Muted: `var(--text-muted)`
- Disabled: `var(--text-subtle)`

---

## 8. Motion & Animation

### Transition Speeds

| Token | Duration | Usage |
|-------|----------|-------|
| `--duration-instant` | 0ms | No transition |
| `--duration-fast` | 100ms | Color changes, opacity |
| `--duration-normal` | 150ms | Most interactions |
| `--duration-slow` | 250ms | Expanding, collapsing |
| `--duration-slower` | 350ms | Page transitions |
| `--duration-slowest` | 500ms | Complex animations |

### Easing Functions

```css
/* Standard ease - most interactions */
--ease-default: cubic-bezier(0.4, 0, 0.2, 1);

/* Ease out - elements entering */
--ease-out: cubic-bezier(0, 0, 0.2, 1);

/* Ease in - elements leaving */
--ease-in: cubic-bezier(0.4, 0, 1, 1);

/* Bounce - playful feedback (use sparingly) */
--ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);

/* Smooth - large movements */
--ease-smooth: cubic-bezier(0.22, 1, 0.36, 1);
```

### Micro-Interactions

#### Button Press
```css
.button:active {
  transform: translateY(1px);
  transition: transform var(--duration-fast) var(--ease-out);
}
```

#### Card Hover
```css
.card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
  transition: all var(--duration-normal) var(--ease-out);
}
```

#### Task Completion
```css
@keyframes task-complete {
  0% { transform: scale(1); }
  50% { transform: scale(0.95); }
  100% { transform: scale(1); opacity: 0.5; }
}
```

#### Signal Shimmer
```css
@keyframes signal-shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

.signal-task {
  background: linear-gradient(
    90deg,
    var(--signal-bg) 0%,
    rgba(196, 166, 212, 0.08) 50%,
    var(--signal-bg) 100%
  );
  background-size: 200% 100%;
  animation: signal-shimmer 3s ease-in-out infinite;
}
```

### Loading States

#### Skeleton Loading
```css
@keyframes skeleton-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.skeleton {
  background: var(--surface-secondary);
  border-radius: var(--radius-sm);
  animation: skeleton-pulse 2s ease-in-out infinite;
}
```

#### Spinner
```css
@keyframes spin {
  to { transform: rotate(360deg); }
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid var(--border-default);
  border-top-color: var(--accent-primary);
  border-radius: 50%;
  animation: spin 600ms linear infinite;
}
```

### Page Transitions

```css
/* Fade in */
@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* Slide up */
@keyframes slide-up {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Scale in (for modals) */
@keyframes scale-in {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
```

---

## 9. Sample UI Descriptions

### Login/Signup Page

**Overall Feeling:** A quiet, confident entrance. The page should feel like stepping into a private space, not a crowded marketplace.

**Layout:**
- Full viewport height, no scrolling necessary
- Two-column layout on desktop: Left 55% ambient visual, Right 45% form area
- Single column on mobile: Visual becomes header background, form below

**Left Column (Desktop) / Header (Mobile):**
- Deep, warm black background (`--bg-base`)
- Subtle mesh gradient in the corner adding depth
- Centered, minimal Fern wordmark or logo (no tagline)
- Perhaps a single, ultra-subtle animated element: a soft glow that pulses slowly, or a delicate particle effect that suggests growth
- The visual should evoke focus and calm, not productivity urgency

**Right Column / Form Area:**
- Background: `--bg-elevated`
- Generous padding (64px+ on desktop)
- Content vertically centered

**Form Content:**
- Small, understated heading: "Welcome back" (login) or "Begin here" (signup)
- Single email input field, elegantly styled
  - Large hit area (52px height)
  - Subtle border, prominent focus state with glow
  - Placeholder text in `--text-muted`
- "Continue with Email" primary button, full width
- Thin divider with "or" text
- Social login options as secondary buttons (Google, Apple) with subtle icons
- Small, muted text for toggle: "Don't have an account? Request access"
- The word "Request" implies exclusivity

**Key Details:**
- No splash of color until focus/interaction
- No images of people or screenshots
- No bullet points of features
- Legal links extremely subtle at bottom

**Animation:**
- Form content fades in with slight upward motion on load
- Focus states transition smoothly
- Button hover lifts slightly with shadow increase

---

### Today View (Main Dashboard)

**Overall Feeling:** Command center meets zen garden. Information-rich but never overwhelming. The signal rises, the noise recedes.

**Layout:**
- Three-zone layout: Left sidebar (260px), Main content (flexible), Right panel (320px, optional)
- Main content has max-width (800px) and generous margins

**Left Sidebar:**
- Background: `--bg-elevated`
- Border-right: 1px `--border-subtle`
- Content:
  - Fern logo at top (compact, 32px)
  - Navigation section with icons + labels:
    - Today (active state, accent highlight)
    - Upcoming
    - Categories
    - Archive
    - Settings
  - Collapsible to icons-only (64px) on smaller screens
  - Bottom: User avatar + name, minimal profile dropdown

**Main Content Area:**

*Header Section:*
- Clean greeting: "Thursday, January 9" (date as title, no "Good morning")
- Possibly a subtle summary line: "3 signal tasks today"
- No widgets, counters, or gamification elements

*Signal Tasks Section:*
- Section labeled simply: "Signal" with small badge showing count
- Cards for signal tasks displayed prominently:
  - Background: `--signal-bg` with subtle left-border accent
  - Task title in `--text-primary`, 15-17px
  - Due time in `--text-muted`
  - Dopamine tag badge (e.g., "Deep Work") inline
  - Subtle shimmer animation on highest priority task
  - Generous spacing between cards (16-20px)
- Maximum 5-7 signal tasks visible; if more, scroll within section

*Noise Section:*
- Labeled "Deferred" or "Later" with count
- Cards are visually recessed:
  - Background: `--noise-bg`
  - Text in `--noise-text`
  - Slightly smaller (13-14px)
  - Tighter spacing (12px)
  - Collapsed by default, expandable
- Visual hierarchy makes it clear these are secondary

*Empty States:*
- If no tasks: Elegant illustration or icon
- Copy: "Nothing pressing today" (not "No tasks!")
- Subtle CTA: "Add something" as ghost button

**Right Panel (Optional - Open by clicking a task):**
- Background: `--bg-surface`
- Border-left: 1px `--border-subtle`
- Task detail view:
  - Title editable
  - Notes/description area
  - Dopamine tag selector (horizontal pills)
  - Due date picker
  - Signal/Noise toggle
  - Category selector
  - Delete option (muted, at bottom)

**Floating Elements:**
- "New task" button: Bottom-right, primary style, circular or pill-shaped
- Keyboard shortcut hint on hover

**Key Details:**
- No visible statistics or streaks
- No bright colors except signal accent and dopamine tags
- Keyboard navigation throughout (j/k for up/down, enter to expand)
- Smooth transitions when expanding tasks or panels

---

### Chat Interface

**Overall Feeling:** Conversation with a thoughtful advisor, not a chatbot. Minimal chrome, focus entirely on the dialogue.

**Layout:**
- Full height interface
- Optional minimal left sidebar (or collapsed to nav rail)
- Chat area centered with max-width (640px)
- Input area pinned to bottom

**Chat Area:**

*Header:*
- Minimal top bar
- Title: "Fern" or custom assistant name
- Subtle indicator if processing
- Settings cog (ghost icon button)

*Message Thread:*
- Clean separation between user and assistant messages
- User messages:
  - Aligned right
  - Background: `--accent-primary-muted`
  - Border-radius: 12px (bottom-right: 4px for "tail" effect)
  - Text: `--text-primary`
  - Padding: 12px 16px
  - Max-width: 80%
- Assistant messages:
  - Aligned left
  - Background: `--surface-primary`
  - Border: 1px `--border-subtle`
  - Border-radius: 12px (bottom-left: 4px)
  - Text: `--text-primary`
  - Padding: 12px 16px
  - Max-width: 85%
- Timestamp appears on hover, not always visible
- Smooth scroll to new messages
- Typing indicator: Three dots with subtle animation

*AI-Generated Actions:*
- When Fern suggests creating a task:
  - Inline card preview within message
  - Accept/Edit/Dismiss buttons
  - Task card styled consistently with Today View
- When Fern asks a question:
  - Response suggestions as pill buttons below message

**Input Area:**
- Pinned to bottom with padding
- Background: `--bg-surface`
- Subtle top border or shadow to separate from messages
- Large textarea (auto-growing)
  - Placeholder: "Ask anything..."
  - Focus: full-width glow
  - Min height: 48px, max height: 200px
- Send button: Primary style, icon only (arrow up)
- Optional attachment button (if file upload supported)

**Contextual Features:**
- If viewing a specific task, context shown as subtle chip: "Discussing: Finish Q1 report"
- Slash commands supported: typing "/" shows command palette overlay

**Key Details:**
- No avatar for the AI (avatar adds personality but can feel gimmicky)
- User avatar optional (small, 24px if shown)
- Messages appear with slide-up animation
- Markdown rendering in assistant messages (code blocks, lists, bold)
- Copy button on hover for assistant messages

---

## 10. CSS Variables

### Complete Dark Theme

```css
:root,
[data-theme="dark"] {
  /* Color Mode */
  --color-scheme: dark;

  /* Backgrounds */
  --bg-base: #09090B;
  --bg-elevated: #121215;
  --bg-surface: #1A1A1F;
  --bg-overlay: #222228;
  --bg-subtle: #2A2A32;

  /* Surfaces */
  --surface-primary: #1E1E24;
  --surface-secondary: #252530;
  --surface-interactive: #2D2D3A;
  --surface-glass: rgba(255, 255, 255, 0.03);

  /* Borders */
  --border-subtle: #1F1F26;
  --border-default: #2A2A35;
  --border-strong: #3A3A48;
  --border-interactive: #4A4A5C;

  /* Text */
  --text-primary: #F4F4F5;
  --text-secondary: #A1A1AA;
  --text-muted: #71717A;
  --text-subtle: #52525B;

  /* Accent - Primary (Purple) */
  --accent-primary: #8B7CF6;
  --accent-primary-hover: #A08EF8;
  --accent-primary-muted: rgba(139, 124, 246, 0.15);
  --accent-primary-text: #FFFFFF;

  /* Accent - Secondary (Warm Gold) */
  --accent-secondary: #D4A574;
  --accent-secondary-hover: #E0B88A;
  --accent-secondary-muted: rgba(212, 165, 116, 0.15);

  /* Signal */
  --signal-bg: #1A1520;
  --signal-border: #3D2E4A;
  --signal-text: #E8D4F0;
  --signal-accent: #C4A6D4;

  /* Noise */
  --noise-bg: #14141A;
  --noise-border: #28283A;
  --noise-text: #8888A0;
  --noise-accent: #5A5A72;

  /* Dopamine Tags */
  --tag-rewarding-bg: #1A2018;
  --tag-rewarding-text: #8BC67A;
  --tag-rewarding-border: #2D3A28;

  --tag-grind-bg: #1A1618;
  --tag-grind-text: #C4A088;
  --tag-grind-border: #3A2E28;

  --tag-quickwin-bg: #18181C;
  --tag-quickwin-text: #90A0C4;
  --tag-quickwin-border: #282838;

  --tag-deepwork-bg: #161420;
  --tag-deepwork-text: #A890C8;
  --tag-deepwork-border: #302848;

  /* Status */
  --success-bg: #0F1F18;
  --success-text: #4ADE80;
  --success-border: #1A3D28;

  --warning-bg: #1F1A0F;
  --warning-text: #FBBF24;
  --warning-border: #3D3018;

  --error-bg: #1F0F14;
  --error-text: #F87171;
  --error-border: #3D1820;

  /* Typography */
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', 'SF Mono', 'Fira Code', monospace;

  --text-xs: 11px;
  --text-sm: 13px;
  --text-base: 15px;
  --text-lg: 17px;
  --text-xl: 20px;
  --text-2xl: 24px;
  --text-3xl: 30px;
  --text-4xl: 38px;

  --leading-tight: 1.2;
  --leading-snug: 1.4;
  --leading-normal: 1.5;
  --leading-relaxed: 1.6;

  --tracking-tighter: -0.02em;
  --tracking-tight: -0.01em;
  --tracking-normal: 0;
  --tracking-wide: 0.02em;
  --tracking-wider: 0.04em;

  /* Spacing */
  --space-0: 0px;
  --space-0-5: 2px;
  --space-1: 4px;
  --space-1-5: 6px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;
  --space-20: 80px;
  --space-24: 96px;

  /* Layout */
  --container-xs: 320px;
  --container-sm: 480px;
  --container-md: 640px;
  --container-lg: 800px;
  --container-xl: 1024px;
  --container-2xl: 1280px;

  --sidebar-collapsed: 64px;
  --sidebar-expanded: 260px;

  /* Border Radius */
  --radius-none: 0px;
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-2xl: 24px;
  --radius-full: 9999px;

  /* Shadows */
  --shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.06);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.08), 0 2px 4px -1px rgba(0, 0, 0, 0.04);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.04);
  --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.08), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  --shadow-2xl: 0 25px 50px -12px rgba(0, 0, 0, 0.20);
  --shadow-inner: inset 0 1px 2px rgba(0, 0, 0, 0.06);
  --shadow-glow: 0 0 0 3px rgba(139, 124, 246, 0.15);
  --shadow-signal: 0 0 20px rgba(196, 166, 212, 0.1), 0 0 40px rgba(196, 166, 212, 0.05);

  /* Animation */
  --duration-instant: 0ms;
  --duration-fast: 100ms;
  --duration-normal: 150ms;
  --duration-slow: 250ms;
  --duration-slower: 350ms;
  --duration-slowest: 500ms;

  --ease-default: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-out: cubic-bezier(0, 0, 0.2, 1);
  --ease-in: cubic-bezier(0.4, 0, 1, 1);
  --ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);
  --ease-smooth: cubic-bezier(0.22, 1, 0.36, 1);

  /* Gradients */
  --gradient-hero: linear-gradient(135deg, #09090B 0%, #12101A 50%, #0A0A10 100%);
  --gradient-card: linear-gradient(180deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0) 100%);
  --gradient-accent: linear-gradient(135deg, #8B7CF6 0%, #6366F1 50%, #8B5CF6 100%);
  --gradient-mesh: radial-gradient(at 0% 0%, rgba(139, 124, 246, 0.08) 0px, transparent 50%),
                   radial-gradient(at 100% 0%, rgba(212, 165, 116, 0.05) 0px, transparent 50%),
                   radial-gradient(at 100% 100%, rgba(139, 124, 246, 0.05) 0px, transparent 50%);
}
```

### Complete Light Theme

```css
[data-theme="light"] {
  /* Color Mode */
  --color-scheme: light;

  /* Backgrounds */
  --bg-base: #FAFAF9;
  --bg-elevated: #FFFFFF;
  --bg-surface: #FFFFFF;
  --bg-overlay: #FFFFFF;
  --bg-subtle: #F5F5F4;

  /* Surfaces */
  --surface-primary: #FFFFFF;
  --surface-secondary: #F7F7F6;
  --surface-interactive: #F0F0EE;
  --surface-glass: rgba(255, 255, 255, 0.8);

  /* Borders */
  --border-subtle: #F0F0EE;
  --border-default: #E5E5E3;
  --border-strong: #D4D4D2;
  --border-interactive: #C4C4C2;

  /* Text */
  --text-primary: #1A1A1F;
  --text-secondary: #525259;
  --text-muted: #8A8A94;
  --text-subtle: #ACACB4;

  /* Accent - Primary (Purple - darker for contrast) */
  --accent-primary: #6D5DD3;
  --accent-primary-hover: #5C4DC2;
  --accent-primary-muted: rgba(109, 93, 211, 0.10);
  --accent-primary-text: #FFFFFF;

  /* Accent - Secondary (Warm Gold - darker for contrast) */
  --accent-secondary: #B8864A;
  --accent-secondary-hover: #A67838;
  --accent-secondary-muted: rgba(184, 134, 74, 0.10);

  /* Signal */
  --signal-bg: #FBF7F4;
  --signal-border: #E8D8CC;
  --signal-text: #4A3A52;
  --signal-accent: #8B6A9E;

  /* Noise */
  --noise-bg: #F8F8F6;
  --noise-border: #E8E8E4;
  --noise-text: #7A7A88;
  --noise-accent: #9A9AA8;

  /* Dopamine Tags */
  --tag-rewarding-bg: #F0F8EE;
  --tag-rewarding-text: #3D6B32;
  --tag-rewarding-border: #C8E4C0;

  --tag-grind-bg: #F8F4F2;
  --tag-grind-text: #6B4D3A;
  --tag-grind-border: #E4D0C4;

  --tag-quickwin-bg: #F6F6F8;
  --tag-quickwin-text: #4A5A7A;
  --tag-quickwin-border: #D0D8E8;

  --tag-deepwork-bg: #F4F2F8;
  --tag-deepwork-text: #5A4878;
  --tag-deepwork-border: #D8CCE8;

  /* Status */
  --success-bg: #F0FAF4;
  --success-text: #166534;
  --success-border: #BBF7D0;

  --warning-bg: #FFFBEB;
  --warning-text: #92400E;
  --warning-border: #FDE68A;

  --error-bg: #FEF2F2;
  --error-text: #991B1B;
  --error-border: #FECACA;

  /* Shadows - lighter for light mode */
  --shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.03);
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.03);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.02);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.02);
  --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.02);
  --shadow-2xl: 0 25px 50px -12px rgba(0, 0, 0, 0.12);
  --shadow-inner: inset 0 1px 2px rgba(0, 0, 0, 0.04);
  --shadow-glow: 0 0 0 3px rgba(109, 93, 211, 0.12);
  --shadow-signal: 0 0 20px rgba(139, 106, 158, 0.08), 0 0 40px rgba(139, 106, 158, 0.04);

  /* Gradients - adjusted for light mode */
  --gradient-hero: linear-gradient(135deg, #FAFAF9 0%, #F5F5F4 50%, #F0F0EE 100%);
  --gradient-card: linear-gradient(180deg, rgba(255, 255, 255, 1) 0%, rgba(250, 250, 249, 1) 100%);
  --gradient-mesh: radial-gradient(at 0% 0%, rgba(109, 93, 211, 0.05) 0px, transparent 50%),
                   radial-gradient(at 100% 0%, rgba(184, 134, 74, 0.03) 0px, transparent 50%),
                   radial-gradient(at 100% 100%, rgba(109, 93, 211, 0.03) 0px, transparent 50%);
}
```

### Tailwind CSS Configuration

```javascript
// tailwind.config.js
module.exports = {
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        // Use CSS variables for theme switching
        bg: {
          base: 'var(--bg-base)',
          elevated: 'var(--bg-elevated)',
          surface: 'var(--bg-surface)',
          overlay: 'var(--bg-overlay)',
          subtle: 'var(--bg-subtle)',
        },
        surface: {
          primary: 'var(--surface-primary)',
          secondary: 'var(--surface-secondary)',
          interactive: 'var(--surface-interactive)',
        },
        border: {
          subtle: 'var(--border-subtle)',
          DEFAULT: 'var(--border-default)',
          strong: 'var(--border-strong)',
          interactive: 'var(--border-interactive)',
        },
        text: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
          subtle: 'var(--text-subtle)',
        },
        accent: {
          primary: 'var(--accent-primary)',
          'primary-hover': 'var(--accent-primary-hover)',
          'primary-muted': 'var(--accent-primary-muted)',
          secondary: 'var(--accent-secondary)',
          'secondary-hover': 'var(--accent-secondary-hover)',
          'secondary-muted': 'var(--accent-secondary-muted)',
        },
        signal: {
          bg: 'var(--signal-bg)',
          border: 'var(--signal-border)',
          text: 'var(--signal-text)',
          accent: 'var(--signal-accent)',
        },
        noise: {
          bg: 'var(--noise-bg)',
          border: 'var(--noise-border)',
          text: 'var(--noise-text)',
          accent: 'var(--noise-accent)',
        },
        tag: {
          'rewarding-bg': 'var(--tag-rewarding-bg)',
          'rewarding-text': 'var(--tag-rewarding-text)',
          'rewarding-border': 'var(--tag-rewarding-border)',
          'grind-bg': 'var(--tag-grind-bg)',
          'grind-text': 'var(--tag-grind-text)',
          'grind-border': 'var(--tag-grind-border)',
          'quickwin-bg': 'var(--tag-quickwin-bg)',
          'quickwin-text': 'var(--tag-quickwin-text)',
          'quickwin-border': 'var(--tag-quickwin-border)',
          'deepwork-bg': 'var(--tag-deepwork-bg)',
          'deepwork-text': 'var(--tag-deepwork-text)',
          'deepwork-border': 'var(--tag-deepwork-border)',
        },
        success: {
          bg: 'var(--success-bg)',
          text: 'var(--success-text)',
          border: 'var(--success-border)',
        },
        warning: {
          bg: 'var(--warning-bg)',
          text: 'var(--warning-text)',
          border: 'var(--warning-border)',
        },
        error: {
          bg: 'var(--error-bg)',
          text: 'var(--error-text)',
          border: 'var(--error-border)',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'SF Mono', 'Fira Code', 'monospace'],
      },
      fontSize: {
        xs: ['11px', { lineHeight: '1.5' }],
        sm: ['13px', { lineHeight: '1.5' }],
        base: ['15px', { lineHeight: '1.6' }],
        lg: ['17px', { lineHeight: '1.5' }],
        xl: ['20px', { lineHeight: '1.4' }],
        '2xl': ['24px', { lineHeight: '1.3' }],
        '3xl': ['30px', { lineHeight: '1.2' }],
        '4xl': ['38px', { lineHeight: '1.1' }],
      },
      letterSpacing: {
        tighter: '-0.02em',
        tight: '-0.01em',
        normal: '0',
        wide: '0.02em',
        wider: '0.04em',
      },
      spacing: {
        '0.5': '2px',
        '1': '4px',
        '1.5': '6px',
        '2': '8px',
        '3': '12px',
        '4': '16px',
        '5': '20px',
        '6': '24px',
        '8': '32px',
        '10': '40px',
        '12': '48px',
        '16': '64px',
        '20': '80px',
        '24': '96px',
      },
      maxWidth: {
        'xs': '320px',
        'sm': '480px',
        'md': '640px',
        'lg': '800px',
        'xl': '1024px',
        '2xl': '1280px',
      },
      borderRadius: {
        none: '0px',
        sm: '4px',
        DEFAULT: '8px',
        lg: '12px',
        xl: '16px',
        '2xl': '24px',
        full: '9999px',
      },
      boxShadow: {
        xs: 'var(--shadow-xs)',
        sm: 'var(--shadow-sm)',
        DEFAULT: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)',
        xl: 'var(--shadow-xl)',
        '2xl': 'var(--shadow-2xl)',
        inner: 'var(--shadow-inner)',
        glow: 'var(--shadow-glow)',
        signal: 'var(--shadow-signal)',
      },
      transitionDuration: {
        instant: '0ms',
        fast: '100ms',
        DEFAULT: '150ms',
        slow: '250ms',
        slower: '350ms',
        slowest: '500ms',
      },
      transitionTimingFunction: {
        DEFAULT: 'cubic-bezier(0.4, 0, 0.2, 1)',
        out: 'cubic-bezier(0, 0, 0.2, 1)',
        in: 'cubic-bezier(0.4, 0, 1, 1)',
        bounce: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        smooth: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      animation: {
        'skeleton-pulse': 'skeleton-pulse 2s ease-in-out infinite',
        'spin': 'spin 600ms linear infinite',
        'fade-in': 'fade-in 150ms ease-out',
        'slide-up': 'slide-up 200ms ease-out',
        'scale-in': 'scale-in 200ms ease-out',
        'signal-shimmer': 'signal-shimmer 3s ease-in-out infinite',
      },
      keyframes: {
        'skeleton-pulse': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.95)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'signal-shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
}
```

---

## Appendix: Implementation Notes

### Theme Switching

Implement theme switching by adding `data-theme="dark"` or `data-theme="light"` to the root `<html>` element. CSS variables will automatically update.

```javascript
// Theme toggle logic
function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('fern-theme', theme);
}

function getPreferredTheme() {
  const stored = localStorage.getItem('fern-theme');
  if (stored) return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// Initialize theme
setTheme(getPreferredTheme());
```

### Font Loading

Load Inter and JetBrains Mono from Google Fonts:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
```

Or use `@font-face` for self-hosting with font files.

### Accessibility Considerations

1. All color combinations meet WCAG AA contrast requirements (4.5:1 for normal text)
2. Focus states are visible and consistent
3. Interactive elements have minimum 44x44px touch targets on mobile
4. Animations respect `prefers-reduced-motion` user preference
5. All icons paired with accessible labels for screen readers

### Performance Notes

1. Use CSS containment on complex components
2. Lazy load images and heavy content
3. Prefer CSS animations over JavaScript
4. Use `will-change` sparingly and only where needed
5. Consider using CSS layers for organization

---

*This design system is the definitive reference for Fern's visual identity. All new screens and components should adhere to these guidelines to maintain the premium, exclusive, and intuitive experience that sets Fern apart.*
