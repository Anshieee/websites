// Integration test the packed offline HTML. Supply canvas pixels and a deterministic
// clock so that the app exercises the real software rasterizer and its input handlers.
const { JSDOM, VirtualConsole } = require('jsdom')
const { readFileSync } = require('node:fs')
const assert = require('node:assert/strict')
const { test } = require('node:test')
const { resolve } = require('node:path')

const html = readFileSync(resolve(__dirname, '../dist/index.html'), 'utf8')
function launch(reduced = false) {
  const errors = [],
    messages = new VirtualConsole()
  messages.on('jsdomError', (error) => errors.push(error))
  messages.on('error', (error) => errors.push(error))
  let clock = 0,
    id = 0,
    frames = new Map(),
    paints = 0
  let dom = new JSDOM(html, {
    virtualConsole: messages,
    runScripts: 'dangerously',
    url: 'https://studio.test/#design',
    beforeParse(w) {
      w.matchMedia = () => ({ matches: reduced })
      w.ResizeObserver = class {
        observe() {}
      }
      w.requestAnimationFrame = (f) => {
        frames.set(++id, f)
        return id
      }
      w.cancelAnimationFrame = (n) => frames.delete(n)
      w.performance.now = () => clock
      w.HTMLDialogElement.prototype.showModal = function () {
        this.open = true
      }
      w.HTMLDialogElement.prototype.close = function () {
        this.open = false
      }
      w.HTMLElement.prototype.getBoundingClientRect = function () {
        return this.id === 'board' ? { width: 800, height: 462 } : { width: 146, height: 120 }
      }
      w.HTMLCanvasElement.prototype.getContext = function (type) {
        if (type !== '2d') return null
        return {
          measureText: (t) => ({ width: t.length * 56 }),
          drawImage() {},
          createImageData: (a, b) => ({ data: new Uint8ClampedArray(a * b * 4) }),
          getImageData: (x, y, a, b) => ({ data: new Uint8ClampedArray(a * b * 4).fill(175) }),
          putImageData() {
            paints++
          },
        }
      }
      w.Image = class {
        set src(uri) {
          w.queueMicrotask(() => this.onload())
        }
      }
    },
  })
  const win = dom.window,
    d = win.document
  const get = (id) => {
    let el = d.getElementById(id)
    assert.ok(el, id + ' missing')
    return el
  }
  const click = (id) => get(id).click()
  const event = (el, name) => el.dispatchEvent(new win.Event(name, { bubbles: true }))
  const set = (id, v, name = 'change') => {
    get(id).value = v
    event(get(id), name)
  }
  const tick = (count = 1) => {
    while (count--) {
      clock += 80
      let jobs = [...frames.values()]
      frames.clear()
      jobs.forEach((job) => job(clock))
    }
  }
  const check = () => {
    if (errors.length) throw errors[0]
  }
  check()
  return { win, d, get, click, set, event, tick, check, paints: () => paints }
}
const wait = (ms) => new Promise((res) => setTimeout(res, ms))
test('Standalone app starts, edits the event, packs cuts, reports gaps and recovers with undo', async (t) => {
  const { win, d, get, click, set, event, check, paints } = launch()
  t.after(() => win.close())
  assert.match(get('master').innerHTML, /Greenovate/)
  assert.equal(d.querySelectorAll('[data-piece]').length, 6)
  assert.match(get('summary').textContent, /1.22 m² planned for reuse.*11 A4 sheets/)
  await wait(100)
  check()
  assert.ok(paints() >= 6)
  set('name', 'Design & <Light>', 'input')
  event(get('name'), 'change')
  assert.match(get('master').innerHTML, /Design &amp; &lt;Light&gt;/)
  click('hem')
  check()
  assert.match(get('hemNote').textContent, /2 cm/)
  click('plan')
  check()
  assert.equal(d.querySelectorAll('[data-drag]').length, 6)
  d.querySelector('[data-k="1"][data-diff="-1"]').click()
  check()
  assert.equal(d.querySelectorAll('[data-drag]').length, 5)
  click('undo')
  assert.equal(d.querySelectorAll('[data-drag]').length, 6)
  click('redo')
  assert.equal(d.querySelectorAll('[data-drag]').length, 5)
  click('banner')
  set('W', 30, 'input')
  set('H', 25, 'input')
  click('apply')
  click('plan')
  check()
  assert.ok(d.querySelector('.warn'))
  click('undo')
  check()
  assert.equal(d.querySelectorAll('[data-drag]').length, 5)
  click('export')
  assert.ok(get('modal').open)
  assert.ok(get('both'))
  click('close')
  click('summary')
  assert.match(get('modal').textContent, /Material breakdown/)
  click('close')
  click('guide')
  click('resetAll')
  check()
  assert.equal(get('name').value, 'Greenovate')
})
test('Player runs through playback, reverse seek, camera, material and changing the product', async (t) => {
  const { win, d, get, click, set, event, tick, check, paints } = launch()
  t.after(() => win.close())
  await wait(100)
  d.querySelector('[data-piece="0-0"]').click()
  check()
  assert.equal(d.body.dataset.mode, 'fold')
  assert.equal(get('chapter').textContent, 'Prepare the cut')
  assert.equal(get('play').title, 'Pause')
  tick(20)
  assert.equal(get('chapter').textContent, 'Fold the left wing')
  click('play')
  let at = get('scrub').value
  tick(2)
  assert.equal(get('scrub').value, at)
  click('jumpEnd')
  assert.equal(get('play').title, 'Replay')
  click('prevStep')
  tick(40)
  assert.equal(get('chapter').textContent, 'Lower the flap')
  set('scrub', 500, 'input')
  assert.equal(get('chapter').textContent, 'Lift the front')
  click('nextStep')
  tick(41)
  assert.equal(get('play').title, 'Play')
  d.querySelector('[data-seek="2"]').click()
  tick(41)
  assert.match(get('chapter').textContent, /wings/)
  d.querySelector('[data-view="2"]').click()
  click('zoomIn')
  click('resetView')
  assert.equal(d.querySelector('[data-view="0"]').getAttribute('aria-pressed'), 'true')
  const dropdown = d.querySelector('.piecePick')
  dropdown.value = '1-0'
  event(dropdown, 'change')
  click('jumpEnd')
  check()
  assert.equal(get('chapter').textContent, 'Reinforce the handles')
  set('mm', 1.2, 'input')
  event(get('mm'), 'change')
  set('finish', 'satin')
  click('expand')
  click('expand')
  click('editPiece')
  assert.equal(d.body.dataset.mode, 'plan')
  assert.match(get('inspector').textContent, /Tote bag/)
  assert.ok(paints() > 40)
  check()
})
test('Reduced motion opens finished and waits for explicit replay', (t) => {
  const { win, d, get, click, tick, check } = launch(true)
  t.after(() => win.close())
  click('fold')
  tick(4)
  assert.equal(get('play').title, 'Replay')
  d.querySelector('[data-seek="0"]').click()
  assert.equal(get('chapter').textContent, 'Prepare the cut')
  click('nextStep')
  assert.equal(get('chapter').textContent, 'Fold the left wing')
  check()
})
test('Comparison can show guides and apply a new sheet size', async (t) => {
  const { win, d, get, click, check } = launch(true)
  t.after(() => win.close())
  click('compare')
  for (let j = 0; j < 80 && !d.getElementById('showCuts'); j++) await wait(35)
  check()
  assert.equal(d.querySelectorAll('[data-pick]').length, 3)
  click('showCuts')
  assert.match(get('mini1').innerHTML, /stroke-dasharray/)
  d.querySelector('[data-pick="1"]').click()
  check()
  assert.match(get('doc').textContent, /190 × 78/)
  assert.equal(d.querySelectorAll('[data-piece]').length, 6)
})

test('Phone shortcuts expose the right controls, and the result button also restores the flat cut', (t) => {
  const { win, d, get, click, check } = launch(true)
  t.after(() => win.close())
  let last = ''
  win.innerWidth = 375
  win.scrollTo = () => {
    last = 'preview'
  }
  get('tools').scrollIntoView = () => {
    last = 'editor'
  }
  click('plan')
  click('openTools')
  assert.equal(last, 'editor')
  assert.equal(get('productPanel').hidden, false)
  click('backToCanvas')
  assert.equal(last, 'preview')
  click('fold')
  assert.equal(get('jumpEnd').textContent, 'Show flat')
  click('jumpEnd')
  assert.equal(get('scrub').value, '0')
  assert.equal(get('jumpEnd').textContent, 'Show result')
  click('jumpEnd')
  assert.equal(get('scrub').value, '1000')
  assert.equal(d.querySelectorAll('[data-seek]').length, 6)
  check()
})
test('Guided playback tracks the cutaway through both joins, Full switches it off', async (t) => {
  const { win, get, d, set, click, check } = launch(true)
  t.after(() => win.close())
  await wait(140)
  click('fold')
  set('scrub', 365, 'input')
  check()
  assert.match(get('joinLens').textContent, /Slit detail/)
  set('scrub', 850, 'input')
  assert.match(get('joinLens').textContent, /mm in/)
  d.querySelector('[data-view="1"]').click()
  assert.ok(get('joinLens').hidden)
  d.querySelector('[data-view="0"]').click()
  assert.equal(get('joinLens').hidden, false)
  click('jumpEnd')
  assert.ok(get('joinLens').hidden)
  check()
})
test('The artwork tab, direct text editing and pending size decisions keep the same project', (t) => {
  const { win, click, get, d, set, check } = launch(true)
  t.after(() => win.close())
  click('editStyle')
  assert.equal(get('styleFields').hidden, false)
  d.querySelector('[aria-label="Edit event name"]').click()
  assert.equal(d.activeElement, get('name'))
  assert.equal(get('editFields').hidden, false)
  set('W', 205, 'input')
  click('plan')
  assert.ok(get('modal').open)
  click('keepSize')
  assert.equal(d.body.dataset.mode, 'plan')
  click('banner')
  assert.equal(get('W').value, '190')
  set('W', 205, 'input')
  click('editStyle')
  click('useSize')
  assert.equal(get('W').value, '205')
  assert.equal(get('styleFields').hidden, false)
  click('photoMenu')
  assert.ok(get('goPhoto') && get('goTransfer'))
  click('close')
  check()
})
