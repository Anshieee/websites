import { test } from 'node:test'
import assert from 'node:assert/strict'
import { P } from '../src/core/patterns.js'
import { example } from '../src/core/history.js'
import { savings, A4 } from '../src/core/savings.js'
import { motion, stock } from '../src/fold/motion.js'
import { fastener } from '../src/fold/fastener.js'
import { wingSurface } from '../src/fold/wings.js'
import { geometry } from '../src/fold/mesh.js'
import { detail } from '../src/fold/details.js'
import { collision } from './intersections.js'

const models = [P[0], P[2], P[3]]
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' ≠ ' + b)
test('Printed slit endpoints coincide with independent mesh edges', () => {
  for (const p of models) {
    const m = motion(0),
      paper = stock(p, 0.45)
    for (const right of [false, true]) {
      const wing = wingSurface(p, m, paper, right),
        cut = p.cuts.wings[+right]
      for (const lip of [-1, 1]) {
        const first = wing.sample(wing.spine, wing.mouth, lip)
        const last = wing.sample(wing.spine, wing.end, lip)
        close(first[3], cut.x)
        close(first[4], cut.start)
        close(last[4], cut.end)
      }
    }
    const clasp = fastener(p, m, paper)
    close(clasp.slotLeft + p.a, p.cuts.slot.x1)
    close(clasp.slotRight + p.a, p.cuts.slot.x2)
    close(clasp.face(p.w / 2, p.h - p.f, 1)[4], p.cuts.slot.y)
  }
})
test('Opposed mouths pass from separated to fully engaged in one direction', () => {
  for (const p of models) {
    let previous = -Infinity
    for (let i = 322; i <= 438; i++) {
      const m = motion(i / 1000),
        paper = stock(p, 0.45)
      const mouth = (right) => {
        const wing = wingSurface(p, m, paper, right)
        const main = wing.sample(wing.spine, wing.mouth, -1)
        const finger = wing.sample(wing.spine, wing.mouth, 1)
        assert.ok(main[2] > finger[2])
        return main[1]
      }
      const travelled = mouth(false) - mouth(true)
      if (i === 322) assert.ok(travelled < 0)
      assert.ok(travelled >= previous)
      previous = travelled
    }
    close(previous, p.V - p.U)
  }
})
test('The advancing tongue stays within both ends of the actual slot and beneath the lower lip', () => {
  for (const p of models)
    for (const mm of [0.1, 0.45, 1.5]) {
      let last = 0
      for (let i = 790; i <= 1000; i += 2) {
        const m = motion(i / 1000),
          f = fastener(p, m, stock(p, mm))
        assert.ok(f.through >= last)
        last = f.through
        for (const u of [0, 0.5, 1]) {
          const [x, y, z] = f.tongue(u, 1 - m.feed)
          close(y, p.f)
          assert.ok(x > f.slotLeft && x < f.slotRight)
          const upper = f.face(x, p.h - p.f, -1),
            lower = f.face(x, p.h - p.f, 1)
          assert.ok(upper[1] < y && y < lower[1])
          assert.ok(upper[2] < z && lower[2] > z)
          if (m.feed > 0.1) {
            const tip = f.tongue(u, 1)
            assert.ok(tip[1] > p.f && tip[2] < f.dome(tip[0], tip[1]))
          }
        }
      }
      close(last, p.t)
    }
})
test('No sampled triangle penetrates the other mating surface at the two fasteners', () => {
  for (const p of models)
    for (const mm of [0.1, 0.45, 1.5]) {
      for (const ms of [270, 283, 297, 307, 322, 338, 350, 369, 377, 392, 410, 425, 438, 455]) {
        const mesh = geometry(p.k, ms / 1000, mm)
        assert.equal(collision(mesh, 'left', 'right'), null, 'wing intersection at ' + [p.k, ms, mm])
      }
      for (const ms of [
        700, 738, 773, 787, 790, 798, 820, 850, 866, 880, 897, 918, 925, 932, 944, 958, 980, 1000,
      ]) {
        const mesh = geometry(p.k, ms / 1000, mm)
        for (const part of ['tongue', 'lid'])
          assert.equal(
            collision(mesh, 'front', part),
            null,
            part + ' intersection at ' + [p.k, ms, mm],
          )
        if (ms === 1000)
          for (const wing of ['left', 'right']) {
            assert.equal(collision(mesh, wing, 'tongue'), null)
            assert.equal(collision(mesh, wing, 'front'), null)
          }
      }
    }
})
test('Detail diagrams use real insertion depth and switch off for the tote', () => {
  for (const p of models) {
    assert.equal(detail(p, 0.353, 0.45).title, 'Slit detail')
    assert.equal(detail(p, 0.79, 0.45).value, '0.0 mm in')
    assert.equal(detail(p, 0.949, 0.45).value, (p.t * 10).toFixed(1) + ' mm in')
    assert.equal(detail(p, 1, 0.45), null)
  }
  assert.equal(detail(P[1], 0.836, 0.45), null)
})
test('Area saved counts the optional poster once, and unplaced patterns never count', () => {
  const project = example(),
    all = savings(project)
  assert.equal(all.headline, '1.22 m² planned for reuse')
  close(all.products, all.sheets * A4)
  project.poster = false
  project.q[0] = 12
  close(savings(project).area, all.products)
  project.pieces = []
  assert.equal(savings(project).sheets, 0)
})
