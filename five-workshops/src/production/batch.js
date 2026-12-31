import { P, kinds, posterBox, reserved } from '../core/patterns.js'

import { A4 } from '../core/savings.js'
import { place, cmZones, hit } from '../recover/planner.js'

export const moneyCodes = ['INR', 'USD', 'EUR', 'GBP']
export const materials = ['Select material', 'Paper or card', 'Fabric', 'Flexible vinyl', 'Other']
export const tasks = (k) =>
  k === 1
    ? [
        'Both hems fold and sit flat',
        'Side seams and handle stitches hold',
        'The bag works with the intended contents',
      ]
    : [
        'Side slits interlock without tearing',
        'The tongue slides in and stays closed',
        ['A4 sheets fit inside', '', 'Pencils fit inside', 'Cards fit inside'][k],
      ]
export const quantity = (pieces, k) => pieces.reduce((n, p) => n + (p.k === k), 0)
export const m2 = (a) => (a / 10000).toFixed(2) + ' m²'
export const percent = (a, b) => ((100 * a) / b).toFixed(1) + '%'
export const sum = (arr) => arr.reduce((s, x) => s + x, 0)
const numeric = (v, high = 1e8) =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= high ? v : ''
const oneOf = (v, a) => (a.includes(v) ? v : a[0])
export function batch(S, scan = false) {
  const pieces = (scan ? S.plan.pieces : S.pieces).map(({ k, x, y, rot }) => place(k, x, y, !!rot))
  const count = kinds.map((_, k) => quantity(pieces, k))
  const poster = !scan && S.poster ? posterBox(S) : null
  const obstacles = scan
    ? cmZones(S.zones, S.W, S.H).filter((r) => r.type === 'avoid' || (S.skip && r.type === 'text'))
    : reserved(S).map(([x, y, w, h]) => ({ x, y, w, h }))
  const title = String(
    scan ? S.label || (S.sample ? 'Greenovate' : 'Recovered banner') : S.name || 'Untitled banner',
  ).slice(0, 72)
  const key = JSON.stringify([S.W, S.H, poster, pieces.map((p) => [p.k, p.x, p.y, p.rot])])
  const source = S.production || {},
    same = source.key === key
  const data = {
    key,
    massMode: oneOf(source.massMode, ['gsm', 'weight']),
    gsm: numeric(source.gsm, 5000),
    weight: numeric(source.weight, 5000),
    example: source.example === true,
    model: oneOf(source.model, ['replace', 'resale']),
    sale: count.map((_, k) => numeric(source.sale?.[k])),
    transport: numeric(source.transport),
    prior:
      same &&
      Array.isArray(source.prior) &&
      source.prior.length === 3 &&
      source.prior.every((x) => Number.isFinite(x) && x >= 0)
        ? source.prior
        : null,
    batchId:
      same && typeof source.batchId === 'string' && /^RF-[A-F0-9]{8}$/.test(source.batchId)
        ? source.batchId
        : '',
    currency: oneOf(source.currency, moneyCodes),
    prices: count.map((_, k) => numeric(source.prices?.[k])),
    supplies: numeric(source.supplies),
    labour: numeric(source.labour),
    kept: !!poster && same && source.kept === true,
    made: count.map((n, k) => (same ? Math.floor(numeric(source.made?.[k], n) || 0) : 0)),
    trials: count.map((_, k) => {
      const old = source.trials?.[k]
      return {
        stock: oneOf(old?.stock, materials),
        length: numeric(old?.length, 200),
        checks: tasks(k).map((_, i) => old?.checks?.[i] === true),
      }
    }),
  }
  const job = {
    W: S.W,
    H: S.H,
    margin: S.margin,
    pieces,
    count,
    poster,
    obstacles,
    scan,
    turn: scan && S.turn,
    withoutPoster: scan
      ? []
      : reserved({ ...S, poster: false }).map(([x, y, w, h]) => ({ x, y, w, h })),
    title,
    requested: scan ? S.qty : S.q,
    data,
    stock: { mm: S.mm || 0.45, finish: S.finish || 'canvas' },
  }
  job.preflight = preflight(job)
  return job
}
export function preflight(job) {
  const { pieces, margin, W, H, obstacles, scan, requested, count, poster } = job
  const violations = [],
    missing = sum(requested.map((n, k) => Math.max(0, n - count[k])))
  const prior = []
  const gap = scan ? 0.3 : 0.29
  for (const [i, p] of pieces.entries()) {
    const label = i + 1 + ' · ' + kinds[p.k]
    if (
      !Number.isFinite(p.x + p.y) ||
      p.x < margin - 0.00001 ||
      p.y < margin - 0.00001 ||
      p.x + p.w > W - margin + 0.00001 ||
      p.y + p.h > H - margin + 0.00001
    )
      violations.push(label + ' crosses the edge margin.')
    if (p.blocks.some((r) => prior.some((b) => hit(r, b, gap))))
      violations.push(label + ' is too close to another piece.')
    if (p.blocks.some((r) => obstacles.some((z) => hit(r, z, scan ? 0.25 : gap))))
      violations.push(label + ' crosses a protected area.')
    prior.push(...p.blocks)
    const g = P[p.k]
    if (g.cuts) {
      const { slot, wings } = g.cuts
      const mid = g.W / 2
      if (
        slot.x2 - slot.x1 <= g.tab ||
        Math.abs(slot.y + g.h - g.b - g.f) > 0.001 ||
        Math.abs(2 * g.a - wings[0].x - mid) > 0.001 ||
        Math.abs(2 * (g.a + g.w) - wings[1].x - mid) > 0.001 ||
        wings[0].end <= wings[1].end
      )
        violations.push(label + ' has inconsistent closure geometry.')
    }
  }
  if (
    poster &&
    (poster[0] < 0 ||
      poster[1] < 0 ||
      poster[2] <= 0 ||
      poster[3] <= 0 ||
      poster[0] + poster[2] > W ||
      poster[1] + poster[3] > H)
  )
    violations.push('The poster extends beyond the sheet.')
  if (!pieces.length) violations.push('No product patterns are placed.')
  return { violations, missing, gap, clear: !violations.length }
}
export const calibrated = (trial) => trial.length !== '' && Math.abs(trial.length - 50) <= 0.5
export const tested = (t) => t.stock !== materials[0] && calibrated(t) && t.checks.every(Boolean)
export function impact(job, recorded = false) {
  const { data, W, H, poster } = job,
    qty = recorded ? data.made : job.count
  const areas = qty.map((n, k) => n * P[k].area)
  const total = W * H,
    product = sum(areas),
    signage = poster && (!recorded || data.kept) ? poster[2] * poster[3] : 0
  const other = Math.max(0, total - product - signage)
  const selling = data.model === 'resale',
    prices = selling ? data.sale : data.prices
  const costs = Number(data.labour) + Number(data.supplies) + Number(data.transport)
  const input = data.massMode === 'gsm' ? data.gsm : data.weight
  const mass = input > 0 ? (data.massMode === 'gsm' ? (total * input) / 1e7 : input) : null
  const complete =
    data.labour !== '' && data.supplies !== '' && qty.every((n, k) => !n || prices[k] !== '')
  const gross = sum(qty.map((n, k) => n * Number(prices[k])))
  const net = complete ? gross - costs : null
  return {
    recorded,
    prices,
    selling,
    costs,
    mass,
    productKg: mass ? (mass * product) / total : null,
    signKg: mass ? (mass * signage) / total : null,
    otherKg: mass ? (mass * other) / total : null,
    usedKg: mass ? (mass * (product + signage)) / total : null,
    qty,
    count: sum(qty),
    areas,
    product,
    signage,
    other,
    total,
    used: product + signage,
    sheets: product / A4,
    handles: 2 * qty[1],
    webbing: 1.1 * qty[1],
    gross: complete ? gross : null,
    net,
    complete,
  }
}
export function money(currency, n) {
  return (
    currency + ' ' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  )
}
export const pcs = (k, n) => n + ' ' + kinds[k].toLowerCase() + (n === 1 ? '' : 's')
export function typeList(job) {
  return kinds.map((_, k) => k).filter((k) => job.count[k])
}
