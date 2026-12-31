import { P } from '../core/patterns.js'
import { motion } from './motion.js'
import { mix, phase } from '../core/math.js'
export function orbit() {
  return { yaw: -0.36, pitch: 0.43, zoom: 1, auto: true }
}
export const guidedOrbit = () => ({ ...orbit(), guided: true })
export function camera(k, t, view, width, height) {
  const p = P[k],
    tote = k === 1
  const m = motion(t),
    focus = view.focusWeight ?? (view.guided ? 1 : 0),
    join = tote ? 0 : m.joinView * focus,
    tab = tote ? 0 : m.tabView * focus
  const lift = tote ? phase(t, 0.259, 0.5) : m.lift,
    finish = tote ? phase(t, 0.73, 0.985) : phase(t, 0.61, 0.74)
  const mid = tote ? phase(t, 0.635, 0.87) : phase(t, 0.44, 0.604)
  const yaw =
    view.yaw +
    (view.auto
      ? 0.115 * lift -
        0.28 * finish -
        0.03 * join +
        0.87 * tab -
        0.058 * m.finish -
        0.326 * Math.sin(Math.PI * m.finish)
      : 0)
  const pitch =
    view.pitch +
    (view.auto ? 0.08 * lift - 0.075 * finish - 0.18 * join + 0.095 * tab + 0.047 * m.finish : 0)
  const sx = Math.sin(yaw),
    cx = Math.cos(yaw),
    sy = Math.sin(pitch),
    cy = Math.cos(pitch)
  const x = p.w / 2,
    baseY = tote
      ? 36 - 18 * lift - 5.5 * mid
      : mix((p.foot - p.f - p.t) / 2, (p.h - p.f - p.t) / 2, lift) + ((p.f + p.t) * finish) / 2
  const y = mix(mix(baseY, p.foot === undefined ? baseY : p.foot - p.C, join), p.f ?? baseY, tab)
  const z = tote
    ? 0
    : 0.38 * lift +
      join * (0.3 + Math.min(p.w * 0.24, p.h * 0.38) * m.gather * 0.8) +
      tab * (0.49 + p.w * 0.027)
  const dy = Math.abs(sy * sx),
    dx = Math.abs(cx)
  // Fixed keyframes; neither centre nor distance depends on a moving bounding box.
  const flatH = p.H * Math.abs(cy) + p.W * dy,
    flatW = p.W * dx
  const mH = tote ? 50 : Math.max(p.h + p.f + p.t, p.w * 0.62),
    mW = tote ? 42 : p.w * 1.18
  const h0 = Math.max(p.H * 0.96, flatH),
    w0 = Math.max(p.W * 0.97, flatW)
  const h1 = Math.max(mH, mH * Math.abs(cy) + mW * dy),
    w1 = mW
  let ht = mix(h0, h1, mid),
    wd = mix(w0, w1, mid)
  ht = mix(ht, tote ? 57 : Math.max(p.h, p.h * Math.abs(cy) + p.w * dy) + 0.035 * p.w, finish)
  wd = mix(wd, tote ? 40 : p.w * 1.04, finish)
  const scale =
    mix(
      mix(
        Math.min(width / wd, height / ht) * 0.795,
        Math.min(width / (p.w * 0.87), height / (p.h * 0.93)),
        join,
      ),
      Math.min(width / (p.w * 0.93), height / (p.w * 0.7)),
      tab,
    ) * view.zoom
  const unit = Math.max(p.W, p.H)
  const liftStart = view.lift
  const flip = liftStart?.angle || 0
  const cosine = Math.cos(flip),
    sine = Math.sin(flip)
  function project(a, b, c) {
    const X = a - x,
      Y = (b - y) * cosine - (c - z) * sine,
      Z = (c - z) * cosine + (b - y) * sine,
      zz = Z * cx - X * sx
    const depth = zz * cy + Y * sy
    const projected = scale / (1 - depth / (unit * 3.5))
    const xyz = [
      (X * cx + Z * sx) * projected + width * 0.5,
      (Y * cy - zz * sy) * projected + height * 0.5,
      depth * projected,
    ]
    if (liftStart && liftStart.blend < 1) {
      const origin = liftStart.origin(a, b)
      xyz[0] = mix(origin[0], xyz[0], liftStart.blend)
      xyz[1] = mix(origin[1], xyz[1], liftStart.blend)
    }
    return xyz
  }
  return { project, scale, unit, yaw, pitch }
}
