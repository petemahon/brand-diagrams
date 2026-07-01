# brand-diagrams

[![License: MIT](https://img.shields.io/badge/license-MIT-5B5BD6?style=flat-square)](#license)
[![Claude Code plugin](https://img.shields.io/badge/Claude%20Code-plugin-5B5BD6?style=flat-square&logo=anthropic&logoColor=white)](https://code.claude.com/docs/en/plugins)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-4E5B73?style=flat-square)
![Renders with Chromium](https://img.shields.io/badge/renders%20with-Chromium-4E5B73?style=flat-square&logo=googlechrome&logoColor=white)
![Zero npm deps](https://img.shields.io/badge/npm%20deps-zero-16A34A?style=flat-square)
![Diagrams](https://img.shields.io/badge/diagrams-box%20%2B%20sequence-7C5CC9?style=flat-square)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-16A34A?style=flat-square)](docs/DIAGRAM-COVERAGE.md)

A Claude Code plugin that turns a technical doc (plus its Mermaid) into clean, on-brand
architecture and sequence diagrams. You get an editable SVG and a 2x PNG, with the masthead or
without.

It is not a Mermaid-to-PNG converter. It is a guided authoring skill. It interviews you for a
brand profile, grills you until the source is unambiguous, gets your sign-off on every editorial
change, then renders and re-checks every layout rule against the actual pixels. It loops until the
figure is clean before it shows you anything.

```mermaid
flowchart LR
  A["Technical doc<br/>+ Mermaid"] --> B{Completeness<br/>gate}
  B -- "gaps" --> Q["Grill the user<br/>(AskUserQuestion)"]
  Q --> B
  B -- "clear" --> C["Consolidation<br/>sign-off"]
  C --> D["Author body SVG<br/>(brand profile applied)"]
  D --> E["build.mjs<br/>SVG + 2x PNG"]
  E --> F{"Read the PNG,<br/>score CHECKLIST"}
  F -- "defects" --> D
  F -- "clean" --> G["Deliver<br/>(pick formats)"]
```

## What it looks like

Both figures came from one fictional brand profile (["Driftpay"](samples/driftpay/), an
embedded-payments company I made up for the demo). They are the two types it draws today,
box-and-connector and sequence. The bodies, brand profile, and the Node-free render script are in
[`samples/driftpay/`](samples/driftpay/).

Box-and-connector, system architecture:

![Driftpay system architecture](samples/driftpay/01-system-architecture.png)

Sequence, payment authorization flow:

![Driftpay payment authorization flow](samples/driftpay/02-payment-authorization.png)

Want other types (state machines, ERDs, flowcharts, swimlanes)? See
[`docs/DIAGRAM-COVERAGE.md`](docs/DIAGRAM-COVERAGE.md) for what is there and what is next. PRs
welcome.

## Feed it context. That is the whole trick.

A diagram is only as good as what you give it. More context, better figure. In priority order:

1. **The full technical doc** (ideal). The design doc the figure illustrates. Real prose is how it
   gets names, trust boundaries, flow direction, first-party vs third-party, and scope right
   instead of guessing.
2. **Mermaid, at minimum** (required if there is no doc). A `flowchart`/`graph` block becomes
   box-and-connector; a `sequenceDiagram` block becomes sequence. It is the skeleton.
3. **Anything else that helps**: a glossary, an existing draft to match, naming conventions, which
   systems you build yourself, the data stores, trust zones, and the figure's title and audience.

Give it a vague description and it will ask for the doc, or at least Mermaid, before drawing. A
guessed architecture is a confidently wrong picture.

Want to see what "enough context" looks like?
[`samples/driftpay/design-doc.md`](samples/driftpay/design-doc.md) is the full doc (components,
trust zones, ownership, channels, both Mermaid sources) the two samples came from. That is the
level that gets a correct, well-differentiated diagram on the first try.

### Example input

````markdown
Build figure 04, "Request path", from this. Acme builds the App engine and the
Policy service; everything else is third-party.

```mermaid
flowchart LR
  subgraph edge[Edge]
    cdn[CDN] --> waf[WAF]
  end
  subgraph app[Application]
    gw[API gateway] --> eng[App engine]
    eng --> pol[Policy service]
  end
  waf -->|clean| gw
  eng <-->|read/write| db[(Postgres)]
  eng -.->|webhooks| ext[Third-party APIs]
```
````

From that it confirms the gaps Mermaid cannot express (which edges are which colour channel,
one-way or bidirectional, which nodes are first-party, icons, zone labels), gets your sign-off on
any relabeling, then authors and renders the figure.

## What you get out

It asks which formats you want (multi-select), any combination of these four:

| Format | File | For |
|---|---|---|
| SVG with masthead | `<name>.svg` | the editable master, your canonical source |
| SVG without masthead | `<name>-insert.svg` | editable, for embedding |
| PNG with masthead | `<name>.png` | standalone collateral |
| PNG without masthead | `<name>-insert.png` | dropping into Word or docs |

It writes exactly what you pick. No default dump of files you did not ask for.

## Install

```text
/plugin marketplace add petemahon/brand-diagrams
/plugin install brand-diagrams@petemahon-plugins
```

Then run `/brand-diagrams:draw` in any project. It is user-invoked, not automatic. On the first run it
interviews you and writes a `brand-profile.json`.

Swap `petemahon/brand-diagrams` for wherever you host it, and run `claude plugin validate .` before
you push.

## What you need

- **Node**. The renderer is pure Node stdlib, no `npm install`.
- **A Chromium-family browser** (Chrome, Chromium, Edge, or Brave). Auto-detected.

It renders on Chromium so the output matches what the rules were validated against. It will not use
Firefox or Safari: different engines drift, and Safari has no headless screenshot CLI anyway.
Detection looks for engines, not your default browser, so if you browse with Safari but have Chrome
installed you are fine.

No Chromium anywhere? The build tells you three ways out: point `CLAUDE_DIAGRAM_BROWSER` at any
Chromium binary you have, install one, or run `node build.mjs --get-chromium` to fetch a pinned
copy locally (opt-in, keeps the base install dependency-free).

## The brand profile

Everything brand-specific lives in `brand-profile.json`. The geometry rules are universal and live
in the skill. The schema and a worked example are in `skills/draw/`. It holds:

- brand name, first-party label, masthead kicker
- palette (background, accent, ink, primary, zone tints)
- wordmark and first-party badge
- the connector colour grammar, what each colour means (box and sequence), locked once
- pointers to your `assets/` (`defs.svg`, `logo.b64.txt`)

The skill writes it on the first run. It is plain JSON, edit it whenever.

## Rendering, cross-platform

`skills/draw/_pipeline/build.mjs` builds and renders on Windows, macOS, and Linux from
one file:

```bash
cd skills/draw/_pipeline

# preview while iterating (delete the _PREVIEW-* pair after)
node build.mjs --body bodies/00-example-body.svg --out ../_PREVIEW-00.svg --profile ../brand-profile.example.json --formats png-masthead

# ship exactly the formats you picked
node build.mjs --body bodies/NN-name-body.svg --out ../NN-name.svg --profile ../brand-profile.json --formats svg-masthead,png-plain
```

On Windows there is a `build.ps1` wrapper (`-Body`, `-Out`, `-Profile`, `-Formats`). Inside Claude
Code, run builds with the shell tool's `dangerouslyDisableSandbox: true`. The headless browser
writes the PNG from a child process the sandbox would otherwise block. That is the harness sandbox,
not the OS, and it applies everywhere.

## Repo layout

```text
brand-diagrams/
├─ .claude-plugin/
│  ├─ plugin.json            # plugin manifest
│  └─ marketplace.json       # marketplace manifest (single-plugin repo)
├─ README.md                 # this file
└─ skills/
   └─ draw/
      ├─ SKILL.md            # the skill: inputs, gates, jobs, review loop
      ├─ REFERENCE.md        # icon/marker/class inventory + colour grammar
      ├─ CHECKLIST.md        # the pass/fail audit rubric scored against the PNG
      ├─ brand-profile.schema.json
      ├─ brand-profile.example.json
      └─ _pipeline/
         ├─ build.mjs        # cross-platform build + render (Node stdlib)
         ├─ build.ps1        # thin Windows wrapper for build.mjs
         ├─ SPEC.md          # exact geometry tokens
         ├─ assets/          # brand defs.svg + logo.b64.txt (+ how-to)
         └─ bodies/          # authored body fragments (00-example included)
```

## How it stays honest

It does not trust the SVG source. It reads the rendered PNG as an image and scores it against
`CHECKLIST.md` (no-cross routing, content-sized cards, even pitch, label collisions, sequence
fragment overlaps, and the rest), looping build, render, re-check until a full pass is clean. The
two types have their own grammars and rubrics. Your first clean box figure and first clean sequence
figure become the gold references everything later is matched against.

## License

MIT, see [`LICENSE`](LICENSE). If you publish, ship only the neutral asset skeleton. Keep
proprietary logos and icon sets in a git-ignored local copy and point `brand-profile.json` at them
(see `.gitignore` and `_pipeline/assets/README.md`).
