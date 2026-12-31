import { kg, massSource } from './material.js'
import { documentPDF } from './pdf.js'
import { impact, money, percent, tested, typeList, calibrated, materials } from './batch.js'
import { kinds } from '../core/patterns.js'
const green = '#066c54',
  ink = '#123d36',
  blue = '#336699',
  muted = '#526962',
  pale = '#ffe4d0',
  orange = '#a85520'
const area = (x) => (x / 10000).toFixed(3) + ' m2'
function title(g, doc, s, x, y, w) {
  if (/^[\x20-\x7e]+$/.test(s) && s.length <= 38) {
    g.text(s, x, y, 8, true, ink, w)
    return
  }
  const c = document.createElement('canvas')
  c.width = 1700
  c.height = 128
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.fillStyle = ink
  ctx.font = 'bold 86px Arial, sans-serif'
  ctx.fillText(s, 0, 94, c.width)
  g.image(doc.jpeg(c), x, y - 9.4, w, (w * c.height) / c.width)
}
export function reportPDF(job, recorded) {
  const doc = documentPDF(),
    g = doc.page(210, 297),
    a = impact(job, recorded),
    d = job.data
  const checks = typeList(job)
  const label = recorded ? 'RECORDED OUTPUT' : 'PLANNED OUTPUT'
  g.box(0, 0, 210, 4, green)
  g.text('Refold   /   Material report', 15, 17, 4, true, green)
  g.text(label, 150, 17, 3.3, true, green)
  title(g, doc, job.title, 15, 32, 177)
  g.text(
    job.W +
      ' x ' +
      job.H +
      ' cm banner     /     ' +
      area(a.total) +
      '     /     ' +
      a.count +
      (a.count === 1 ? ' functional product' : ' functional products'),
    15,
    41,
    3.6,
    false,
    muted,
  )
  let x = 15
  for (const [v, c] of [
    [a.product, green],
    [a.signage, blue],
    [a.other, pale],
  ]) {
    const w = (v / a.total) * 180
    g.box(x, 49, w, 6, c)
    x += w
  }
  ;[
    ['Functional products', a.product, green],
    ['Souvenir poster', a.signage, blue],
    [recorded ? 'Unaccounted area' : 'Offcuts and allowance', a.other, muted],
  ].forEach(([s, v, c], i) => {
    const x = 15 + i * 62
    g.text(s, x, 64, 3.3, true, c)
    g.text(percent(v, a.total), x, 73, 6.4, true, ink)
    g.text(area(v) + (a.mass ? '  /  ~' + kg((v / a.total) * a.mass) : ''), x, 79, 3.4, false, muted)
  })
  g.box(15, 85, 180, 13, '#edf6ee')
  g.text(
    'Product area equals ' +
      a.sheets.toFixed(1) +
      ' A4 sheets. ' +
      (d.prior && !recorded
        ? 'Previous product share ' + percent(d.prior[0], a.total) + '.'
        : 'The poster is counted separately.'),
    19,
    93,
    3.65,
    true,
  )
  const cols = [15, 72, 96, 120, 157]
  ;['Product', 'Planned', 'Made', 'Area (m2)', 'Material trial'].forEach((x, i) =>
    g.text(x, cols[i], 109, 3.25, true, muted),
  )
  for (let k = 0; k < 4; k++) {
    const y = 119 + k * 10
    g.line(
      [
        [15, y - 6],
        [195, y - 6],
      ],
      pale,
      0.25,
    )
    const t = d.trials[k]
    const status = !job.count[k]
      ? '-'
      : tested(t)
        ? 'Passed by user'
        : t.length !== '' && !calibrated(t)
          ? 'Check scale'
          : 'Pending'
    ;[kinds[k], job.count[k], d.made[k], (a.areas[k] / 10000).toFixed(3), status].forEach((s, i) =>
      g.text(s, cols[i], y, 3.5, i === 0, i === 4 && status !== '-' && !tested(t) ? orange : ink),
    )
  }
  g.text('Layout and materials', 15, 163, 4.6, true)
  const status = job.preflight.clear
    ? 'Placed patterns pass the layout checks.'
    : 'Layout needs review.'
  g.text(
    status +
      '   ' +
      job.preflight.missing +
      (job.preflight.missing === 1 ? ' requested piece unplaced.' : ' requested pieces unplaced.'),
    15,
    171,
    3.5,
  )
  g.text(
    a.handles
      ? a.handles +
          ' webbing handles, 55 x 2.5 cm each (' +
          a.webbing.toFixed(1) +
          ' m total). Thread and binding are extra.'
      : 'No handle webbing required for this output.',
    15,
    178,
    3.45,
  )
  const types = [...new Set(checks.map((k) => d.trials[k].stock).filter((s) => s !== materials[0]))]
  g.text(
    'Test stock  /  ' +
      (types.join(', ') || 'Unspecified') +
      '     /     ' +
      checks.filter((k) => tested(d.trials[k])).length +
      ' of ' +
      checks.length +
      ' product types tested successfully.',
    15,
    185,
    3.35,
    false,
    muted,
    178,
  )
  g.text(
    a.mass
      ? massSource(d) +
          '   /   ' +
          kg(a.mass) +
          ' input   /   ' +
          kg(a.usedKg) +
          ' estimated reuse, assuming uniform weight.'
      : 'No weight entered. Recovery is reported by area.',
    15,
    191,
    3.35,
    false,
    muted,
    178,
  )
  g.text(a.selling ? 'Resale scenario' : 'Replacement costs', 15, 201, 4.6, true)
  if (a.complete) {
    const fmt = (v) => money(d.currency, v)
    g.text(a.selling ? 'Potential sales' : 'Purchases replaced', 15, 209, 3.35, false, muted)
    g.text('Recovery costs', 78, 209, 3.35, false, muted)
    g.text(
      a.selling
        ? a.net < 0
          ? 'Estimated loss'
          : 'Estimated margin'
        : a.net < 0
          ? 'Additional cost'
          : 'Estimated saving',
      141,
      209,
      3.35,
      true,
    )
    ;[a.gross, a.costs, Math.abs(a.net)].forEach((v, i) =>
      g.text(fmt(v), 15 + 63 * i, 217, 4, true, ink, 54),
    )
    g.text(
      'Supplies ' +
        fmt(+d.supplies) +
        '   /   Labour ' +
        fmt(+d.labour) +
        '   /   Collection ' +
        fmt(+d.transport),
      15,
      231,
      3,
      false,
      muted,
      180,
    )
    g.text(
      'Unit prices  /  ' +
        a.qty
          .map((n, k) => (n ? kinds[k] + ' ' + fmt(a.prices[k]) : ''))
          .filter(Boolean)
          .join('    '),
      15,
      225,
      3,
      false,
      muted,
      180,
    )
  } else {
    g.text(
      'No estimate. Enter the unit price of each replacement, plus supplies and labour.',
      15,
      210,
      3.6,
    )
    g.text('Costs are optional. No default prices are assumed.', 15, 218, 3.4, false, muted)
  }
  g.line(
    [
      [15, 236],
      [195, 236],
    ],
    pale,
    0.35,
  )
  g.text('How to read this report', 15, 246, 3.8, true)
  const notes = [
    recorded
      ? 'Counts and poster retention are user entries. Unaccounted material may still be reusable.'
      : 'Figures describe the current cut plan. A cut plan alone does not establish physical reuse.',
    'Area uses the flat patterns including flaps, folds and seams. A4 area is 623.7 square centimetres.',
    'Paper savings depend on purchases actually replaced. No carbon or landfill credit is assumed.',
    'Trial status is self-reported. Check the scale and test the material before cutting the banner.',
    a.selling
      ? 'Sales assume all included products sell. Original print, overhead, taxes and poster are excluded.'
      : 'Prices refer to functional items only. The estimate excludes the original banner purchase.',
  ]
  notes.forEach((s, i) => g.text(s, 15, 254 + i * 5.8, 3.05, false, muted, 180))
  g.text('Refold Studio 7.1' + (d.batchId ? '  /  ' + d.batchId : ''), 15, 289, 3, true, green)
  g.text('1 / 1', 186, 289, 3, true, green)
  g.done()
  return doc.bytes()
}
