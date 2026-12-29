import { copyFrom } from '/copy.js'
import { el, makeWolf, pose, stride } from '/wolf.js'

const $ = (s, root = document) => root.querySelector(s),
  $$ = (s, root = document) => [...root.querySelectorAll(s)]
const still = matchMedia('(prefers-reduced-motion: reduce)').matches,
  KEY = 'company-lit'
const rooms = new Map(
  $$('[data-room]').map((a) => [a.dataset.room, { a, article: document.getElementById(a.dataset.room) }]),
)
let lit = new Set()
try {
  lit = new Set(JSON.parse(localStorage[KEY] ?? '[]').filter((id) => rooms.has(id)))
} catch {}
document.documentElement.classList.add('js')
$('.tools').hidden = false
$$('.room').forEach((r) => {
  r.hidden = true
})

const status = $('[data-lit]')
function paint() {
  for (const [id, { a, article }] of rooms) {
    const on = lit.has(id),
      b = $('[data-light]', article)
    a.classList.toggle('lit-up', on)
    b.setAttribute('aria-pressed', on)
    b.textContent = on ? b.dataset.on : b.dataset.off
  }
  status.hidden = !lit.size
  status.textContent =
    lit.size === rooms.size
      ? status.dataset.all
      : status.dataset.left.replace('{lit}', lit.size).replace('{all}', rooms.size)
}
function light(id, on) {
  on ? lit.add(id) : lit.delete(id)
  try {
    localStorage[KEY] = JSON.stringify([...lit])
  } catch {}
  paint()
}

// The wolf stands in front of the open room. Roads show which rooms it works with.
const roads = $('.roads'),
  wolf = makeWolf(roads, 'wolf', 0.4)
const show = (on) => {
  for (const n of [wolf.g, wolf.shadow]) n.style.display = on ? '' : 'none'
}
show(false)
let current, at, frame
const spot = (id) => {
  const p = roads.getBoundingClientRect(),
    r = $('.t-house', rooms.get(id).a).getBoundingClientRect()
  return { x: r.left + r.width / 2 - p.left, y: r.bottom - p.top, side: Math.min(56, r.width * 0.42) }
}
const beside = (id) => {
  const s = spot(id)
  return { x: s.x - s.side, y: s.y + 4 }
}
const stand = (x, y, s) => pose(wolf, x, y, s)
const calm = {}
function network() {
  $$('.road', roads).forEach((r) => r.remove())
  if (!current) return
  const a = spot(current)
  for (const to of rooms.get(current).a.dataset.links.split(' ')) {
    if (!rooms.has(to)) continue
    const b = spot(to),
      lift = 46 + Math.abs(a.x - b.x) * 0.12
    roads.prepend(
      el('path', {
        class: 'road',
        d: `M${a.x} ${a.y - 40} C${a.x} ${a.y - 40 - lift} ${b.x} ${b.y - 40 - lift} ${b.x} ${b.y - 40}`,
      }),
    )
  }
}
function run(id) {
  cancelAnimationFrame(frame)
  const to = beside(id),
    from = at ?? { x: to.x - 120, y: to.y },
    dir = to.x < from.x ? -1 : 1,
    far = Math.hypot(to.x - from.x, to.y - from.y)
  show(true)
  if (still || far < 2) {
    at = to
    return stand(to.x, to.y, calm)
  }
  const start = performance.now(),
    ms = Math.min(1100, 420 + far * 1.1),
    high = Math.abs(to.y - from.y) > 20 ? 70 : 0
  const step = (now) => {
    const k = Math.min(1, (now - start) / ms),
      e = k * k * (3 - 2 * k)
    at = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e - high * Math.sin(Math.PI * k) }
    if (k === 1) {
      at = to
      return stand(to.x, to.y, calm)
    }
    stand(at.x, at.y, {
      go: 1,
      phase: (e * far) / (stride(1) * 0.4),
      leap: high ? k : undefined,
      tilt: high ? (k - 0.5) * 0.7 * dir : 0,
      time: now / 1000,
      face: dir,
    })
    frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
}

function open(id, focus) {
  if (current) {
    rooms.get(current).a.removeAttribute('aria-current')
    rooms.get(current).article.hidden = true
  }
  current = rooms.has(id) ? id : undefined
  const linked = current ? rooms.get(current).a.dataset.links.split(' ') : []
  for (const [k, { a }] of rooms) a.classList.toggle('linked', linked.includes(k) && k !== current)
  $$('.lang').forEach((l) => {
    l.hash = current ?? ''
  })
  if (!current) {
    network()
    show(false)
    at = undefined
    return
  }
  const { a, article } = rooms.get(id)
  a.setAttribute('aria-current', 'true')
  article.hidden = false
  network()
  run(id)
  article.scrollIntoView({ behavior: still ? 'instant' : 'smooth', block: 'start' })
  if (focus) article.focus({ preventScroll: true })
}
const fromHash = (focus) => {
  const id = location.hash.slice(1)
  if (rooms.has(id)) open(id, focus)
  else if (!id) open()
}
addEventListener('hashchange', () => fromHash(true))
document.addEventListener('click', async (e) => {
  const link = e.target.closest('a[href^="#"]'),
    b = e.target.closest('button')
  if (link && link.hash.slice(1) === current) open(current, true)
  if (b && 'light' in b.dataset) light(b.closest('.room').id, b.getAttribute('aria-pressed') !== 'true')
  if (b && 'copy' in b.dataset) await copyFrom(b)
})
$('[data-work]').addEventListener('change', (e) => {
  if (e.target.value) {
    light(e.target.value, true)
    at ??= beside(e.target.value)
    run(e.target.value)
  }
})

const plain = (s) =>
  s.toLocaleLowerCase(document.documentElement.lang).normalize('NFKD').replace(/\p{M}/gu, '').replace(/ı/g, 'i')
const words = [...rooms].flatMap(([id, { a, article }]) =>
  $$('dl div', article).map((d) => ({
    id,
    room: $('span', a).textContent,
    term: $('dt', d).textContent,
    meaning: $('dd', d).textContent,
  })),
)
const found = $('[data-found]')
$('[data-find]').addEventListener('input', (e) => {
  const q = plain(e.target.value.trim()),
    hits =
      q.length < 2
        ? []
        : [
            ...words.filter((w) => plain(w.term).includes(q)),
            ...words.filter((w) => !plain(w.term).includes(q) && plain(w.meaning).includes(q)),
          ].slice(0, 4)
  found.replaceChildren(
    ...hits.map((w) => {
      const li = document.createElement('li'),
        a = document.createElement('a'),
        b = document.createElement('b'),
        s = document.createElement('span')
      a.href = `#${w.id}`
      b.textContent = `${w.term} (${w.room})`
      s.textContent = w.meaning
      a.append(b, s)
      li.append(a)
      return li
    }),
  )
  found.hidden = !hits.length
})

new ResizeObserver(() => {
  if (!current) return
  cancelAnimationFrame(frame)
  network()
  at = beside(current)
  stand(at.x, at.y, calm)
}).observe($('.plots'))
paint()
fromHash(false)
