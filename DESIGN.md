---
name: Compass Tools — Financial Almanac
appliesTo: [fire-compass, dca-compass]   # route-compass is a sanctioned dark variant — see "Family & Variants"
agents: read this before any UI / visual change; update it if the identity shifts.
colors:
  paper:      "#f6f2ea"   # page background
  card:       "#fffdf8"   # raised surface
  ink:        "#1d1b16"   # primary text
  ink-muted:  "#6b6456"   # secondary text, labels
  line:       "#e2dccf"   # borders, rules
  ember:      "#b4541f"   # primary accent — "the answer": hero number, CTA, target line
  ember-soft: "#f6e7dc"   # ember wash (winner cards, callouts)
  teal:       "#1f6f63"   # secondary — links, positive, data series
  teal-soft:  "#e2efec"   # teal wash (privacy note, chart area)
  gold:       "#9a7b1f"
  good:       "#2f7d4f"   # success / gains
typography:
  serif: 'Georgia, "Times New Roman", "Songti SC", "SimSun", serif'                # headings, hero & stat numbers
  sans:  '-apple-system, "Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif' # body, UI
  scale:
    hero:    { font: serif, size: 60px, weight: 700 }   # the single big result
    h1:      { font: serif, size: 27px, weight: 700 }
    section: { font: serif, size: 18px, weight: 700 }    # card titles
    stat:    { font: serif, size: 26px, weight: 700 }
    body:    { font: sans,  size: 16px, weight: 400, lineHeight: 1.6 }
    label:   { font: sans,  size: 12px, weight: 700, transform: uppercase, tracking: 0.4px }
    fine:    { font: sans,  size: 11.5px }               # disclaimers
radius:  { control: 9px, card: 15px, pill: 10px, full: 9999px }
spacing: { page-max: 920px, page-pad: "30px 20px", card-pad: 20px, grid-gap: 14px, stack: 18px }
shadow:  "0 1px 2px rgba(29,27,22,.04), 0 10px 30px rgba(29,27,22,.07)"
---

## Brand & Style

Think a **printed financial almanac** — the calm, cream-paper broadsheet a 1970s savings bank
might mail once a year. Serif numerals set like a yearbook of returns; warm paper, ink-brown
text, a single ember-orange figure that *is* the answer. Whole Earth Catalog restraint, not
fintech neon. The voice is a trustworthy advisor stating facts, never a product hyping a sale.

The design persuades by looking *unexcitable*: no decorative gradients (the one hero panel's
faint paper gradient aside), no glow, no motion. Density and typography carry it.

## Colors

`paper`/`card` are the world; `ink`/`ink-muted` the type. **`ember` is precious** — spend it on
the one number that matters (hero result, winning side, target line) and the primary action.
`teal` is the quieter second voice: links, positive series, the privacy assurance. Soft variants
are washes behind cards, never large fills. Keep the page mostly paper + ink.

## Typography

The serif/sans split *is* the identity: **serif = figures and titles** (editorial, printed-page
authority), **sans = everything you operate** (inputs, labels, helper text). Numbers are tabular
and serif so columns line up like a ledger. Labels are small, uppercase, letter-spaced —
caption-of-a-table energy.

## Layout & Spacing

Single 920px column, centered, generous bottom padding. Everything lives in bordered `card`s on
the paper. 3- or 4-up input grids collapse to 2 (then 1) on mobile. Breakpoint 680px.

## Shapes & Depth

Soft, not pill-y: 9px controls, 15px cards. One barely-there shadow (`shadow`) — depth comes from
the border + cream card on warm paper, not from drop shadows.

## Components

- **card** — `card` bg, 1px `line` border, 15px radius, 20px padding, `shadow`.
- **hero** — faint cream gradient panel; one huge ember serif number + unit + sub-line.
- **stat** — uppercase label + serif value; success state swaps to `teal-soft` bg + `teal` value.
- **seg** (segmented toggle) — bordered group; active button = `ink` bg, white text.
- **input (.fld)** — white bg, `line` border, 9px radius; focus → `teal` border, no outline glow.

## Do's and Don'ts

- ✅ Let one ember number be the star; everything else recedes.
- ✅ Keep numbers serif and tabular; align them like a ledger.
- ✅ State results plainly; keep the honest disclaimer in the footer.
- ✅ Stay dependency-free: single CSS file, system fonts — fast and offline-friendly.
- ❌ No emoji in UI copy. No marketing/hype tone ("🚀 amazing returns!").
- ❌ No decorative gradients, glows, neon, or fintech-purple.
- ❌ Don't spend ember on more than the one key figure per view.
- ❌ Don't add a third UI font; stay in the serif + system-sans pair.

## Family & Variants

`fire-compass` and `dca-compass` share this file **verbatim**. `route-compass` is a *sanctioned
divergence* — a developer-facing solver, so it runs a **dark "mission-control" theme** (see its
own `DESIGN.md`): bg `#0c0f14`, panels `#131822`, monospace numerals, accent teal `#4fd6c2`,
amber `#f5b54a`. The DNA shared across all three: **teal as primary accent + a single warm
secondary, precise tabular numbers, and zero hype.** The surface (light paper ↔ dark console)
may flip with the audience; that grammar may not.
