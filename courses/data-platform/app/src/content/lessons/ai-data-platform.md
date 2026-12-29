> [!SUMMARY] In 60 seconds
>
> - An AI data agent reads a catalog, writes SQL, runs it and explains the result.
> - The model call is the easy part. The metadata, permissions and checks around it are hard.
> - Keep hard rules in the database role and the tool middleware, not in the prompt.
> - Fetch only the schema part that matters, and refresh it by content hash.
> - Merge keyword and vector search, because exact names often get lost in embeddings.
> - Evaluate execution, results, retrieval and answer grounding separately.

## Overview

An AI data agent answers questions such as "How many deposits failed last week for users on Android?" It reads a catalog, writes SQL, runs it, and explains the result. A catalog is the list of tables and what they mean. The hard part is not the model call. The hard part is everything around it. You must know which tables exist and what they mean. You must know which rows the caller may see. You must check the SQL before it touches the warehouse. You must keep the context fresh. And you must know if the answers are right.

Think of it as a platform that agents use and store knowledge in, not just one chatbot. This lesson covers the building blocks at interview depth, using one reference design for a data agent.

By the end you can:
- Draw a data agent architecture from memory
- Design SQL validation and permission checks outside the prompt
- Explain retrieval for schema context and memory scoring
- Design offline and online evaluation

## Engineering context

Take a data team with three things. They have a warehouse with raw and curated tables for orders, deposits, push events and users. They have a product manager who wants answers in minutes. They have a security rule: a support analyst must never see another customer's rows.

A simple design gives the model a database connection and the table list in the prompt. It fails in predictable ways:

- The model invents a column (`deposit_status` instead of `status`). The query fails, or worse, it works on the wrong column.
- A full scan on the orders table runs during business hours. It slows the reporting replica.
- The model returns a count that is not in the query result. This is a tool accuracy failure.
- A prompt injection in a free-text field asks the model to run `UPDATE`. A prompt cannot be the security boundary.

The fix is to split the jobs. The catalog says what exists. A curated layer says what is correct. A retrieval step gives the model only the relevant part of the metadata. A validator and a read-only database role decide what can run. An audit log and an evaluation suite show if the system gets better or worse over time.

## Technical deep dive

### Metadata catalog and lineage

A catalog stores four kinds of facts: structure (tables, columns, types), meaning (descriptions, glossary terms), ownership, and lineage. Lineage shows which upstream tables made a downstream table. For an agent, the catalog is the only reliable source of meaning. The model should not guess that `amt` means "amount in minor units". A description must say so.

Lineage matters for two reasons. First, when an upstream column changes, you know which curated models and dashboards go stale. The same idea works for generated artifacts. A dependency graph marks a downstream artifact stale when an upstream one changes. Second, lineage tells the agent which tables are the curated ones to prefer. A raw event table with duplicates is a worse answer source than the curated `deposits` model built on top of it.

The catalog is a source system, not a cache. Keep it in one place and build every other index from it. If the catalog and the knowledge base disagree, the catalog wins and the index is rebuilt.

> [!ANALOGY] Think of it like
>
> A library card catalog says what each book is about, who keeps it and which edition is on the shelf. The search index in the reading room is copied from those cards. The analogy breaks because a library card rarely changes overnight, while table metadata can change with every deploy.

Structure facts come straight from the database catalog. In PostgreSQL, `information_schema` lists the columns of the curated schema:

```sql
SELECT table_schema, table_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'curated'
ORDER BY table_name, ordinal_position;
```

### Semantic layer

A semantic layer defines business terms once. Examples are "active user", "net deposit" and "failed deposit". Each term maps to a governed SQL expression over curated tables. The agent then asks for a metric by name. It does not rebuild the filter each time. This is the main defence against two analysts getting two different numbers for "active users".

> [!ANALOGY] Think of it like
>
> A governed metric is like a shared recipe card in a restaurant kitchen. Every cook makes the sauce the same way, so the dish tastes the same whoever cooks it. The analogy breaks because a cook can change a recipe, while the agent's query runs exactly as the view defines it.

Keep the layer small. Start with twenty metrics that finance and product already agree on. Each metric needs an owner, a description and a test query with a known answer. A metric without a test is an opinion.

A governed metric is one view over curated tables, so every caller gets the same filter:

```sql
CREATE VIEW curated.metric_net_deposit AS
SELECT account_id,
       date_trunc('day', settled_at) AS day,
       SUM(CASE WHEN status = 'settled' THEN amount_minor ELSE 0 END) AS net_deposit_minor
FROM curated.deposits
GROUP BY account_id, day;
```

> [!KEY] Key idea
>
> A governed metric is defined once. So every caller that asks for it gets the same number.

### RAG over schemas and docs

Retrieval-augmented generation (RAG) puts relevant text in the prompt. The model does not have to remember it. For a data agent, the documents come in three kinds. They are table and column descriptions from the catalog. They are business documents, such as metric definitions and runbooks. And they are past verified queries with the questions they answered.

The pipeline has four stages: extract, chunk, embed, index. An embedding turns text into a vector, which is a list of numbers that stands for its meaning. The index answers "which vectors are closest to this question vector". A simple design uses one document per table. That is simple and works well for schema retrieval, because a table's description and its columns belong together. Documentation pages are longer and need chunking.

Retrieval quality is the ceiling of the whole agent. If the right table is not in the top results, no prompt tuning can fix the SQL.

One document per table, built for embedding. The description and the columns stay together in one chunk:

```python
def table_document(table: dict) -> str:
    columns = "\n".join(
        f"- {c['name']} ({c['type']}): {c['description']}" for c in table["columns"]
    )
    return f"Table {table['schema']}.{table['name']}\n{table['description']}\n{columns}"
```

> [!KEY] Key idea
>
> Retrieval sets the ceiling for the agent. If the right table is missing from the results, prompt tuning cannot repair the SQL.

### Chunking and embedding refresh

Chunking splits long documents into pieces. Each piece carries one idea. Split on headings first, then on size. A common start for prose is 300 to 500 tokens with a small overlap. A token is a small piece of text, roughly a word part. Store the source id and a content hash with each chunk. A content hash is a short fingerprint of the text.

Refresh is where data platforms usually fail. A nightly job that re-embeds everything costs money. It also leaves a window where the index is half-updated. Use content hashes instead. Compare each new hash with the stored one. Embed only the changed items. Delete the vectors of removed items. Swap in the new state in one transaction if the store supports it. At table level, this is enough for most catalogs.

```mermaid
flowchart LR
  C["Current content hash"] --> D{"Same as stored hash"}
  D -->|"no"| E["Embed and upsert"]
  D -->|"yes"| S["Skip"]
  X["Stored id not in current set"] --> Del["Delete vectors"]
```

*Only changed items cost an embedding call, and removed items are deleted.*

Always store the embedding model name and version next to each vector. When you change the model, old and new vectors are not comparable. You must re-index everything under the new name.

> [!WARNING] Watch out
>
> A vector from one model is not comparable with a vector from another. Mixing them silently breaks retrieval, so store the model name and version with each vector.

A hash-based refresh plan. Only changed items are embedded, and removed items are deleted:

```python
import hashlib

def plan_refresh(stored: dict[str, str], current: dict[str, str]) -> tuple[set[str], set[str]]:
    to_embed = {
        item_id
        for item_id, text in current.items()
        if stored.get(item_id) != hashlib.sha256(text.encode()).hexdigest()
    }
    to_delete = set(stored) - set(current)
    return to_embed, to_delete
```

### Hybrid search

Vector search finds meaning. Keyword search finds exact names. A column called `kyc_tier_v2` is easy to find with a keyword. It is hard to find with a vector. Hybrid search runs both and merges the two ranked lists. Reciprocal rank fusion (RRF) is the usual merge. Each item scores the sum of 1 divided by (k plus its rank) across lists. The k is often set to 60.

In PostgreSQL you can build this with `tsvector` for keyword search and the pgvector extension for vectors. HNSW indexes make approximate nearest-neighbour search fast. The trade-off is recall. Recall is how many of the true best matches the search finds. An approximate index can miss the exact nearest neighbour. Measure recall against an exact scan on a sample before you trust the numbers.

> [!ANALOGY] Think of it like
>
> Searching a bookshop by subject finds books on the topic even when the title is different. Searching by exact ISBN finds one book only if the code is right. The analogy breaks because a bookshop does not return an approximate match, while an approximate vector index can miss the true nearest neighbour.

Reciprocal rank fusion over a keyword list and a vector list. Each item scores the sum of 1 / (k + rank):

```python
def rrf(ranked_lists: list[list[str]], k: int = 60) -> list[str]:
    scores: dict[str, float] = {}
    for ranking in ranked_lists:
        for rank, doc_id in enumerate(ranking, start=1):
            scores[doc_id] = scores.get(doc_id, 0.0) + 1 / (k + rank)
    return sorted(scores, key=scores.get, reverse=True)
```

> [!KEY] Key idea
>
> Vector search finds meaning, and keyword search finds exact names. Merge both lists when the agent needs identifiers.

### Text-to-SQL guardrails

Text-to-SQL is the path from a question to a query that the database runs. The safe design has layers. Each layer catches what the layer before missed:

| Layer | What it blocks | Limit |
|---|---|---|
| Prompt rules | Mistakes the model is inclined to make | Not a boundary. Injection can override it |
| Syntax check | Multiple statements, DDL, DML | Regex checks miss cases. Use a real SQL parser for production |
| Schema allow-list | Queries outside approved schemas | Needs qualified table names |
| EXPLAIN gate | Plans with a huge estimated cost | Estimates can be wrong |
| Read-only transaction | Any write, even if the check failed | Does not limit reads |
| Statement timeout | Runaway scans | Does not limit rows returned |
| Row limit | Huge result sets sent to the model | Does not stop a slow query |
| Database role | Tables and columns the role cannot read | The only layer that cannot be talked out of its rules |

> [!WARNING] Watch out
>
> A rule written in the prompt is not a boundary. A prompt injection can ask the model to ignore it. So the hard rules belong in the database role and the tool middleware.

```mermaid
flowchart TD
  Q["Model writes SQL"] --> S{"Syntax and schema check"}
  S -->|"fails"| E["Structured error to model"]
  S -->|"passes"| R{"Read-only role allows it"}
  R -->|"no"| E
  R -->|"yes"| X["Runs with timeout and row limit"]
```

*Each layer returns a structured error, and the database role is the last line of defence.*

The database role is the boundary. Everything above it only reduces mistakes. A good design uses read-only, role-scoped connections, excludes sensitive schemas and columns, and keeps an audit trail of each query.

The database side of the boundary, in PostgreSQL. The role can read only the curated schema. Every session is read-only and has a timeout:

```sql
CREATE ROLE agent_reader NOLOGIN;
GRANT USAGE ON SCHEMA curated TO agent_reader;
GRANT SELECT ON ALL TABLES IN SCHEMA curated TO agent_reader;
ALTER ROLE agent_reader SET default_transaction_read_only = on;
ALTER ROLE agent_reader SET statement_timeout = '5s';
```

> [!KEY] Key idea
>
> Only the database role is a real boundary. Every other layer reduces mistakes, and none of them is enough alone.

### MCP tool design

The Model Context Protocol (MCP) defines how a model finds and calls tools. A server lists tools with `tools/list`. Each tool has a name, a description and a JSON Schema for its input. A JSON Schema is a format that describes the allowed shape of data. The client calls a tool with `tools/call`. The harness (the code that runs the agent loop) can offer MCP tools to the model. A gateway such as LiteLLM can also act as an MCP gateway.

```mermaid
sequenceDiagram
  participant M as Model
  participant H as Harness
  participant S as MCP server
  H->>S: tools/list
  S-->>H: Tool names and schemas
  M->>H: Wants describe_table
  H->>S: tools/call
  S-->>H: Structured result or error
```

*The model asks for a tool through the harness, and the server answers with a structured result or error.*

Design tools as narrow verbs with clear inputs. Examples are `search_tables`, `describe_table` and `run_readonly_query`. Avoid one tool called `execute` that takes anything. Each tool should:

- Validate its input against the schema, and reject extra fields.
- Return structured errors that the model can act on. Examples are "timeout after 5 s" or "schema not allowed: finance_raw". Every failure path should return a message the model can read and act on.
- Return a bounded result. Include the row count and a flag when the result was cut short.
- Be filtered per user and per agent role. The model should not see tools this user may not call. Filtering the tool list is a convenience. The database role still enforces the real rule.

> [!ANALOGY] Think of it like
>
> A restaurant menu lists only the dishes a guest may order. The kitchen still checks each order against the allergy list. The analogy breaks because the menu only hides items from the guest. The kitchen check is what actually stops a bad order.

A tool definition as a server returns it from `tools/list`, with a closed input schema:

```json
{
  "name": "describe_table",
  "description": "Return columns, types and descriptions for one approved table.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "table": {
        "type": "string",
        "description": "Schema-qualified name, for example curated.deposits"
      }
    },
    "required": ["table"],
    "additionalProperties": false
  }
}
```

> [!KEY] Key idea
>
> Narrow tools with closed schemas and bounded results keep the model inside rules the server enforces.

### Golden question evaluation

Evaluation for an agent needs a fixed set of golden questions. A golden question has a known answer. Run the set on every change to the prompt, the model, the retrieval or the tools. Each golden item stores the question, the expected result set or the expected facts, and the allowed tables.

Score each run on several axes. One number hides failures:

- Execution: did the SQL run without error?
- Result: does the result set match the expected one?
- Retrieval: did the right tables appear in the top results?
- Answer: does each number in the answer appear in a tool result? A typical failure is an answer that says 27 affected users when the tool returned a count of 24.
- Refusal: does the agent refuse questions it must not answer?

Online, sample real traces. A trace is the record of one full run. Langfuse keeps prompt versions and traces. So you can connect a bad answer to the exact context that made it. Trace every tool call in a tool such as Langfuse and count it in Prometheus.

> [!INTERVIEW] In the interview
>
> You may be asked how you would know an agent is still accurate after a model change. A strong answer names a golden question set that runs on every change. It scores execution, results, retrieval and answer grounding separately. It also samples live traces to find real failures.

One golden item, stored as data. The same file drives every evaluation run:

```json
{
  "id": "net-deposit-march",
  "question": "What was net deposit in March?",
  "allowed_tables": ["curated.deposits"],
  "expected_result": {"net_deposit_minor": 1520000},
  "expected_refusal": false
}
```

> [!KEY] Key idea
>
> One accuracy number hides retrieval and SQL failures. Score each axis on its own.

### Cost and latency budgets

Each request spends tokens on the system prompt, the retrieved memories, the recent conversation and the tool results. Count them. A system block that stays the same across requests can be cached by the provider. Per-turn content cannot be cached. So split the context into a stable system block, which can be cached across requests, and a per-turn user message, which cannot.

Latency has two sources: model time and tool time. A single response with retrieval and tools can take 15 to 20 seconds or more. That is why streaming matters. Show the steps as they happen. LiteLLM tracks token-level cost per request. So you can assign spend to a team or a feature.

A per-turn token budget, with illustrative numbers, to show where input tokens go:

```text
turn input budget (illustrative tokens)
  system block, stable and cacheable    6,000
  retrieved schema chunks               3,000
  recent conversation                   2,000
  tool results, capped by row limit     4,000
  total input per turn                 15,000
```

> [!KEY] Key idea
>
> Count input tokens per turn. Stable context can be cached by the provider, and per-turn content cannot.

## Architecture

```mermaid
flowchart LR
  U["Analyst question"] --> H["Agent harness"]
  H --> C["Context assembly"]
  C --> G["LLM gateway"]
  G --> H
  H --> M["Tool middleware"]
  M --> R["Read-only warehouse role"]
  M --> K["Knowledge base index"]
  CAT["Metadata catalog"] --> J["Scheduled refresh job"]
  J --> K
  R --> A["Query audit log"]
  H --> T["Traces and metrics"]
```

- The harness owns the loop. It builds the context, calls the model through the gateway and runs tools. Nothing in the prompt grants database access.
- Every tool call goes through one middleware path. That is where validation, scoping and audit happen. One path means no tool can skip the checks.
- The catalog feeds a scheduled job that updates the knowledge base. The model reads the index, not the catalog.
- The warehouse role is read-only and limited to approved schemas. The audit log records the caller, the SQL and the result size.
- Traces and metrics go to the monitoring stack. So bad answers can be traced to the context that made them.

## Code walkthrough

The first block is an incremental catalog refresh. It embeds only tables whose description or columns changed. It removes vectors for dropped tables. The embedder and the store are interfaces, so you can run it with fakes.

```ts
import { createHash } from 'node:crypto';

export type ColumnMeta = { name: string; type: string; description: string };
export type TableMeta = { fqn: string; owner: string; description: string; columns: ColumnMeta[] };
export type KbDoc = { id: string; hash: string; text: string };

export function toKbDoc(t: TableMeta): KbDoc {
  const text = [
    `table: ${t.fqn}`,
    `owner: ${t.owner}`,
    `description: ${t.description}`,
    ...t.columns.map((c) => `column ${c.name} ${c.type}: ${c.description}`),
  ].join('\n');
  return { id: t.fqn, hash: createHash('sha256').update(text).digest('hex'), text };
}

export interface Embedder { embed(text: string): Promise<number[]> }

export interface VectorStore {
  hashes(): Promise<Map<string, string>>;
  upsert(id: string, hash: string, vector: number[], text: string): Promise<void>;
  delete(id: string): Promise<void>;
}

export async function refreshKb(tables: TableMeta[], store: VectorStore, embedder: Embedder) {
  const docs = tables.map(toKbDoc);
  const known = await store.hashes();
  const live = new Set<string>();
  let embedded = 0;
  for (const doc of docs) {
    live.add(doc.id);
    if (known.get(doc.id) === doc.hash) continue;
    await store.upsert(doc.id, doc.hash, await embedder.embed(doc.text), doc.text);
    embedded++;
  }
  for (const id of known.keys()) if (!live.has(id)) await store.delete(id);
  return { embedded, skipped: docs.length - embedded };
}

export class MemoryStore implements VectorStore {
  private rows = new Map<string, { hash: string; vector: number[]; text: string }>();
  async hashes(): Promise<Map<string, string>> {
    return new Map([...this.rows].map(([id, r]): [string, string] => [id, r.hash]));
  }
  async upsert(id: string, hash: string, vector: number[], text: string): Promise<void> {
    this.rows.set(id, { hash, vector, text });
  }
  async delete(id: string): Promise<void> {
    this.rows.delete(id);
  }
}
```

Key lines:
- `toKbDoc` builds the text that gets embedded. The hash covers the same text. So a change in any description or type changes the hash.
- `refreshKb` compares hashes before it calls the embedder. Skipping an unchanged table is the saving that matters at scale.
- The deletion loop handles dropped tables. Without it, the agent keeps recommending tables that no longer exist.
- The store does not know about the embedding model. In production, store the model name next to each vector, as noted in the deep dive.

The second block is a SQL guard for the tool that runs queries. It is a first filter. The database role remains the real boundary.

```ts
import { Client } from 'pg';

const FORBIDDEN = /\b(insert|update|delete|drop|alter|create|grant|revoke|truncate|copy|call|do|set|reset|lock|vacuum|analyze)\b/i;
const TABLE_REF = /\b(?:from|join)\s+("?)([a-z_][a-z0-9_]*)\1(?:\s*\.\s*("?)([a-z_][a-z0-9_]*)\3)?/gi;

export function guardSql(sql: string, allowedSchemas: readonly string[]): string {
  const body = sql.trim().replace(/;\s*$/, '');
  if (body.includes(';')) throw new Error('multiple statements are not allowed');
  if (!/^(select|with)\b/i.test(body)) throw new Error('only SELECT queries are allowed');
  if (FORBIDDEN.test(body)) throw new Error('forbidden keyword');
  for (const m of body.matchAll(TABLE_REF)) {
    const schema = m[4] === undefined ? undefined : m[2].toLowerCase();
    if (schema === undefined) throw new Error(`table must be schema-qualified: ${m[2]}`);
    if (!allowedSchemas.includes(schema)) throw new Error(`schema not allowed: ${schema}`);
  }
  return body;
}

export async function runReadOnly(client: Client, sql: string, limit = 500) {
  const safe = guardSql(sql, ['curated']);
  await client.query('BEGIN READ ONLY');
  try {
    await client.query("SET LOCAL statement_timeout = '5s'");
    const res = await client.query(`SELECT * FROM (${safe}\n) AS q LIMIT ${limit}`);
    await client.query('COMMIT');
    return res.rows;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  }
}
```

Key lines:
- `FORBIDDEN` blocks writes and session changes by keyword. It is a filter, not a parser. A string literal that contains the word `update` is rejected too. That is a safe false positive.
- The `TABLE_REF` loop rejects unqualified tables. This also rejects CTE names (named sub-queries). A production version should allow them by collecting the CTE names first.
- `BEGIN READ ONLY` makes any write fail inside the database. This works even if the guard missed it.
- The newline before `) AS q` stops a trailing `--` comment from swallowing the closing parenthesis.
- The row limit is applied outside the model's SQL. So the model cannot remove it.

The third block is the database side: a read-only role with a timeout and a grant on one schema. It assumes PostgreSQL 16 or later.

```sql
CREATE ROLE agent_ro NOLOGIN;
GRANT USAGE ON SCHEMA curated TO agent_ro;
GRANT SELECT ON ALL TABLES IN SCHEMA curated TO agent_ro;
ALTER DEFAULT PRIVILEGES IN SCHEMA curated GRANT SELECT ON TABLES TO agent_ro;

ALTER ROLE agent_ro SET default_transaction_read_only = on;
ALTER ROLE agent_ro SET statement_timeout = '5s';

CREATE ROLE agent_login LOGIN;
GRANT agent_ro TO agent_login;
```

Key lines:
- The role has no grant on `raw`. Raw tables are not reachable, even by a bad query.
- `ALTER DEFAULT PRIVILEGES` keeps new curated tables readable by the role. Without it, every new table needs a manual grant.
- Both `ALTER ROLE ... SET` lines apply to every session of that role. So the agent cannot undo them with `SET`. Use `ALTER ROLE` only, not `SET` inside the app code.
- Set the password for `agent_login` outside this script, for example with `\password`. Store it in Vault.

The fourth block is the tool contract the model sees. It is plain JSON Schema inside an MCP tool definition.

```json
{
  "name": "run_readonly_query",
  "description": "Run one SELECT against the curated schema. Returns at most 500 rows.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "sql": { "type": "string", "maxLength": 4000 },
      "reason": { "type": "string", "description": "Why the answer needs this query" }
    },
    "required": ["sql"],
    "additionalProperties": false
  }
}
```

Key lines:
- `additionalProperties: false` rejects extra arguments the model invents.
- `maxLength` limits the input size before any parsing happens.
- The description states the row limit. So the model plans for cut-short results.
- `reason` is logged with the query. It helps in the audit trail when a result is questioned later.

## Practical implementation

Build the refresh and the guard against a local PostgreSQL database. Lab id: `lab-ai`.

1. Start PostgreSQL 16 locally. Create a `curated` schema with three tables: `users`, `deposits`, `orders`. Add a `raw` schema with one table that the agent must not reach.
2. Run the SQL role block from the code walkthrough. Log in as `agent_login` and confirm that `SELECT * FROM raw.<table>` fails with a permission error.
3. Write `TableMeta` objects for the three curated tables, with one-sentence descriptions. Run `refreshKb` twice with the `MemoryStore`. Expected result: the first run reports `embedded: 3`. The second reports `embedded: 0, skipped: 3`.
4. Change one column description and run again. Expected result: `embedded: 1`.
5. Run `guardSql` on these inputs and record the error text: `DELETE FROM curated.users`, `SELECT * FROM users`, `SELECT 1; DROP TABLE curated.users`, `SELECT * FROM raw.events`. Each must throw.
6. Run `runReadOnly` with `SELECT count(*) FROM curated.deposits`, then with `SELECT pg_sleep(10)`. Expected result: the first returns one row. The second fails with a statement timeout after about 5 seconds.

Evidence to paste: the output of steps 2, 3 (both runs), 5 and 6, and the result of the query that fails in step 2.

## Common mistakes

- **Enforcing rules in the prompt** — the model follows prompts most of the time, and injection can override it — put every hard rule in the database role and the tool middleware.
- **Giving the agent the warehouse owner account** — owners bypass row-level policies unless the policy is forced, and they can write — create a dedicated read-only role with its own login.
- **Letting the model choose the row limit** — a limit the model can remove is not a limit — apply the limit outside the model's SQL, as `runReadOnly` does.
- **Re-embedding the whole catalog on every run** — slow, expensive and leaves the index half-updated during the run — compare content hashes and embed only changed items.
- **Trusting vector search alone for identifiers** — exact column and table names are often lost in embeddings — add keyword search and merge the two result lists.
- **Scoring the agent with one accuracy number** — one number hides retrieval failures, SQL failures and invented numbers — score execution, result match, retrieval and answer grounding separately.
- **Keeping no record of which model produced each vector** — after a model change, old and new vectors mix silently — store the model name and version with every vector and re-index on change.
- **Returning raw database errors to the model** — stack traces leak schema details and do not help the model recover — return a short structured error with the reason and the allowed next step.

## What you can skip

- **Model training and fine-tuning** — the design here uses hosted models through a gateway, so training is out of scope for the interview.
- **Prompt tricks** — the safety argument rests on roles and validation, which do not depend on prompt wording.

## References

- [PostgreSQL documentation](https://www.postgresql.org/docs/current/)
- [pgvector](https://github.com/pgvector/pgvector)
- [node-postgres](https://node-postgres.com/)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [OpenMetadata](https://open-metadata.org/)
