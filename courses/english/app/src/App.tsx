import { NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Icon } from './components/Icons'
import { Search } from './components/Search'
import { useTheme } from './components/theme'
import { useStore, streak } from './lib/store'
import Today from './pages/Today'
import Watch from './pages/Watch'
import Listen from './pages/Listen'
import Shadowing from './pages/Shadowing'
import Vocabulary from './pages/Vocabulary'
import Grammar from './pages/Grammar'
import GrammarTopic from './pages/GrammarTopic'
import Writing from './pages/Writing'
import WritingTask from './pages/WritingTask'
import Reading from './pages/Reading'
import Reader from './pages/Reader'
import Speaking from './pages/Speaking'
import Progress from './pages/Progress'

const GROUPS: { label: string; items: [string, string, string][] }[] = [
  { label: 'Start', items: [['/', 'Today', 'today']] },
  {
    label: 'Input',
    items: [
      ['/watch', 'Watching', 'watch'],
      ['/listen', 'Listening', 'listen'],
      ['/reading', 'Reading', 'reading'],
    ],
  },
  {
    label: 'Build',
    items: [
      ['/vocabulary', 'Vocabulary', 'vocab'],
      ['/grammar', 'Grammar', 'grammar'],
    ],
  },
  {
    label: 'Output',
    items: [
      ['/shadowing', 'Shadowing', 'shadow'],
      ['/speaking', 'Speaking', 'speaking'],
      ['/writing', 'Writing', 'writing'],
    ],
  },
  { label: 'Track', items: [['/progress', 'Progress and mistakes', 'progress']] },
]
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'] as const

export default function App() {
  const { state, update } = useStore()
  const { theme, toggle } = useTheme()
  const { pathname } = useLocation()
  const [menu, setMenu] = useState(false)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('english-sidebar') === '1')
  useEffect(() => {
    window.scrollTo(0, 0)
    setMenu(false)
  }, [pathname])
  useEffect(() => {
    localStorage.setItem('english-sidebar', collapsed ? '1' : '0')
  }, [collapsed])
  const open = state.mistakes.filter((m) => !m.fixed).length
  const section =
    GROUPS.flatMap((g) => g.items).find(([to]) => (to === '/' ? pathname === '/' : pathname.startsWith(to)))?.[1] ?? ''
  const days = streak(state.log)
  return (
    <div className={collapsed ? 'shell collapsed' : 'shell'}>
      <nav className={menu ? 'side open' : 'side'}>
        <div className="side-top">
          <a className="hub" href="/interviews/">
            <Icon name="back" size={14} />
            All interviews
          </a>
          <button
            className="icon-btn side-toggle"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <Icon name="sidebar" size={17} />
          </button>
        </div>
        <NavLink to="/" className="brand">
          <span className="brand-mark">E</span>
          <span className="brand-text">
            <b>English</b>
            <span>studio</span>
          </span>
        </NavLink>
        {GROUPS.map((g) => (
          <div key={g.label} className="nav-group">
            <p className="nav-label">{g.label}</p>
            {g.items.map(([to, label, icon]) => (
              <NavLink key={to} to={to} end={to === '/'} className="nav" title={collapsed ? label : undefined}>
                <Icon name={icon} />
                <span className="nav-text grow">{label}</span>
                {to === '/progress' && open > 0 && <span className="tag warn">{open}</span>}
              </NavLink>
            ))}
          </div>
        ))}
        <div className="foot">
          Level {state.level} · {days} day streak
          <br />
          Select any text and press Ask Claude.
        </div>
      </nav>
      <div className="mainwrap">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setMenu((m) => !m)} aria-label="Open navigation">
            <Icon name="sidebar" />
          </button>
          <span className="crumb">{section}</span>
          <span className="spacer" />
          <Search />
          <label className="chip hide-sm" title="Your level sets the daily plan, videos and Claude's answers">
            Level
            <select
              value={state.level}
              onChange={(e) => update((s) => ({ ...s, level: e.target.value as typeof s.level }))}
            >
              {LEVELS.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
          <span className="chip hide-sm" title="Day streak">
            <Icon name="flame" size={15} />
            <b>{days}</b>
          </span>
          <button
            className="icon-btn"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
        </header>
        <main className="main">
          <Routes>
            <Route path="/" element={<Today />} />
            <Route path="/watch" element={<Watch />} />
            <Route path="/watch/:vid" element={<Watch />} />
            <Route path="/listen" element={<Listen />} />
            <Route path="/shadowing" element={<Shadowing />} />
            <Route path="/shadowing/:id" element={<Shadowing />} />
            <Route path="/vocabulary" element={<Vocabulary />} />
            <Route path="/grammar" element={<Grammar />} />
            <Route path="/grammar/:id" element={<GrammarTopic />} />
            <Route path="/writing" element={<Writing />} />
            <Route path="/writing/:id" element={<WritingTask />} />
            <Route path="/reading" element={<Reading />} />
            <Route path="/reading/:id" element={<Reader />} />
            <Route path="/speaking" element={<Speaking />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="*" element={<Today />} />
          </Routes>
        </main>
      </div>
      {menu && <div className="scrim" onClick={() => setMenu(false)} />}
    </div>
  )
}
