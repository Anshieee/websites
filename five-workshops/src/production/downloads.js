import { guides } from '../recover/print.js'
import { printFile } from '../core/print.js'
import { kinds } from '../core/patterns.js'
import { dialog, icon } from '../studio/dom.js'
import { tilePlan } from './tiles.js'

export function cutLayer(job) {
  let svg = guides(job.pieces, job.W, job.H)
  if (job.poster) {
    const [x, y, w, h] = job.poster
    svg = svg.replace(
      '</svg>',
      `<rect id="poster" x="${x}" y="${y}" width="${w}" height="${h}" stroke="#172d27"/></svg>`,
    )
  }
  return svg
}

export function printOptions(job, source, index, file, pattern) {
  const k = job.pieces[index].k,
    total = tilePlan(k).count
  const row = (id, name, desc, type) =>
    `<button id="v-${id}"><i class="dl-glyph">${icon({ guided: 'layout', plain: 'photo', guide: 'cut', sample: 'file' }[id], 20)}</i><span><strong>${name}</strong><small>${desc}</small></span><span>${type} ${icon('download', 16)}</span></button>`
  const modal = dialog(
    'Print &amp; export',
    `<div class="r-download">
   <h3>Banner · ${job.W} × ${job.H} cm</h3>
   ${job.scan ? '' : row('guided', 'Banner with guides', 'Artwork with cut and fold lines', 'SVG') + row('plain', 'Artwork only', 'Clean print for the event', 'SVG')}
   ${row('guide', 'Cutting guides only', 'Full-size transparent overlay', 'SVG')}
   <h3>Piece ${index + 1} · ${kinds[k]}</h3>
   ${row('sample', 'A4 pattern', total + ' A4 ' + (total === 1 ? 'sheet' : 'sheets') + ' · 50 mm scale check', 'PDF')}
   <label><input type="checkbox" id="v-includecrop" checked> Include banner artwork in the PDF</label>
   <p>Print at 100% with scaling off. Check the 50 mm line before cutting. ${job.scan ? 'Align the guides to the measured, flattened banner.' : 'Confirm the physical dimensions with the print shop.'}</p>
 </div>`,
  )
  const get = (id) => modal.querySelector('#v-' + id)
  if (!job.scan) {
    get('guided').onclick = () => file('Refold-banner.svg', printFile(source, 'both'), 'image/svg+xml')
    get('plain').onclick = () => file('Refold-artwork.svg', printFile(source, 'art'), 'image/svg+xml')
  }
  get('guide').onclick = () => file('Refold-cut-plan.svg', cutLayer(job), 'image/svg+xml')
  get('sample').onclick = () => {
    const ink = get('includecrop').checked
    modal.close()
    pattern(ink)
  }
}
