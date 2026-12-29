> [!SUMMARY] In 60 seconds
>
> - Governance answers four questions. Who reads customer data? Which rows and columns can they see? How is access recorded? How are secrets kept safe?
> - Give each service its own role. Give it only the rights it needs.
> - Let the database filter rows with row-level security. Hide columns with grants and masking views.
> - Keep secrets in Vault. Use IRSA instead of static AWS keys.
> - Record sensitive reads in an audit table. The application cannot edit that table.
> - Make secure defaults the starting point for every new role and table.

## Overview

Data governance answers four questions for every piece of customer data. Who can read it? Which rows and columns do they see? How is the access recorded? How are the secrets that open the door kept safe? For a fintech app, the stakes are direct. A support analyst must not see another customer's deposits. A reporting job must not hold a key that can delete rows. An AI agent must not return a bank account number in a chat answer.

This lesson covers those controls at the level an interviewer expects from a data platform engineer. Most of the examples use PostgreSQL, because it is a common choice and has these controls built in. The SQL runs on PostgreSQL 16 or later.

By the end you can:
- Grant read-only, role-scoped access in PostgreSQL with RLS
- Explain how secrets flow from Vault to a pod
- Design query audit logging

## Engineering context

A deposit record holds a user id, an amount in minor units, a currency, a status, and a bank identifier. Several teams need that data for different reasons. The payments team settles transfers. Support answers "where is my money". Analytics counts failed deposits. An agent answers questions about all of these.

Without controls, each team gets a shared database user. That user can read everything and write everything. It leaves no record of who read what. The first incident then looks like this. A leaked connection string in a CI log gives full access to the production replica. Nobody can say which rows were read. The controls in this lesson make that incident smaller and easier to investigate:

- Each service gets its own role with the minimum grants it needs (least privilege).
- The database itself filters rows and hides columns, so a bug in one service cannot widen access (row-level security and column privileges).
- Credentials are short-lived or stored in one place, and rotate without a code change (secrets flow).
- Every read of sensitive data leaves a record that someone can query later (audit logging).
- Defaults are closed. A new table or role starts with no access (secure defaults).

## Technical deep dive

### Least privilege and roles

Least privilege means a principal gets only the rights its job needs. Nothing more. A principal is any user or service that logs in. In PostgreSQL, a role is both a user and a group. A login role has a password or another way to log in. A group role cannot log in. It only receives grants. Services log in with a login role. That login role is a member of one or more group roles.

> [!ANALOGY] Think of it like
>
> An office badge belongs to a person, and the cards it carries open different floors. The login role is the badge holder, and each group role is a card. The analogy breaks because a card opens a whole floor, while a column grant can open a single field.

Use this pattern:

| Role | Login | Rights |
|---|---|---|
| app_api | no | SELECT and INSERT on the deposit tables it serves |
| support_ro | no | SELECT on a masked view only |
| agent_ro | no | SELECT on the curated schema, nothing on raw |
| svc_reporting | yes | member of agent_ro, nothing else |

Grant on schemas and views, not on the base tables, where you can. A view is a stable interface. You can change the table and keep the view the same for users. Revoke the default right to create objects in the `public` schema. PostgreSQL 15 and later no longer grant `CREATE` on `public` to all users by default for new databases. Older or migrated databases may still have it.

Group roles hold the rights. Login roles inherit them:

```sql
CREATE ROLE app_api NOLOGIN;
CREATE ROLE agent_ro NOLOGIN;
CREATE ROLE svc_reporting LOGIN;

GRANT SELECT, INSERT ON deposits TO app_api;
GRANT USAGE ON SCHEMA curated TO agent_ro;
GRANT SELECT ON ALL TABLES IN SCHEMA curated TO agent_ro;
GRANT agent_ro TO svc_reporting;

REVOKE CREATE ON SCHEMA public FROM PUBLIC;
```

> [!KEY] Key idea
>
> Give each service its own role with the minimum grants. Grant on views where you can, and never run the application as the table owner.

### Row-level security

Row-level security (RLS) attaches a policy to a table. The policy is a rule that filters rows. Each query is filtered by the policy. The filter uses the current role and any session settings. Three rules decide the result:

1. Once RLS is enabled and no policy applies to the current role, the role sees zero rows. The default is deny.
2. A policy's `USING` expression filters rows for `SELECT`, `UPDATE` and `DELETE`. A policy's `WITH CHECK` expression limits rows that `INSERT` or `UPDATE` may write.
3. Table owners and roles with `BYPASSRLS` skip the policy. `FORCE ROW LEVEL SECURITY` makes the owner subject to the policy too. Superusers always bypass it.

> [!ANALOGY] Think of it like
>
> A shared filing cabinet with a clerk. Whoever asks for a file gets only the drawers they are cleared for, however the request is worded. The analogy breaks because the clerk checks the requester, while RLS depends on a session setting the application must set correctly.

Pass the user identity through a session setting. Set it per transaction with `set_config(..., true)`. A session setting is a named value that lasts for the connection or the transaction. Read it with `current_setting('app.user_id', true)`. The second argument `true` returns NULL instead of an error when the setting is missing. Wrap the cast in `NULLIF` so an empty string does not raise an error.

RLS works only if the application sets the setting on every connection use. A pooled connection is a connection the app reuses for many users. If it keeps a previous user's setting, that is a real leak risk. Set the value inside every transaction, as the code walkthrough does. Never trust a value the client sends.

> [!WARNING] Watch out
>
> A pooled connection that keeps a previous user's setting can show one customer another customer's rows. Set the value inside every transaction.

```mermaid
flowchart LR
  Q["Query in a transaction"] --> S["Set app user id"]
  S --> P{"Policy check"}
  P -->|"match"| R["Visible rows"]
  P -->|"no match"| Z["Zero rows or an error"]
```

*The policy runs in the database on every query, but it needs the identity set first.*

A deny-by-default policy keyed on a per-transaction setting:

```sql
ALTER TABLE deposits ENABLE ROW LEVEL SECURITY;
ALTER TABLE deposits FORCE ROW LEVEL SECURITY;

CREATE POLICY deposits_by_user ON deposits
    FOR ALL
    TO app_api
    USING (user_id = NULLIF(current_setting('app.user_id', true), '')::bigint)
    WITH CHECK (user_id = NULLIF(current_setting('app.user_id', true), '')::bigint);

BEGIN;
SELECT set_config('app.user_id', '42', true);
SELECT count(*) FROM deposits;
COMMIT;
```

> [!KEY] Key idea
>
> RLS returns zero rows when the identity is missing. Set the identity per transaction so a pooled connection never carries a stale one.

### Column masking and PII

PostgreSQL grants rights per column. You can allow `id` and `status` and deny `iban`. PII means personally identifiable information, data that names or identifies a person. Column privileges block the read in the database. That is stronger than leaving a column out of the application code. The limit is that a column is either readable or not. For partial values, such as the last four digits of an IBAN, use a view. The view computes the masked value.

Two details matter for a masking view:

- Create it with `security_barrier = true`. Without it, a user-supplied function in a query can sometimes see rows the view filters out before the function runs.
- A view runs with the rights of its owner. The owner must be able to read the base table. The owner must not be an RLS-restricted role, unless the policy is meant for the view too. Check this with `\dp` and `\dv+`.

Personal data also appears outside the database. It shows up in logs, in prompts sent to a model, in analytics exports and in support tickets. A masking view protects one path only. Apply the same rule in every path. Otherwise, assume the data leaks through the unmasked one.

A masking view with security_barrier, and read rights granted on the view only:

```sql
CREATE VIEW support_accounts_masked
WITH (security_barrier = true) AS
SELECT
    id,
    status,
    repeat('*', length(iban) - 4) || right(iban, 4) AS iban_masked
FROM accounts;

REVOKE ALL ON accounts FROM support_ro;
GRANT SELECT ON support_accounts_masked TO support_ro;
```

> [!KEY] Key idea
>
> Compute partial values such as a masked IBAN inside a view, and grant read on the view only.

### Secrets flow with Vault

HashiCorp Vault stores secrets. It also issues short-lived credentials for many systems. In a common LiteLLM gateway setup, Vault is the source of truth. Secrets sync into Kubernetes Secrets in each environment's namespace. A namespace is a separate area inside a Kubernetes cluster. The pod reads the secrets as environment variables. Helm values refer to them as `os.environ/...`, so the chart never contains a value.

Kubernetes Secrets are base64-encoded, not encrypted. Base64 is a way to write data as text. It hides nothing. Anyone who can read the Secret object in the namespace can read the value. Protect the Secret with RBAC, which is Kubernetes' role-based access control. Enable encryption at rest for etcd, the cluster's data store. Limit `get` and `list` on Secrets to the service accounts that need them. Vault's own policies decide which Kubernetes service account can read which path.

> [!WARNING] Watch out
>
> Base64 is an encoding, not encryption. Anyone who can read the Secret object can read the value, so restrict RBAC before anything else.

Rotation is the main reason for this pattern. Rotation means changing a secret on a schedule. Rotate in Vault. Let the sync update the Kubernetes Secret. Then restart or re-read the pods. A secret that lives in a Git repository or a CI variable cannot be rotated without a deploy.

> [!ANALOGY] Think of it like
>
> A bank safe deposit box keeps the key in one vault, and the branch staff get a working copy. The locks can change without rebuilding the building. The analogy breaks because a bank copies keys by hand, while a Kubernetes Secret is synced automatically and is only encoded, not locked.

The workload reads the synced Secret as environment variables. The chart holds no value:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: llm-gateway
  namespace: analytics
spec:
  selector:
    matchLabels:
      app: llm-gateway
  template:
    metadata:
      labels:
        app: llm-gateway
    spec:
      containers:
        - name: gateway
          image: registry.example.com/llm-gateway:1.4.0
          envFrom:
            - secretRef:
                name: llm-gateway-secrets
```

> [!KEY] Key idea
>
> Rotate secrets in Vault and keep the value out of the chart. The pod reads what the sync delivers.

### IRSA versus static keys

Static keys are long-lived access keys stored in a Secret. If one leaks, it works until someone revokes it. IAM Roles for Service Accounts (IRSA) on EKS removes the static key. IRSA lets a Kubernetes service account get AWS access through an IAM role. The cluster's OpenID Connect (OIDC) issuer signs a token for a Kubernetes service account. The AWS SDK, the code library that calls AWS, sends that token to AWS STS, the AWS security token service. STS returns temporary credentials for an IAM role. The credentials expire, and the SDK refreshes them.

```mermaid
sequenceDiagram
  participant Pod as Pod with SDK
  participant STS as AWS STS
  participant Bed as Bedrock
  Pod->>STS: Exchange signed service account token
  STS-->>Pod: Temporary credentials
  Pod->>Bed: Call with temporary credentials
```

*The token is exchanged for credentials that expire, so no static key sits in the pod.*

The setup has three parts. The EKS cluster has an OIDC provider registered in IAM. The IAM role's trust policy names that provider and the service account. The Kubernetes service account has an annotation `eks.amazonaws.com/role-arn`. An annotation is a label with extra details. A gateway on EKS can use this annotation to reach Bedrock models. Then the chart needs no static key.

> [!ANALOGY] Think of it like
>
> A day pass at a gym. You do not carry a permanent key. You show a pass issued at the front desk, and it expires after a while. The analogy breaks because the gym staff check the pass themselves, while STS trusts a token signed by the cluster's OIDC issuer.

IRSA covers AWS APIs. It does not cover your PostgreSQL login. Database credentials still come from Vault or an RDS IAM authentication flow. That flow has its own trade-offs.

> [!INTERVIEW] In the interview
>
> You may be asked how a pod gets AWS access without a stored key. A strong answer names IRSA, the OIDC trust and the short-lived STS credentials, and notes that database logins need a separate path.

A service account that assumes an IAM role through IRSA, with no key in the manifest:

```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: kb-indexer
  namespace: analytics
  annotations:
    eks.amazonaws.com/role-arn: arn:aws:iam::111122223333:role/kb-indexer
```

> [!KEY] Key idea
>
> IRSA removes the static AWS key. The pod gets short-lived credentials that expire and refresh on their own.

### Audit logging

An audit log answers two questions. Who read or changed data? When did they do it? Two layers help:

- **Application audit.** The app writes a row for each sensitive read. It writes the row in the same transaction. The row holds the actor, the subject and a hash of the statement. A hash is a short fixed fingerprint of the text. This is simple to add. Any direct database login bypasses it.
- **Database audit.** The `pgaudit` extension (a third-party extension, not part of core PostgreSQL) writes statement logs from inside the database. Ship its logs to a store the application cannot edit. This covers direct logins. It logs every statement, so set only the classes you need. For example, choose `read` and `write` on sensitive schemas. This keeps the volume manageable.

For a data agent, log every executed query and attribute it to the requesting user. Then ask where the log lives and how long it is kept.

> [!INTERVIEW] In the interview
>
> You may be asked how you would prove who read a customer's data. A strong answer names an append-only audit table written in the same transaction, a statement fingerprint instead of the query text, and database-level logging for direct logins.

The audit log must be append-only for the application. Append-only means rows can be added but not changed or deleted. Grant the app `INSERT` on the audit table. Do not grant `UPDATE` or `DELETE`. Keep the log in a separate schema, owned by another role.

```mermaid
flowchart LR
  A["Sensitive read in app"] --> B["Audit row in same transaction"]
  B --> C[("Audit log table")]
  B --> D["No UPDATE or DELETE granted"]
```

*The app can add rows to the audit table, but it cannot change its own history.*

An append-only audit table in a schema owned by a separate role. The app can only insert:

```sql
CREATE ROLE audit_owner NOLOGIN;
CREATE SCHEMA audit AUTHORIZATION audit_owner;

CREATE TABLE audit.access_log (
    id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    actor          text        NOT NULL,
    subject_id     bigint      NOT NULL,
    statement_hash text        NOT NULL,
    logged_at      timestamptz NOT NULL DEFAULT now()
);

GRANT USAGE ON SCHEMA audit TO app_api;
GRANT INSERT ON audit.access_log TO app_api;
```

> [!KEY] Key idea
>
> An audit log proves access only if the application cannot edit it. Grant INSERT only, and keep the table in a schema another role owns.

### Secure defaults

Secure defaults make the safe choice the easy one:

- A new role has no grants and no login until someone adds them.
- A new table has RLS enabled in the migration template. A migration is a script that changes the database. The policy is written in the same change.
- Read-only sessions are the default for analytics roles. `ALTER ROLE ... SET default_transaction_read_only = on` applies to every session of that role.
- Statement timeouts protect shared databases. A statement timeout stops a query that runs too long. `ALTER ROLE ... SET statement_timeout = '5s'` applies to every session of that role.
- Connection strings come from the environment. A missing variable stops the process at startup, not later.

Check defaults in code review and in CI. CI is the automatic build and test system. A migration that creates a table without a policy should fail a lint check. A lint check is an automatic rule checker.

Secure defaults applied to a role and a table in migrations:

```sql
ALTER ROLE analytics_ro SET default_transaction_read_only = on;
ALTER ROLE analytics_ro SET statement_timeout = '5s';

CREATE TABLE payments (
    id     bigint        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    amount numeric(18,2) NOT NULL
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
```

> [!KEY] Key idea
>
> Secure defaults make the safe choice the easy one. A new role or table should start closed.

### Privacy law context

Privacy laws, such as GDPR in the EU or KVKK in Turkey, set the rules for handling personal data. For this lesson, its relevance is practical. Customer identifiers, bank references and transaction history are personal data. So access must be justified, recorded and limited. The controls in this lesson support those rules. They do not replace a legal review. A legal review covers retention periods, transfers abroad and data subject requests. A data subject request is a request from a person asking what data is held about them. Ask the legal staff of the company for those answers. Do not give a legal conclusion in an interview.

A data map that ties each element to the control that limits it, not a legal classification:

```text
Data element            Control in this lesson
customer_id             Read through the curated schema, with role-scoped grants
iban                    Masked view for support roles; no direct column read
transaction history     Row-level policy by owner; each access logged with actor and time
audit log               Append-only for the app; kept in a schema another role owns
```

> [!KEY] Key idea
>
> KVKK makes access to personal data a matter of justification, record and limit. The controls enforce those limits, and legal staff set the rules.

## Architecture

```mermaid
flowchart LR
  V["Vault"] --> KS["Kubernetes Secret"]
  KS --> P["Service pod"]
  P --> API["app_api role"]
  API --> DB[("PostgreSQL with RLS")]
  AG["agent_ro role"] --> DB
  DB --> AL["Audit log"]
  P --> AWS["AWS STS via IRSA"]
  AWS --> BED["Bedrock models"]
```

- Vault holds the database secret and the provider secrets. The pod reads them from a Kubernetes Secret. That Secret is an offline copy of Vault's value.
- Each consumer connects with its own role. The database enforces the grants and the RLS policy. So the application code cannot widen them by mistake.
- The audit log is written by the database or by the application, in the same transaction. Direct logins still appear in the database audit.
- Bedrock access uses a short-lived token from STS. The token is bound to the pod's service account. No static AWS key exists in the cluster.
- The production path is separate from the non-production path. So a test workload cannot read production data.

## Code walkthrough

The first block creates a table with RLS. It grants access to a role that can read and insert only its own rows. It runs on PostgreSQL 16 as a superuser.

```sql
CREATE ROLE app_owner NOLOGIN;
CREATE ROLE app_api NOLOGIN;
CREATE SCHEMA app AUTHORIZATION app_owner;

CREATE TABLE app.deposits (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id      bigint NOT NULL,
  amount_minor bigint NOT NULL,
  currency     char(3) NOT NULL,
  status       text NOT NULL CHECK (status IN ('pending', 'settled', 'failed')),
  iban         text,
  created_at   timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE app.deposits OWNER TO app_owner;
ALTER TABLE app.deposits ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.deposits FORCE ROW LEVEL SECURITY;

CREATE POLICY deposits_read_own ON app.deposits
  FOR SELECT TO app_api
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::bigint);

CREATE POLICY deposits_insert_own ON app.deposits
  FOR INSERT TO app_api
  WITH CHECK (user_id = NULLIF(current_setting('app.user_id', true), '')::bigint);

GRANT USAGE ON SCHEMA app TO app_api;
GRANT SELECT, INSERT ON app.deposits TO app_api;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA app TO app_api;

BEGIN;
SET LOCAL ROLE app_api;
SELECT set_config('app.user_id', '42', true);
SELECT id, user_id, status FROM app.deposits;
INSERT INTO app.deposits (user_id, amount_minor, currency, status)
VALUES (7, 1000, 'TRY', 'pending');
COMMIT;
```

Key lines:
- `FORCE ROW LEVEL SECURITY` applies the policy to `app_owner`, the table owner. Without it, migrations that run as the owner would see every row.
- The `USING` clause filters reads. The `WITH CHECK` clause stops an insert for another user, even if the application has a bug.
- `set_config(..., true)` sets the value for the current transaction only. The pooled connection does not keep it afterwards.
- The final `INSERT` fails with "new row violates row-level security policy". The `COMMIT` after a failed statement becomes a rollback, which is the correct outcome.

The second block adds a masked view for support staff. It also shows a column privilege example. It assumes the view owner can read the base table.

```sql
CREATE SCHEMA analytics;
CREATE ROLE support_ro NOLOGIN;

CREATE VIEW analytics.deposits_masked WITH (security_barrier = true) AS
SELECT id, user_id, amount_minor, currency, status, created_at,
       CASE WHEN iban IS NULL THEN NULL ELSE '****' || right(iban, 4) END AS iban_masked
FROM app.deposits;

GRANT USAGE ON SCHEMA analytics TO support_ro;
GRANT SELECT ON analytics.deposits_masked TO support_ro;

REVOKE ALL ON app.deposits FROM support_ro;
```

Key lines:
- `iban` never appears in the view. The masked column keeps the last four characters only.
- `security_barrier` stops a user-defined function from seeing the rows the view filters.
- The grant is on the view. Support staff cannot select from `app.deposits` directly.
- For a column-level grant without a view, use `GRANT SELECT (id, status) ON app.deposits TO support_ro;`. It works when the column itself is safe to show.

The third block is an application audit table. Writes use `INSERT` only. The owning role is not the application role.

```sql
CREATE SCHEMA audit;
CREATE TABLE audit.access_log (
  id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  at              timestamptz NOT NULL DEFAULT now(),
  actor           text NOT NULL,
  subject_user_id bigint,
  statement_hash  text NOT NULL,
  row_count       integer NOT NULL
);
CREATE ROLE audit_writer NOLOGIN;
GRANT USAGE ON SCHEMA audit TO audit_writer;
GRANT INSERT ON audit.access_log TO audit_writer;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA audit TO audit_writer;
```

Key lines:
- `statement_hash` stores a fingerprint of the query, not the query text. The log stays small. It also avoids copying personal data into another table.
- `row_count` shows the scope of each read. A sudden spike from one actor is the first signal to check.
- No `UPDATE` or `DELETE` is granted. The application can add audit rows. It cannot change its own history.

The fourth block is the TypeScript helper. It sets the identity for each transaction. It fails fast when configuration is missing.

```ts
import { Pool, PoolClient } from 'pg';

const dsn = process.env.DATABASE_URL;
if (!dsn) throw new Error('DATABASE_URL is not set');
export const pool = new Pool({ connectionString: dsn, max: 10 });

export async function withUser<T>(
  userId: string,
  actor: string,
  fn: (c: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query("SELECT set_config('app.user_id', $1, true)", [userId]);
    await client.query("SELECT set_config('app.actor', $1, true)", [actor]);
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
```

Key lines:
- The DSN check throws at startup. A DSN is the database connection string. An empty connection string would otherwise show a confusing error on the first query.
- Both settings use `set_config(..., true)`. So they end with the transaction. A reused pooled connection cannot inherit the previous user.
- The user id comes from the verified session of the caller. It does not come from the request body. Passing `userId` from the client would make RLS useless.
- `ROLLBACK` runs in the error path. So a failed read does not leave an open transaction on the pool.

The fifth block is the Kubernetes side of the IRSA setup. The annotation is the only link between the service account and the IAM role.

```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: litellm
  namespace: data
  annotations:
    eks.amazonaws.com/role-arn: arn:aws:iam::111122223333:role/litellm-bedrock
```

Key lines:
- The role ARN is in the annotation, not in the container environment. Rotating the role does not change the image.
- The account id `111122223333` is the AWS documentation example. Use the real account only in the cluster's manifests.
- The IAM role's trust policy must match this namespace and service account name. A mismatch fails at the first AWS call, not at deploy time.

## Practical implementation

Build the RLS table and the masked view in a local PostgreSQL database. Lab id: `lab-sql`.

1. Start PostgreSQL 16 locally. Run the first code block as a superuser.
2. Insert three rows for user 42 and two rows for user 7. Make the `status` values differ.
3. Run `SET ROLE app_api` inside a transaction. Also call `set_config('app.user_id', '42', true)`. Expected result: only the three rows for user 42 are returned.
4. Repeat step 3 without calling `set_config`. Expected result: zero rows, no error.
5. Attempt the insert from the code block for user 7. Expected result: the error text contains "row-level security policy".
6. Run the second block. Connect as a role that is a member of `support_ro`. Select from `analytics.deposits_masked`. Expected result: `iban_masked` shows only the last four characters. Selecting from `app.deposits` returns a permission error.
7. Run `\dp app.deposits` and `\dv+ analytics.deposits_masked`. Record the owners and grants.

Evidence to paste: the outputs of steps 3, 4, 5 and 6, and the `\dp` output from step 7.

## Common mistakes

- **Using the table owner for the application** — the owner can change the schema and, without `FORCE`, bypasses RLS — create a separate login role and grant it only the needed rights.
- **Filtering rows in application code only** — a single missed `WHERE` clause leaks every customer's rows — add an RLS policy and keep the application filter as a second check.
- **Taking the user id from the request body** — a client can send any id and read another customer's rows — take the id from the verified session and set it with `set_config` inside the transaction.
- **Setting session variables outside a transaction** — with pooled connections the value can leak to the next request — use `set_config(..., true)` in the same transaction as the query.
- **Storing full query text in the audit log** — the log then holds personal data and becomes a second copy to protect — store a statement fingerprint and a row count, and keep the full text only where the retention rule allows it.
- **Treating a Kubernetes Secret as encrypted** — base64 is an encoding, and anyone with `get` on the Secret reads the value — restrict RBAC on Secrets and enable encryption at rest for etcd.
- **Creating long-lived keys for AWS access from a pod** — a leaked key works until revoked — use IRSA so the pod gets short-lived STS credentials.
- **Logging prompts or customer identifiers by default** — the logs become a copy of personal data with a retention period nobody reviewed — decide the content and retention rule first, then set the logging flag.

## What you can skip

- **Compliance frameworks detail** — the interview asks how controls are built, not which audit certificate they satisfy.
- **KMS internals** — the design only needs to know that keys are managed by a service and rotated. The key hierarchy is not part of the role.

## References

- [PostgreSQL documentation: Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
- [PostgreSQL documentation: Privileges](https://www.postgresql.org/docs/current/ddl-priv.html)
- [PostgreSQL documentation](https://www.postgresql.org/docs/current/)
- [Kubernetes documentation: Secrets](https://kubernetes.io/docs/concepts/configuration/secret/)
- [Kubernetes documentation](https://kubernetes.io/docs/)
- [Amazon EKS documentation: IAM roles for service accounts](https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html)
- [HashiCorp Vault documentation](https://developer.hashicorp.com/vault/docs)
