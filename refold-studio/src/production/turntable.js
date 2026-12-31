import { paintPattern, bindCutPreview } from './cutPreview.js'
import { projectModel } from '../fold/software.js'
import { reduced } from '../studio/motion.js'
import { clamp, phase } from '../core/math.js'
import { liftCut } from './lift.js'

// The print starts facing up, turns over, then follows the product's own hinges.
export function foldPose(view, fraction) {
  const t = clamp((fraction - 0.2) / 0.8, 0, 1)
  const u = phase(fraction, 0, 0.34)
  const pose =
    fraction === 1
      ? view
      : {
          ...view,
          yaw: view.yaw * u,
          pitch: view.pitch * u,
          zoom: 1.18 + (view.zoom - 1.18) * fraction - 0.1 * Math.sin(fraction * Math.PI),
          relief: 1 + (view.relief - 1) * clamp((t - 0.83) / 0.17, 0, 1),
          lift: { angle: Math.PI * (1 - phase(fraction, 0, 0.2)), blend: 1 },
        }
  return { t, pose }
}

function assemblyCaption(k, fraction) {
  if (fraction < 0.25) return 'Turn print side down'
  if (k === 1) return fraction < 0.74 ? 'Fold and sew' : 'Attach handles'
  return fraction < 0.58 ? 'Join the wings' : 'Fold and tuck'
}

// The workshop uses the very same folded mesh, crop and material as the full player.
// Only render during interaction. A smaller buffer is sufficient while moving.
export function turntable(canvas, reset, piece, job, direction, ui, origin) {
  const tex = { data: job.flat.data, w: job.flat.w, h: job.flat.h, W: job.W, H: job.H }
  const home = { yaw: -0.46, pitch: 0.34 }
  const view = {
    ...home,
    zoom: piece.k === 1 ? 1.14 : 1.08,
    auto: false,
    relief: piece.k === 1 ? 1.42 : 1.65,
  }
  const buffer = document.createElement('canvas')
  const stage = canvas.parentElement
  const pickup = origin && !reduced()
  let flight
  let fraction = ui.flat || pickup ? 0 : 1
  let changing = false
  let drag,
    id,
    last = 0
  const render = (moving = false) => {
    // Resolve four samples per pixel with premultiplied alpha at the silhouette.
    const ratio = clamp((canvas.clientWidth - 82) / Math.max(1, canvas.clientHeight - 30) || 2, 1.05, 2.4)
    const h = moving ? 344 : 768,
      w = Math.round((h * ratio) / 2) * 2
    if (buffer.width !== w || buffer.height !== h) {
      buffer.width = w
      buffer.height = h
      canvas.width = w / 2
      canvas.height = h / 2
    }
    if (fraction === 0) {
      const ctx = canvas.getContext('2d')
      ctx.globalCompositeOperation = 'source-over'
      paintPattern(canvas, job, piece, true)
      return
    }
    const { t, pose } = foldPose(view, fraction)
    const pixels = projectModel(piece, t, tex, w, h, pose, job.stock)
    buffer.getContext('2d').putImageData(new ImageData(pixels, w, h), 0, 0)
    const ctx = canvas.getContext('2d')
    ctx.globalCompositeOperation = 'copy'
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(buffer, 0, 0, canvas.width, canvas.height)
  }
  function clearFlight() {
    flight?.remove()
    flight = null
    delete stage.dataset.caption
  }
  function dispose() {
    cancelAnimationFrame(id)
    clearFlight()
  }
  function interrupt() {
    if (!stage.hasAttribute('data-caption')) return
    dispose()
    changing = false
    fraction = ui.flat ? 0 : 1
    render()
  }
  function moveTo(yaw, pitch, duration = 370) {
    interrupt()
    if (changing || ui.flat) return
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
    if (ui.flat || !e.isPrimary || e.button !== 0) return
    interrupt()
    if (changing) return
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
    if (!drag) return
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
  function transition(flat, assembling = false) {
    if (!assembling) clearFlight()
    cancelAnimationFrame(id)
    drag = null
    canvas.classList.remove('turning')
    // A user may have turned the model several times. Return by the short arc.
    view.yaw = Math.atan2(Math.sin(view.yaw), Math.cos(view.yaw))
    const target = flat ? 0 : 1
    const start = performance.now()
    const from = fraction
    changing = true
    const duration = Math.max(1, Math.abs(target - from) * (assembling ? 2580 : 1400))
    function step(now) {
      if (!canvas.isConnected) return clearFlight()
      const t = reduced() ? 1 : clamp((now - start) / duration, 0, 1)
      fraction = t === 1 ? target : from + (target - from) * t
      changing = t < 1
      if (assembling && changing) {
        const caption = assemblyCaption(piece.k, fraction)
        if (stage.dataset.caption !== caption) stage.dataset.caption = caption
      }
      // The flat bitmap is already painted when the travelling cut lands.
      if (t > 0 || !assembling) render(changing)
      if (changing) id = requestAnimationFrame(step)
      else clearFlight()
    }
    step(start)
  }
  bindCutPreview(canvas.closest('.product-showcase'), job, piece, ui, transition)
  if (pickup) {
    render()
    flight = liftCut(origin, canvas, job, piece)
    stage.dataset.caption = 'Lift cut ' + (ui.selected + 1)
    const start = performance.now()
    function carry(now) {
      if (!canvas.isConnected) return clearFlight()
      const t = flight && !reduced() ? clamp((now - start) / 820, 0, 1) : 1
      if (t < 1) {
        flight.draw(t)
        id = requestAnimationFrame(carry)
        return
      }
      flight?.arrive()
      if (!ui.flat) transition(false, true)
      else {
        delete stage.dataset.caption
      }
    }
    id = requestAnimationFrame(carry)
  } else if (ui.flat || reduced()) render()
  else {
    view.yaw += (direction || 1) * 0.53
    view.pitch += 0.12
    moveTo(home.yaw, home.pitch, 520)
  }
  return dispose
}
