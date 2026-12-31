import { bindEditor, editTargets } from './studio/editing.js'
import { installMotion, enter, reduced } from './studio/motion.js'
import { createWorkshop } from './production/workshop.js'
import { mountRecovery } from './recover/workspace.js'
import { icon, $, toast } from './studio/dom.js'
import { eventArt, artRaster, copySamples } from './core/art.js'
import { svg, use } from './core/svg.js'
import { projectHistory, example } from './core/history.js'
import { trialSvg } from './core/print.js'
import { stats } from './core/patterns.js'
import { optimise } from './core/planner.js'
import { designPanel } from './studio/design.js'
import { controls, cutSheet, enableDrag } from './studio/cuts.js'
import { gallery, fillThumbs } from './studio/gallery.js'
import { compare } from './studio/choices.js'
import { createPlayer } from './studio/player.js'
import { help, exportsDialog } from './studio/export.js'

let storage
try {
  storage = window.localStorage
} catch {}
installMotion()
const editPanel = bindEditor()
const project = projectHistory(storage)
let S = project.copy(),
  mode = 'banner',
  id = S.pieces[0]?.id,
  tex = null,
  samples = null,
  revision = 0,
  delay,
  expanded = false
const selected = () => S.pieces.find((p) => p.id === id) || S.pieces[0]
const select = (value) => {
  id = value
}
const player = createPlayer(
  (value) => {
    select(value)
    go('fold')
  },
  () => go('plan'),
  save,
)
const ctx = { selected, repack, save, refresh, go, apply, select, updateMaster }
function badge(ok) {
  $('saved').textContent = ok ? 'Saved locally' : 'Session only'
  $('undo').disabled = !project.canUndo
  $('redo').disabled = !project.canRedo
}
function save() {
  badge(project.save(S))
}
function repack() {
  optimise(S, samples)
}
function apply(data) {
  S = data
  save()
  go('plan', true)
}
function updateMaster() {
  $('master').innerHTML = '<defs><g id="printArt">' + eventArt(S) + '</g></defs>'
}
function art() {
  updateMaster()
  tex = null
  samples = null
  clearTimeout(delay)
  const generation = ++revision
  delay = setTimeout(async () => {
    const ratio = S.W / S.H,
      side = 2048
    const next = await artRaster(
      S,
      Math.max(280, Math.round(side * Math.min(1, ratio))),
      Math.max(180, Math.round(side / Math.max(1, ratio))),
    )
    if (generation !== revision) return
    if (!next) {
      toast('Image decoding failed. Showing the folds on plain stock.')
      tex = {
        W: S.W,
        H: S.H,
        w: 2,
        h: 2,
        data: new Uint8Array([15, 102, 90, 255, 15, 102, 90, 255, 70, 145, 122, 255, 70, 145, 122, 255]),
      }
    } else {
      tex = next
      samples = copySamples(next)
    }
    if (mode === 'fold') player.ready(tex)
    else fillThumbs(S, tex)
  }, 45)
}
function size() {
  if (mode === 'fold') {
    player.draw()
    return
  }
  const sheet = $('sheet')
  if (!sheet) return
  const area = $('board').getBoundingClientRect(),
    w = area.width * 0.919,
    h = area.height * 0.9
  sheet.style.width = Math.max(1, Math.min(w, (h * S.W) / S.H)) + 'px'
}
function go(next, redraw = false) {
  if (next === 'fold' && !selected()) {
    next = 'plan'
    toast('Add a product first.')
  }
  const changedMode = mode !== next
  const direction = Math.sign(
    ['banner', 'plan', 'fold'].indexOf(next) - ['banner', 'plan', 'fold'].indexOf(mode),
  )
  player.unmount()
  if (expanded && mode !== next) $('expand').click()
  mode = next
  document.body.dataset.mode = mode
  for (let name of ['banner', 'plan', 'fold']) {
    $(name).classList.toggle('active', name === mode)
    $(name).setAttribute('aria-pressed', String(name === mode))
  }
  $('designPanel').hidden = mode !== 'banner'
  $('productPanel').hidden = mode !== 'plan'
  $('how').hidden = mode !== 'fold'
  $('gallery').hidden = mode === 'fold'
  $('compare').hidden = mode === 'fold'
  $('photoMenu').hidden = mode === 'fold'
  $('openTools').textContent = { banner: 'Edit banner', plan: 'Products', fold: 'Assembly' }[mode]
  if (mode === 'banner') designPanel(S, ctx)
  $('tools').scrollTop = 0
  refresh(redraw)
  if (changedMode || redraw) {
    enter($({ banner: 'designPanel', plan: 'productPanel', fold: 'how' }[mode]), direction)
    enter($('board'), direction)
    enter($('bar'), direction, 35)
  }
  if (innerWidth <= 780) window.scrollTo(0, 0)
}
function refresh(redraw = false) {
  if (redraw) art()
  if (mode === 'fold') {
    player.mount(S, selected(), tex)
    return
  }
  const plan = mode === 'plan',
    a = stats(S),
    missing = a.qty - S.pieces.length
  $('doc').textContent = plan
    ? 'Cut plan · ' + S.W + ' × ' + S.H + ' cm'
    : (S.name || 'Untitled') + ' · ' + S.W + ' × ' + S.H + ' cm'
  if (plan) controls(S, ctx)
  $('board').innerHTML =
    '<div id="sheet">' +
    svg(
      '0 0 ' + S.W + ' ' + S.H,
      plan ? cutSheet(S, selected()) : use(),
      'id="sheetSvg" aria-label="Banner artwork"',
    ) +
    '</div>'
  if (plan) enableDrag(S, ctx)
  else editTargets(S, editPanel)
  size()
  let note = plan
    ? '<span class="key">━ Cut &nbsp; <b style="color:#b72631">━</b> Slot &nbsp; <b style="color:#0066ad">┄</b> Fold' +
      (S.pieces.some((p) => p.k === 1) ? ' &nbsp; <b style="color:#8b3aa8">···</b> Sew' : '') +
      '</span>'
    : missing
      ? missing + (missing === 1 ? ' requested piece doesn’t fit.' : ' requested pieces don’t fit.')
      : S.pieces.length
        ? 'Select text to edit it, or a product to see it fold.'
        : 'Choose products in Cut plan to get started.'
  $('bar').innerHTML =
    '<div class="actionline"><span>' +
    note +
    '</span><button class="primary" id="next">' +
    icon(plan ? 'play' : 'cut') +
    (plan ? 'Preview fold' : 'Plan cuts') +
    '</button></div>'
  $('next').disabled = plan && !selected()
  $('next').onclick = () => go(plan ? 'fold' : 'plan')
  gallery(S, tex, mode, selected(), (piece) => {
    id = piece
    if (!plan) {
      go('fold')
      return
    }
    refresh()
    if (innerWidth <= 780) {
      $('board').scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' })
    }
  })
}
document.querySelectorAll('[data-ico]').forEach((el) => {
  el.insertAdjacentHTML('afterbegin', icon(el.dataset.ico))
  if (el.title) el.setAttribute('aria-label', el.title)
})
for (let m of ['banner', 'plan', 'fold']) $(m).onclick = () => go(m)
$('undo').onclick = () => {
  S = project.undo()
  badge(project.write())
  go(mode, true)
}
$('redo').onclick = () => {
  S = project.redo()
  badge(project.write())
  go(mode, true)
}
$('compare').onclick = () => compare(S, apply)
$('guide').onclick = () => {
  player.pause()
  help(() => {
    S = example()
    save()
    go('banner', true)
  })
}
$('export').onclick = () => {
  player.pause()
  exportsDialog(S, mode, selected)
}
$('openTools').onclick = () => {
  player.pause()
  if (expanded) $('expand').click()
  $('tools').scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' })
}
$('backToCanvas').onclick = () => window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' })
$('expand').onclick = () => {
  expanded = document.body.classList.toggle('wide')
  $('expand').innerHTML = icon(expanded ? 'shrink' : 'expand')
  $('expand').title = expanded ? 'Restore panels' : 'Expand workspace'
  $('expand').setAttribute('aria-label', $('expand').title)
  size()
}
window.addEventListener('keydown', (e) => {
  if (!$('production').hidden || $('modal').open || !$('rfstudio').hidden) return
  if (e.key === 'Escape' && expanded) $('expand').click()
  if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault()
    $(e.shiftKey ? 'redo' : 'undo').click()
  }
  if (mode === 'fold' && e.code === 'Space' && e.target.tagName !== 'BUTTON') {
    e.preventDefault()
    player.toggle()
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) player.pause()
})
window.addEventListener('beforeprint', () => {
  if ($('production').hidden && $('rfstudio').hidden && !$('paper').innerHTML.trim()) {
    const p = mode === 'banner' ? S.pieces.find((p) => p.k === 3) || selected() : selected()
    if (p) $('paper').innerHTML = trialSvg(S, p)
  }
})
window.addEventListener('afterprint', () => {
  $('paper').innerHTML = ''
})
new ResizeObserver(size).observe($('board'))
badge(project.write())
function openDesign() {
  $('rfstudio').hidden = true
  $('designStudio').hidden = false
  enter($('gallery'))
  go(mode, true)
  if (window.scrollY) window.scrollTo(0, 0)
}
const recover = mountRecovery(openDesign, enterScanWorkshop, () => enterDesignWorkshop(true))
const workshop = createWorkshop({
  design: (index) => {
    if (index >= 0 && S.pieces[index]) id = S.pieces[index].id
    mode = 'banner'
    editPanel(0)
    openDesign()
  },
  recover: () => openScan(),
  layout: (scan, i) => resumePiece(scan, i, false),
  fold: (scan, i) => resumePiece(scan, i, true),
})
function resumePiece(scan, i, fold) {
  if (scan) {
    $('designStudio').hidden = true
    $('rfstudio').hidden = false
    recover.piece(i, fold)
  } else {
    mode = fold ? 'fold' : 'plan'
    id = S.pieces[i]?.id
    openDesign()
  }
}
function enterScanWorkshop(state) {
  $('rfstudio').hidden = $('designStudio').hidden = true
  workshop.open(
    state,
    true,
    () => state.flat,
    (d) => {
      state.production = d
    },
    state.selected,
  )
}
function enterDesignWorkshop(first = false) {
  player.unmount()
  if (expanded) $('expand').click()
  $('rfstudio').hidden = $('designStudio').hidden = true
  const r = S.W / S.H
  workshop.open(
    S,
    false,
    () => artRaster(S, Math.round(2048 * Math.min(1, r)), Math.round(2048 / Math.max(1, r))),
    (d) => {
      S.production = JSON.parse(JSON.stringify(d))
      save()
    },
    first ? -1 : S.pieces.indexOf(selected()),
  )
}
$('openWorkshop').onclick = () => enterDesignWorkshop()
function openScan(pixels) {
  player.unmount()
  if (expanded) $('expand').click()
  $('designStudio').hidden = true
  $('rfstudio').hidden = false
  recover.resume(pixels)
  enter($('rfstudio'))
  if (window.scrollY) window.scrollTo(0, 0)
}
$('returnToScan').onclick = () => openScan()
$('scanDesign').onclick = async () => {
  const transfer = async () => {
    const ratio = S.W / S.H
    const pixels = await artRaster(
      S,
      Math.round(2048 * Math.min(1, ratio)),
      Math.round(2048 / Math.max(1, ratio)),
    )
    if (pixels) openScan({ ...pixels, qty: S.q.map((v) => Math.min(v, 8)) })
    else toast('Unable to render this artwork.')
  }
  if (recover.custom()) {
    const modal = $('modal')
    modal.innerHTML =
      '<h2>Replace your recovery photo?</h2><p>The current recovery plan will be replaced with this design. Save the recovery project first if you want to keep it.</p><div class="row"><button id="cancelUse" class="line">Cancel</button><button id="acceptUse" class="primary">Use this design</button></div>'
    $('cancelUse').onclick = () => modal.close()
    $('acceptUse').onclick = () => {
      modal.close()
      transfer()
    }
    modal.showModal()
  } else await transfer()
}
if (location.hash === '#design') openDesign()
else if (location.hash === '#recover') openScan()
else enterDesignWorkshop(true)
