import { copyFrom } from '/copy.js'
const $$ = (s) => [...document.querySelectorAll(s)]
if (matchMedia('(hover: hover)').matches) $$('.row ul, .next-doors ul').forEach((x) => x.classList.add('js-awn'))
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-copy]')
  if (b) copyFrom(b)
})

const desk = document.querySelector('[data-business]')
if (desk) {
  const key = `business-week-${desk.dataset.business}`,
    boxes = $$('.week input')
  let done = []
  try {
    done = JSON.parse(localStorage[key] ?? '[]')
  } catch {}
  boxes.forEach((x, i) => {
    x.checked = done.includes(i)
  })
  document.querySelector('.week').addEventListener('change', () => {
    try {
      localStorage[key] = JSON.stringify(boxes.flatMap((x, i) => (x.checked ? [i] : [])))
    } catch {}
  })
  const links = $$('.rail a')
  const seen = new IntersectionObserver(
    (list) => {
      for (const x of list)
        if (x.isIntersecting)
          links.forEach((a) =>
            a.hash.slice(1) === x.target.id
              ? a.setAttribute('aria-current', 'true')
              : a.removeAttribute('aria-current'),
          )
    },
    { rootMargin: '-20% 0px -70%' },
  )
  $$('.talk-side > section[id]').forEach((s) => seen.observe(s))
}
