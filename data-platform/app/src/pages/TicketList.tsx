import { Link } from 'react-router-dom'
import { tickets } from '../content/tickets'
import { useProgress } from '../store/progress'

const copy = {
  challenge: {
    title: 'Design challenges',
    intro: 'Five larger problems shaped like the work of a data platform team. All scenarios are fictional.',
  },
  work: {
    title: 'Engineering work simulator',
    intro: 'Tickets and incidents to work through step by step: read the context, write your answer for each step, then compare it with the reference. Incidents come with metric series and logs. All scenarios are fictional.',
  },
}

export function TicketList({ kind }: { kind: 'challenge' | 'work' }) {
  const { state } = useProgress()
  const items = tickets.filter((t) => (kind === 'challenge' ? t.kind === 'challenge' : t.kind !== 'challenge'))
  const base = kind === 'challenge' ? '/design' : '/simulator'
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>{copy[kind].title}</h1>
          <p className="muted">{copy[kind].intro}</p>
        </div>
      </header>
      <div className="cards">
        {items.map((t) => {
          const p = state.tickets[t.id]
          const answered = p ? Object.values(p.answers).filter((a) => a.trim().length > 0).length : 0
          return (
            <Link key={t.id} to={`${base}/${t.id}`} className="card link-card">
              <div className="row between">
                <span className={`kind kind-${t.kind}`}>{t.kind === 'incident' ? 'Incident' : t.kind === 'ticket' ? 'Ticket' : 'Challenge'}</span>
                <span className={p?.done ? 'status st-completed' : answered ? 'status st-in-progress' : 'status st-available'}>
                  {p?.done ? 'Done' : answered ? `${answered}/${t.steps.length} steps` : 'Not started'}
                </span>
              </div>
              <h3>{t.title}</h3>
              <p className="muted small">{t.context.slice(0, 180)}{t.context.length > 180 ? '…' : ''}</p>
              <p className="small label-line">{t.label}</p>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
