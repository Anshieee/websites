import { P } from '../core/patterns.js'
import { impact, sum, percent } from './batch.js'
import QRCode from '../vendor/QRCode/index.js'

export const newId = () =>
  'RF-' +
  Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()
export const validId = (id) => typeof id === 'string' && /^RF-[0-9A-F]{8}$/.test(id)
export function snapshot(job, id, title, old, now = Date.now()) {
  const a = impact(job),
    d = job.data
  const r = {
    id,
    title: title.trim().slice(0, 72) || job.title,
    created: old?.created ?? now,
    updated: now,
    planned: job.count.slice(),
    made: d.made.slice(),
    kept: d.kept,
    total: a.total,
    poster: a.signage,
    kg: d.example && d.massMode === 'gsm' ? null : a.mass,
    handed: old?.handed ?? 0,
  }
  if (old && (old.kept !== d.kept || old.made.some((v, i) => v !== d.made[i]))) r.handed = 0
  return r
}
export function recordStats(r) {
  const area = (qty) => sum(qty.map((n, k) => n * P[k].area))
  const actual = area(r.made),
    kept = r.kept ? r.poster : 0,
    made = sum(r.made)
  return {
    made,
    planned: sum(r.planned),
    area: actual,
    kept,
    used: actual + kept,
    plannedArea: area(r.planned),
    mass: r.kg == null ? null : (r.kg * (actual + kept)) / r.total,
    stage: r.handed ? 'Handed over' : made || r.kept ? 'Produced' : 'Planned',
  }
}
export function totalStats(rows) {
  const out = { total: 0, used: 0, made: 0, mass: 0, weighed: 0, closed: 0, products: 0, posters: 0 }
  for (const r of rows) {
    const stats = recordStats(r)
    out.total += r.total
    out.used += stats.used
    out.made += stats.made
    out.products += stats.area
    out.posters += stats.kept
    if (stats.mass != null) {
      out.mass += stats.mass
      out.weighed++
    }
    if (r.handed) out.closed++
  }
  return out
}
export function validateRows(raw) {
  const data = JSON.parse(raw)
  if (data?.version !== 1 || !Array.isArray(data.banners) || data.banners.length > 2000)
    throw Error('Invalid batch file')
  const ids = new Set()
  const time = (x) => Number.isSafeInteger(x) && x >= 0 && x < 8e12
  const list = (x) =>
    Array.isArray(x) && x.length === 4 && x.every((n) => Number.isInteger(n) && n >= 0 && n <= 12)
  return data.banners.map((r) => {
    if (
      !validId(r.id) ||
      ids.has(r.id) ||
      typeof r.title !== 'string' ||
      !r.title.trim() ||
      r.title.length > 72 ||
      !time(r.created) ||
      !time(r.updated) ||
      !time(r.handed) ||
      r.updated < r.created ||
      r.handed > r.updated ||
      (!!r.handed && r.handed < r.created) ||
      !list(r.planned) ||
      !list(r.made) ||
      r.made.some((v, k) => v > r.planned[k]) ||
      typeof r.kept !== 'boolean' ||
      !Number.isFinite(r.total) ||
      r.total <= 0 ||
      r.total > 4e6 ||
      !Number.isFinite(r.poster) ||
      r.poster < 0 ||
      (r.kept && !r.poster) ||
      !(r.kg === null || (Number.isFinite(r.kg) && r.kg > 0 && r.kg <= 5000))
    )
      throw Error('Invalid batch record')
    const a = recordStats(r)
    if (a.plannedArea + r.poster > r.total + 1e-5 || !a.planned || (r.handed && !a.used))
      throw Error('Invalid material balance')
    ids.add(r.id)
    const { id, title, created, updated, handed, planned, made, kept, total, poster, kg } = r
    return { id, title, created, updated, handed, planned, made, kept, total, poster, kg }
  })
}
export const serialise = (rows) => JSON.stringify({ version: 1, banners: rows }, null, 2)
const csvCell = (v) => {
  const raw = String(v)
  return '"' + (/^[\s]*[=+@-]/.test(raw) ? "'" : '') + raw.replaceAll('"', '""') + '"'
}
export function csv(rows) {
  const labels = [
    'ID',
    'Event',
    'Stage',
    'Created',
    'Updated',
    'Handover',
    'Input m2',
    'Input kg',
    'Planned products',
    'Made',
    'Folders',
    'Totes',
    'Pencil cases',
    'Wallets',
    'Product m2',
    'Poster kept m2',
    'Unaccounted m2',
    'Estimated reused kg',
  ]
  const date = (t) => (t ? new Date(t).toISOString() : '')
  return (
    '\ufeff' +
    [
      labels,
      ...rows.map((r) => {
        const a = recordStats(r)
        return [
          r.id,
          r.title,
          a.stage,
          date(r.created),
          date(r.updated),
          date(r.handed),
          (r.total / 10000).toFixed(4),
          r.kg ?? '',
          a.planned,
          a.made,
          ...r.made,
          (a.area / 10000).toFixed(4),
          (a.kept / 10000).toFixed(4),
          ((r.total - a.used) / 10000).toFixed(4),
          a.mass?.toFixed(4) ?? '',
        ]
      }),
    ]
      .map((row) => row.map(csvCell).join(','))
      .join('\r\n')
  )
}
export function passport(r) {
  const a = recordStats(r)
  const text = [
    'Refold ' + r.id,
    r.title.replace(/[\r\n]/g, ' '),
    a.stage + ' | ' + new Date(r.updated).toISOString().slice(0, 10),
    'Made ' + a.made + ' of ' + a.planned + ' pieces',
    'Products ' + percent(a.area, r.total) + ' | Poster ' + percent(a.kept, r.total),
    a.mass != null ? 'Est. reuse ' + a.mass.toFixed(3) + ' kg' : '',
  ]
    .filter(Boolean)
    .join('\n')
  const qr = new QRCode(0, 0)
  qr.addData(Array.from(new TextEncoder().encode(text), (b) => String.fromCharCode(b)).join(''))
  qr.make()
  const w = qr.getModuleCount()
  let path = ''
  for (let y = 0; y < w; y++)
    for (let x = 0; x < w; x++) if (qr.isDark(y, x)) path += 'M' + (x + 4) + ' ' + (y + 4) + 'h1v1h-1Z'
  return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="720" viewBox="0 0 ${w + 8} ${w + 8}" shape-rendering="crispEdges" role="img" aria-label="Batch receipt ${r.id}"><rect width="100%" height="100%" fill="white"/><path fill="#07382f" d="${path}"/></svg>`
}
