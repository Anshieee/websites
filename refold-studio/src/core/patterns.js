import { joints } from './joints.js'
import { round, fmt } from './math.js'
const kinds = ['A4 folder', 'Tote bag', 'Pencil case', 'Card wallet'],
  kindIcons = ['folder', 'tote', 'pouch', 'wallet']
// All measurements are in centimetres. Local coordinates refer to the finished front.
function pattern(k) {
  if (k === 1) {
    let w = 36,
      h = 76
    return {
      k,
      w,
      h,
      W: w,
      H: h,
      fw: 34,
      fh: 36,
      area: w * h,
      vertices: [
        [0, 0],
        [w, 0],
        [w, h],
        [0, h],
      ],
      boxes: [[0, 0, w, h]],
      outline: 'M0 0H36V76H0Z',
      folds: 'M0 2H36M0 38H36M0 74H36',
      slits: '',
      stitch:
        'M1 0V76M35 0V76M0 1.7H36M0 74.3H36' +
        [7, 26.5]
          .map((x) =>
            [2, 69].map((y) => 'M' + x + ' ' + y + 'h2.5v5h-2.5z l2.5 5m-2.5 0l2.5 -5').join(''),
          )
          .join(''),
    }
  }
  const [w, h, o, f, t] = [
      [23.5, 32, 1.6, 8.5, 2.4],
      [],
      [21.5, 9.5, 1, 2.9, 1.4],
      [10.4, 6.8, 0.7, 2, 1],
    ][k],
    a = w / 2 + o,
    W = w + 2 * a,
    b = 0.9 * h,
    H = b + h + f + t,
    L = a,
    R = a + w,
    M = W / 2,
    U = b + 0.04 * h,
    V = b + 0.92 * h,
    C = (U + V) / 2,
    foot = h + b,
    tab = w * 0.29,
    d = w * 0.09,
    u = M - tab / 2,
    v = M + tab / 2,
    tip = foot + f,
    j = tip + t,
    z = Math.min(0.18, o * 0.22)
  const cuts = joints({ w, W, a, o, U, V, C, b, h, f, tab, clearance: z })
  let pts = [
    [L, 0],
    [R, 0],
    [R, U],
    [W, U],
    [W, V],
    [R, V],
    [R, foot],
    [R - d, tip],
    [v, tip],
    [v - cuts.taper, j],
    [u + cuts.taper, j],
    [u, tip],
    [L + d, tip],
    [L, foot],
    [L, V],
    [0, V],
    [0, U],
    [L, U],
  ]
  const outline = 'M' + pts.map((p) => p.map(round).join(' ')).join('L') + 'Z'
  let area =
    Math.abs(
      pts.reduce((acc, [x, y], i) => {
        let [X, Y] = pts[(i + 1) % pts.length]
        return acc + x * Y - X * y
      }, 0),
    ) / 2
  let folds =
    'M' +
    L +
    ' ' +
    b +
    'H' +
    R +
    'M' +
    L +
    ' ' +
    foot +
    'H' +
    R +
    'M' +
    L +
    ' ' +
    U +
    'V' +
    V +
    'M' +
    R +
    ' ' +
    U +
    'V' +
    V
  return {
    k,
    w,
    h,
    W,
    H,
    o,
    f,
    t,
    a,
    b,
    L,
    R,
    M,
    U,
    V,
    C,
    foot,
    tab,
    d,
    u,
    v,
    tip,
    sl: cuts.slot.y,
    z,
    fw: w,
    fh: h,
    vertices: pts,
    outline,
    folds,
    slits: cuts.path,
    cuts,
    area,
    boxes: [
      [L, 0, w, H],
      [0, U, a, V - U],
      [R, U, a, V - U],
    ],
  }
}
const P = kinds.map((_, i) => pattern(i))
const title = (S, p) => kinds[p.k] + (S.q[p.k] > 1 ? ' ' + (Number(p.id.split('-')[1]) + 1) : '')
const dims = (p) => fmt(p.fw) + ' × ' + fmt(p.fh) + ' cm'
const placedBoxes = (p) => P[p.k].boxes.map(([x, y, w, h]) => [x + p.x, y + p.y, w, h])
const hit = (a, b, g = 0.29) =>
  a[0] < b[0] + b[2] + g && a[0] + a[2] + g > b[0] && a[1] < b[1] + b[3] + g && a[1] + a[3] + g > b[1]
function posterBox(S) {
  const m = S.margin
  return [m, m, S.W * 0.53 - m, S.H * 0.561 - m]
}
function allowedPoster(S) {
  return S.margin <= S.W * 0.039 && S.margin <= S.H * 0.058
}
function posterArea(S) {
  let [x, y, w, h] = posterBox(S)
  return S.poster ? w * h : 0
}
function reserved(S) {
  if (S.poster) return [posterBox(S)]
  let r = []
  if ((S.protect || S.hem) && (S.date || S.venue))
    r.push([S.W * 0.05, S.H * 0.484, S.W * (S.venue ? (S.date ? 0.447 : 0.246) : 0.19), S.H * 0.065])
  return r
}
function fits(S, k, x, y, obs) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return false
  const p = P[k],
    m = S.margin
  if (x < m - 0.00001 || y < m - 0.00001 || x + p.W > S.W - m + 0.00001 || y + p.H > S.H - m + 0.00001)
    return false
  for (let i = 0; i < p.boxes.length; i++) {
    let b = p.boxes[i],
      r = [x + b[0], y + b[1], b[2], b[3]]
    for (let j = 0; j < obs.length; j++) if (hit(r, obs[j])) return false
  }
  return true
}
const counts = (S) => kinds.map((_, k) => S.pieces.filter((p) => p.k === k).length)
function stats(S) {
  let products = S.pieces.reduce((s, p) => s + P[p.k].area, 0),
    area = products + posterArea(S),
    total = S.W * S.H,
    qty = S.q.reduce((a, b) => a + b, 0)
  return {
    products,
    area,
    total,
    percent: ((100 * area) / total).toFixed(1),
    qty,
    missing: S.q.map((n, i) => n - counts(S)[i]),
  }
}

export {
  P,
  kinds,
  kindIcons,
  title,
  dims,
  placedBoxes,
  hit,
  allowedPoster,
  posterBox,
  posterArea,
  reserved,
  fits,
  stats,
  counts,
}
export function clearFor(S, piece) {
  return reserved(S).concat(S.pieces.filter((a) => a.id !== piece.id).flatMap(placedBoxes))
}
