import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { phases, units, problems } from '../content'
import { useProgress } from '../store/progress'
import { useTheme } from './theme'
import { Icon } from './Icons'
import { Search } from './Search'

export function Mark() {
  return (
    <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="8" fill="var(--accent)" />
      <path d="M9 22 16 10l7 12" fill="none" stroke="var(--on-accent)" strokeWidth="2" opacity=".7" />
      <circle cx="16" cy="10" r="3.2" fill="var(--on-accent)" />
      <circle cx="9" cy="22" r="3.2" fill="var(--on-accent)" />
      <circle cx="23" cy="22" r="3.2" fill="var(--on-accent)" opacity=".7" />
    </svg>
  )
}

export function Layout() {
  const { theme, toggle } = useTheme()
  const pr = useProgress()
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('algorithms-sidebar-collapsed') === '1')
  const loc = useLocation()
  useEffect(() => localStorage.setItem('algorithms-sidebar-collapsed', collapsed ? '1' : '0'), [collapsed])
  useEffect(() => {
    setOpen(false)
    window.scrollTo(0, 0)
  }, [loc.pathname])
  const due = pr.dueReviews(problems).length
  const wide = loc.pathname.startsWith('/problems/') || loc.pathname.startsWith('/mock/')
  return (
    <div className={`shell${open ? ' open' : ''}${collapsed ? ' collapsed' : ''}`}>
      <aside className="sidebar">
        <a className="nav-back" href="/interviews/">
          All interviews
        </a>
        <NavLink to="/" className="brand">
          <Mark />
          <span>
            <b>Algorithms</b>
            <small>Interview roadmap</small>
          </span>
        </NavLink>
        <nav className="nav">
          <NavLink to="/" end>
            <Icon name="home" />
            Today
          </NavLink>
          <NavLink to="/roadmap">
            <Icon name="map" />
            Roadmap
          </NavLink>
          <NavLink to="/problems">
            <Icon name="list" />
            All problems
          </NavLink>
          <NavLink to="/lists">
            <Icon name="star" />
            Interview lists
          </NavLink>
          <NavLink to="/review">
            <Icon name="refresh" />
            Review{due > 0 && <span className="nav-badge">{due}</span>}
          </NavLink>
          <NavLink to="/mock">
            <Icon name="timer" />
            Mock interview
          </NavLink>
          <NavLink to="/cheatsheet">
            <Icon name="book" />
            Cheat sheet
          </NavLink>
          <NavLink to="/glossary">
            <Icon name="text" />
            Glossary
          </NavLink>
          <NavLink to="/progress">
            <Icon name="chart" />
            Progress
          </NavLink>
        </nav>
        <nav className="nav">
          {phases.map((ph) => {
            const us = units.filter((u) => u.phase === ph.n)
            if (!us.length) return null
            return (
              <div key={ph.n}>
                <div className="nav-head">
                  <span>
                    {ph.n}. {ph.title}
                  </span>
                  <span>
                    {us.filter((u) => pr.isUnitDone(u.id)).length}/{us.length}
                  </span>
                </div>
                {us.map((u) => (
                  <NavLink
                    key={u.id}
                    to={`/units/${u.id}`}
                    className={({ isActive }) => (isActive ? 'nav-unit active' : 'nav-unit')}
                  >
                    <span className={`dot ${pr.unitStatus(u.id)}`} />
                    {u.title}
                  </NavLink>
                ))}
              </div>
            )
          })}
        </nav>
      </aside>
      <div className="main">
        <header className="topbar">
          <button
            className="icon-btn side-toggle"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <Icon name="menu" />
          </button>
          <button className="icon-btn menu-btn" onClick={() => setOpen((o) => !o)} aria-label="Menu">
            <Icon name="menu" />
          </button>
          <Search />
          <span className="grow" />
          {pr.streak > 0 && (
            <span className="chip" title="Days in a row with practice">
              {pr.streak} day streak
            </span>
          )}
          <button className="icon-btn" onClick={toggle} aria-label="Toggle theme">
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
        </header>
        <main className={wide ? 'page wide' : 'page'}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
