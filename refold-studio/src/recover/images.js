import { warp, inverse, homography } from './geometry.js'
const PI = Math.PI
function makeSurface(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d', { willReadFrequently: true })
}
function raster(ctx) {
  const { width: w, height: h } = ctx.canvas
  return { w, h, data: ctx.getImageData(0, 0, w, h).data }
}
function paintRaster(ctx, r) {
  ctx.putImageData(new ImageData(r.data, r.w, r.h), 0, 0)
}
function asCanvas(r) {
  if (!r.canvas) {
    const g = makeSurface(r.w, r.h)
    paintRaster(g, r)
    r.canvas = g.canvas
  }
  return r.canvas
}
const tones = [
  ['#093f32', '#f5f4d9', '#bfeb73', '#ff704a', '#007058'],
  ['#292959', '#fff3d6', '#d9c1fc', '#ff906b', '#5154b5'],
  ['#78271e', '#fff2d4', '#fbca54', '#f7887f', '#b64728'],
]
function poster(name, sub, scheme, ratio) {
  const g = makeSurface(
    Math.round(1920 * Math.min(1, ratio)),
    Math.round(1920 * Math.min(1, 1 / ratio)),
  )
  const w = g.canvas.width,
    h = g.canvas.height,
    [ink, paper, leaf, sun, shade] = tones[scheme]
  g.fillStyle = ink
  g.fillRect(0, 0, w, h)
  const oval = (x, y, rx, ry, c, angle = 0) => {
    g.beginPath()
    g.ellipse(x, y, rx, ry, angle, 0, 2 * PI)
    g.fillStyle = c
    g.fill()
  }
  const flower = (x, y, r, c, center, n, offset) => {
    for (let i = 0; i < n; i++) {
      const a = offset + (2 * PI * i) / n
      oval(x + Math.cos(a) * r * 0.53, y + Math.sin(a) * r * 0.53, r * 0.5, (r * 1.75) / n, c, a)
    }
    oval(x, y, r * 0.24, r * 0.24, center)
  }
  const r = Math.min(w * 0.29, h * 0.54)
  flower(0.815 * w, 0.52 * h, r, leaf, sun, 14, 0.1)
  flower(w * 0.975, h * 0.87, r * 0.44, sun, ink, 10, 0.1)
  flower(0.64 * w, 0.96 * h, r * 0.55, shade, paper, 10, 0.16)
  oval(0.745 * w, 0.16 * h, r * 0.18, r * 0.18, sun)
  oval(0.572 * w, 0.72 * h, r * 0.12, r * 0.12, leaf)
  flower(0.335 * w, 1.12 * h, r * 0.48, shade, sun, 12, 0.24)
  oval(0.385 * w, 0.918 * h, r * 0.044, r * 0.044, sun)
  oval(0.435 * w, 0.918 * h, r * 0.044, r * 0.044, sun)
  oval(0.485 * w, 0.918 * h, r * 0.044, r * 0.044, sun)
  const logo = Math.min(w * 0.035, h * 0.069)
  flower(0.089 * w, 0.16 * h, logo, leaf, ink, 9, 0)
  g.fillStyle = paper
  function line(t, x, y, size, max, weight = 600) {
    g.font = weight + ' ' + size + 'px Arial, sans-serif'
    const factor = Math.min(1, max / Math.max(1, g.measureText(t).width))
    g.font = weight + ' ' + size * factor + 'px Arial, sans-serif'
    g.fillText(t, x * w, y * h)
  }
  line(name || 'Greenovate', 0.047, 0.51, h * 0.213, w * 0.472, 700)
  g.fillStyle = leaf
  line(sub || 'Good ideas grow back.', 0.053, 0.617, h * 0.053, w * 0.45, 500)
  g.fillStyle = paper
  line('DESIGN   /   REUSE', 0.055, 0.885, h * 0.028, w * 0.37)
  for (let i = 0; i < 3; i++)
    oval(w * (0.05 + 0.06 * i), h * 1.025, w * 0.028, h * 0.048, [leaf, sun, paper][i])
  return raster(g)
}
function demo() {
  const real = poster('Greenovate', 'Good ideas grow back.', 0, 190 / 98)
  const w = 1360,
    h = 850,
    wall = makeSurface(w, h)
  const grad = wall.createLinearGradient(0, 0, w, h)
  grad.addColorStop(0, '#dadacf')
  grad.addColorStop(0.68, '#b5b4a7')
  grad.addColorStop(1, '#dfd6c4')
  wall.fillStyle = grad
  wall.fillRect(0, 0, w, h)
  const corners = [
    [0.081, 0.157],
    [0.914, 0.074],
    [0.946, 0.887],
    [0.106, 0.933],
  ]
  wall.save()
  wall.beginPath()
  corners.forEach(([x, y]) => wall.lineTo(x * w, y * h))
  wall.closePath()
  wall.shadowColor = '#25211590'
  wall.shadowBlur = 20
  wall.shadowOffsetY = 13
  wall.fillStyle = tones[0][0]
  wall.fill()
  wall.restore()
  const shot = warp(real, inverse(homography(corners)), w, h, raster(wall))
  let seed = 987
  for (let i = 0; i < shot.data.length; i += 4) {
    seed = Math.imul(seed, 16807) >>> 0
    const diff = (seed / 4294967295) * 6 - 3 + Math.sin(((i / 4) % w) / 21) * 1.8
    for (let j = 0; j < 3; j++) shot.data[i + j] += diff
  }
  return shot
}

export { makeSurface, asCanvas, raster, paintRaster, demo, poster }
