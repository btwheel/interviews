import { copyFrom } from '/copy.js'
const $ = (s, root = document) => root.querySelector(s),
  $$ = (s, root = document) => [...root.querySelectorAll(s)]
const KEY = 'roles-ready'
let ready = {}
try {
  ready = JSON.parse(localStorage[KEY] ?? '{}')
} catch {}
const save = () => {
  try {
    localStorage[KEY] = JSON.stringify(ready)
  } catch {}
}
const fill = (s, lit, all) => s.replace('{lit}', lit).replace('{all}', all)

// Windows light up one by one as questions become ready, the whole house when all are.
function light(house, share) {
  const wins = $$('.t-win', house)
  house.classList.toggle('lit-up', share === 1)
  wins.forEach((w, i) => w.classList.toggle('on', share > 0 && i < Math.max(1, Math.floor(share * wins.length))))
}

if (document.body.classList.contains('lobby')) {
  const plain = (s) =>
    s.toLocaleLowerCase(document.documentElement.lang).normalize('NFKD').replace(/\p{M}/gu, '').replace(/ı/g, 'i')
  for (const a of $$('[data-house]')) {
    const ids = a.dataset.house.split(' ')
    light(a, ids.reduce((n, id) => n + (ready[id]?.length ?? 0), 0) / (ids.length * 9))
  }
  $$('[data-role]').forEach((a) => a.classList.toggle('begun', !!ready[a.dataset.role]?.length))
  const items = $$('[data-q]').map((li) => ({ li, words: plain(li.dataset.q) }))
  $('.find').hidden = false
  $('[data-find]').addEventListener('input', (e) => {
    const q = plain(e.target.value.trim())
    items.forEach(({ li, words }) => {
      li.hidden = !q.split(/\s+/).every((w) => words.includes(w))
    })
    $$('.floor').forEach((f) => {
      f.hidden = !$('li:not([hidden])', f)
    })
    $$('.block').forEach((b) => {
      b.hidden = !$('.floor:not([hidden])', b)
    })
    $('[data-none]').hidden = items.some((x) => !x.li.hidden)
  })
  $('[data-find]').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') $('li[data-q]:not([hidden]) a')?.click()
  })
} else {
  const id = $('.desk').dataset.role,
    house = $('[data-lights]'),
    label = $('p', house),
    qs = $$('.q'),
    all = +label.dataset.of
  const done = new Set((ready[id] ?? []).filter((n) => n < all))
  const paint = () => {
    light(house, done.size / all)
    if (done.size) label.textContent = done.size === all ? label.dataset.all : fill(label.dataset.left, done.size, all)
    qs.forEach((q, i) => {
      const on = done.has(i),
        b = $('[data-can]', q)
      q.classList.toggle('ready', on)
      b.setAttribute('aria-pressed', on)
      b.textContent = on ? b.dataset.on : b.dataset.off
    })
  }
  paint()
  $$('.q-bar, .case-go').forEach((x) => {
    x.hidden = false
  })

  const timers = new Map()
  const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  function time(b) {
    if (timers.has(b)) {
      clearInterval(timers.get(b))
      timers.delete(b)
      b.classList.remove('runs')
      b.textContent = b.dataset.off
      return
    }
    const end = Date.now() + b.dataset.timer * 1000
    const tick = () => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      b.textContent = left ? clock(left) : b.dataset.done
      if (!left) {
        clearInterval(timers.get(b))
        timers.delete(b)
        b.classList.remove('runs')
      }
    }
    b.classList.add('runs')
    timers.set(b, setInterval(tick, 250))
    tick()
  }
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('button')
    if (!b) return
    if ('timer' in b.dataset) time(b)
    if ('can' in b.dataset) {
      const n = +b.closest('.q').dataset.n
      done.has(n) ? done.delete(n) : done.add(n)
      ready[id] = [...done]
      save()
      paint()
    }
    if (b.closest('.seg')) {
      $$('button', b.parentElement).forEach((x) => x.setAttribute('aria-pressed', x === b))
      qs.forEach((q) => {
        q.hidden = b.dataset.k !== 'all' && q.dataset.level !== b.dataset.k
      })
    }
    if ('copy' in b.dataset) await copyFrom(b)
  })

  if ($('#answer')) {
    const answer = $('#answer'),
      draft = `role-case-${id}`
    try {
      answer.value = localStorage[draft] ?? ''
    } catch {}
    answer.addEventListener('input', () => {
      try {
        localStorage[draft] = answer.value
      } catch {}
    })
    const points = $$('.points input'),
      score = $('.score')
    $('.points').addEventListener('change', () => {
      score.hidden = false
      score.textContent = fill(score.dataset.left, points.filter((x) => x.checked).length, points.length)
    })
  }

  const links = $$('.rail a')
  const seen = new IntersectionObserver(
    (list) => {
      for (const x of list)
        if (x.isIntersecting) {
          links.forEach((a) =>
            a.hash.slice(1) === x.target.id
              ? a.setAttribute('aria-current', 'true')
              : a.removeAttribute('aria-current'),
          )
        }
    },
    { rootMargin: '-20% 0px -70%' },
  )
  $$('.talk-side > section[id], .case').forEach((s) => seen.observe(s))
}
