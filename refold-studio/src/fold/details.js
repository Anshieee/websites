// Section views are generated from the same moving surfaces as the 3D mesh.
// They remain legible even on solid-colour or very dark artwork.
import { motion, stock, rampNodes } from './motion.js'
import { fastener } from './fastener.js'
import { wingSurface } from './wings.js'
import { phase } from '../core/math.js'

const fixedInk = '#898989',
  movingInk = '#f7f7f7'
const pair = (x, y) => x.toFixed(2) + ',' + y.toFixed(2)
const trace = (points, ink, width = 4, fill = 'none', extra = '') =>
  '<path d="M' +
  points.join(' L') +
  '" fill="' +
  fill +
  '" stroke="' +
  ink +
  '" stroke-width="' +
  width +
  '" stroke-linecap="round" stroke-linejoin="round" ' +
  extra +
  '/>'
const dot = (point, color, r = 4) =>
  '<circle cx="' +
  point.split(',')[0] +
  '" cy="' +
  point.split(',')[1] +
  '" r="' +
  r +
  '" fill="' +
  color +
  '" stroke="white" stroke-width="1.5"/>'

function sideView(p, m, material) {
  const f = fastener(p, m, material),
    centre = p.w / 2
  const z0 = f.dome(centre, p.f)
  const project = ([x, y, z]) => pair(108 + (67 * (y - p.f)) / p.t, 69 - (50 * (z - z0)) / p.t)
  const tongue = rampNodes(0, 1, 48).map((v) => project(f.tongue(0.5, v)))
  const lid = rampNodes(0, 1, 64).map((v) => project(f.lid(0.5, v)))
  let paths = ''
  for (const side of [-1, 1]) {
    const outer = side === 1 ? p.h - p.f - p.t * 1.55 : Math.min(p.b, p.h - p.f + p.t * 1.65)
    const points = rampNodes(outer, p.h - p.f, 40).map((l) => project(f.face(centre, l, side)))
    paths += trace(points, fixedInk, 4.6)
  }
  // Draw the hidden section too. The outlined dot follows the real free end.
  paths += trace(lid, '#c4c4c4', 3.2) + trace(tongue, movingInk, 4.1) + dot(tongue.at(-1), movingInk, 4.3)
  return {
    paths,
    title: 'Side view',
    value: (f.through * 10).toFixed(1) + ' mm in',
    key: ['Slot', 'Tongue'],
  }
}
function wingView(p, m, material) {
  const half = p.w / 2,
    mid = p.foot - p.C
  const project = ([x, y]) => pair(106 + (35 * (x - half)) / p.o, 52 + (86 * (y - mid)) / (p.V - p.U))
  const draws = [false, true].map((right) => {
    const { sample, end, mouth } = wingSurface(p, m, material, right)
    const color = right ? movingInk : fixedInk
    const lip = (l, y, sign) => project(sample(l, y, sign))
    const slit = rampNodes(mouth, end, 18).map((y) => lip(half, y, -1))
    const points = rampNodes(half, p.a, 10).map((x) => lip(x, mouth, 1))
    const root = rampNodes(half, p.a, 10).map((x) => lip(x, end, 1))
    const finger = [
      ...points,
      ...root.reverse(),
      ...rampNodes(end, mouth, 18).map((y) => lip(half, y, 1)),
    ]
    const border = right ? 211 : 1
    const far = right ? 104 : 0
    const face = [
      pair(border, far),
      pair(106, far),
      ...slit.slice().reverse(),
      pair(border, +slit[0].split(',')[1]),
      pair(border, far),
    ]
    return {
      under: trace(finger, color, 1.6, color, 'fill-opacity=".38"'),
      surface: trace(face, color, 1.6, color, 'fill-opacity=".8"'),
      mark: trace(slit, '#141414', 2.3) + dot(slit[0], color, 4.2),
    }
  })
  const paths = ['under', 'surface', 'mark'].map((k) => draws.map((v) => v[k]).join('')).join('')
  return {
    paths,
    title: 'Slit detail',
    value: m.thread === 1 ? 'Locked' : m.thread <= 0.02 ? 'Align' : 'Slide',
    key: ['Left', 'Right'],
  }
}
export function detail(p, t, mm) {
  if (p.k === 1) return null
  const m = motion(t),
    material = stock(p, mm)
  if (t >= 0.3 && t <= 0.466)
    return {
      ...wingView(p, m, material),
      opacity: phase(t, 0.3, 0.317) * (1 - phase(t, 0.45, 0.466)),
    }
  if (t >= 0.724 && t <= 0.98)
    return {
      ...sideView(p, m, material),
      opacity: phase(t, 0.724, 0.75) * (1 - phase(t, 0.952, 0.98)),
    }
  return null
}
export function detailGraphic(info) {
  return (
    '<svg viewBox="0 0 212 104" xmlns="http://www.w3.org/2000/svg" overflow="hidden" aria-hidden="true">' +
    info.paths +
    '</svg>'
  )
}
