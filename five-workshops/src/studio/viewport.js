import { cameraBetween } from '../fold/transition.js'
import { reduced } from './motion.js'
import { makeRenderer } from '../fold/gpu.js'
import { projectModel } from '../fold/software.js'
import { updateLens } from './lens.js'
import { orbit, guidedOrbit, camera } from '../fold/camera.js'
import { P } from '../core/patterns.js'
import { clamp } from '../core/math.js'
import { $ } from './dom.js'
// Reuse the same context across products and navigation changes.
// Timeline state lives in the player, camera and pointer state stay here.
export function createViewport(pause, read) {
  let canvas, gpu, view, drag, flight, raf
  function actual() {
    if (!flight) return view
    const { piece, t } = read()
    const u = (performance.now() - flight.start) / flight.ms
    if (u >= 1 || reduced()) {
      flight = null
      return view
    }
    return cameraBetween(piece.k, t, flight.from, view, u)
  }
  function glide(destination, ms = 445) {
    cancelAnimationFrame(raf)
    const from = actual()
    flight = reduced() ? null : { from, start: performance.now(), ms }
    view = destination
    viewBadge()
    const update = () => {
      if (!read().shown || !flight) return
      if (!read().playing) draw()
      if (flight && read().texture && !read().playing) raf = requestAnimationFrame(update)
    }
    draw()
    if (flight) raf = requestAnimationFrame(update)
  }
  // Switching to free orbit begins at the actual animated camera pose.
  function manual() {
    if (flight) {
      view = actual()
      flight = null
      cancelAnimationFrame(raf)
    }
    if (!view.auto) return
    const { piece, t } = read()
    const pose = camera(piece.k, t, view, 1, 1)
    view = { ...view, yaw: pose.yaw, pitch: pose.pitch, auto: false }
    viewBadge()
  }
  function viewBadge() {
    const index = view.auto
      ? view.guided
        ? 0
        : 1
      : view.pitch === 0 && view.yaw === 0
        ? 2
        : view.pitch === 0 && view.yaw === Math.PI
          ? 3
          : -1
    document
      .querySelectorAll('[data-view]')
      .forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)))
  }
  function init() {
    if (canvas) return
    canvas = document.createElement('canvas')
    try {
      gpu = makeRenderer(canvas)
    } catch {
      gpu = null
      canvas = document.createElement('canvas')
    }
    canvas.tabIndex = 0
    canvas.setAttribute('aria-label', 'Rotate the model by dragging or using the arrow keys')
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault()
      pause()
      canvas.remove()
      canvas = null
      gpu = null
      if (read().shown) {
        init()
        $('viewer').prepend(canvas)
        draw()
      }
    })
    canvas.onpointerdown = (e) => {
      if (e.button !== 0) return
      pause()
      manual()
      drag = [e.clientX, e.clientY, view.yaw, view.pitch]
      canvas.setPointerCapture(e.pointerId)
    }
    canvas.onpointermove = (e) => {
      if (!drag) return
      view.yaw = drag[2] + (e.clientX - drag[0]) * 0.009
      view.pitch = clamp(drag[3] - (e.clientY - drag[1]) * 0.009, -1.42, 1.42)
      viewBadge()
      draw()
    }
    canvas.onpointerup =
      canvas.onpointercancel =
      canvas.onlostpointercapture =
        () => {
          drag = null
        }
    canvas.onkeydown = (e) => {
      let d = {
        ArrowLeft: [-0.12, 0],
        ArrowRight: [0.12, 0],
        ArrowDown: [0, -0.12],
        ArrowUp: [0, 0.12],
      }[e.key]
      if (d) {
        e.preventDefault()
        pause()
        manual()
        view.yaw += d[0]
        view.pitch = clamp(view.pitch + d[1], -1.45, 1.45)
        viewBadge()
        draw()
      }
    }
  }
  function draw() {
    const { shown, texture, playing, piece, design, t } = read()
    if (!shown || !texture) return
    const pose = actual()
    updateLens(P[piece.k], t, design.mm, view.guided)
    const box = canvas.getBoundingClientRect()
    if (!box.width || !box.height) return
    const scale = gpu
      ? Math.min(2, Math.max(1, devicePixelRatio), 2000 / box.width, 1500 / box.height)
      : Math.min(
          playing ? 1 : 1.5,
          (playing ? 760 : 1350) / box.width,
          Math.sqrt((playing ? 240000 : 1000000) / (box.width * box.height)),
        )
    const w = Math.max(1, Math.round(box.width * scale)),
      h = Math.max(1, Math.round(box.height * scale))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    if (gpu) gpu.draw(piece, t, texture, pose, design)
    else {
      const ctx = canvas.getContext('2d'),
        frame = ctx.createImageData(w, h)
      frame.data.set(projectModel(piece, t, texture, w, h, pose, design))
      ctx.putImageData(frame, 0, 0)
    }
  }
  function reset() {
    cancelAnimationFrame(raf)
    flight = null
    view = guidedOrbit()
    drag = null
    viewBadge()
  }
  function mount() {
    init()
    reset()
    $('viewer').prepend(canvas)
    canvas.className = gpu ? '' : 'software'
    document.querySelectorAll('[data-view]').forEach(
      (b) =>
        (b.onclick = () => {
          const i = +b.dataset.view
          const next =
            i === 0
              ? guidedOrbit()
              : i === 1
                ? orbit()
                : { yaw: i === 2 ? 0 : Math.PI, pitch: 0, zoom: 1, auto: false }
          glide(next)
        }),
    )
    $('zoomIn').onclick = () => {
      glide({ ...view, zoom: Math.min(view.zoom * 1.2, 2.8) }, 215)
    }
    $('zoomOut').onclick = () => {
      glide({ ...view, zoom: Math.max(view.zoom / 1.2, 0.55) }, 215)
    }
    $('resetView').onclick = () => {
      glide(guidedOrbit())
    }
  }
  return { mount, draw, reset }
}
