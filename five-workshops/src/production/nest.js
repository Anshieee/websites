import { P } from '../core/patterns.js'
import { place } from '../recover/planner.js'
import { interest } from '../recover/interest.js'
import { quantity, preflight, sum, impact } from './batch.js'

// A collision between one moving block and a fixed block rules out an open
// rectangle of possible origins. Sweep edges of that union instead of pixels.
// At a given x the first unobstructed y in either direction is an exact contact.
function slot(job, k, taken, dir, visual) {
  const { W, H, margin: m, scan, obstacles } = job
  let best = null,
    score = Infinity
  const right = dir & 1,
    bottom = dir & 2
  for (const rot of job.turn ? [false, true] : [false]) {
    const shape = place(k, 0, 0, rot),
      maxX = W - m - shape.w,
      maxY = H - m - shape.h
    if (maxX < m - 1e-7 || maxY < m - 1e-7) continue
    const zones = [],
      xs = new Set([m, maxX])
    function exclude(b, gap) {
      for (const r of shape.blocks) {
        const lo = b.x - gap - r.x - r.w,
          hi = b.x + b.w + gap - r.x,
          top = b.y - gap - r.y - r.h,
          end = b.y + b.h + gap - r.y
        if (hi < m || lo > maxX || end < m || top > maxY) continue
        if (lo > m && lo < maxX) xs.add(lo)
        if (hi > m && hi < maxX) xs.add(hi)
        zones.push({ lo, hi, a: bottom ? -end : top, b: bottom ? -top : end })
      }
    }
    for (const z of obstacles) exclude(z, scan ? 0.25002 : 0.30002)
    for (const b of taken) exclude(b, 0.30002)
    zones.sort((a, b) => a.a - b.a)
    for (const x of xs) {
      let y = bottom ? -maxY : m,
        limit = bottom ? -m : maxY
      for (const z of zones) {
        if (z.a >= y - 1e-8) break
        if (x > z.lo + 1e-8 && x < z.hi - 1e-8 && y < z.b) y = z.b
      }
      if (y > limit + 1e-7) continue
      if (bottom) y = -y
      const fx = (right ? maxX - x : x - m) / W,
        fy = (bottom ? maxY - y : y - m) / H
      const value =
        (dir & 4 ? fx + 0.14 * fy : fy + 0.14 * fx) -
        0.007 * visual({ ...shape.front, x: x + shape.front.x, y: y + shape.front.y })
      if (value < score) {
        score = value
        best = place(k, +x.toFixed(6), +y.toFixed(6), rot)
      }
    }
  }
  return best
}
const orders = [
  [1, 0, 2, 3],
  [0, 1, 2, 3],
  [0, 2, 1, 3],
  [1, 0, 3, 2],
]
export function proposal(base, pieces) {
  const count = P.map((_, k) => quantity(pieces, k))
  const job = { ...base, pieces, count }
  job.preflight = preflight(job)
  return job
}
export function* alternatives(
  job,
  { release = false, locked = false, extras = [true, true, true, true] } = {},
) {
  const remove = release && !!job.poster && !job.scan
  const base = remove ? { ...job, poster: null, obstacles: job.withoutPoster } : job
  const max = job.scan ? 8 : 12
  const visual = interest(job.flat, job.W, job.H)
  const seen = new Set()
  const need = job.requested.map((n, k) => Math.max(n, job.count[k]))
  const tries = sum(need) > 22 ? 8 : 48
  for (let i = 0; i < tries; i++) {
    const fixed = locked || i < 4,
      dir = i % 8
    const list = fixed ? [...job.pieces] : []
    const taken = list.flatMap((p) => p.blocks)
    const qty = fixed ? [...job.count] : [0, 0, 0, 0]
    const order = orders[(i > 23 ? Math.floor((i - 24) / 8) : Math.floor(i / 4)) % orders.length]
    function add(k) {
      const p = slot(base, k, taken, dir, visual)
      if (!p) return false
      list.push(p)
      taken.push(...p.blocks)
      qty[k]++
      return true
    }
    for (const k of order) {
      while (qty[k] < need[k] && add(k)) {}
      if (i >= 24 && extras[k] && (k === 2 || (i >= 40 && k === 1))) while (qty[k] < max && add(k)) {}
    }
    if (qty.some((n, k) => n < job.count[k])) {
      yield null
      continue
    }
    const more = i % 3 === 2 ? [2, 0, 1, 3] : i % 3 === 1 ? [0, 1, 2, 3] : [1, 0, 2, 3]
    for (const k of more) if (extras[k]) while (qty[k] < max && add(k)) {}
    const key = qty.join()
    if (seen.has(key)) {
      yield null
      continue
    }
    const choice = proposal(base, list)
    if (choice.preflight.clear) {
      seen.add(key)
      yield choice
    } else yield null
  }
}
export function bestChoice(choices, job) {
  const before = impact(job)
  let best = null,
    peak = 0
  for (const alt of choices) {
    if (!alt) continue
    const a = impact(alt)
    if (a.product <= before.product + 0.001) continue
    const score = (job.preflight.missing - alt.preflight.missing) * before.total + a.product
    if (score > peak) {
      peak = score
      best = alt
    }
  }
  return best
}

// Save the same cut coordinates the preview checked. Rebuilding via the editor's
// original auto-layout would silently lose the extra parts.
export function installPlan(source, job) {
  const q = job.count.map((n, k) => Math.max(n, job.requested[k]))
  if (job.scan) {
    source.qty = q
    source.selected = Math.min(Math.max(source.selected || 0, 0), Math.max(0, job.pieces.length - 1))
    source.plan = { pieces: job.pieces, index: 0, count: 1, saved: impact(job).product, target: sum(q) }
  } else {
    source.poster = !!job.poster
    source.q = q
    const ids = [0, 0, 0, 0]
    source.pieces = job.pieces.map(({ k, x, y }) => ({ k, x, y, id: k + '-' + ids[k]++ }))
  }
}
