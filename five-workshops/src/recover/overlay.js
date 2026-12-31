import { homography, project } from './geometry.js'
import { palettes, templates, rectPath, bound } from './planner.js'
import { asCanvas } from './images.js'
const PI = Math.PI
export function drawOverlay({
  S,
  step,
  photoMode,
  mode,
  frame,
  canvas,
  ctx,
  corner,
  region,
  drag,
  caption,
  syncCorner,
  html,
  steps,
  sourceKey,
}) {
  if (step === 3) return
  const projected = step === 2 && photoMode && !mode
  const src = step === 0 || projected ? S.photo : S.flat
  frame(
    src,
    [
      'Banner with four adjustable corners',
      'Straightened banner with suggested areas',
      'Placement of cutting and folding patterns on the banner',
    ][step],
  )
  ctx.drawImage(asCanvas(src), 0, 0)
  const w = src.w,
    h = src.h,
    d = w / Math.max(230, canvas.getBoundingClientRect().width || 520),
    font = 12 * d
  const M = projected ? homography(S.q) : null
  function screen([x, y]) {
    const [u, v] = M ? project(M, x, y) : [x, y]
    return [u * w, v * h]
  }
  function line(path, close = false) {
    ctx.beginPath()
    path.forEach((pt, i) => {
      const p = screen(pt)
      if (!i) ctx.moveTo(...p)
      else ctx.lineTo(...p)
    })
    if (close) ctx.closePath()
  }
  function stroke(color, size = 1.4, dash = []) {
    ctx.strokeStyle = '#0a1e27a6'
    ctx.lineWidth = (size + 1.6) * d
    ctx.stroke()
    ctx.setLineDash(dash.map((v) => v * d))
    ctx.strokeStyle = color
    ctx.lineWidth = d * size
    ctx.stroke()
    ctx.setLineDash([])
  }
  function badge(pt, txt, color, r = 10) {
    const p = screen(pt),
      x = bound(p[0], r * d + 2, w - r * d - 2),
      y = bound(p[1], r * d + 2, h - r * d - 2)
    ctx.beginPath()
    ctx.arc(x, y, r * d, 0, 2 * PI)
    ctx.fillStyle = color
    ctx.fill()
    ctx.strokeStyle = '#143d32'
    ctx.lineWidth = d * 1.2
    ctx.stroke()
    ctx.fillStyle = '#0b3029'
    ctx.font = 'bold ' + font + 'px system-ui'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(txt, x, y + d * 0.35)
  }
  if (step === 0) {
    if (mode) {
      caption.textContent = 'Original artwork · ' + (S.W || '—') + ' × ' + (S.H || '—') + ' cm'
      return
    }
    line(S.q, true)
    ctx.rect(0, 0, w, h)
    ctx.fillStyle = '#071e1c55'
    ctx.fill('evenodd')
    line(S.q, true)
    stroke('#d2ff89', 1.9)
    S.q.forEach((p, i) => badge(p, i + 1, i === corner ? '#d2ff89' : '#fffef2', 12))
    syncCorner()
    if (drag) {
      const [u, v] = S.q[corner],
        cx = u * w,
        cy = v * h
      const size = bound(Math.min(w, h) * 0.15, 29 * d, 55 * d)
      const X = u > 0.5 ? cx - 1.7 * size : cx + 1.7 * size,
        Y = v > 0.5 ? cy - 1.4 * size : cy + 1.4 * size
      if (X > size && Y > size && X < w - size && Y < h - size) {
        ctx.save()
        ctx.beginPath()
        ctx.arc(X, Y, size, 0, 2 * PI)
        ctx.fillStyle = '#e6e9e3'
        ctx.fill()
        ctx.clip()
        ctx.drawImage(
          asCanvas(src),
          cx - size / 2.7,
          cy - size / 2.7,
          (2 * size) / 2.7,
          (2 * size) / 2.7,
          X - size,
          Y - size,
          size * 2,
          size * 2,
        )
        ctx.beginPath()
        ctx.moveTo(X - size, Y)
        ctx.lineTo(X + size, Y)
        ctx.moveTo(X, Y - size)
        ctx.lineTo(X, Y + size)
        stroke('#d2ff89', 1)
        ctx.restore()
        ctx.beginPath()
        ctx.arc(X, Y, size, 0, 2 * PI)
        stroke('#fff', 2)
      }
    }
    if (sourceKey() !== S.prepared) steps.slice(1).forEach((b) => (b.disabled = true))
    html(caption, '<strong>Drag the handles to the banner corners</strong>' + S.notice)
    return
  }
  function mark(z, i) {
    const color = palettes[z.type][1]
    line(rectPath(z), true)
    ctx.fillStyle = color + (z.type === 'avoid' ? '70' : '2b')
    ctx.fill()
    stroke(color, i === region ? 2.4 : 1.2, z.type === 'avoid' ? [4, 3] : [])
    if (i >= 0) badge([z.x, z.y], i + 1, color)
    if (i === region)
      for (const corner of rectPath(z).slice(1)) {
        const [a, b] = screen(corner)
        ctx.beginPath()
        ctx.arc(a, b, 5 * d, 0, Math.PI * 2)
        ctx.fillStyle = '#ffffff'
        ctx.fill()
        ctx.strokeStyle = '#126455'
        ctx.lineWidth = 1.7 * d
        ctx.stroke()
      }
  }
  if (step === 1) {
    S.zones.forEach(mark)
    if (drag?.box) mark(drag.box, -1)
    return
  }
  for (const z of S.zones) if (z.type === 'avoid' || (z.type === 'text' && S.skip)) mark(z, -1)
  const convert = (p, points) =>
    points.map((v) => {
      const [x, y] = p.point(v)
      return [x / S.W, y / S.H]
    })
  function outline(p, i) {
    const selected = i === S.selected,
      t = templates[p.k]
    line(convert(p, t.poly), true)
    ctx.fillStyle = selected ? '#cfff8c40' : '#ffffff10'
    ctx.fill()
    stroke(selected ? '#caff70' : '#fffef6', selected ? 2.2 : 1.2)
    if (selected || ((p.w / S.W) * w) / d > 100) {
      for (const f of t.folds) {
        line(convert(p, f))
        stroke('#a1eeff', 1, [4, 3])
      }
      for (const f of t.cuts) {
        line(convert(p, f))
        stroke('#ff765d', 1.65)
      }
      for (const f of t.sew) {
        line(convert(p, f))
        stroke('#dab4ff', 1, [1, 2])
      }
    }
    if (selected || ((p.w / S.W) * w) / d > 37)
      badge(convert(p, [[t.W * 0.5, t.H * 0.5]])[0], i + 1, selected ? '#caff70' : '#fffef6', 9.5)
  }
  S.plan.pieces.forEach((p, i) => {
    if (i !== S.selected) outline(p, i)
  })
  if (S.plan.pieces.length) outline(S.plan.pieces[S.selected], S.selected)
}
