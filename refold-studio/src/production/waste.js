import { outline, drawMap } from './map.js'
import { P } from '../core/patterns.js'
export function wasteMap(canvas, job, selected = -1, blend = 1) {
  drawMap(canvas, job, selected, 0)
  const { W, H, poster, pieces } = job
  const g = canvas.getContext('2d'),
    s = Math.min(canvas.width / W, canvas.height / H)
  g.save()
  g.translate((canvas.width - W * s) / 2, (canvas.height - H * s) / 2)
  g.scale(s, s)
  const u = W / 800
  g.globalAlpha = blend
  g.beginPath()
  g.rect(0, 0, W, H)
  g.clip()
  g.fillStyle = '#383838'
  g.fillRect(0, 0, W, H)
  g.strokeStyle = '#737373'
  g.lineWidth = 0.85 * u
  g.beginPath()
  for (let x = -H; x < W; x += 8 * u) {
    g.moveTo(x, H)
    g.lineTo(x + H, 0)
  }
  g.stroke()
  if (poster) {
    g.fillStyle = '#989898'
    g.fillRect(...poster)
    g.strokeStyle = '#181818'
    g.lineWidth = 1.1 * u
    g.strokeRect(...poster)
    if (poster[3] > 24 * u) {
      g.fillStyle = '#151515'
      g.font = '600 ' + 15 * u + 'px Arial'
      g.textAlign = 'center'
      g.fillText('Souvenir poster', poster[0] + poster[2] / 2, poster[1] + poster[3] * 0.53)
    }
  }
  for (const [i, p] of pieces.entries()) {
    const path = outline(p),
      t = P[p.k],
      on = selected === i
    g.fillStyle = on ? '#fff' : '#e1e1e1'
    g.fill(path)
    g.strokeStyle = '#151515'
    g.lineWidth = (on ? 2.7 : 1.1) * u
    g.stroke(path)
    const [x, y] = p.point([t.W / 2, t.H / 2])
    g.fillStyle = '#141414'
    g.font = 'bold ' + Math.min(14 * u, t.fw * 0.52) + 'px Arial'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(i + 1, x, y)
  }
  g.restore()
}
export const key = (poster) =>
  `<span class="r-key"><i class="r-c0"></i>Products ${poster ? '<i class="r-c1"></i>Poster ' : ''}<i class="r-c2"></i>Offcuts</span>`
