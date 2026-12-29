import { copyFrom } from '/copy.js'
import { climber } from '/climb.js'

const $ = (s, el = document) => el.querySelector(s),
  $$ = (s, el = document) => [...el.querySelectorAll(s)]
const recall = (key, or) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? or
  } catch {
    return or
  }
}
const keep = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}
const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k])

const root = document.documentElement,
  theme = $('#theme')
const paint = () => {
  theme.title = root.dataset.theme === 'dark' ? theme.dataset.light : theme.dataset.dark
  theme.setAttribute('aria-label', theme.title)
}
theme.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  localStorage.setItem('hub-theme', root.dataset.theme)
  paint()
}
paint()

// Search and filter. Accents and the Turkish dotless i do not matter.
const plain = (s) => s.toLocaleLowerCase(root.lang).normalize('NFKD').replace(/\p{M}/gu, '').replace(/ı/g, 'i')
const q = $('#q'),
  chips = $$('.chips button'),
  shelves = $$('[data-shelf]')
const items = $$('[data-shelf] [data-q]').map((li) => ({ li, words: plain(`${li.dataset.q} ${li.textContent}`) }))
let kind = 'all'
const sift = () => {
  const words = plain(q.value.trim()).split(/\s+/)
  items.forEach((x) => {
    x.li.hidden = !words.every((w) => x.words.includes(w))
  })
  let shown = 0
  shelves.forEach((s) => {
    const some = !!$('[data-q]:not([hidden])', s) || (!q.value.trim() && s.dataset.shelf === 'community')
    s.hidden = !some || (kind !== 'all' && s.dataset.shelf !== kind)
    if (!s.hidden) shown++
  })
  $('#empty').hidden = shown > 0
  $('#recent').hidden = !$('#recent li') || !!q.value.trim() || kind !== 'all'
}
chips.forEach((b) => {
  b.onclick = () => {
    kind = b.dataset.k
    chips.forEach((x) => x.setAttribute('aria-pressed', x === b))
    sift()
  }
})
q.oninput = sift
q.onkeydown = (e) => {
  if (e.key === 'Enter') $('[data-shelf]:not([hidden]) [data-q]:not([hidden]) a')?.click()
  if (e.key === 'Escape') q.blur()
}
addEventListener('keydown', (e) => {
  if (e.key === '/' && document.activeElement !== q && !$('#tour').open && !e.metaKey && !e.ctrlKey && !e.altKey) {
    e.preventDefault()
    q.focus()
  }
})

const ready = recall('roles-ready', {})
$$('.jobs [data-id]').forEach((li) => {
  const n = ready[li.dataset.id]?.length,
    note = $('small', li)
  if (n) {
    note.textContent = fill(note.dataset.left, { lit: n, all: li.dataset.all })
    note.hidden = false
  }
})

const recent = recall('recent-interviews', [])
  .map((id) => $(`[data-shelf] [data-id="${CSS.escape(id)}"] a`))
  .filter(Boolean)
$('#recent ul').append(
  ...recent.map((a) => {
    const li = document.createElement('li'),
      link = document.createElement('a')
    link.href = a.getAttribute('href')
    link.textContent = $('b, strong', a)?.textContent ?? a.textContent
    li.append(link)
    return li
  }),
)
document.addEventListener('click', (e) => {
  const id = e.target.closest('[data-shelf] a')?.closest('[data-id]')?.dataset.id
  if (id) keep('recent-interviews', [id, ...recall('recent-interviews', []).filter((x) => x !== id)].slice(0, 4))
})
q.value = new URLSearchParams(location.search).get('q') ?? ''
sift()

// On the reader's own machine the server knows when Claude connected. A public site cannot know, so the reader confirms it.
const state = $('#state'),
  plug = $('#plug'),
  local = 'local' in state.dataset
let connected = !local && recall('claude-connected', false)
const check = async () => {
  let offline = false
  if (local) {
    const answer = await fetch('/api/connection')
      .then((r) => r.json())
      .catch(() => ({ offline: true }))
    connected = !!answer.connected
    offline = !!answer.offline
  }
  plug.hidden = connected
  state.classList.toggle('on', connected)
  const text = connected ? state.dataset.on : offline ? state.dataset.off : local ? state.dataset.wait : ''
  if (state.textContent !== text) state.textContent = text
  $('#confirm').hidden = local || connected
  if (tour.open) label()
}
$('#confirm').onclick = () => {
  connected = true
  keep('claude-connected', true)
  check()
}

const tour = $('#tour'),
  steps = $$('[data-step]', tour),
  next = $('[data-next]', tour),
  back = $('[data-back]', tour),
  count = $('#tour-count')
const go = climber($('[data-climb]', tour)),
  CONNECT = 2
let at = 0,
  poll = 0
const label = () => {
  next.textContent =
    at === steps.length - 1 ? next.dataset.end : at === CONNECT && !connected ? next.dataset.skip : next.dataset.more
}
const show = (n) => {
  at = n
  steps.forEach((s, i) => {
    s.hidden = i !== n
  })
  tour.setAttribute('aria-labelledby', ($('h2', steps[n]).id ||= `tour-${n}`))
  count.textContent = fill(count.dataset.of, { n: n + 1, all: steps.length })
  back.hidden = n === 0
  steps[n].scrollTop = 0
  label()
  go(n)
  clearInterval(poll)
  if (n === CONNECT && local) {
    check()
    poll = setInterval(check, 3000)
  }
}
const openTour = (n) => {
  if (!tour.open) tour.showModal()
  show(n)
}
next.onclick = () => (at === steps.length - 1 ? tour.close() : show(at + 1))
back.onclick = () => show(at - 1)
$('[data-close]', tour).onclick = () => tour.close()
tour.onclose = () => {
  clearInterval(poll)
  keep('toured', true)
  if (/^#(start|connect)$/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search)
}
tour.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-copy]')
  if (!b) return
  await copyFrom(b)
})
const byHash = () => {
  if (location.hash === '#start') openTour(0)
  else if (location.hash === '#connect') openTour(CONNECT)
}
addEventListener('hashchange', () => {
  $('#site-menu:popover-open')?.hidePopover()
  byHash()
})
byHash()
if (!tour.open && !recall('toured', false)) openTour(0)
check()
