import { animate } from './motion.js'
import { measure } from './measure.js'
import { $, toast } from './dom.js'
import { palettes, monochrome, isMonochrome, scene, datePanel } from '../core/art.js'
import { svg } from '../core/svg.js'
import { allowedPoster } from '../core/patterns.js'
import { valid } from '../core/planner.js'
import { uploads } from './upload.js'
export function designPanel(S, { refresh, repack, save }) {
  $('dimensions').innerHTML =
    measure('W', 'Width', { min: 30, max: 500 }) + measure('H', 'Height', { min: 25, max: 350 })
  function artwork() {
    refresh(true)
  }
  function changed() {
    const pending = !$('apply').hidden ? [$('W').value, $('H').value] : null
    sync()
    if (pending && (+pending[0] !== S.W || +pending[1] !== S.H)) {
      $('W').value = pending[0]
      $('H').value = pending[1]
      $('apply').hidden = $('discardSize').hidden = false
    }
    artwork()
    save()
  }
  function check() {
    $('monoColor').setAttribute('aria-pressed', isMonochrome(S.col))
    $('resetColor').setAttribute('aria-pressed', S.col.every((c, i) => c === palettes[S.style][i]))
    const lum = (hex) =>
      [0.2126, 0.7152, 0.0722].reduce((s, f, i) => {
        const x = parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16) / 255
        return s + f * (x < 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
      }, 0)
    const base = lum(S.col[0]),
      ratio = (i) => (Math.max(base, lum(S.col[i])) + 0.05) / (Math.min(base, lum(S.col[i])) + 0.05)
    $('sizeNote').textContent =
      Math.min(ratio(5), ratio(3)) < 3
        ? 'Low text contrast. Change the palette.'
        : S.W / S.H < 1.4 || S.W / S.H > 3
          ? 'Try a wider landscape format near 2:1 for this design.'
          : ''
    $('hemNote').hidden = !S.hem
    $('hemNote').textContent = datePanel(S)
      ? 'The date will sit in the first tote’s 2 cm hem.'
      : 'Add a date and a tote to move it into the hem.'
  }
  function sync() {
    for (let k of ['name', 'tag', 'org', 'date', 'venue', 'W', 'H', 'focus']) $(k).value = S[k]
    $('hem').checked = S.hem
    $('apply').hidden = $('discardSize').hidden = true
    for (const k of ['W', 'H']) $(k).dataset.applied = S[k]
    $('variantField').hidden = !!S.photo
    $('variant').selectedIndex = S.variant
    $('looks').innerHTML = ['Hills', 'Flow', 'Bloom']
      .map(
        (s, i) =>
          '<button class="look ' +
          (S.style === i && !S.photo ? 'active' : '') +
          '" aria-pressed="' +
          (S.style === i && !S.photo) +
          '" data-look="' +
          i +
          '">' +
          svg('0 0 1680 840', scene(i, isMonochrome(S.col) ? monochrome : palettes[i]), 'preserveAspectRatio="xMidYMid slice"') +
          s +
          '</button>',
      )
      .join('')
    document.querySelectorAll('[data-look]').forEach(
      (b) =>
        (b.onclick = () => {
          S.style = +b.dataset.look
          S.photo = ''
          if (!isMonochrome(S.col)) S.col = [...palettes[S.style]]
          changed()
          animate($('sheet'), [{ opacity: 0.6 }, { opacity: 1 }])
          document.querySelector('[data-look="' + S.style + '"]')?.focus({ preventScroll: true })
        }),
    )
    $('swatches').innerHTML = S.col
      .map(
        (x, i) =>
          '<label><input aria-label="' +
          ['Background', 'Shadow', 'Middle tone', 'Highlight', 'Accent', 'Text'][i] +
          '" type="color" value="' +
          x +
          '"></label>',
      )
      .join('')
    document.querySelectorAll('#swatches input').forEach((el, i) => {
      el.oninput = () => {
        S.col[i] = el.value
        check()
        artwork()
      }
      el.onchange = save
    })
    $('assets').innerHTML = ['logo', 'photo']
      .map((k) => (S[k] ? '<button class="link" data-remove="' + k + '">Remove ' + k + '</button>' : ''))
      .join(' ')
    document.querySelectorAll('[data-remove]').forEach(
      (b) =>
        (b.onclick = () => {
          S[b.dataset.remove] = ''
          changed()
        }),
    )
    $('photoTools').hidden = !S.photo
    check()
  }
  for (let k of ['name', 'tag', 'org', 'date', 'venue', 'focus']) {
    $(k).oninput = (e) => {
      S[k] = k === 'focus' ? +e.target.value : e.target.value
      if (!valid(S)) {
        repack()
        toast('Moved pieces away from the event details.')
      }
      check()
      artwork()
    }
    $(k).onchange = save
  }
  for (let k of ['W', 'H']) {
    $(k).oninput = () =>
      ($('apply').hidden = $('discardSize').hidden = S.W === +$('W').value && S.H === +$('H').value)
    $(k).onkeydown = (e) => {
      if (e.key === 'Enter' && !$('apply').hidden) $('apply').click()
    }
  }
  $('apply').onclick = () => {
    if (!$('W').reportValidity() || !$('H').reportValidity()) return
    S.W = +$('W').value
    S.H = +$('H').value
    if (!allowedPoster(S)) S.poster = false
    repack()
    changed()
    toast('New size applied. Check the cut plan.')
  }
  $('variant').onchange = (e) => {
    S.variant = e.target.selectedIndex
    changed()
    animate($('sheet'), [{ opacity: 0.6 }, { opacity: 1 }])
  }
  $('hem').onchange = (e) => {
    S.hem = e.target.checked
    if (!valid(S)) repack()
    changed()
  }
  $('monoColor').onclick = () => {
    S.col = [...monochrome]
    changed()
  }
  $('resetColor').onclick = () => {
    S.col = [...palettes[S.style]]
    changed()
  }
  uploads(S, changed)
  sync()
}
