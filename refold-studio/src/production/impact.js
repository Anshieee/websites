import { counter, counters, symbol } from './fields.js'
import { kinds } from '../core/patterns.js'
import { icon } from '../studio/dom.js'
import { impact, m2, percent, moneyCodes, money, typeList } from './batch.js'
import { reportPDF } from './report.js'
import { bindMass, materialFields, kg, breakdown } from './material.js'
export function impactView(root, job, ui, changed, saveFile, ledger) {
  const d = job.data,
    types = typeList(job)
  const price = (key, label, val) =>
    `<label>${label}<span class="price-input"><span aria-hidden="true">${symbol(d.currency)}</span><input type="number" min="0" max="100000000" step="any" data-price="${key}" inputmode="decimal" placeholder="0.00" value="${val}"/></span></label>`
  root.innerHTML = `<div class="v-impact">
  <div class="v-card v-account">
    <div class="v-line"><h2>Material balance</h2><div class="v-switch"><button id="v-planned">Planned</button><button id="v-recorded">Recorded</button></div></div>
    <div id="v-summary" aria-live="polite"></div>
    ${materialFields(d)}
    <div class="v-divider"></div>
    <h3>Finished pieces</h3>
    <p>Enter the pieces you’ve made to update recorded reuse.</p>
    <div class="v-log"><div class="v-labels"><span>Product</span><span>Planned</span><span>Made</span></div>
    ${types.map((k) => `<div><span>${kinds[k]}</span><b>${job.count[k]}</b>${counter(k, d.made[k], job.count[k], 'count')}</div>`).join('')}</div>
    ${job.poster ? `<label class="v-check"><input id="v-kept" type="checkbox" ${d.kept ? 'checked' : ''}>I kept the souvenir poster</label>` : ''}
    <button id="v-track" class="r-quiet">${icon('stack', 16)} ${d.batchId ? 'Update in Batches' : 'Log this banner in Batches'}</button>
    <div class="v-foot" id="v-use"></div>
  </div>
  <div class="v-card v-cost"><div class="v-line"><h2>Costs & savings</h2>
  <select id="v-currency" aria-label="Currency">${moneyCodes.map((s) => `<option ${d.currency === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
  <div class="v-switch r-model"><button id="v-replace">Replace purchases</button><button id="v-resale">Resell products</button></div>
  <p id="v-business"></p>
  <div class="v-fields" id="v-prices"></div>
  <h3>Recovery costs</h3>
  <div class="v-fields">${price('supplies', 'Supplies', d.supplies)}${price('labour', 'Labour', d.labour)}${price('transport', 'Collection (optional)', d.transport)}</div>
  <div id="v-net" aria-live="polite"></div>
  <p class="v-small">Costs apply to the whole batch. Blank collection costs count as zero. Estimates exclude the original print and poster. Currency changes keep the amounts you entered.</p>
  <button class="v-primary" id="v-report"></button>
  <p class="v-small" id="v-outcome"></p>
  </div></div>`
  const get = (id) => root.querySelector('#v-' + id)
  let lastView
  function draw() {
    get('summary')
      .closest('.v-account')
      .classList.toggle('animate-balance', lastView !== ui.recorded)
    lastView = ui.recorded
    const a = impact(job, ui.recorded),
      fmt = (n) => money(d.currency, n)
    get('planned').setAttribute('aria-pressed', !ui.recorded)
    get('recorded').setAttribute('aria-pressed', ui.recorded)
    get('summary').innerHTML =
      `<div class="v-figure">${percent(a.used, a.total)} <small>${ui.recorded ? 'recorded' : 'planned'} reuse · ${m2(a.used)}</small></div>
    ${breakdown(a)}
    <p>${a.mass ? 'Estimated recovery of <b>' + kg(a.usedKg) + '</b>. ' : ''}Products cover the same area as <b>${a.sheets.toFixed(1)} A4 sheets</b>. Paper savings depend on what they replace.</p>`
    get('use').innerHTML =
      `<b>Additional materials</b><p>${a.handles ? a.handles + ' webbing handles (55 × 2.5 cm each), ' + a.webbing.toFixed(1) + ' m in total, plus binding and thread.' : 'No webbing required for these products.'}</p>`
    const result = a.selling
      ? a.net < 0
        ? 'Estimated loss'
        : 'Estimated margin'
      : a.net < 0
        ? 'Additional cost'
        : 'Estimated saving'
    get('net').innerHTML = a.complete
      ? `<div class="v-line"><span>${a.selling ? 'Potential sales' : 'Purchases replaced'}</span><b>${fmt(a.gross)}</b></div><div class="v-line"><span>Recovery costs</span><b>${fmt(a.costs)}</b></div><div class="v-netline"><span>${result}</span><strong>${fmt(Math.abs(a.net))}</strong></div>${a.count ? `<p>${a.selling ? 'Break-even average price' : 'Cost per piece'} · ${fmt(a.costs / a.count)}</p>` : ''}`
      : '<b>Estimate pending</b><p>Enter applicable prices, supplies and labour. Use zero when there is no cost.</p>'
    get('report').innerHTML =
      icon('download') + ' Download ' + (ui.recorded ? 'recorded' : 'planned') + ' report'
    get('outcome').textContent =
      (ui.recorded ? 'Recorded counts' : 'Planned quantities') +
      ' will appear on the final presentation slide.'
  }
  function bind() {
    for (const el of root.querySelectorAll('[data-price]')) {
      const key = el.dataset.price
      el.oninput = () => {
        let v = el.value === '' || !el.validity.valid ? '' : +el.value
        if (['supplies', 'labour', 'transport'].includes(key)) d[key] = v
        else d[d.model === 'resale' ? 'sale' : 'prices'][+key] = v
        changed()
        draw()
      }
      el.onchange = () => {
        if (!el.validity.valid) el.reportValidity()
      }
    }
  }
  function model(k) {
    const sale = k === 'resale'
    d.model = k
    get('replace').setAttribute('aria-pressed', !sale)
    get('resale').setAttribute('aria-pressed', sale)
    get('business').textContent = sale
      ? 'Enter a selling price per piece. Estimates assume all included pieces sell and exclude overhead and taxes.'
      : 'Enter the price of each item you would have bought. Use zero for items you wouldn’t replace.'
    get('prices').innerHTML = types
      .map((k) => price(k, kinds[k], (sale ? d.sale : d.prices)[k]))
      .join('')
    bind()
    draw()
  }
  get('track').onclick = ledger
  get('planned').onclick = () => {
    ui.recorded = false
    draw()
  }
  get('recorded').onclick = () => {
    ui.recorded = true
    draw()
  }
  for (const k of ['replace', 'resale'])
    get(k).onclick = () => {
      model(k)
      changed()
    }
  counters(root)
  const kept = get('kept')
  if (kept)
    kept.onchange = () => {
      d.kept = kept.checked
      ui.recorded = true
      changed()
      draw()
    }
  for (const el of root.querySelectorAll('[data-count]')) {
    el.oninput = () => {
      const k = +el.dataset.count
      d.made[k] = Math.min(job.count[k], Math.max(0, Math.trunc(+el.value || 0)))
      ui.recorded = true
      changed()
      draw()
    }
    el.onchange = () => (el.value = d.made[+el.dataset.count])
  }
  get('currency').onchange = () => {
    d.currency = get('currency').value
    for (const x of root.querySelectorAll('.price-input>span')) x.textContent = symbol(d.currency)
    changed()
    draw()
  }
  get('report').onclick = () =>
    saveFile(
      'Refold-' + (ui.recorded ? 'recorded' : 'planned') + '-report.pdf',
      reportPDF(job, ui.recorded),
    )
  bindMass(root, job, () => {
    changed()
    draw()
  })
  model(d.model)
}
