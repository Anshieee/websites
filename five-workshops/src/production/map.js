import { templates, bound } from '../recover/planner.js'
import { asCanvas } from '../recover/images.js'
export function outline(piece) {
  const poly = templates[piece.k].poly.map(piece.point),
    path = new Path2D()
  poly.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)))
  path.closePath()
  return path
}
export function drawMap(canvas, job, selected = -1, amount = 1, dim = false) {
  const { W, H, flat, pieces } = job
  const w = canvas.width,
    h = canvas.height
  const g = canvas.getContext('2d'),
    scale = Math.min(w / W, h / H)
  g.clearRect(0, 0, w, h)
  g.save()
  g.translate((w - W * scale) / 2, (h - H * scale) / 2)
  g.scale(scale, scale)
  const sheet = asCanvas(flat)
  g.drawImage(sheet, 0, 0, W, H)
  if (amount === 0) {
    g.restore()
    return
  }
  const size = W / 800
  function line(path, color, width, dash = []) {
    g.setLineDash(dash.map((x) => size * x))
    g.strokeStyle = color
    g.lineWidth = width * size
    g.stroke(path)
    g.setLineDash([])
  }
  function mark(points, color, width, dash = []) {
    const path = new Path2D()
    points.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)))
    line(path, '#002c28c2', width + 1.55, dash)
    line(path, color, width, dash)
  }
  if (dim) {
    g.fillStyle = 'rgba(3,30,26,' + 0.055 * amount + ')'
    g.fillRect(0, 0, W, H)
    if (pieces[selected]) {
      g.save()
      g.clip(outline(pieces[selected]))
      g.drawImage(sheet, 0, 0, W, H)
      g.restore()
    }
  }
  if (job.poster) {
    const [x, y, pw, ph] = job.poster
    const p = new Path2D()
    p.rect(x, y, pw, ph)
    g.globalAlpha = amount
    line(p, '#173034', 2.4)
    line(p, '#a2e0fa', 1.3)
  }
  for (const [i, p] of pieces.entries()) {
    const t = templates[p.k],
      path = outline(p),
      active = i === selected
    g.globalAlpha = bound(amount * 1.75 - (i * 0.75) / Math.max(1, pieces.length))
    g.lineJoin = 'round'
    if (active) {
      g.fillStyle = '#e2ff7822'
      g.fill(path)
    }
    line(path, '#071d20a6', active ? 5.8 : 3.2)
    line(path, active ? '#d0f85c' : '#ffffff', active ? 3.4 : 1.7)
    for (const f of t.folds) mark(f.map(p.point), '#a7ddff', 1.15, [4, 3])
    for (const f of t.cuts) mark(f.map(p.point), '#ff8767', 2)
    for (const f of t.sew) mark(f.map(p.point), '#ecb8ff', 1.2, [1, 2.5])
    const [x, y] = p.point([t.W / 2, t.H / 2])
    const radius = Math.min((active ? 16.8 : 14) * size, Math.min(t.w, t.h) * 0.3)
    g.beginPath()
    g.arc(x, y, radius, 0, Math.PI * 2)
    g.fillStyle = active ? '#d0f85c' : '#fff'
    g.fill()
    g.strokeStyle = '#153830'
    g.lineWidth = size
    g.stroke()
    g.fillStyle = '#12362d'
    g.font = 'bold ' + radius * 1.12 + 'px Arial'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(i + 1, x, y + 0.07 * radius)
  }
  g.restore()
}
export function selectAt(canvas, job, event) {
  const b = canvas.getBoundingClientRect(),
    x = ((event.clientX - b.left) * job.W) / b.width,
    y = ((event.clientY - b.top) * job.H) / b.height
  const g = canvas.getContext('2d')
  return job.pieces.findIndex((p) => g.isPointInPath(outline(p), x, y))
}
