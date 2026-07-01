# Diagram coverage

What this thing can draw today, and what I'd like it to draw next. If you want one of the
missing types, PRs welcome. Open an issue first if it's a big one so we don't duplicate work.

## What works now

Two types:

- **Box-and-connector**. Zones, cards, colour-coded orthogonal connectors, legend.
- **Sequence**. Lifelines, activation bars, numbered steps, loop/alt fragments.

A few named diagram types are really just the box type with the right inputs, so I don't count
them as gaps:

- **Deployment / infra topology**. Zones become regions or VPCs, cards become nodes.
- **C4 context and container**. The box type already is a container view. A person/external-system
  preset would be nice but the visuals work.
- **Network diagrams, simple data-flow**. Box-and-connector with the right grammar.

## What I want next

Roughly in the order I'd build them.

### State diagrams

The one I miss most. Entity lifecycles (`created -> authorized -> captured -> settled`), order
states, job states. I don't need them yet today! Needs rounded state nodes, a start dot, a ringed end dot,
labelled transitions, self-loops. Mostly reuses the box engine, so it's not a huge lift.

### ERDs

Anything with a data model wants one. Tables with typed fields and crow's-foot cardinality.
Bigger job: new table/field primitive, crow's-foot markers, its own routing rules. Don't expect
to reuse much of the box type beyond the frame.

### Flowcharts with decisions

The box type almost does this, but it has no decision diamond and no yes/no branch labels, so
logic flows come out wrong. Add the diamond and terminator shapes plus a branch-label convention
and you're most of the way there.

### Swimlanes

Process across actor lanes. Good for runbooks. Needs a lane layout and cross-lane routing, so
it's closer to ERD-sized than state-sized.

## Probably not, unless someone needs it

- **UML class diagrams**. Niche outside SDK docs.
- **Gantt / timeline / roadmap**. Time-axis layout, different from everything here.
- **Trees / org charts / sitemaps**. A tree layout pass over the box primitives would do it.
- **Mind maps**. Rarely in real docs.

## If you're adding a type

Follow the two that exist. Each one is: a colour/shape grammar in the brand profile, a section in
`REFERENCE.md`, a rubric block in `CHECKLIST.md`, and one gold-reference figure to copy from.
