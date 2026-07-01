# Driftpay — platform design (sample source document)

> This is the **input** the diagram skill consumes — a worked example of the "give it the full
> technical doc + Mermaid" contract. The two figures in this folder
> (`01-system-architecture`, `02-payment-authorization`) were derived from *this* document.
> It is fictional, for demonstration only.

## 1. Overview

Driftpay is an embedded money-movement platform: merchants take card payments through our SDK,
we score and route them, post a double-entry ledger record, and settle through card-network
partners. This document defines the components, the **trust zones** they live in, who **builds**
each one, and the **data-flow channels** between them — everything a system diagram needs.

## 2. Trust zones

The system is organised into three zones with distinct trust levels and ownership. **They are
deliberately separated** — the diagram should make the boundary between them legible at a glance.

| Zone | Trust | Contents |
|---|---|---|
| **Clients** | Untrusted edge | Merchant-side surfaces that originate charges. All traffic is untrusted until it clears the platform boundary. |
| **Platform** | Trusted core | Our services + managed/vendor components that process a charge. This is where Driftpay's proprietary IP lives. |
| **Data & Partners** | Mixed (internal stores + external partners) | Persistence and the external networks we settle/verify through. |

## 3. Components

"Built by Driftpay" = our proprietary IP, marked first-party in diagrams (badge + accent). The
**Payments orchestrator** and **Ledger engine** are the two services we own end-to-end; the
gateway is a managed component and fraud scoring is a vendor, so they are **not** first-party.

| Component | Zone | Built by | Role | Icon |
|---|---|---|---|---|
| Merchant app | Clients | Merchant (SDK) | iOS / Android SDK that initiates a charge | smartphone |
| Web checkout | Clients | Driftpay (hosted) | Hosted card fields for web | globe |
| API gateway | Platform | Managed | TLS termination, WAF, authn | server |
| **Payments orchestrator** | Platform | **Driftpay** | Routes a charge: score → authorize → record | route |
| **Ledger engine** | Platform | **Driftpay** | Double-entry ledger; the system of record | cpu |
| Fraud scoring | Platform | Vendor | Risk model scoring each transaction | scan-search |
| PSP connector | Data & Partners | Partner | Card-network / acquirer settlement | credit-card |
| Event bus | Data & Partners | Internal | Kafka topic for downstream events | layers |
| Postgres | Data & Partners | Internal | Ledger store | database |
| KYC provider | Data & Partners | Partner | Identity / sanctions verification | badge-check |

## 4. Data-flow channels (connector grammar)

Every connector carries one **meaning**, colour-coded:

| Channel | Colour / style | Used for |
|---|---|---|
| Clean client traffic | green, solid | Client → gateway, after edge checks pass |
| Control / API | cyan, solid | Orchestrator → internal services and the event bus |
| Ledger read/write | slate, **double-headed** | Ledger engine ↔ Postgres (one bidirectional connector) |
| Partner / external | amber, dashed | Orchestrator → PSP (settlement); Fraud → KYC |

### Figure 01 — system architecture (Mermaid source)

```mermaid
flowchart LR
  subgraph clients[Clients]
    merchant[Merchant app]
    web[Web checkout]
  end
  subgraph platform[Platform]
    gw[API gateway]
    orch[Payments orchestrator]:::fp
    ledger[Ledger engine]:::fp
    fraud[Fraud scoring]
  end
  subgraph data[Data & Partners]
    psp[PSP connector]
    bus[Event bus]
    pg[(Postgres)]
    kyc[KYC provider]
  end
  merchant -->|clean| gw
  web -->|clean| gw
  orch -->|settle| psp
  orch --> bus
  ledger <-->|read/write| pg
  fraud --> kyc
  classDef fp stroke-width:2px
```

> Note for the diagram: intra-platform calls (gateway → orchestrator → ledger/fraud) are implied
> by the Platform grouping and are not drawn as separate connectors.

## 5. Payment authorization flow

A single `POST /charge` is scored, authorized (with bounded retry against the PSP), recorded in
the ledger, and acknowledged. Message types map to the **sequence** grammar (API call / return /
ledger write / partner call).

1. **Merchant app → Orchestrator** — `POST /charge` *(API call)*
2. **Orchestrator → Fraud scoring** — `score(txn)` *(API call)*
3. **Fraud scoring → Orchestrator** — `risk = low` *(return)*
4. **Orchestrator → PSP connector** — `authorize` *(partner call)* — inside a **loop: retry ≤ 3**
5. **PSP connector → Orchestrator** — `approved` *(return)*
6. **Orchestrator → Ledger engine** — `post entry` *(ledger write)*
7. **Ledger engine → Orchestrator** — `committed` *(return)*
8. **Orchestrator → Merchant app** — `201 created` *(return)*

### Figure 02 — payment authorization (Mermaid source)

```mermaid
sequenceDiagram
  participant M as Merchant app
  participant O as Orchestrator
  participant F as Fraud scoring
  participant P as PSP connector
  participant L as Ledger engine
  M->>O: POST /charge
  O->>F: score(txn)
  F-->>O: risk = low
  loop retry ≤ 3
    O->>P: authorize
    P-->>O: approved
  end
  O->>L: post entry
  L-->>O: committed
  O-->>M: 201 created
```
