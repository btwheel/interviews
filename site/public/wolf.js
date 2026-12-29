// The wolf of the landing story and of the company map. A small skeleton with two-bone IK draws it, so a paw that is on the ground stays on its spot while the body passes over it.
const mix = (a, b, k) => a + (b - a) * k,
  clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  TAU = Math.PI * 2
const f = (n) => n.toFixed(2)
export const el = (tag, attrs, parent, text) => {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag)
  for (const k in attrs) n.setAttribute(k, attrs[k])
  if (text) n.textContent = text
  parent?.append(n)
  return n
}
const set = (n, d) => n.setAttribute('d', d),
  move = (n, t) => n.setAttribute('transform', t)
let count = 0

// A smooth closed line through the points. A point with a third value is a sharp tip of fur.
function hull(pts) {
  const n = pts.length,
    at = (i) => pts[(i + n) % n]
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`
  for (let i = 0; i < n; i++) {
    const a = at(i - 1),
      b = at(i),
      c = at(i + 1),
      e = at(i + 2),
      s = b[2] ? 0 : 1 / 6,
      t = c[2] ? 0 : 1 / 6
    d += `C${f(b[0] + (c[0] - a[0]) * s)} ${f(b[1] + (c[1] - a[1]) * s)} ${f(c[0] - (e[0] - b[0]) * t)} ${f(c[1] - (e[1] - b[1]) * t)} ${f(c[0])} ${f(c[1])}`
  }
  return d + 'Z'
}
// A limb: the skin around a chain of joints, with a radius at each joint.
function limb(joints, radii) {
  const left = [],
    right = []
  joints.forEach(([x, y], i) => {
    const [ax, ay] = joints[Math.max(0, i - 1)],
      [bx, by] = joints[Math.min(joints.length - 1, i + 1)],
      l = Math.hypot(bx - ax, by - ay) || 1,
      r = radii[i]
    left.push([x + ((by - ay) / l) * r, y - ((bx - ax) / l) * r])
    right.unshift([x - ((by - ay) / l) * r, y + ((bx - ax) / l) * r])
  })
  return hull([...left, ...right])
}
function joint([ax, ay], [bx, by], p, q, bend) {
  const dx = bx - ax,
    dy = by - ay,
    d = clamp(Math.hypot(dx, dy), Math.abs(p - q) + 1, p + q - 0.5),
    a = Math.atan2(dy, dx) + bend * Math.acos((p * p + d * d - q * q) / (2 * p * d))
  return [ax + p * Math.cos(a), ay + p * Math.sin(a)]
}
const track = (keys, k) => {
  const i = Math.min(keys.length - 2, Math.floor(k * (keys.length - 1))),
    u = k * (keys.length - 1) - i
  return mix(keys[i], keys[i + 1], u * u * (3 - 2 * u))
}

// name: the colour family, --hero-<name>, -dark (back and far legs) and -pale (belly, legs, muzzle).
// lite: no single hairs, for wolves that are small or far away.
export function makeWolf(parent, name, scale, lite) {
  const shadow = el('ellipse', { rx: 74 * scale, ry: 7 * scale, fill: 'var(--hero-ink)' }, parent),
    g = el('g', {}, parent),
    id = `fur${count++}`,
    c = (part) => `var(--hero-${name}${part})`,
    stop = (grad, offset, fill) => el('stop', { offset, style: `stop-color:${fill}` }, grad)
  const defs = el('defs', {}, g),
    grad = (key, y1, y2, stops) => {
      const n = el('linearGradient', { id: id + key, gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0, y1, y2 }, defs)
      stops.forEach(([o, s]) => stop(n, o, s))
      return `url(#${id + key})`
    }
  const coat = grad('a', -112, -48, [
      [0, c('-dark')],
      [0.3, c('')],
      [0.62, c('')],
      [1, c('-pale')],
    ]),
    thigh = grad('b', -92, -4, [
      [0, c('')],
      [0.42, c('')],
      [0.78, c('-pale')],
    ]),
    back = grad('c', -92, -4, [
      [0, c('-dark')],
      [1, c('')],
    ])
  const body = el('g', {}, g)
  const part = (fill, more) => el('path', { fill, ...more }, body),
    leg = (fill) => ({ skin: part(fill), paw: part(fill) })
  const legs = [leg(back), leg(back)],
    tail = part(coat),
    tip = part(c('-dark')),
    trunk = part(coat)
  const saddle = part(c('-dark')),
    rim = part('none', { stroke: c('-pale'), 'stroke-width': 1.8, 'stroke-linecap': 'round', opacity: 0.42 }),
    ruff = part(c('-pale')),
    hairs = part('none', { stroke: c('-dark'), 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: 0.45 }),
    shine = part('none', { stroke: c('-pale'), 'stroke-width': 1.5, 'stroke-linecap': 'round', opacity: 0.4 })
  legs.push(leg(thigh), leg(thigh))
  const brush = part('none', { stroke: c('-dark'), 'stroke-width': 1.5, 'stroke-linecap': 'round', opacity: 0.4 }),
    mane = part(c('')),
    head = el('g', {}, body),
    h = (fill, d, more) => el('path', { fill, d, ...more }, head)
  h(c('-dark'), 'M-1 -15 L4 -32 C9 -27 11 -21 11 -13 Z')
  const mouth = h('var(--hero-mouth, oklch(42% .11 20))', ''),
    jaw = h(c('-pale'), 'M0 6 C12 9 22 9 32 5.5 C34.5 6 34 8.5 32 9.500 C24 13.500 13 17 2 18 Z')
  h(
    c(''),
    'M-24 -4 C-21 -15 -12 -21 -1 -20 C7 -19 12 -14 18 -10.5 C26 -8 34 -7 40 -5 C44.5 -3.5 45 2 42 4.5 C35 7.5 27 8.5 19 10 C11 10 6 15 2 24 L-3 17 L-9 28 L-12 18 L-21 25 L-20 14 L-30 15 Z',
  )
  h(c('-pale'), 'M42 2.5 C36 6 27 7 19 8.5 C11 10 6 15 2 24 L-3 17 L-8 26 C-9 15 -4 7 6 3.5 C16 .5 30 1.5 42 2.5 Z')
  h(c('-pale'), 'M5 -14 C9 -14 13 -12 15 -10 C11 -9.500 7 -10.500 5 -14 Z')
  h(
    c('-dark'),
    'M-22 -8 C-17 -18 -8 -21 0 -20 C8 -18.500 13 -13.500 19 -10 C26 -7.800 34 -7 39 -5.200 C28 -4 19 -5 12 -9 C2 -14 -10 -14 -22 -8 Z',
    { opacity: 0.55 },
  )
  const ear = el('g', {}, head)
  el('path', { fill: c(''), d: 'M-18 -13 C-19 -23 -17 -33 -13 -43 C-5 -37 2 -28 4 -15 Z' }, ear)
  el('path', { fill: c('-dark'), d: 'M-13.500 -16 C-14 -24 -13 -31 -11.500 -36 C-6 -31 -2 -24 -1 -16 Z' }, ear)
  h('none', 'M41 3.500 C34 5.500 26 5.500 19 7.500', {
    stroke: 'var(--hero-ink)',
    'stroke-width': 1.5,
    'stroke-linecap': 'round',
  })
  h('var(--hero-ink)', 'M37 -6.500 C41 -7.500 46 -5.500 45.500 -2 C45 .8 41.500 .8 39.500 -1.500 Z')
  const eye = el('g', {}, head)
  el(
    'path',
    { fill: 'var(--hero-ink)', d: 'M5.500 -8.500 C8 -12 13 -11.500 16.500 -7 C13 -5.500 8.500 -5.500 5.500 -8.500 Z' },
    eye,
  )
  el('circle', { cx: 11, cy: -8.4, r: 2.3, fill: 'var(--hero-eye)' }, eye)
  el('circle', { cx: 11.4, cy: -8.5, r: 1.1, fill: 'var(--hero-ink)' }, eye)
  el('circle', { cx: 12.2, cy: -9.3, r: 0.55, fill: 'var(--hero-white)' }, eye)
  h('none', 'M-15 3 l-6 4 M-11 9 l-5 5 M-6 2 l-5 4 M-19 -3 l-6 3', {
    stroke: c('-dark'),
    'stroke-width': 1.3,
    'stroke-linecap': 'round',
    opacity: 0.4,
  })
  h('none', 'M27 1.5 h.1 M30 3 h.1 M24 3.4 h.1', {
    stroke: 'var(--hero-ink)',
    'stroke-width': 1.3,
    'stroke-linecap': 'round',
    opacity: 0.5,
  })
  h('none', 'M39 -5.600 C41 -6.300 43 -5.800 44 -4.600', {
    stroke: 'var(--hero-white)',
    'stroke-width': 0.9,
    'stroke-linecap': 'round',
    opacity: 0.6,
  })
  if (lite) for (const n of [hairs, shine, brush, rim]) n.remove()
  return {
    lite,
    g,
    body,
    shadow,
    legs,
    tail,
    tip,
    trunk,
    saddle,
    rim,
    ruff,
    hairs,
    shine,
    brush,
    mane,
    head,
    jaw,
    mouth,
    ear,
    eye,
    scale,
  }
}

export const stride = (speed) => mix(124, 310, speed)
// go: 0 standing, 1 moving. speed: 0 walk, 1 gallop. phase: strides travelled. leap: undefined on the ground, else 0 at take-off and 1 at landing. face: 1 right, -1 left. howl: 0 to 1.
export function pose(w, x, y, { go = 0, speed = 1, phase = 0, leap, tilt = 0, face = 1, time = 0, howl = 0 }) {
  const air = leap === undefined ? 0 : clamp(Math.min(leap, 1 - leap) / 0.14),
    run = go * speed * (1 - air),
    rest = 1 - Math.max(go, air),
    wave = (at) => Math.cos(TAU * (phase - at))
  const flex = run * wave(0.88) + (air ? air * track([-1, -0.9, 0.5, 0.5, -0.2], leap) : 0),
    breath = Math.sin(time * 2) * rest
  const up = -run * 8 * Math.cos(2 * TAU * (phase - 0.88)) - go * (1 - speed) * 1.6 * Math.cos(2 * TAU * phase),
    pitch = run * -0.075 * wave(0.22) * 57.3
  const turn = Math.sign(face || 1) * Math.max(0.3, Math.abs(face))
  move(
    w.g,
    `translate(${f(x)} ${f(y)}) rotate(${f(tilt * 57.3)} 0 ${f(-62 * w.scale)}) scale(${(w.scale * turn).toFixed(3)} ${w.scale})`,
  )
  move(w.body, `rotate(${f(pitch)} 0 -70)`)
  w.shadow.setAttribute('opacity', (0.16 * clamp(1 - air * 2.5)).toFixed(2))
  move(w.shadow, `translate(${f(x)} ${f(y + 2)})`)

  const duty = mix(0.62, 0.25, speed),
    reach = stride(speed) * duty
  const step = (home, offset, front) => {
    const c = (((phase - offset) % 1) + 1) % 1,
      u = (c - duty) / (1 - duty),
      s = Math.sin(Math.PI * clamp(u))
    let px =
        home +
        (c < duty
          ? reach * (0.5 - c / duty)
          : reach * (u * u * (3 - 2 * u) - 0.5) +
            speed *
              ((front ? 30 : 20) * Math.sin(Math.PI * clamp(u) ** 2) -
                (front ? 14 : 30) * Math.sin(Math.PI * clamp(u * 2.1)))),
      py = c < duty ? 0 : -s * mix(13, front ? 34 : 28, speed),
      fold = c < duty ? (c / duty - 0.4) * 0.7 : s * (front ? 1.25 : 0.9)
    px = mix(home, px, go)
    py *= go
    fold *= go
    if (air) {
      const far = offset > 0 && offset !== 0.42 ? 9 : 0
      px = mix(px, track(front ? [34, 62, 84, 96, 74] : [-92, -112, -84, -34, -34], leap) - far, air)
      py = mix(py, track(front ? [-34, -54, -52, -30, -4] : [-4, -20, -44, -44, -18], leap), air)
      fold = mix(fold, track(front ? [1.5, 1.2, 0.5, 0, -0.1] : [0.5, 1, 1.1, 0.7, 0.2], leap), air)
    }
    return [px, py, fold]
  }
  const hip = [-45 + flex * 7, -84 + up],
    sho = [35 - flex * 5, -84 + up + breath * 0.5],
    turned = (px, py) => {
      const a = -pitch / 57.3,
        q = py + 70
      return [px * Math.cos(a) - q * Math.sin(a), px * Math.sin(a) + q * Math.cos(a) - 70]
    }
  const place = (l, root, [px, py, fold], front, near) => {
    const [gx, gy] = turned(px, py - 4),
      up2 = front ? 17 : 27,
      a = (front ? -1.45 : -1.86) - fold * (front ? 1 : 0.75),
      ankle = [gx + Math.cos(a) * up2, gy + Math.sin(a) * up2]
    const p = front ? 31 : 35,
      q = front ? 36 : 37,
      mid = joint(root, ankle, p, q, front ? 1 : -1),
      l2 = Math.hypot(ankle[0] - mid[0], ankle[1] - mid[1]),
      end = [mid[0] + ((ankle[0] - mid[0]) / l2) * q, mid[1] + ((ankle[1] - mid[1]) / l2) * q],
      foot = [end[0] + gx - ankle[0], end[1] + gy - ankle[1]]
    const k = near ? 1 : 0.92
    set(
      l.skin,
      limb(
        [
          [root[0], root[1] + (near ? 0 : 5)],
          front ? mid : [mix(root[0], mid[0], 0.55) + 1, mix(root[1], mid[1], 0.55)],
          front ? [mix(mid[0], end[0], 0.45), mix(mid[1], end[1], 0.45)] : mid,
          end,
          foot,
        ],
        (front ? [15, 9.5, 6.4, 4.6, 4.2] : [21, 17, 10.5, 5, 4.2]).map((r) => r * k),
      ),
    )
    const t = clamp(fold, -0.3, 1.4) * 0.75,
      cs = Math.cos(t),
      sn = Math.sin(t)
    set(
      l.paw,
      hull(
        [
          [-5, -4],
          [1, -6],
          [8, -4.5],
          [12.5, 0],
          [11, 3.6],
          [2, 4],
          [-4, 3],
        ].map(([a1, b1]) => [foot[0] + a1 * cs - b1 * sn, foot[1] + a1 * sn + b1 * cs]),
      ),
    )
  }
  place(w.legs[0], [hip[0] + 5, hip[1]], step(-36, mix(0.5, 0.1, speed), false), false)
  place(w.legs[1], [sho[0] + 5, sho[1]], step(46, mix(0.75, 0.54, speed), true), true)
  place(w.legs[2], hip, step(-50, 0, false), false, true)
  place(w.legs[3], sho, step(34, mix(0.25, 0.42, speed), true), true, true)

  const [hx, hy] = hip,
    [sx, sy] = sho,
    arch = -flex * 7,
    low = mix(0, 13, Math.max(run, air * 0.8)) - howl * 6
  const nape = [sx + 27 + low * 0.7, sy - 38 + low],
    X = (k) => mix(hx, sx, k),
    Y = (k) => mix(hy, sy, k)
  set(
    w.trunk,
    hull([
      [hx - 19, hy - 10],
      [hx - 9, hy - 20],
      [X(0.28), Y(0.28) - 21 + arch],
      [X(0.62), Y(0.62) - 23 + arch],
      [sx - 3, sy - 31 + low * 0.25],
      [nape[0] - 12, nape[1] - 6],
      [nape[0] + 8, nape[1] + 2],
      [nape[0] + 5, nape[1] + 22],
      [sx + 27, sy + 2],
      [sx + 17, sy + 17],
      [sx - 3, sy + 24],
      [X(0.6), Y(0.6) + 21 + arch * 0.4],
      [X(0.28), Y(0.28) + 11 + arch * 0.7],
      [hx + 8, hy + 14],
      [hx - 14, hy + 10],
    ]),
  )
  set(
    w.saddle,
    hull([
      [hx - 17, hy - 13],
      [hx - 8, hy - 20.5],
      [X(0.28), Y(0.28) - 21.5 + arch],
      [X(0.62), Y(0.62) - 23.5 + arch],
      [sx - 3, sy - 31.5 + low * 0.25],
      [nape[0] - 12, nape[1] - 6.5],
      [nape[0] - 5, nape[1] + 6, 1],
      [sx + 10, sy - 19, 1],
      [sx + 9, sy - 7, 1],
      [sx - 2, sy - 15, 1],
      [sx - 7, sy - 3, 1],
      [X(0.72), Y(0.72) - 11 + arch, 1],
      [X(0.66), Y(0.66) - 1 + arch, 1],
      [X(0.5), Y(0.5) - 11 + arch, 1],
      [X(0.42), Y(0.42) - 3 + arch, 1],
      [X(0.24), Y(0.24) - 12 + arch, 1],
      [hx + 8, hy - 6, 1],
      [hx - 5, hy - 13, 1],
    ]),
  )
  set(
    w.ruff,
    hull([
      [nape[0] + 7, nape[1] + 14],
      [sx + 28, sy],
      [sx + 23, sy + 11, 1],
      [sx + 19, sy + 9],
      [sx + 15, sy + 21, 1],
      [sx + 10, sy + 17],
      [sx + 3, sy + 27, 1],
      [sx + 2, sy + 15],
      [sx + 13, sy - 4],
      [nape[0] - 3, nape[1] + 20],
    ]),
  )
  set(
    w.mane,
    hull([
      [nape[0] - 14, nape[1] - 5],
      [nape[0] + 2, nape[1] - 5],
      [nape[0] + 8, nape[1] + 10],
      [nape[0] + 5, nape[1] + 25, 1],
      [nape[0], nape[1] + 18],
      [nape[0] - 4, nape[1] + 33, 1],
      [nape[0] - 8, nape[1] + 20],
      [nape[0] - 15, nape[1] + 30, 1],
      [nape[0] - 15, nape[1] + 15],
      [nape[0] - 24, nape[1] + 20, 1],
    ]),
  )
  if (!w.lite) {
    const coat = (from, len, lean) =>
      Array.from({ length: 15 }, (_, i) => {
        const k = -0.12 + i * 0.078,
          o = from + ((i * 7) % 5) * 3.4
        return `M${f(X(k))} ${f(Y(k) + o + arch * 0.6)}q${f(-len * 0.6)} ${f(lean * 0.3)} ${f(-len)} ${f(lean + k * 2)}`
      }).join('')
    set(w.hairs, coat(-3, 9, 3))
    set(w.shine, coat(-1, 7, 2.6))
    set(
      w.rim,
      `M${f(hx - 13)} ${f(hy - 16)}Q${f(hx - 4)} ${f(hy - 20.5)} ${f(X(0.28))} ${f(Y(0.28) - 20 + arch)}T${f(X(0.66))} ${f(Y(0.66) - 22 + arch)}T${f(nape[0] - 15)} ${f(nape[1] - 5)}`,
    )
  }

  const quick = Math.max(run, air),
    sway = quick > 0.3 ? Math.sin(TAU * phase - 1) * 6 : Math.sin(time * 1.7) * 4,
    tilt2 = mix(1.3, 0.12, quick) - howl * 0.1,
    bx = hx - 16,
    by = hy - 10
  const bone = [0, 0.25, 0.55, 0.8, 1].map((k) => {
      const a = tilt2 - k * mix(0.45, 0.25, quick)
      return [bx - Math.cos(a) * 66 * k, by + Math.sin(a) * 66 * k + sway * k * k]
    }),
    brush = [6, 10, 12.5, 9, 1]
  set(w.tail, limb(bone, brush))
  set(
    w.tip,
    limb([[mix(bone[2][0], bone[3][0], 0.7), mix(bone[2][1], bone[3][1], 0.7)], bone[3], bone[4]], [5, 8.6, 1]),
  )

  if (!w.lite)
    set(
      w.brush,
      [1, 2, 3]
        .map((i) => {
          const [px, py] = bone[i],
            [qx, qy] = bone[i + 1],
            u = (qx - px) * 0.45,
            z = (qy - py) * 0.45
          return `M${f(px)} ${f(py - 4)}l${f(u)} ${f(z)}M${f(px + u * 0.3)} ${f(py + 3)}l${f(u)} ${f(z)}`
        })
        .join(''),
    )

  const nod = run * wave(0.6) * 5 + mix(0, 12, quick) - howl * 52 + breath * 0.8
  move(
    w.head,
    `translate(${f(nape[0] + 13 - howl * 6)} ${f(nape[1] - 2 + breath * 0.6 - howl * 3)}) rotate(${f(nod - tilt * 57.3 * turn * 0.45 * air)}) scale(1.14 1.2)`,
  )
  const gape = howl * 15 + quick * 8,
    ga = gape / 57.3,
    jx = 2 + 29 * Math.cos(ga) + 2.5 * Math.sin(ga),
    jy = 9 + 29 * Math.sin(ga) - 2.5 * Math.cos(ga)
  move(w.jaw, `rotate(${f(gape)} 2 9)`)
  set(w.mouth, `M2 5 L38 3 L${f(jx)} ${f(jy)} L4 14 Z`)
  move(
    w.ear,
    `rotate(${f(-quick * 24 - howl * 26 + (time % 5.3 > 5.15 ? 9 : 0))} -8 -15) translate(-1.6 -3) scale(.86 .74)`,
  )
  move(
    w.eye,
    `translate(0 ${time % 4.2 > 4.07 || howl > 0.6 ? -7.5 : 0}) scale(1 ${time % 4.2 > 4.07 || howl > 0.6 ? 0.12 : 1})`,
  )
}
