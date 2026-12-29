import { Fragment, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { tech } from '../content/tech'
import { Mermaid } from '../components/Code'
import type { Priority } from '../types'

const flows = [
  {
    title: 'Service data to Kafka (outbox + CDC)',
    chart: `flowchart LR
  S[Service] -->|one transaction| DB[(PostgreSQL)]
  DB -->|business row + outbox row| W[WAL wal_level=logical]
  W -->|pgoutput publication| D[Debezium on Kafka Connect]
  D -->|EventRouter: topic=aggregate_type, key=aggregate_id| K[(Kafka)]
  K --> C[Consumers dedup on idempotency-key]
  C --> A[(Analytics storage)]`,
  },
  {
    title: 'Push-notification stream processing',
    chart: `flowchart LR
  T1[send / not-send / open topics]
  T1 --> J[join.events topic]
  J --> DD[Dedup WindowStore]
  DD --> SP[Wall-clock suppression]
  SP --> E1[leftJoin campaigns KTable]
  E1 -->|title null: retry| J
  E1 --> E2[leftJoin contacts KTable]
  E2 --> F[final topic]`,
  },
  {
    title: 'Data and analytics agent',
    chart: `flowchart LR
  OM[Metadata catalog] --> DAG[Scheduled DAG: diff, embed]
  DAG --> VI[(Vector index KB)]
  U[User] --> H[Agent harness]
  VI --> H
  MEM[(Long-term memory)] --> H
  H --> LL[LLM gateway] --> P[LLM providers]
  H -->|read-only role-scoped SQL, audited| DWH[(Warehouse raw + curated)]
  H --> LF[Langfuse traces]
  H --> PR[Prometheus tool metrics]`,
  },
  {
    title: 'Internal LLM gateway',
    chart: `flowchart LR
  W[Internal workloads] --> I[Ingress with a long idle timeout] --> L[LLM gateway pods]
  L --> PG[(PostgreSQL spend, keys, logs)]
  L --> R[(Redis cache)]
  L --> P[OpenAI / Anthropic / Gemini / Bedrock ...]
  V[Vault] --> KS[K8s Secrets] --> L
  PM[Prometheus per-pod scrape] --> G[Grafana]
  PM --> KD[KEDA ScaledObject] --> L
  A[ArgoCD + Helm] --> L`,
  },
  {
    title: 'Real-time support chat',
    chart: `flowchart LR
  M[Mobile app] <-->|bidi gRPC over HTTP/2, heartbeat, cursor resume| LB[Load balancer] <--> C[Chat service]
  C -->|REST| LCI[Support desk integration]
  LCI --> K[(Kafka chat events)]
  K --> C
  C <--> RP[Redis Pub/Sub cross-pod]
  C --> PG[(PostgreSQL JSONB)]
  C --> AI[AI Assistant RAG on PGVector]`,
  },
]

export function TechMap() {
  const [params] = useSearchParams()
  const [prio, setPrio] = useState<Priority | 'all'>('all')
  const [open, setOpen] = useState<string | null>(params.get('t'))
  const rows = useMemo(() => tech.filter((t) => prio === 'all' || t.priority === prio), [prio])

  return (
    <div className="page wide">
      <header className="page-head">
        <div>
          <h1>Technology map</h1>
          <p className="muted">The tools and ideas a data platform team works with, and how deep you need to know each one.</p>
        </div>
      </header>
      <div className="filters">
        <div className="seg">{(['all', 'P0', 'P1', 'P2', 'P3'] as const).map((p) => <button key={p} className={prio === p ? 'on' : ''} onClick={() => setPrio(p)}>{p}</button>)}</div>
        <span className="muted small">{rows.length} entries</span>
      </div>
      <div className="table-wrap">
        <table className="tech-table">
          <thead><tr><th>Technology</th><th>Category</th><th>Priority</th><th>Required depth</th></tr></thead>
          <tbody>
            {rows.map((t) => (
              <Fragment key={t.name}>
                <tr className="clickable" onClick={() => setOpen(open === t.name ? null : t.name)}>
                  <td><strong>{t.name}</strong></td>
                  <td>{t.category}</td>
                  <td><b className={`prio ${t.priority}`}>{t.priority}</b></td>
                  <td className="small">{t.depth}</td>
                </tr>
                {open === t.name && (
                  <tr className="detail">
                    <td colSpan={4}>
                      <dl className="dl">
                        <dt>Problem solved</dt><dd>{t.problem}</dd>
                        <dt>Implementation details</dt><dd>{t.details}</dd>
                        <dt>Relevance to the role</dt><dd>{t.jobRelevance}</dd>
                        <dt>Interview relevance</dt><dd>{t.interview}</dd>
                        <dt>Related</dt><dd>{t.related.join(', ') || '—'}</dd>
                      </dl>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      <h2>How the pieces connect</h2>
      <p className="muted">Five typical systems. Each diagram stands on its own.</p>
      <div className="grid2">
        {flows.map((f) => (
          <section key={f.title} className="card">
            <h3>{f.title}</h3>
            <Mermaid chart={f.chart} />
          </section>
        ))}
      </div>
    </div>
  )
}
