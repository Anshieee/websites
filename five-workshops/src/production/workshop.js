import { prepareDirections } from './compare.js'
import { bench, productStage, productHead, quickStart } from './bench.js'
import { connectMap, centerTile } from './links.js'
import { turntable } from './turntable.js'
import { enter, reveal, reduced } from '../studio/motion.js'
import { inspectPlan, pieceKeys } from './inspect.js'
import { recoverySummary, guideLegend } from './summary.js'
import { optimiseView } from './optimise.js'
import { bindMass } from './material.js'
import { installPlan } from './nest.js'
import { wasteMap, key } from './waste.js'
import { ledgerView } from './ledger.js'
import { artRaster } from '../core/art.js'
import { kinds, P } from '../core/patterns.js'
import { esc, fmt } from '../core/math.js'
import { icon, dialog, toast } from '../studio/dom.js'
import { batch, impact, materials, tasks, calibrated, tested, typeList } from './batch.js'
import { drawMap } from './map.js'
import { patternPDF, tilePlan } from './tiles.js'
import { productPreview } from '../recover/player.js'
import { impactView } from './impact.js'
import { present } from './show.js'
import { printOptions } from './downloads.js'

function file(name, bytes, type = 'application/pdf') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([bytes], { type }))
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}

export function createWorkshop(routes) {
  const host = document.getElementById('production')
  const get = (k) => host.querySelector('#v-' + k)
  let job,
    ui,
    write,
    revision = 0
  const logo = document.querySelector('.rf-brand svg').outerHTML
  function changed() {
    write(job.data)
  }
  let resizeTray
  function leave(fn) {
    resizeTray?.disconnect()
    revision++
    host.hidden = true
    host.replaceChildren()
    fn()
  }
  let previous = null,
    activeSource,
    rerender
  function applyPlan(choice) {
    const from = impact(job)
    previous = { job, selected: ui.selected }
    installPlan(activeSource, choice)
    const d = batch(activeSource, job.scan).data
    d.prior = [from.product, from.signage, from.count]
    write(d)
    reopen(true)
  }
  function restore() {
    const old = previous
    if (!old) return
    installPlan(activeSource, old.job)
    const d = old.job.data
    for (const k of [
      'gsm',
      'weight',
      'example',
      'massMode',
      'prices',
      'sale',
      'model',
      'labour',
      'supplies',
      'transport',
      'currency',
      'trials',
    ])
      d[k] = job.data[k]
    write(d)
    previous = null
    reopen(false, old.selected)
  }
  function reopen(applied, index = -1) {
    const keep = previous
    open(activeSource, job.scan, rerender, write, index, {
      previous: keep,
      view: applied ? 'waste' : 'cuts',
    }).then(() => {
      if (host.hidden) return
      if (applied) toast('Layout applied · ' + job.pieces.length + ' pieces')
    })
  }

  async function open(source, scan, art, save, selection = -1, options = {}) {
    const id = ++revision
    previous = options.previous || null
    activeSource = source
    rerender = art
    write = save
    job = batch(source, scan)
    if (!scan)
      job.renderCrop = (p) => {
        const dpi = Math.min(240, (2.54 * 3600) / Math.max(p.w, p.h))
        return artRaster(source, Math.round((p.w * dpi) / 2.54), Math.round((p.h * dpi) / 2.54), p)
      }
    const wallet = job.pieces.findIndex((p) => p.k === 3)
    ui = {
      selected: selection >= 0 && selection < job.pieces.length ? selection : Math.max(0, wallet),
      view: options.view || 'cuts',
      recorded: false,
      ink: false,
      tab: 'work',
    }
    host.hidden = false
    host.innerHTML =
      '<div class="v-loading"><div class="fold-loader">' + logo + '</div>Preparing your banner…</div>'
    try {
      const flat = await art()
      if (id !== revision) return
      if (!flat) throw Error('Image could not be prepared.')
      job.flat = flat
      home()
    } catch (e) {
      console.error(e)
      host.innerHTML =
        '<div class="v-loading">Could not load this artwork. <button id="v-retry">Return to the editor</button></div>'
      get('retry').onclick = () => leave(scan ? routes.recover : routes.design)
    }
  }
  function home() {
    const pre = job.preflight,
      ready = pre.clear
    host.innerHTML = `<div class="v-desk">
    <header class="v-header">
     <div class="v-brand">${logo}Refold</div>
     <nav class="v-switch" aria-label="Main"><button id="v-work">${icon('layout')} Workshop</button><button id="v-impact">${icon('chart')} Impact</button><button id="v-ledger">${icon('stack')} Batches</button></nav>
     <div class="site-actions">
       <button id="v-help" title="Quick start" aria-label="Quick start">${icon('help', 19)}<span>Quick start</span></button>
       <button id="v-recover" aria-label="${job.scan ? 'Edit banner photo' : 'Import a banner photo'}" title="${job.scan ? 'Edit banner photo' : 'Import a banner photo'}">${icon(job.scan ? 'pen' : 'scan')} <span>${job.scan ? 'Edit photo' : 'Import photo'}</span><b>${job.scan ? 'Edit' : 'Import'}</b></button>
       <button class="v-primary" id="v-present" title="Watch the banner turn into a product" ${ready ? '' : 'disabled'}>${icon('play', 16)} Play demo</button></div>
    </header>
    <div class="v-content">
      <div class="v-title">
        <div><h1>${esc(job.title)}</h1><div class="project-meta"><span>${icon('ruler', 16)}${job.W} × ${job.H} cm</span><span>${icon('box', 15)}${job.pieces.length} ${job.pieces.length === 1 ? 'piece' : 'pieces'}</span>${job.poster ? '<span>' + icon('photo', 15) + '1 poster</span>' : ''}</div></div>
        <div class="v-actions"><button id="v-edit">${icon('pen', 17)} ${job.scan ? 'Design a banner' : 'Edit banner'}</button><button id="v-svg" class="v-primary">${icon('download', 17)} Print &amp; export</button></div>
      </div>
      <div id="v-body"></div>
    </div>
   </div>`
    get('edit').onclick = () => leave(() => routes.design(job.scan ? -1 : ui.selected))
    get('recover').onclick = () => leave(routes.recover)
    get('help').onclick = () => quickStart(job, ui, (key) => get(key)?.click())
    get('work').onclick = () => {
      if (ui.tab !== 'work') render('work')
    }
    get('impact').onclick = () => render('impact')
    get('ledger').onclick = () => render('ledger')
    get('present').onclick = () => {
      if (!job.preflight.clear) return
      resizeTray?.disconnect()
      present(host, job, ui.selected, home, ui.tab === 'impact' && ui.recorded)
      if (window.scrollY) window.scrollTo(0, 0)
    }
    render(ui.tab)
    if (window.scrollY) window.scrollTo(0, 0)
  }
  function render(tab) {
    if (tab === ui.tab && get('body').children.length && tab !== 'work') return
    resizeTray?.disconnect()
    const order = ['work', 'impact', 'ledger', 'optimise']
    const direction = Math.sign(order.indexOf(tab) - order.indexOf(ui.tab))
    ui.tab = tab
    get('help').hidden = tab !== 'work'
    for (const k of ['work', 'impact', 'ledger'])
      get(k).setAttribute('aria-pressed', tab === k || (tab === 'optimise' && k === 'work'))
    get('svg').hidden = tab !== 'work'
    get('present').hidden = tab === 'ledger' || tab === 'optimise'
    host.querySelector('.v-title').hidden = tab === 'ledger' || tab === 'optimise'
    if (window.scrollY) window.scrollTo(0, 0)
    if (tab === 'impact') impactView(get('body'), job, ui, changed, file, () => render('ledger'))
    else if (tab === 'ledger') ledgerView(get('body'), job, changed, file, () => render('impact'))
    else if (tab === 'optimise') optimiseView(get('body'), job, applyPlan, () => render('work'))
    else work()
    prepareDirections(host,tab === "work")
    if (direction || tab !== 'work') enter(get('body'), direction)
  }
  function checks() {
    const pf = job.preflight
    const rows = typeList(job)
      .map((k) => {
        const t = job.data.trials[k]
        return `<div class="v-line"><b>${kinds[k]}</b><span>${tested(t) ? 'Trial passed' : t.length !== '' && !calibrated(t) ? 'Scale needs attention' : 'Trial pending'}</span></div>`
      })
      .join('')
    dialog(
      'Production checks',
      `<div class="v-audit"><h3>${pf.clear ? 'Placed patterns pass the layout checks' : 'Review the layout'}</h3>
    ${pf.violations.map((v) => '<p>' + esc(v) + '</p>').join('')}
    <p>${job.W} × ${job.H} cm sheet with a ${fmt(job.margin * 10)} mm edge margin and ${fmt(pf.gap * 10)} mm between pieces. Checked against ${job.obstacles.length} protected areas and the closure geometry.</p>
    <p>${job.pieces.length} patterns placed. ${pf.missing ? pf.missing + ' requested items are missing.' : 'All requested items fit.'}</p>
    <h3>Physical tests</h3>${rows}<p>Record one full-size trial per product type and material. This is a user checklist. It cannot certify strength or durability.</p></div>`,
    )
  }
  function work() {
    const pre = job.preflight,
      count = job.pieces.length
    get('body').innerHTML = bench(job, previous)
    const panel = get('weight')
    get('weigh').title = 'Estimate reuse by material weight'
    get('weigh').onclick = () => {
      panel.hidden = !panel.hidden
      get('weigh').setAttribute('aria-expanded', !panel.hidden)
      if (!panel.hidden) {
        enter(panel)
        panel.scrollIntoView?.({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' })
      }
    }
    const summary = () => {
      const fresh = !get('balance').children.length
      get('weigh').innerHTML = icon('weight', 16) + (impact(job).mass ? 'Edit weight' : 'Add weight')
      get('balance').innerHTML = recoverySummary(job)
      if (fresh) get('balance').classList.add('sweep')
      else get('balance').classList.remove('sweep')
    }
    summary()
    bindMass(host, job, () => {
      changed()
      summary()
    })
    get('opt').onclick = () => render('optimise')
    if (previous) get('restore').onclick = restore
    get('checks').onclick = checks
    get('tally').onclick = () => render('impact')
    get('layout').onclick = () => leave(() => routes.layout(job.scan, ui.selected))

    const canvas = get('map'),
      s = 1800 / Math.max(job.W, job.H)
    canvas.width = Math.round(s * job.W)
    canvas.height = Math.round(s * job.H)
    canvas.style.setProperty('--aspect', job.W / job.H)
    get('svg').disabled = !pre.clear
    get('svg').title = pre.clear
      ? 'Download the banner, cutting guides or a pattern'
      : 'Resolve the layout checks before printing'
    get('svg').onclick = () =>
      printOptions(job, activeSource, ui.selected, file, (ink) => {
        ui.ink = ink
        get('ink').checked = ink
        get('pattern').click()
      })
    const deck = get('pieces')
    const tiles = Array.from(deck.children)
    let n = 0
    function thumbnail() {
      if (!deck.isConnected || n === tiles.length) return
      for (let i = 0; i < 2 && n < tiles.length; i++, n++)
        productPreview(tiles[n].firstElementChild, job.pieces[n], job)
      if(n === tiles.length) deck.dispatchEvent(new Event("tilesready"))
      else requestAnimationFrame(thumbnail)
    }
    requestAnimationFrame(thumbnail)
    tiles.forEach((b, i) => (b.onclick = () => select(i)))
    const links = connectMap(canvas, deck, job, ui, select)
    function redraw() {
      const waste = ui.view === 'waste',
        cuts = ui.view === 'cuts'
      canvas.setAttribute(
        'aria-label',
        ui.view === 'art' ? 'Enlarge banner artwork' : 'Choose a numbered cut to preview a product',
      )
      if (waste) wasteMap(canvas, job, ui.selected)
      else drawMap(canvas, job, ui.selected, cuts ? 1 : 0, cuts)
      for (const k of ['art', 'cuts', 'waste']) get(k).setAttribute('aria-pressed', ui.view === k)
      get('key').innerHTML = waste
        ? key(job.poster)
        : cuts
          ? guideLegend(job.count[1])
          : 'Event artwork without guides'
    }
    let first = true
    function select(i) {
      const initial = first
      if (!initial && (!job.pieces[i] || (i === ui.selected && ui.view !== 'art'))) return
      const direction = initial ? 0 : Math.sign(i - ui.selected)
      first = false
      ui.selected = i
      get('prev').disabled = i <= 0
      get('next').disabled = i >= count - 1
      tiles.forEach((b, j) => b.setAttribute('aria-pressed', j === i))
      const fromArt = !initial && ui.view === 'art' && !document.getElementById('modal').open
      if (fromArt) ui.view = 'cuts'
      links.pick(i, initial)
      canvas.parentElement.querySelector('.map-snapshot')?.remove()
      if ((initial || fromArt) && ui.view === 'cuts' && !reduced()) {
        if (initial) drawMap(canvas, job, i, 0)
        reveal(canvas, redraw)
      } else redraw()
      if (count) proof(job.pieces[i], direction)
      else {
        get('proof').innerHTML =
          '<div class="empty-selection">' +
          icon('cut', 28) +
          '<h2>Choose your first product</h2><p>Set a quantity in the cut plan to see a finished piece here.</p><button class="v-primary">Add products</button></div>'
        get('proof').querySelector('button').onclick = () => get('layout').click()
      }
    }
    const views = ['art', 'cuts', 'waste']
    for (const k of views)
      get(k).onclick = () => {
        if (ui.view === k) return
        const dir = Math.sign(views.indexOf(k) - views.indexOf(ui.view))
        links.clear()
        ui.view = k
        reveal(canvas, redraw, dir)
        enter(get('key'), dir)
      }
    get('inspect').onclick = () => inspectPlan(canvas, job, ui.view, ui.selected, select)
    get('prev').onclick = () => select(ui.selected - 1)
    get('next').onclick = () => select(ui.selected + 1)
    pieceKeys(deck, select, () => ui.selected)
    resizeTray = new ResizeObserver(() => {
      const b = tiles[ui.selected]
      if (deck.isConnected && b) centerTile(tiles, deck, ui.selected)
    })
    resizeTray.observe(deck)
    select(ui.selected)
  }
  function proof(p, direction) {
    const k = p.k,
      t = P[k],
      trial = job.data.trials[k],
      plan = tilePlan(k)
    const pages =
      plan.count === 1
        ? '1 A4 sheet'
        : plan.count +
          ' A4 sheets · ' +
          plan.rows +
          (plan.rows === 1 ? ' row × ' : ' rows × ') +
          plan.cols +
          (plan.cols === 1 ? ' column' : ' columns')
    get('heading').innerHTML = productHead(p, ui.selected, job.pieces.length)
    get('proof').innerHTML =
      productStage(p) +
      `
     <div id="v-trial" class="r-proof" hidden>
     <h3>Full-size pattern</h3>
     <p>${fmt(t.W)} × ${fmt(t.H)} cm flat &nbsp; · &nbsp; ${pages}</p>
     <label class="v-check"><input id="v-ink" type="checkbox" ${ui.ink ? 'checked' : ''}>Include the banner artwork</label>
     <button id="v-pattern" class="v-primary" ${job.preflight.clear ? '' : 'disabled'}>${icon('download')} Download A4 pattern</button>
     <p class="v-small">Print at 100% with scaling off.${plan.count > 1 ? ' Align the crosses with an 8 mm overlap.' : ''}</p>
     <div class="v-divider"></div>
     <div class="v-line"><h3>Material trial</h3><span id="v-verdict"></span></div>
     <div class="v-fields"><label>Test material<select id="v-stock">${materials.map((v) => `<option ${v === trial.stock ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
     <label>50 mm line reads<input type="number" inputmode="decimal" min="0" max="200" step=".1" id="v-length" placeholder="mm" value="${trial.length}"/></label></div>
     <p id="v-scale" aria-live="polite"></p>
     <div class="v-list">${tasks(k)
       .map(
         (line, i) =>
           `<label class="v-check"><input data-test="${i}" type="checkbox" ${trial.checks[i] ? 'checked' : ''}>${line}</label>`,
       )
       .join('')}</div>
     <div class="v-small" id="v-scope"></div></div>`
    const more = get('trial')
    more.hidden = !ui.proof
    get('try').setAttribute('aria-expanded', !!ui.proof)
    get('try').onclick = () => {
      ui.proof = more.hidden
      more.hidden = !ui.proof
      get('try').setAttribute('aria-expanded', ui.proof)
      if (ui.proof) {
        enter(more)
        more.scrollIntoView?.({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' })
      }
    }
    turntable(get('product'), get('resetView'), p, job, direction)
    if (direction) {
      enter(get('heading'), direction)
      enter(get('product'), direction)
    }
    get('fold').onclick = () => leave(() => routes.fold(job.scan, ui.selected))
    get('ink').onchange = (e) => (ui.ink = e.target.checked)
    get('pattern').onclick = async (e) => {
      const btn = e.currentTarget,
        old = btn.innerHTML,
        ink = ui.ink
      btn.disabled = true
      btn.textContent = 'Preparing PDF…'
      try {
        const hi = ink && job.renderCrop ? await job.renderCrop(p) : null
        if (btn.isConnected) {
          file(
            'Refold-' + kinds[k].replaceAll(' ', '-') + '-' + (ui.selected + 1) + '.pdf',
            patternPDF(job, p, ink, hi),
          )
          toast('A4 pattern ready · Print at 100% scale')
        }
      } catch {
        toast('Could not prepare the pattern. Try again with artwork off.')
      } finally {
        btn.disabled = false
        btn.innerHTML = old
      }
    }
    const list = Array.from(host.querySelectorAll('[data-test]'))
    function status() {
      const ok = calibrated(trial),
        valid = trial.stock !== materials[0] && ok
      const verdict = get('verdict'),
        count = trial.checks.filter(Boolean).length
      verdict.textContent = tested(trial) ? 'Trial passed' : count + ' of 3 checked'
      verdict.classList.toggle('v-good', tested(trial))
      get('scale').textContent =
        trial.length === ''
          ? 'Measure the line on the printed test sheet.'
          : !ok
            ? 'Scale outside 49.5–50.5 mm. Reprint at actual size before testing.'
            : !valid
              ? 'Choose the material you tested.'
              : 'Scale within 0.5 mm. Test the actual material.'
      get('scale').classList.toggle('v-warning', !ok && trial.length !== '')
      list.forEach((b, i) => {
        b.disabled = !valid
        b.checked = trial.checks[i]
      })
      get('scope').textContent =
        'This test covers the ' +
        kinds[k].toLowerCase() +
        ' pattern on this material. ' +
        (job.scan
          ? 'Use Save project in recovery to keep your results.'
          : 'Results stay with this design.')
    }
    get('stock').onchange = (e) => {
      trial.stock = e.target.value
      trial.checks.fill(false)
      changed()
      status()
    }
    get('length').oninput = (e) => {
      trial.length =
        e.target.value === '' || +e.target.value < 0 || +e.target.value > 200 ? '' : +e.target.value
      if (!calibrated(trial)) trial.checks.fill(false)
      changed()
      status()
    }
    list.forEach(
      (b, i) =>
        (b.onchange = () => {
          trial.checks[i] = b.checked
          changed()
          status()
        }),
    )
    status()
  }
  return {
    open,
    reset: () => {
      revision++
      host.hidden = true
    },
  }
}
