import {enter} from '../studio/motion.js'
import { capture } from './camera.js'
import { drawOverlay } from './overlay.js'
import { parseProject, state } from './project.js'
import { mix } from '../core/math.js'
import {
  remapKeepouts,
  fullFrame,
  convex,
  homography,
  inverse,
  project,
  warp,
  rectify,
  reduced,
} from './geometry.js'
import { detectBanner } from './edges.js'
import { recognize } from './recognize.js'
import {
  products,
  palettes,
  bound,
  ease,
  box,
  rectPath,
  templates,
  place,
  cmZones,
  allowed,
  pack,
} from './planner.js'
import { makeSurface, asCanvas, raster, paintRaster, demo, poster } from './images.js'
import { num, guides } from './print.js'
import { icon, dialog } from '../studio/dom.js'
import { trialSvg } from '../core/print.js'
import { createFoldView, productPreview } from './player.js'
import { checkpoints } from './history.js'
const PI = Math.PI
export function mountRecovery(openDesign, workshop, returnWorkshop) {
  const root = document.getElementById('rfstudio')
  if (!root) return
  const $ = (s) => root.querySelector('#rf-' + s)
  const canvas = $('view'),
    ctx = canvas.getContext('2d'),
    bar = $('bar'),
    panel = $('panel'),
    caption = $('caption'),
    steps = Array.from($('steps').children)
  const action = (id, fn) => {
      $(id).onclick = fn
    },
    press = (el, on) => el.setAttribute('aria-pressed', String(!!on))
  const html = (el, s) => {
      el.innerHTML = s
    },
    say = (s) => {
      $('alert').textContent = s
    }
  const btn = (id, label, on) =>
    '<button type="button" id="rf-' +
    id +
    '"' +
    (on === undefined ? '' : ' aria-pressed="' + on + '"') +
    '>' +
    label +
    '</button>'
  const row = (s, cls = 'row') => '<div class="rf-' + cls + '">' + s + '</div>'
  const select = (id, label, opts, v) =>
    '<label>' +
    label +
    '<select id="rf-' +
    id +
    '">' +
    opts
      .map(
        ([a, b]) =>
          '<option value="' +
          a +
          '"' +
          (String(a) === String(v) ? ' selected' : '') +
          '>' +
          b +
          '</option>',
      )
      .join('') +
    '</select></label>'
  const field = (id, label, n, lo = 5, hi = 2000, step = 0.1) =>
    '<label>' +
    label +
    '<input id="rf-' +
    id +
    '" type="number" min="' +
    lo +
    '" max="' +
    hi +
    '" step="' +
    step +
    '" value="' +
    n +
    '"></label>'
  const check = (id, label, on) =>
    '<label class="rf-check"><input type="checkbox" id="rf-' +
    id +
    '"' +
    (on ? ' checked' : '') +
    '>' +
    label +
    '</label>'
  const heading = (s, p = '') => '<h2>' + s + '</h2>' + (p ? '<p>' + p + '</p>' : '')
  const regionOpts = Object.keys(palettes).map((k) => [k, palettes[k][0]])
  const sizes = (W, H) =>
    row(field('width', 'Width (cm)', W) + field('height', 'Height (cm)', H), 'pair')
  let mode = 0,
    S = state(),
    step = 0,
    photoMode = false,
    drag = null,
    region = 0,
    corner = 0,
    epoch = 0,
    uploadId = 0,
    busy = false
  function snapshot() {
    const draft = {
      ...S,
      zones: S.zones.map((z) => ({ ...z })),
      q: S.q.map((p) => p.slice()),
      qty: S.qty.slice(),
      plan: S.plan ? { ...S.plan, pieces: S.plan.pieces.slice() } : null,
    }
    const signature = JSON.stringify([
      sourceKey(),
      S.zones,
      S.skip,
      S.turn,
      S.margin,
      S.qty,
      S.plan?.pieces.map(({ x, y, k, rot }) => [x, y, k, rot]),
    ])
    return { draft, region, corner, signature, step }
  }
  const history = checkpoints(
    snapshot,
    (v) => {
      const d = v.draft
      S = {
        ...d,
        q: d.q.map((p) => p.slice()),
        zones: d.zones.map((z) => ({ ...z })),
        plan: d.plan ? { ...d.plan, pieces: d.plan.pieces.slice() } : null,
      }
      region = v.region
      corner = v.corner
      go(Math.min(v.step, 2))
    },
    (back, ahead) => {
      $('undo').disabled = !back
      $('redo').disabled = !ahead
    },
  )
  action('undo', history.undo)
  action('redo', history.redo)
  function onKey(e) {
    if (
      root.hidden ||
      document.getElementById('modal').open ||
      ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)
    )
      return
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault()
      e.shiftKey ? history.redo() : history.undo()
    }
    if (step === 1 && e.key === 'Delete' && $('delete')) $('delete').click()
    if (step === 3 && e.code === 'Space' && e.target.tagName !== 'BUTTON') {
      e.preventDefault()
      $('play').click()
    }
  }
  document.addEventListener('keydown', onKey)
  let brush = 'avoid',
    custom = false
  const viewer = createFoldView($, (msg) => say(msg))
  function stop() {
    viewer.stop()
    epoch++
    busy = false
    drag = null
  }
  const sourceKey = () => JSON.stringify([S.q, S.W, S.H, S.name, S.tag, S.scheme])
  function frame(r, label) {
    const ratio = r.w / r.h
    canvas.style.setProperty('--ir', ratio)
    canvas.style.maxWidth = 'min(100%, ' + Math.round(510 * ratio) + 'px)'
    if (canvas.width !== r.w || canvas.height !== r.h) {
      canvas.width = r.w
      canvas.height = r.h
    }
    ctx.clearRect(0, 0, r.w, r.h)
    canvas.setAttribute('aria-label', label)
  }
  function getCorners() {
    const result = detectBanner(S.photo)
    S.q = result.corners
    S.notice = result.reason
  }
  function loadShot(r, sample = false) {
    custom = !sample
    photoMode = false
    region = 0
    S = state()
    mode = 0
    S.photo = r
    S.sample = sample
    if (!sample) S.W = S.H = ''
    corner = 0
    getCorners()
    go(0)
    history.reset()
  }
  function go(n) {
    const previous = step
    stop()
    canvas.style.filter = ''
    step = n
    $('workshop').hidden = false
    region = Math.min(region, Math.max(0, S.zones.length - 1))
    root.dataset.step = n
    $('board').classList.toggle('folding', n === 3)
    canvas.hidden = n === 3
    $('model').hidden = n !== 3
    $('lens').hidden = true
    $('strip').hidden = true
    html($('strip'), '')
    $('undo').hidden = $('redo').hidden = n === 3
    say('')
    html(bar, '')
    html(caption, '')
    html(panel, '')
    $('output').hidden = true
    $('back').hidden = n === 0
    $('next').disabled = false
    $('next').textContent = [
      mode ? 'Review artwork' : 'Straighten banner',
      'Choose products',
      'Preview folds',
      'Return to layout',
    ][n]
    press($('recover'), true)
    press($('design'), false)
    steps.forEach((b, i) => {
      press(b, i === n)
      b.disabled =
        i > 0 &&
        (!S.flat ||
          sourceKey() !== S.prepared ||
          (i > 1 && !S.plan) ||
          (i > 2 && !S.plan?.pieces.length))
    })
    $('status').textContent =
      (mode ? 'Imported design' : S.sample ? 'Greenovate · Sample' : S.label || 'Your photo') +
      (S.W && S.H ? '  /  ' + S.W + ' × ' + S.H + ' cm' : '')
    if (!n) startView()
    if (n === 1) reviewView()
    if (n === 2) layoutView()
    if (n === 3) foldView()
    if (previous !== n) {
      enter(panel, Math.sign(n-previous))
      enter($('board'), Math.sign(n-previous))
    }
    if (n !== 3 && S.photo) history.commit()
    if (
      previous !== n &&
      window.scrollY &&
      window.innerWidth <= 760 &&
      !document.getElementById('refold-embedded')
    )
      window.scrollTo(0, 0)
  }
  function startView() {
    const intro = mode
      ? heading('Design a banner', 'Create a new print and plan its second use.')
      : heading(
          'Recover a banner',
          'Start with the sample or import a photo with all four corners visible.',
        )
    const form = mode
      ? '<label>Event name<input id="rf-name" maxlength="64"></label><label>Tagline<input id="rf-tag" maxlength="100"></label>' +
        select(
          'tone',
          'Colours',
          [
            [0, 'Forest & lime'],
            [1, 'Indigo & apricot'],
            [2, 'Clay & gold'],
          ],
          S.scheme,
        )
      : '<button id="rf-upload">' +
        icon('upload') +
        ' Choose photo</button><button id="rf-camera">' +
        icon('cam') +
        ' Use camera</button><p class="rf-hint">Or drop a JPEG, PNG or WebP here</p>' +
        (!S.sample ? btn('sample', 'Restore sample') : '') +
        '<h3>Banner size</h3>' +
        sizes(S.W, S.H)
    html(
      panel,
      intro +
        form +
        (mode
          ? sizes(S.W, S.H)
          : '<p>Measure the actual banner edge to edge.</p><details><summary>Adjust corners by number</summary>' +
            select(
              'corner',
              'Corner',
              [
                [0, '1 · Top left'],
                [1, '2 · Top right'],
                [2, '3 · Bottom right'],
                [3, '4 · Bottom left'],
              ],
              corner,
            ) +
            row(field('cx', 'Across (%)', 0, 0, 100) + field('cy', 'Down (%)', 0, 0, 100), 'pair') +
            '</details>'),
    )
    function dirty() {
      S.W = $('width').value ? Number($('width').value) : ''
      S.H = $('height').value ? Number($('height').value) : ''
      steps.slice(1).forEach((e) => (e.disabled = true))
      say('')
      if (mode) {
        S.name = $('name').value
        S.tag = $('tag').value
        S.scheme = Number($('tone').value)
        redesign()
      }
    }
    $('width').oninput = $('height').oninput = dirty
    if (mode) {
      $('name').value = S.name
      $('tag').value = S.tag
      $('tone').onchange = $('name').oninput = $('tag').oninput = dirty
      html(bar, btn('artfile', 'Save artwork as PNG'))
      action('artfile', () => saveImage(S.photo, 'Refold-artwork.png'))
      redesign()
    } else {
      html(
        bar,
        btn('auto', icon('auto') + ' Find edges') +
          btn('full', icon('expand') + ' Full image') +
          btn('rotate', icon('reset') + ' Rotate 90°'),
      )
      action('upload', () => $('pick').click())
      action('camera', () =>
        capture(
          (r) => {
            uploadId++
            loadShot(r, false)
            S.label = 'Camera capture'
            go(0)
          },
          () => $('pick').click(),
        ),
      )
      if ($('sample'))
        action('sample', () => {
          uploadId++
          loadShot(demo(), true)
        })
      action('auto', () => {
        getCorners()
        draw()
        history.commit()
      })
      action('full', () => {
        S.q = fullFrame()
        S.notice = 'Using the entire image.'
        draw()
        history.commit()
      })
      action('rotate', () => {
        const g = makeSurface(S.photo.h, S.photo.w)
        g.translate(S.photo.h, 0)
        g.rotate(PI / 2)
        g.drawImage(asCanvas(S.photo), 0, 0)
        S.photo = raster(g)
        S.flat = null
        S.plan = null
        S.zones = []
        ;[S.W, S.H] = [S.H, S.W]
        S.prepared = ''
        getCorners()
        go(0)
        history.reset()
      })
      $('corner').onchange = () => {
        corner = Number($('corner').value)
        syncCorner()
      }
      $('cx').onchange = $('cy').onchange = () => {
        moveCorner([+$('cx').value / 100, +$('cy').value / 100])
        draw()
        history.commit()
      }
      draw()
    }
  }
  function redesign() {
    S.photo = poster(S.name, S.tag, S.scheme, bound(S.W / S.H || 1.9, 0.09, 12))
    S.q = fullFrame()
    draw()
  }
  function syncCorner() {
    $('corner').value = corner
    $('cx').value = num(S.q[corner][0] * 100)
    $('cy').value = num(S.q[corner][1] * 100)
  }
  function moveCorner(p) {
    const q = S.q.slice()
    q[corner] = p.map((x) => bound(x))
    if (convex(q)) {
      S.q = q
      S.notice = 'Corners adjusted.'
      say('')
    } else say('Keep the four corners in clockwise order.')
  }
  function prepare() {
    if (busy) return
    if (!(S.W >= 5 && S.H >= 5 && S.W <= 2000 && S.H <= 2000 && S.W / S.H >= 0.09 && S.W / S.H <= 12))
      return say(
        'Enter both dimensions between 5 and 2,000 cm. Use an aspect ratio between 0.09 and 12.',
      )
    const key = sourceKey()
    if (key === S.prepared && S.flat) return go(1)
    S.flat = mode ? S.photo : rectify(S.photo, S.q, S.W, S.H)
    const existing = S.croppedAt || S.q
    const keep = remapKeepouts(S.zones, existing, S.q)
    S.zones = keep.concat(recognize(S.flat)).slice(0, 50)
    S.croppedAt = S.q.map((v) => v.slice())
    S.plan = null
    S.prepared = key
    region = 0
    if (mode || matchMedia('(prefers-reduced-motion: reduce)').matches) return go(1)
    const id = ++epoch,
      src = reduced(S.flat, 780),
      initialRatio = S.photo.w / S.photo.h,
      finalRatio = S.W / S.H
    let start = null
    busy = true
    $('next').disabled = true
    html(caption, 'Correcting perspective…')
    const animation = (now) => {
      if (id !== epoch) return
      start ??= now
      const s = ease((now - start) / 740)
      if (s === 1) return go(1)
      const q = fullFrame().map((point, i) => point.map((x, j) => mix(S.q[i][j], x, s)))
      const ratio = mix(initialRatio, finalRatio, s),
        w = Math.round(720 * Math.min(1, ratio)),
        h = Math.round(w / ratio)
      const r = warp(src, inverse(homography(q)), w, h)
      frame(r, 'Straightening the banner')
      paintRaster(ctx, r)
      requestAnimationFrame(animation)
    }
    requestAnimationFrame(animation)
  }
  function invalid() {
    S.plan = null
    steps[2].disabled = steps[3].disabled = true
  }
  function reviewView() {
    html(
      panel,
      heading(
        'Review the artwork',
        'These boxes are suggestions. Drag a box to move it or drag a corner to resize it.',
      ) +
        select('brush', 'Drag on empty space to mark', regionOpts, brush) +
        (S.zones.length
          ? select(
              'zone',
              'Selected area',
              S.zones.map((z, i) => [i, i + 1 + ' · ' + palettes[z.type][0]]),
              region,
            ) +
            select('type', 'Treat as', regionOpts, S.zones[region].type) +
            row(btn('delete', 'Remove box') + btn('rescan', 'Rescan'))
          : '<p>No areas marked. Drag on the banner to add one.</p>' + btn('rescan', 'Rescan')) +
        check('protect', 'Keep text off all pieces', S.skip) +
        '<details><summary>' +
        (S.zones.length ? 'Position and size' : 'Add by coordinates') +
        '</summary>' +
        row(
          field('zx', 'Left (%)', 0, 0, 100) +
            field('zy', 'Top (%)', 0, 0, 100) +
            field('zw', 'Width (%)', 10, 0.1, 100) +
            field('zh', 'Height (%)', 10, 0.1, 100),
          'pair',
        ) +
        row(btn('add', 'Add area') + (S.zones.length ? btn('change', 'Update') : '')) +
        '</details>',
    )
    html(
      bar,
      '<div class="rf-legend">' +
        regionOpts
          .map(([k, t]) =>
            row(
              '<span class="rf-dot" style="background:' +
                palettes[k][1] +
                '"></span>' +
                t +
                ' ' +
                S.zones.filter((r) => r.type === k).length,
            ),
          )
          .join('') +
        '</div>',
    )
    html(
      caption,
      '<strong>Mark tears, holes and seams as Keep out.</strong>Logos and artwork guide which parts of the print face outward.',
    )
    const refresh = () => {
      invalid()
      go(1)
    }
    $('brush').onchange = () => {
      brush = $('brush').value
    }
    $('protect').onchange = () => {
      S.skip = $('protect').checked
      refresh()
    }
    $('next').textContent = S.plan ? 'View layout' : 'Plan cuts'
    action('rescan', () => {
      S.zones = S.zones
        .filter((r) => r.type === 'avoid')
        .concat(recognize(S.flat))
        .slice(0, 50)
      region = 0
      refresh()
    })
    if (S.zones.length) {
      const r = S.zones[region]
      for (const k of ['x', 'y', 'w', 'h']) $('z' + k).value = num(r[k] * 100)
      $('zone').onchange = () => {
        region = +$('zone').value
        go(1)
      }
      $('type').onchange = () => {
        r.type = $('type').value
        refresh()
      }
      action('delete', () => {
        S.zones.splice(region, 1)
        refresh()
      })
    }
    function applyRegion(replace) {
      const [x, y, w, h] = ['x', 'y', 'w', 'h'].map((k) => +$('z' + k).value / 100)
      if (!(x >= 0 && y >= 0 && w >= 0.001 && h >= 0.001 && x + w <= 1.00001 && y + h <= 1.00001))
        return say('Keep the box inside the image.')
      if (!replace && S.zones.length >= 50) return say('Remove a box before adding another.')
      const type = replace ? S.zones[region].type : $('brush').value
      if (!replace) region = S.zones.length
      S.zones[region] = { x, y, w, h, type }
      refresh()
    }
    action('add', () => applyRegion(false))
    if (S.zones.length) action('change', () => applyRegion(true))
    draw()
  }

  function planNow(other = false) {
    if (busy) return
    busy = true
    const id = ++epoch
    $('next').disabled = true
    if (other) S.alternate = (S.plan.index || 0) + 1
    else S.alternate = 0
    say('Comparing layouts…')
    setTimeout(() => {
      if (id !== epoch) return
      try {
        S.plan = pack(S.W, S.H, S.qty, S.zones, S.margin, S.skip, S.turn, S.alternate, S.flat)
        S.selected = 0
        go(2)
      } catch (e) {
        busy = false
        $('next').disabled = false
        say('Try a smaller mix of products.')
      }
    }, 24)
  }
  const partName = (p, i) => i + 1 + ' · ' + products[p.k]
  const partMenu = () =>
    select(
      'item',
      'Piece',
      S.plan.pieces.map((p, i) => [i, partName(p, i)]),
      S.selected,
    )
  function coords() {
    const p = S.plan?.pieces[S.selected]
    if (!p) return
    Array.from($('strip').children).forEach((node, i) => press(node, S.selected === i))
    $('item').value = S.selected
    $('left').value = num(p.x)
    $('top').value = num(p.y)
    $('note').textContent =
      num(p.w) + ' × ' + num(p.h) + ' cm' + (p.rot ? ' · rotated 90°' : '') + ' · from top left'
  }
  function findExtras() {
    const { pieces } = S.plan
    const modal = dialog(
      'Use the remaining material',
      '<p>Checking gaps around the existing pieces…</p>',
    )
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!modal.open) return
        const options = products
          .map((name, k) => {
            const qty = [0, 0, 0, 0]
            qty[k] = 8 - S.qty[k]
            if (!qty[k]) return null
            const fit = pack(S.W, S.H, qty, S.zones, S.margin, S.skip, S.turn, 0, S.flat, pieces)
            return fit.pieces.length ? { name, k, ...fit } : null
          })
          .filter(Boolean)
        dialog(
          'Use the remaining material',
          '<p>' +
            (options.length
              ? 'Choose one addition. Your current pieces stay where they are.'
              : 'No more patterns fit within the current limits. Try a different layout or adjust the outer margin.') +
            '</p><div id="extras">' +
            options
              .map(
                (o) =>
                  '<button><span>' +
                  icon(['folder', 'tote', 'pouch', 'wallet'][o.k]) +
                  '<strong>' +
                  o.pieces.length +
                  ' × ' +
                  o.name +
                  '</strong></span><span>+ ' +
                  (o.saved / 10000).toFixed(2) +
                  ' m² &nbsp; ' +
                  icon('plus') +
                  '</span></button>',
              )
              .join('') +
            '</div><p class="note">Each option uses the same remaining space. The planner checks up to eight of each product and respects protected areas.</p>',
        )
        Array.from(document.getElementById('extras').children).forEach(
          (button, i) =>
            (button.onclick = () => {
              const opt = options[i]
              S.qty[opt.k] += opt.pieces.length
              S.plan = {
                pieces: pieces.concat(opt.pieces),
                saved: S.plan.saved + opt.saved,
                target: S.plan.target + opt.pieces.length,
              }
              S.selected = pieces.length
              modal.close()
              go(2)
              const holder = $('strip'),
                el = holder.children[S.selected]
              holder.scrollLeft = el.offsetLeft - holder.offsetLeft - 10
            }),
        )
      }),
    )
  }
  function layoutView() {
    const { pieces, saved, target } = S.plan
    const missing = S.qty.map((v, k) => v - pieces.filter((p) => p.k === k).length)
    const count = pieces.length
    html(
      bar,
      (!mode ? btn('flat', 'Cut plan', !photoMode) + btn('original', 'On photo', photoMode) : '') +
        btn(
          'alternate',
          S.plan.count > 1
            ? 'Layout ' + (S.plan.index + 1) + ' of ' + S.plan.count + ' · Next'
            : 'Repack',
        ),
    )
    if (!mode) {
      action('flat', () => {
        photoMode = false
        go(2)
      })
      action('original', () => {
        photoMode = true
        go(2)
      })
    }
    action('alternate', () => planNow(true))
    html(
      panel,
      heading('Cut layout') +
        row(
          '<b>' +
            count +
            ' of ' +
            target +
            ' pieces fit</b>' +
            (saved / 10000).toFixed(2) +
            ' m² planned for reuse<br>Equivalent in area to ' +
            (saved / 623.7).toFixed(1) +
            ' A4 sheets',
          'stats',
        ) +
        btn('extra', icon('plus') + 'Find room for more') +
        (count < target
          ? '<p class="rf-warn">Couldn’t place ' +
            missing
              .map((n, k) => (n ? n + ' × ' + products[k] : ''))
              .filter(Boolean)
              .join(', ') +
            '.</p>'
          : '') +
        '<details ' +
        (!count ? 'open' : '') +
        '><summary>Edit products and spacing</summary><div class="rf-stack">' +
        row(products.map((s, k) => field('qty' + k, s, S.qty[k], 0, 8, 1)).join(''), 'pair') +
        field('edge', 'Outer margin (cm)', S.margin, 0, 100) +
        check('skip', 'Keep all text off pieces', S.skip) +
        check('turn', 'Allow quarter turns', S.turn) +
        btn('arrange', 'Update layout') +
        '</div></details>' +
        (count
          ? partMenu() +
            '<p id="rf-note"></p>' +
            row(
              field('left', 'Left (cm)', 0, 0, S.W, 0.001) + field('top', 'Top (cm)', 0, 0, S.H, 0.001),
              'pair',
            ) +
            row(btn('move', 'Move') + btn('turnone', 'Turn 90°')) +
            '<details class="rf-export"><summary>Download cutting guides</summary><div class="rf-stack">' +
            btn('whole', 'Banner SVG') +
            btn('piece', 'One pattern SVG') +
            btn('testprint', 'A4 test with artwork') +
            btn('reference', 'Annotated map PNG') +
            btn('list', 'Cut list CSV') +
            '<p>Print at 100%. Solid outlines are cuts, red marks are slits, dashes are folds and dots are stitches.</p></div></details>'
          : '<p>Try fewer items, smaller products or a narrower margin.</p>'),
    )

    $('next').disabled = !count
    action('extra', findExtras)
    action('arrange', () => {
      const q = products.map((_, k) => Number($('qty' + k).value)),
        m = +$('edge').value
      if (
        !q.some(Boolean) ||
        q.some((v) => v < 0 || v > 8 || !Number.isInteger(v)) ||
        !(m >= 0 && m <= 100)
      )
        return say('Choose 0–8 of each, at least one product, and a margin from 0 to 100 cm.')
      S.qty = q
      S.margin = m
      S.skip = $('skip').checked
      S.turn = $('turn').checked
      planNow()
    })
    if (count) {
      strip()
      coords()
      action('testprint', trial)
      action('reference', () =>
        canvas.toBlob((b) => {
          if (b) fileOut('Refold-map.png', b, 'image/png')
        }, 'image/png'),
      )
      $('item').onchange = () => {
        S.selected = +$('item').value
        coords()
        draw()
        say('')
      }
      for (const id of ['move', 'turnone'])
        action(id, () => {
          const p = pieces[S.selected]
          if (
            movePiece(place(p.k, +$('left').value, +$('top').value, id === 'turnone' ? !p.rot : p.rot))
          ) {
            coords()
            draw()
            repaint(S.selected)
            history.commit()
          }
        })
      action('whole', () => fileOut('Refold-banner.svg', guides(pieces, S.W, S.H), 'image/svg+xml'))
      action('piece', () =>
        fileOut('Refold-pattern.svg', guides([pieces[S.selected]], S.W, S.H, true), 'image/svg+xml'),
      )
      action('list', () =>
        fileOut(
          'Refold-cuts.csv',
          [
            'Number,Product,Left cm,Top cm,Width cm,Height cm,Clockwise degrees',
            ...pieces.map((p, i) =>
              [i + 1, products[p.k], num(p.x), num(p.y), num(p.w), num(p.h), p.rot ? 90 : 0].join(','),
            ),
          ].join(String.fromCharCode(10)),
          'text/csv',
        ),
      )
    }
    html(
      caption,
      '<strong>' +
        (photoMode && !mode ? 'Projected onto the original photo' : 'Drag a piece to move it') +
        '</strong>Solid edges cut · dashed lines fold · red slits interlock' +
        (photoMode && !mode
          ? '<span>Check alignment here. Use the measured SVG for cutting.</span>'
          : ''),
    )
    draw()
  }
  function movePiece(p) {
    const other = S.plan.pieces.filter((v, i) => i !== S.selected).flatMap((v) => v.blocks)
    const avoid = cmZones(S.zones, S.W, S.H).filter(
      (z) => z.type === 'avoid' || (S.skip && z.type === 'text'),
    )
    if (!allowed(p, S.W, S.H, S.margin, other, avoid)) {
      say('That position crosses a piece, a protected area or the margin.')
      return false
    }
    S.plan.pieces[S.selected] = p
    say('')
    return true
  }
  function draw() {
    drawOverlay({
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
    })
  }
  function pointer(e) {
    const r = canvas.getBoundingClientRect()
    let x = bound((e.clientX - r.left) / r.width),
      y = bound((e.clientY - r.top) / r.height)
    if (step === 2 && photoMode && !mode) [x, y] = project(inverse(homography(S.q)), x, y)
    return step === 2 ? [x * S.W, y * S.H] : [x, y]
  }
  const contains = (b, x, y) => x >= b.x && y >= b.y && x <= b.x + b.w && y <= b.y + b.h
  canvas.onpointerdown = (e) => {
    if (busy || e.button !== 0 || drag) return
    const [x, y] = pointer(e)
    if (step === 0) {
      if (mode) return
      const r = canvas.getBoundingClientRect(),
        dist = S.q.map(([u, v]) => Math.hypot((x - u) * r.width, (y - v) * r.height))
      if (Math.min(...dist) > 42) return
      corner = dist.indexOf(Math.min(...dist))
      syncCorner()
      drag = { x, y }
      draw()
    } else if (step === 1) {
      const current = S.zones[region],
        r = canvas.getBoundingClientRect()
      const target = current
        ? rectPath(current).findIndex(
            ([u, v]) => Math.hypot((x - u) * r.width, (y - v) * r.height) < 12,
          )
        : -1
      const i =
        target >= 0
          ? region
          : S.zones
              .map((z, i) => ({ z, i }))
              .filter((o) => contains(o.z, x, y))
              .sort((a, b) => a.z.w * a.z.h - b.z.w * b.z.h)[0]?.i
      if (i != null) {
        region = i
        drag = { x, y, original: { ...S.zones[i] }, handle: target }
        draw()
      } else drag = { x, y }
    } else if (step === 2) {
      const i = S.plan.pieces.findIndex((p) => p.blocks.some((b) => contains(b, x, y)))
      if (i < 0) return
      S.selected = i
      const p = S.plan.pieces[i]
      drag = { p, x, y }
      coords()
      draw()
    } else return
    drag.id = e.pointerId
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.id) return
    const [x, y] = pointer(e),
      dx = x - drag.x,
      dy = y - drag.y
    if (step === 0) moveCorner([x, y])
    if (step === 1 && drag.original) {
      const z = drag.original,
        h = drag.handle
      if (h < 0)
        S.zones[region] = { ...z, x: bound(z.x + dx, 0, 1 - z.w), y: bound(z.y + dy, 0, 1 - z.h) }
      else {
        const [u, v] = rectPath(z)[(h + 2) % 4]
        const xx = h === 1 || h === 2 ? Math.max(u + 0.004, x) : Math.min(u - 0.004, x)
        const yy = h === 2 || h === 3 ? Math.max(v + 0.004, y) : Math.min(v - 0.004, y)
        S.zones[region] = {
          ...z,
          ...box(Math.min(xx, u), Math.min(yy, v), Math.abs(xx - u), Math.abs(yy - v)),
        }
      }
      drag.changed = true
    } else if (step === 1)
      drag.box = {
        ...box(Math.min(drag.x, x), Math.min(drag.y, y), Math.abs(dx), Math.abs(dy)),
        type: $('brush').value,
      }
    if (step === 2) {
      const p = drag.p
      movePiece(place(p.k, Math.round((p.x + dx) * 10) / 10, Math.round((p.y + dy) * 10) / 10, p.rot))
      coords()
    }
    draw()
  }
  canvas.onpointerup = (e) => {
    if (!drag || e.pointerId !== drag.id) return
    const d = drag
    drag = null
    if (step === 1) {
      if (d.original) {
        if (d.changed) invalid()
      } else if (d.box && d.box.w > 0.008 && d.box.h > 0.008) {
        if (S.zones.length >= 50) {
          say('Remove a box before adding another.')
          draw()
          return
        }
        region = S.zones.length
        S.zones.push(d.box)
        invalid()
      } else {
        const [x, y] = pointer(e),
          i = S.zones.findIndex((z) => contains(z, x, y))
        if (i >= 0) region = i
      }
      go(1)
    }
    if (step === 0) draw()
    if (step === 2) repaint(S.selected)
    if (step !== 1) history.commit()
  }
  canvas.onpointercancel = canvas.onpointerup

  function strip() {
    const holder = $('strip')
    const items = S.plan.pieces
    holder.hidden = !items.length
    if (!items.length) return
    html(
      holder,
      items
        .map(
          (p, i) =>
            '<button aria-pressed="' +
            (i === S.selected) +
            '" type="button" class="rf-thumb"><canvas width="192" height="116" aria-hidden="true"></canvas><span>' +
            partName(p, i) +
            '</span></button>',
        )
        .join(''),
    )
    const id = epoch
    const queue = items.map((p, i) => i)
    for (const [i, b] of Array.from(holder.children).entries()) {
      b.onclick = () => {
        S.selected = i
        coords()
        draw()
        say('')
      }
    }
    function more() {
      if (epoch !== id || step !== 2) return
      if (queue.length) repaint(queue.shift())
      if (queue.length) requestAnimationFrame(more)
    }
    requestAnimationFrame(more)
  }
  function repaint(i) {
    const c = $('strip').children[i]?.firstChild
    if (c) productPreview(c, S.plan.pieces[i], S)
  }
  function trial() {
    const p = S.plan.pieces[S.selected]
    const design = {
      W: S.W,
      H: S.H,
      q: [1, 1, 1, 1],
      recovered: asCanvas(S.flat).toDataURL('image/jpeg', 0.95),
    }
    const output = trialSvg(design, { ...p, id: 'piece-0' })
    fileOut('Refold-A4-test.svg', output, 'image/svg+xml')
  }
  function foldView() {
    const p = S.plan.pieces[S.selected],
      t = templates[p.k]
    html(
      panel,
      heading('Fold in 3D') +
        partMenu() +
        '<p>Finished size · ' +
        t.fw +
        ' × ' +
        t.fh +
        ' cm</p><div id="rf-chapters"></div>' +
        row(btn('result', 'Finished view') + btn('replay', 'Replay')) +
        btn('testprint', 'A4 test pattern'),
    )
    $('item').onchange = () => {
      S.selected = +$('item').value
      go(3)
    }
    action('testprint', trial)
    viewer.show(S, p, photoMode && !mode)
  }

  function fileOut(name, data, mime) {
    $('filelabel').textContent = name
    $('source').value = typeof data === 'string' ? data : ''
    $('output').hidden = typeof data !== 'string' || !document.getElementById('refold-embedded')
    try {
      const link = document.createElement('a')
      link.href = URL.createObjectURL(
        typeof data === 'string' ? new Blob([data], { type: mime }) : data,
      )
      link.download = name
      root.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(link.href), 30000)
    } catch {
      say('The viewer blocked the download. Use the file contents below if available.')
    }
  }
  function saveImage(r, name) {
    asCanvas(r).toBlob((b) => {
      if (b) fileOut(name, b, 'image/png')
      else say('Unable to create an image.')
    }, 'image/png')
  }
  function fromFile(file, callback) {
    const reader = new FileReader()
    reader.onerror = () => say('The file could not be read.')
    reader.onload = () => callback(reader.result)
    if (!file) return
    if (file.size > 32 * 1024 * 1024) return say('Choose a file under 32 MB.')
    if (file.type === 'application/json' || file.name.toLowerCase().endsWith('.json'))
      reader.readAsText(file)
    else reader.readAsDataURL(file)
  }
  function decodeImage(url, done) {
    if (!/^data:image\/(png|jpeg|webp);base64,/i.test(url))
      return say('Choose a JPEG, PNG or WebP image.')
    const id = ++uploadId,
      image = new Image()
    image.onload = () => {
      if (id !== uploadId) return
      const ratio = Math.min(1, 2200 / Math.max(image.naturalWidth, image.naturalHeight))
      const w = Math.round(image.naturalWidth * ratio),
        h = Math.round(image.naturalHeight * ratio)
      if (Math.min(w, h) < 40) return say('Choose a larger image.')
      const g = makeSurface(w, h)
      g.fillStyle = '#fff'
      g.fillRect(0, 0, w, h)
      g.drawImage(image, 0, 0, w, h)
      done(raster(g))
    }
    image.onerror = () => say('Unable to open this picture.')
    image.src = url
  }
  function saveProject() {
    const { W, H, q, zones, qty, skip, turn, margin, scheme, name, tag, selected } = S
    const ready = sourceKey() === S.prepared
    if (!ready && S.flat)
      return say('Straighten the banner again to keep your adjustments before saving.')
    if (!(W >= 5 && H >= 5 && W <= 2000 && H <= 2000 && W / H >= 0.09 && W / H <= 12))
      return say('Set a valid measured width and height before saving.')
    const items = ready && S.plan ? S.plan.pieces.map(({ k, x, y, rot }) => ({ k, x, y, rot })) : null
    const data = {
      version: 7,
      production: S.production,
      label: S.label,
      mode,
      W,
      H,
      q,
      qty,
      skip,
      turn,
      margin,
      scheme,
      name,
      tag,
      selected,
      zones: ready ? zones : null,
      items,
      photo: mode ? null : asCanvas(S.photo).toDataURL('image/png'),
    }
    fileOut('Refold-project.json', JSON.stringify(data), 'application/json')
  }
  function openProject(raw) {
    try {
      const { p, draft } = parseProject(raw)
      function restore(photo) {
        draft.photo = photo
        draft.production = p.production
        draft.label = String(p.label || '').slice(0, 72)
        S = draft
        mode = p.mode
        if (p.zones !== null) {
          S.croppedAt = S.q.map((v) => v.slice())
          S.flat = mode ? photo : rectify(S.photo, S.q, S.W, S.H)
          S.prepared = sourceKey()
        }
        region = 0
        photoMode = false
        custom = true
        go(S.plan ? 2 : S.flat ? 1 : 0)
        history.reset()
      }
      if (p.mode) restore(poster(draft.name, draft.tag, draft.scheme, p.W / p.H))
      else decodeImage(p.photo, restore)
    } catch {
      say('Choose a valid Refold V5, V6 or V7 project JSON file.')
    }
  }
  function bind() {
    action('save', saveProject)
    action('workshop', () => {
      stop()
      if (step >= 2 && S.plan) workshop(S)
      else returnWorkshop()
    })
    action('dismiss', () => {
      $('output').hidden = true
      $('source').value = ''
    })
    $('source').onclick = () => $('source').select()
    action('open', () => $('load').click())
    $('load').onchange = (e) => {
      const f = e.target.files[0]
      if (f) fromFile(f, openProject)
      e.target.value = ''
    }
    function importImage(file) {
      if (!file) return
      const token = ++uploadId
      fromFile(file, (url) => {
        if (token === uploadId)
          decodeImage(url, (img) => {
            loadShot(img, false)
            S.label = file.name
            go(0)
          })
      })
    }
    $('pick').onchange = (e) => {
      importImage(e.target.files[0])
      e.target.value = ''
    }
    root.ondragover = (e) => {
      e.preventDefault()
      if (!step) $('drop').hidden = false
    }
    root.ondragleave = (e) => {
      if (!root.contains(e.relatedTarget)) $('drop').hidden = true
    }
    root.ondrop = (e) => {
      e.preventDefault()
      $('drop').hidden = true
      if (!step) importImage(e.dataTransfer.files[0])
      else say('Go to Banner before replacing the photo.')
    }
    document.addEventListener('paste', (e) => {
      if (!step && !root.hidden && e.clipboardData?.files.length) importImage(e.clipboardData.files[0])
    })
    action('design', () => {
      stop()
      uploadId++
      root.hidden = true
      openDesign()
    })
    action('recover', () => {
      go(0)
    })
    action('back', () => go(step - 1))
    action('next', () => {
      if (step === 0) prepare()
      else if (step === 1) {
        photoMode = false
        if (S.plan) go(2)
        else planNow()
      } else if (step === 2) go(3)
      else go(2)
    })
    steps.forEach((el, i) => {
      el.onclick = () => go(i)
    })
  }
  bind()
  return {
    piece(i, fold) {
      S.selected = i
      go(fold ? 3 : 2)
      if (window.scrollY) window.scrollTo(0, 0)
    },
    custom: () => custom,
    resume(pixels) {
      if (pixels) {
        loadShot(pixels, false)
        S.W = pixels.W
        S.H = pixels.H
        S.q = fullFrame()
        S.qty = pixels.qty
        S.notice = 'Using the full design at its original size.'
        S.label = 'Studio design'
        S.flat = pixels
        S.prepared = sourceKey()
        S.croppedAt = S.q.map((v) => v.slice())
        S.zones = recognize(pixels)
        go(1)
        history.reset()
      } else if (!S.photo) loadShot(demo(), true)
      else go(step)
    },
  }
}
