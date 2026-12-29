import { Link, useParams } from 'react-router-dom'
import { Head, List, Out, Prompt } from '../components/Bits'
import { Doc } from '../components/Doc'
import { Icon } from '../components/Icon'
import { paint, skillOf, track } from '../track'
import { isSource, t } from '../i18n'

export function WithAi() {
  const { id } = useParams()
  const r = track.recipes.find((x) => x.id === id)
  if (r) {
    const skill = skillOf(r.skill)
    return (
      <Doc
        view={r.id}
        style={paint('leaf')}
        head={
          <>
            <p>
              <Link to="/ai">{t('All playbooks')}</Link>
            </p>
            <header className="cover">
              <div>
                <h1>{r.title}</h1>
                <p>{r.when}</p>
              </div>
            </header>
          </>
        }
      >
        <aside className="signal">
          <strong>{t('You decide')}</strong>
          <p>{r.youDecide}</p>
        </aside>
        <h2>{t('The steps')}</h2>
        <ol className="steps">
          {r.steps.map((s) => (
            <li key={s.title}>
              <strong>{s.title}</strong>
              <p>{s.detail}</p>
            </li>
          ))}
        </ol>
        <h2>{t('The prompt')}</h2>
        <Prompt text={r.prompt} />
        <h2>{t('Before you call it done')}</h2>
        <div className="pair">
          <div className="yes">
            <h3>{t('Proof that it worked')}</h3>
            <List items={r.proof} kind="cold" />
          </div>
          <div className="no">
            <h3>{t('Common traps')}</h3>
            <List items={r.traps} kind="bad" />
          </div>
        </div>
        {skill && (
          <>
            <h2>{t('A tool that helps')}</h2>
            <p>
              <Out href={skill.url}>{skill.name}</Out>{' '}
              <span className="muted">{t('from {repo}.', { repo: skill.repo })}</span> {skill.use}
            </p>
          </>
        )}
      </Doc>
    )
  }
  return (
    <>
      <Head title={t('Work with AI')}>
        {track.slug === 'ai-fluency'
          ? t('A method for any task, and playbooks for the work most people do.')
          : t('How to do the work of a {role} with AI: one method, then a playbook for each common job.', {
              role: isSource ? track.title.toLowerCase() : track.title,
            })}
      </Head>
      <h2>{t('The method')}</h2>
      <div className="table-wrap" tabIndex={0}>
        <table className="method">
          <thead>
            <tr>
              <th>{t('Step')}</th>
              <th>{t('You')}</th>
              <th>{t('AI')}</th>
              <th>{t('What proves it')}</th>
            </tr>
          </thead>
          <tbody>
            {track.method.map((s) => (
              <tr key={s.step}>
                <th scope="row">{s.step}</th>
                <td>{s.you}</td>
                <td>{s.ai}</td>
                <td>{s.evidence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2>{t('Playbooks')}</h2>
      <ul className="tasks">
        {track.recipes.map((x) => (
          <li key={x.id}>
            <Link to={`/ai/${x.id}`}>
              <span className="tile">
                <Icon name="ai" size={18} />
              </span>
              <span className="task-text">
                <strong>{x.title}</strong>
                <span>{x.when}</span>
              </span>
              <small>{t('{n} steps', { n: x.steps.length })}</small>
            </Link>
          </li>
        ))}
      </ul>
      <p className="lead" style={{ marginTop: 24 }}>
        {t('Every module also has a “With AI” tab with a prompt for its own subject. Practise writing them in the')}{' '}
        <Link to="/lab">{t('prompt lab')}</Link>.
      </p>
    </>
  )
}
