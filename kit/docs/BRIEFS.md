# Module briefs

What each module must cover. `performance` is the finished model.

## frontend

- `role-and-loop`: what a frontend loop looks like now; what job posts really ask (ownership, React, TypeScript, performance, AI fluency); how to read a post and map each line to evidence; telling a project story with numbers; asking whether AI is allowed.
- `browser-network`: URL to pixels: DNS, TCP/TLS, HTTP/2 and HTTP/3, caching headers, parsing, CSSOM, layout, paint, composite; render-blocking resources; CORS as a browser rule.
- `javascript-runtime`: event loop, microtasks and tasks, closures, `this`, promises, async error handling, cancellation with AbortController, memory leaks, debounce and throttle.
- `typescript`: structural typing, narrowing, `unknown` and `any`, generics, discriminated unions, `satisfies`, types at runtime boundaries with schema validation, why types vanish at runtime.
- `react-model`: render and commit, state as a snapshot, keys and identity, effects and when not to use one, refs, composition, context cost, concurrent features (transitions), error boundaries, React Compiler.
- `state-data`: local, URL, server and global state; server-state caching (stale-while-revalidate, invalidation), optimistic updates and rollback, race conditions, pagination, forms, normalisation.
- `rendering-strategies`: CSR, SSR, SSG, ISR, streaming, Server Components, hydration and hydration mismatch, islands, cache levels, how to pick per route.
- `css-design-systems`: cascade, layers, specificity, flex and grid, container queries, tokens, theming, component API design, variants, versioning a design system, visual regression.
- `accessibility`: semantic HTML first, accessible name, focus management, keyboard patterns, live regions, contrast, WCAG 2.2 levels, screen reader testing, what automated tools miss.
- `security`: XSS and contexts, CSP, CSRF and SameSite, token storage trade-offs, OAuth with PKCE in a browser app, dependency supply chain, clickjacking, third-party scripts.
- `testing`: what to test at which level, testing by user behaviour, Testing Library, Playwright, mocking at the network, flaky tests, contract with the backend, tests as the check on AI-written code.
- `llm-interfaces`: building AI features in the UI: streaming tokens over SSE, cancel and retry, partial Markdown rendering, tool-call states, latency perception, citations, errors and refusals, untrusted model output, human approval, feedback capture.
- `system-design`: a frontend system design round step by step: requirements, API and data model, component boundaries, state, performance, accessibility, failure; worked example of a news feed or an autocomplete.
- `design-judgment`: product and design judgement for engineers: hierarchy, spacing, states (empty, loading, error, partial), copy, critique of an AI-generated screen, giving design direction in words, when to push back on a design.

## backend

- `role-and-loop`: what a backend loop looks like now; what job posts really ask (ownership, reliability, scalability, security, observability, distributed systems, on-call); reading a post; an incident story and a design story with numbers; asking whether AI is allowed.
- `runtime-concurrency`: processes, threads, event loops, async I/O, goroutines as an example, races, locks, deadlock, pools and Little's law, CPU-bound and I/O-bound, timeouts and cancellation.
- `api-design`: REST resources and status codes, idempotency keys, pagination (offset and cursor), versioning and compatibility, errors (RFC 9457), rate limits, webhooks, when gRPC or GraphQL fits, OpenAPI as a contract.
- `data-modeling`: relational modelling, normalisation and deliberate denormalisation, constraints as guarantees, choosing SQL, document, key-value, column or search stores by access pattern, safe online migrations (expand and contract).
- `indexes-transactions`: B-tree indexes, composite order, covering indexes, reading EXPLAIN ANALYZE, N+1, ACID, isolation levels and anomalies, locks, optimistic concurrency, connection pools.
- `caching`: cache-aside, write-through, TTL, invalidation, stampede and coalescing, hot keys, HTTP and CDN caching, eviction, consistency limits, when not to cache.
- `queues-events`: queue or log, at-least-once delivery, idempotent consumers, ordering and partitions, retries with backoff and jitter, dead-letter queues, transactional outbox, backpressure, event schema evolution.
- `distributed-systems`: partial failure, CAP stated correctly, consistency models, replication lag, partitioning and rebalancing, quorums, consensus at the level needed, clocks, sagas, distributed locks and fencing.
- `reliability`: SLI, SLO and error budgets, timeouts, retries and retry storms, circuit breakers, bulkheads, load shedding, graceful degradation, capacity, disaster recovery (RPO, RTO).
- `observability-incidents`: logs, metrics, traces, OpenTelemetry, cardinality, RED and USE, alerts on symptoms, on-call, running an incident, blameless postmortems.
- `security`: authentication and authorisation, sessions and JWT trade-offs, OAuth 2.0 and OIDC, broken object-level authorisation, injection, SSRF, secrets, encryption, least privilege, audit logs.
- `cloud-delivery`: containers, Kubernetes objects and probes, requests and limits, infrastructure as code, CI/CD, blue-green, canary, feature flags, rollbacks, twelve-factor config, cost.
- `testing`: unit, integration with real dependencies (Testcontainers), contract tests, load tests, test data, flaky tests, testing migrations, tests as the check on AI-written code.
- `llm-backends`: LLM features on the server: model gateway, streaming, structured output, tool calls, retrieval (embeddings, chunking, hybrid search), evals, prompt injection, cost and latency control, caching, fallbacks, observability.
- `system-design`: a system design round step by step: requirements, estimates, API, data, high-level design, deep dives, failure and trade-offs; worked example of a URL shortener, a rate limiter or a notification service.

## ai-fluency

This track is for any profession that applies for knowledge work: engineers, product managers, analysts, marketers, designers, lawyers, operations. Spread the examples over these fields. Do not assume that the reader writes code; code appears only in short, readable blocks.

- `what-changed`: how interviews changed; formats today (AI banned, AI allowed, AI required, take-home with AI, live review of AI output); Canva expects candidates to use AI tools in technical interviews; Meta and Google run AI-assisted coding rounds; some companies still ban real-time AI, so ask; what is scored: framing, context, judgement, verification, explanation.
- `how-models-work`: tokens, context window, sampling, training cutoff, hallucination, why the same prompt gives different answers, reasoning models, multimodal input, what models are bad at; only what a user of the tool needs.
- `prompt-anatomy`: goal, context, constraints, examples, output format, success check; delimiters; roles and when they do nothing; asking for questions first; few-shot; iterating on one variable; the same task as weak, better and strong prompt.
- `context-engineering`: choosing what the model sees; source documents, glossaries, examples of good work; context rot in long sessions; summaries and handoffs; project instruction files (AGENTS.md, CLAUDE.md); retrieval in plain words; confidential data.
- `plan-and-decompose`: turning a vague request into a spec; asking questions first; plan before output; small steps with checkpoints; acceptance criteria; spec-driven work; when to delegate and when to do it by hand.
- `research-and-sources`: using AI to learn a new domain fast; building the keyword map of a field; primary sources; checking citations; triangulation; knowing how deep to go; reading a job post with AI without inventing experience.
- `tools-and-agents`: chat, assistant with tools, agent; the agent loop; MCP in plain words; permissions and sandboxing; parallel agents; when an agent is the wrong tool; supervising long tasks.
- `skills-and-playbooks`: Agent Skills (a folder with SKILL.md), progressive disclosure, writing a description that triggers, turning a repeated task into a skill, prompts or skills or MCP, reviewing a third-party skill before use; worked example from a non-coding job.
- `verification`: checking AI output: claims, numbers, sources, logic, code; verification plans by risk; independent checks; automation bias; reviewing a diff or a report; saying "I do not know"; owning the result.
- `evals-and-iteration`: how to know that a prompt or workflow is good: small test sets, rubrics, pass or fail checks, model as judge and its limits, comparing versions, regression, cost and time.
- `safety-and-policy`: confidential and personal data, prompt injection through documents and web pages, copyright and licences, bias, disclosure, company policy, honest use in an interview.
- `live-round`: running a 60-minute interview with AI: the first five minutes, thinking aloud, what to delegate, when to stop prompting, time plan, recovering from a bad answer, the last ten minutes, a full example for an engineer and one for a non-engineer.
