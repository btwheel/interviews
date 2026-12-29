import { el, stride } from '/wolf.js'

;(() => {
  const hero = document.querySelector('.hero'),
    scene = hero.querySelector('.hero-scene'),
    pause = hero.querySelector('.hero-pause')
  const beats = [...hero.querySelectorAll('.hero-beat')],
    rail = hero.querySelector('.hero-rail'),
    marks = [...rail.querySelectorAll('button')]
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
    mix = (a, b, k) => a + (b - a) * k
  const span = (x, a, b) => clamp((x - a) / (b - a)),
    soft = (k) => k * k * (3 - 2 * k),
    pop = (k) => (k <= 0 ? 0 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2)
  const f = (n) => n.toFixed(1),
    v = (name) => `var(--hero-${name})`,
    TAU = Math.PI * 2
  const chance = (
    (n) => () =>
      (n = (n * 16807) % 2147483647) / 2147483647
  )(41)
  const [theirs, yours, learn, practise, meet, know, work, network, trust, company] = hero.dataset.labels.split('|')

  // The version changes with the pictures, so a browser never mixes an old drawing with new ones.
  const image = (name) => `/images/${name}.webp?v=${hero.dataset.art}`
  const css = getComputedStyle(hero),
    tone = (name) => css.getPropertyValue(`--hero-${name}`).trim(),
    ink = tone('ink')
  // A bitmap is decoded off the main thread; an <img> would decode inside the first draw.
  const load = (src) =>
    fetch(src)
      .then((r) => {
        if (!r.ok) throw new Error(`${src} answered ${r.status}`)
        return r.blob()
      })
      .then((b) => createImageBitmap(b))
  // One frame of a wolf in units: its width and height, and where the spot between the paws is.
  const CELL = [300, 182.35, 154.99, 175.72]

  // The world, in units; y is negative upwards. The way up goes left and right in one column, and every leap is higher than the one before it.
  const C = 330,
    SIDE = 165
  const ledges = [
    ['know', 1, -250],
    ['work', -1, -540],
    ['doors', 1, -870],
    ['network', -1, -1240],
    ['trust', 1, -1650],
  ].map(([art, d, y]) => ({ art, d, x: C + SIDE * d, y }))
  const glass = [
    [C - 110, -1855],
    [C + 130, -2065],
    [C - 150, -2285],
  ].map(([x, y]) => ({ x, y }))
  const span2 = { x: C + 560, y: -2470 },
    top = { x: C + 1960, y: -2920 },
    ROOF = top.y - 548,
    office = top.x + 190

  // The story as a list of moves. `t` is the time of the story, and the scroll position decides it.
  const moves = [],
    cue = {}
  let T = 0
  const add = (dt, at, more) => {
    moves.push({ from: T, to: (T += dt), at, ...more })
    return T
  }
  const hold = (dt, x, y, look = 0) => add(dt, () => ({ x, y, base: y, slack: 1, look }))
  const walk = (dt, a, b, y, slack = () => 1) =>
    add(dt, (k) => ({ x: mix(a, b, soft(k)), y, base: y, slack: slack(k), look: 0 }))
  const leap = (dt, a, b, over = 62, more) => {
    const rise = a[1] - b[1],
      q = 8 * rise + 16 * over,
      h = (q + Math.sqrt(q * q - 64 * rise * rise)) / 32,
      dir = Math.sign(b[0] - a[0])
    return add(
      dt,
      (k) => ({
        x: mix(a[0], b[0], k),
        y: a[1] - rise * k - 4 * h * k * (1 - k),
        base: mix(a[1], b[1], soft(k)),
        leap: k,
        dir,
        tilt:
          Math.atan((-rise - 4 * h * (1 - 2 * k)) / Math.abs(b[0] - a[0])) *
          0.62 *
          dir *
          soft(clamp(Math.min(k, 1 - k) * 5)),
        slack: 0,
        look: 0,
      }),
      { leap: true, ...more },
    )
  }
  // The wolf stands still on a ledge while the pack spreads out beside it, and leaps on from the same spot.
  const INNER = 70,
    spread = (dt, x, y, slack, look = () => 0, ahead) =>
      add(dt, (k) => ({ x, y, ahead, base: y, slack: slack(k), look: look(k) }))
  add(1.5, (k) => ({ x: 0, y: 0, base: 0, slack: 0, look: 0, wheel: true }))
  cue.crack = T
  leap(0.85, [0, 0], [ledges[0].x - INNER, ledges[0].y], 90)
  cue.first = T
  ledges.forEach((l, i) => {
    const { y, d } = l,
      next = ledges[i + 1]
    l.foot = l.x - d * INNER
    l.land = T
    spread(0.3, l.foot, y, soft, (k) => 0.42 * soft(k))
    l.rest = T + 0.3
    hold(0.6, l.foot, y, 0.42)
    if (!next) return
    spread(
      0.24,
      l.foot,
      y,
      (k) => 1 - soft(k),
      (k) => 0.42 * (1 - k),
      -d,
    )
    leap(0.7, [l.foot, y], [next.x + next.d * -INNER, next.y])
  })
  // The next ledge is out of reach. The wolf stands and looks up; then AI comes and lays three steps.
  const p5 = ledges[4],
    edge = p5.foot
  cue.gap = T
  hold(0.85, edge, p5.y, 0.5)
  cue.stuck = T - 0.3
  cue.ai = T
  hold(0.8, edge, p5.y, 0.5)
  cue.rise = T
  spread(
    0.24,
    edge,
    p5.y,
    (k) => 1 - soft(k),
    (k) => 0.5 * (1 - k),
    -1,
  )
  let from = [edge, p5.y]
  glass.forEach((s, i) => {
    s.shown = cue.ai + 0.2 + i * 0.19
    leap(0.36, from, [s.x, s.y], 44)
    s.land = T
    hold(0.1, s.x, s.y)
    from = [s.x, s.y]
  })
  leap(0.42, from, [span2.x - 480, span2.y], 60)
  cue.bridge = T
  hold(0.2, span2.x - 480, span2.y)
  walk(1.15, span2.x - 480, span2.x + 500, span2.y)
  cue.over = T
  leap(0.6, [span2.x + 500, span2.y], [top.x - 640, top.y], 80)
  cue.top = T
  walk(0.5, top.x - 640, top.x - 190, top.y)
  cue.home = T
  hold(0.12, top.x - 190, top.y)
  leap(0.36, [top.x - 190, top.y], [office - 40, ROOF], 70, {
    lead: { x: top.x - 190, y: top.y, base: top.y, slack: 1, look: 0 },
  })
  cue.roof = T
  hold(0.7, office - 40, ROOF, 0.2)
  moves.at(-1).lead = { x: top.x - 190, y: top.y, base: top.y, slack: 1, look: 0 }
  // Which way the wolf looks is part of the story: it turns on the ground before a leap, never in the air. Scrolling back plays the same film backwards.
  let facing = 1
  moves.forEach((m, i) => {
    const next = moves[i + 1]?.leap ? moves[i + 1].at(0).dir : facing,
      before = facing,
      at = m.at
    m.at = m.leap ? at : (k) => ({ ...at(k), face: mix(before, next, soft(k)) })
    facing = m.leap ? at(0).dir : next
  })
  function path(t, pack) {
    const m = moves.find((q) => t < q.to) ?? moves.at(-1)
    return pack && m.lead ? m.lead : m.at(span(t, m.from, m.to))
  }
  // The camera does not follow the feet. It follows the same way with every start and stop rounded off, so it glides without a halt.
  const TICK = 0.02,
    glide = Object.fromEntries(
      ['x', 'base', 'look'].map((key) => {
        let v = Array.from({ length: Math.ceil(T / TICK) + 2 }, (_, i) => path(Math.min(T, i * TICK))[key] ?? 0)
        for (let pass = 0; pass < 3; pass++)
          v = v.map((_, i) => {
            let sum = 0
            for (let n = -14; n <= 14; n++) sum += v[clamp(i + n, 0, v.length - 1)]
            return sum / 29
          })
        return [key, v]
      }),
    )
  const eye = (t) => {
    const k = t / TICK,
      i = Math.floor(k)
    return {
      x: mix(glide.x[i], glide.x[i + 1], k - i),
      base: mix(glide.base[i], glide.base[i + 1], k - i),
      look: mix(glide.look[i], glide.look[i + 1], k - i),
    }
  }
  // A text changes in the middle of a leap.
  const turns = [
    0.68,
    cue.crack + 0.4,
    ...ledges.slice(1).map((l) => l.land - 0.3),
    cue.gap + 0.1,
    cue.ai - 0.04,
    cue.bridge - 0.17,
    cue.over + 0.3,
  ]
  const which = (t) => turns.filter((q) => t >= q).length
  const rests = [0, 1.05, ...ledges.map((l) => l.rest), cue.stuck, cue.rise - 0.02, cue.bridge + 0.7, T]
  const STOPS = [2, 3, 4, 5, 6, 8, 9]

  // Every object is a picture on its own layer, so scrolling only moves layers and never paints them again.
  const SIZE = {
    ground: [2800, 440, 45],
    bowl: [150, 150, 124],
    boss: [460, 640, 598],
    know: [520, 420, 264],
    work: [520, 420, 264],
    doors: [540, 460, 293],
    network: [600, 460, 298],
    trust: [520, 470, 308],
    bridge: [1160, 400, 224],
    summit: [1560, 1040, 554],
    step: [230, 110, 50],
    orb: [140, 140, 70],
    rings: [210, 210, 105],
    cloud: [460, 260, 160],
    cloud2: [360, 200, 110],
    city: [1800, 540, 510],
    rim: [130, 60, 30],
    spoke: [200, 20, 10],
    hub: [60, 60, 30],
    stand: [300, 260, 220],
  }
  const node = (parent, name, text) => {
    const n = document.createElement('div')
    n.className = name
    if (text) n.textContent = text
    parent.append(n)
    return n
  }
  const put = (n, x, y, s = 1, r = 0, sx = s) => {
    n.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)${r ? ` rotate(${r.toFixed(4)}rad)` : ''}${s !== 1 || sx !== 1 ? ` scale(${sx.toFixed(4)},${s.toFixed(4)})` : ''}`
  }
  const fade = (n, o) => {
    const s = o.toFixed(2)
    if (n.shade !== s) {
      n.shade = s
      n.style.opacity = s
      n.style.visibility = o > 0.004 ? '' : 'hidden'
    }
  }
  const picture = (parent, name, x = 0, y = 0, scale = 1, turn = 0) => {
    const [w, h, line] = SIZE[name.split('-')[0]],
      n = node(parent, 'hero-item'),
      i = new Image()
    i.alt = ''
    i.decoding = 'async'
    i.width = w * scale
    i.height = h * scale
    i.style.cssText = `left:${(-w * scale) / 2}px;top:${-line * scale}px;transform:rotate(${turn}rad);transform-origin:50% ${(line / h) * 100}%`
    i.src = image(`climb-${name}`)
    i.onload = () => {
      i.decoding = 'sync'
    }
    n.append(i)
    put(n, x, y)
    return n
  }
  const label = (parent, text, x, y, name) => {
    const n = node(parent, `hero-word ${name}`)
    n.style.left = `${x}px`
    n.style.top = `${y}px`
    node(n, '', text)
    return n
  }

  // The air: four skies over each other, a far city, and clouds that move slower or faster than the ledges.
  const skies = ['smog', 'day', 'night', 'dawn'].map((name) => node(scene, `hero-sky hero-${name}`))
  const stars = el('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'xMidYMid slice' }, skies[2])
  for (let i = 0; i < 60; i++)
    el(
      'circle',
      {
        cx: f(chance() * 100),
        cy: f(chance() ** 1.3 * 80),
        r: (0.08 + chance() * 0.14).toFixed(2),
        fill: 'white',
        opacity: (0.35 + chance() * 0.6).toFixed(2),
      },
      stars,
    )
  const back = node(scene, 'hero-air'),
    city = picture(back, 'city'),
    field = document.createElement('canvas'),
    pen = field.getContext('2d')
  field.className = 'hero-field'
  scene.append(field)
  const cloud = (parent, x, y, d, s, i) => ({ n: picture(parent, i % 2 ? 'cloud2' : 'cloud', 0, 0, s), x, y, d, o: i })
  const clouds = [
    [-560, -700, 0.45, 0.8],
    [720, -1100, 0.5, 0.9],
    [-420, -1500, 0.6, 1],
    [820, -2100, 0.55, 1],
    [-300, -2700, 0.5, 1.1],
    [1500, -3300, 0.5, 1],
    [2600, -3500, 0.55, 1.1],
    [1250, -3750, 0.4, 0.8],
  ].map((q, i) => cloud(back, ...q, i))
  const world = node(scene, 'hero-world'),
    near = node(scene, 'hero-air')
  clouds.push(
    ...[
      [-520, -800, 1.25, 1.1],
      [1010, -1010, 1.3, 1.3],
      [-420, -1330, 1.35, 1.4],
      [1060, -1900, 1.3, 1.4],
      [70, -2590, 1.2, 1.2],
      [1560, -2160, 1.25, 1.4],
      [2900, -2560, 1.2, 1.5],
    ].map((q, i) => cloud(near, ...q, i + 1)),
  )

  // The ground floor: the boss on his money, and the wheel.
  const yard = node(world, 'hero-item'),
    seat = innerWidth < 1200 ? -440 : -520
  picture(yard, 'ground', 0, 0)
  const boss = node(yard, 'hero-item')
  const wealth = Array.from({ length: 6 }, (_, i) => picture(boss, `boss-${i}`, seat, 0)),
    plate = label(boss, theirs, seat, -232, 'hero-plate')
  node(node(plate, 'hero-shine'), '')
  picture(yard, 'bowl', 292, 6)
  label(yard, yours, 292, -15, 'hero-tag')
  const glint = (parent, x, y) => {
      const n = node(parent, 'hero-item hero-glint')
      put(n, x, y)
      return node(n, '')
    },
    shine = glint(boss, seat + 72, -496)
  const R = 196,
    hub = -R + 8,
    ground = 14,
    polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r]
  const stand = picture(world, 'stand', 0, 8)
  stand.style.transformOrigin = '0 0'
  // Each part of the wheel can fly, bounce and come to rest on its own.
  const parts = []
  const part = (art, at, turn, more) => parts.push({ g: picture(world, art, 0, 0, 1, turn), at, flat: -turn, ...more })
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8 + 0.2
    part('spoke', polar(a, 98), a)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12
    part('rim', polar(a, R), a + Math.PI / 2, { size: TAU / 12 })
  }
  part('hub', [0, 0], 0, { round: true })
  // The flight of every part is computed once for the angle at which the wheel breaks. Scrolling then only reads it, forwards or backwards.
  const HIT = -0.5,
    SECONDS = 2.3,
    FRAMES = 138
  let brokenAt
  function shatter(spin) {
    brokenAt = spin
    parts.forEach((q, i) => {
      const [ox, oy] = q.at,
        c = Math.cos(spin),
        s = Math.sin(spin),
        away = Math.hypot(ox, oy) || 1,
        dir = Math.atan2(oy, ox) + spin,
        close = Math.max(0, Math.cos(dir - HIT)) ** 3
      let x = ox * c - oy * s,
        y = hub + ox * s + oy * c,
        a = spin,
        calm = 0
      let vx = away > 1 ? Math.cos(dir) * 150 - Math.sin(dir) * 170 + close * 460 : 60,
        vy = away > 1 ? Math.sin(dir) * 130 + Math.cos(dir) * 170 - 150 - close * 320 : -60,
        va = (i % 2 ? 1 : -1) * (1.2 + (i % 4) * 0.9) + close * 5
      const lap = q.size ? TAU : Math.PI,
        rest = q.flat + Math.round((spin - q.flat) / lap) * lap,
        lie = q.round ? 21 : q.size ? 16 : 5
      q.frames = Array.from({ length: FRAMES + 1 }, () => {
        const now = [x, y, a]
        vy += 1500 / 60
        x += vx / 60
        y += vy / 60
        a += va / 60
        if (y > ground - lie && x < 2000) {
          y = ground - lie
          vy = Math.abs(vy) < 90 ? 0 : -vy * 0.36
          vx *= q.round ? 0.97 : 0.7
          va *= 0.55
          calm = Math.min(1, calm + 0.06)
          if (q.round) a += vx / 60 / 21
          else a = mix(a, rest, calm * 0.35)
        }
        return now
      })
    })
  }

  // The way up.
  for (const l of ledges) l.n = picture(world, l.art, l.x, l.y, 0.88)
  const crossing = picture(world, 'bridge', span2.x, span2.y),
    summit = picture(world, 'summit', top.x, top.y)
  label(summit, company, 190, -503, 'hero-sign')
  ;[know, work, network, trust].forEach((name, i) => label(summit, name, 190 + (i - 1.5) * 137, -40, 'hero-stone'))
  glass.forEach((s, i) => {
    s.n = picture(world, 'step', s.x, s.y)
    node(s.n, 'hero-glow hero-spot')
    label(s.n, [learn, practise, meet][i], 0, 62, 'hero-lit')
  })
  // A coin is a strip of drawings of one half turn, behind a small window.
  const TURNS = 16,
    COIN = 40,
    mint = () => {
      const n = node(world, 'hero-item'),
        i = new Image()
      i.alt = ''
      i.src = image('climb-coin')
      node(n, 'hero-coin').append(i)
      return { n, i }
    }
  const toss = (c, x, y, turn) => {
    put(c.n, x, y)
    c.i.style.transform = `translate3d(${-Math.floor((turn % 1) * TURNS) * COIN}px,0,0)`
  }
  const coins = Array.from({ length: 8 }, mint)
  const dust = Array.from({ length: 6 }, () => node(world, 'hero-item hero-dust'))

  // A wolf is a film: every pose is a drawn frame on one sheet per coat, and only the small canvas of that wolf is painted again.
  const FILM = { gallop: [0, 24], walk: [24, 16], leap: [40, 14], idle: [54, 12], blink: [66, 1], howl: [67, 10] },
    COLS = 7,
    sheets = {}
  const sheet = (name) =>
    (sheets[name] ??= load(image(`wolf-${name}`)).then((i) => {
      sheets[name] = i
      wake()
      return i
    }))
  const animal = (name, scale) => {
    const n = node(world, 'hero-item'),
      c = document.createElement('canvas')
    c.className = 'hero-wolf'
    n.append(c)
    sheet(name)
    return { n, c, pen: c.getContext('2d'), name, scale, x: 0, phase: 0, face: 1, dir: 1, go: 0, speed: 0, mixed: 1 }
  }
  function film(m, { leap, howl, tilt = 0, face, dt }) {
    const sheet = sheets[m.name]
    if (!sheet.width) return
    const now = time + m.own,
      strip =
        leap !== undefined
          ? 'leap'
          : m.go > 0.5
            ? m.speed > 0.5
              ? 'gallop'
              : 'walk'
            : howl > 0.01
              ? 'howl'
              : now % 4.2 > 4.07 && (m.strip === 'idle' || m.strip === 'blink') && m.mixed === 1
                ? 'blink'
                : 'idle',
      [first, count] = FILM[strip]
    const at =
      first +
      (strip === 'leap'
        ? Math.round(clamp(leap) * (count - 1))
        : strip === 'howl'
          ? Math.min(count - 1, Math.floor(howl * count))
          : strip === 'blink'
            ? 0
            : Math.floor(((((strip === 'idle' ? now / Math.PI : m.phase) % 1) + 1) % 1) * count))
    if (m.strip !== strip) {
      if (strip === 'blink' || m.strip === 'blink' || still) {
        m.old = undefined
        m.mixed = 1
      } else if (m.mixed > 0.5) {
        m.old = m.at
        m.mixed = 0
      }
      m.strip = strip
    }
    m.at = at
    m.mixed = Math.min(1, m.mixed + dt * 9)
    const turn = Math.sign(face || 1) * Math.max(0.3, Math.abs(face)),
      key = [at, m.mixed, turn, tilt, m.c.width].join()
    if (m.key === key) return
    m.key = key
    const { pen, scale } = m,
      k = m.c.width / 380,
      cw = sheet.width / COLS,
      ch = sheet.height / 11,
      shot = (i, o) => {
        pen.globalAlpha = o
        pen.drawImage(sheet, (i % COLS) * cw, Math.floor(i / COLS) * ch, cw, ch, -CELL[2], -CELL[3], CELL[0], CELL[1])
      }
    pen.setTransform(k, 0, 0, k, 190 * k, 250 * k)
    pen.clearRect(-190, -250, 380, 320)
    pen.save()
    pen.translate(0, -62 * scale)
    pen.rotate(tilt)
    pen.translate(0, 62 * scale)
    pen.scale(scale * turn, scale)
    // Two poses add up to one solid wolf. Drawn over each other they would let the sky shine through.
    if (m.mixed < 1) {
      shot(m.old, 1 - m.mixed)
      pen.globalCompositeOperation = 'lighter'
    }
    shot(at, m.mixed)
    pen.restore()
    pen.globalCompositeOperation = 'destination-over'
    pen.globalAlpha = 0.16 * (leap === undefined ? 1 : clamp(1 - Math.min(leap, 1 - leap) * 18))
    pen.fillStyle = ink
    pen.beginPath()
    pen.ellipse(0, 2, 74 * scale, 7 * scale, 0, 0, TAU)
    pen.fill()
    pen.globalCompositeOperation = 'source-over'
  }
  // The pack: colour, the ledge where it joins you, how far behind it runs, its place beside you on a ledge and at home.
  const crew = [
    ['pal-3', 1, 1.06, -120, -500],
    ['pal-2', 2, 0.8, 118, -385],
    ['pal-5', 3, 0.54, -76, -265],
    ['pal-1', 3, 0.28, 84, -140],
  ].map(([c, l, lag, spot, home], i) => ({
    ...animal(c, 0.84 + i * 0.02),
    floor: l,
    join: ledges[l].rest,
    lag,
    spot,
    home,
    own: i * 1.7 + 1,
  }))
  const lead = animal('wolf', 1.06),
    orbit = node(world, 'hero-item'),
    glow = node(orbit, 'hero-glow'),
    rings = picture(orbit, 'rings'),
    orb = picture(orbit, 'orb')
  lead.own = 0
  const tag = label(orbit, 'AI', 0, 88, 'hero-ai')

  // Everybody else is still running. Rows of wheels go back to the horizon, on a canvas because there are hundreds of them.
  const RUN = 24,
    WAY = 2600
  const rows = [
    [0.09, -128, 0.34, 0.7],
    [0.14, -100, 0.42, 0.54],
    [0.21, -62, 0.52, 0.36],
  ].map(([s, y, par, fog]) => ({
    s,
    y,
    par,
    fog,
    wheels: Array.from({ length: Math.ceil(WAY / (s * 540)) }, (_, i) => ({
      x: -WAY / 2 + (i + chance() * 0.3) * s * 540,
      a: chance() * TAU,
      k: chance(),
      v: 0.8 + chance() * 0.5,
      fur: Math.floor(chance() * 4),
    })),
  }))
  let art, purse
  Promise.all([
    ...['wolf', 'pal-1', 'pal-2', 'pal-3'].map(sheet),
    ...['wheel', 'stand', 'coin'].map((name) => load(image(`climb-${name}`))),
  ]).then((all) => {
    purse = all.pop()
    art = all
    measure()
    wake()
  })
  let sharp = 1
  function sprites() {
    if (!art) return
    rows.forEach((row) => {
      const k = row.s * zoom * 0.8 * sharp
      row.home = undefined
      row.art = art.map((image, i) => {
        const c = document.createElement('canvas'),
          g = c.getContext('2d'),
          pack = i < 4,
          cw = Math.ceil(CELL[0] * 1.08 * k),
          ch = Math.ceil(CELL[1] * 1.08 * k)
        c.width = pack ? cw * RUN : Math.ceil((i === 4 ? 440 : 300) * k)
        c.height = pack ? ch : Math.ceil((i === 4 ? 440 : 260) * k)
        if (pack)
          for (let n = 0; n < RUN; n++)
            g.drawImage(
              image,
              ((n % COLS) * image.width) / COLS,
              (Math.floor(n / COLS) * image.height) / 11,
              image.width / COLS,
              image.height / 11,
              n * cw,
              0,
              cw,
              ch,
            )
        else g.drawImage(image, 0, 0, c.width, c.height)
        g.globalCompositeOperation = 'source-atop'
        g.globalAlpha = row.fog
        g.fillStyle = tone('wheel')
        g.fillRect(0, 0, c.width, c.height)
        return c
      })
    })
  }
  function crowd(t) {
    const seen = 1 - span(t, cue.first - 0.15, cue.first + 0.5)
    fade(field, seen)
    if (!seen || !rows[0].art) return
    const { scale, ax, ay, cx, cy } = cam
    pen.setTransform(sharp, 0, 0, sharp, 0, 0)
    pen.clearRect(0, 0, w, h)
    for (const row of rows)
      for (const q of row.wheels) {
        const k = row.s * scale,
          px = ax + (q.x - cx * row.par) * scale,
          py = ay + (row.y - cy * mix(0.5, 1, row.par)) * scale,
          r = 196 * k
        if (px < -r * 1.2 || px > w + r * 1.2 || py - r * 2 > h) continue
        const [wheel, prop] = row.art.slice(4),
          fur = row.art[q.fur],
          cell = fur.width / RUN,
          n = Math.floor(((time * 1.45 * q.v + q.k) % 1) * RUN)
        pen.drawImage(prop, px - 150 * k, py - 220 * k, 300 * k, 260 * k)
        pen.translate(px, py - 188 * k)
        pen.rotate(q.a + time * 2.3 * q.v)
        pen.drawImage(wheel, -220 * k, -220 * k, 440 * k, 440 * k)
        pen.setTransform(sharp, 0, 0, sharp, 0, 0)
        pen.drawImage(
          fur,
          n * cell,
          0,
          cell,
          fur.height,
          px - CELL[2] * 1.08 * k,
          py - CELL[3] * 1.08 * k,
          CELL[0] * 1.08 * k,
          CELL[1] * 1.08 * k,
        )
      }
    // Every one of them pays the same boss. A coin leaves a wheel, grows as it comes nearer and falls behind the pile.
    const pay = 1 - span(t, cue.crack - 0.1, cue.crack + 0.1),
      bx = ax + (seat - cx) * scale,
      by = ay + (-372 - cy) * scale
    if (!pay) return
    for (let i = 0; i < 24; i++) {
      const row = rows[i % 3],
        beat = time * 0.19 + i * 0.377,
        turn = Math.floor(beat),
        a = beat - turn
      row.home ??= row.wheels.filter((q) => {
        const x = ax + (q.x - cx * row.par) * scale
        return x > 20 && x < w - 20 && Math.abs(x - bx) > 150 * scale
      })
      if (!row.home.length) continue
      const from = row.home[(turn * 7 + i * 5) % row.home.length],
        x = ax + (from.x - cx * row.par) * scale,
        y = ay + (row.y - cy * mix(0.5, 1, row.par) - 380 * row.s) * scale,
        near = a * a * (3 - 2 * a),
        size = mix(110 * row.s, 34, near) * scale
      pen.globalAlpha = clamp(a * 9) * clamp((1 - a) * 12) * mix(1 - row.fog * 0.7, 1, near) * pay
      pen.drawImage(
        purse,
        Math.floor(((time * 1.3 + i * 0.29) % 1) * TURNS) * purse.height,
        0,
        purse.height,
        purse.height,
        mix(x, bx + ((i % 5) - 2) * 34 * scale, near) - size / 2,
        mix(y, by, a ** 1.5) - Math.sin(Math.PI * a) * (24 + (i % 4) * 12) * scale - size / 2,
        size,
        size,
      )
    }
    pen.globalAlpha = 1
  }

  let w,
    h,
    zoom,
    tall,
    fit,
    opening,
    words,
    deck,
    target = 0,
    shown = 0,
    time = 0,
    spin = 0,
    last,
    on = true,
    paused = still,
    beat = -1,
    frameId,
    done = hero.classList.contains('hero-done'),
    held = false,
    calm
  const cam = { cx: 0, cy: 0, scale: 1, ax: 0, ay: 0 }
  function read() {
    if (done) {
      target = T
      return
    }
    const r = hero.getBoundingClientRect(),
      t = clamp(-r.top / (r.height - h)) * T
    target = still ? rests[which(t)] : t
  }
  function measure() {
    w = scene.clientWidth
    h = scene.clientHeight
    tall = w < 1200
    zoom = tall ? clamp(Math.min(w / 640, h / 1000), 0.5, 1.1) : clamp(Math.min(w / 1330, h / 860), 0.6, 1.5)
    // The company stays below the last text and between the edges, whatever the screen.
    const box = beats[0].offsetParent.offsetTop,
      foot = (b) => box + b.offsetTop + b.offsetHeight,
      end = foot(beats.at(-1)),
      first = beats[0].querySelector('p')
    fit = clamp((h * 0.9 - end - 24) / 725, 0.3, tall ? w / 760 : w / 1330)
    opening = tall ? foot(beats[0]) : box + beats[0].offsetTop + first.offsetTop + first.offsetHeight
    words = Math.max(...beats.slice(2, -1).map(foot))
    deck = foot(beats.at(-2))
    sharp = Math.min(1.5, devicePixelRatio || 1)
    field.width = Math.round(w * sharp)
    field.height = Math.round(h * sharp)
    for (const m of [lead, ...crew]) {
      const k = zoom * Math.min(2, devicePixelRatio || 1)
      m.c.width = Math.round(380 * k)
      m.c.height = Math.round(320 * k)
    }
    sprites()
  }
  // Four views: the wheel, the way up beside the text, the bridge, and home. Each one blends into the next during a leap.
  function look(t, here) {
    const views = [
        {
          cx: tall ? mix(-128, 60, mist(0, t)) : -105,
          cy: 0,
          s: Math.min(tall ? w / 960 : zoom * 0.8, (h * (tall ? 0.86 : 0.92) - opening) / 578),
          ax: 0.5,
          ay: tall ? 0.86 : 0.92,
        },
        {
          cx: C + (here.x - C) * (tall ? 0.55 : 0.5),
          cy: here.base - 40 * (here.look ?? 0),
          s: zoom,
          ax: tall ? 0.5 : 0.7,
          ay: tall ? 0.84 : 0.76,
        },
        {
          cx: tall ? here.x + 90 : span2.x,
          cy: here.base,
          s: tall ? zoom : Math.min(zoom, (w * 0.92) / 1160),
          ax: 0.5,
          ay: 0.8,
        },
        {
          cx: tall
            ? mix(here.x, office - 30, soft(span(t, cue.top, cue.home)))
            : mix(here.x, top.x + 70, soft(span(t, cue.over, cue.home))),
          cy: mix(here.base, top.y, soft(span(t, cue.over + 0.3, cue.top))),
          s: mix(zoom, fit, soft(span(t, cue.over, cue.top))),
          ax: 0.5,
          ay: 0.9,
        },
      ],
      ks = [
        soft(span(t, cue.crack, cue.first)),
        soft(span(t, cue.bridge - 0.34, cue.bridge + 0.1)),
        soft(span(t, cue.over, cue.top)),
      ]
    const q = views.reduce((a, b, i) => {
      const k = ks[i - 1],
        o = {}
      for (const n in a) o[n] = mix(a[n], b[n], k)
      return o
    })
    Object.assign(cam, { cx: q.cx, cy: q.cy, scale: q.s, ax: q.ax * w, ay: q.ay * h })
  }

  // A ledge comes out of the mist when the wolf needs it, so each screen shows one thing.
  // On a narrow screen the text is above the scene, so whatever climbs up to it fades out first.
  const clear = (y, high) => (tall ? soft(span(cam.ay + (y - high - cam.cy) * cam.scale, words - 110, words - 10)) : 1)
  const mist = (i, t) =>
    (i < 1 ? soft(span(t, 0.66, 1)) : soft(span(t, ledges[i - 1].land - 0.15, ledges[i - 1].land + 0.2))) *
    (t < ledges[i].land - 0.3 ? clear(ledges[i].y, 215) : 1)

  // The big wolf follows the story. The pack walks to its places, so on the ground each of them looks where it goes.
  // After a leap a wolf stands: its speed in the air must not start a run on the ledge.
  function run(m, x, dt, wheel, at) {
    const dx = x - m.x,
      speed = dt ? Math.abs(dx) / dt : 0,
      ease = (rate) => 1 - Math.exp(-dt * rate)
    m.x = x
    if (still || at.leap !== undefined) {
      m.face = m.dir = at.dir ?? at.face ?? 1
      m.go = m.speed = 0
      return
    }
    if (m === lead) m.face = at.face
    else {
      if (at.ahead) m.dir = at.ahead
      else if (speed > 14) m.dir = Math.sign(dx)
      m.face = clamp(m.face + clamp(m.dir - m.face, -dt * 12, dt * 12), -1, 1)
    }
    m.go = mix(m.go, wheel || speed > 14 ? 1 : 0, ease(9))
    m.speed = mix(m.speed, wheel ? 1 : clamp((speed - 110) / 300), ease(7))
    m.phase += Math.min(Math.abs(dx) / stride(m.speed), dt * 4) * (m === lead ? Math.sign(dx * m.face) : 1)
  }
  function show(m, at, x, y, howl, dt) {
    const seen = Math.abs(x - cam.cx) * cam.scale < w && Math.abs(y - cam.cy) * cam.scale < h * 1.2
    m.n.style.display = seen ? '' : 'none'
    if (!seen) return
    put(m.n, x, y)
    film(m, { dt, leap: at.leap, tilt: at.tilt, face: m.face, howl })
  }

  function draw(dt = 0, turned = 0) {
    const t = shown,
      here = path(t),
      n = which(t)
    if (n !== beat) {
      beat = n
      beats.forEach((b, i) => {
        b.classList.toggle('on', i === n)
        b.classList.toggle('gone', i < n)
        b.querySelectorAll('a').forEach((a) => {
          a.tabIndex = i === n ? 0 : -1
        })
      })
      hero.classList.toggle('hero-dark', n === 7 || n === 8)
      const open = n > 1 && n < 10
      rail.classList.toggle('on', open)
      marks.forEach((b, i) => {
        b.classList.toggle('done', n > STOPS[i])
        if (n === STOPS[i]) b.setAttribute('aria-current', 'step')
        else b.removeAttribute('aria-current')
        b.tabIndex = open ? 0 : -1
      })
    }
    look(t, eye(t))
    const { cx, cy, scale, ax, ay } = cam
    fade(skies[1], span(t, cue.crack + 0.2, ledges[1].land))
    fade(skies[2], span(t, cue.gap - 0.12, cue.gap + 0.12))
    const dawn = span(t, cue.bridge - 0.27, cue.bridge - 0.07)
    fade(skies[3], dawn)
    const night = span(t, cue.gap - 0.12, cue.gap + 0.12) * (1 - dawn)
    put(city, w / 2 - cx * scale * 0.12, ay + (-150 - cy * 0.32) * scale, scale * 1.15)
    fade(city, 0.75 * span(t, 0.66, 1.2) * (1 - span(t, ledges[2].land, ledges[3].land)))
    clouds.forEach((c) => {
      const x = ax + (c.x + Math.sin(time * 0.12 + c.o) * 26 - cx) * scale * c.d,
        y = ay + (c.y - cy) * scale * c.d,
        seen = y > -260 && y < h + 200 && x > -380 && x < w + 380
      fade(c.n, seen ? mix(c.d > 1 ? 0.92 : 0.8, 0.16, night) * span(t, 0.9, 1.7) : 0)
      if (seen) put(c.n, x, y, scale)
    })
    crowd(t)
    put(world, ax - cx * scale, ay - cy * scale, scale)

    const wheeling = t < cue.crack,
      crack = soft(span(t, 0.75, cue.crack)),
      away = t > cue.crack,
      fly = ((t - cue.crack) / 0.85) * SECONDS,
      floor = 1 - span(t, cue.crack + 0.3, cue.first),
      low = floor > 0
    fade(yard, floor)
    fade(boss, 1 - span(t, cue.crack + 0.05, cue.crack + 0.38))
    fade(stand, floor)
    parts.forEach((q) => fade(q.g, floor))
    if (low) {
      if (away && brokenAt !== spin) shatter(spin)
      const shake = away ? 0 : crack * crack * 5,
        jx = Math.sin(time * 61) * shake,
        jy = Math.cos(time * 53) * shake
      parts.forEach((q, i) => {
        if (away) {
          const k = Math.min(FRAMES - 0.001, fly * 60),
            m = Math.floor(k),
            a = q.frames[m],
            b = q.frames[m + 1]
          return put(q.g, mix(a[0], b[0], k - m), mix(a[1], b[1], k - m), 1, mix(a[2], b[2], k - m))
        }
        const open = 1 + crack * (q.size ? 0.012 + (i % 3) * 0.016 : 0),
          c = Math.cos(spin),
          s = Math.sin(spin),
          [ox, oy] = q.at
        put(
          q.g,
          (ox * c - oy * s) * open + jx,
          hub + (ox * s + oy * c) * open + jy,
          1,
          spin + (q.size ? crack * (i % 2 ? 0.035 : -0.03) : 0),
        )
      })
      put(stand, jx * 0.4, 8, 1, away ? Math.sin(fly * 11) * 0.06 * Math.exp(-fly * 2.2) : 0)
    }
    if (low && !away) {
      // Each coin that lands stays, so the pile round the boss is higher with every second and with every step of the scroll.
      const g = still ? 3 : Math.min(5, 0.4 + time * 0.24 + 2.4 * span(t, 0.1, cue.crack)),
        n = Math.floor(g),
        next = soft(span(g - n, 0.55, 1))
      wealth.forEach((p, i) => fade(p, i === n ? 1 : i === n + 1 ? next : 0))
      const k = span((time * 0.23) % 1, 0.7, 0.9)
      fade(shine, Math.sin(Math.PI * k))
      if (k)
        shine.style.transform = `scale(${(0.3 + Math.sin(Math.PI * k)).toFixed(3)}) rotate(${(k * 1.2).toFixed(3)}rad)`
    }
    const rich = t > cue.roof
    coins.forEach((c, i) => {
      const k = (time * 0.3 + i / coins.length) % 1,
        a = clamp(k / 0.86),
        o = (low && !away) || rich ? clamp(a * 8) * clamp((1 - a) * 14) : 0
      fade(c.n, o)
      if (o)
        toss(
          c,
          rich ? mix(top.x + 800, top.x + 515, a) : mix(-60, seat + 74, a),
          (rich ? mix(top.y - 420, top.y - 76, a) : mix(hub - R + 10, -360, a)) -
            Math.sin(Math.PI * a) * (40 + (i % 3) * 14),
          time * 1.5 + i * 0.31,
        )
    })

    // A ledge sinks a little under the wolf that lands on it.
    const dip = (land) => 13 * Math.sin(Math.PI * span(t, land - 0.01, land + 0.2)) * (1 - span(t, land, land + 0.2))
    ledges.forEach((l, i) => {
      l.off = dip(l.land)
      const seen = Math.abs(l.y - cy) * scale < h * 1.15
      fade(l.n, seen ? mist(i, t) : 0)
      if (seen) put(l.n, l.x, l.y + l.off - (i ? 0 : 90 * (1 - mist(0, t))))
    })
    glass.forEach((s, i) => {
      const k = span(t, s.shown, s.shown + 0.2)
      s.off = dip(s.land)
      fade(s.n, t < cue.top ? clamp(k * 3) * clear(s.y, 20) : 0)
      if (k) put(s.n, s.x, s.y + s.off + (1 - pop(k)) * 60, Math.max(0.01, pop(k)))
    })
    fade(
      crossing,
      t < cue.home ? soft(span(t, glass[0].land, glass[1].land)) * (t < cue.bridge - 0.2 ? clear(span2.y, 160) : 1) : 0,
    )
    fade(summit, soft(span(t, cue.over - 0.15, cue.over + 0.1)) * (n < 10 ? clear(top.y, 200) : 1))
    const under = (at) => {
      const l = at.leap === undefined && [...ledges, ...glass].find((q) => q.y === at.y)
      return l ? l.off : 0
    }

    run(lead, here.x, dt, wheeling, here)
    if (wheeling) lead.phase += (turned * R) / stride(1)
    const joy = rich ? soft(span(Math.sin(time * 0.8), -0.25, 0.45)) * soft(span(t, cue.roof, cue.roof + 0.25)) : 0
    show(
      lead,
      here,
      here.x,
      here.y + under(here),
      Math.max(joy, wheeling ? 0.25 * crack : (here.look ?? 0) * (1 - idle(lead.go))),
      dt,
    )
    crew.forEach((m) => {
      const own = Math.max(m.join, t - m.lag),
        at = path(own, true),
        home = soft(span(t, cue.top, cue.home + 0.3)),
        x = at.x + at.slack * mix(m.spot, m.home + 190, home)
      fade(m.n, mist(m.floor, t))
      run(m, x, dt, false, at)
      show(
        m,
        at,
        x,
        at.y + under(at) - 5,
        rich
          ? soft(span(Math.sin(time * 0.8 - m.own * 0.3), -0.25, 0.45)) * span(t, cue.roof, cue.roof + 0.3)
          : t < m.join
            ? 0
            : (at.look ?? 0) * 0.7 * (1 - idle(m.go)),
        dt,
      )
    })
    const lands = [
        ...ledges,
        ...glass,
        { x: span2.x - 480, y: span2.y, land: cue.bridge },
        { x: top.x - 640, y: top.y, land: cue.top },
      ],
      hit = lands.findLast((q) => t >= q.land),
      puff = hit ? span(t, hit.land, hit.land + 0.22) : 0,
      foot = hit && (hit.foot ?? hit.x)
    dust.forEach((d, i) => {
      const o = puff && puff < 1 && !still ? (1 - puff) * 0.8 : 0
      fade(d, o)
      if (o)
        put(d, foot + (i % 2 ? 1 : -1) * (22 + i * 14) * (1 + puff * 1.3), hit.y - 6 - puff * (14 + i * 4), 0.4 + puff)
    })

    // AI comes down into the gap, lays one step after the other, then goes ahead and waits over the bridge.
    const come = soft(span(t, cue.ai - 0.1, cue.ai + 0.16))
    fade(orbit, come * (1 - span(t, cue.over + 0.1, cue.over + 0.5)))
    if (come) {
      let ox = p5.x - 230,
        oy = p5.y - 330
      for (const s of glass) {
        const k = soft(span(t, s.shown - 0.12, s.shown + 0.05))
        ox = mix(ox, s.x + 20, k)
        oy = mix(oy, s.y - 190, k)
      }
      const k = soft(span(t, cue.rise + 0.5, cue.bridge))
      ox = mix(ox, span2.x + 20, k)
      oy = mix(oy, span2.y - 250, k)
      if (tall) {
        const free = oy
        oy = Math.max(oy, cy + (words + 80 * scale - ay) / scale)
        fade(tag, 1 - span(oy - free, 0, 40))
      } else oy = mix(oy, Math.max(oy, cy + (deck + 80 * scale - ay) / scale), k)
      put(orbit, ox, oy - (1 - come) * 260 + Math.sin(time * 1.7) * 8, mix(0.6, 1, come))
      put(rings, 0, 0, 1, time * 0.5)
      put(glow, 0, 0, 1 + Math.sin(time * 2.2) * 0.07)
    }
  }
  const idle = (go) => clamp(go * 1.6)

  // A spring without overshoot: the wheel of a mouse moves the page in jerks, and the story starts and stops softly all the same.
  let pull = 0
  function spring(dt) {
    const w0 = 11,
      e = Math.exp(-w0 * dt),
      d = shown - target,
      c = (pull + w0 * d) * dt
    pull = (pull - w0 * c) * e
    return target + (d + c) * e
  }
  function frame(now) {
    frameId = 0
    const dt = Math.min(0.05, (now - (last ?? now)) / 1000)
    last = now
    shown = still ? target : Math.abs(target - shown) + Math.abs(pull) < 0.0008 ? ((pull = 0), target) : spring(dt)
    let turned = 0
    if (!paused) {
      time += dt
      if (shown < cue.crack) {
        turned = dt * (2.3 + 2.4 * span(shown, 0.75, cue.crack))
        spin += turned
      }
    }
    if (!done && shown >= cue.top) {
      done = true
      target = T
      settle()
    }
    draw(dt, turned)
    if (on && (!paused || shown !== target || lead.go > 0.02)) wake()
  }
  // The climb is told once. After the summit the long track folds up, so scrolling back stops at the company.
  // It waits until the scroll is at rest, because moving the page under a finger breaks the glide on a phone.
  const view = scene.parentElement
  function fold() {
    const before = view.getBoundingClientRect().top
    hero.classList.add('hero-done')
    scrollBy({ top: view.getBoundingClientRect().top - before, behavior: 'instant' })
  }
  function settle() {
    clearTimeout(calm)
    if (done && !hero.classList.contains('hero-done')) calm = setTimeout(held ? settle : fold, 160)
  }
  const wake = () => {
    frameId ||= requestAnimationFrame(frame)
  }

  // Tool, bricks, door, people, a shield with a tick, a spark, a bridge. Each is drawn around 0 0, about 40 wide.
  const icons = [
    'M-20 20 L1 -1 M-8 -10 L6 -21 L21 -6 L10 8 Z',
    'M-21 -16 H21 V16 H-21 Z M-21 0 H21 M0 -16 V0 M-9 0 V16 M9 0 V16',
    'M-14 20 V-21 H14 V20 M-21 20 H21 M6 0 h.1',
    'M-14 -11 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 M-21 19 v-3 a14 13 0 0 1 28 0 v3 M6 -17 a7 7 0 0 1 0 13 M12 5 a13 13 0 0 1 9 12 v2',
    'M0 -21 L18 -14 V0 C18 11 9 18 0 21 C-9 18 -18 11 -18 0 V-14 Z M-8 0 L-2 6 L8 -6',
    'M0 -21 C2 -6 6 -2 21 0 C6 2 2 6 0 21 C-2 6 -6 2 -21 0 C-6 -2 -2 -6 0 -21 Z',
    'M-21 14 H21 M-13 14 V-14 M13 14 V-14 M-21 -4 Q-15 -8 -13 -14 Q0 8 13 -14 Q15 -8 21 -4',
  ]
  marks.forEach((b, i) => {
    const g = el('svg', { viewBox: '-26 -26 52 52', 'aria-hidden': 'true' })
    el(
      'path',
      {
        d: icons[i],
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': 4.6,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      },
      g,
    )
    b.prepend(g)
    b.addEventListener('click', () =>
      scrollTo({
        top: scrollY + hero.getBoundingClientRect().top + (rests[STOPS[i]] / T) * (hero.offsetHeight - h),
        behavior: still ? 'auto' : 'smooth',
      }),
    )
  })
  hero.classList.add('hero-live')
  if (still) hero.classList.add('hero-still')
  pause.hidden = still
  pause.addEventListener('click', () => {
    paused = !paused
    hero.classList.toggle('hero-paused', paused)
    pause.setAttribute('aria-pressed', paused)
    pause.setAttribute('aria-label', paused ? pause.dataset.play : pause.dataset.pause)
    pause.querySelector('path').setAttribute('d', paused ? 'M4 2.5v11l9-5.5z' : 'M4 3h3v10H4zM9 3h3v10H9z')
    last = undefined
    wake()
  })
  addEventListener(
    'scroll',
    () => {
      read()
      wake()
      settle()
    },
    { passive: true },
  )
  addEventListener(
    'touchstart',
    () => {
      held = true
    },
    { passive: true },
  )
  for (const end of ['touchend', 'touchcancel'])
    addEventListener(
      end,
      (e) => {
        held = e.touches.length > 0
      },
      { passive: true },
    )
  new ResizeObserver(() => {
    measure()
    read()
    wake()
  }).observe(scene)
  new IntersectionObserver(([e]) => {
    on = e.isIntersecting
    last = undefined
    if (on) wake()
  }).observe(hero)
  measure()
  read()
  shown = target
  draw()
  wake()
  requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('hero-ready')))
})()
