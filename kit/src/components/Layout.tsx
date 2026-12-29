import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useProgress } from '../progress'
import { ChoiceBar, useChoice, useChoiceInUrl } from '../choice'
import { Icon } from './Icon'
import { Search } from './Search'
import { Tutor } from './Tutor'
import { byId, modules, sectors, track } from '../track'
import { lang, languages, setLang, sitePrefix, t } from '../i18n'

const groups: [string, [string, string, string][]][] = [
  [
    t('Start here'),
    [
      ['/', t('My path'), 'branch'],
      ...(sectors.length ? [['/sector', t('Your sector'), 'app'] as [string, string, string]] : []),
      ['/ai', t('Work with AI'), 'ai'],
    ],
  ],
  [
    t('Practice'),
    [
      ['/sim', t('Simulations'), 'play'],
      ['/lab', t('Prompt lab'), 'comment'],
    ],
  ],
  [
    t('Reference'),
    [
      ['/words', t('Word index'), 'book'],
      ...(track.market ? [['/market', t('Job market'), 'chart'] as [string, string, string]] : []),
      ['/sources', t('Sources'), 'doc'],
    ],
  ],
]

function ThemeButton() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)
  const flip = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    localStorage.setItem('hub-theme', next)
    setTheme(next)
  }
  const label = theme === 'dark' ? t('Light theme') : t('Dark theme')
  return (
    <button className="icon-btn" aria-label={label} title={label} onClick={flip}>
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
    </button>
  )
}

const starters: Record<string, string[]> = {
  frontend: [
    t('What does the browser do before the first paint?'),
    t('When do I need useEffect?'),
    t('How do I review code that AI wrote?'),
  ],
  backend: [
    t('Why do slow calls empty the connection pool?'),
    t('When do I need a queue?'),
    t('How do I review code that AI wrote?'),
  ],
  'ai-fluency': [
    t('What makes a prompt fail?'),
    t('How do I test an AI answer?'),
    t('What must I never paste into an AI tool?'),
  ],
  ceo: [
    t('What does a CEO decide alone?'),
    t('How long does our cash last?'),
    t('How do I earn the trust of a first customer?'),
  ],
}
const lessonLink = (path: string) => {
  const m = byId(/([a-z0-9-]+?)(?:\.(?:levels|visual))?(?:\.(?:md|json))?$/.exec(path)?.[1])
  return m && { href: `#/m/${m.id}`, title: m.title }
}

// With two languages the button names the other one. With more it is a list.
function LanguageSwitch() {
  const others = languages.filter(({ code }) => code !== lang)
  if (others.length > 1)
    return (
      <select className="lang-list" aria-label={t('Language')} value={lang} onChange={(e) => setLang(e.target.value)}>
        {languages.map(({ code, name }) => (
          <option key={code} value={code} lang={code}>
            {name}
          </option>
        ))}
      </select>
    )
  return others.map(({ code, name }) => (
    <button key={code} className="icon-btn text" lang={code} aria-label={name} onClick={() => setLang(code)}>
      {code.toUpperCase()}
    </button>
  ))
}

export function Layout() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [{ read }] = useProgress()
  const { level, sector } = useChoice()
  useChoiceInUrl(pathname)
  useEffect(() => {
    setOpen(false)
    window.scrollTo(0, 0)
  }, [pathname])
  const isRead = (id: string) => read.includes(`${id}@${level}`)
  const here =
    modules.find((m) => pathname.startsWith(`/m/${m.id}`))?.phase ??
    track.phases.find((p) => modules.some((m) => m.phase === p.n && !isRead(m.id)))?.n
  const site = `..${sitePrefix}`
  return (
    <div className={open ? 'shell open' : 'shell'}>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
      >
        {t('Skip to content')}
      </a>
      <aside className="side">
        <nav id="side-nav" aria-label={t('Track')}>
          <a className="back" href={`${site}/interviews/`}>
            <Icon name="back" size={16} />
            {t('All interviews')}
          </a>
          <div className="brand">
            <span aria-hidden>{track.title[0]}</span>
            <p>
              <strong>{track.title}</strong>
              <small>
                {t('{n} of {all} modules', { n: modules.filter((m) => isRead(m.id)).length, all: modules.length })}
              </small>
            </p>
          </div>
          {groups.map(([title, links]) => (
            <div key={title} className="side-group">
              <p>{title}</p>
              <ul>
                {links.map(([to, label, icon]) => (
                  <li key={to}>
                    <NavLink to={to} end={to === '/'}>
                      <Icon name={icon} size={18} />
                      {label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="side-group">
            <p>{t('Around this interview')}</p>
            <ul>
              <li>
                <a href={`${site}/roles/`}>
                  <Icon name="target" size={18} />
                  {t('Jobs')}
                </a>
              </li>
              <li>
                <a href={`${site}/company/`}>
                  <Icon name="layers" size={18} />
                  {t('Company map')}
                </a>
              </li>
              <li>
                <a href={`${__REPO__}/tree/main/courses/${track.slug}/content`} rel="noopener">
                  <Icon name="code" size={18} />
                  {t('Improve this course')}
                </a>
              </li>
            </ul>
          </div>
          <div className="side-group">
            <p>{t('Track')}</p>
            {track.phases.map((phase) => {
              const own = modules.filter((m) => m.phase === phase.n)
              return (
                <details key={`${phase.n}${here === phase.n}`} open={here === phase.n}>
                  <summary>
                    {phase.title}
                    <small>
                      {own.filter((m) => isRead(m.id)).length}/{own.length}
                    </small>
                  </summary>
                  <ul>
                    {own.map((m) => (
                      <li key={m.id}>
                        <NavLink to={`/m/${m.id}`}>
                          {m.title}
                          {isRead(m.id) && (
                            <span className="tick" aria-label={t('done')}>
                              <Icon name="check" size={15} />
                            </span>
                          )}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </details>
              )
            })}
          </div>
        </nav>
      </aside>
      <div className="page">
        <header className="topbar">
          <button
            className="icon-btn menu"
            aria-expanded={open}
            aria-controls="side-nav"
            aria-label={open ? t('Close') : t('Menu')}
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? 'x' : 'menu'} size={20} />
          </button>
          <Search />
          <LanguageSwitch />
          <ThemeButton />
        </header>
        <main id="main" tabIndex={-1}>
          {pathname !== '/words' && <ChoiceBar />}
          <Outlet />
        </main>
      </div>
      <Tutor
        workspace={track.slug}
        starters={starters[track.slug] ?? []}
        lessonLink={lessonLink}
        context={`${level}${sector ? `, ${sector.title}` : ''}`}
      />
    </div>
  )
}
