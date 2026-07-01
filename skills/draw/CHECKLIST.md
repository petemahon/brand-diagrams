# Visual audit rubric

Score the **rendered PNG** (read as an image) against every applicable item. Each item is
pass/fail; a fail is a defect to fix and re-render. "First-party" = a component the brand
builds itself (badge + accent bar); its legend label and colours come from `brand-profile.json`.

## A. Page & frame (all diagrams)
- [ ] Background = `pageBackground`; accent top bar present.
- [ ] **Canvas sized to content, not stretched; LANDSCAPE preferred** — no unwarranted empty
      space inside or around containers; cards no wider than their content. Aspect is **A4
      landscape (1.414:1) by default**, falling back to near-square (~1:1) then A4 portrait
      (1:1.414) only if landscape can't pack tightly / breaks a hard rule — never exceeding
      1:1.414. Packing is tight and **symmetric**.
- [ ] **Tight in the VERTICAL axis too** — no card taller than its content, no oversized
      inter-card gaps; each sub-zone height = header + cards + gaps + pad with no slack.
- [ ] **Equal outer margins** (~40px) on all four sides — no lopsided whitespace.
- [ ] Header block correct: kicker, title, subtitle; wordmark top-right, not clipped or
      overlapping content.
- [ ] Full-width legend / connector key at the bottom; swatches show **colour + line style
      only, never arrowheads**; first-party swatch labelled per the profile.
- [ ] No stray render artifacts, clipped text, or off-canvas elements.

## B. Containers — box diagrams
- [ ] Every zone/band/sub-zone header is a **full-width bar** (not a corner tab or grey inline
      label). White left-aligned title; optional white icon.
- [ ] **Zones are colour-differentiated** — each zone/band has its own tint + header (from
      `palette.zoneTints`), not all the one primary colour. Zone colours stay desaturated, within
      the cool brand band, and **don't collide with the connector-grammar meanings** (green / cyan /
      amber / slate). The hero primary is reserved for the first-party / core zone.
- [ ] **Header title fits comfortably** — ends ≥16px before the container's right edge (and any
      right-aligned tag); never cramped. Narrow containers: shorten the label or use 11px.
- [ ] **≥16px padding between a sub-zone and its inner cards on ALL sides** — cards never touch
      the sub-zone edge. *(Common miss.)*
- [ ] Rounded rects (rx=14), tinted fill + matching darker stroke per zone colour.
- [ ] **No orphan containers** — every functional container has ≥1 connector (note boxes /
      cross-cutting / legend bands are the only exceptions).
- [ ] **HARD: no connector passes through a container it doesn't terminate in.** Trace every
      connector: it may cross a container edge only to reach a card/sub-zone inside. If any flow
      tunnels through a third container, the arrangement (or orientation) is wrong.
- [ ] **Routing clearance** between each container's inner edge and its inner cards/sub-zones:
      ≥28px where connectors route/land, ≥16px otherwise.
- [ ] **Minimal routes** — connected containers sit adjacent in the flow direction; flows are
      short and mostly straight, not long detours.
- [ ] **Tight, content-sized** — cards fill the large majority of the container; no inflated
      fixed-width columns, no big empty regions or huge inter-card voids.
- [ ] **Uniform internal padding** — header-to-first-card gap = last-card-to-bottom gap;
      left/right gutters match.
- [ ] **Landing space — turns happen OUTSIDE the band**: containers receiving many connectors
      have a clear **external** channel (≥70px) *above* the band where **every horizontal run and
      turn occurs**; each connector then drops **straight down through the header** onto its
      card's top. **No connector runs horizontally or turns inside the band's top padding.**
- [ ] **Nested-zone routing uses OUTSIDE gutters.** External connectors to cards buried in
      sub-zones run in gutters **OUTSIDE the parent zone** and enter the sub-zone **straight from
      the side**. No interior channel carved inside the parent; no turn inside it to reach a
      buried card. Cross-column lanes **≥10px apart — measured in the crop, not eyeballed**.

## C. Grid & cards — box diagrams
- [ ] Consistent column gutter (~24) and row gap (~16).
- [ ] Cards in the same row share top-y and height.
- [ ] Cards: rx=10, white fill, `cardStroke`, soft shadow; `.t` title + `.s` subtitle.
- [ ] **First-party** components have BOTH the 4px left accent bar AND the badge top-right;
      third-party cards have neither.
- [ ] **Title clears the badge by ≥10px** — no card title runs under/into its badge. If it
      collides, widen the card (content-size = icon+title+≥10px+badge+pad).
- [ ] Even distribution **within tight bounds** — symmetry without manufactured dead space.
- [ ] Clear horizontal routing channel (≥70px) above stacked full-width bands.

## D. Connectors — box diagrams
- [ ] **Orthogonal only**, ≤2 bends (perimeter routes for long runs may use more, in margins).
- [ ] Each connector attaches at the **mid-point of a card side** and targets the **specific
      card** — never a band's outer edge in general.
- [ ] **No connector passes over or under any card body**; a container edge is crossed **only to
      terminate inside** (§B hard rule). ≥12px clearance from every card.
- [ ] **Exit straight, turn outside, enter straight** — leave the source by a straight
      perpendicular stub, do all turning in channels/gaps **outside** source & destination,
      approach the destination straight. No turn inside a container by its origin/destination.
- [ ] **No connector runs horizontally through a container header**; only vertical crossings into
      a card allowed.
- [ ] **No connector passes through a header's TITLE text or icon.** A centred top-drop into a
      left card lands on the left-aligned title — enter from the side via an outside gutter, or
      land in the header's clear right portion. *Crop each header band and confirm.*
- [ ] **Every true crossing has a bridge/hop.** Where two connectors cross perpendicular, the
      **vertical** one hops over the horizontal with a small semicircular bridge (~4px radius).
      Only true crossings — never a parallel run, a turn, or a connector meeting its target. No
      collinear overlaps remain.
- [ ] **Turns sit on the 50% mid-line of the gap** between containers, **fully outside** both —
      never hugging an edge or in card-to-zone padding. Several connectors sharing a gap are
      **distributed evenly**, centred on the midpoint, ≥10px apart.
- [ ] **Straight lead-in to every arrowhead** — final segment perpendicular to the target side
      and ≥16px long, meeting the head-on; no L-bend at the arrowhead.
- [ ] **Even attach pitch on shared sides** = side/(N+1), measured vertex-to-vertex, for card
      and container sides.
- [ ] **One connector per direction per relationship.** Bidirectional = **one** double-headed
      connector, never two opposing.
- [ ] **Every directional flow shows an arrowhead at its destination**, centred on the correct
      target card side — never stopping in open space. Source end has no arrowhead.
- [ ] Connectors drawn **on top of all cards** — no arrowhead painted over by its card.
- [ ] **No two connectors overlap or run parallel closer than 10px** — anywhere. Crossing
      (perpendicular) is OK. *Trace every pair, including same-source pairs.*
- [ ] Colour + line-style matches the grammar (`connectorGrammarBox`) for every connector.

## E. Connector labels — box diagrams
- [ ] Each label is a small pill chip in **adjacent whitespace, offset to one side and parallel**
      to its connector.
- [ ] **No label covers a connector** stroke/arrowhead, overlaps a card, or overlaps another
      connector/label. Chips offset **≥10px to a side by default**. *Exception (last resort):* a
      chip may sit centred on **its own** connector only where that segment is **vertical AND**
      there's no room to offset ≥10px without overlap. Horizontal segments are always offset.
- [ ] **Two-line labels OK** where a one-line chip won't fit — provided it still overlaps nothing.
- [ ] Labelled horizontal connectors have enough span (≈110px+) for line + arrowhead + label.
      Redundant labels (restating the legend) omitted.
- [ ] **Re-scan every added/rerouted connector against ALL label chips** (both directions — a
      newly-routed line easily slips beneath a previously-clear pill). After any reroute, crop
      each label's surroundings and confirm no stroke crosses it.

## F. Sequence diagrams
- [ ] Evenly-pitched, **full-height lifelines**; one full-width-accent header card per actor, all
      sharing top-y and height.
- [ ] **Participants differentiated by ownership** — first-party participant headers use the hero
      primary + the first-party badge; third-party / vendor / partner participants use a muted,
      **AA-contrast** slate header and a "Third-party" legend entry. Don't paint every participant the
      same colour — the doc's "built by" data should be visible at a glance.
- [ ] Activation bars sit on their lifeline; correct tint per channel.
- [ ] Messages are **straight horizontals**; crossing lifelines is allowed, but a message must
      **not** overlap an activation bar or another message's label chip.
- [ ] Numbered **step badges offset clear of every lifeline**; sequential, none missing.
- [ ] **HARD: no container/fragment header label is overlapped.** The loop/alt fragment title tab
      (and each participant-card header) reads cleanly — lifelines/activation bars pass **behind**
      the opaque tab (frame+tab drawn after bars). (Anti-pattern: an activation bar hiding the "L"
      of "loop".)
- [ ] **No step badge is overlapped by a label pill** (overlap is symmetric — check both ways).
      Fix = **shift the message + every entry below it down together** (line, badge, fragment
      frame, later messages, note, legend, **canvas height** — same Δ), not a single-element nudge.
- [ ] Message colour/style matches the **sequence** grammar (`connectorGrammarSequence`), NOT the
      box grammar.
- [ ] Loop / fragment frames enclose exactly the messages they scope; label legible.
- [ ] Legend matches the sequence grammar.

## G. Brand & finish (all)
- [ ] Icon family consistent; one icon per concept.
- [ ] First-party mark on every self-built component; wordmark present once, top-right.
- [ ] **Mark/badge contrast on coloured fills (no same-colour collision)** — every badge, icon, or
      glyph sitting on a coloured fill (zone/sub-zone/band header, an accent-filled participant card,
      a tinted panel) is **fully legible**: the whole silhouette shows, not just an interior tick. A
      mark the same colour as the fill beneath it is a defect. The `firstPartyBadge` carries a white
      keyline so it reads on white cards AND coloured headers. *Crop each badge on a coloured fill and
      confirm its outline — not just an inner glyph — is visible.*
- [ ] **Text contrast meets WCAG AA** — every text run is **≥4.5:1** against the fill beneath it
      (≥3:1 for large ≥24px / bold ≥19px). White/near-white labels on coloured headers, fragment
      tabs, and badges must clear it — darken the fill or brighten the text. **Cascade gotcha:** a CSS
      class that sets `fill` overrides a `fill="…"` *attribute*, so a bare `fill="#fff"` on a classed
      element is silently ignored and renders dark — set light text via inline `style="fill:#fff"` or
      a dedicated white class (e.g. `.tabt`). *Check every text-on-coloured-fill pair.*
- [ ] Brand palette respected (accent, ink, zone tints on page bg) per `brand-profile.json`.
- [ ] Nothing cramped, nothing overlapping, reads cleanly at 100%.

---

**Scoring:** walk A→G. For each fail, record: *item, location, what's wrong, fix.* Any fail ⇒
edit body, rebuild, re-read PNG, re-score. Present only on a clean full pass.
