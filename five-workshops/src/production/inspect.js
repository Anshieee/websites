import { icon, dialog } from '../studio/dom.js'
import { kinds } from '../core/patterns.js'
import { esc } from '../core/math.js'
import { selectAt } from './map.js'

// The large view reuses the same rendered pixels, hit-testing and selection.
export function inspectPlan(canvas, job, view, selected, select) {
  const label = { cuts: 'Cut plan', art: 'Artwork', waste: 'Waste map' }[view]
  const modal = dialog(
    esc(job.title),
    `<div class="zoom-tools"><span>${label} · ${job.W} × ${job.H} cm</span>
 <div><button id="z-out" aria-label="Zoom out">${icon('minus')}</button><button id="z-fit" title="Fit to view">100%</button><button id="z-in" aria-label="Zoom in">${icon('plus')}</button></div></div>
 <div class="zoom-view"><div><canvas aria-label="${label}"></canvas></div></div>
 <div class="zoom-foot"><button id="z-prev" aria-label="Previous piece">${icon('left')}</button><strong aria-live="polite"></strong><button id="z-next" aria-label="Next piece">${icon('right')}</button></div>`,
  )
  modal.classList.add('inspect-plan')
  const q = (s) => modal.querySelector(s),
    box = q('.zoom-view'),
    paper = q('canvas'),
    name = q('.zoom-foot strong')
  let zoom = 1,
    index = selected,
    drag = null
  paper.width = canvas.width
  paper.height = canvas.height
  const ctx = paper.getContext('2d')
  function sync() {
    ctx.drawImage(canvas, 0, 0)
    const p = job.pieces[index]
    q('.zoom-foot').hidden = !p
    name.textContent = p ? kinds[p.k] + ' · ' + (index + 1) + ' of ' + job.pieces.length : ''
  }
  function focus() {
    const p = job.pieces[index]
    box.scrollLeft = p ? ((p.x + p.w / 2) / job.W) * paper.clientWidth - box.clientWidth / 2 : 0
    box.scrollTop = p ? ((p.y + p.h / 2) / job.H) * paper.clientHeight - box.clientHeight / 2 : 0
  }
  function scale(z) {
    zoom = Math.max(1, Math.min(4, z))
    const ratio = paper.width / paper.height
    paper.style.width =
      Math.floor(zoom * Math.min(box.clientWidth - 26, (box.clientHeight - 26) * ratio)) + 'px'
    q('#z-fit').textContent = Math.round(zoom * 100) + '%'
    q('#z-out').disabled = zoom <= 1
    q('#z-in').disabled = zoom >= 4
    box.classList.toggle('magnified', zoom > 1)
    focus()
  }
  function pick(i, centre) {
    if (!job.pieces[i]) return
    index = i
    select(i)
    sync()
    if (centre) focus()
  }
  q('#z-prev').onclick = () => pick((index + job.pieces.length - 1) % job.pieces.length, true)
  q('#z-next').onclick = () => pick((index + 1) % job.pieces.length, true)
  q('#z-out').onclick = () => scale(zoom - 0.5)
  q('#z-in').onclick = () => scale(zoom + 0.5)
  q('#z-fit').onclick = () => scale(1)
  box.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    drag = { x: e.clientX, y: e.clientY, s: box.scrollLeft, t: box.scrollTop, moved: false }
    box.setPointerCapture(e.pointerId)
  }
  box.onpointermove = (e) => {
    if (!drag || !e.isPrimary) return
    const dx = drag.x - e.clientX,
      dy = drag.y - e.clientY
    if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true
    if (drag.moved) {
      box.scrollLeft = drag.s + dx
      box.scrollTop = drag.t + dy
    }
  }
  box.onpointercancel = () => (drag = null)
  box.onpointerup = (e) => {
    if (!e.isPrimary) return
    if (drag && !drag.moved) pick(selectAt(paper, job, e), false)
    drag = null
  }
  const key = (e) => {
    if (e.key === 'ArrowRight') q('#z-next').click()
    else if (e.key === 'ArrowLeft') q('#z-prev').click()
    else if (e.key === '+') q('#z-in').click()
    else if (e.key === '-') q('#z-out').click()
    else return
    e.preventDefault()
    e.stopPropagation()
  }
  modal.addEventListener('keydown', key)
  const resize = () => scale(zoom)
  window.addEventListener('resize', resize)
  modal.addEventListener(
    'close',
    () => {
      modal.removeEventListener('keydown', key)
      window.removeEventListener('resize', resize)
      modal.classList.remove('inspect-plan')
    },
    { once: true },
  )
  sync()
  scale(1)
}

export function pieceKeys(deck, select, current) {
  deck.onkeydown = (e) => {
    const last = deck.children.length - 1
    const n = {
      ArrowRight: Math.min(current() + 1, last),
      ArrowLeft: Math.max(0, current() - 1),
      Home: 0,
      End: last,
    }[e.key]
    if (!Number.isInteger(n)) return
    e.preventDefault()
    e.stopPropagation()
    select(n)
    deck.children[n]?.focus({ preventScroll: true })
  }
}
