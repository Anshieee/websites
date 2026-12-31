import test from 'node:test'
import assert from 'node:assert/strict'
import { detectBanner } from '../src/recover/edges.js'
import { recognize } from '../src/recover/recognize.js'
import {
  fullFrame,
  inverse,
  project,
  homography,
  rectify,
  warp,
  remapKeepouts,
} from '../src/recover/geometry.js'
import { pack, place, allowed, cmZones, templates } from '../src/recover/planner.js'
import { parseProject, state } from '../src/recover/project.js'
import { guides } from '../src/recover/print.js'
import { frame, stride } from '../src/fold/frame.js'
import { geometry } from '../src/fold/mesh.js'
import { guidedOrbit } from '../src/fold/camera.js'
function raster(w, h, c) {
  const data = new Uint8ClampedArray(w * h * 4)
  for (let i = 0; i < w * h; i++) data.set(c, 4 * i)
  return { w, h, data }
}
function sample() {
  const r = raster(600, 320, [10, 58, 48, 255])
  const block = (x, y, w, h, c) => {
    for (let i = y; i < y + h; i++) for (let j = x; j < x + w; j++) r.data.set(c, 4 * (i * r.w + j))
  }
  block(36, 21, 26, 26, [213, 238, 108, 255])
  for (let j = 0; j < 9; j++) {
    block(32 + j * 29, 84, 20, 44, [249, 250, 207, 255])
    block(37 + j * 29, 95, 6, 20, [25, 78, 50, 255])
  }
  for (let j = 0; j < 22; j++) block(34 + j * 11, 155, 7, 11, [223, 242, 99, 255])
  for (let y = 32; y < 256; y++)
    for (let x = 324; x < 581; x++)
      if ((x - 449) ** 2 + (y - 150) ** 2 < 95 ** 2) block(x, y, 1, 1, [255, 121, 55, 255])
  return r
}
const quads = [
  [
    [0.12, 0.2],
    [0.91, 0.12],
    [0.84, 0.8],
    [0.09, 0.88],
  ],
  [
    [0.11, 0.08],
    [0.87, 0.22],
    [0.97, 0.82],
    [0.05, 0.95],
  ],
  [
    [0.25, 0.05],
    [0.95, 0.27],
    [0.76, 0.95],
    [0.04, 0.62],
  ],
  [
    [0.1, 0.1],
    [0.9, 0.1],
    [0.9, 0.9],
    [0.1, 0.9],
  ],
]
test('Four angled banners rectify with the expected artwork and sub-percent corner error', () => {
  const src = sample()
  for (const q of quads) {
    const shot = warp(src, inverse(homography(q)), 700, 510, raster(700, 510, [230, 225, 220, 255]))
    const guess = detectBanner(shot)
    assert.ok(guess.auto)
    for (const [i, [x, y]] of q.entries())
      assert.ok(Math.hypot(guess.corners[i][0] - x, guess.corners[i][1] - y) < 0.005)
    const tags = recognize(rectify(shot, guess.corners, 600, 320))
    for (const k of ['text', 'logo', 'art']) assert.ok(tags.some((t) => t.type === k))
  }
})
test('A blank photo requests manual corners and a crossed quadrilateral is rejected', () => {
  const blank = raster(460, 220, [221, 221, 221, 255])
  assert.equal(detectBanner(blank).auto, false)
  assert.deepEqual(recognize(blank), [])
  assert.throws(() =>
    rectify(
      blank,
      [
        [0, 0],
        [1, 1],
        [1, 0],
        [0, 1],
      ],
      100,
      100,
    ),
  )
})
test('Perspective changes preserve keep-outs in original photo coordinates', () => {
  const original = { x: 0.32, y: 0.22, w: 0.24, h: 0.28, type: 'avoid' }
  const [r] = remapKeepouts([original], quads[0], quads[1])
  for (const [x, y] of fullFrame()) {
    const [a, b] = project(
      inverse(homography(quads[1])),
      ...project(homography(quads[0]), original.x + original.w * x, original.y + original.h * y),
    )
    assert.ok(a >= r.x - 1e-8 && a <= r.x + r.w + 1e-8 && b >= r.y - 1e-8 && b <= r.y + r.h + 1e-8)
  }
})
test('Alternative layouts and optional additions respect damage, lettering, margins and previous placements', () => {
  const zones = [
    { x: 0.04, y: 0.35, w: 0.48, h: 0.16, type: 'text' },
    { x: 0.6, y: 0.45, w: 0.14, h: 0.18, type: 'avoid' },
  ]
  const obstacles = cmZones(zones, 190, 98)
  for (let n = 0; n < 4; n++) {
    const { pieces } = pack(190, 98, [1, 1, 2, 4], zones, 1, true, true, n)
    assert.ok(pieces.length >= 6)
    const extras = pack(190, 98, [0, 0, 0, 4], zones, 1, true, true, 0, null, pieces)
    const taken = []
    for (const p of [...pieces, ...extras.pieces]) {
      assert.ok(allowed(p, 190, 98, 1, taken, obstacles))
      taken.push(...p.blocks)
    }
  }
  assert.equal(pack(12, 12, [1, 1, 2, 4], zones).pieces.length, 0)
})
test('A rotated cut uses the same artwork coordinates on the mesh and the projected pattern', () => {
  const p = place(0, 17, 6, true),
    t = 0.35
  const { attrs } = frame(p, t, { W: 190, H: 98 }, 620, 415, guidedOrbit(), { mm: 0.45 })
  const mesh = geometry(p.k, t, 0.45)
  for (let i = 0; i < mesh.vertices.length; i += 41) {
    const [x, y] = p.point(mesh.vertices[i].slice(3, 5))
    assert.ok(Math.abs(attrs[i * stride + 3] * 190 - x) < 0.0001)
    assert.ok(Math.abs(attrs[i * stride + 4] * 98 - y) < 0.0001)
  }
})
test('Saved projects validate rotated cuts, disallow duplicates and reject keep-out intrusions', () => {
  const base = {
    ...state(),
    version: 5,
    mode: 0,
    qty: [0, 0, 0, 2],
    items: [{ k: 3, x: 2, y: 2, rot: true }],
  }
  const { draft } = parseProject(JSON.stringify(base))
  assert.equal(draft.plan.pieces[0].w, templates[3].H)
  assert.throws(() => parseProject(JSON.stringify({ ...base, items: base.items.concat(base.items) })))
  assert.throws(() =>
    parseProject(JSON.stringify({ ...base, zones: [{ type: 'avoid', x: 0, y: 0, w: 0.38, h: 0.4 }] })),
  )
  assert.throws(() => parseProject(JSON.stringify({ ...base, qty: [0, 0, 0, 9999] })))
})
test('Output uses real millimetres and includes strap stitches and separate slots on single patterns', () => {
  const total = guides([place(1, 0, 0)], 190, 98)
  assert.match(total, /width="1900mm" height="980mm"/)
  assert.match(total, /id="straps".+M7 2 L9.5 2/)
  const wallet = guides([place(3, 50, 50, true)], 190, 98, true)
  assert.match(wallet, /width="222mm" height="159.2mm"/)
  assert.equal(wallet.split('id="slots"')[1].split('</g>')[0].match(/<path/g).length, 3)
})
