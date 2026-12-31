import { dialog, toast, $ } from './dom.js'
import { P, kinds, stats } from '../core/patterns.js'
import { solve, duplicate } from '../core/planner.js'
import { variantNames, eventArt, artRaster } from '../core/art.js'
import { posterGuide } from '../core/print.js'
import { svg, guides, group } from '../core/svg.js'
import { projectModel } from '../fold/software.js'
import { orbit } from '../fold/camera.js'
let runID = 0,
  svgId = 0
function proposalPreview(S, cuts) {
  let body = eventArt(S)
  if (cuts)
    body +=
      posterGuide(S, S.W * 0.002) +
      S.pieces
        .map((p) => group('translate(' + p.x + ' ' + p.y + ')', guides(P[p.k], S.W * 0.0016, true)))
        .join('')
  let tag = 'proof' + ++svgId
  return svg('0 0 ' + S.W + ' ' + S.H, body.replaceAll('photoWash', tag))
}
function planCard(item, i, base) {
  const name = ['Artwork first', 'Smallest print', 'Extra products'][i]
  if (!item)
    return (
      '<section class="option"><h3>' +
      name +
      '</h3><p>No complete layout found within the tested sizes. Reduce the mix or allowance.</p></section>'
    )
  const { d, score } = item
  const a = stats(d),
    count = d.pieces.length,
    savePct = 100 * (1 - a.total / (base.W * base.H))
  const caption = [
    (d.photo ? 'Photo focus ' + d.focus + '%' : variantNames[d.variant] + ' composition') +
      ' · ' +
      Math.round(score * 100) +
      '/100 crop score',
    Math.abs(savePct) < 0.01
      ? 'No smaller complete fit found'
      : Math.abs(savePct).toFixed(1) + '% ' + (savePct > 0 ? 'less' : 'more') + ' print area',
    Math.max(0, d.q[3] - base.q[3]) + ' extra wallets · same sheet',
  ][i]
  const part = (n) => +((100 * n) / a.total).toFixed(1) + '%'
  const p = a.area - a.products
  return (
    '<section class="option"><h3>' +
    name +
    '</h3><div class="miniArt" id="mini' +
    i +
    '">' +
    proposalPreview(d, false) +
    '</div><div class="previewSet" id="set' +
    i +
    '"></div><h2>' +
    d.W +
    ' × ' +
    d.H +
    ' cm</h2><div class="note">' +
    caption +
    '</div><div class="material"><i style="width:' +
    part(a.products) +
    '"></i><i style="width:' +
    part(p) +
    '"></i></div><div class="between"><span>Products (' +
    count +
    ')</span><b>' +
    part(a.products) +
    '</b></div><div class="between"><span>Poster</span><b>' +
    part(p) +
    '</b></div><div class="between"><span>Unused</span><b>' +
    ((a.total - a.area) / 1e4).toFixed(3) +
    ' m²</b></div>' +
    (a.qty > count
      ? '<div class="warn">' +
        a.missing
          .map((n, k) => (n ? n + ' × ' + kinds[k] : ''))
          .filter(Boolean)
          .join(', ') +
        ' unplaced</div>'
      : '') +
    '<button class="primary full" data-pick="' +
    i +
    '">Use layout</button></section>'
  )
}
export async function compare(S, apply) {
  if (!S.q.some(Boolean)) {
    toast('Choose at least one product first.')
    return
  }
  let base = duplicate(S),
    tag = ++runID
  const active = () => tag === runID && $('modal').open
  dialog(
    'Compare layouts',
    '<div id="choices"><p id="busy">Preparing layouts…</p><progress max="100" value="1" id="meter"></progress></div>',
  )
  const report = async (label, fraction) => {
    if (!active()) throw Error('closed')
    $('busy').textContent = label + '…'
    $('meter').value = Math.floor(fraction * 100)
    await new Promise((res) => setTimeout(res, 12))
    if (!active()) throw Error('closed')
  }
  try {
    const result = await solve(base, report)
    if (!active()) return
    $('modal').classList.add('compare')
    $('choices').innerHTML =
      '<div class="between wrap"><p>Current sheet · ' +
      base.W +
      ' × ' +
      base.H +
      ' cm · ' +
      base.pieces.length +
      ' products</p><label class="row"><input type="checkbox" id="showCuts">Show cut lines</label></div><div id="options">' +
      result.map((r, i) => planCard(r, i, base)).join('') +
      '</div><p class="note">The crop score estimates contrast and colour variation on the front and flap, with a penalty for cut-off titles. Sizes are the smallest complete fits found in this search. A new layout replaces manual positions. Undo restores them.</p>'
    $('showCuts').onchange = (e) =>
      result.forEach((r, i) => {
        if (r) $('mini' + i).innerHTML = proposalPreview(r.d, e.target.checked)
      })
    document.querySelectorAll('[data-pick]').forEach(
      (b) =>
        (b.onclick = () => {
          const pick = duplicate(result[+b.dataset.pick].d)
          $('modal').close()
          apply(pick)
          toast('Layout applied. Select a piece to inspect its folds.')
        }),
    )
    for (let i = 0; i < 3; i++) {
      if (!active()) break
      let d = result[i]?.d
      if (!d) continue
      let tex = await artRaster(d, 920, 500)
      if (!active() || !tex) break
      for (let k of [0, 1, 2, 3]) {
        let piece = d.pieces.find((p) => p.k === k)
        if (!piece) continue
        let c = document.createElement('canvas')
        c.width = 164
        c.height = 150
        c.title = kinds[k]
        $('set' + i).appendChild(c)
        let ctx = c.getContext('2d'),
          frame = ctx.createImageData(164, 150)
        frame.data.set(projectModel(piece, 1, tex, 164, 150, orbit(), d))
        ctx.putImageData(frame, 0, 0)
      }
    }
  } catch (e) {
    if (active()) {
      $('choices').innerHTML =
        '<p>Could not compare these designs. The current sheet is unchanged.</p>'
      console.error(e)
    }
  }
}
