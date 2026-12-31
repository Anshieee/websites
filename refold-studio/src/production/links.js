import { templates } from '../recover/planner.js'
import { kinds } from '../core/patterns.js'
import { animate, reduced } from '../studio/motion.js'
import { selectAt } from './map.js'

export function centerTile(tiles, deck, i, smooth = false) {
  const tile = tiles[i]
  if (!tile) return
  const first = tiles[0].offsetLeft
  const pitch = tiles.length > 1 ? tiles[1].offsetLeft - first : tile.offsetWidth
  const left = Math.max(
    0,
    Math.round((tile.offsetLeft - (deck.clientWidth - tile.offsetWidth) / 2) / Math.max(1, pitch)) *
      pitch,
  )
  if (smooth && !reduced() && deck.scrollTo) deck.scrollTo({ left, behavior: 'smooth' })
  else deck.scrollLeft = left
}
export function connectMap(canvas, deck, job, ui, select) {
  const frame = canvas.parentElement
  const outline = frame.querySelector('polygon')
  const label = frame.querySelector('.map-label')
  const tiles = Array.from(deck.children)
  const paths = job.pieces.map((p) =>
    templates[p.k].poly
      .map(p.point)
      .map((pt) => pt.join(','))
      .join(' '),
  )
  let focus = -1
  function mark(i, pulse = false) {
    if (focus === i && !pulse) return
    tiles[focus]?.classList.remove('linked')
    focus = i
    outline.getAnimations?.().forEach((a) => a.cancel())
    label.hidden = true
    outline.setAttribute('points', '')
    const p = job.pieces[i]
    if (!p || ui.view === 'art') return
    outline.setAttribute('points', paths[i])
    if (pulse) {
      const a = animate(
        outline,
        [
          { opacity: 0.96, strokeWidth: '4px' },
          { opacity: 0, strokeWidth: '1px' },
        ],
        { duration: 580 },
      )
      const done = () => {
        if (focus === i) {
          outline.setAttribute('points', '')
          focus = -1
        }
      }
      if (a) a.onfinish = done
      else done()
      return
    }
    tiles[i].classList.add('linked')
    label.textContent = i + 1 + ' · ' + kinds[p.k]
    label.hidden = false
    const cx = ((p.x + p.w * 0.5) / job.W) * canvas.clientWidth
    label.style.left =
      Math.max(4, Math.min(canvas.clientWidth - label.offsetWidth - 4, cx - label.offsetWidth / 2)) +
      'px'
    const top = (p.y / job.H) * canvas.clientHeight
    const bottom = ((p.y + p.h) / job.H) * canvas.clientHeight
    label.style.top = (top > 41 ? top - 39 : Math.min(canvas.clientHeight - 36, bottom + 5)) + 'px'
  }
  function clear() {
    mark(-1)
  }
  tiles.forEach((tile, i) => {
    tile.onpointerenter = (e) => {
      if (e.pointerType === 'mouse') mark(i)
    }
    tile.onpointerleave = clear
    tile.onfocus = () => {
      if (tile.matches(':focus-visible')) mark(i)
    }
    tile.onblur = clear
  })
  canvas.onpointermove = (e) => {
    if (e.pointerType !== 'mouse') return
    const i = ui.view === 'art' ? -1 : selectAt(canvas, job, e)
    canvas.style.cursor = i >= 0 ? 'pointer' : ui.view === 'art' ? 'zoom-in' : 'default'
    mark(i)
  }
  canvas.onpointerleave = () => {
    canvas.style.cursor = ''
    clear()
  }
  canvas.onclick = (e) => {
    if (ui.view === 'art') return document.getElementById('v-inspect').click()
    let i = selectAt(canvas, job, e)
    // Small cuts can be narrower than a finger. Resolve an otherwise empty
    // tap against the nearest printed number, leaving exact hits unchanged.
    if (i < 0 && (e.pointerType === 'touch' || canvas.clientWidth < 500)) {
      const box = canvas.getBoundingClientRect()
      let distance = 18
      job.pieces.forEach((p, n) => {
        const t = templates[p.k]
        const [x, y] = p.point([t.W / 2, t.H / 2])
        const d = Math.hypot(
          box.left + (x * box.width) / job.W - e.clientX,
          box.top + (y * box.height) / job.H - e.clientY,
        )
        if (d < distance) {
          distance = d
          i = n
        }
      })
    }
    if (i >= 0) select(i)
  }
  return {
    clear,
    pick(i, initial) {
      clear()
      const tile = tiles[i]
      if (!tile) return
      centerTile(tiles, deck, i, !initial)
      if (!initial) mark(i, true)
    },
  }
}
