# Reference — inventory & constants

Everything you may reference by id when authoring a body. Do **not** invent new
icon/marker/class ids — if you need something not here, add the `<symbol>`/`<marker>`
to `_pipeline/assets/defs.svg` first (and only if genuinely required). Brand colours come
from `brand-profile.json`; the hexes below are the neutral defaults baked into the starter
`defs.svg` — your profile may override them.

## Canvas constants (see SPEC.md)

- Page background = `palette.pageBackground`; top accent bar `canvas.accentBarHeight`px
  `canvas.accentColor`; **outer margin 40px** all sides.
- Title block: kicker (`.conf`) y46, title (`.htitle`) y76, subtitle (`.hsub`) y98.
  Wordmark top-right, `logoWidth×logoHeight`, right edge at `canvasW-46`.
- Content starts y128 (box diagrams).
- Zone header bar: full container width, height **32** (sub-tiers **26–30**), top corners
  rounded only — the **two-rect trick**:
  `<rect x y w 32 rx=14 fill=ACCENT/><rect x y+16 w 16 fill=ACCENT/>`.
  Title `.zttl` white at x = cx+18, baseline = hy+21; optional 16px white icon at cx+16.
- **Differentiate zones by colour.** Pull each zone/band's `fill` + `stroke` + `header` from
  `palette.zoneTints` (in order) — **never fill every zone with the primary.** Keep zone colours
  **desaturated and within the cool brand band (indigo / blue / violet / slate)**; they must **not**
  read as a connector-grammar hue (green / cyan / amber / slate meanings) or the fill will argue
  with the connectors. Reserve the hero primary for the first-party / core zone.
- Grid: column gutter **24**, row gap **16**, header-to-first-card **14**, card inner pad **16**.
- Cards: `rx=10`, `class="card"` (white fill, `cardStroke` 1.2), `filter="url(#cardShadow)"`.
- **First-party card**: add `stroke=<firstPartyMark.accentColor>` + a `4px` left accent bar +
  badge top-right: `<use xlink:href="#firstPartyBadge" width="20" height="21"/>`. The badge carries
  a **white keyline** so it stays legible on a white card AND on a coloured header — never rely on
  its fill colour alone to define its silhouette (CHECKLIST §G, mark-on-fill contrast).
- **Size canvas to content; LANDSCAPE FIRST.** Pack tight + symmetric (no dead space), then
  shrink the canvas around it — never stretch containers/gaps/cards to fill a page. **Prefer
  A4 landscape (1.414:1)** (best for doc insertion); arrange the flow left-to-right. Fall back
  only if landscape can't pack tightly or breaks a hard rule: **near-square (~1:1)** next, then
  **A4 portrait (1:1.414)** last. Never exceed 1:1.414. viewBox = `0 0 W H`; PNG renders at 2×.
- **Cards are content-sized:** width = longest text line + icon + padding, never wider.
- **Nested-container clearance:** ≥28px where connectors route/land, ≥16px otherwise.

## CSS classes (defined in defs.svg `<style>`)

| Class | Role | Size/weight |
|---|---|---|
| `.card` | card rect | white / `cardStroke` 1.2 |
| `.t` | card title | 13px 600, ink |
| `.s` | card subtitle | 10px 400, slate |
| `.zttl` | zone/band header title | 12.5px 700, set `fill` white |
| `.zsub` | band sub-label | 10px 400 |
| `.conf` | kicker | 10.5px 700, accent, tracked |
| `.htitle` | page title | 23px 700 |
| `.hsub` | page subtitle | 12.5px 500 |
| `.clab` | connector/message label chip text | 9.5px 600 |
| `.legt` | legend label | 11px 600 |
| `.num` | step-badge number | 11px 700 white |
| `.stept` | sequence step text | 12.5px 600 |

**Contrast (WCAG AA).** Keep every text run **≥4.5:1** against its fill (≥3:1 for large/bold). For
light text on a coloured header / tab / badge, set the colour via inline `style="fill:#fff"` or a
dedicated white class (e.g. `.tabt`, `.actt`) — a bare `fill="#fff"` *attribute* is overridden by any
class that sets `fill` (the SVG cascade ranks presentation attributes below CSS), so it renders dark.

## Markers (arrowheads)

**Fixed size** (`markerUnits="userSpaceOnUse"`, markerWidth 11 × markerHeight 13, refX 9.45,
tip length 10.8) — identical on every connector regardless of stroke. Every connector needs a
**straight ≥16px lead-in** perpendicular to the target side into the head's back, must **exit
its source container straight**, and turn only in channels **outside** the source/destination.

Plain (arrow at destination only — `marker-end`): one per grammar colour, e.g.
`aRed` `aGreen` `aCyan` `aPurple` `aSlate` `aAmber` (extend in `defs.svg` to match your grammar).
Bidirectional: reversed-start variants (e.g. `aSlateS`) paired as `marker-start` with the plain
`marker-end` for **one** double-headed connector.

## Colour grammar — from the profile

Connector colour is **meaning**, defined once per project in `brand-profile.json`:

- **Box diagrams** use `connectorGrammarBox` — each channel maps a colour+style to a meaning
  (e.g. public / clean / control-plane / endpoint / data-store R/W / external). Legend swatches
  show **colour + line-style only, never arrowheads**.
- **Sequence diagrams** use `connectorGrammarSequence` — **different meanings** (e.g. API call /
  return / store R/W / agentic / SSE). Each figure's legend lists **only the channels it uses**,
  with the diagram-specific label.

Sequence specifics: step badges = filled circle r=9 in the message's colour, white `.num` digit
centred. Activation bars = 10px rounded rect, tinted (a light/dark pair per the channel).
Lifelines = `#B7C4D6` 1.4 dashed `3 5`, full height, drawn behind everything; the loop/alt
fragment tab is drawn **after** the bars so it stays opaque over them. Participant header cards are
**tinted by ownership** — first-party = hero primary + badge; third-party / vendor / partner = a
muted AA-contrast slate (plus a "Third-party" legend chip) — never all one colour.

## Icon symbols (`<use href="#ic-…">`, 16–26px, set `style="color:…"`)

The starter `defs.svg` ships a small Lucide set (`ic-server` `ic-database` `ic-globe` `ic-cpu`
`ic-shield-check`). Extend it with the icons your figures need from the
[Lucide](https://lucide.dev) library — keep one icon per concept and a consistent stroke.
Conventional usage: brick-wall = firewall/WAF, cloud = edge/CDN, database/hard-drive = data
stores, brain-circuit = LLM, radar/scan = scanner, bot = agent, shield-check = endpoint
protection, server-cog = control plane.

Embedded raster: a brand mark may be a `<symbol>` wrapping an embedded `<image>`; never `<use>`
an external raster. The wordmark is the `__LOGO__` base64 token, placed once, top-right.
