import { impact, m2, percent } from './batch.js'
export const kg = (x) => (x == null ? '—' : (x > 0 && x < 0.001 ? '<0.001' : x.toFixed(3)) + ' kg')
export const massSource = (d) =>
  d.massMode === 'weight'
    ? d.weight
      ? d.weight + ' kg weighed'
      : 'No weight entered'
    : d.gsm
      ? (d.example ? 'Example · ' : '') + d.gsm + ' g/m²'
      : 'Enter GSM or weight'
export function materialFields(d) {
  return `<div class="r-weight"><label>Weight source<select id="v-basis"><option value="gsm">GSM</option><option value="weight" ${d.massMode === 'weight' ? 'selected' : ''}>Sheet weight</option></select></label><label><span id="v-unit"></span><input id="v-mass" type="number" min="0.001" max="5000" step="any" placeholder="Enter GSM" inputmode="decimal"></label></div>
 <div class="r-hint" id="v-weightNote"></div>`
}
export function bindMass(root, job, change) {
  const d = job.data,
    field = root.querySelector('#v-mass'),
    mode = root.querySelector('#v-basis')
  function note() {
    const a = impact(job),
      msg = root.querySelector('#v-weightNote')
    msg.innerHTML = !field.validity.valid
      ? 'Use a positive value up to 5,000.'
      : a.mass
        ? (d.example && d.massMode === 'gsm' ? 'Example only · ' : '') +
          kg(a.mass) +
          (d.massMode === 'gsm' ? ' estimated input' : ' measured input') +
          ' · assumes even weight.'
        : d.massMode === 'gsm'
          ? 'Use your material’s GSM or <button id="v-assume">try 440 GSM</button>.'
          : 'Weigh the banner without fittings.'
    const b = msg.querySelector('button')
    if (b)
      b.onclick = () => {
        d.gsm = 440
        d.example = true
        field.value = 440
        note()
        change()
      }
  }
  function set() {
    root.querySelector('#v-unit').textContent =
      d.massMode === 'gsm' ? 'Grams per m²' : 'Sheet weight (kg)'
    field.placeholder = d.massMode === 'gsm' ? 'Enter GSM' : 'Enter kg'
    field.value = d[d.massMode]
    note()
  }
  set()
  mode.onchange = () => {
    d.massMode = mode.value
    set()
    change()
  }
  field.oninput = () => {
    d[d.massMode] = field.validity.valid && field.value !== '' ? +field.value : ''
    if (d.massMode === 'gsm') d.example = false
    note()
    change()
  }
}
export function breakdown(a) {
  const groups = [
    [a.product, 'Products', a.productKg],
    [a.signage, 'Poster', a.signKg],
    [a.other, a.recorded ? 'Unaccounted' : 'Offcuts', a.otherKg],
  ]
  return `<div class="r-balance" aria-label="Shares of banner area">${groups.map(([v], i) => `<i class="r-c${i}" style="width:${(v / a.total) * 100}%"></i>`).join('')}</div>
 <div class="r-table">${groups.map(([v, label, m], i) => `<div><span><i class="r-c${i}"></i>${label}</span><b>${percent(v, a.total)}</b><span>${m2(v)}</span>${a.mass ? `<span>${kg(m)}</span>` : ''}</div>`).join('')}</div>`
}
