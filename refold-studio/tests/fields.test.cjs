const test = require('node:test')
const assert = require('node:assert/strict')
const { JSDOM } = require('jsdom')
test('Output buttons apply the same quantity limits and input events as typing', async () => {
  const { counter, counters, symbol } = await import('../src/production/fields.js')
  assert.deepEqual(['INR', 'GBP', 'USD', 'EUR'].map(symbol), ['₹', '£', '$', '€'])
  const dom = new JSDOM('<main>' + counter(3, 0, 2, 'count') + counter(0, 1, 1, 'made') + '</main>')
  const d = dom.window.document
  const before = global.Event
  try {
    global.Event = dom.window.Event
    counters(d)
    const [minus, plus, remove, add] = d.querySelectorAll('button')
    const field = d.querySelector('[data-count]')
    let edits = 0
    field.addEventListener('input', () => edits++)
    assert.ok(minus.disabled)
    assert.ok(add.disabled)
    plus.click()
    plus.click()
    plus.click()
    assert.equal(edits, 2)
    assert.equal(field.value, '2')
    assert.ok(plus.disabled)
    minus.click()
    assert.equal(field.value, '1')
    assert.ok(!plus.disabled && !minus.disabled)
    remove.click()
    assert.equal(d.querySelector('[data-made]').value, '0')
    assert.ok(remove.disabled)
    assert.equal(field.value, '1')
  } finally {
    global.Event = before
    dom.window.close()
  }
})
