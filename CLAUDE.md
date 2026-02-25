# Design System Rules — CLAUDE.md

You are building production-grade UI. Every design decision must be **intentional**. No generic defaults, no "good enough" choices.

---

## Core Philosophy

- **Commit to a direction.** Pick an aesthetic and execute it precisely. Refined minimalism and bold maximalism both work — aimless middle ground does not.
- **Every element earns its place.** If you can't explain why something is there, remove it.
- **Consistency over variety.** Use a limited set of values (spacing, color, type) and apply them everywhere.

---

## Typography

- **Never use**: Inter, Roboto, Arial, system-ui as your primary display font. These are defaults, not choices.
- **Do use**: Fonts with character — a distinctive display face paired with a refined body font (e.g. Google Fonts: Fraunces, DM Serif Display, Syne, Anybody, Unbounded, Instrument Serif).
- Set a clear type scale and stick to it. Don't invent new sizes mid-component.
- Use `font-feature-settings` for ligatures and numerals where appropriate.
- Line-height and letter-spacing matter. Tight display headings, loose body text.

---

## Color

- Use CSS custom properties for every color value. No hardcoded hex strings in component code.
- Pick **one dominant color, one accent, one neutral scale**. Don't use six different accent colors.
- Avoid: purple-on-white gradients, teal/coral combos, neon on dark — these are AI aesthetic clichés.
- Ensure contrast ratios meet WCAG AA at minimum (4.5:1 for body text).
- Define a semantic color layer: `--color-surface`, `--color-text`, `--color-border`, `--color-accent`.

```css
:root {
  --color-bg: #f5f2ed;
  --color-surface: #ffffff;
  --color-text: #1a1814;
  --color-text-muted: #6b6560;
  --color-accent: #c4622d;
  --color-border: #e2ddd8;
}
```

---

## Spacing & Layout

- Use a consistent spacing scale (4px base: 4, 8, 12, 16, 24, 32, 48, 64, 96).
- Generous whitespace is not wasted space. Let elements breathe.
- Prefer CSS Grid for page layout, Flexbox for component internals.
- **Don't center everything.** Asymmetry and intentional alignment create visual interest.
- Use `max-width` containers with meaningful breakpoints. Never let text lines exceed ~75ch.

---

## Components & Interaction

- Buttons need hover, active, and focus states — all three.
- Focus states must be visible (don't just `outline: none`). Design them to match the aesthetic.
- Transitions: `150ms ease` for micro (hover), `250–350ms ease` for layout shifts. Nothing faster looks responsive; nothing slower feels snappy.
- Don't animate everything. Animate one or two high-impact moments (page load, modal open, key CTA).

```css
/* Intentional transition pattern */
.btn {
  transition: background 150ms ease, transform 150ms ease, box-shadow 150ms ease;
}
.btn:hover { transform: translateY(-1px); }
.btn:active { transform: translateY(0); }
```

---

## What to Avoid

| ❌ Vibecoded | ✅ Intentional |
|---|---|
| Random gradient backgrounds | Purposeful color with semantic meaning |
| 6+ font sizes with no scale | Strict type scale with defined roles |
| Box shadows on everything | Shadow used only to convey elevation |
| `border-radius: 12px` on every element | Radius chosen to match the aesthetic |
| Centered layout with equal padding everywhere | Considered grid with deliberate alignment |
| Glassmorphism / neumorphism for no reason | Depth created through contrast and space |
| Emojis as UI icons | Real icon system (Lucide, Phosphor, Heroicons) |
| Inline styles everywhere | Design tokens via CSS variables |

---

## Before You Build, Answer These

1. What is the **tone**? (editorial, utilitarian, warm, clinical, playful…)
2. What is the **one thing** a user will remember about this UI?
3. What is the **type pairing**? Display font + body font, named explicitly.
4. What is the **color palette**? 3–5 values, named semantically.
5. What is the **spacing unit**? Everything should derive from it.

If you can't answer these, define them before writing a single line of CSS.

---

## File Organization (if multi-file)

```
/styles
  tokens.css        ← all CSS custom properties
  reset.css         ← minimal reset
  typography.css    ← type scale, font-face
  layout.css        ← grid, containers
  components.css    ← buttons, cards, inputs
```

---

## Quick Checklist Before Shipping

- [ ] All colors use CSS variables
- [ ] No hardcoded magic numbers in spacing
- [ ] Focus states are visible and styled
- [ ] Hover and active states on all interactive elements
- [ ] Fonts are intentional choices with a reason
- [ ] Text contrast passes WCAG AA
- [ ] No unused CSS classes or dead styles
- [ ] Responsive at 375px, 768px, 1280px minimum
