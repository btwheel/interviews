import { Head, Out } from '../components/Bits'
import { track } from '../track'
import type { Skill } from '../types'
import { t } from '../i18n'

const Tools = ({ items }: { items: Skill[] }) => (
  <ul className="res">
    {items.map((s) => (
      <li key={s.repo + s.name}>
        <Out href={s.url}>{s.name}</Out>
        <span className="muted"> {s.repo}</span>
        <p>{s.use}</p>
      </li>
    ))}
  </ul>
)

export function Sources() {
  return (
    <>
      <Head title={t('Tools and sources')}>
        {t('Skills to give an agent, repositories worth reading, and what this track is built on.')}
      </Head>
      <h2>{t('Skills for your agent')}</h2>
      <p className="lead">
        {t(
          'A skill is a folder with instructions that an agent loads when a task matches. Read a skill before you install it: it can run commands on your machine.',
        )}
      </p>
      <Tools items={track.skills} />
      <h2>{t('Repositories')}</h2>
      <Tools items={track.repos} />
      <h2>{t('Sources')}</h2>
      <ul className="res">
        {track.sources.map((s) => (
          <li key={s.url}>
            <Out href={s.url}>{s.title}</Out>
            <span className="muted"> {s.source}</span>
            <p>{s.used}</p>
          </li>
        ))}
      </ul>
    </>
  )
}
