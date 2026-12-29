import { Head, ModuleLinks, Out } from '../components/Bits'
import { track } from '../track'
import { t } from '../i18n'

export function Market() {
  const m = track.market!
  return (
    <>
      <Head title={t('What employers ask for')}>
        {t(
          'We read {ads} public job posts from {companies} companies. This is how many of them mention each subject, what it means in practice, and where to study it.',
          { ads: m.ads, companies: m.companies },
        )}
      </Head>
      <ol className="market">
        {m.rows.map((r) => (
          <li key={r.k}>
            <div className="bar-head">
              <strong>{r.k}</strong>
              <span>{r.pct}%</span>
            </div>
            <div className="bar" aria-hidden>
              <i style={{ transform: `scaleX(${r.pct / 100})` }} />
            </div>
            <p>
              {r.means}{' '}
              <span className="muted">
                {t('{ads} posts, {companies} companies.', { ads: r.ads, companies: r.companies })}
              </span>
            </p>
            <ModuleLinks ids={r.modules} />
          </li>
        ))}
      </ol>
      <h2>{t('In their own words')}</h2>
      <div className="quotes">
        {m.quotes.map((q) => (
          <blockquote key={q.url}>
            <p>{q.text}</p>
            <footer>
              <Out href={q.url}>
                {q.company}, {q.role}
              </Out>
            </footer>
          </blockquote>
        ))}
      </div>
      <h2>{t('How we counted')}</h2>
      <p className="lead">{m.note}</p>
      <details className="plain">
        <summary>{t('Companies in the sample')}</summary>
        <p>{m.names.map((n) => n[0].toUpperCase() + n.slice(1)).join(', ')}</p>
      </details>
    </>
  )
}
