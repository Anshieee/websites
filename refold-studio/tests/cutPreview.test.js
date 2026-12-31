import { test } from 'node:test'
import assert from 'node:assert/strict'
import { P } from '../src/core/patterns.js'
import { paintPattern } from '../src/production/cutPreview.js'

test('Flat view uses the selected banner region, rotates the crop, and adds the right construction lines', (t) => {
  const source = { width: 1900, height: 980 }
  const job = { W: 190, H: 98, flat: { canvas: source } }
  const crops = [],
    rotations = [],
    strokes = [],
    masks = []
  const sheet = {
    getContext: () => ({
      scale() {},
      translate() {},
      rotate(a) {
        rotations.push(a)
      },
      drawImage(...args) {
        crops.push(args)
      },
    }),
  }
  globalThis.document = { createElement: () => sheet }
  globalThis.Path2D = class {
    constructor(d) {
      this.d = d
    }
  }
  t.after(() => {
    delete globalThis.document
    delete globalThis.Path2D
  })
  const preview = {
    width: 600,
    height: 384,
    getContext: () => ({
      save() {},
      restore() {},
      clearRect() {},
      translate() {},
      scale() {},
      setLineDash() {},
      clip(p) {
        masks.push(p.d)
      },
      drawImage(image) {
        assert.equal(image, sheet)
      },
      stroke(p) {
        strokes.push(p.d)
      },
    }),
  }
  for (const pattern of P) {
    for (const rot of [false, true]) {
      const { k, W, H, outline, folds, slits, stitch } = pattern
      const w = rot ? H : W,
        h = rot ? W : H
      for (const guides of [false, true]) {
        paintPattern(preview, job, { k, x: 9, y: 5, w, h, rot }, guides)
        assert.deepEqual(crops.pop(), [source, 90, 50, w * 10, h * 10, 0, 0, w, h])
        assert.deepEqual(rotations.splice(0), rot ? [-Math.PI / 2] : [])
        assert.equal(masks.pop(), outline)
        assert.deepEqual(
          [...new Set(strokes.splice(0))],
          guides ? [outline, folds, stitch, slits].filter(Boolean) : [outline],
        )
      }
    }
  }
})
