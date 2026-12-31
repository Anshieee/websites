import { projectModel } from '../fold/software.js'
import { reduced } from '../studio/motion.js'
import { clamp } from '../core/math.js'

let previewSize
// The workshop uses the very same folded mesh, crop and material as the full player.
// Only render during interaction. A smaller buffer is sufficient while moving.
export function turntable(canvas, reset, piece, job, direction) {
  const tex = { data: job.flat.data, w: job.flat.w, h: job.flat.h, W: job.W, H: job.H }
  const home = { yaw: -0.46, pitch: 0.34 }
  const view = { ...home, zoom: 1.08, auto: false, relief: piece.k === 1 ? 1.42 : 1.65 }
  const buffer = document.createElement('canvas')
  let drag,
    id,
    last = 0
  const render = (moving = false) => {
    // Resolve four samples per pixel with premultiplied alpha at the silhouette.
    const ratio = clamp(canvas.clientWidth / Math.max(1,canvas.clientHeight-26) || 2, 1, 2.4)
    const h = moving ? 384 : 768, w = 2 * Math.round(h * ratio / 2)
    if (buffer.width !== w) {
      buffer.width = w
      buffer.height = h
      canvas.width = w / 2
      canvas.height = h / 2
    }
    const pixels = projectModel(piece, 1, tex, w, h, view, job.stock)
    buffer.getContext('2d').putImageData(new ImageData(pixels, w, h), 0, 0)
    const ctx = canvas.getContext('2d')
    ctx.globalCompositeOperation = 'copy'
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(buffer, 0, 0, canvas.width, canvas.height)
  }
  function moveTo(yaw, pitch, duration = 370) {
    cancelAnimationFrame(id)
    const from = { ...view }
    const start = performance.now()
    function tick(now) {
      if (!canvas.isConnected) return
      const t = reduced() ? 1 : clamp((now - start) / duration, 0, 1)
      const a = 1 - (1 - t) ** 3
      view.yaw = from.yaw + (yaw - from.yaw) * a
      view.pitch = from.pitch + (pitch - from.pitch) * a
      if (now - last >= 21 || t === 1) {
        render(t < 1)
        last = now
      }
      if (t < 1) id = requestAnimationFrame(tick)
    }
    tick(start)
  }
  const homeView = () =>
    moveTo(home.yaw + Math.round((view.yaw - home.yaw) / (2 * Math.PI)) * 2 * Math.PI, home.pitch)
  reset.onclick = homeView
  canvas.ondblclick = homeView
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    cancelAnimationFrame(id)
    drag = { x: e.clientX, y: e.clientY, ...view }
    canvas.setPointerCapture(e.pointerId)
    canvas.classList.add('turning')
  }
  canvas.onpointermove = (e) => {
    if (!drag || !e.isPrimary) return
    view.yaw = drag.yaw + (e.clientX - drag.x) * 0.018
    view.pitch = clamp(drag.pitch - (e.clientY - drag.y) * 0.012, -1.15, 1.15)
    cancelAnimationFrame(id)
    id = requestAnimationFrame(() => render(true))
  }
  canvas.onlostpointercapture = () => {
    drag = null
    canvas.classList.remove('turning')
    cancelAnimationFrame(id)
    render()
  }
  canvas.onkeydown = (e) => {
    if (e.key === 'Home') {
      e.preventDefault()
      return homeView()
    }
    const step = { ArrowRight: [0.4, 0], ArrowLeft: [-0.4, 0], ArrowUp: [0, 0.2], ArrowDown: [0, -0.2] }[
      e.key
    ]
    if (!step) return
    e.preventDefault()
    moveTo(view.yaw + step[0], clamp(view.pitch + step[1], -1.15, 1.15), 190)
  }
  previewSize?.disconnect?.()
  previewSize = new ResizeObserver(() => {
    if (canvas.isConnected && !drag) render()
  })
  previewSize.observe(canvas)
  if (reduced()) render()
  else {
    view.yaw += (direction || 1) * 0.53
    view.pitch += 0.12
    moveTo(home.yaw, home.pitch, 520)
  }
}
