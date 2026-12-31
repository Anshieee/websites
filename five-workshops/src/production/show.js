import { enter } from '../studio/motion.js'
import { wasteMap } from './waste.js'
import { kg, massSource } from './material.js'
import { drawMap } from './map.js'
import { makeRenderer } from '../fold/gpu.js'
import { projectModel } from '../fold/software.js'
import { guidedOrbit } from '../fold/camera.js'
import { activeIndex, duration, stages } from '../fold/sequence.js'
import { detail, detailGraphic } from '../fold/details.js'
import { productPreview, pickup } from '../recover/player.js'
import { kinds, P } from '../core/patterns.js'
import { esc, phase } from '../core/math.js'
import { icon } from '../studio/dom.js'
import { impact, percent, m2, pcs, typeList, money } from './batch.js'

const stagesUI = ['Banner', 'Cut plan', 'Assembly', 'Products', 'Waste map', 'Impact']
const tag = (key, text, svg) =>
  '<button data-control="' +
  key +
  '" aria-label="' +
  text +
  '" title="' +
  text +
  '">' +
  icon(svg, 19) +
  '</button>'
export function present(host, job, index, close, recorded = false) {
  const a = impact(job),
    endTotals = impact(job, recorded),
    p = job.pieces[index],
    k = p.k
  const output = recorded ? 'Recorded' : 'Planned'
  const previousOffcuts = job.data.prior ? a.total - job.data.prior[0] - job.data.prior[1] : 0
  const delta =
    !recorded && previousOffcuts > a.other
      ? percent(previousOffcuts - a.other, previousOffcuts) +
        ' less offcut area than the previous layout.'
      : ''
  const estimate = endTotals.complete
    ? (endTotals.selling ? 'Estimated resale margin' : 'Estimated net savings') +
      ' · ' +
      money(job.data.currency, endTotals.net)
    : ''
  const products = endTotals.count === 1 ? 'product' : 'products'
  const types = typeList(job)
  const span = duration(k),
    begin = [0, 3600, 8100, 8100 + 2200 + span, 8100 + 2200 + span + 5600, 8100 + 2200 + span + 10800]
  const end = begin[5] + 6100
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  let time = 0,
    playing = false,
    raf = 0,
    last = 0,
    step = -1,
    previous = -1,
    renderer,
    done = false,
    ready = false
  host.innerHTML =
    '<div class="v-show"><div class="v-showhead"><b>Refold</b><span>' +
    esc(job.title) +
    '</span>' +
    tag('screen', 'Toggle fullscreen', 'expand') +
    '<button data-control="close">' +
    icon('close') +
    ' Exit</button></div>' +
    '<div class="v-theatre"><div class="v-scene"><canvas data-part="map" aria-label="The complete banner and its cuts"></canvas><canvas data-part="model" aria-label="Live folding animation" hidden></canvas><div data-part="lens" hidden></div></div>' +
    '<div data-part="gallery" hidden>' +
    types
      .map(
        (kind) =>
          '<div><canvas width="440" height="340" aria-label="' +
          kinds[kind] +
          '"></canvas><b>' +
          pcs(kind, a.qty[kind]) +
          '</b></div>',
      )
      .join('') +
    '</div>' +
    '<div data-part="end" hidden><h2>' +
    endTotals.count +
    ' ' +
    products +
    (output === 'Planned' ? ' planned' : ' recorded') +
    ' from one banner</h2><div class="v-endblocks">' +
    [
      [endTotals.product, 'Functional products'],
      [endTotals.signage, 'Souvenir poster'],
      [endTotals.other, recorded ? 'Unaccounted' : 'Offcuts & allowance'],
    ]
      .map(
        ([v, label]) =>
          '<div><strong>' +
          percent(v, a.total) +
          '</strong><b>' +
          label +
          '</b><span>' +
          m2(v) +
          (a.mass ? ' · ≈ ' + kg((v / a.total) * a.mass) : '') +
          '</span></div>',
      )
      .join('') +
    '</div>' +
    '<p>' +
    output +
    ' product area equals ' +
    endTotals.sheets.toFixed(1) +
    ' A4 sheets.</p>' +
    (endTotals.mass
      ? '<p>Estimated reuse · <b>' +
        kg(endTotals.usedKg) +
        '</b>' +
        (endTotals.signage ? ' including the poster' : '') +
        '</p>'
      : '') +
    (delta ? '<p>' + delta + '</p>' : '') +
    '</div></div>' +
    '<div class="v-shownote" aria-live="polite"></div>' +
    '<div class="v-chapters">' +
    stagesUI.map((s, i) => '<button data-slide="' + i + '">' + s + '</button>').join('') +
    '</div>' +
    '<div class="v-playbar">' +
    tag('prev', 'Previous scene', 'prev') +
    tag('play', 'Play', 'play') +
    tag('next', 'Next scene', 'next') +
    '<input aria-label="Presentation position" type="range" value="0" min="0" max="' +
    end +
    '" step="1"><span></span><select aria-label="Presentation speed"><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option></select></div></div>'
  const root = host.firstElementChild,
    get = (q) => root.querySelector(q),
    part = (id) => get('[data-part="' + id + '"]'),
    control = (id) => get('[data-control="' + id + '"]')
  const map = part('map'),
    gallery = part('gallery'),
    outro = part('end'),
    scene = get('.v-scene'),
    lens = part('lens'),
    scrub = get('input')
  let model = part('model')
  const texture = { ...job.flat, W: job.W, H: job.H }
  try {
    renderer = makeRenderer(model)
  } catch {
    const fresh = model.cloneNode(false)
    model.replaceWith(fresh)
    model = fresh
  }
  const w = renderer ? 1600 : 860,
    h = renderer ? 900 : 484
  map.width = model.width = w
  map.height = model.height = h
  const screen = () => {
    if (document.fullscreenElement === root) document.exitFullscreen?.().catch(() => {})
    else if (root.requestFullscreen)
      root.requestFullscreen().catch(() => {
        control('screen').hidden = true
      })
  }
  if (!root.requestFullscreen || !document.fullscreenEnabled) control('screen').hidden = true
  control('screen').onclick = screen
  function paint() {
    const i = begin.reduce((n, t, j) => (time >= t ? j : n), 0)
    const delta = time - begin[i]
    const t = Math.max(0, Math.min(1, (delta - 2200) / span)),
      contact = delta < 2200 ? -1 : activeIndex(k, t)
    if (i !== step) {
      const dir = Math.sign(i - step)
      previous = -2
      step = i
      for (const b of root.querySelectorAll('[data-slide]'))
        b.setAttribute('aria-pressed', +b.dataset.slide === i)
      root.dataset.scene = i
      scene.hidden = i === 3 || i === 5
      gallery.hidden = i !== 3
      outro.hidden = i !== 5
      model.hidden = i !== 2
      map.hidden = i === 3 || i === 5
      map.style.opacity = '1'
      lens.hidden = true
      control('prev').disabled = i === 0
      control('next').disabled = i === 5
      enter(get('.v-shownote'), dir)
      if (i === 3 || i === 5) {
        const group = i === 3 ? gallery : outro
        enter(group, dir)
        const cards = i === 3 ? [...gallery.children] : [...outro.querySelectorAll('.v-endblocks > div')]
        cards.forEach((card, n) => enter(card, 0, 65 * n))
      } else if (i === 4 || i === 0) enter(scene, dir)
      if (i === 0) drawMap(map, job, index, 0)
      if (i === 2) drawMap(map, job, index, 1, true)
      if (i === 3 && !ready) {
        ready = true
        Array.from(gallery.querySelectorAll('canvas')).forEach((c, n) => {
          const sample = types[n] === p.k ? p : job.pieces.find((v) => v.k === types[n])
          productPreview(c, sample, job)
        })
      }
      get('.v-shownote').textContent = [
        job.title + '  ·  ' + job.W + ' × ' + job.H + ' cm',
        a.count +
          (a.count === 1 ? ' pattern' : ' patterns') +
          (job.poster ? ' and a souvenir poster' : '') +
          ' on the same print',
        '',
        a.count +
          (a.count === 1 ? ' planned piece across ' : ' planned pieces across ') +
          types.length +
          ' product ' +
          (types.length === 1 ? 'type' : 'types'),
        'Plan · ' +
          percent(a.product, a.total) +
          ' products' +
          (a.signage ? '  ·  ' + percent(a.signage, a.total) + ' poster' : '') +
          '  ·  ' +
          percent(a.other, a.total) +
          ' offcuts',
        output +
          ' recovery  ·  ' +
          (estimate || m2(a.total) + ' banner') +
          (a.mass ? '  ·  ' + massSource(job.data) : ''),
      ][i]
    }
    if (i === 4) wasteMap(map, job, -1, phase(delta, 0, 850))
    if (i === 1) {
      const u = phase(delta, 0, 1900)
      drawMap(map, job, index, 0.05 + 0.95 * u, true)
    }
    if (i === 2) {
      const u = Math.min(1, delta / 2200)
      map.style.opacity = 1 - phase(u, 0.05, 0.55)
      const pose = guidedOrbit()
      if (u < 1) pose.lift = pickup(job, p, false, u, w, h)
      if (renderer) renderer.draw(p, t, texture, pose, job.stock)
      else
        model
          .getContext('2d')
          .putImageData(new ImageData(projectModel(p, t, texture, w, h, pose, job.stock), w, h), 0, 0)
      if (previous !== contact) {
        previous = contact
        get('.v-shownote').textContent =
          kinds[k] + '  ·  ' + (contact < 0 ? 'Turn the print face down' : stages(k)[contact][2])
      }
      const info = detail(P[k], t, job.stock.mm)
      lens.hidden = !info
      if (info) {
        lens.style.opacity = info.opacity
        lens.innerHTML =
          '<b>' +
          info.title +
          ' &nbsp; · &nbsp; ' +
          info.value +
          '</b>' +
          detailGraphic(info) +
          '<div>' +
          info.key.join(' &nbsp; / &nbsp; ') +
          '</div>'
      }
    }
    scrub.value = time
    get('.v-playbar span').textContent = Math.round(time / 1000) + ' / ' + Math.round(end / 1000) + ' s'
  }
  function play(value) {
    cancelAnimationFrame(raf)
    playing = value
    const label = value ? 'Pause' : time >= end ? 'Replay' : 'Play'
    control('play').innerHTML = icon(value ? 'pause' : time >= end ? 'reset' : 'play', 19)
    control('play').setAttribute('aria-label', label)
    control('play').title = label
    if (value) {
      if (time >= end) time = 0
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
  }
  function tick(now) {
    if (!playing || done) return
    time = Math.min(end, time + Math.min(100, now - last) * Number(get('select').value))
    last = now
    paint()
    if (time >= end) play(false)
    else raf = requestAnimationFrame(tick)
  }
  function move(i) {
    const n = Math.max(0, Math.min(5, i))
    time = begin[n] + (n === 1 ? 2000 : n === 4 ? 1050 : 0)
    paint()
    if (!playing) play(false)
  }
  function finish() {
    if (done) return
    done = true
    play(false)
    document.removeEventListener('keydown', key, true)
    document.removeEventListener('visibilitychange', visibility)
    if (document.fullscreenElement === root) document.exitFullscreen().catch(() => {})
    renderer?.dispose()
    close()
  }
  function key(e) {
    if (e.key === 'Escape') {
      e.preventDefault()
      finish()
      return
    }
    if (e.target.tagName === 'SELECT' || (e.target.tagName === 'INPUT' && e.key !== ' ')) return
    if (e.key === ' ') {
      e.preventDefault()
      play(!playing)
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      move(step + 1)
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      move(step - 1)
    }
  }
  function visibility() {
    if (document.hidden) play(false)
  }
  document.addEventListener('visibilitychange', visibility)
  document.addEventListener('keydown', key, true)
  control('close').onclick = finish
  control('play').onclick = () => play(!playing)
  control('prev').onclick = () => move(step - 1)
  control('next').onclick = () => move(step + 1)
  scrub.oninput = () => {
    time = +scrub.value
    play(false)
    paint()
  }
  for (const b of root.querySelectorAll('[data-slide]')) b.onclick = () => move(+b.dataset.slide)
  paint()
  play(!reduced)
  if (document.fullscreenEnabled && !document.getElementById('refold-embedded')) screen()
}
