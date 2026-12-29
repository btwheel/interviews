// The past chats of the "Ask Claude" panel, shared by every course app. tutor/history.mjs serves them.
import './past.css'

interface PastChat { session: string; workspace: string; at: string; title: string; page?: string; count: number; hit?: string }
export interface SavedChat { session: string; workspace: string; messages: { role: 'user' | 'assistant'; text: string; quote?: string; page?: string }[] }
interface Options { workspace: string; page?: string; lang?: string; session?: string; onOpen: (chat: SavedChat) => void }

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`/api/tutor/chats${path}`, { headers: { 'x-tutor': '1' } })
  if (!res.ok) throw new Error(String(res.status))
  return res.json() as Promise<T>
}

const names: Record<string, string> = { ceo: 'CEO', frontend: 'Frontend', backend: 'Backend', 'ai-fluency': 'AI Fluency', algorithms: 'Algorithms', 'data-platform': 'Data Platform', english: 'English' }
const words = {
  en: { find: 'Search all chats', here: 'You are here', none: 'No chats about this interview yet. Ask your first question below.', empty: 'No past chats yet.', miss: 'No chat contains these words.', failed: 'The past chats could not be loaded. Check that the interview service runs.', loading: 'Loading', more: 'Show {n} more', general: 'Other pages', open: 'Open all', close: 'Close all', one: '{n} chat', many: '{n} chats', turns: '{n} questions', turn: '1 question', other: 'Other interviews', today: 'Today', yesterday: 'Yesterday' },
  tr: { find: 'Bütün sohbetlerde ara', here: 'Buradasın', none: 'Bu mülakat için henüz sohbet yok. İlk sorunu aşağıdan sor.', empty: 'Henüz eski sohbet yok.', miss: 'Bu kelimeler hiçbir sohbette geçmiyor.', failed: 'Eski sohbetler yüklenemedi. Mülakat servisinin çalıştığını kontrol et.', loading: 'Yükleniyor', more: '{n} sohbet daha göster', general: 'Diğer sayfalar', open: 'Hepsini aç', close: 'Hepsini kapat', one: '{n} sohbet', many: '{n} sohbet', turns: '{n} soru', turn: '1 soru', other: 'Diğer mülakatlar', today: 'Bugün', yesterday: 'Dün' },
}
const FIRST = 6

// A job page belongs to the workspace "site", so its chats are grouped by the job the page is about.
const groupOf = (workspace: string, page?: string) => (workspace === 'site' ? `site:${page ?? ''}` : workspace)
const nameOf = (key: string, general: string) => (key.startsWith('site:') ? key.slice(5) || general : names[key] ?? key.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()))

/** Draws the list into `host`: the interview of this page is open, the others are one press away, and the search reads every message. */
export function showPast(host: HTMLElement, { workspace, page, lang = 'en', session, onOpen }: Options) {
  const w = words[lang === 'tr' ? 'tr' : 'en'], here = groupOf(workspace, page), open = new Set([here]), whole = new Set<string>()
  const say = (text: string, n: number) => text.replace('{n}', String(n))
  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, name = '', text = '') => { const n = document.createElement(tag); if (name) n.className = name; if (text) n.textContent = text; return n }
  const day = (at: string) => {
    const d = new Date(at), midnight = new Date().setHours(0, 0, 0, 0), ago = Math.ceil((midnight - d.getTime()) / 864e5)
    return ago <= 0 ? w.today : ago === 1 ? w.yesterday : d.toLocaleDateString(lang, { day: 'numeric', month: 'short', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' })
  }
  let live = true, turn = 0, wait = 0, query = '', chats: PastChat[] = []

  const field = make('input', 'past-find'), bar = make('div', 'past-bar'), all = make('button', 'past-all'), list = make('div', 'past-groups')
  field.type = 'search'; field.placeholder = w.find; field.setAttribute('aria-label', w.find); all.type = 'button'
  list.setAttribute('aria-live', 'polite')
  bar.append(field, all); host.replaceChildren(bar, list)
  const note = (text: string) => list.replaceChildren(make('p', 'past-note', text))

  const row = (c: PastChat) => {
    const b = make('button', 'past-chat'), n = Math.ceil(c.count / 2)
    b.type = 'button'
    if (c.session === session) b.setAttribute('aria-current', 'true')
    b.append(make('b', '', c.title))
    if (c.hit) {
      const p = make('span', 'past-hit'), at = c.hit.indexOf('\u0001'), end = c.hit.indexOf('\u0002')
      p.append(c.hit.slice(0, at), make('mark', '', c.hit.slice(at + 1, end)), c.hit.slice(end + 1)); b.append(p)
    }
    b.append(make('small', '', [c.workspace === 'site' ? '' : c.page, day(c.at), n > 1 ? say(w.turns, n) : w.turn].filter(Boolean).join(' · ')))
    b.addEventListener('click', () => { get<SavedChat>(`/${c.session}`).then((chat) => { if (live) onOpen(chat) }, () => note(w.failed)) })
    return b
  }

  function draw() {
    const groups = new Map<string, PastChat[]>(query ? [] : [[here, []]])
    for (const c of chats) { const key = groupOf(c.workspace, c.page); groups.set(key, [...groups.get(key) ?? [], c]) }
    all.hidden = !!query || groups.size < 2
    const shut = [...groups.keys()].some((k) => !open.has(k)); all.textContent = shut ? w.open : w.close
    all.onclick = () => { if (shut) for (const k of groups.keys()) open.add(k); else open.clear(); draw() }
    if (!chats.length) return note(query ? w.miss : w.empty)
    const focused = (document.activeElement as HTMLElement | null)?.dataset.group
    list.replaceChildren(...[...groups].map(([key, items], i) => {
      const box = make('section', 'past-group'), head = make('button', 'past-head'), on = !!query || open.has(key), body = make('div', 'past-body')
      head.type = 'button'; head.dataset.group = key; head.setAttribute('aria-expanded', String(on)); head.disabled = !!query
      head.append(make('strong', '', nameOf(key, w.general))); if (key === here) head.append(make('em', '', w.here)); head.append(make('span', '', String(items.length)))
      head.lastElementChild!.setAttribute('aria-label', say(items.length === 1 ? w.one : w.many, items.length))
      head.addEventListener('click', () => { if (!open.delete(key)) open.add(key); draw() })
      if (on) {
        const shown = query || whole.has(key) ? items : items.slice(0, FIRST)
        body.append(...shown.map(row)); if (!items.length) body.append(make('p', 'past-note', w.none))
        if (shown.length < items.length) { const more = make('button', 'past-more', say(w.more, items.length - shown.length)); more.type = 'button'; more.addEventListener('click', () => { whole.add(key); draw() }); body.append(more) }
      }
      if (i === 1 && !query) box.append(make('h3', '', w.other))
      box.append(head, body); return box
    }))
    if (focused !== undefined) [...list.querySelectorAll<HTMLElement>('.past-head')].find((h) => h.dataset.group === focused)?.focus()
  }

  const load = () => {
    const mine = ++turn
    get<PastChat[]>(query ? `?q=${encodeURIComponent(query)}` : '').then((found) => { if (live && mine === turn) { chats = found; draw() } }, () => { if (live && mine === turn) note(w.failed) })
  }
  field.addEventListener('input', () => { clearTimeout(wait); wait = window.setTimeout(() => { query = field.value.trim(); load() }, 160) })
  note(w.loading); all.hidden = true; load(); if (matchMedia('(hover: hover)').matches) field.focus({ preventScroll: true })
  return () => { live = false; clearTimeout(wait); host.replaceChildren() }
}
