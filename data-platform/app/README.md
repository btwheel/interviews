# Data Platform Engineer interview prep

A study portal for data platform roles: roadmap, lessons with mastery checks, code labs, algorithm challenges, a work simulator, an interview center and a glossary.

## Run

```bash
npm install
npm run dev
```

`npm run build` type-checks and builds to `dist/` (static, `base: './'`).

## What runs where

- SQL lab: real PostgreSQL in the browser (PGlite), seeded from `src/content/sqlSeed.ts`. Each query runs in a transaction that is rolled back.
- Algorithm challenges: TypeScript, stripped with sucrase and run in a Web Worker with a 4 s limit.
- Code labs (Kafka, Debezium, Spring, Kubernetes, gRPC...): run locally with Docker, a JDK and kind; the app shows the files, steps and expected output but does not execute them.
- Interview center: offline rubric scoring; optional grading by Claude with your own Anthropic API key, stored in localStorage.

Progress lives in localStorage (`data-platform-progress-v1`) behind the `ProgressRepository` interface in `src/store/progress.tsx`. Export and import are on the Notes page.
