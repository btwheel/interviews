import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CopyButton, Head, Inline, List, Prompt } from '../components/Bits'
import { Icon } from '../components/Icon'
import { toggle, useProgress } from '../progress'
import { byId, modules } from '../track'
import { speak, t } from '../i18n'

export function Lab() {
  const [{ drafts, checks }] = useProgress()
  return (
    <>
      <Head title={t('Prompt lab')}>
        {t('Read a real task, write the prompt, then judge it with the same checks an interviewer would use.')}
      </Head>
      <ul className="tasks">
        {modules.map((m) => (
          <li key={m.id}>
            <Link to={`/lab/${m.id}`}>
              <span className="tile">
                <Icon name="ai" size={18} />
              </span>
              <span className="task-text">
                <strong>{m.title}</strong>
                <span>{m.ai.scenario}</span>
              </span>
              <small>
                {drafts[m.id] ? t('{n} of {all}', { n: checks[m.id]?.length ?? 0, all: m.ai.checks.length }) : ''}
              </small>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}

export function LabTask() {
  const { id } = useParams()
  const m = byId(id)
  return m ? (
    <Task key={m.id} id={m.id} />
  ) : (
    <p className="lead">
      {t('This task does not exist.')} <Link to="/lab">{t('Back to the lab')}</Link>
    </p>
  )
}

function Task({ id }: { id: string }) {
  const m = byId(id)!
  const [{ drafts, checks }, update] = useProgress()
  const [shown, setShown] = useState(false)
  const draft = drafts[id] ?? '',
    passed = checks[id] ?? []
  const coach = `Judge a prompt that I wrote. Do not do the task in the prompt.

Task: ${m.ai.scenario}

My prompt:
"""
${draft}
"""

For each check answer yes, partly or no, and quote the words that decide it:
${m.ai.checks.map((c, i) => `${i + 1}. ${c}`).join('\n')}

Then tell me the most likely wrong result that my prompt would allow, and ask me one question that would help me improve it. Do not rewrite the prompt for me.${speak}`
  return (
    <article>
      <p>
        <Link to="/lab">{t('All tasks')}</Link>
      </p>
      <Head title={m.title}>{m.ai.scenario}</Head>
      <label className="field">
        <span>{t('Your prompt')}</span>
        <textarea
          rows={11}
          value={draft}
          spellCheck={false}
          placeholder={t('Goal, context, limits, output, and how you will check it')}
          onChange={(e) => update((p) => ({ drafts: { ...p.drafts, [id]: e.target.value } }))}
        />
      </label>
      <fieldset className="checks">
        <legend>{t('Judge it honestly')}</legend>
        {m.ai.checks.map((c, i) => (
          <label key={c}>
            <input
              type="checkbox"
              checked={passed.includes(i)}
              onChange={() => update((p) => ({ checks: { ...p.checks, [id]: toggle(p.checks[id] ?? [], i) } }))}
            />
            <span>
              <Inline>{c}</Inline>
            </span>
          </label>
        ))}
      </fieldset>
      <div className="actions">
        <button className="btn primary" onClick={() => setShown(!shown)} aria-expanded={shown}>
          {shown ? t('Hide the comparison') : t('Compare with ours')}
        </button>
        {draft.trim() && <CopyButton className="btn" text={coach} label={t('Copy a request for feedback')} />}
      </div>
      <p className="muted small">
        {t('The feedback request works in any assistant. Nothing you write here leaves your browser.')}
      </p>
      {shown && (
        <>
          <h2>{t('What most people write')}</h2>
          <blockquote className="weak">{m.ai.weak}</blockquote>
          <h2>{t('A stronger version')}</h2>
          <Prompt text={m.ai.strong} />
          <h2>{t('Why it is stronger')}</h2>
          <List items={m.ai.why} />
        </>
      )}
    </article>
  )
}
