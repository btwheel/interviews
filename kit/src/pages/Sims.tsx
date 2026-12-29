import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Head } from '../components/Bits'
import { Icon } from '../components/Icon'
import { useChoice } from '../choice'
import { useProgress } from '../progress'
import { cap, paint, sims, type Ground } from '../track'
import type { Sim, SimKind, SimStep } from '../types'
import { t } from '../i18n'

export const kinds: Record<SimKind, { label: string; ground: Ground; icon: string }> = {
  review: { label: t('Pull request review'), ground: 'sky', icon: 'branch' },
  debug: { label: t('Find the bug'), ground: 'rose', icon: 'search' },
  performance: { label: t('Performance'), ground: 'butter', icon: 'chart' },
  incident: { label: t('Live incident'), ground: 'dawn', icon: 'alert' },
  algorithm: { label: t('Fix the algorithm'), ground: 'leaf', icon: 'code' },
  'ai-review': { label: t('Check the AI output'), ground: 'aqua', icon: 'ai' },
  design: { label: t('Design decision'), ground: 'sky', icon: 'layers' },
}

export const stepNames: Record<SimStep['type'], string> = {
  find: t('Review'),
  choose: t('Decide'),
  fix: t('Fix'),
  answer: t('Explain'),
}

export function SimCard({ s }: { s: Sim }) {
  const [{ sims: scores }] = useProgress()
  return (
    <Link className="sim-card" style={paint(kinds[s.kind].ground)} to={`/sim/${s.id}`}>
      <span className="sim-kind">
        <span className="tile">
          <Icon name={kinds[s.kind].icon} size={18} />
        </span>
        {kinds[s.kind].label}
      </span>
      <strong>{s.title}</strong>
      <span className="sim-steps">{s.steps.map((x) => stepNames[x.type]).join(', ')}</span>
      <small>
        {cap(s.level)}, {t('{n} min', { n: s.minutes })}
        {scores[s.id] !== undefined && <b>{scores[s.id]}%</b>}
      </small>
    </Link>
  )
}

export function Sims() {
  const [kind, setKind] = useState<SimKind | 'all'>('all')
  const { level } = useChoice()
  const shown = sims.filter((s) => kind === 'all' || s.kind === kind)
  const mine = shown.filter((s) => s.level === level),
    rest = shown.filter((s) => s.level !== level)
  const present = [...new Set(sims.map((s) => s.kind))]
  return (
    <>
      <Head title={t('Simulations')}>
        {t('Real work with a clock. Review the change, find the cause, fix the code, defend the decision.')}
      </Head>
      <div className="seg" role="group" aria-label={t('Kind of simulation')}>
        <button aria-pressed={kind === 'all'} onClick={() => setKind('all')}>
          {t('All')}
        </button>
        {present.map((k) => (
          <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)}>
            {kinds[k].label}
          </button>
        ))}
      </div>
      <div key={level + kind} className="swap">
        {mine.length > 0 && (
          <section>
            <h2>{t('At your level')}</h2>
            <div className="sim-grid">
              {mine.map((s) => (
                <SimCard key={s.id} s={s} />
              ))}
            </div>
          </section>
        )}
        {rest.length > 0 && (
          <section>
            <h2>{mine.length ? t('Other levels') : t('Nothing at your level here yet. Other levels')}</h2>
            <div className="sim-grid">
              {rest.map((s) => (
                <SimCard key={s.id} s={s} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
