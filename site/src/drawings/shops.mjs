// One shopfront per business. The front is shared, the thing in the window says what is sold.
const goods = {
  'online-shop':
    '<path class="s-a" d="M26 62h34v24H26z"/><path class="s-b" d="M39 62h8v10h-8z"/><path class="s-l" d="M26 70h34"/>',
  'import-resale':
    '<path class="s-a" d="M20 74h46l-6 12H26z"/><path class="s-b" d="M28 62h10v12H28z"/><path class="s-c" d="M40 58h10v16H40z"/><path class="s-l" d="M56 74V56"/>',
  'food-craft':
    '<path class="s-a" d="M24 74q0-16 19-16t19 16z"/><path class="s-l" d="M36 60l3 9M45 59l2 10M54 63l1 7"/><path class="s-b" d="M20 74h46v5H20z"/><path class="s-l" d="M30 79v7M56 79v7"/>',
  'office-automation':
    '<circle class="s-a" cx="36" cy="68" r="10"/><circle class="s-w" cx="36" cy="68" r="4"/><circle class="s-b" cx="54" cy="77" r="8"/><circle class="s-w" cx="54" cy="77" r="3"/><path class="s-l" d="M36 55v4M36 77v4M23 68h4M45 68h3M54 66v4"/>',
  bookkeeping:
    '<path class="s-w" d="M30 52h26v34l-4-3-5 3-4-3-4 3-5-3-4 3z"/><path class="s-l" d="M35 60h16M35 67h16M43 74h8"/>',
  recruiting:
    '<circle class="s-a" cx="32" cy="66" r="6"/><path class="s-a" d="M22 86q0-12 10-12t10 12z"/><circle class="s-b" cx="54" cy="66" r="6"/><path class="s-b" d="M44 86q0-12 10-12t10 12z"/>',
  'local-websites':
    '<rect class="s-w" x="20" y="54" width="46" height="30" rx="3"/><path class="s-b" d="M20 61v-4q0-3 3-3h40q3 0 3 3v4z"/><path class="s-a" d="M26 66h14v12H26z"/><path class="s-l" d="M46 68h14M46 75h9"/>',
  'design-studio':
    '<circle class="s-a" cx="36" cy="66" r="11"/><path class="s-b" d="M44 70h18v16H44z"/><path class="s-c" d="M30 86l8-13 8 13z"/>',
  'content-studio':
    '<rect class="s-a" x="20" y="60" width="30" height="22" rx="4"/><path class="s-b" d="M52 68l14-7v20l-14-7z"/><circle class="s-w" cx="30" cy="56" r="5"/><circle class="s-w" cx="42" cy="56" r="5"/>',
  translation:
    '<path class="s-a" d="M20 54h28v18H34l-6 6v-6h-8z"/><path class="s-b" d="M40 66h27v16h-6v6l-6-6H40z"/><path class="s-l" d="M27 63h14M47 74h13"/>',
  'niche-software':
    '<rect class="s-w" x="22" y="54" width="42" height="26" rx="3"/><path class="s-l" d="M36 61l-6 6 6 6M50 61l6 6-6 6"/><path class="s-b" d="M16 80h54v5H16z"/>',
  'mobile-app':
    '<rect class="s-b" x="31" y="50" width="24" height="37" rx="5"/><rect class="s-w" x="34" y="54" width="18" height="27"/><path class="s-a" d="M37 58h5v5h-5zM44 58h5v5h-5zM37 66h5v5h-5z"/>',
  courses:
    '<path class="s-a" d="M19 66l24-11 24 11-24 11z"/><path class="s-b" d="M30 73v9q13 8 26 0v-9l-13 6z"/><path class="s-l" d="M67 66v13"/>',
  'niche-newsletter':
    '<rect class="s-w" x="21" y="58" width="44" height="28" rx="2"/><path class="s-a" d="M21 58h44L43 75z"/><circle class="s-b" cx="62" cy="58" r="6"/>',
  consulting:
    '<rect class="s-a" x="22" y="64" width="42" height="22" rx="4"/><path class="s-l" d="M35 64v-6h16v6M22 74h42"/><rect class="s-b" x="39" y="71" width="8" height="7"/>',
  'buy-a-business':
    '<circle class="s-b" cx="32" cy="65" r="9"/><circle class="s-w" cx="32" cy="65" r="3.5"/><path class="s-b" d="M39 70l5-5 22 15v6h-7v-4h-5v-4h-5z"/>',
}
const stripes = [0, 1, 2, 3, 4, 5]
  .map((i) => `<path class="${i % 2 ? 's-w' : 's-c'}" d="M${6 + i * 18} 20h18v16a9 8 0 0 1-18 0z"/>`)
  .join('')
export const shop = (id) =>
  `<svg class="shop" viewBox="0 0 120 104" aria-hidden="true"><path class="s-wall" d="M10 14h100v84H10z"/><path class="s-roof" d="M6 8h108v12H6z"/><rect class="s-pane" x="16" y="48" width="54" height="42" rx="3"/>${goods[id]}<path class="s-door" d="M78 50h24v48H78z"/><path class="s-pane" d="M82 54h16v20H82z"/><circle class="s-knob" cx="83" cy="80" r="2"/><g class="s-awning">${stripes}</g><path class="s-step" d="M4 98h112v5H4z"/></svg>`
export const drawn = Object.keys(goods)
