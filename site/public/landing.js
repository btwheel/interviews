import '/page.js'
const nav = document.querySelector('[data-nav]')
new IntersectionObserver(([e]) => nav.classList.toggle('solid', !e.isIntersecting), {
  rootMargin: '-72px 0px 0px',
}).observe(document.getElementById('top'))
