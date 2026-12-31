import { counter, counters } from './fields.js'
import {
  newId,
  snapshot,
  recordStats,
  totalStats,
  validateRows,
  serialise,
  csv,
  passport,
} from './records.js'
import { kg } from './material.js'
import { m2, percent } from './batch.js'
import { icon, toast } from '../studio/dom.js'
import { esc } from '../core/math.js'
import { kinds } from '../core/patterns.js'
const key = 'refold.banners.7'
let rows = [],
  memory = false,
  locked = false
function load() {
  try {
    const raw = localStorage.getItem(key)
    rows = raw ? validateRows(raw) : []
  } catch (e) {
    if (e.name === 'SecurityError') memory = true
    else locked = true
  }
}
function save() {
  try {
    if (locked) throw Error()
    localStorage.setItem(key, serialise(rows))
    memory = false
  } catch {
    memory = true
  }
}
const day = (v) =>
  new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
export function ledgerView(root, job, changed, file, impact) {
  if (!memory) load()
  let selected = rows.find((r) => r.id === job.data.batchId) || rows[0],
    filter = '',
    stage = ''
  const get = (k) => root.querySelector('#v-' + k)
  function page() {
    const active = rows.find((r) => r.id === job.data.batchId),
      t = totalStats(rows)
    const pending =
      active &&
      (active.kept !== job.data.kept ||
        active.made.some((v, k) => v !== job.data.made[k]) ||
        active.kg !== snapshot(job, active.id, active.title, active).kg)
    root.innerHTML = `<div class="r-ledhead"><div><h1>Banner batches</h1><p>One record per banner. Totals reflect the products you made and the posters you kept.</p></div>
  <div class="v-actions"><button id="v-import">${icon('upload', 16)} Import</button><input type="file" accept=".json" hidden id="v-read"><button id="v-backup" ${rows.length ? '' : 'disabled'}>${icon('stack', 16)} Backup</button><button id="v-csv" ${rows.length ? '' : 'disabled'}>${icon('download', 16)} CSV</button></div></div>
  <div class="r-kpis">${[
    [rows.length, 'Banners logged'],
    [t.made, 'Products made'],
    [t.total ? percent(t.used, t.total) : '—', 'Reuse incl. posters'],
    [
      t.weighed ? kg(t.mass) : '—',
      t.weighed
        ? 'Est. reuse · ' + t.weighed + ' of ' + rows.length + ' with weight'
        : 'Estimated weight reused',
    ],
  ]
    .map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`)
    .join('')}</div>
  <div class="r-ledger"><div class="v-group">
  <div class="v-card r-register"><h3>${active ? 'Update current banner' : 'Log current banner'}</h3><p>${esc(job.title)} · ${job.W} × ${job.H} cm · ${job.pieces.length} pieces planned</p>
  ${pending ? '<p class="v-warning" role="status">Impact has unsaved changes. Choose Update record to include them in the totals and QR receipt.</p>' : ''}
  <div class="r-row"><input type="text" id="v-name" aria-label="Batch name" maxlength="72" value="${esc(active?.title || job.title)}"><button id="v-log" class="v-primary" ${job.preflight.clear ? '' : 'disabled'}>${active ? 'Update record' : 'Log banner'}</button></div>
  <div class="v-line"><button class="r-quiet" id="v-counts">${icon('chart', 16)} Edit output in Impact</button>${active ? '<button id="v-new" class="r-quiet">+ New banner</button>' : ''}</div>
  <p class="v-small" id="v-note">${memory || locked ? 'Session only. Export a backup before closing this page.' : 'Saved in this browser. Export a backup to move your records.'} Example weights are excluded.</p></div>
  <div class="r-filter"><input type="search" id="v-find" placeholder="Search by name or ID" aria-label="Find a banner"><select id="v-stage" aria-label="Filter by stage"><option value="">All stages</option><option>Planned</option><option>Produced</option><option>Handed over</option></select></div>
  <div id="v-rows"></div></div>
  <div class="v-card r-receipt" id="v-receipt"></div></div>`
    get('log').onclick = () => {
      const name = get('name').value.trim() || job.title
      if (rows.length >= 2000 && !active) {
        toast('Export the current register before adding more banners.')
        return
      }
      const r = snapshot(job, active?.id || newId(), name, active)
      job.data.batchId = r.id
      changed()
      rows = [r, ...rows.filter((v) => v.id !== r.id)]
      selected = r
      stage = ''
      filter = ''
      save()
      page()
      toast('Saved ' + r.id + (memory ? ' for this session' : ''))
    }
    if (active)
      get('new').onclick = () => {
        job.data.batchId = ''
        job.data.made.fill(0)
        job.data.kept = false
        changed()
        page()
        get('name').select()
        toast('New banner · same layout, empty output counts')
      }
    get('counts').onclick = impact
    get('find').closest('.r-filter').hidden = !rows.length
    get('rows').hidden = !rows.length
    get('find').value = filter
    get('stage').value = stage
    get('find').oninput = (e) => {
      filter = e.target.value
      list()
    }
    get('stage').onchange = (e) => {
      stage = e.target.value
      list()
    }
    get('backup').onclick = () => file('Refold-batches.json', serialise(rows), 'application/json')
    get('csv').onclick = () => file('Refold-batches.csv', csv(rows), 'text/csv;charset=utf-8')
    get('import').onclick = () => get('read').click()
    get('read').onchange = async (e) => {
      try {
        const f = e.target.files[0]
        if (!f) return
        if (f.size > 4e6) throw Error()
        const incoming = validateRows(await f.text())
        const extra = incoming.filter((v) => !rows.some((b) => b.id === v.id))
        if (rows.length + extra.length > 2000) throw Error()
        rows = extra.concat(rows)
        selected = extra[0] || selected
        save()
        page()
        toast(
          'Imported ' +
            extra.length +
            ' · ' +
            (incoming.length - extra.length) +
            ' existing IDs skipped',
        )
      } catch {
        toast('Choose a valid Refold batch backup. No records added.')
      }
      e.target.value = ''
    }
    list()
  }
  function list() {
    const matches = rows.filter(
      (r) =>
        (!stage || recordStats(r).stage === stage) &&
        (r.title + ' ' + r.id).toLowerCase().includes(filter.trim().toLowerCase()),
    )
    if (!matches.includes(selected)) selected = matches[0]
    get('rows').innerHTML =
      matches
        .map(
          (r, i) =>
            `<button data-log="${i}" aria-pressed="${r === selected}"><span><b>${esc(r.title)}</b><small>${r.id} · ${day(r.updated)}</small></span><span>${recordStats(r).stage}</span></button>`,
        )
        .join('') ||
      '<p>' +
        (rows.length ? 'No matching banners.' : 'Log your first banner to create a QR receipt.') +
        '</p>'
    get('rows')
      .querySelectorAll('button')
      .forEach(
        (b, i) =>
          (b.onclick = () => {
            selected = matches[i]
            list()
          }),
      )
    receipt()
  }
  function receipt() {
    const r = selected
    if (!r) {
      get('receipt').innerHTML =
        '<div class="r-empty">' +
        icon('stack', 38) +
        '<h2>Your QR receipt will appear here</h2><p>Log a banner to get a receipt. Update the counts when you finish making the products, then record the handover.</p></div>'
      return
    }
    const a = recordStats(r),
      svg = passport(r),
      current = r.id === job.data.batchId
    get('receipt').innerHTML =
      `<div class="v-line"><h2>${esc(r.title)}</h2><span class="r-pill">${a.stage}</span></div>
  <div class="r-qr">${svg}<div><b>${r.id}</b><p>${a.made} of ${a.planned} products made</p><p>${m2(a.area)} in products · ${m2(a.kept)} in poster</p><button class="r-quiet" id="v-qr">${icon('download', 16)} QR receipt</button></div></div>
  <p class="v-small">The QR contains this saved snapshot. Download a fresh copy after changes.</p>
  <div class="r-history">Logged ${day(r.created)} · Updated ${day(r.updated)}${r.handed ? ' · Handed over ' + day(r.handed) : ''}</div>
  <h3>Recorded output</h3>
  <div class="v-log"><div class="v-labels"><span>Product</span><span>Planned</span><span>Made</span></div>${r.planned.map((n, k) => (n ? `<div><span>${kinds[k]}</span><span>${n}</span>${counter(k, r.made[k], n, 'made')}</div>` : '')).join('')}</div>
  ${r.poster ? `<label class="v-check"><input type="checkbox" id="v-poster" ${r.kept ? 'checked' : ''}>Poster kept</label>` : ''}
  <div class="r-receiptact"><button class="v-primary" id="v-update">Save counts</button><button id="v-hand" ${a.used ? '' : 'disabled'}>${r.handed ? 'Undo handover' : 'Mark handed over'}</button></div>
  <p class="v-small" id="v-message" role="status">${current ? 'This record is linked to the open banner.' : 'Editing this record keeps the open design unchanged.'}</p>
  <button class="r-quiet" id="v-delete">Remove record</button>`
    get('qr').onclick = () => file('Refold-' + r.id + '.svg', svg, 'image/svg+xml')
    const panel = get('receipt')
    counters(panel)
    const update = (counts = false) => {
      r.updated = Date.now()
      if (current && counts) {
        job.data.made = r.made.slice()
        job.data.kept = r.kept
        changed()
      }
      save()
      page()
    }
    for (const input of panel.querySelectorAll('input'))
      input.oninput = () => {
        get('hand').disabled = true
        get('message').textContent = 'Save the counts before recording handover.'
      }
    get('update').onclick = () => {
      const draft = r.made.slice()
      for (const input of panel.querySelectorAll('[data-made]')) {
        if (!input.value || !input.validity.valid) {
          get('message').textContent = 'Enter whole counts within the planned quantities.'
          return
        }
        draft[+input.dataset.made] = +input.value
      }
      const kept = !!get('poster')?.checked
      if (draft.some((v, k) => v !== r.made[k]) || r.kept !== kept) r.handed = 0
      r.made = draft
      r.kept = kept
      update(true)
      toast('Recorded counts saved')
    }
    get('hand').onclick = () => {
      r.handed = r.handed ? 0 : Date.now()
      update()
    }
    get('delete').onclick = (e) => {
      e.currentTarget.textContent = 'Confirm removal of ' + r.id
      e.currentTarget.onclick = () => {
        rows = rows.filter((v) => v !== r)
        if (current) {
          job.data.batchId = ''
          changed()
        }
        save()
        page()
      }
    }
  }
  page()
}
