import { test } from 'node:test'
import assert from 'node:assert/strict'
import { example, projectHistory } from '../src/core/history.js'
import { stats, P, fits, clearFor } from '../src/core/patterns.js'
import { solve, valid, optimise } from '../src/core/planner.js'
import { eventArt, datePanel } from '../src/core/art.js'
import { printFile, trialSvg } from '../src/core/print.js'
import { geometry } from '../src/fold/mesh.js'
import { frame, stride } from '../src/fold/frame.js'
import { projectModel } from '../src/fold/software.js'
import { orbit } from '../src/fold/camera.js'
import { activeIndex, rest, stages } from '../src/fold/sequence.js'
const S = example()
const piece = (k) => S.pieces.find((p) => p.k === k)
const texture = { W: S.W, H: S.H, w: 8, h: 8, data: new Uint8ClampedArray(8 * 8 * 4).fill(218) }
test('Sample and comparison strategies respect clearances and count cut areas once', async () => {
  assert.ok(valid(S))
  assert.equal(stats(S).percent, '65.8')
  const [art, compact, extra] = await solve(
    S,
    async () => {},
    async () => null,
  )
  for (const { d } of [art, compact, extra]) {
    assert.ok(valid(d))
    assert.ok(stats(d).area <= stats(d).total)
    assert.equal(d.pieces.length, stats(d).qty)
    for (const p of d.pieces) assert.ok(fits(d, p.k, p.x, p.y, clearFor(d, p)))
  }
  assert.equal(compact.d.W, 190)
  assert.equal(compact.d.H, 78)
  assert.equal(stats(compact.d).percent, '75.1')
  assert.ok(extra.d.q[3] > S.q[3])
  assert.equal(S.pieces.length, 6)
})
test('Resizing and deliberate collisions are handled with or without a poster', () => {
  const local = example()
  local.pieces[1].x = local.pieces[0].x
  assert.equal(valid(local), false)
  for (const [w, h, poster] of [
    [30, 25, false],
    [90, 82, true],
    [180, 98, false],
    [240, 110, true],
  ]) {
    Object.assign(local, { W: w, H: h, poster })
    optimise(local)
    assert.ok(valid(local))
    if (w === 30) assert.ok(stats(local).missing.some(Boolean))
  }
})
test('Undo, redo and reload preserve independent snapshots and support unavailable storage', () => {
  const store = new Map()
  const storage = { getItem: (k) => store.get(k), setItem: (k, v) => store.set(k, v) }
  const hist = projectHistory(storage)
  let draft = hist.copy()
  draft.name = 'New banner'
  draft.pieces[0].x += 0.2
  assert.ok(hist.save(draft))
  draft.name = 'Later'
  assert.equal(hist.undo().name, 'Greenovate')
  assert.equal(hist.redo().name, 'New banner')
  assert.equal(projectHistory(storage).copy().name, 'New banner')
  assert.equal(projectHistory(null).write(), false)
})
test('Artwork and export layers use centimetres, escape text and keep one date in the chosen tote hem', () => {
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ measureText: (s) => ({ width: s.length * 54 }) }) }),
  }
  const x = example()
  x.name = 'Fold <A> & B'
  x.hem = true
  const bag = datePanel(x)
  assert.equal(bag.k, 1)
  const art = eventArt(x)
  assert.equal(art.split(x.date).length, 2)
  assert.ok(art.includes('translate(' + (bag.x + 2) + ' ' + (bag.y + 0.17) + ')'))
  assert.ok(art.includes('Fold &lt;A&gt; &amp; B'))
  assert.match(printFile(x, 'both'), /width="190cm" height="98cm"/)
  assert.equal(printFile(x, 'patterns').includes(x.date), false)
  assert.match(printFile(x, 'both'), /stroke="#0067a8"/)
  for (let k = 0; k < 4; k++) {
    const trial = trialSvg(x, piece(k))
    assert.match(trial, /width="297mm" height="210mm"/)
    assert.match(trial, k === 3 ? /Full size/ : /Model at/)
    assert.doesNotMatch(trial, /NaN|undefined|Infinity/)
  }
  x.pieces = x.pieces.filter((p) => p.k !== 1)
  assert.equal(datePanel(x), undefined)
  assert.ok(eventArt(x).includes(x.date))
})
test('A flat mesh maps back to the same cut and the flap tip starts at the flap edge', () => {
  for (let k = 0; k < 4; k++) {
    const p = P[k],
      { vertices } = geometry(k, 0, 0.45)
    const sheet = vertices.filter((v) => v[7] === 0)
    const near = (a, b) => Math.abs(a - b) < 0.0001
    for (let [x, y, z, u, v] of sheet) {
      assert.ok(near(z, 0))
      assert.ok(near(u, x + (k === 1 ? 0 : p.a)))
      assert.ok(near(v, (k === 1 ? 74 : p.foot) - y))
      assert.ok(u >= -1e-4 && u <= p.W + 0.0001 && v >= -0.0001 && v <= p.H + 0.0001)
    }
    assert.ok(near(Math.max(...sheet.map((v) => v[4])), p.H))
    if (k !== 1) {
      let tip = sheet.filter((v) => v[4] > p.tip + 0.001)
      assert.ok(tip.length)
      assert.ok(tip.every((v) => Math.abs(v[3] - p.M) <= p.tab / 2 + 0.001))
    }
  }
})
test('Timeline stops stay inside their named chapters for all products', () => {
  for (let k = 0; k < 4; k++) {
    const steps = stages(k)
    assert.equal(steps[0][0], 0)
    assert.equal(steps.at(-1)[1], 1)
    for (let [i, step] of steps.entries()) {
      if (i) assert.equal(step[0], steps[i - 1][1])
      assert.equal(activeIndex(k, rest(k, i)), i)
      if (k !== 1 && i === 5) {
        const p = P[k],
          tip = geometry(k, 1, 0.45).vertices.filter((v) => v[4] > p.H - 0.01 && v[7] === 0)
        assert.ok(tip.length && tip.every((v) => v[1] > p.f))
      }
    }
  }
})
test('All four assemblies remain inside the camera with valid triangle buffers at 101 times', () => {
  for (let k = 0; k < 4; k++) {
    for (let i = 0; i <= 100; i++) {
      for (const ratio of [1, 1.65, 2.8]) {
        const { attrs, indices } = frame(piece(k), i / 100, texture, 600 * ratio, 600, orbit(), S)
        const n = attrs.length / stride
        assert.ok(n < 65536)
        assert.equal(indices.length % 3, 0)
        if (i % 10 === 0) {
          assert.ok(attrs.every(Number.isFinite))
          assert.ok(indices.every((j) => j < n))
        }
        // The last four vertices belong to the shadow plane outside the field of view.
        let max = 0
        for (let j = 0; j < attrs.length - 4 * stride; j += stride)
          max = Math.max(max, Math.abs(attrs[j]), Math.abs(attrs[j + 1]), Math.abs(attrs[j + 2]))
        assert.ok(max < 1, 'Product ' + k + ' clipped at ' + i + '%')
      }
    }
  }
})
test('Software fallback produces a visible product on a transparent background in both orientations', () => {
  for (let k = 0; k < 4; k++)
    for (const yaw of [0, Math.PI]) {
      const px = projectModel(
        piece(k),
        1,
        texture,
        160,
        140,
        { ...orbit(), auto: false, yaw, pitch: 0 },
        S,
      )
      const filled = px.filter((v, i) => i % 4 === 3 && v > 0).length
      assert.ok(filled > 1300 && filled < 160 * 140 * 0.92)
    }
})
