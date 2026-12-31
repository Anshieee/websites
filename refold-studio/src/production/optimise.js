import { reveal, enter } from '../studio/motion.js'
import { alternatives, bestChoice } from './nest.js'
import { impact, percent, pcs, m2 } from './batch.js'
import { kinds } from '../core/patterns.js'
import { icon } from '../studio/dom.js'
import { kg } from './material.js'
import { wasteMap, key } from './waste.js'
import { drawMap } from './map.js'

export function optimiseView(root, job, apply, cancel) {
  const a = impact(job),
    fixed = impact(job, true).used > 0
  root.innerHTML = `<div class="r-optiontop"><button class="r-quiet" id="v-cancel">${icon('back', 17)} Back to workshop</button><span>Layout comparison</span></div>
 <div class="v-work r-opt">
 <div class="v-group"><div class="v-card v-layout">
 <div class="v-line"><div class="v-switch"><button id="v-before">Current</button><button id="v-after">Proposed</button></div>
 <button class="r-quiet" id="v-display">Show cut plan</button></div>
 <div class="v-mapbox"><div class="compare-sheet" style="--aspect:${job.W / job.H}"><canvas id="v-map" aria-label="Compare banner layouts"></canvas></div></div>
 <div class="v-line v-legend"><span id="v-key"></span><span id="v-caption"></span></div></div>
 <div class="v-card r-compare" id="v-comparison" aria-live="polite"></div>
 </div>
 <div class="v-card r-side">
 <h2>Fit more products</h2><p>Keep your current products and fit more into the remaining space.</p>
 <div class="v-divider"></div><h3>Products to add</h3>
 <div class="r-choose">${kinds.map((n, i) => `<label class="v-check"><input type="checkbox" checked data-kind="${i}">${n}</label>`).join('')}</div>
 <div class="v-divider"></div>
 <label class="v-check"><input type="checkbox" id="v-locked">Lock current positions</label>
 ${job.poster ? '<label class="v-check"><input type="checkbox" id="v-release">Cut products from the poster</label>' : ''}
 <p class="v-small" id="v-constraint"></p>
 <div id="v-delta"></div>
 <button id="v-apply" class="v-primary" disabled>Searching…</button>
 <p class="v-small">${fixed ? 'This layout already has recorded results. Save the report first. Applying a new plan resets those counts.' : 'Preview only until you apply. You can undo the change in Workshop.'}</p>
 </div></div>`
  const get = (n) => root.querySelector('#v-' + n)
  const canvas = get('map'),
    scale = 1800 / Math.max(job.W, job.H)
  canvas.width = scale * job.W
  canvas.height = scale * job.H
  canvas.style.setProperty('--aspect', job.W / job.H)
  let after = true,
    art = false,
    proposed = null,
    serial = 0
  function paint(sweep = 0) {
    const plan = (after && proposed) || job
    get('before').setAttribute('aria-pressed', plan === job)
    get('after').setAttribute('aria-pressed', plan !== job)
    get('after').disabled = !proposed
    get('caption').textContent = plan.pieces.length + ' pieces' + (plan.poster ? ' + poster' : '')
    get('display').textContent = art ? 'Show waste map' : 'Show cut plan'
    get('key').innerHTML = art ? '' : key(plan.poster)
    const render = () => (art ? drawMap(canvas, plan, -1, 1, false) : wasteMap(canvas, plan))
    if (sweep) reveal(canvas, render, sweep)
    else render()
  }
  get('cancel').onclick = () => {
    serial++
    cancel()
  }
  get('display').onclick = () => {
    art = !art
    paint(art ? -1 : 1)
  }
  get('before').onclick = () => {
    after = false
    paint(-1)
  }
  get('after').onclick = () => {
    after = true
    paint(1)
  }
  get('apply').onclick = () => {
    if (proposed) apply(proposed)
  }
  function result() {
    const b = impact(proposed || job),
      gain = b.product - a.product
    const rows = [
      ['Functional products', a.count, b.count],
      ['Product area', percent(a.product, a.total), percent(b.product, a.total)],
      ['Poster area', percent(a.signage, a.total), percent(b.signage, a.total)],
      ['Total planned reuse', percent(a.used, a.total), percent(b.used, a.total)],
      ['Offcuts', m2(a.other), m2(b.other)],
    ]
    if (a.mass) rows.push(['Est. product weight', kg(a.productKg), kg(b.productKg)])
    get('comparison').innerHTML =
      `<div><b>Same banner</b><b>Current</b><b>Proposed</b></div>${rows.map(([label, x, y]) => `<div><span>${label}</span><span>${x}</span><b>${y}</b></div>`).join('')}`
    get('delta').innerHTML = proposed
      ? `<h3>+${m2(gain)} in products</h3><p>${b.qty
          .map((n, k) => (n > a.qty[k] ? pcs(k, n - a.qty[k]) : ''))
          .filter(Boolean)
          .join(
            ' · ',
          )}</p>${a.other > b.other ? '<p>' + percent(a.other - b.other, a.other) + ' less offcut area</p>' : ''}${b.used < a.used ? '<p class="v-warning">This makes more products but leaves more material unused overall.</p>' : ''}`
      : '<h3>No additional pieces fit in these trials</h3><p>Try other products or allow the layout to change.</p>'
    get('apply').textContent = proposed ? 'Apply ' + b.count + '-piece plan' : 'No change'
    get('apply').disabled = !proposed
    get('apply').removeAttribute('aria-busy')
    enter(get('delta'))
    paint(proposed ? 1 : 0)
  }
  async function run() {
    const ticket = ++serial
    const settings = {
      locked: get('locked').checked,
      release: !!get('release')?.checked,
      extras: Array.from(root.querySelectorAll('[data-kind]'), (b) => b.checked),
    }
    get('constraint').textContent =
      (settings.release
        ? 'The poster will be cut up. '
        : job.poster
          ? 'The poster stays intact. '
          : '') +
      'Edge margins and protected zones stay clear. Up to ' +
      (job.scan ? 8 : 12) +
      ' of each type.'
    proposed = null
    after = true
    paint()
    get('apply').disabled = true
    get('apply').setAttribute('aria-busy', 'true')
    get('apply').textContent = 'Searching…'
    get('delta').innerHTML = '<p>Checking cut positions…</p>'
    get('comparison').replaceChildren()
    const choices = []
    let last = 0
    for (const p of alternatives(job, settings)) {
      if (performance.now() - last > 14) {
        await new Promise((r) => requestAnimationFrame(r))
        if (!canvas.isConnected || serial !== ticket) return
        last = performance.now()
      }
      if (p) choices.push(p)
    }
    proposed = bestChoice(choices, job)
    result()
  }
  root.querySelectorAll('input').forEach((b) => (b.onchange = run))
  run()
}
