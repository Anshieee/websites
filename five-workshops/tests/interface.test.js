import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cameraBetween } from '../src/fold/transition.js'
import { camera, guidedOrbit } from '../src/fold/camera.js'
import { batch } from '../src/production/batch.js'
import { bench, productHead } from '../src/production/bench.js'
import { example } from '../src/core/history.js'
import { centerTile } from '../src/production/links.js'

test('Preset camera follows the shorter arc and arrives at the moving target', () => {
  const a = { yaw: 3.12, pitch: 0.42, auto: false, zoom: 0.9 }
  const b = { yaw: -3.12, pitch: 0, auto: false, zoom: 1.1 }
  assert.equal(cameraBetween(0, 0.1, a, b, 0), a)
  assert.equal(cameraBetween(0, 0.1, a, b, 1), b)
  const mid = cameraBetween(0, 0.1, a, b, 0.5)
  assert.ok(Math.abs(Math.PI - mid.yaw) < 1e-5)
  assert.equal(mid.zoom, 1)
  for (let k = 0; k < 4; k++) {
    for (let t of [0, 0.365, 0.53, 0.85, 1]) {
      const target = guidedOrbit()
      const end = cameraBetween(k, t, a, target, 0.99999)
      const expected = camera(k, t, target, 480, 270)
      const actual = camera(k, t, end, 480, 270)
      assert.ok(Math.abs(expected.scale - actual.scale) < 0.0001)
      assert.ok(Math.abs(Math.sin(expected.yaw) - Math.sin(actual.yaw)) < 0.0001)
      assert.ok(Math.abs(expected.pitch - actual.pitch) < 0.0001)
    }
  }
})

test('Workshop links every numbered piece and handles an empty order', () => {
  const design = example()
  const job = batch(design)
  const html = bench(job, null)
  assert.match(html, /Fit more products/)
  assert.match(html, /id="v-weight"[^>]+hidden/)
  assert.equal(html.match(/data-index=/g).length, job.pieces.length)
  job.pieces.forEach((p, i) =>
    assert.ok(
      productHead(p, i, job.pieces.length).includes('Piece ' + (i + 1) + ' of ' + job.pieces.length),
    ),
  )
  design.pieces = []
  const empty = bench(batch(design), null)
  assert.match(empty, /Add products/)
  assert.match(empty, /id="v-opt" disabled/)
})

test('A narrow product tray centres the chosen tile on a whole card boundary', () => {
  const tiles = Array.from({ length: 10 }, (_, i) => ({ offsetLeft: i * 120, offsetWidth: 110 }))
  const deck = { clientWidth: 350, scrollLeft: 0 }
  centerTile(tiles, deck, 4)
  assert.equal(deck.scrollLeft, 360)
  centerTile(tiles, deck, 0)
  assert.equal(deck.scrollLeft, 0)
})
