import { Link } from 'react-router-dom'
import { Inline, List, Out, Prompt } from '../components/Bits'
import { Doc } from '../components/Doc'
import { Icon } from '../components/Icon'
import { Drill } from '../components/Question'
import { useChoice } from '../choice'
import { paint, titleOf } from '../track'
import { t } from '../i18n'
import { WordList } from '../components/Word'

export function SectorPage() {
  const { level, sector } = useChoice()
  if (!sector) return <p className="lead">{t('This track has no sectors.')}</p>
  const s = sector
  const scenario = s.scenarios.find((x) => x.level === level)
  return (
    <Doc
      key={`${s.id}${level}`}
      view={`${s.id}${level}`}
      style={paint('aqua')}
      head={
        <header className="cover">
          <div>
            <p className="eyebrow">{t('Your sector')}</p>
            <h1>{s.title}</h1>
            <p>{s.summary}</p>
          </div>
        </header>
      }
    >
      <section>
        <h2>{t('What changes here')}</h2>
        <dl className="find">
          {s.different.map((d) => (
            <div key={d.what}>
              <dt>{d.what}</dt>
              <dd>
                <Inline>{d.code}</Inline>
              </dd>
            </div>
          ))}
        </dl>
      </section>
      {scenario && (
        <section>
          <h2>{t('A task for this level')}</h2>
          <div className="task">
            <p>
              <Inline>{scenario.prompt}</Inline>
            </p>
            <details className="part">
              <summary>{t('A strong response')}</summary>
              <p>
                <Inline>{scenario.strong}</Inline>
              </p>
              <h3>{t('They ask next')}</h3>
              <List items={scenario.followups} />
            </details>
          </div>
        </section>
      )}
      <section>
        <h2>{t('Design case')}</h2>
        <p className="lead">
          <Inline>{s.design.prompt}</Inline>
        </p>
        <div className="quad">
          {(
            [
              [t('Requirements'), s.design.requirements, ''],
              [t('Key decisions'), s.design.decisions, 'cold'],
              [t('How it fails'), s.design.failures, 'bad'],
              [t('Trade-offs'), s.design.tradeoffs, ''],
            ] as const
          ).map(([title, items, kind]) => (
            <div key={title}>
              <h3>{title}</h3>
              <List items={items} kind={kind} />
            </div>
          ))}
        </div>
      </section>
      <section>
        <h2>{t('Rules and standards')}</h2>
        <p className="muted">{t('Study material, not legal advice.')}</p>
        <dl className="find">
          {s.rules.map((r) => (
            <div key={r.name}>
              <dt>
                {r.name}
                <br />
                <span className="muted small">{r.region}</span>
              </dt>
              <dd>
                <Inline>{r.changes}</Inline> <Out href={r.url}>{r.source}</Out>
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <h2>{t('With AI in this sector')}</h2>
        <div className="pair">
          <div className="yes">
            <h3>{t('It helps with')}</h3>
            <List items={s.ai.allowed} kind="cold" />
          </div>
          <div className="no">
            <h3>{t('Never paste')}</h3>
            <List items={s.ai.never} kind="bad" />
          </div>
        </div>
        <Prompt text={s.ai.prompt} />
        <h3>{t('Prove the result')}</h3>
        <List items={s.ai.verify} />
      </section>
      <section>
        <h2>{t('In the modules')}</h2>
        <dl className="find">
          {s.modules.map((m) => (
            <div key={m.id}>
              <dt>
                <Link to={`/m/${m.id}`}>{titleOf(m.id)}</Link>
              </dt>
              <dd>
                <Inline>{m.twist}</Inline>
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <h2>{t('Interview questions')}</h2>
        <Drill id={`sector:${s.id}`} questions={s.questions} />
      </section>
      <section>
        <h2>{t('Words')}</h2>
        <WordList keywords={s.keywords} />
      </section>
      <section>
        <h2>{t('Primary sources')}</h2>
        <ul className="shelf">
          {s.resources.map((r) => (
            <li key={r.url}>
              <span>
                <Icon name="doc" />
              </span>
              <div>
                <Out href={r.url}>{r.title}</Out>
                <small>{r.source}</small>
                <p>{r.why}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </Doc>
  )
}
