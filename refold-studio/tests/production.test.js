import { test } from 'node:test'
import assert from 'node:assert/strict'
import { example, projectHistory } from '../src/core/history.js'
import { P, stats } from '../src/core/patterns.js'
import { batch, impact, calibrated, tested, materials, percent } from '../src/production/batch.js'
import { patternPDF, tilePlan } from '../src/production/tiles.js'
import { reportPDF } from '../src/production/report.js'
import { state, parseProject } from '../src/recover/project.js'
import { place } from '../src/recover/planner.js'
const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-6, x + ' expected ' + y)
test('Greenovate keeps product area, souvenir and unallocated material disjoint', () => {
  const s = example(),
    job = batch(s),
    a = impact(job)
  assert.ok(job.preflight.clear)
  assert.deepEqual(a.qty, [1, 1, 2, 2])
  assert.equal(percent(a.product, a.total), '36.9%')
  assert.equal(percent(a.signage, a.total), '28.9%')
  assert.equal(percent(a.other, a.total), '34.2%')
  close(a.used, stats(s).area)
  close(a.other + a.signage + a.product, 190 * 98)
  close(a.sheets * 21 * 29.7, a.product)
  assert.equal(a.webbing, 1.1)
  assert.equal(a.handles, 2)
  assert.equal(impact(job, true).used, 0)
})
test('Recorded output, prices and costs survive reopening a design, but made counts track a specific layout', () => {
  const s = example(),
    job = batch(s)
  const d = (s.production = job.data)
  d.made = [0, 1, 0, 2]
  d.kept = true
  assert.equal(impact(job, true).net, null)
  d.prices = ['', 150, '', 40]
  d.supplies = 25
  d.labour = 100
  const a = impact(batch(s), true)
  assert.equal(a.gross, 230)
  assert.equal(a.net, 105)
  close(a.product, P[1].area + P[3].area * 2)
  close(a.signage, impact(job).signage)
  assert.equal(impact(job).net, null)
  d.prices[0] = d.prices[2] = 0
  d.labour = 300
  assert.equal(impact(job).net, -95)
  s.pieces.pop()
  const changed = batch(s)
  assert.equal(impact(changed, true).used, 0)
  assert.equal(changed.data.labour, 300)
  assert.equal(changed.preflight.missing, 1)
})
test('Preflight rejects out-of-bounds, overlapping and protected placements and an empty batch', () => {
  for (const [x, y, error] of [
    [0, 0, /edge margin/],
    [2, 2, /protected area/],
  ]) {
    const s = example()
    s.pieces.push({ x, y, k: 3 })
    assert.match(batch(s).preflight.violations.join(' '), error)
  }
  const s = example()
  s.pieces.push(s.pieces[0])
  assert.match(batch(s).preflight.violations.join(' '), /too close/)
  s.pieces = []
  assert.ok(!batch(s).preflight.clear)
})
test('User proof needs the measured scale, chosen material and all three checks', () => {
  const t = { length: 50, stock: materials[0], checks: [true, true, true] }
  assert.equal(tested(t), false)
  t.stock = materials[1]
  for (const v of [49.5, 50, 50.5]) {
    t.length = v
    assert.ok(tested(t))
  }
  for (const v of [49.49, 50.51, '', NaN]) {
    t.length = v
    assert.ok(!calibrated(t))
  }
  t.length = 50
  t.checks[2] = false
  assert.equal(tested(t), false)
})
test('Imported values cannot create phantom quantities, markup, invalid stock or an estimate', () => {
  const s = example()
  s.production = {
    ...batch(s).data,
    prices: [null, '<p>', true, NaN],
    currency: 'XYZ',
    made: [-1, 1000, 1.9, '2'],
    trials: [{ stock: 'fabric<>', length: '50', checks: [1, 1, 1] }],
  }
  const job = batch(s)
  assert.deepEqual(job.data.made, [0, 0, 1, 0])
  assert.deepEqual(job.data.prices, ['', '', '', ''])
  assert.equal(job.data.currency, 'INR')
  assert.ok(!tested(job.data.trials[0]))
})
test('V5 and V6 recovery files share rotated coordinates and keep the souvenir out of recovered photos', () => {
  for (const version of [5, 6]) {
    const src = { ...state(), version, mode: 1, items: [{ k: 3, x: 10, y: 10, rot: true }] }
    const { draft } = parseProject(JSON.stringify(src))
    const job = batch(draft, true)
    assert.equal(job.poster, null)
    assert.ok(job.preflight.clear)
    assert.deepEqual(job.pieces[0].point([0, 0]), place(3, 10, 10, true).point([0, 0]))
    draft.zones = [{ type: 'avoid', x: 0.05, y: 0.1, w: 0.3, h: 0.4 }]
    assert.equal(batch(draft, true).preflight.clear, false)
  }
})
test('V5.1 design imports into a new storage key without rewriting the original', () => {
  const old = { ...example(), name: 'An older design' }
  const data = new Map([['refold.studio.5.1', JSON.stringify(old)]])
  const history = projectHistory({ getItem: (k) => data.get(k), setItem: (k, v) => data.set(k, v) })
  assert.equal(history.copy().name, old.name)
  history.save({ ...history.copy(), name: 'New' })
  assert.equal(JSON.parse(data.get('refold.studio.5.1')).name, old.name)
  assert.equal(JSON.parse(data.get('refold.studio.7')).name, 'New')
})
function validatePDF(bytes, pages) {
  const pdf = Buffer.from(bytes).toString('latin1')
  assert.equal((pdf.match(/\/Type \/Page /g) || []).length, pages)
  const pos = Number(pdf.split('startxref\n')[1].split('\n')[0])
  assert.equal(pdf.slice(pos, pos + 4), 'xref')
  const rows = pdf.slice(pos).split('\n')
  for (let i = 1; i < Number(rows[1].split(' ')[1]); i++) {
    const offset = Number(rows[i + 2].slice(0, 10)),
      header = i + ' 0 obj'
    assert.equal(pdf.slice(offset, offset + header.length), header)
  }
  return pdf
}
test('A4 pages reconstruct every full-size piece with 8 mm overlap and 50 mm bars', () => {
  const job = batch(example())
  for (let k = 0; k < 4; k++) {
    const { w, h, cols, rows, pw, ph, count } = tilePlan(k)
    assert.equal(count, [9, 8, 3, 1][k])
    close(cols * w - (cols - 1) * 8, P[k].W * 10)
    close(rows * h - (rows - 1) * 8, P[k].H * 10)
    assert.ok(w <= pw - 26 + 1e-6 && h <= ph - 48 + 1e-6)
    const pdf = validatePDF(
      patternPDF(
        job,
        job.pieces.find((p) => p.k === k),
        false,
      ),
      count,
    )
    const bars = pdf.split(pw - 63 + ' 14 m ' + (pw - 13) + ' 14 l S').length - 1
    assert.equal(bars, count)
    assert.equal(pdf.split('2.83465 0 0 -2.83465').length - 1, count)
  }
})
test('Planning and recording produce distinct reports with an optional cost estimate', () => {
  const job = batch(example())
  const plan = validatePDF(reportPDF(job, false), 1)
  assert.match(plan, /PLANNED OUTPUT/)
  assert.match(plan, /36.9%/)
  assert.match(plan, /No estimate/)
  assert.match(plan, /11.0 A4 sheets/)
  Object.assign(job.data, { made: [0, 0, 0, 1], supplies: 1, labour: 0, prices: ['', '', '', 10] })
  const made = validatePDF(reportPDF(job, true), 1)
  assert.match(made, /RECORDED OUTPUT/)
  assert.match(made, /INR 9.00/)
  assert.match(made, /Unaccounted area/)
})
