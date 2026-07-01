# Geometry tokens

Exact numeric tokens for the layout rule-set. These are **brand-agnostic geometry** — colours
and assets come from `brand-profile.json`; the numbers below are fixed unless a `canvas.*`
override in the profile changes them.

## Page

| Token | Value | Notes |
|---|---|---|
| Outer margin | 40 | all four sides, equal |
| Accent bar height | `canvas.accentBarHeight` (6) | top edge, full width |
| Masthead height | `canvas.mastheadHeight` (88) | space the kicker/title/subtitle/logo occupy; the insert variant shifts content up by this |
| Kicker baseline | y46 | `.conf` |
| Title baseline | y76 | `.htitle` |
| Subtitle baseline | y98 | `.hsub` |
| Wordmark | `logoWidth`×`logoHeight` (172×53) | right edge at `canvasW − 46` |
| Content start (box) | y128 | first zone header top |
| PNG scale | `canvas.scale` (2) | PNG = scale × viewBox |
| Max aspect | 1 : 1.414 | A4; landscape preferred. Golden 1.618 = hard ceiling |

## Zone header (two-rect trick)

| Token | Value |
|---|---|
| Header height | 32 (sub-tiers 26–30) |
| Corner radius | rx=14 (top corners only via the second square rect) |
| Title x | cx + 18 (or cx + 36 if leading icon) |
| Title baseline | hy + 21 |
| Icon | 16px, at cx + 16, white |

`<rect x y w 32 rx=14 fill=ACCENT/><rect x y+16 w 16 fill=ACCENT/>`

## Grid & cards

| Token | Value |
|---|---|
| Column gutter | 24 |
| Row gap | 16 |
| Header → first card | 14 |
| Card inner pad | 16 |
| Card radius | rx=10 |
| First-party left accent bar | 4px wide |
| First-party badge | 20×21, top-right |
| Sub-zone → inner card pad | ≥16 all sides |
| Routing clearance | ≥28 where connectors route/land, ≥16 otherwise |

## Connectors

| Token | Value |
|---|---|
| Arrowhead | markerWidth 11 × markerHeight 13, refX 9.45, tip length 10.8, `userSpaceOnUse` |
| Lead-in (straight into head) | ≥16px, perpendicular to target side |
| Min parallel separation | ≥10px anywhere |
| Bridge/hop radius | ~4px (≈4× line width) at true perpendicular crossings |
| Turn placement | 50% mid-line of the inter-container gap, outside both |
| External landing channel | ≥70px above a band receiving many connectors |
| Attach pitch on shared side | side / (N+1), vertex-to-vertex |

## Sequence

| Token | Value |
|---|---|
| Lifeline | `#B7C4D6` 1.4, dashed `3 5`, full height, behind everything |
| Activation bar | 10px wide rounded rect, tinted per channel |
| Step badge | filled circle r=9 in the message colour, white `.num` digit |
| Fragment tab | drawn **after** activation bars (stays opaque over them) |
