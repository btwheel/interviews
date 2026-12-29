# Levels and sectors

Every role track adapts to two choices the reader makes: a level (junior, mid, senior) and a sector. Both change the content, not only a label. The general module lesson stays the shared base; levels and sectors add to it.

`ai-fluency` uses levels, but not sectors: it is written for every profession.

## Levels

| Level | What the interview tests | A strong answer |
| --- | --- | --- |
| Junior | Correct fundamentals, reading and fixing code, learning speed | Explains the mechanism, asks a good question, checks AI output against a known rule |
| Mid | Owning a feature from start to finish | Picks between options for a stated reason, handles failure states, measures the result |
| Senior | Ambiguity, systems, influence | Frames the problem, sets budgets and guardrails, plans the migration, knows the cost and what would change the decision |

Each module has a file `<id>.levels.json` with the keys `junior`, `mid` and `senior`. Each level holds:

- `bar`: one sentence, what is enough at this level.
- `know`: 4 to 6 full claims. A higher level adds new claims and never repeats a lower one.
- `task`: one realistic interview task.
- `strong`: what a strong response to that task contains, 60 to 120 words.
- `trap`: the mistake that makes a candidate look one level lower.

The key `questions` adds what is missing, so that each module has at least 2 questions per level.

The senior layer must reach real depth. For frontend performance that means, for example: field data against lab data, the parts of LCP and INP, long tasks and yielding, hydration cost, bundle analysis, a budget enforced in CI, memory leaks, and attributing a regression to a release. If a senior engineer would learn nothing from the section, it is not finished.

## Sectors

One file per sector in `<track>/content/sectors/<id>.json`.

### Frontend

| Id | Must cover |
| --- | --- |
| `saas` | Dense tables and virtualisation, roles and permissions in the UI, multi-tenant theming, collaborative editing, long-lived sessions, feature flags |
| `fintech` | Money as minor units or decimals and never floats, idempotent submission, pending and failed states, strong customer authentication, hosted card fields and PCI DSS scope, audit trails, live prices |
| `embedded` | Interfaces on devices and kiosks: tight memory and CPU, old browser engines, offline work, hardware bridges, touch and remote input, watchdog recovery, staged updates |
| `commerce` | Core Web Vitals on product pages, search and filters, cart consistency, checkout, SEO, image delivery, experiments without layout shift |
| `health` | Personal health data, consent, accessibility as a requirement, error prevention in forms, audit, clear display of units and risk |
| `media` | Video playback and adaptive streaming, feeds, realtime updates, large lists, moderation states |
| `ai-products` | Streaming output, tool approval, citations, untrusted model output, latency, feedback capture |
| `devtools` | Editors, logs and traces in the browser, large data, keyboard-first use, documentation as product |

### Backend

| Id | Must cover |
| --- | --- |
| `saas` | Tenant isolation, noisy neighbours, authorisation models, usage billing, webhooks, data export and deletion |
| `fintech` | Double-entry ledgers, idempotency, reconciliation, exactly-once effects over at-least-once delivery, audit, PCI DSS scope, fraud checks |
| `embedded` | Device fleets: MQTT, intermittent links, device identity, telemetry ingestion, over-the-air updates with rollback, clock drift |
| `commerce` | Inventory reservation, overselling, peak events, search indexing, order state machines, payment webhooks |
| `health` | Access control and audit, encryption, retention, interoperability with HL7 FHIR, tenant and region boundaries |
| `media` | Fan-out, object storage and CDN, transcoding pipelines, ranking inputs, abuse limits |
| `ai-products` | Model gateway, retrieval, evals, quotas and cost per tenant, prompt injection, fallbacks |
| `devtools` | Public API stability, rate limits, multi-region control planes, high-volume ingestion, SLAs |

### Fields

- `id`, `title`, `summary`.
- `different`: 4 to 6 ways the work differs from a general product, each with its consequence for the code.
- `rules`: laws and standards that matter, each with a link to the primary source and one sentence on what it changes for an engineer. State the region. This is study material, not legal advice.
- `keywords`: 10 to 14, same shape as in a module.
- `modules`: 5 to 8 entries of `{ id, twist }`, how this sector changes that module.
- `scenarios`: one per level: `{ level, prompt, strong, followups }`.
- `design`: one system design case with requirements, key decisions, failure modes and trade-offs.
- `ai`: `{ allowed, never, prompt, verify }`: where AI helps in this sector, which data must never go into a prompt, one full prompt, and how to prove the result.
- `questions`: 6, two per level.
- `resources`: 4 to 6 primary sources.

## Interface

- Ask for role, level and sector once, in one short step with defaults (mid, SaaS). Keep the choice visible in the header and changeable from every page.
- Put the choice in the URL so that a link opens the same view.
- Changing level or sector keeps the reader on the same module and at the same scroll position. Only the parts that change cross-fade, in about 200 ms, with no layout jump. With reduced motion the swap is instant.
- Mark what the choice changed: a "Senior" or "Fintech" label on the added part.
- Show the chosen level first and keep the others one tap away. Never hide content without saying so.
- One primary action per screen: continue the next step. Navigation has at most five entries; everything else is reached from the module.
- Moving between modules shows previous and next in roadmap order, and progress is kept per level.

## Quality bar

1. Bulk drafts may come from a small model. A stronger model or a person must review every senior layer, every sector file and every rule before release.
2. The review looks for wrong facts, claims without a mechanism, repetition across levels, and advice that would fit any sector unchanged.
3. Test for a sector file: replace the sector name with another one. If the text still reads true, rewrite it.
4. The job sample says little about some sectors and levels. Say so instead of presenting thin numbers as a trend.
