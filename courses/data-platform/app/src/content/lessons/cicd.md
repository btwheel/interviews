> [!SUMMARY] In 60 seconds
>
> - A pipeline is a series of checks. Each check should show one cause when it fails.
> - Build the artifact once. Move its digest through Git. Do not rebuild it for each environment.
> - Integration tests run on real PostgreSQL with the same major version as production.
> - Schema changes ship in three steps: expand, migrate, then contract. Each step is its own release.
> - Data tests return violation counts and fail on any violation. Contract tests catch breaking schema changes.
> - A rollback is a revert commit. A contract migration can stop the old code from running.

## Overview

A CI/CD pipeline turns a commit into a tested, versioned artifact. A commit is one saved change in Git. An artifact is the built package, such as a container image. Then the pipeline moves that artifact through each environment. For a data platform, the pipeline has extra steps. It must run database tests on real PostgreSQL. It must check SQL transforms. It must check that a published table still has the columns that consumers use. Consumers are the dashboards and jobs that read the table. It must apply schema migrations without stopping readers and writers.

This lesson covers the stages of a pipeline. It covers integration tests with Testcontainers. Testcontainers starts a Docker container for a test. It covers the expand and contract method for schema changes. It covers GitOps promotion from staging to production. It covers data pipeline checks written in SQL. It covers rollback. The examples use GitHub Actions, TypeScript and SQL.

## Engineering context

Consider a settlement table. It records how each trade is paid out. The team needs to add a `settlement_currency` column. Then it must fill that column for existing rows, which is called a backfill. Then it must make the column required. Three things can go wrong:

- The migration takes an exclusive lock on a table. An exclusive lock stops other queries from using the table. The order API writes to that table every second. Requests wait in a queue. Timeouts appear. The on-call engineer gets an alert during market hours.
- The new code deploys before the migration. It reads a column that does not exist yet. Every settlement fails.
- The migration runs. But a daily aggregate drops rows, because a join key became null. A join key is the column that matches two tables. No test catches it. The report is wrong for a week.

A good pipeline prevents each of these. It runs integration tests against a real database. It deploys schema changes in a backward-compatible order. That means old and new code both still work. It checks the data after the transform, not only the code before it. A transform changes data from one form into another.

## Technical deep dive

### Pipeline stages

A pipeline is a series of gates. A gate is a check that must pass before the next step. Each stage should be fast, so engineers do not skip it. Each failure should point to one cause.

| Stage | Purpose | Typical duration | Failure means |
|---|---|---|---|
| Lint and typecheck | Find syntax and type errors | Under 1 min | Code or config is broken |
| Unit tests | Check logic with no I/O, such as no database or network | 1 to 3 min | Logic changed in a way a test catches |
| Integration tests | Check SQL, queues and HTTP with real dependencies | 3 to 10 min | Behaviour depends on a dependency |
| Build and scan | Produce an immutable image and check it for known vulnerabilities | 2 to 5 min | Image is not safe or cannot be built |
| Deploy to staging | Run the same artifact in a production-like environment | Minutes | Config or environment differs from the test |
| Promote to production | Change the desired state for production | Minutes | Approval or policy gate failed |
| Verify and roll back | Watch SLIs after the change and revert if they get worse | Minutes to hours | Behaviour in production differs from staging |

> [!ANALOGY] Think of it like
>
> Think of airport security lanes. Each lane checks one thing. It stops the line at the first failure, so the cause is easy to find. The analogy breaks because a bag can be screened again. A built artifact should never be rebuilt for another environment.

The most important rule is that the artifact is built once and promoted. If you rebuild for each environment, production runs code that was never tested. Promote the image digest, not the tag. A digest is a fixed fingerprint of one image. A tag is a name, and a tag can move.

> [!KEY] Key idea
>
> Build once, and promote the digest through Git. Keep each stage fast enough that engineers do not bypass it.

### Integration tests with Testcontainers

Testcontainers starts a real service, such as PostgreSQL, in a Docker container. It runs for the length of one test. The test connects to a random port. It runs on the same engine as production. This catches problems that a mock cannot. A mock is a fake stand-in for a real service. Examples of what a mock misses: a missing index that changes the query plan, a `CHECK` constraint that rejects a value, a `NOT NULL` column without a default, or a SQL dialect difference. A dialect is a version of SQL with its own small rules. A query plan is the steps the database uses to run a query.

> [!WARNING] Watch out
>
> A mocked database can pass where PostgreSQL fails. Plans, constraints and SQL dialects differ. A green mock test, which means a passing one, proves nothing about the real migration.

> [!ANALOGY] Think of it like
>
> Think of a dress rehearsal in the real theatre, not in a mock-up hall. Problems that only appear on the real stage show up in the rehearsal. The analogy breaks because a container is disposable. A rehearsal here costs seconds, not a day.

The cost is startup time. It is usually a few seconds for PostgreSQL. Share one container per test file, not one per test. Run migrations once in `beforeAll`. `beforeAll` is code that runs once before the tests in a file. Give each test its own schema or transaction when tests write data. A schema is a named group of tables. A transaction is a group of changes that succeed or fail together.

> [!KEY] Key idea
>
> Test against the same engine and major version as production. Mocks hide differences in plans, constraints and dialects.

### Schema migrations: expand and contract

A schema change is backward-compatible when the old code and the new code both still work with it. Expand and contract makes such changes in three releases.

| Phase | Schema change | Code change |
|---|---|---|
| Expand | Add the new nullable column and its index. Nullable means empty values are allowed. | Read and write both. Accept empty values (null). |
| Migrate | Backfill existing rows in batches | None |
| Contract | Make the column required, then drop the old column | Remove the old read path |

> [!ANALOGY] Think of it like
>
> Think of renovating a bridge while traffic keeps moving. Build the new lane next to the old one. Move the cars across. Close the old lane only when it is empty. The analogy breaks because a database column cannot be closed to traffic while readers still query it.

Each phase deploys separately. The expand migration must be safe for the old code. The old code ignores the new column. The contract migration runs only after every reader and writer uses the new column. The order matters. If you deploy the contract before the old code is gone, the old code breaks. If you deploy new code before the expand, it breaks at once.

```mermaid
flowchart LR
  A["Expand release adds nullable column"] --> B["Migrate backfills in batches"]
  B --> C["Contract release makes it required"]
```

*Each phase ships as its own release, so old and new code overlap safely.*

> [!WARNING] Watch out
>
> A contract step shipped in the same release as the code change removes the rollback path. The old pods still read the column. A pod is one running copy of the app.

PostgreSQL details matter here. `ALTER TABLE ... ADD COLUMN` without a default is a metadata change. It takes a short lock. `CREATE INDEX CONCURRENTLY` avoids blocking writes. But it cannot run inside a transaction block. So the migration tool must run it outside one. Since PostgreSQL 12, `SET NOT NULL` skips the full table scan. A full table scan reads every row. It skips the scan when a validated `CHECK (col IS NOT NULL)` constraint already exists. That is why the contract phase adds the check as `NOT VALID`. Then it validates the check. Then it sets the column as required.

> [!KEY] Key idea
>
> Each schema phase is backward-compatible on its own: expand first, then migrate, then contract, in separate releases.

### GitOps promotion

GitOps keeps the desired state of each environment in Git. Desired state means how the system should look. A pipeline does not run `kubectl apply` against production. That command sends a change straight to the cluster. Instead, the pipeline changes a file in Git. A controller, such as ArgoCD, makes the cluster match that file. Promotion is a commit that changes the image digest in the production values file. Usually a second person reviews it in a pull request.

> [!INTERVIEW] In the interview
>
> Expect a question on how a change reaches production safely. A strong answer names one artifact, built once. It names a reviewed promotion commit that pins the digest that passed staging. It names a revert path. It also says that data checks gate the promotion, not only unit tests.

Two details matter in interviews. First, `automated` sync with `prune` and `selfHeal` keeps the cluster from drifting. Sync means ArgoCD applies Git to the cluster. Many teams still require a manual sync for production, so a human confirms each release. Second, the promotion commit should reference the same digest that passed staging. If the digest differs, the test evidence no longer applies.

> [!KEY] Key idea
>
> Promotion is a reviewed commit. It names the digest that passed staging. A different digest carries none of that evidence.

### Data pipeline CI

A data pipeline needs two kinds of test that a service does not. The first is a data test. It is an SQL query that returns the number of rule violations. That number must be zero. The second is a contract test. It checks that the columns, types and nullability of a published table match what consumers expect. Nullability means whether empty values are allowed. A data test runs on seeded data in a Testcontainers PostgreSQL database. Seeded data is fixed sample data that is loaded before the test. A contract test compares the current schema with a committed file. So a change shows up in a pull request before it breaks a dashboard.

Data tests catch logic errors, such as duplicates or null keys. Contract tests catch breaking schema changes. Neither proves that the business numbers are right. That needs a reconciliation against the source. A reconciliation compares two sets of numbers to check they match. It is a production check, not a unit test.

> [!KEY] Key idea
>
> Data tests return violation counts and fail on any violation. Contract tests catch breaking schema changes before a dashboard does.

### Rollback

A rollback restores the last known good state. In GitOps, the simplest rollback is a revert commit. A revert commit undoes an earlier commit by adding a new one. Run `git revert` on the promotion commit. Push it. Then let ArgoCD sync. This keeps the history honest. It works without cluster access. A rollback is not always possible. If a migration dropped a column, the old code cannot run. So the contract phase must wait until the rollback window has passed. The rollback window is the time when a rollback is still safe. This is the main reason to separate expand, migrate and contract into different releases.

```mermaid
flowchart LR
  A["Bad release detected"] --> B["Revert promotion commit"]
  B --> C["ArgoCD syncs previous digest"]
  C --> D{"Health restored?"}
  D -->|"yes"| E["Done"]
  D -->|"no"| F["Escalate to the owner"]
```

*The revert is a Git commit, so the history shows what was rolled back.*

> [!KEY] Key idea
>
> A revert commit is the simplest rollback. But a contract migration can make the old code impossible to restore, so delay it.

## Architecture

```mermaid
flowchart LR
  Commit[Commit to pull request] --> Lint[Lint and typecheck]
  Lint --> Unit[Unit tests]
  Unit --> Integ[Integration tests with Testcontainers]
  Integ --> Build[Build image and push digest]
  Build --> Stg[Staging values bump in Git]
  Stg --> Sync1[ArgoCD syncs staging]
  Sync1 --> Check[SLI and data checks pass]
  Check --> Prod[Promotion pull request for prod]
  Prod --> Sync2[ArgoCD syncs production]
```

- The lint and test stages run on every pull request. A failure there blocks the merge. The build job runs only on the main branch.
- The image is pushed once. Its digest is what staging and production run.
- Staging is promoted by a Git commit. No script calls the cluster directly.
- The check after staging is where data tests and SLI checks decide whether promotion continues. An SLI is a service health measure, such as error rate.
- Production promotion is another Git commit, with review. So the audit trail lives in the repository.

## Code walkthrough

The workflow below runs tests on every pull request. It builds an image on the main branch. The image is pushed with its digest. The promotion step uses that digest.

```yaml
name: ci
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npm run test:integration
  build:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-24.04
    permissions:
      contents: read
      packages: write
    outputs:
      digest: ${{ steps.push.outputs.digest }}
    steps:
      - uses: actions/checkout@v4
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v6
        id: push
        with:
          push: true
          tags: ghcr.io/example/orders-api:${{ github.sha }}
```

- `permissions` at the top is read-only. The build job adds `packages: write` only where it pushes.
- `needs: test` blocks the build when any test fails.
- The `if` runs the build only on the main branch. So pull requests never publish images.
- The job output `digest` gives the image digest to a later promotion job. So the same artifact moves forward.
- `timeout-minutes` stops a hung integration test from holding a runner for hours. A runner is the machine that runs the job. Hung means stuck.

The integration test starts PostgreSQL, applies the migrations, and checks the expand phase.

```ts
import { describe, it, beforeAll, afterAll, expect } from 'vitest';
import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { Client } from 'pg';
import { applyMigrations } from '../src/migrate';

describe('settlement schema', () => {
  let container: StartedPostgreSqlContainer;
  let client: Client;

  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:16-alpine').start();
    client = new Client({ connectionString: container.getConnectionUri() });
    await client.connect();
    await applyMigrations(client);
  }, 120_000);

  afterAll(async () => {
    await client?.end();
    await container?.stop();
  });

  it('keeps settlement_currency nullable during expand', async () => {
    const { rows } = await client.query(
      `SELECT is_nullable FROM information_schema.columns
       WHERE table_name = 'orders' AND column_name = 'settlement_currency'`,
    );
    expect(rows[0]?.is_nullable).toBe('YES');
  });
});
```

- The container uses the same major version as production, `postgres:16-alpine` here. A test on another version can pass while production fails.
- `beforeAll` has a 120-second timeout. The first image pull can be slow on a new runner.
- `afterAll` stops the container even when a test fails. So the runner is not left with orphan containers. An orphan container is a leftover that nothing stops.
- `applyMigrations` is the project's helper. It runs the migration files in order. It is assumed here.
- The assertion checks the catalogue, not the application code. The catalogue is PostgreSQL's own table of schema facts. So the test fails if a migration makes the column required too early.

The expand migration adds the column without a default that causes a heavy lock. It builds the index without blocking writes.

```sql
-- 20261201_01_expand_settlement_currency.sql
ALTER TABLE orders ADD COLUMN settlement_currency text;
CREATE INDEX CONCURRENTLY IF NOT EXISTS orders_settlement_currency_idx
  ON orders (settlement_currency);
```

- The column is nullable. So the old code, which never writes it, keeps working.
- `CREATE INDEX CONCURRENTLY` must run outside a transaction. Configure the migration tool to run this file without a transaction wrapper. A wrapper is the BEGIN and COMMIT lines that a tool adds around a file.

The backfill runs in batches. So each transaction is short, and locks are brief.

```sql
UPDATE orders
SET settlement_currency = 'USD'
WHERE id IN (
  SELECT id
  FROM orders
  WHERE settlement_currency IS NULL
  ORDER BY id
  LIMIT 5000
);
```

Run this in a loop from a job until it updates zero rows. The value `'USD'` is an example. The real value comes from a source table, and the backfill must use that value.

The contract migration makes the column required only after the batches finish and every writer sets it.

```sql
ALTER TABLE orders
  ADD CONSTRAINT orders_settlement_currency_not_null
  CHECK (settlement_currency IS NOT NULL) NOT VALID;
ALTER TABLE orders VALIDATE CONSTRAINT orders_settlement_currency_not_null;
ALTER TABLE orders ALTER COLUMN settlement_currency SET NOT NULL;
ALTER TABLE orders DROP CONSTRAINT orders_settlement_currency_not_null;
```

- `NOT VALID` adds the constraint without scanning the table. `VALIDATE` scans the table while still allowing writes at the same time.
- `SET NOT NULL` uses the validated check to skip its own full scan.
- The temporary constraint is dropped after the column is required. So the schema has one rule, not two.

A data test runs after the transform. It fails the pipeline when a rule is broken:

```sql
SELECT 'null_instrument' AS check_name, count(*) AS violations
FROM curated.trades
WHERE instrument_id IS NULL
UNION ALL
SELECT 'duplicate_trade_id', count(*)
FROM (
  SELECT trade_id
  FROM curated.trades
  GROUP BY trade_id
  HAVING count(*) > 1
) d;
```

```mermaid
flowchart TD
  A["Load seeded rows"] --> B["Run rule queries"]
  B --> C{"Any violations?"}
  C -->|"yes"| D["Fail pipeline with check name"]
  C -->|"no"| E["Pass"]
```

*A failed check names the rule that broke.*

The CI step loads seeded rows into a Testcontainers database. It fails when any row has `violations > 0`. Every check has a name. So the failure message says what broke.

The promotion of production is a Git change. An ArgoCD Application applies it:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: orders-api-prod
  namespace: argocd
spec:
  project: payments
  source:
    repoURL: https://github.com/example/platform-gitops.git
    targetRevision: main
    path: envs/prod/orders-api
  destination:
    server: https://kubernetes.default.svc
    namespace: payments
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
```

Promotion edits `envs/prod/orders-api/values.yaml`. It sets `image.digest` to the digest the staging job reported. The `repoURL` and `path` are examples. Rollback is a revert:

```bash
git revert --no-edit <promotion-sha>
git push origin main
argocd app wait orders-api-prod --health --timeout 300
```

`argocd app wait --health` blocks until the application reports healthy. So the pipeline can fail if the rollback never becomes healthy.

## Practical implementation

1. Create a repository with a `package.json` that has `lint`, `test` and `test:integration` scripts. Put the `ci.yml` workflow above in `.github/workflows/`.
2. Run `actionlint .github/workflows/ci.yml`. Expected: no output and exit code 0.
3. Add the integration test above, with one migration that creates `orders`. Add the expand migration from this lesson. Run `npm run test:integration` on a machine with Docker. Expected: the test passes and the container is removed.
4. Change the expand migration to add `NOT NULL` without a default. Run the test again. Expected: the test fails, and the failure message names the column. Revert the change.
5. Write the data test for `curated.trades` with seeded rows. Insert one row with a null `instrument_id` and run it. Expected: `null_instrument` reports one violation and the step fails.
6. Create a GitOps repository with `envs/staging` and `envs/prod` values files. Use a placeholder digest. Commit a promotion to prod, then revert it. Expected: the revert commit restores the previous digest in Git.
7. Write a short note that lists the three releases of the settlement change. Say what each release is allowed to do.
8. Paste the `actionlint` result, the failing test output from step 4, the data test output from step 5 and the revert commit hash from step 6 into your notes.

Related lab: `lab-k8s`.

## Common mistakes

- **Rebuilding the image for each environment.** Production then runs code that staging never tested. Instead, build once, push a digest, and promote that digest through Git.
- **Deploying a contract migration in the same release as the code change.** Old pods still read the column, and the rollback path is gone. Instead, expand first, migrate second, and contract last, in separate releases.
- **Running `CREATE INDEX` without `CONCURRENTLY` on a busy table.** It blocks writes for the whole build. Instead, use `CONCURRENTLY` and run it outside a transaction.
- **Tests against an in-memory or mocked database.** The plan, constraints and dialect differ from PostgreSQL. Instead, use Testcontainers with the same major version as production.
- **Different connector or database settings in each environment.** A connector that runs as the superuser, or a setting that exists only in production, goes untested until release. Instead, keep one template with environment values. Give each environment a least-privilege user, which has only the rights it needs.
- **Unpinned images and charts.** `latest` changes over time, and a rollback cannot name the previous version. Instead, pin the digest or an exact version in every environment.
- **Data pipelines with no data tests.** A job that succeeds with duplicates looks green. Instead, add rule checks that return violation counts and fail on any violation.
- **Rollback plans that assume the old code still runs after a contract migration.** Instead, plan the rollback window, and delay the contract phase until that window has passed.

## What you can skip

- **Jenkins and older CI servers.** Learn the pipeline concepts. The tool is a detail you can pick up on the job.
- **Build-system internals.** Know that caching and layer order speed up Docker builds. Gradle or Maven internals are not needed for this role.
- **Container registry administration.** Know that the registry stores digests and that promotion uses them. Replication and retention policies belong to the platform team.
- **ArgoCD internals.** Know how an Application keeps Git and the cluster in step. The controller internals are not needed.
- **Advanced progressive delivery.** Know that canary and blue-green releases exist. Traffic splitting setup is a platform task.

## References

- [GitHub Actions documentation](https://docs.github.com/en/actions)
- [Testcontainers documentation](https://testcontainers.com/)
- [PostgreSQL documentation: ALTER TABLE](https://www.postgresql.org/docs/current/sql-altertable.html)
- [PostgreSQL documentation: CREATE INDEX](https://www.postgresql.org/docs/current/sql-createindex.html)
- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Docker documentation: build-push-action](https://docs.docker.com/build/ci/github-actions/)
- [Kubernetes documentation](https://kubernetes.io/docs/home/)
