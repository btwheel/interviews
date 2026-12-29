import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useTheme } from './theme'
import { Search } from './Search'
import { useProgress } from '../store/progress'
import { Icon } from './Icons'

const groups: { label: string; items: { to: string; label: string; icon: string; end?: boolean }[] }[] = [
  { label: 'Start here', items: [
    { to: '/', label: 'My path', icon: 'path', end: true },
    { to: '/lessons', label: 'Lessons', icon: 'lessons' },
    { to: '/interview', label: 'Interview practice', icon: 'interview' },
  ] },
  { label: 'Practice', items: [
    { to: '/design', label: 'Design challenges', icon: 'design' },
    { to: '/simulator', label: 'Work simulator', icon: 'simulator' },
    { to: '/labs', label: 'Code labs', icon: 'labs' },
    { to: '/challenges', label: 'Algorithm challenges', icon: 'challenges' },
  ] },
  { label: 'Reference', items: [
    { to: '/glossary', label: 'Glossary', icon: 'glossary' },
    { to: '/tech', label: 'Technology map', icon: 'tech' },
  ] },
  { label: 'Track', items: [
    { to: '/progress', label: 'Progress', icon: 'progress' },
    { to: '/roadmap', label: 'Roadmap', icon: 'roadmap' },
    { to: '/notes', label: 'Notes and bookmarks', icon: 'notes' },
  ] },
]

export function Layout() {
  const { theme, toggle } = useTheme()
  const { state } = useProgress()
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('sidebar-collapsed') === '1')
  const location = useLocation()
  useEffect(() => {
    setOpen(false)
    window.scrollTo(0, 0)
  }, [location.pathname])
  useEffect(() => localStorage.setItem('sidebar-collapsed', collapsed ? '1' : '0'), [collapsed])
  const openRevision = state.revision.filter((r) => !r.done).length
  return (
    <div className={collapsed ? 'shell collapsed' : 'shell'}>
      <aside className={open ? 'sidebar open' : 'sidebar'}>
        <div className="side-top">
          <a className="nav-back" href="/interviews/" title="All interviews"><Icon name="back" size={14} /><span className="nav-text">All interviews</span></a>
          <button className="icon-btn side-toggle" onClick={() => setCollapsed((c) => !c)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            <Icon name="sidebar" size={17} />
          </button>
        </div>
        <div className="brand">
          <span className="brand-mark" aria-hidden><Icon name="tech" size={20} /></span>
          <div className="nav-text">
            <strong>Data Platform Prep</strong>
            <span className="muted small">Data Platform Engineer</span>
          </div>
        </div>
        <nav>
          {groups.map((g) => (
            <div key={g.label} className="nav-group">
              <p className="nav-label">{g.label}</p>
              {g.items.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.end} title={collapsed ? n.label : undefined} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                  <span className="nav-ico"><Icon name={n.icon} /></span>
                  <span className="nav-text">{n.label}</span>
                  {n.to === '/progress' && openRevision > 0 && <span className="pill warn">{openRevision}</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </aside>
      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setOpen((o) => !o)} aria-label="Toggle navigation"><Icon name="sidebar" /></button>
          <Search />
          <button className="icon-btn" onClick={toggle} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} title={theme === 'dark' ? 'Light theme' : 'Dark theme'}>
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></svg>
            )}
          </button>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
    </div>
  )
}
