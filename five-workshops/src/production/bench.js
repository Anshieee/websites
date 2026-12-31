import { impact, percent, m2 } from './batch.js'
import { icon, dialog } from '../studio/dom.js'
import { P, kinds } from '../core/patterns.js'
import { materialFields } from './material.js'
import { drawMap } from './map.js'
import { wasteMap } from './waste.js'
import { productPreview } from '../recover/player.js'
import { enter, reveal } from '../studio/motion.js'

export function bench(job, previous) {
  const pre = job.preflight,
    count = job.pieces.length
  const a = impact(job)
  const checked = pre.clear && !pre.missing
  const status = !pre.clear ? 'Check layout' : pre.missing ? pre.missing + ' unplaced' : 'Layout checked'
  return `<div class="workbench">
    <div class="stage-lead"><h2>One banner. <em>${count===1?'One product':count+' products'}.</em></h2><p>${percent(a.used,a.total)} planned reuse${job.poster?' including the poster':''}</p></div>
    <div class="bench-left">
      <section class="v-card v-layout bench-board" aria-label="Banner preview">
        <div class="v-line map-head">
          <div class="v-switch" role="group" aria-label="Banner view">
            <button id="v-art">${icon('photo', 16)} Artwork</button>
            <button id="v-cuts">${icon('cut', 16)} Cut plan</button>
            <button id="v-waste">${icon('pie', 16)} Waste map</button>
          </div>
          <div class="map-actions">
            <button class="v-status ${checked ? '' : 'is-warning'}" id="v-checks" aria-label="${status}. View production checks" title="Production checks">${icon(checked ? 'tick' : 'flag', 16)}<span>${status}</span></button>
            <button id="v-inspect" aria-label="Enlarge banner" title="Enlarge banner">${icon('expand', 17)}</button>
          </div>
        </div>
        <div class="v-mapbox">
          <div class="map-frame" style="--aspect:${job.W / job.H}">
            <div class="gauge" aria-hidden="true"><span>0</span><span>${job.W / 2}</span><span>${job.W} cm</span></div>
            <div class="side-gauge" aria-hidden="true">${job.H} cm</div>
            <canvas id="v-map" aria-label="Choose a numbered cut to preview a product"></canvas>
            <svg viewBox="0 0 ${job.W} ${job.H}" preserveAspectRatio="none" class="map-trace" aria-hidden="true"><polygon vector-effect="non-scaling-stroke" /></svg>
            <span hidden class="map-label" aria-hidden="true"></span>
          </div>
        </div>
        <div class="v-line v-legend"><span id="v-key"></span>
          <button id="v-layout">${icon('move', 16)} ${count ? 'Edit cuts' : 'Add products'}</button>
        </div>
      </section>
      <section class="product-group" aria-label="Choose a product" ${count ? '' : 'hidden'}>
        <div class="v-pickhead"><h2>Products <span>${count}</span></h2>
        <span class="pick-help">${icon('pointer', 16)} Choose a product or a numbered cut</span></div>
        <div id="v-pieces" role="group" aria-label="Products">${job.pieces.map((p, i) => `<button data-index="${i}" aria-label="Piece ${i + 1}, ${kinds[p.k]}, ${P[p.k].fw} by ${P[p.k].fh} centimetres" style="--delay:${Math.min(i, 6) * 36}ms"><canvas width="264" height="174" aria-hidden="true"></canvas><i>${i + 1}</i><b>${kinds[p.k]}</b><span>${P[p.k].fw} × ${P[p.k].fh} cm</span></button>`).join('')}</div>
      </section>
    </div>
    <div class="bench-right">
      <section class="v-card product-showcase" aria-label="Product preview">
        <div class="v-line piece-heading" ${count ? '' : 'hidden'}>
          <div id="v-heading" aria-live="polite" aria-atomic="true"></div>
          <div class="pick-steps"><button id="v-prev" aria-label="Previous product">${icon('left', 17)}</button><button id="v-next" aria-label="Next product">${icon('right', 17)}</button></div>
        </div>
        <div class="v-proof" id="v-proof"></div>
      </section>
      <section class="v-card reuse-panel">
        <div class="v-line"><h2>Material reuse</h2><button class="r-quiet" id="v-tally">${icon('chart', 16)} View impact</button></div>
        <div class="allocation"><div><strong>${percent(a.used,a.total)}</strong><span>Planned reuse</span></div><div><strong>${m2(a.used)}</strong><span>Of ${m2(a.total)} total</span></div>
        <div class="meter"><div>${[a.product,a.signage,a.other].map((v,i)=>`<i class="r-c${i}" style="width:${percent(v,a.total)}"></i>`).join('')}</div>
        <div>${[a.product,a.signage,a.other].map((v,i)=>`<span><i class="r-c${i}"></i>${['Products','Poster','Offcuts'][i]} <b>${percent(v,a.total)}</b></span>`).join('')}</div></div></div>
        <div id="v-balance" aria-live="polite"></div>
        <div class="reuse-actions">
          <button id="v-opt" ${pre.clear ? '' : 'disabled'}>${icon('auto', 17)} Fit more products</button>
          <button id="v-weigh" aria-expanded="false" aria-controls="v-weight">${icon('weight', 17)} Weight</button>
        </div>
        <div id="v-weight" class="material-entry" hidden>${materialFields(job.data)}</div>
        ${previous ? '<button class="r-undo" id="v-restore">' + icon('undo', 15) + ' Undo layout change</button>' : ''}
      </section>
    </div>
  </div>`
}

export function productHead(p, index, count) {
  return `<div class="product-name"><span role="img" aria-label="Piece ${index + 1} of ${count}">${index + 1}</span><h2>${kinds[p.k]}</h2></div>
  <div class="product-size">${P[p.k].fw} × ${P[p.k].fh} cm</div>`
}

export function productStage(p) {
  return `<div class="model-stage">
    <canvas id="v-product" tabindex="0" role="img" aria-label="Folded ${kinds[p.k]}. Drag or use the arrow keys to rotate. Home resets the view." width="600" height="300"></canvas>
    <button id="v-resetView" title="Reset view" aria-label="Reset preview angle">${icon('reset', 16)}</button>
    <span class="rotate-note">${icon('rotate', 17)} Drag to rotate</span>
  </div>
  <div class="model-actions">
    <button class="v-primary" id="v-fold">${icon('box', 18)} Fold in 3D</button>
    <button id="v-try" aria-controls="v-trial" aria-expanded="false">${icon('print', 17)} Print &amp; test</button>
  </div>`
}

// A voluntary walkthrough using this project's own artwork, layout and selected piece.
export function quickStart(job, ui, actions) {
  const n = job.pieces.length,
    i = ui.selected
  const pages = [
    [
      'Start with your banner',
      job.scan
        ? 'Check the photo and dimensions of your banner before laying out the cuts.'
        : 'Change the event details, dimensions and colours. If you already have a printed banner, import a photo instead.',
      job.scan ? 'Edit photo' : 'Edit banner',
      job.scan ? 'recover' : 'edit',
    ],
    [
      'Choose what to make',
      'Set quantities for each product. The cut plan arranges the pieces around the event details. You can drag a piece to move it.',
      'Edit cut plan',
      'layout',
    ],
    ...(n
      ? [
          [
            'See a piece take shape',
            `Piece ${i + 1} becomes a ${kinds[job.pieces[i].k].toLowerCase()}. Select a number on the banner to change products, then follow the 3D folding steps.`,
            'Fold in 3D',
            'fold',
          ],
        ]
      : []),
    [
      'Use more of the sheet',
      'The striped areas are offcuts. Compare a layout that fits extra products, or open Impact to record what you actually made.',
      'View impact',
      'impact',
    ],
    ...(job.preflight.clear
      ? [
          [
            'Test before cutting',
            'Print an A4 pattern at actual size. Check the 50 mm line, make a test piece, then export the full-size cutting guides.',
            'Print & export',
            'svg',
          ],
        ]
      : []),
  ]
  const modal = dialog(
    'Quick start',
    `<div class="howto">
    <div class="how-art"><canvas aria-hidden="true"></canvas></div>
    <div class="how-copy" aria-live="polite"><h3></h3><p></p></div>
    <div class="how-actions"><button class="mint" id="how-go"></button><button id="how-import">Import photo</button></div>
    <div class="how-nav"><button id="how-prev" class="line">Back</button><span></span><button id="how-next" class="primary">Next</button></div>
    </div>`,
  )
  const q = (s) => modal.querySelector(s),
    canvas = q('canvas')
  let step = -1
  function show(k) {
    const dir = Math.sign(k - step),
      [title, text, action, key] = pages[k]
    const draw = () => {
      const fold = key === 'fold'
      canvas.width = fold ? 560 : Math.round((job.W * 1000) / Math.max(job.W, job.H))
      canvas.height = fold ? 320 : Math.round((job.H * 1000) / Math.max(job.W, job.H))
      if (fold) productPreview(canvas, job.pieces[i], job)
      else if (key === 'impact') wasteMap(canvas, job, i)
      else drawMap(canvas, job, i, k === 0 ? 0 : 1)
    }
    if (step === -1) draw()
    else reveal(canvas, draw, dir)
    step = k
    q('.how-copy h3').textContent = title
    q('.how-copy p').textContent = text
    enter(q('.how-copy'), dir)
    q('#how-go').textContent = action
    q('#how-go').onclick = () => {
      modal.close()
      actions(key)
    }
    q('#how-import').hidden = k !== 0 || job.scan
    q('#how-import').onclick = () => {
      modal.close()
      actions('recover')
    }
    q('.how-nav span').textContent = `${k + 1} of ${pages.length}`
    q('#how-prev').disabled = !k
    q('#how-next').textContent = k === pages.length - 1 ? 'Done' : 'Next'
  }
  q('#how-prev').onclick = () => show(step - 1)
  q('#how-next').onclick = () => (step === pages.length - 1 ? modal.close() : show(step + 1))
  show(0)
}
