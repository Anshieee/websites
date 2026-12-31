import { animate } from './motion.js'
import { measure } from './measure.js'
import { icon, $, toast } from './dom.js'
import { group, path, rect, clip, boxD, circle, txt, guides, use, crop, stroke } from '../core/svg.js'
import {
  P,
  kinds,
  kindIcons,
  title,
  dims,
  stats,
  posterBox,
  reserved,
  allowedPoster,
  fits,
  clearFor,
} from '../core/patterns.js'
import { extraWallets } from '../core/planner.js'
import { fmt, round } from '../core/math.js'
import { preview } from './thumbnails.js'

export function cutSheet(S, chosen) {
  const area = reserved(S),
    w = S.W
  let base = use() + rect(0, 0, w, S.H, '#000000', 'opacity=".51"')
  if (S.poster) {
    const [x, y, W, H] = posterBox(S)
    base += clip(boxD(x, y, W, H), use()) + stroke(boxD(x, y, W, H), 'white', w * 0.0016)
  } else if (area.length) base += rect(...area[0], '#8a8a8a', 'opacity=".38"')
  const artwork = S.pieces
    .map((p) => group('translate(' + p.x + ' ' + p.y + ')', clip(P[p.k].outline, crop(p))))
    .join('')
  return (
    base +
    artwork +
    S.pieces
      .map((p, i) => {
        const sel = chosen === p,
          k = P[p.k],
          r = Math.max(0.64, Math.min(2.8, S.W * 0.014))
        return group(
          'translate(' + p.x + ' ' + p.y + ')',
          path(k.outline, 'white', 'opacity=".01"') +
            (sel ? stroke(k.outline, '#ffffff', S.W * 0.005) : '') +
            guides(k, S.W * 0.00115, true) +
            group(
              'translate(' + k.W * 0.5 + ' ' + (p.k === 1 ? 17 : k.b + k.h * 0.48) + ')',
              circle(0, 0, r, sel ? '#ffffff' : '#101010') +
                txt(
                  0,
                  r * 0.44,
                  r * 1.23,
                  sel ? '#121212' : 'white',
                  i + 1,
                  'text-anchor="middle" font-weight="bold"',
                ),
            ),
          'tabindex="0" role="button" aria-label="' + title(S, p) + '" data-drag="' + p.id + '"',
        )
      })
      .join('')
  )
}
export function controls(S, { selected, repack, save, refresh, apply }) {
  const a = stats(S),
    v = selected()
  $('productPanel').innerHTML =
    '<section class="pad"><h2>What will you make?</h2><p class="note">Drag a cut to move it. Changing a quantity rearranges all cuts.</p>' +
    kinds
      .map(
        (n, k) =>
          `<div class="between prod"><div class="row">${icon(kindIcons[k], 21)}<div><h3>${n}</h3><small>${dims(P[k])}</small></div></div><div class="counter"><button data-k="${k}" data-diff="-1" aria-label="Remove one ${n}" ${S.q[k] === 0 ? 'disabled' : ''}>${icon('minus', 16)}</button><b>${S.q[k]}</b><button data-k="${k}" data-diff="1" aria-label="Add one ${n}" ${S.q[k] >= 12 ? 'disabled' : ''}>${icon('plus', 16)}</button></div></div>`,
      )
      .join('') +
    '<label class="check"><input type="checkbox" id="poster" ' +
    (S.poster ? 'checked' : '') +
    ' ' +
    (!allowedPoster(S) ? 'disabled' : '') +
    '>Keep the title as a poster</label>' +
    (a.qty > S.pieces.length
      ? '<div class="warn">Couldn’t fit ' +
        a.missing
          .map((n, i) => (n ? n + ' × ' + kinds[i] : ''))
          .filter(Boolean)
          .join(', ') +
        '. Try Compare layouts.</div>'
      : '') +
    '<div class="flex mt"><button class="line" id="repack" title="Automatically rearrange the pieces">Rearrange</button><button class="mint" id="fill" title="Add card wallets in unused areas">Fill gaps</button></div></section><section class="pad" id="inspector" ' +
    (v ? '' : 'hidden') +
    '></section>' +
    '<details class="pad" id="moreCuts"><summary>Print allowances</summary>' +
    measure('margin', 'Clear edge', { min: 0, max: 10, step: 0.5, value: S.margin }) +
    '<label class="check"><input type="checkbox" id="protect" ' +
    (S.protect || S.poster || S.hem ? 'checked' : '') +
    ' ' +
    (S.poster || S.hem ? 'disabled' : '') +
    '>Keep details off other cuts</label><p class="note mt">Allow for eyelets and hems. The planner leaves about 3 mm between cuts.</p></details>'
  function update() {
    repack()
    save()
    refresh(true)
  }
  document.querySelectorAll('[data-diff]').forEach(
    (b) =>
      (b.onclick = () => {
        const { k, diff } = b.dataset
        S.q[+k] += +diff
        update()
        const pair = document.querySelectorAll('[data-k="' + k + '"][data-diff]')
        const same = Array.from(pair).find((btn) => btn.dataset.diff === diff && !btn.disabled)
        const next = same || Array.from(pair).find((btn) => !btn.disabled)
        next?.focus({ preventScroll: true })
        const value = next?.parentElement.querySelector('b')
        animate(
          value,
          [
            { transform: 'scale(.86)' },
            { transform: 'scale(1.02)', color: '#ffffff' },
            { transform: 'scale(1)' },
          ],
          { duration: 275 },
        )
        animate($('sheet'), [{ opacity: 0.7 }, { opacity: 1 }], { duration: 220 })
      }),
  )
  $('poster').onchange = (e) => {
    S.poster = e.target.checked
    update()
  }
  $('protect').onchange = (e) => {
    S.protect = e.target.checked
    update()
    $('moreCuts').open = true
  }
  $('margin').onchange = (e) => {
    if (!e.target.reportValidity()) {
      e.target.value = S.margin
      return
    }
    S.margin = +e.target.value
    if (!allowedPoster(S)) S.poster = false
    update()
    $('moreCuts').open = true
  }
  $('repack').onclick = () => {
    S.shift++
    update()
  }
  $('fill').onclick = () => {
    const candidates = [0, 1, 2, 3]
      .map((i) => extraWallets(S, i))
      .sort((a, b) => b.pieces.length - a.pieces.length)
    const n = candidates[0].pieces.length - S.pieces.length
    if (n) apply(candidates[0])
    toast(
      n
        ? 'Added ' + n + ' card wallet' + (n === 1 ? '' : 's') + '.'
        : 'No extra wallet fits this arrangement.',
    )
  }
  if (!v) return
  let k = P[v.k]
  $('inspector').innerHTML =
    '<div class="between"><h3>' +
    title(S, v) +
    '</h3><small>Piece ' +
    (S.pieces.indexOf(v) + 1) +
    '</small></div><div class="miniMap"><div class="preview" id="selectedPreview">' +
    preview(v) +
    '</div><small>Cut ' +
    fmt(k.W) +
    ' × ' +
    fmt(k.H) +
    ' cm<br>Finished ' +
    dims(k) +
    '</small></div><div class="flex">' +
    measure('left', 'From left', { min: 0, step: 0.001 }) +
    measure('up', 'From top', { min: 0, step: 0.001 }) +
    '</div><small id="posHint">Measured from the banner’s top left.</small>'
  function coords() {
    $('left').value = round(v.x)
    $('up').value = round(v.y)
  }
  coords()
  // Keep the other axis at full layout precision when editing one field.
  $('left').onchange = $('up').onchange = (e) => {
    const x = e.target.id === 'left' ? $('left').valueAsNumber : v.x,
      y = e.target.id === 'up' ? $('up').valueAsNumber : v.y
    if (fits(S, v.k, x, y, clearFor(S, v))) {
      v.x = x
      v.y = y
      save()
      refresh(S.hem)
    } else {
      coords()
      toast('Overlaps another cut or a reserved area.')
    }
  }
}
export function enableDrag(S, ctx) {
  const root = $('sheetSvg')
  let drag = null
  const pos = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(root.getScreenCTM().inverse())
  function move(v, x, y, obs) {
    if (!fits(S, v.k, x, y, obs)) {
      root.classList.add('blocked')
      $('posHint').textContent = 'Outside the sheet or too close to another cut.'
      return false
    }
    root.classList.remove('blocked')
    $('posHint').textContent = 'Measured from the banner’s top left.'
    v.x = x
    v.y = y
    if (S.hem) ctx.updateMaster()
    root.innerHTML = cutSheet(S, v)
    $('left').value = x
    $('up').value = y
    $('selectedPreview').innerHTML = preview(v)
    return true
  }
  root.onpointerdown = (e) => {
    const item = e.target.closest('[data-drag]')
    if (!item || drag || e.button !== 0) return
    ctx.select(item.dataset.drag)
    const p = ctx.selected(),
      v = pos(e)
    drag = { p, id: e.pointerId, x: v.x - p.x, y: v.y - p.y, obs: clearFor(S, p), x0: p.x, y0: p.y }
    root.setPointerCapture(e.pointerId)
    e.preventDefault()
    controls(S, ctx)
    root.innerHTML = cutSheet(S, p)
  }
  root.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.id) return
    const v = pos(e)
    move(drag.p, round(v.x - drag.x), round(v.y - drag.y), drag.obs)
  }
  root.onpointerup =
    root.onpointercancel =
    root.onlostpointercapture =
      () => {
        if (!drag) return
        const { p, x0, y0 } = drag
        drag = null
        ctx.save()
        ctx.refresh(S.hem && (p.x !== x0 || p.y !== y0))
      }
  root.onkeydown = (e) => {
    const id = e.target.closest('[data-drag]')?.dataset.drag
    if (!id) return
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (!d && e.key !== 'Enter') return
    ctx.select(id)
    controls(S, ctx)
    const p = ctx.selected()
    e.preventDefault()
    const n = e.shiftKey ? 1 : 0.1
    if (d && !move(p, round(p.x + n * d[0]), round(p.y + n * d[1]), clearFor(S, p))) return
    ctx.save()
    ctx.refresh(S.hem)
    $('sheetSvg')
      .querySelector('[data-drag="' + id + '"]')
      .focus()
  }
}
