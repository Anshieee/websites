import { P, kinds as products } from '../core/patterns.js'
import { overlap } from './recognize.js'
import { interest } from './interest.js'
import { area } from './geometry.js'
const palettes = {
  avoid: ['Keep out', '#fb775a'],
  text: ['Text', '#ffd75e'],
  logo: ['Logo', '#b8a2ff'],
  art: ['Artwork', '#6ff2d3'],
}
const bound = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
const ease = (x) => bound(x) ** 2 * (3 - 2 * bound(x)),
  ramp = (v, a, b) => ease((v - a) / (b - a))
const box = (x, y, w, h) => ({ x, y, w, h }),
  rectPath = (r) => [
    [r.x, r.y],
    [r.x + r.w, r.y],
    [r.x + r.w, r.y + r.h],
    [r.x, r.y + r.h],
  ]

// Derive every path from the same patterns as the assembly mesh and print editor.
const templates = P.map((p) => {
  const { k, W, H, a, U, V, w, h, foot, b, sl, cuts } = p
  const shape = { ...p, poly: p.vertices, blocks: p.boxes.map((r) => box(...r)) }
  if (k === 1)
    return {
      ...shape,
      front: box(1, 2, 34, 36),
      folds: [2, 38, 74].map((y) => [
        [0, y],
        [36, y],
      ]),
      cuts: [],
      sew: [1, 35]
        .map((x) => [
          [x, 0],
          [x, 76],
        ])
        .concat(
          [1.7, 74.3].map((y) => [
            [0, y],
            [36, y],
          ]),
        ),
    }
  const { slot, wings } = cuts
  return {
    ...shape,
    front: box(a, sl, w, h - p.f),
    folds: [
      [
        [a, b],
        [a + w, b],
      ],
      [
        [a, foot],
        [a + w, foot],
      ],
      [
        [a, U],
        [a, V],
      ],
      [
        [a + w, U],
        [a + w, V],
      ],
    ],
    cuts: [
      [
        [slot.x1, sl],
        [slot.x2, sl],
      ],
      ...wings.map((s) => [
        [s.x, s.start],
        [s.x, s.end],
      ]),
    ],
    sew: [],
  }
})
function place(k, x, y, rot = false) {
  const t = templates[k],
    point = ([u, v]) => (rot ? [x + t.H - v, y + u] : [x + u, y + v])
  const rect = (r) =>
    rot ? box(x + t.H - r.y - r.h, y + r.x, r.h, r.w) : box(x + r.x, y + r.y, r.w, r.h)
  return {
    k,
    x,
    y,
    rot,
    w: rot ? t.H : t.W,
    h: rot ? t.W : t.H,
    point,
    front: rect(t.front),
    blocks: t.blocks.map(rect),
  }
}
function hit(a, b, gap = 0) {
  return (
    a.x + a.w + gap > b.x + 1e-7 &&
    b.x + b.w + gap > a.x + 1e-7 &&
    a.y + a.h + gap > b.y + 1e-7 &&
    b.y + b.h + gap > a.y + 1e-7
  )
}
function cmZones(zones, W, H) {
  return zones.map((r) => ({ ...box(r.x * W, r.y * H, r.w * W, r.h * H), type: r.type }))
}
function allowed(p, W, H, margin, blocks, forbidden) {
  return (
    p.x >= margin - 1e-7 &&
    p.y >= margin - 1e-7 &&
    p.x + p.w <= W - margin + 1e-7 &&
    p.y + p.h <= H - margin + 1e-7 &&
    p.blocks.every(
      (r) => !forbidden.some((z) => hit(r, z, 0.25)) && !blocks.some((b) => hit(r, b, 0.3)),
    )
  )
}
function benefit(p, zones) {
  let score = p.rot ? -0.24 : 0
  const front = p.front
  for (const z of zones) {
    if (z.type === 'avoid') continue
    const inside = p.blocks.reduce((s, r) => s + overlap(r, z), 0)
    if (inside < 0.001) continue
    const ratio = inside / (z.w * z.h),
      vis = overlap(front, z),
      share = vis / (z.w * z.h)
    const d = Math.hypot(
      (z.x + z.w * 0.5 - front.x) / front.w - 0.5,
      (z.y + z.h * 0.5 - front.y) / front.h - 0.5,
    )
    if (z.type === 'art') score += (3 * vis) / (front.w * front.h) + 0.55 * share + 0.35 * bound(1 - d)
    else if (share > 0.999) score += (z.type === 'logo' ? 7 : 2.4) + bound(1 - d)
    else if (ratio < 0.999 || share > 0)
      score -= (z.type === 'logo' ? 7 : 2) * (1 + Math.min(0.4, ratio))
    else score -= 0.3
  }
  return score
}
// Try tightly packed and artwork-led layouts, then choose the best complete mix.
function pack(
  W,
  H,
  qty,
  zones,
  margin = 1,
  skipText = false,
  turn = true,
  alternate = 0,
  source = null,
  fixed = [],
) {
  const visual = interest(source, W, H)
  const Z = cmZones(zones, W, H),
    forbidden = Z.filter((z) => z.type === 'avoid' || (skipText && z.type === 'text'))
  const jobs = qty
    .flatMap((v, k) => Array.from({ length: bound(v | 0, 0, 8) }, () => k))
    .sort((a, b) => Math.abs(area(templates[b].poly)) - Math.abs(area(templates[a].poly)))
  const layouts = []
  for (let pass = 0; pass < 4; pass++) {
    const pieces = [],
      taken = fixed.flatMap((p) => p.blocks),
      excluded = new Set()
    let quality = 0
    for (const k of jobs) {
      if (excluded.has(k)) continue
      let best = null,
        peak = -Infinity
      for (const rot of turn ? [false, true] : [false]) {
        const ref = place(k, 0, 0, rot),
          p = place(k, 0, 0, rot)
        const boxes = p.blocks.concat(p.front),
          baseline = ref.blocks.concat(ref.front)
        if (W < ref.w + 2 * margin || H < ref.h + 2 * margin) continue
        const right = W - margin - ref.w,
          bottom = H - margin - ref.h
        const xs = new Set([margin, right]),
          ys = new Set([margin, bottom])
        function add(set, v, max) {
          if (set.size < 62 && v >= margin - 0.00001 && v <= max + 0.00001)
            set.add(Math.round(v * 1e5) * 1e-5)
        }
        for (let i = 1; i < 9; i++) add(xs, margin + ((right - margin) * i) / 9, right)
        for (let i = 1; i < 6; i++) add(ys, margin + ((bottom - margin) * i) / 6, bottom)
        for (const z of Z) {
          add(xs, z.x + z.w * 0.5 - ref.front.x - ref.front.w * 0.5, right)
          add(ys, z.y + z.h * 0.5 - ref.front.y - ref.front.h * 0.5, bottom)
        }
        for (const b of [...forbidden, ...taken.slice(-18)])
          for (const r of ref.blocks) {
            const g = b.type ? 0.25 : 0.3
            add(xs, b.x + b.w + g - r.x, right)
            add(xs, b.x - g - r.x - r.w, right)
            add(ys, b.y + b.h + g - r.y, bottom)
            add(ys, b.y - g - r.y - r.h, bottom)
          }
        for (const x of xs)
          for (const y of ys) {
            p.x = x
            p.y = y
            for (let i = 0; i < boxes.length; i++) {
              boxes[i].x = baseline[i].x + x
              boxes[i].y = baseline[i].y + y
            }
            if (!allowed(p, W, H, margin, taken, forbidden)) continue
            const rank = benefit(p, Z) + visual(p.front)
            const side = pass,
              fx = side % 2 ? (W - x - p.w) / W : x / W,
              fy = side >= 2 ? (H - y - p.h) / H : y / H
            const score =
              rank * [1, 0.05, 0.56, 0.11][pass] -
              (pass % 2 ? fx + 0.4 * fy : fy + 0.4 * fx) -
              (rot ? 0.045 : 0)
            if (score > peak) {
              peak = score
              best = place(k, x, y, rot)
            }
          }
      }
      if (!best) excluded.add(k)
      if (best) {
        taken.push(...best.blocks)
        pieces.push(best)
        quality += benefit(best, Z) + visual(best.front)
      }
    }
    const saved = pieces.reduce((s, p) => s + Math.abs(area(templates[p.k].poly)), 0)
    layouts.push({ pieces, saved, quality, target: jobs.length })
  }
  const sorted = layouts.sort(
    (a, b) => b.pieces.length - a.pieces.length || b.saved - a.saved || b.quality - a.quality,
  )
  const compact = sorted.filter(
    (v, i, all) =>
      v.pieces.length === sorted[0].pieces.length &&
      all.findIndex((other) => JSON.stringify(other.pieces) === JSON.stringify(v.pieces)) === i,
  )
  const index = alternate % compact.length
  return { ...compact[index], count: compact.length, index }
}

export {
  products,
  palettes,
  bound,
  ease,
  ramp,
  box,
  rectPath,
  templates,
  place,
  hit,
  cmZones,
  allowed,
  benefit,
  pack,
}
