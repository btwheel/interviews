import '/page.js'
import { climber } from '/climb.js'

const go = climber(document.querySelector('[data-climb]')),
  beats = [...document.querySelectorAll('[data-beats] li')]
const beat = new IntersectionObserver(
  (list) =>
    list.forEach((e) => {
      if (!e.isIntersecting) return
      const n = beats.indexOf(e.target)
      beats.forEach((b, i) => b.classList.toggle('on', i === n))
      go(n)
    }),
  { rootMargin: '-50% 0px -50% 0px' },
)
beats.forEach((b) => beat.observe(b))
