export const esc = (s = '') =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
export const list = (items, tag = 'ul') => `<${tag}>${items.map((item) => `<li>${esc(item)}</li>`).join('')}</${tag}>`
