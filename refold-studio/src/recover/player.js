import { makeRenderer } from '../fold/gpu.js'
import { projectModel } from '../fold/software.js'
import { camera, guidedOrbit } from '../fold/camera.js'
import { detail, detailGraphic } from '../fold/details.js'
import { stages, duration, activeIndex } from '../fold/sequence.js'
import { P } from '../core/patterns.js'
import { icon } from '../studio/dom.js'
import { bound, ramp } from './planner.js'
import { homography, project, fullFrame } from './geometry.js'
import { asCanvas } from './images.js'
const material = { mm: 0.45, finish: 'canvas' }
function texture(s) {
  return { data: s.flat.data, w: s.flat.w, h: s.flat.h, W: s.W, H: s.H }
}
export function productPreview(canvas, p, s) {
  const { width: w, height: h } = canvas
  const ctx = canvas.getContext('2d')
  const pixels = projectModel(
    p,
    1,
    texture(s),
    w,
    h,
    { yaw: -0.22, pitch: 0.22, auto: false, zoom: 1.04 },
    material,
  )
  ctx.putImageData(new ImageData(pixels, w, h), 0, 0)
}
// Unproject the print on the actual pattern, then turn the piece face down.
export function pickup(s, p, photo, progress, width, height) {
  const src = photo ? s.photo : s.flat
  const scale = Math.min(width / src.w, height / src.h)
  const M = homography(photo ? s.q : fullFrame()),
    pattern = P[p.k]
  return {
    blend: ramp(progress, 0.1, 0.53),
    angle: Math.PI * (1 - ramp(progress, 0.45, 0.98)),
    origin(x, y) {
      const u = x + (pattern.a || 0),
        v = (p.k === 1 ? 74 : pattern.foot) - y
      const [i, j] = p.point([u, v])
      const [nx, ny] = project(M, i / s.W, j / s.H)
      return [width * 0.5 + (nx - 0.5) * src.w * scale, height * 0.5 + (ny - 0.5) * src.h * scale]
    },
  }
}
export function createFoldView($, say) {
  let canvas = $('model'),
    renderer,
    prepared = false,
    id = 0,
    shown = false,
    playing = false,
    start = 0,
    stamp = 0,
    drag = null
  let time = 0,
    view,
    tex,
    piece,
    session,
    photo = false,
    chapter = -1,
    target = 1,
    speed = 1,
    seq,
    stock = { ...material }
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  const intro = 2000
  const total = () => duration(piece.k) + intro
  const elapsed = () => bound((time - intro) / duration(piece.k))
  function setPlaying(on) {
    playing = on
    cancelAnimationFrame(id)
    const el = $('play')
    if (el) {
      el.innerHTML = icon(on ? 'pause' : time >= total() ? 'reset' : 'play')
      el.setAttribute('aria-label', on ? 'Pause' : 'Play')
    }
  }
  function stop() {
    shown = false
    playing = false
    cancelAnimationFrame(id)
    drag = null
    clearBackground()
  }
  function clearBackground() {
    const b = $('under')
    if (b) b.remove()
  }
  function draw() {
    if (!shown) return
    const lens = $('lens')
    const w = canvas.width,
      h = canvas.height,
      t = elapsed(),
      u = bound(time / intro)
    const pose = u < 1 ? { ...view, lift: pickup(session, piece, photo, u, w, h) } : view
    if ($('under')) $('under').style.opacity = 0.76 * (1 - ramp(u, 0.13, 0.54))
    if (renderer) renderer.draw(piece, t, tex, pose, stock)
    else {
      const data = projectModel(piece, t, tex, w, h, pose, stock)
      canvas.getContext('2d').putImageData(new ImageData(data, w, h), 0, 0)
    }
    const info = view.guided && detail(P[piece.k], t, stock.mm)
    lens.hidden = !info
    if (info) {
      lens.style.opacity = info.opacity
      lens.innerHTML =
        '<div><b>' +
        info.title +
        '</b><span>' +
        info.value +
        '</span></div>' +
        detailGraphic(info) +
        '<div><span>' +
        info.key[0] +
        '</span><span>' +
        info.key[1] +
        '</span></div>'
    }
    const idx = u < 1 ? -1 : activeIndex(piece.k, t)
    if (chapter !== idx) {
      chapter = idx
      Array.from($('chapters').children).forEach((b, i) => b.setAttribute('aria-pressed', i === idx))
      $('caption').innerHTML =
        idx < 0
          ? '<strong>Lift the pattern from the banner</strong>Turn the printed side down.'
          : '<strong>' + seq[idx][2] + '</strong><span>' + seq[idx][3] + '</span>'
    }
    $('time').value = Math.round((1000 * time) / total())
    $('seconds').textContent = (time / 1000).toFixed(1) + ' s'
    $('guided').setAttribute('aria-pressed', !!view.guided)
  }
  function tick(now) {
    if (!shown || !playing) return
    time = Math.min(target, time + bound(now - stamp, 0, 90) * speed)
    stamp = now
    if (time >= target) setPlaying(false)
    draw()
    if (playing) id = requestAnimationFrame(tick)
  }
  function run(to = total()) {
    target = to
    stamp = performance.now()
    setPlaying(true)
    id = requestAnimationFrame(tick)
  }
  function jump(v) {
    setPlaying(false)
    time = v
    draw()
  }
  function bindCanvas() {
    canvas.onpointerdown = (e) => {
      if (!shown || e.button !== 0) return
      setPlaying(false)
      if (time < intro) time = intro
      const cam = camera(piece.k, elapsed(), view, canvas.width, canvas.height)
      drag = { x: e.clientX, y: e.clientY, yaw: cam.yaw, pitch: cam.pitch }
      canvas.setPointerCapture(e.pointerId)
    }
    canvas.onpointermove = (e) => {
      if (!drag) return
      view = {
        ...view,
        auto: false,
        guided: false,
        yaw: drag.yaw + (e.clientX - drag.x) * 0.009,
        pitch: bound(drag.pitch - (e.clientY - drag.y) * 0.009, -1.42, 1.42),
      }
      draw()
    }
    canvas.onpointerup =
      canvas.onpointercancel =
      canvas.onlostpointercapture =
        () => {
          drag = null
        }
    canvas.onwebglcontextlost = (e) => {
      e.preventDefault()
      renderer = null
      replace()
      if (shown) draw()
    }
  }
  function replace() {
    const next = canvas.cloneNode(false)
    canvas.replaceWith(next)
    canvas = next
    bindCanvas()
  }
  function show(s, p, onPhoto) {
    session = s
    piece = p
    photo = onPhoto
    tex = texture(s)
    view = guidedOrbit()
    shown = true
    chapter = -2
    seq = stages(p.k)
    if (!prepared) {
      prepared = true
      try {
        renderer = makeRenderer(canvas)
      } catch {
        replace()
      }
      bindCanvas()
    }
    canvas.width = renderer ? 1260 : 820
    canvas.height = Math.round(canvas.width * 0.612)
    const under = document.createElement('canvas')
    under.id = 'rf-under'
    under.width = canvas.width
    under.height = canvas.height
    under.setAttribute('aria-hidden', 'true')
    const src = photo ? s.photo : s.flat
    const k = Math.min(under.width / src.w, under.height / src.h)
    under
      .getContext('2d')
      .drawImage(
        asCanvas(src),
        (under.width - src.w * k) / 2,
        (under.height - src.h * k) / 2,
        src.w * k,
        src.h * k,
      )
    canvas.before(under)
    $('chapters').innerHTML = seq
      .map((r, i) => '<button><span>' + (i + 1) + '</span>' + r[2] + '</button>')
      .join('')
    Array.from($('chapters').children).forEach(
      (b, i) =>
        (b.onclick = () => {
          view = guidedOrbit()
          const a = intro + seq[i][0] * duration(piece.k),
            end = intro + seq[i][1] * duration(piece.k)
          if (reduced()) jump(end - (i === seq.length - 1 ? 0 : 80))
          else {
            jump(a)
            run(end - (i === seq.length - 1 ? 0 : 60))
          }
        }),
    )
    $('bar').innerHTML =
      '<div class="rf-transport"><button id="rf-play"></button><input type="range" min="0" max="1000" aria-label="Fold progress" id="rf-time"><span id="rf-seconds"></span><select aria-label="Playback speed" id="rf-speed">' +
      [0.25, 0.5, 0.75, 1, 1.5, 2]
        .map((n) => '<option value="' + n + '">' + n + '×</option>')
        .join('') +
      '</select></div><div class="rf-row"><button id="rf-guided">Guided</button><button id="rf-front">Front</button><button id="rf-backView">Back</button><button id="rf-minus" aria-label="Zoom out">−</button><button id="rf-plus" aria-label="Zoom in">+</button></div>'
    $('speed').value = speed
    $('speed').onchange = () => (speed = Number($('speed').value))
    $('time').oninput = () => jump((+$('time').value * total()) / 1000)
    $('guided').onclick = () => {
      view = guidedOrbit()
      draw()
    }
    for (const [k, yaw] of [
      ['front', 0],
      ['backView', Math.PI],
    ])
      $(k).onclick = () => {
        view = { yaw, pitch: 0, auto: false, zoom: 1 }
        jump(Math.max(intro, time))
      }
    for (const [k, m] of [
      ['minus', 1 / 1.2],
      ['plus', 1.2],
    ])
      $(k).onclick = () => {
        view.zoom = bound(view.zoom * m, 0.6, 2.5)
        draw()
      }
    $('result').onclick = () => {
      view = guidedOrbit()
      jump(total())
    }
    $('replay').onclick = () => {
      view = guidedOrbit()
      jump(0)
      run()
    }
    $('play').onclick = () => {
      if (playing) setPlaying(false)
      else if (time >= total()) $('replay').click()
      else run()
    }
    jump(reduced() ? total() : 0)
    if (!reduced()) run()
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && shown) setPlaying(false)
  })
  return { stop, show }
}
