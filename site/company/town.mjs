export const districts = [
  { id: 'steer', en: 'Decide', tr: 'Karar', rooms: ['strategy', 'pricing', 'funding'] },
  { id: 'keep', en: 'Keep', tr: 'Elde tutma', rooms: ['support', 'success', 'community'] },
  { id: 'make', en: 'Make', tr: 'Üretim', rooms: ['product', 'design', 'engineering', 'data', 'security'] },
  { id: 'sell', en: 'Sell', tr: 'Satış', rooms: ['marketing', 'growth', 'sales', 'enterprise', 'partnerships'] },
  { id: 'run', en: 'Run', tr: 'Yönetim', rooms: ['accounting', 'finance', 'legal', 'people', 'operations'] },
]

// Each building is drawn on a 96 by 104 plot and stands on its bottom edge. Colours come from CSS, so a window can light up.
const win = (x, y, w = 10, h = 12) => `<rect class="t-win" x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/>`
const wall = (x, y, w) => `<rect class="t-wall" x="${x}" y="${y}" width="${w}" height="${104 - y}" rx="3"/>`
const roof = (d) => `<path class="t-roof" d="${d}"/>`
const door = (x, w = 14, h = 20) => `<path class="t-door" d="M${x} 104v-${h - 6}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - 6}z"/>`
const mast = (x, y, to) => `<path class="t-line" d="M${x} ${y}V${to}"/>`
const grid = (xs, ys, w, h) => ys.flatMap((y) => xs.map((x) => win(x, y, w, h))).join('')
const columns = (xs) => xs.map((x) => `<path class="t-line" d="M${x} 66V98"/>`).join('')
const drawings = {
  strategy: mast(48, 30, 6) + roof('M49 6l20 7-20 7z') + `<path class="t-wall" d="M34 104l5-62h18l5 62z"/>` + roof('M34 42c0-16 28-16 28 0z') + win(43, 48, 10, 10) + door(41),
  pricing: wall(18, 58, 60) + roof('M12 58l6-18h60l6 18z') + `<path class="t-line" d="M26 58v8M42 58v8M58 58v8M72 58v8"/>` + win(26, 74, 20, 16) + door(56),
  funding: wall(16, 60, 64) + roof('M10 60L48 32l38 28z') + columns([26, 40, 56, 70]) + `<circle class="t-win" cx="48" cy="50" r="5"/>`,
  product: wall(22, 56, 52) + roof('M14 58L48 26l34 32z') + win(32, 64) + win(54, 64) + door(41),
  design: `<path class="t-wall" d="M20 104V62L76 34v70z"/>` + roof('M14 66L82 30v-8L14 56z') + win(56, 52, 12, 22) + win(36, 66, 12, 16) + door(54, 12, 18),
  engineering: wall(12, 62, 72) + roof('M12 62V44l24 18V44l24 18V44l24 18z') + `<rect class="t-roof" x="68" y="16" width="10" height="42" rx="2"/>` + grid([20, 38, 56], [70]) + door(70, 10, 18),
  data: `<rect class="t-wall" x="14" y="74" width="20" height="30" rx="3"/><rect class="t-wall" x="38" y="54" width="20" height="50" rx="3"/><rect class="t-wall" x="62" y="30" width="20" height="74" rx="3"/>` + win(19, 82) + win(43, 62) + win(43, 82) + grid([67], [40, 60, 80]) + mast(72, 30, 14),
  security: wall(20, 50, 56) + roof('M16 52V34h12v8h10v-8h20v8h10v-8h12v18z') + win(30, 62, 6, 14) + win(60, 62, 6, 14) + door(38, 20, 26),
  marketing: wall(18, 62, 60) + `<path class="t-line" d="M30 62V50M66 62V50"/><rect class="t-roof" x="20" y="22" width="56" height="30" rx="4"/><rect class="t-win" x="27" y="29" width="42" height="16" rx="2"/>` + win(26, 72) + win(60, 72) + door(41),
  growth: `<path class="t-wall" d="M16 104V72a32 32 0 0 1 64 0v32z"/><path class="t-line" d="M48 40v64M16 74h64M30 46v58M66 46v58"/>` + roof('M48 40c-2-16 8-24 22-24 0 14-8 24-22 24z') + win(34, 80, 10, 18) + win(52, 80, 10, 18),
  sales: wall(14, 56, 68) + roof('M10 48h76v8a9 9 0 0 1-19 0 9 9 0 0 1-19 0 9 9 0 0 1-19 0 9 9 0 0 1-19 0z') + win(22, 72, 26, 20) + door(58, 16, 24),
  enterprise: wall(26, 14, 44) + roof('M22 8h52v10H22z') + grid([33, 45, 57], [26, 44, 62], 7, 11) + door(40, 16, 22),
  partnerships: wall(10, 44, 26) + wall(60, 44, 26) + roof('M6 44l17-16 17 16zM56 44l17-16 17 16z') + `<path class="t-line" d="M36 68h24M36 76h24"/>` + win(18, 52) + win(68, 52) + door(17, 12, 20) + door(67, 12, 20),
  support: wall(20, 58, 56) + roof('M12 60l14-26h44l14 26z') + mast(64, 34, 20) + `<path class="t-line" d="M56 14a11 11 0 0 1 16 0M52 8a18 18 0 0 1 24 0"/>` + win(28, 68) + win(58, 68) + door(41),
  success: wall(24, 54, 48) + roof('M18 56L48 30l30 26z') + mast(48, 32, 8) + roof('M49 8h18l-5 6 5 6H49z') + win(32, 62) + win(54, 62) + door(41),
  community: `<path class="t-roof" d="M14 66a34 34 0 0 1 68 0z"/>` + wall(14, 66, 68) + win(22, 76) + win(64, 76) + door(38, 20, 28) + mast(48, 32, 20),
  accounting: wall(20, 46, 56) + roof('M16 40h64v8H16z') + `<circle class="t-win" cx="48" cy="64" r="9"/><path class="t-line" d="M48 59v5h4"/>` + win(26, 80) + win(60, 80) + door(41),
  finance: wall(30, 30, 36) + `<path class="t-roof" d="M26 30l22-16 22 16z"/>` + wall(12, 70, 72) + grid([37, 49], [38, 54], 9, 10) + win(20, 80) + win(66, 80) + door(41),
  legal: wall(18, 62, 60) + roof('M12 62h72v-7H12zM26 55a22 22 0 0 1 44 0z') + columns([27, 38, 58, 69]) + door(41, 14, 24) + mast(48, 33, 22),
  people: wall(12, 62, 36) + wall(48, 52, 36) + roof('M6 64l24-22 20 20zM42 54l24-22 24 22z') + win(20, 72) + win(56, 64) + win(68, 64) + door(56, 14, 22),
  operations: wall(10, 60, 76) + roof('M6 62l10-18h64l10 18z') + `<rect class="t-door" x="20" y="74" width="26" height="30" rx="2"/><path class="t-line t-soft" d="M20 82h26M20 90h26"/>` + win(56, 72, 9, 11) + win(70, 72, 9, 11),
}
export const building = (id) => `<svg class="t-house" viewBox="0 0 96 104" aria-hidden="true">${drawings[id]}</svg>`
export const skyline = () => districts.flatMap((d) => d.rooms.map((id) => ({ id, d: d.id }))).map(({ id, d }, i) => `<span data-d="${d}" style="--i:${i}">${building(id)}</span>`).join('')
