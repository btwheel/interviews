import '/page.js'

const still = matchMedia('(prefers-reduced-motion: reduce)'),
  lang = document.documentElement.lang
const FILM = { gallop: [0, 24, 26], howl: [67, 10, 7] },
  HOLD = 26
const wolves = [...document.querySelectorAll('[data-wolf]')].map((el, i) => ({
  el,
  i,
  film: FILM[el.dataset.wolf],
  speed: 1,
  at: 0,
  seen: false,
}))
const show = (w, frame) => {
  w.el.style.backgroundPosition = `${((frame % 7) / 6) * 100}% ${(Math.floor(frame / 7) / 10) * 100}%`
}
const wheel = document.querySelector('.m-spin img'),
  runner = wolves.find((w) => w.el.closest('.m-spin'))
let turn = 0,
  last,
  id

// The howl rises, holds, and sinks again, and each wolf of the pack starts a little later.
const howl = (w) => {
  const [from, n] = w.film,
    k = (w.at + HOLD * 2 - w.i * 4) % (n * 2 + HOLD * 2)
  return from + Math.max(0, Math.min(n - 1, k < n + HOLD ? k : n * 2 + HOLD - k))
}
function frame(now) {
  const dt = Math.min(0.1, (now - (last ?? now)) / 1000),
    live = wolves.filter((w) => w.seen)
  last = now
  for (const w of live) {
    w.at += dt * w.film[2] * w.speed
    show(w, Math.floor(w.film === FILM.howl ? howl(w) : w.film[0] + (w.at % w.film[1])))
  }
  if (runner.seen) {
    turn -= dt * 80 * runner.speed
    wheel.style.rotate = `${turn}deg`
  }
  id = live.length && !still.matches ? requestAnimationFrame(frame) : undefined
}
const wake = () => {
  if (id === undefined && !still.matches) {
    last = undefined
    id = requestAnimationFrame(frame)
  }
}
wolves.forEach((w) => show(w, w.film === FILM.howl ? 76 : 9))
const view = new IntersectionObserver((list) => {
  list.forEach((e) => {
    wolves.find((w) => w.el === e.target).seen = e.isIntersecting
  })
  wake()
})
wolves.forEach((w) => view.observe(w.el))
still.addEventListener('change', wake)

const calc = document.querySelector('[data-calc]'),
  out = (k) => calc.querySelector(`[data-for="${k}"]`)
const percent = new Intl.NumberFormat(lang, { style: 'percent', maximumFractionDigits: 1 }),
  whole = new Intl.NumberFormat(lang, { maximumFractionDigits: 0 })
function count() {
  const [years, raise, prices] = ['years', 'raise', 'prices'].map((k) => Number(calc.elements[k].value))
  out('years').textContent = years
  out('raise').textContent = percent.format(raise / 100)
  out('prices').textContent = percent.format(prices / 100)
  calc.querySelector('[data-result]').textContent = whole.format(
    100 * ((1 + raise / 100) / (1 + prices / 100)) ** years,
  )
  runner.speed = 0.7 + years / 30
}
calc.addEventListener('input', count)
calc.addEventListener('submit', (e) => e.preventDefault())
count()
