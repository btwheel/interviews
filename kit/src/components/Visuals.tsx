import { useState } from 'react'
import type { Visual } from '../types'
import { Inline } from './Bits'
import { Icon } from './Icon'
import { t } from '../i18n'

export function BigPicture({ v }: { v: Visual }) {
  return (
    <section>
      <h2>{t('The big picture')}</h2>
      <div className="why">
        <div className="no">
          <h3>
            <Icon name="x" size={17} />
            {t('Without it')}
          </h3>
          <p>
            <Inline>{v.why.problem}</Inline>
          </p>
        </div>
        <div className="yes">
          <h3>
            <Icon name="check" size={17} />
            {t('With it')}
          </h3>
          <p>
            <Inline>{v.why.fix}</Inline>
          </p>
        </div>
      </div>
      <p className="used">
        <b>{t('Used for')}</b>
        {v.why.useWhen.map((u) => (
          <span key={u}>{u}</span>
        ))}
      </p>
      <figure className="flow">
        <figcaption>{v.flow.title}</figcaption>
        <ol style={{ ['--n' as string]: v.flow.steps.length }}>
          {v.flow.steps.map((s) => (
            <li key={s.label}>
              <span className="node">
                <Icon name={s.icon} size={22} />
              </span>
              <strong>{s.label}</strong>
              <p>
                <Inline>{s.note}</Inline>
              </p>
            </li>
          ))}
        </ol>
      </figure>
    </section>
  )
}

const videoId = (url: string) => /(?:v=|youtu\.be\/)([\w-]{11})/.exec(url)?.[1]

function Clip({ m }: { m: Visual['media'][number] }) {
  const [on, setOn] = useState(false)
  const id = videoId(m.url)
  if (!id) return null
  return (
    <figure>
      {on ? (
        <div>
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&cc_load_policy=1`}
            title={m.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>
      ) : (
        <button onClick={() => setOn(true)} aria-label={t('Play {title}', { title: m.title })}>
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" />
          <span className="play">
            <Icon name="play" size={24} />
          </span>
          {m.minutes && <span className="mins">{t('{n} min', { n: m.minutes })}</span>}
        </button>
      )}
      <figcaption>
        <strong>{m.title}</strong>
        <p>{m.why}</p>
        <a className="small" href={m.url} target="_blank" rel="noreferrer">
          {t('{source} on YouTube', { source: m.source })}
        </a>
      </figcaption>
    </figure>
  )
}

export function Watch({ v }: { v: Visual }) {
  const clips = v.media.filter((m) => videoId(m.url)),
    links = v.media.filter((m) => !videoId(m.url))
  if (!v.media.length) return null
  return (
    <section>
      <h2>{t('Watch and explore')}</h2>
      <div className="watch">
        {clips.map((m) => (
          <Clip key={m.url} m={m} />
        ))}
      </div>
      {links.length > 0 && (
        <ul className="res" style={{ marginTop: 24 }}>
          {links.map((m) => (
            <li key={m.url}>
              <a href={m.url} target="_blank" rel="noreferrer">
                {m.title}
              </a>
              <span className="muted">
                {' '}
                {m.source}, {t('try it')}
              </span>
              <p>{m.why}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function Cheat({ v }: { v: Visual }) {
  return (
    <section>
      <h2>{t('Interview cheat sheet')}</h2>
      <p className="remember">
        <Inline>{v.remember}</Inline>
      </p>
      <div className="cheat">
        {v.cheat.map((c) => (
          <details key={c.q} className="question">
            <summary>
              <Inline>{c.q}</Inline>
            </summary>
            <p className="spoken">
              <Inline>{c.a}</Inline>
            </p>
          </details>
        ))}
      </div>
    </section>
  )
}
