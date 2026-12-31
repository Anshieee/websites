import { phase } from '../core/math.js'

// Timings are shared between geometry, close-ups, and transport labels.
// Engage only after both cut mouths are lined up in the same plane.
export const envelopeSteps = [0, 0.066, 0.18, 0.466, 0.606, 0.738, 1]
export function motion(t) {
  const ramp = (a, b) => phase(t, a, b)
  const align = ramp(0.187, 0.265),
    thread = ramp(0.322, 0.438)
  const approach = ramp(0.743, 0.787),
    feed = ramp(0.79, 0.927)
  return {
    left: ramp(0.075, 0.163),
    right: ramp(0.198, 0.302),
    align,
    thread,
    gather: align * (1 - thread),
    lift: ramp(0.477, 0.585),
    swing: ramp(0.615, 0.725),
    approach,
    feed,
    open: ramp(0.652, 0.748) * (1 - ramp(0.918, 0.952)),
    joinView: ramp(0.257, 0.326) * (1 - ramp(0.427, 0.478)),
    tabView: ramp(0.674, 0.766) * (1 - ramp(0.924, 0.992)),
    finish: ramp(0.917, 0.997),
    leftMark: 1 - ramp(0.071, 0.091),
    rightMark: 1 - ramp(0.195, 0.219),
    frontMark: 1 - ramp(0.474, 0.493),
    lidMark: 1 - ramp(0.608, 0.636),
  }
}
export function stock(p, mm) {
  const g = 0.044 + 0.1 * mm,
    bulk = Math.min(p.w, p.h) * 0.012
  const fold = 1.35 * g + 0.25 * bulk
  return {
    g,
    edge: Math.max(0.028, mm * 0.075),
    fold,
    front: 2 * fold + g * 2 + bulk,
    bulge: 0.65 * bulk + 0.08,
  }
}
export function hinge(l, total, q, r, flex = 0.32) {
  const a = Math.PI * q,
    curve = (flex * Math.sin(a) * l) / total
  const b = a - curve / 2,
    d = l * (1 - (curve * curve) / 24)
  return [r * Math.sin(a) + d * Math.cos(b), r * (1 - Math.cos(a)) + d * Math.sin(b)]
}
export const rampNodes = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
export const grid = (...runs) => runs.flatMap(([a, b, n], i) => rampNodes(a, b, n).slice(i ? 1 : 0))
// Edge faces follow the actual free boundary, including its moving cut ends.
export function edgeFace(panel, n, point, thick, mat = 3) {
  panel(
    n,
    1,
    (s, v) => {
      const row = point(s).slice()
      row[2] -= v * thick
      row[5] = 0.99 - 0.3 * v
      return row
    },
    mat,
  )
}
