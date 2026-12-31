import { phase, mix, clamp } from '../core/math.js'
import { hinge, edgeFace, grid } from './motion.js'

// Use two independent edges for every cut, indexed by position on the original print.
// The left slit runs up from the bottom and the right one runs down from the top.
export function wingSurface(p, m, stock, right) {
  const { w, h, a, foot, U, V, C, o } = p,
    { fold, g } = stock
  const dir = right ? 1 : -1,
    base = right ? w : 0,
    turn = right ? m.right : m.left
  const cut = p.cuts.wings[Number(right)]
  const centre = foot - C,
    half = (V - U) / 2,
    spine = Math.abs(cut.x - cut.hinge)
  const end = foot - cut.end,
    mouth = foot - cut.start
  const bend = Math.min(0.24 * w, 0.38 * h)
  const reach = Math.min(0.38 * w, 0.55 * h)
  const separate = g * 0.94 + Math.min(0.28, 0.012 * w) * m.align * (1 - phase(m.thread, 0.78, 1))
  // A shallow arch draws the opposed edges together. Both panels use the same
  // arch in world space. This keeps the two cut leaves on opposite sides.
  function sample(l, y, lip = 0) {
    const r = fold / 2
    const [dx, dz] = hinge(l, a, turn, r, 0.42)
    const q = phase(l, 0, spine - 1.45 * o)
    const along = (dir * (centre - y)) / half
    const gather = m.gather * q
    const Y = y + dir * gather * half * (0.59 + 0.43 * along)
    const span = clamp(1 - Math.abs(Y - centre) / half, 0, 1)
    const arch = bend * gather * Math.sin((span * Math.PI) / 2)
    const slit =
      phase(dir * (end - y), 0, Math.max(half * 0.085, 0.19)) *
      phase(l, spine - 2.15 * o, spine - 1.5 * o)
    const gap =
      (g * 0.22 * turn + (1 - phase(m.thread, 0.7, 1)) * m.align * Math.min(0.145, o * 0.15)) * slit
    const spread = lip * gap * Math.cos(Math.PI * turn)
    // Positive lip is the narrow finger. It feeds under the opposite wing.
    const stack = -lip * slit * separate * m.align
    const lift = turn * (0.075 + reach * 0.02) * Math.sin(Math.PI * clamp(l / (2 * spine), 0, 1))
    const X = base + dir * (dx + spread)
    const Z = dz + arch + lift + stack
    const ao =
      1 - 0.22 * Math.exp(-Math.abs(l - spine) / (0.08 + g)) * slit - 0.15 * turn * Math.exp(-l * 2)
    return [X, Y, Z, a + base + dir * l, foot - y, ao]
  }
  return { sample, mouth, end, spine, turn, dir, base, top: foot - V, bottom: foot - U }
}
export function wings({ p, m, stock, panel }) {
  for (const right of [false, true]) {
    const { sample, mouth, end, spine, turn, dir, base, top, bottom } = wingSurface(
      p,
      m,
      stock,
      right,
    )
    // The panels share all vertices along the uncut half. Across the slit
    // each side has a separate boundary, so no triangle spans the opening.
    for (const lip of [-1, 1]) {
      const xs =
        lip === -1 ? grid([0, spine - p.o, 14], [spine - p.o, spine, 7]) : grid([spine, p.a, 6])
      if (!right) xs.reverse()
      const ys = grid([top, end, 20], [end, bottom, 20])
      panel(
        xs.length - 1,
        ys.length - 1,
        (u, v) =>
          sample(xs[Math.round(u * (xs.length - 1))], ys[Math.round(v * (ys.length - 1))], lip),
        0,
        right ? 'right' : 'left',
      )
      const line = (v) => sample(spine, mix(mouth, end, v), lip)
      edgeFace(panel, 24, line, stock.edge, 3)
      // A narrow exposed cut edge also reads when looking directly down.
      panel(
        1,
        24,
        (u, v) => {
          const P = sample(
            spine +
              lip *
                u *
                (0.022 + p.w * 0.0016 + 0.006 * p.w * m.align * (1 - phase(m.thread, 0.83, 1))),
            mix(mouth, end, v),
            lip,
          )
          P[2] += 0.025
          return P
        },
        lip === -1 ? 9 : 4,
      )
      for (const y of [top, bottom]) {
        edgeFace(
          panel,
          xs.length - 1,
          (v) => sample(xs[Math.round(v * (xs.length - 1))], y, lip),
          stock.edge,
        )
      }
    }
    edgeFace(panel, 40, (v) => sample(p.a, mix(top, bottom, v), 1), stock.edge)
    panel(14, 1, (u, v) => {
      const A = Math.PI * turn * (right ? u : 1 - u),
        y = mix(top, bottom, v),
        r = stock.fold / 2
      return [base + dir * r * Math.sin(A), y, r * (1 - Math.cos(A)), p.a + base, p.foot - y, 0.94]
    })
  }
}
