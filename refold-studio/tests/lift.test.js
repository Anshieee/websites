import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cutPose, flightPose } from '../src/production/lift.js'
import { patternScale } from '../src/production/cutPreview.js'
import { foldPose } from '../src/production/turntable.js'
import { P } from '../src/core/patterns.js'
import { place } from '../src/recover/planner.js'
import { camera } from '../src/fold/camera.js'
import { geometry } from '../src/fold/mesh.js'

const near = (a, b, epsilon = 1e-5) => assert.ok(Math.abs(a - b) < epsilon, `${a} does not match ${b}`)

test('Lift starts on every printed corner, including pieces placed sideways', () => {
  const box = { left: 80, top: 170, width: 570, height: 294 }
  const job = { W: 190, H: 98 }
  for (const rot of [true, false])
    for (const p of P) {
      const piece = place(p.k, 9, 10, rot)
      const from = cutPose(box, job, piece)
      const dest = { x: 830, y: 350, scale: 2.5 }
      const start = flightPose(from, dest, 0)
      const angle = (start.angle * Math.PI) / 180
      for (const [u, v] of p.vertices) {
        const [x, y] = piece.point([u, v])
        const dx = (u - p.W / 2) * start.scale,
          dy = (v - p.H / 2) * start.scale
        near(start.x + dx * Math.cos(angle) - dy * Math.sin(angle), box.left + x * 3)
        near(start.y + dx * Math.sin(angle) + dy * Math.cos(angle), box.top + y * 3)
      }
      const rising = flightPose(from, dest, 0.12)
      assert.ok(rising.y < from.y && rising.scale > from.scale)
      const end = flightPose(from, dest, 1)
      for (const key of ['x', 'y', 'scale']) near(end[key], dest[key])
      for (const key of ['pitch', 'yaw', 'angle']) near(end[key], 0)
    }
})

test('The flat preview and first 3D frame agree within a pixel, then the mesh stays in frame', () => {
  const canvas = { width: 210, height: 200 }
  for (const p of P) {
    const view = {
      yaw: -0.46,
      pitch: 0.34,
      zoom: p.k === 1 ? 1.14 : 1.08,
      relief: p.k === 1 ? 1.42 : 1.65,
      auto: false,
    }
    const scale = patternScale(canvas, p)
    for (let step = 0; step <= 24; step++) {
      const { pose, t } = foldPose(view, step / 24)
      const cam = camera(p.k, t, pose, canvas.width, canvas.height)
      const mesh = geometry(p.k, t, 0.4)
      for (const [x, y, z, u, v, , , mat] of mesh.vertices) {
        const [a, b] = cam.project(x, y, z * pose.relief)
        if (!step && mat === 0) {
          near(a, canvas.width / 2 + (u - p.W / 2) * scale, 1)
          near(b, canvas.height / 2 + (v - p.H / 2) * scale, 1)
        }
        if (a < 0 || b < 0 || a > canvas.width || b > canvas.height)
          assert.fail('Clipped product ' + p.k + ' at step ' + step)
      }
    }
    assert.equal(foldPose(view, 1).pose, view)
  }
})
