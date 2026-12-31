import { documentPDF } from './pdf.js'
import { templates, rectPath, box } from '../recover/planner.js'
import { kinds } from '../core/patterns.js'
import { asCanvas } from '../recover/images.js'
const overlap = 8
export function tilePlan(k) {
  const t = templates[k],
    W = t.W * 10,
    H = t.H * 10
  const options = [
    [210, 297],
    [297, 210],
  ].map(([pw, ph]) => {
    const cols = Math.max(1, Math.ceil((W - overlap) / (pw - 26 - overlap))),
      rows = Math.max(1, Math.ceil((H - overlap) / (ph - 48 - overlap)))
    const w = (W + (cols - 1) * overlap) / cols,
      h = (H + (rows - 1) * overlap) / rows
    return { W, H, rows, cols, w, h, pw, ph, count: rows * cols }
  })
  return options.sort((a, b) => a.count - b.count)[0]
}
export function cropArtwork(job, p) {
  const { flat, W, H } = job,
    t = templates[p.k]
  const src = asCanvas(flat)
  const dx = src.width / W,
    dy = src.height / H
  const sheet = document.createElement('canvas')
  const scale = Math.max(8, Math.min(40, Math.max(dx, dy)))
  sheet.width = Math.round(t.W * scale)
  sheet.height = Math.round(t.H * scale)
  const g = sheet.getContext('2d')
  g.scale(sheet.width / t.W, sheet.height / t.H)
  if (p.rot) {
    g.translate(0, t.H)
    g.rotate(-Math.PI / 2)
  }
  g.drawImage(src, p.x * dx, p.y * dy, p.w * dx, p.h * dy, 0, 0, p.w, p.h)
  return sheet
}
export function patternPDF(job, p, artwork, hiRes = null) {
  const doc = documentPDF(),
    t = templates[p.k],
    plan = tilePlan(p.k),
    { W, H, rows, cols, w, h, pw, ph, count } = plan
  const ink = artwork ? doc.jpeg(hiRes || cropArtwork(job, p)) : null
  const mm = (points) => points.map(([x, y]) => [x * 10, y * 10])
  const outline = mm(t.poly)
  const left = (pw - w) / 2,
    top = 21 + (ph - 48 - h) / 2
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const g = doc.page(pw, ph)
      g.text(
        'Refold  /  ' + kinds[p.k] + '   -   ' + String.fromCharCode(65 + j) + (i + 1),
        12,
        10.8,
        4.4,
        true,
      )
      g.text(
        W.toFixed(1) +
          ' x ' +
          H.toFixed(1) +
          ' mm   /   ' +
          (j * cols + i + 1) +
          ' of ' +
          count +
          '   /   Print at 100% on A4',
        12,
        16,
        3.15,
      )
      g.text('Check 50 mm', pw - 51, 10.8, 3.1, true)
      g.line([
        [pw - 63, 14],
        [pw - 13, 14],
      ])
      for (const x of [pw - 63, pw - 13])
        g.line([
          [x, 12.5],
          [x, 15.5],
        ])
      g.save()
      g.clip(rectPath(box(left - 0.45, top - 0.45, w + 0.9, h + 0.9)))
      g.shift(left - i * (w - overlap), top - j * (h - overlap))
      if (ink) {
        g.save()
        g.clip(outline)
        g.image(ink, 0, 0, W, H)
        g.restore()
      }
      function guide(pts, c, d = [], close = false) {
        if (ink) g.line(pts, '#ffffff', 0.81, d, close)
        g.line(pts, c, 0.32, d, close)
      }
      guide(outline, '#192626', [], true)
      for (const line of t.cuts) guide(mm(line), '#ca1e30')
      for (const line of t.folds) guide(mm(line), '#1168b1', [3, 2])
      for (const line of t.sew) guide(mm(line), '#7f3994', [0.5, 1.7])
      if (p.k === 1)
        for (const x of [70, 265])
          for (const y of [20, 690]) {
            for (const line of [
              rectPath(box(x, y, 25, 50)).concat([[x, y]]),
              [
                [x, y],
                [x + 25, y + 50],
              ],
              [
                [x + 25, y],
                [x, y + 50],
              ],
            ])
              guide(line, '#7f3994', [0.5, 1.7])
          }
      g.restore()
      const cross = (x, y) => {
        for (const [c, width] of [
          ['#ffffff', 0.7],
          ['#235e57', 0.2],
        ]) {
          g.line(
            [
              [x - 2, y],
              [x + 2, y],
            ],
            c,
            width,
          )
          g.line(
            [
              [x, y - 2],
              [x, y + 2],
            ],
            c,
            width,
          )
        }
      }
      for (const [has, x] of [
        [i > 0, left + 4],
        [i + 1 < cols, left + w - 4],
      ])
        if (has) for (const y of [top + 4, top + h - 4]) cross(x, y)
      for (const [has, y] of [
        [j > 0, top + 4],
        [j + 1 < rows, top + h - 4],
      ])
        if (has) for (const x of [left + 4, left + w - 4]) cross(x, y)
      g.text(
        p.k === 1
          ? 'Black solid = cut     Blue dash = fold     Purple dots = sew'
          : 'Black solid = cut     Red solid = slit     Blue dash = fold',
        12,
        ph - 19,
        3.5,
        true,
      )
      g.text(
        count > 1
          ? 'Join rows A to ' +
              String.fromCharCode(64 + rows) +
              ' and columns 1 to ' +
              cols +
              '. Trim the blank borders and align the crosses with 8 mm overlap.'
          : 'Cut all three slits. Place the printed side down with the tongue pointing away from you.',
        12,
        ph - 14,
        3.1,
        false,
        '#27483d',
        pw - 24,
      )
      g.text(
        p.k === 1
          ? 'Fold the two 20 mm hems. Bind the sides and attach two 55 cm webbing handles.'
          : count > 1
            ? 'Check the 50 mm line on every page, then tape the pattern together before cutting.'
            : 'Lock the wings, lift the front, curve the flap and slide the tongue through the slot.',
        12,
        ph - 9,
        3.1,
        false,
        '#27483d',
        pw - 24,
      )
      g.done()
    }
  return doc.bytes()
}
