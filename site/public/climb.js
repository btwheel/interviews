import { makeWolf, pose } from '/wolf.js'

// The wolf stands on one of four stairs and leaps, one stair at a time, to the stair it is sent to.
export function climber(svg) {
  const steps = [...svg.querySelectorAll('.step')],
    still = matchMedia('(prefers-reduced-motion: reduce)')
  const wolf = makeWolf(svg, 'wolf', 0.86),
    spot = (n) => [94 + n * 200, 516 - n * 110]
  let at = 0,
    to = 0,
    from = 0,
    start = 0,
    busy = false
  const stand = () => pose(wolf, ...spot(at), {})
  const frame = (now) => {
    const k = Math.min(1, (now - start) / 620),
      [ax, ay] = spot(from),
      [bx, by] = spot(at)
    if (k < 1) {
      pose(wolf, ax + (bx - ax) * k, ay + (by - ay) * k - 280 * k * (1 - k), {
        go: 1,
        leap: k,
        tilt: ((by - ay) / 900) * (1 - k),
        face: Math.sign(bx - ax),
      })
      return requestAnimationFrame(frame)
    }
    busy = false
    at === to ? stand() : leap()
  }
  const leap = () => {
    if (still.matches) {
      at = to
      return stand()
    }
    from = at
    at += Math.sign(to - at)
    busy = true
    start = performance.now()
    requestAnimationFrame(frame)
  }
  stand()
  return (n) => {
    to = n
    steps.forEach((s, i) => s.classList.toggle('on', i <= n))
    if (!busy && at !== to) leap()
  }
}
