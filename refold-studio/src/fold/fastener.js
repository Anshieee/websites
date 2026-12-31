import { clamp, phase, mix } from '../core/math.js'
import { hinge, edgeFace, grid } from './motion.js'

// Reparametrise a bowed flap by distance along it. The amount left outside
// shortens by exactly the length fed through the slot. The mesh is always
// sampled on both sides of the point of entry.
function arch(yEnd, zStart, zEnd, length, relief) {
  const n = 80
  const table = new Float64Array(n + 1)
  const span = (s, bow) => mix(zStart, zEnd, s) + bow * Math.sin(Math.PI * s)
  function measure(bow) {
    let previous = zStart
    for (let i = 1; i <= n; i++) {
      const z = span(i / n, bow)
      table[i] = table[i - 1] + Math.hypot(yEnd / n, z - previous)
      previous = z
    }
    return table[n]
  }
  let lo = relief,
    hi = length
  for (let i = 0; i < 16; i++) {
    const mid = (lo + hi) / 2
    if (measure(mid) < length) lo = mid
    else hi = mid
  }
  const total = measure(lo)
  return (d) => {
    const target = (d * total) / length
    let a = 0,
      b = n
    while (b - a > 1) {
      let j = (a + b) >> 1
      if (table[j] < target) a = j
      else b = j
    }
    const s = (a + clamp((target - table[a]) / (table[b] - table[a]), 0, 1)) / n
    return [s * yEnd, span(s, lo)]
  }
}

export function fastener(p, m, stock) {
  const { w, h, f, tab, b, foot, a, d } = p,
    { g, front, bulge } = stock
  const slotLeft = p.cuts.slot.x1 - a,
    slotRight = p.cuts.slot.x2 - a
  const rise = (x) => bulge * Math.sin((Math.PI * x) / w)
  const dome = (x, y) => front + rise(x) * Math.sqrt(clamp((h - y) / b, 0, 1))
  const lipHeight = 0.13 + p.t * 0.14,
    bevel = p.z * 0.55
  function face(x, l, side = 0) {
    const v = l / b
    const [y, z] = hinge(l, b, m.lift, front / 2, 0.42 - (0.12 * x) / w)
    const strength = phase(Math.min(x - slotLeft, slotRight - x), 0, bevel)
    const atCut = strength * Math.exp(-Math.abs(l - (h - f)) / (0.34 * p.t))
    const peel = m.lift * (0.045 + m.open * lipHeight) * atCut
    const gap = m.lift * (0.011 + m.open * 0.046) * atCut
    const height = z + rise(x) * Math.sqrt(v) * m.lift + side * peel
    const shade = 1 - 0.32 * atCut - 0.14 * m.lift * Math.exp(-l / (0.03 * h))
    return [x, h + y - side * gap * Math.cos(Math.PI * m.lift), height, a + x, b - l, shade]
  }
  const clearance = 0.11 + g * 0.9
  const through = p.t * m.feed,
    outside = f + p.t - through
  const aim = f - 0.29 * p.t * (1 - m.approach)
  const above = (0.55 * p.t + 0.16) * (1 - m.approach)
  const start = front + clearance + 0.14
  // Both faces have the same local crown. A seated tab follows the inside
  // of the pocket, while the front lip passes above it.

  const route = arch(aim, start, dome(w / 2, f) + above, outside, 0.08 * p.t)
  function track(distance) {
    if (distance <= outside) return route(distance)
    const q = distance - outside
    return [f + q, dome(w / 2, f + q) - clearance * (1 - Math.exp(-q / (0.17 * p.t)))]
  }
  function cover(x, l) {
    const radius = start / 2
    const yaw = 0.69 * phase(m.swing, 0, 0.71)
    const [y, z] = hinge(l, f + p.t, yaw, radius, 0.26)
    const bend = phase(m.swing, 0.405, 1)
    const [Y, Z] = track(l)
    const ratio = Math.min(1, l / outside)
    const shoulder =
      phase(Math.abs(x - w / 2), tab / 2, tab / 2 + p.z * 0.76) * phase(l, 0, f) * (g * 0.9 + 0.045)
    const local = Z + shoulder + (rise(x) - rise(w / 2)) * Math.sqrt(clamp((h - Y) / b, 0, 1)) * ratio
    const light = 1 - 0.06 * Math.exp(-l / (0.036 * h)) - 0.12 * m.feed * phase(l, f - 0.09 * p.t, f)
    return [x, mix(-y, Y, bend), mix(z, local, bend), a + x, foot + l, light]
  }
  const lid = (u, v) => cover(d * v + (w - 2 * d * v) * u, v * f)
  const tongue = (u, v) => cover(w / 2 + (u - 0.5) * (tab - 2 * p.cuts.taper * v), f + p.t * v)
  return { face, lid, tongue, through, outside, slotLeft, slotRight, start, dome, track }
}
export function pocket({ panel, p, m, stock }) {
  const { w, h, b, f, foot, a } = p,
    k = fastener(p, m, stock)
  const { face, lid, tongue, slotLeft: L, slotRight: R, start } = k
  // Align all cell edges to the actual printed endpoints, including the
  // two small clearances beyond the tongue. No overlay fills the aperture.
  const xNodes = grid([0, L, 9], [L, L + p.z, 3], [L + p.z, R - p.z, 22], [R - p.z, R, 3], [R, w, 9])
  const row = (xs, u) => xs[Math.round(u * (xs.length - 1))]
  const lSlot = b - p.cuts.slot.y
  for (const side of [1, -1]) {
    const ls =
      side === 1
        ? grid([0, lSlot - 0.45 * p.t, 16], [lSlot - 0.45 * p.t, lSlot, 7])
        : grid([lSlot, lSlot + 0.35 * p.t, 7], [lSlot + 0.35 * p.t, b, 9])
    panel(
      xNodes.length - 1,
      ls.length - 1,
      (u, v) => face(row(xNodes, u), row(ls, v), side),
      0,
      'front',
    )
    for (const x of [0, w])
      edgeFace(panel, ls.length - 1, (v) => face(x, row(ls, v), side), stock.edge)
    edgeFace(panel, 28, (u) => face(xNodes[9 + Math.round(28 * u)], lSlot, side), stock.edge, 3)
    panel(
      28,
      1,
      (u, v) => {
        const q = face(xNodes[9 + Math.round(28 * u)], lSlot - side * v * (0.024 + w * 0.0016), side)
        q[2] += 0.008
        return q
      },
      side === 1 ? 9 : 4,
    )
  }
  edgeFace(panel, xNodes.length - 1, (v) => face(row(xNodes, v), b), stock.edge)
  panel(18, 14, (u, v) => {
    const A = Math.PI * v * m.lift,
      r = stock.front / 2
    return [w * u, h + r * Math.sin(A), r * (1 - Math.cos(A)), a + w * u, b, 0.9]
  })
  // The bottom edge is continuous around the tongue root. A dedicated row
  // at the throat ensures that interpolation cannot bypass the slot.
  const fraction = (w - p.d * 2 - p.tab) / 2 / (w - p.d * 2)
  const lidNodes = grid([0, fraction, 11], [fraction, 1 - fraction, 22], [1 - fraction, 1, 11])
  panel(lidNodes.length - 1, 32, (u, v) => lid(row(lidNodes, u), 1 - v), 0, 'lid')
  for (const u of [0, 1]) edgeFace(panel, 32, (v) => lid(u, v), stock.edge)
  for (const side of [0, 1])
    edgeFace(panel, 11, (u) => lid(side ? 1 - u * fraction : u * fraction, 1), stock.edge)
  // Highlight the moving leading edge only while it is outside the pocket.
  const accent = (1 - phase(m.feed, 0, 0.08)) * phase(m.swing, 0.55, 1)
  if (accent > 0.001)
    panel(
      22,
      1,
      (u, v) => {
        const q = tongue(u, 1 - v * 0.046 * accent)
        q[2] += 0.011
        return q
      },
      9,
    )
  const rim = 1 - m.feed
  for (const [lo, hi] of [
    [0, rim],
    [rim, 1],
  ]) {
    if (hi - lo < 1e-7) continue
    const n = Math.max(3, Math.ceil((hi - lo) * 24))
    panel(22, n, (u, v) => tongue(u, mix(hi, lo, v)), 0, 'tongue')
    for (const u of [0, 1]) edgeFace(panel, n, (v) => tongue(u, mix(hi, lo, v)), stock.edge, 9)
  }
  edgeFace(panel, 22, (u) => tongue(u, 1), stock.edge, 9)
  panel(22, 14, (u, v) => {
    const q = phase(m.swing, 0.405, 1)
    const A = Math.PI * (1 - v) * mix(0.69 * phase(m.swing, 0, 0.71), 1, q),
      r = start / 2
    return [u * w, -r * Math.sin(A), r * (1 - Math.cos(A)), a + w * u, foot, 0.94]
  })
}
