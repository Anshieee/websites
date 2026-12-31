import { test } from 'node:test'
import assert from 'node:assert/strict'
import { monochrome, palettes, isMonochrome } from '../src/core/art.js'
import { projectHistory, example } from '../src/core/history.js'
import { P } from '../src/core/patterns.js'
import { guides } from '../src/core/svg.js'
function stored(design) {
  const data = new Map([['refold.studio.7', JSON.stringify(design)]])
  return { getItem: (k) => data.get(k), setItem: (k, v) => data.set(k, v) }
}
test('The sample opens in colour. A deliberate monochrome choice survives reopening', () => {
  const sample = example()
  assert.deepEqual(sample.col, palettes[0])
  assert.ok(!isMonochrome(sample.col))
  assert.ok(monochrome.every((c) => /^#(..)\1\1$/.test(c)))
  const old = { ...sample, col: monochrome, sampleEdition: 2 }
  const db = stored(old)
  const history = projectHistory(db)
  assert.deepEqual(history.copy().col, palettes[0])
  history.save({ ...history.copy(), col: monochrome })
  assert.deepEqual(projectHistory(db).copy().col, monochrome)
})
test('Restoring the sample colours preserves user designs, saved artwork and recorded results', () => {
  const old = { ...example(), col: monochrome, sampleEdition: 2 }
  for (const changes of [
    { name: 'Local paper drive' },
    { photo: 'data:image/png;base64,test' },
    { col: palettes[1] },
    { production: { gsm: 440 } },
    { venue: 'Delhi' },
  ]) {
    const design = { ...old, ...changes }
    assert.deepEqual(projectHistory(stored(design)).copy(), design)
  }
})
test('Monochrome screen guides keep the print legend and print colours intact', () => {
  for (const p of P) {
    const printed = guides(p)
    const preview = guides(p, 0.065, true)
    assert.match(printed, /#0067a8/)
    assert.match(printed, p.k === 1 ? /#8b3aa8/ : /#d62322/)
    assert.doesNotMatch(preview, /#0067a8|#8b3aa8|#d62322/)
    assert.match(preview, /stroke-dasharray/)
  }
})
