---
name: draw
description: >-
  Create, audit, or fix brand-customized, layout-validated architecture diagrams —
  Visio-style box-and-connector figures and sequence diagrams — shipped as an editable
  master .svg + 2x .png (and an optional masthead-less insert PNG for Word). Renders
  cross-platform (Windows/macOS/Linux) via any installed Chromium-family browser. Use
  when the user wants a polished architecture/sequence diagram from a technical document
  and/or Mermaid source. Interviews the user for a one-time brand profile, enforces a
  completeness + consolidation sign-off gate before drawing, then a build -> render ->
  read-the-PNG -> re-check-every-rule loop until the render is clean BEFORE presenting.
disable-model-invocation: true
---

# Brand architecture diagrams

Turn a technical document (+ its Mermaid sources) into a clean, on-brand, rule-complete
architecture or sequence diagram. The geometry rule-set is **universal and lives in this
skill**; everything brand-specific (palette, wordmark, icon set, first-party mark, colour
grammar) lives in a per-project **`brand-profile.json`**. There are **two diagram types**
and **three jobs** (create, audit, fix). Whatever the job, the work is not done until you
have **rendered the PNG, opened it as an image, and verified every rule against it.**

---

## What this needs as input — MORE CONTEXT = BETTER DIAGRAM

A diagram is only as correct as the source it's built from. **Never invent components.**
Ask the user for as much of the following as exists, in priority order:

1. **The technical document, in full** *(ideal)* — the architecture/design doc the figure
   illustrates. The complete prose lets you get component names, trust boundaries,
   data-flow direction, what's first-party vs third-party, and the scope of the figure
   right. Paste it, attach it, or point at the file. **The more of it, the better.**
2. **Mermaid source, at minimum** *(required if no full doc)* — a `flowchart`/`graph`
   block (→ box-and-connector) or a `sequenceDiagram` block (→ sequence). This is the
   structural skeleton: nodes, edges, subgraphs, participants, messages, fragments.
3. **Supporting context** — anything that disambiguates: a glossary, an existing draft
   diagram to match, naming conventions, which systems the org builds itself, data-store
   inventory, security/trust zones, the figure's title/number and intended audience.

If the user offers only a vague description, **ask for the doc or at least Mermaid** before
drawing — guessing the architecture produces a confident wrong picture. If they have only
the doc, you derive the structure; if they have only Mermaid, you proceed but **grill harder**
at the completeness gate (Mermaid under-specifies what the rule-set needs — see below).

---

## Step 0 — Brand intake (run ONCE per project)

Before any diagram work, ensure a `brand-profile.json` exists in the working directory
(schema: `brand-profile.schema.json`; worked example: `brand-profile.example.json`).

- **If it exists**, read it and proceed. Offer to edit if the user mentions a brand change.
- **If it does not**, run **one** consolidated `AskUserQuestion` round to capture the brand,
  then write `brand-profile.json`. Gather:
  - **Brand name** + the legend label for self-built components (e.g. "Acme-built").
  - **Palette** — page background, accent colour, ink (title) colour, brand primary, and a
    few zone tints. (Offer a sensible default set they can accept wholesale.)
  - **Wordmark** — a logo asset (or "none"). If provided, base64 it into
    `_pipeline/assets/logo.b64.txt` (see that folder's README).
  - **First-party mark** — confirm the badge (default: a shield) + accent colour for
    components the org builds itself.
  - **Masthead** — confidentiality kicker text (or none), default output tier.
  - **Connector colour grammar** — accept the default semantic grammar (box + sequence) or
    adjust meanings/colours. This is what every connector colour *means*; lock it once.
  - **Icon set** — confirm the Lucide family + that `_pipeline/assets/defs.svg` holds the
    icons the figures will need (extend it if a needed icon is missing).

Treat the profile as the single source of brand truth. The build (`build.mjs`) reads it;
you read it when authoring bodies so palette/badge/grammar are applied consistently.

---

## Ground truth — read these first, every time

| What | Where | Use for |
|---|---|---|
| **Brand profile** | `brand-profile.json` (working dir) | Palette, wordmark, first-party mark, colour grammar. Brand truth. |
| **Inventory & constants** | `REFERENCE.md` (this folder) | Icon ids, marker ids, CSS classes, both colour grammars, canvas constants. |
| **Audit rubric** | `CHECKLIST.md` (this folder) | The pass/fail list you score the rendered PNG against. |
| **Geometry tokens** | `_pipeline/SPEC.md` | Exact numeric tokens (margins, gutters, header heights). |
| **Pipeline mechanics** | this file, "Pipeline" below + `build.mjs` header | Build/render commands & gotchas. |

> Bootstrapping a brand: the very first figures double as your **gold references**. Build
> one clean box diagram and one clean sequence diagram, get explicit user sign-off, and
> pattern-match all later work to those two. Until they exist, follow `CHECKLIST.md` to the
> letter — there's no "known-good" body to copy yet.

## The two diagram types

- **Box-and-connector**: zones/bands → cards → orthogonal colour-coded connectors →
  cross-cutting band → legend. Connector colour grammar = `connectorGrammarBox` in the profile.
- **Sequence**: participant header cards → vertical lifelines → activation bars → straight
  horizontal messages with numbered step badges → loop/alt fragments → legend. **Different
  colour grammar** = `connectorGrammarSequence`. Sequence rules are in `CHECKLIST.md` §F.

## Source hierarchy — SVG is primary, PNG is a derived reference

1. **Body fragment** `bodies/NN-name-body.svg` — the human-authored source you edit
   (contains `__DEFS__` + `__LOGO__` tokens).
2. **Shipped `.svg`** — the **primary deliverable and source of truth**; self-contained and
   fully editable, built from the body by inlining the brand defs + logo.
3. **`.png`** — a **generated 2× reference only**; never hand-edited, never the source. If
   the SVG and PNG disagree, the SVG is right and the PNG is stale — re-render.

## Output formats — ALWAYS ask the user (multi-select)

Before delivering, ask which output formats they want with `AskUserQuestion` (**`multiSelect: true`**) —
offer these four, **any combination**:

| Option | What | `--formats` token |
|---|---|---|
| **SVG with masthead** | editable master `.svg` (kicker/title/subtitle/wordmark) — the canonical source | `svg-masthead` |
| **SVG without masthead** | `<name>-insert.svg`, masthead stripped + content pulled up — editable, for embedding | `svg-plain` |
| **PNG with masthead** | full `<name>.png` (2×) — standalone collateral | `png-masthead` |
| **PNG without masthead** | `<name>-insert.png` (2×) — drop into Word/docs | `png-plain` |

Pass the chosen set to the build as a comma list, e.g. `--formats svg-masthead,png-plain`. The build
emits **exactly** the selected outputs (an SVG built only to render a PNG from is deleted unless it was
also requested). Sensible default if the user has no preference: **SVG with masthead** (the editable
master) + **PNG without masthead** (the doc-insertion raster). The legacy `--no-render`/`--insert`/
`--masthead` flags still work.

> During the **visual-review loop** you only need the masthead PNG — preview with
> `--formats png-masthead` (it's the canonical layout you score). Switch to the user's full selection
> only once the render is clean.

---

## Pipeline (cross-platform — Windows / macOS / Linux)

All commands run **from `_pipeline/`**. The renderer is **`build.mjs`** (Node stdlib, no
`node_modules`). It auto-detects a **Chromium-family browser** (Chrome/Chromium/Edge/Brave);
it does **not** use Firefox/Safari (different engines = layout drift; Safari has no headless
screenshot CLI). See the `build.mjs` header for the full flag list.

```bash
# Preview while iterating (never touch real files) — masthead preview is what you score:
node build.mjs --body bodies/NN-name-body.svg --out ../_PREVIEW-NN.svg --profile ../brand-profile.json --formats png-masthead
# -> ../_PREVIEW-NN.png   (delete the _PREVIEW-* pair when done)

# Ship — pass exactly the formats the user multi-selected, e.g.:
node build.mjs --body bodies/NN-name-body.svg --out ../NN-name.svg --profile ../brand-profile.json --formats svg-masthead,png-plain
node build.mjs --body bodies/NN-name-body.svg --out ../NN-name.svg --profile ../brand-profile.json --formats svg-masthead,svg-plain,png-masthead,png-plain
```

Windows users may use `./build.ps1 -Body … -Out … -Profile … -Insert` (thin wrapper → `build.mjs`).

- Success line is `OK <png> -> WxH`. PNG is exactly **2×** the SVG viewBox.
- **Sandbox note (Claude Code):** the headless-browser screenshot needs an unsandboxed child
  process. Run **every** `build.mjs` invocation with the PowerShell/Bash tool's
  **`dangerouslyDisableSandbox: true`**. Symptom when you forget: the browser can't write the
  PNG (`Access is denied` / exit non-zero) even though the `.svg` was written fine. This is the
  harness sandbox, not the OS — it applies on every platform.
- **No browser found?** `build.mjs` prints a 3-option message: set `CLAUDE_DIAGRAM_BROWSER`,
  install a Chromium browser, or run `node build.mjs --get-chromium` (opt-in fetch). Relay it.

---

## Input handling — Mermaid ingest & the completeness gate

When a job starts from Mermaid (or you derive structure from the doc):

1. **Ingest it.** Parse into a structured model: every **node** (id, label, component),
   every **edge** (source, target, direction, label), every **subgraph/zone**; for sequences,
   every participant, message, activation, loop/alt fragment.
2. **Map onto the rule-set vocabulary**: which nodes are zones vs cards, which are
   **first-party** (badge + accent bar), each edge's **colour-grammar channel** (from the
   profile), each card's icon from the defs inventory.

### Completeness gate — do NOT start drawing until every rule can be applied safely

Mermaid/the doc often under-specify what the rule-set requires. Before authoring, confirm
you can satisfy **every** rule. If not, **stop and grill the user** (one round per gap cluster)
and don't proceed until resolved. Treat unresolved ambiguity as a blocker, never a guess.
Common gaps that MUST be resolved first:

- **Zone membership** — which nodes group into which zone/band, and the zone's label? No node left homeless.
- **First-party vs third-party** — which components get the badge + accent bar?
- **Edge channel** — for every edge, which colour-grammar meaning applies? (Arrows carry no channel.)
- **Directionality** — one-way or bidirectional (one double-headed connector)? Which end is the destination?
- **Data stores** — which connectors are reads/writes to a store (double-headed)?
- **Icons** — does each component map to an existing `ic-…` symbol? If not, agree a substitute or add it.
- **Labels** — any edge/message whose meaning isn't obvious and isn't in the legend needs a short agreed label.
- **Orphans** — any node with no edges? Give it a connector or confirm it's a note/legend element.
- **Title/subtitle/scope** and target filename/number for a new figure.

Use a single consolidated `AskUserQuestion` set so the user resolves all gaps at once. Re-grill
if answers open new gaps. Only when **every** rule is satisfiable do you author.

### Consolidation & rewording sign-off gate — agree editorial deltas BEFORE building

A good figure is rarely a literal 1:1 of the Mermaid: edges merge, intra-zone edges get
implied by grouping, dual-role nodes split, node text gets shortened. **These are editorial
choices the user owns — never make them silently.** After the completeness gate and **before
building**, present a concise itemised walk-through of **every** departure from a literal
rendering, and get **explicit sign-off**. Cover at least: reworded/shortened labels (show
*source label → proposed card text*); split/merged nodes; consolidated edges (N→1); omitted
intra-zone/implied edges; any target corrections vs an existing draft; doc-vs-Mermaid
disagreements (flag separately). Present as a numbered list (or `AskUserQuestion` for
load-bearing forks), recommend per item, and **wait for agreement**. Treat the **source as
canon**; where it's silent or the literal rendering is ugly, your consolidation is a *proposal*.

---

## Job 1 — CREATE a new diagram

1. **Pick the type** (box vs sequence); read the matching rules in `CHECKLIST.md` + `REFERENCE.md`.
2. **Source the content** from the technical doc / Mermaid — never invent. Clear the
   **completeness gate**, then the **consolidation & rewording gate** (explicit sign-off).
3. **Author the body** as `bodies/NN-name-body.svg`. If you have a gold reference for the type,
   copy its page frame, header block, zone-header two-rect trick, card pattern, turn placement,
   band-landing channel, side-offset labels, and legend. Otherwise build strictly to `CHECKLIST.md`.
   Use only icon/marker/class ids that exist in `REFERENCE.md` / `defs.svg`. Apply brand colours
   and the first-party mark from `brand-profile.json`.
4. **Choose arrangement & aspect FIRST — LANDSCAPE by default**, driven by the hard no-cross
   rule and tight packing. Find a left-to-right arrangement where every flow reaches its target
   **without passing through a third container**, with the shortest straight routes. Then **size
   everything to content and shrink the canvas around it** — aspect (≤1:1.414) falls out of tight
   packing; never stretch to fill a page. If no arrangement satisfies the hard rules, **ask the user**.
5. **Lay out to the rules** — content-sized containers, full-width zone headers, even gutters,
   orthogonal connectors in gutters only, even attach pitch, a straight ≥16px lead-in into every
   arrowhead, one connector per direction, labels offset into clear whitespace.
6. **Preview-render** and run the **Visual review loop** (below). Iterate until clean.
7. On approval, **ask which output tier**, build to the real `../NN-name.svg` with the matching
   flags, publish per the user's deploy convention, and delete the `_PREVIEW-*` pair.

## Job 2 — AUDIT an existing diagram

1. Render the current PNG if stale (or open the shipped `../NN-name.png`).
2. **Read the PNG as an image** and score against **every** applicable item in `CHECKLIST.md`.
   Produce a concrete defect list: each defect = which rule, where, what's wrong. Be specific
   ("connector #7 crosses the Dashboard card body" — not "connectors look off").
3. Report the defect list. If the user wants fixes, continue to Job 3.

## Job 3 — FIX an existing diagram

1. Ensure a body fragment exists.
2. Work the defect list one cluster at a time. Prefer **minimal geometry edits** that preserve
   the rest of the layout (to open a routing channel, move the band *and everything below it*
   down together rather than nudging individual cards).
3. After each batch, **preview-render and run the Visual review loop.** Don't present partial fixes.
4. When the loop passes, build to the real files and delete the `_PREVIEW-*` pair.

---

## Visual review loop — MANDATORY before presenting (all three jobs)

A diagram is **not finished and not to be shown** until this loop passes on the actual rendered
PNG. SVG-source review is not a substitute — only the render reveals overlaps, cramped labels,
and stray arrowheads. Repeat until a full pass yields **zero defects**:

1. **Build/preview-render** the body → PNG (`OK … -> WxH`).
2. **Read the PNG image** with the Read tool (it's a raster — vision is the point).
3. **Score against `CHECKLIST.md`** for the type, top to bottom. For each item, state pass or the
   exact defect. Pay special attention to what only the render shows: connectors crossing card
   bodies / landing in open space; labels covering a stroke or colliding; non-uniform padding,
   orphan containers, dead space; (sequence) message labels over activation bars, badges on a lifeline.
4. If **any** defect: fix the body, go back to step 1. Do not present.
5. Only when a full read is clean: state the review passed, summarize what you checked, then show it.

## Conventions

- Keep bodies small and readable; never hand-edit the `__DEFS__`/`__LOGO__` expansions.
- Match the gold reference's idiom for naming, spacing, icon choice, and comment style
  (`<!-- ===== section ===== -->`).
- Brand palette, icon family, first-party mark, and colour grammar come from `brand-profile.json`.
- Marks need their own contrast: any badge/glyph on a coloured header or card must read against that
  fill (the `firstPartyBadge` keyline handles this) — never place a mark the same colour as the fill
  beneath it (CHECKLIST §G).
- **Text contrast meets WCAG AA** (≥4.5:1): set white header/tab text via inline `style="fill:#fff"`
  or a white class, never a bare `fill` attribute over a fill-setting class (the class wins the SVG
  cascade and the text renders dark).
- **Sequence participants are tinted by ownership** (first-party = primary + badge; third-party =
  muted slate + "Third-party" legend), not all one colour.
- Leave the repo clean: delete `_PREVIEW-*`, `*.render.html`, `.chromium-cache`, temp profiles.
- Keep proprietary brand assets out of any published repo (see `_pipeline/assets/README.md`).
