# Sample — "Driftpay"

A **fictional** embedded-payments company, here purely to demonstrate the plugin end-to-end
with a non-trivial brand. Nothing here is real.

The flow is **`design-doc.md` → Mermaid → figures**: the design doc is the *input* (the full
technical document + Mermaid sources the skill is meant to consume), and the two figures are what
the skill produces from it. Read the doc first — it's the worked example of the input contract.

The figures also exercise the finish rules: **zones colour-differentiated** (fig 01),
**participants tinted by ownership** (fig 02 — Driftpay-built indigo + shield vs third-party slate),
first-party badges with a white keyline that reads on any fill, and **WCAG-AA text contrast**
throughout (including the deep-indigo `loop` fragment tab).

| File | What |
|---|---|
| **`design-doc.md`** | **The source document (input):** components, trust zones, ownership, data-flow channels + both Mermaid sources. The figures are derived from this. |
| `brand-profile.json` | The brand: indigo palette, differentiated zone colours, first-party label "Driftpay-built", connector grammars. |
| `assets/defs.svg` | Driftpay's styles, arrowhead markers, Lucide icon set, indigo shield badge, wordmark mark. |
| `bodies/01-system-architecture-body.svg` | Authored body → **box-and-connector** figure. |
| `bodies/02-payment-authorization-body.svg` | Authored body → **sequence** figure. |
| `01-system-architecture.svg` / `.png` | Rendered output (the `.png` is what's embedded in the repo README). |
| `02-payment-authorization.svg` / `.png` | Rendered output. |
| `render.ps1` | **Edge-based** build+render (no Node) used to produce these. |

## Reproduce

These were rendered with the Node-free `render.ps1` (headless Edge), because the machine they
were built on had no Node:

```powershell
./render.ps1 -Body bodies/01-system-architecture-body.svg -Out 01-system-architecture.svg
./render.ps1 -Body bodies/02-payment-authorization-body.svg -Out 02-payment-authorization.svg
```

On a machine **with** Node, the same bodies render through the cross-platform pipeline:

```bash
node ../../skills/draw/_pipeline/build.mjs \
  --body bodies/01-system-architecture-body.svg \
  --out 01-system-architecture.svg \
  --profile brand-profile.json --insert
```

Both paths use the **same** headless-Chromium technique, so the output is identical.
