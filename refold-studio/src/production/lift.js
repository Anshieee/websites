import { P } from '../core/patterns.js'
import { mix, phase } from '../core/math.js'
import { templates } from '../recover/planner.js'
import { patternScale } from './cutPreview.js'

// All positions are viewport pixels. The same pattern units drive the cut plan,
// the travelling print, and the first frame of the assembly.
export function cutPose(box, job, piece) {
  return {
    x: box.left + ((piece.x + piece.w / 2) / job.W) * box.width,
    y: box.top + ((piece.y + piece.h / 2) / job.H) * box.height,
    scale: Math.min(box.width / job.W, box.height / job.H),
    angle: piece.rot ? 90 : 0,
  }
}

export function flightPose(from, to, t) {
  const travel = phase(t, 0.15, 1)
  const rise = phase(t, 0, 0.28) * (1 - phase(t, 0.54, 1))
  const bank = Math.sign(to.x - from.x) || 1
  return {
    x: mix(from.x, to.x, travel),
    y: mix(from.y, to.y, travel) - Math.min(42, from.y * 0.22) * rise,
    angle: from.angle * (1 - travel) - bank * 5 * rise,
    scale: mix(from.scale, to.scale, travel) * (1 + 0.14 * rise),
    pitch: -14 * rise,
    yaw: bank * 16 * rise,
  }
}

// Match object-fit: contain inside the preview canvas, including its CSS padding.
function landing(canvas, scale) {
  const style = getComputedStyle(canvas)
  const left = parseFloat(style.paddingLeft),
    top = parseFloat(style.paddingTop)
  const width = canvas.clientWidth - left - parseFloat(style.paddingRight)
  const height = canvas.clientHeight - top - parseFloat(style.paddingBottom)
  const fit = Math.min(width / canvas.width, height / canvas.height)
  return { x: left + width / 2, y: top + height / 2, scale: scale * fit }
}

export function liftCut(map, canvas, job, piece) {
  const frame = map.parentElement
  const pattern = P[piece.k]
  const source = cutPose(map.getBoundingClientRect(), job, piece)
  const stage = canvas.parentElement
  const bounds = stage.getBoundingClientRect()
  if (bounds.bottom > innerHeight || bounds.top < 0)
    stage.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  // When the map has scrolled away, start at the flat pattern in the preview.
  if (source.y < 0 || source.y > innerHeight || !source.scale) return null

  const hole = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  hole.setAttribute('class', 'cut-hole')
  hole.setAttribute('viewBox', '0 0 ' + job.W + ' ' + job.H)
  hole.setAttribute('preserveAspectRatio', 'none')
  hole.setAttribute('aria-hidden', 'true')
  const edge = document.createElementNS(hole.namespaceURI, 'polygon')
  edge.setAttribute('points', templates[piece.k].poly.map(piece.point).join(' '))
  edge.setAttribute('vector-effect', 'non-scaling-stroke')
  hole.append(edge)
  hole.addEventListener('animationend', () => hole.remove(), { once: true })
  frame.append(hole)

  // A single copy of the transparent, full resolution cut can cross both cards
  // without clipping. The 3D canvas beneath is already at the identical pose.
  const sheet = document.createElement('canvas')
  sheet.width = canvas.width
  sheet.height = canvas.height
  sheet.setAttribute('aria-hidden', 'true')
  sheet.className = 'travelling-cut'
  sheet.getContext('2d').drawImage(canvas, 0, 0)
  const scale = patternScale(canvas, pattern)
  document.body.append(sheet)
  canvas.style.opacity = '0'

  function draw(t) {
    // Re-read viewport positions as the page scrolls on narrow screens.
    const box = canvas.getBoundingClientRect()
    const end = landing(canvas, scale)
    const to = { x: box.left + end.x, y: box.top + end.y, scale: end.scale }
    const pose = flightPose(cutPose(map.getBoundingClientRect(), job, piece), to, t)
    sheet.style.transform = `translate3d(${pose.x}px,${pose.y}px,0) translate(-50%,-50%)
      perspective(900px) rotateX(${pose.pitch}deg) rotateY(${pose.yaw}deg)
      rotateZ(${pose.angle}deg) scale(${pose.scale / scale})`
  }
  function removeSheet() {
    sheet.remove()
    canvas.style.removeProperty('opacity')
  }
  draw(0)
  return {
    draw,
    arrive() {
      removeSheet()
      hole.classList.add('landed')
    },
    remove() {
      removeSheet()
      hole.remove()
    },
  }
}
