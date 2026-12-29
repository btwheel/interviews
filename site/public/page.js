const $$ = (s, el = document) => [...el.querySelectorAll(s)]
document.documentElement.classList.add('js')

const seen = new IntersectionObserver(
  (list) =>
    list.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('seen')
        seen.unobserve(e.target)
      }
    }),
  { threshold: 0.12 },
)
$$('[data-in], .bars, [data-skyline]').forEach((el) => seen.observe(el))

// One button of a segment shows one of the panels that carry the same key.
const segment = (root, panels, key) =>
  root?.addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (!b) return
    $$('button', root).forEach((x) => x.setAttribute('aria-pressed', x === b))
    $$(panels).forEach((p) => {
      p.hidden = p.dataset[key] !== b.dataset.k
    })
  })
segment(document.querySelector('[data-ask]'), '[data-prompt]', 'prompt')
segment(document.querySelector('[data-market]'), '[data-bars]', 'bars')
