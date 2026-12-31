import { savings } from '../core/savings.js'
import { P, title, dims, stats, posterBox } from '../core/patterns.js'
import { preview } from './thumbnails.js'
import { fmt } from '../core/math.js'
import { clip, svg, boxD, use } from '../core/svg.js'
import { projectModel } from '../fold/software.js'
import { orbit } from '../fold/camera.js'
import { icon, $, dialog } from './dom.js'

export function summary(S) {
  const a = stats(S),
    p = a.area - a.products,
    pc = (n) => ((n * 100) / a.total).toFixed(1) + '%'
  dialog(
    'Material breakdown',
    `<h3>${savings(S).headline}</h3><p>${S.W} × ${S.H} cm · ${(a.total / 10000).toFixed(3)} m²</p>
 <div class="material"><i style="width:${pc(a.products)}"></i><i style="width:${pc(p)}"></i></div>
 ${[
   ['Product patterns', a.products],
   ['Souvenir poster', p],
   ['Offcuts and allowance', a.total - a.area],
 ]
   .map(
     ([n, v]) =>
       '<div class="between prod"><span>' +
       n +
       '</span><b>' +
       (v / 10000).toFixed(3) +
       ' m² · ' +
       pc(v) +
       '</b></div>',
   )
   .join('')}
 <p class="note">${savings(S).description}</p><p class="note">The cut shapes include flaps and seams. The estimate excludes extra webbing and thread.</p>`,
  )
}
export function gallery(S, tex, mode, selected, pick) {
  const a = stats(S)
  $('gTitle').textContent = mode === 'plan' ? 'Choose a piece' : 'Finished products'
  const bar =
    '<span class="material" aria-hidden="true"><i style="width:' +
    (100 * a.products) / a.total +
    '%"></i><i style="width:' +
    (100 * (a.area - a.products)) / a.total +
    '%"></i></span>'
  const saving = savings(S)
  $('summary').title = 'How the savings are estimated'
  $('summary').innerHTML =
    bar +
    '<b>' +
    saving.headline +
    '</b>' +
    (saving.equivalent ? ' · Products ' + saving.equivalent : '') +
    ' ' +
    icon('help', 15)
  $('summary').onclick = () => summary(S)
  const list = $('pieces'),
    left = list.scrollLeft
  // Keep previews stable while the next artwork raster is being prepared.
  const retained = new Map(
    Array.from(list.querySelectorAll('.loaded canvas[data-thumb]'), (c) => [c.dataset.thumb, c]),
  )
  list.innerHTML =
    S.pieces
      .map(
        (
          p,
          i,
        ) => `<button data-piece="${p.id}" class="piece ${mode === 'plan' && p === selected ? 'sel' : ''}"><div class="thumb">${preview(p)}<canvas data-thumb="${p.id}"></canvas><span>${mode === 'plan' ? i + 1 : icon('play', 14)}</span></div>
 <div class="caption">${title(S, p)}<small>${dims(P[p.k])}</small></div></button>`,
      )
      .join('') || '<p class="note">Choose quantities in Cut plan to add products.</p>'
  if (S.poster) {
    const [x, y, w, h] = posterBox(S),
      body = svg([x, y, w, h].join(' '), clip(boxD(x, y, w, h), use()))
    list.insertAdjacentHTML(
      'beforeend',
      '<button class="piece" id="posterPiece"><div class="thumb posterArt">' +
        body +
        '</div><div class="caption">Event poster<small>' +
        fmt(w) +
        ' × ' +
        fmt(h) +
        ' cm</small></div></button>',
    )
    $('posterPiece').onclick = () =>
      dialog(
        'Event poster',
        '<div class="posterArt">' +
          body +
          '</div><p>Cut the upper-left rectangle along the solid outline. Keep this piece flat.</p><small>' +
          fmt(w) +
          ' × ' +
          fmt(h) +
          ' cm</small>',
      )
  }
  if (!tex)
    for (const c of list.querySelectorAll('canvas[data-thumb]')) {
      const old = retained.get(c.dataset.thumb)
      if (!old) continue
      c.parentElement.classList.add('loaded')
      c.replaceWith(old)
    }
  list.scrollLeft = left
  list.querySelectorAll('[data-piece]').forEach((b) => (b.onclick = () => pick(b.dataset.piece)))
  fillThumbs(S, tex)
}
// A placement change invalidates only that preview. Replacing the artwork
// creates a new texture and releases its old previews for garbage collection.
const thumbnailCache = new WeakMap()
export function fillThumbs(S, tex) {
  if (!tex) return
  if (!thumbnailCache.has(tex)) thumbnailCache.set(tex, new Map())
  const previews = thumbnailCache.get(tex)
  document.querySelectorAll('[data-thumb]').forEach((c) => {
    const p = S.pieces.find((p) => p.id === c.dataset.thumb)
    if (!p) return
    const box = c.getBoundingClientRect()
    if (box.width < 1 || box.height < 1) return
    const w = (c.width = Math.min(310, Math.round(box.width * 2))),
      h = (c.height = Math.round((w * box.height) / box.width))
    const ctx = c.getContext('2d')
    const key = [p.k, p.x, p.y, S.finish, S.mm, w, h].join('/')
    let frame = previews.get(key)
    if (!frame) {
      frame = ctx.createImageData(w, h)
      frame.data.set(projectModel(p, 1, tex, w, h, { ...orbit(), zoom: 1.06 }, S))
      if (previews.size >= 32) previews.delete(previews.keys().next().value)
      previews.set(key, frame)
    }
    ctx.putImageData(frame, 0, 0)
    c.parentElement.classList.add('loaded')
  })
}
