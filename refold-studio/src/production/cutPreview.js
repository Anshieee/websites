import { P, kinds } from '../core/patterns.js'
import { fmt } from '../core/math.js'
import { cropArtwork } from './tiles.js'
import { productPreview } from '../recover/player.js'

export const patternScale = (canvas, t) => Math.min(canvas.width / t.W, canvas.height / t.H) * 0.94

// The preview shares the oriented artwork crop with the full-scale PDF.
export function paintPattern(canvas, job, piece, guides) {
  const t = P[piece.k]
  const ctx = canvas.getContext('2d')
  const s = patternScale(canvas, t)
  const path = new Path2D(t.outline)
  ctx.save()
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.translate((canvas.width - s * t.W) / 2, (canvas.height - s * t.H) / 2)
  ctx.scale(s, s)
  ctx.save()
  ctx.clip(path)
  ctx.drawImage(cropArtwork(job, piece), 0, 0, t.W, t.H)
  ctx.restore()
  const unit = Math.min(canvas.width, canvas.height) / (s * 190)
  ctx.strokeStyle = '#00000090'
  ctx.lineWidth = unit
  ctx.stroke(path)
  if (guides) {
    for (const [d, colour, dash] of [
      [t.folds, '#ffffff', [4, 3]],
      [t.stitch, '#ffffff', [1, 2]],
      [t.slits, '#ffffff', []],
    ]) {
      if (!d) continue
      const line = new Path2D(d)
      ctx.setLineDash(dash.map((n) => n * unit))
      ctx.lineWidth = unit * (dash.length ? 2.5 : 4.2)
      ctx.strokeStyle = '#000000cc'
      ctx.stroke(line)
      ctx.lineWidth = unit * (dash.length ? 1.4 : 2.4)
      ctx.strokeStyle = colour
      ctx.stroke(line)
    }
  }
  ctx.restore()
}

export function bindCutPreview(root, job, p, ui, move) {
  const toggle = root.querySelector('#v-flip')
  const thumb = toggle.querySelector('canvas')
  const canvas = root.querySelector('#v-product')
  const stage = canvas.parentElement
  const note = root.querySelector('.rotate-note')
  const caption = root.querySelector('.product-size')
  const t = P[p.k]
  const rotateLabel = canvas.getAttribute('aria-label')
  const rotateHint = note.innerHTML
  const refresh = () => {
    const flat = !!ui.flat
    const label = flat ? 'Folded' : 'Flat cut'
    stage.classList.toggle('is-flat', flat)
    toggle.querySelector('span').textContent = label
    toggle.setAttribute('aria-label', flat ? 'Show folded product' : 'Show flat cut')
    toggle.title = flat ? 'Show folded product' : 'See the artwork before folding'
    caption.textContent = flat
      ? fmt(t.W) + ' × ' + fmt(t.H) + ' cm flat'
      : t.fw + ' × ' + t.fh + ' cm finished'
    canvas.tabIndex = flat ? -1 : 0
    canvas.setAttribute('aria-label', flat ? 'Flat pattern for ' + kinds[p.k] : rotateLabel)
    root.querySelector('#v-resetView').hidden = flat
    if (flat) {
      note.textContent = 'Flat pattern'
      productPreview(thumb, p, job)
    } else {
      note.innerHTML = rotateHint
      paintPattern(thumb, job, p, false)
    }
  }
  refresh()
  toggle.onclick = () => {
    ui.flat = !ui.flat
    refresh()
    move(ui.flat)
  }
}
