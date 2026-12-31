import test from 'node:test'
import assert from 'node:assert/strict'
import { example } from '../src/core/history.js'
import { batch, impact, percent } from '../src/production/batch.js'
import { alternatives, bestChoice, installPlan } from '../src/production/nest.js'
import { state, parseProject } from '../src/recover/project.js'
import { place } from '../src/recover/planner.js'
import {
  newId,
  recordStats,
  snapshot,
  serialise,
  validateRows,
  totalStats,
  csv,
  passport,
} from '../src/production/records.js'
import { printFile } from '../src/core/print.js'
import { cutLayer } from '../src/production/downloads.js'
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, a + ' vs ' + b)
const improve = (j, settings) => bestChoice(alternatives(j, settings), j)
test('Optimisation preserves every order, keeps the poster, and reopens the checked layout', () => {
  const s = example(),
    j = batch(s),
    before = impact(j),
    next = improve(j)
  assert.deepEqual(next.count, [1, 1, 5, 3])
  assert.equal(next.preflight.clear, true)
  assert.deepEqual(next.poster, j.poster)
  assert.equal(percent(impact(next).product, before.total), '48.6%')
  assert.equal(percent(impact(next).used, before.total), '77.5%')
  const old = (s.production = j.data)
  old.made[3] = 1
  old.batchId = 'RF-ABC12345'
  installPlan(s, next)
  const reopened = batch(s)
  assert.equal(reopened.preflight.clear, true)
  assert.equal(reopened.data.batchId, '')
  assert.equal(impact(reopened, true).count, 0)
  assert.deepEqual(
    reopened.pieces.map((p) => [p.k, p.x, p.y]),
    next.pieces.map((p) => [p.k, p.x, p.y]),
  )
  const svg = printFile(s, 'patterns')
  assert.match(svg, /width="190cm" height="98cm"/)
  assert.ok(svg.includes('translate('))
  assert.match(cutLayer(reopened), /id="poster"/)
  installPlan(s, j)
  assert.equal(batch(s).data.key, j.data.key)
})
test('Fixed cuts keep their coordinates. Restricting extras or releasing the poster changes the plan', () => {
  const job = batch(example()),
    x = improve(job, { locked: true })
  assert.deepEqual(x.pieces.slice(0, job.pieces.length), job.pieces)
  const y = improve(job, { extras: [false, false, false, true] })
  assert.deepEqual(y.count.slice(0, 3), job.count.slice(0, 3))
  assert.ok(y.count[3] > job.count[3])
  const z = improve(job, { release: true })
  assert.equal(z.poster, null)
  assert.equal(z.preflight.clear, true)
  assert.ok(impact(z).product > impact(x).product)
  assert.equal(improve(job, { extras: Array(4).fill(false) }), null)
})
test('Recovery honours protected regions, rotates when allowed and reimports all cut coordinates', () => {
  const s = state()
  s.zones = [
    { type: 'avoid', x: 0.38, y: 0.1, w: 0.18, h: 0.7 },
    { type: 'text', x: 0.05, y: 0.75, w: 0.2, h: 0.2 },
  ]
  s.qty = [0, 0, 0, 1]
  s.plan = { pieces: [place(3, 2, 2, true)] }
  const job = batch(s, true)
  assert.ok(job.preflight.clear)
  const improved = improve(job, { locked: true })
  assert.ok(improved.preflight.clear)
  assert.ok(improved.pieces[0].rot)
  assert.equal(improved.obstacles.length, 2)
  installPlan(s, improved)
  for (const version of [5, 6, 7]) {
    const { draft } = parseProject(
      JSON.stringify({
        ...s,
        mode: 1,
        version,
        items: s.plan.pieces.map(({ k, x, y, rot }) => ({ k, x, y, rot })),
      }),
    )
    assert.equal(batch(draft, true).data.key, batch(s, true).data.key)
  }
})
test('GSM and measured weight produce a balanced material ledger, including the recorded subset', () => {
  const j = batch(example())
  assert.equal(impact(j).mass, null)
  j.data.gsm = 440
  near(impact(j).mass, 0.81928)
  j.data.massMode = 'weight'
  j.data.weight = 1.23
  j.data.made = [1, 0, 0, 1]
  for (const recorded of [true, false]) {
    const a = impact(j, recorded)
    near(a.mass, 1.23)
    near(a.mass, a.productKg + a.signKg + a.otherKg)
    near(a.usedKg, a.productKg + a.signKg)
    near(a.product, a.sheets * 21 * 29.7)
  }
  assert.equal(impact(j, true).signKg, 0)
  const s = example()
  s.production = { ...j.data, weight: Infinity, gsm: -1 }
  assert.equal(impact(batch(s)).mass, null)
})
test('Replacement and resale are separate and costs are subtracted once', () => {
  const j = batch(example()),
    d = j.data
  d.labour = 50
  d.supplies = 22
  d.transport = 8
  d.prices = [50, 100, 10, 10]
  d.sale = [40, 120, 15, '']
  assert.equal(impact(j).net, 110)
  d.model = 'resale'
  assert.equal(impact(j).net, null)
  d.sale[3] = 5
  assert.equal(impact(j).net, 120)
  d.made = [0, 0, 0, 1]
  assert.equal(impact(j, true).net, -75)
})
test('QR snapshots keep unique material balances, exclude sample weights and require renewed handover', () => {
  const j = batch(example())
  j.data.gsm = 440
  j.data.example = true
  const r = snapshot(j, newId(), 'Greenovate', null, 1000)
  assert.equal(r.kg, null)
  assert.equal(recordStats(r).stage, 'Planned')
  j.data.made[3] = 1
  j.data.example = false
  const made = snapshot(j, newId(), 'Śānti हिन्दी', null, 1100)
  assert.equal(recordStats(made).stage, 'Produced')
  made.handed = 1200
  made.updated = 1200
  assert.equal(recordStats(made).stage, 'Handed over')
  assert.match(passport(made), /shape-rendering="crispEdges"/)
  const rows = validateRows(serialise([made, r]))
  assert.deepEqual(rows, [made, r])
  const t = totalStats(rows)
  assert.equal(t.weighed, 1)
  assert.equal(t.closed, 1)
  assert.equal(t.made, 1)
  near(t.mass, impact(j, true).usedKg)
  j.data.kept = true
  const changed = snapshot(j, made.id, 'Updated', made, 1400)
  assert.equal(changed.handed, 0)
  assert.equal(changed.created, 1100)
})
test('Batch imports reject duplicate IDs and impossible balances, with safe spreadsheet exports', () => {
  const r = snapshot(batch(example()), newId(), '=2+3', null, 1000)
  assert.match(csv([r]), /"'=2\+3"/)
  assert.throws(() => validateRows(serialise([r, r])))
  for (const f of [
    { id: '?bad' },
    { made: [2, 1, 2, 2] },
    { kg: -1 },
    { total: 10 },
    { poster: 999999 },
    { handed: 1200 },
    { updated: 'date' },
  ]) {
    assert.throws(() => validateRows(serialise([{ ...r, ...f }])))
  }
})
