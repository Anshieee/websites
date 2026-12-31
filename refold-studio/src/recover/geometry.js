// All corners are [x,y] in normalised photo coordinates, ordered clockwise.
function fullFrame() {
  return [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ]
}
function area(points) {
  let value = 0
  points.forEach(([x, y], i) => {
    const [a, b] = points[(i + 1) % points.length]
    value += x * b - y * a
  })
  return value / 2
}
function convex(q) {
  return (
    q.length === 4 &&
    q.every(([x, y], i) => {
      const [a, b] = q[(i + 1) % 4],
        [u, v] = q[(i + 2) % 4]
      return (
        Number.isFinite(x + y) &&
        x >= 0 &&
        x <= 1 &&
        y >= 0 &&
        y <= 1 &&
        (a - x) * (v - y) - (b - y) * (u - x) > 0.00001 &&
        Math.hypot(x - a, y - b) > 0.012
      )
    }) &&
    area(q) > 0.018
  )
}
function homography(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q
  const a = x1 - x2,
    b = x3 - x2,
    c = x0 - x1 + x2 - x3,
    d = y1 - y2,
    e = y3 - y2,
    f = y0 - y1 + y2 - y3
  const det = a * e - b * d
  if (Math.abs(det) < 1e-11) throw Error('Move the four corners apart.')
  const g = (c * e - b * f) / det,
    h = (a * f - c * d) / det
  return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1]
}
function inverse(M) {
  const [a, b, c, d, e, f, g, h, i] = M
  const out = [
    e * i - f * h,
    c * h - b * i,
    b * f - c * e,
    f * g - d * i,
    a * i - c * g,
    c * d - a * f,
    d * h - e * g,
    b * g - a * h,
    a * e - b * d,
  ]
  return out.map((v) => v / out[8])
}
function project(M, x, y) {
  const k = M[6] * x + M[7] * y + M[8]
  return [(M[0] * x + M[1] * y + M[2]) / k, (M[3] * x + M[4] * y + M[5]) / k]
}
function warp(src, M, w, h, background = null) {
  const { w: sw, h: sh, data: s } = src
  const data = background ? new Uint8ClampedArray(background.data) : new Uint8ClampedArray(w * h * 4)
  for (let y = 0, i = 0; y < h; y++) {
    const v = (y + 0.5) / h
    const offsetX = M[1] * v + M[2],
      offsetY = M[4] * v + M[5],
      offsetW = M[7] * v + M[8]
    for (let x = 0; x < w; x++, i += 4) {
      const u = (x + 0.5) / w,
        r = 1 / (M[6] * u + offsetW)
      let sx = (M[0] * u + offsetX) * r,
        sy = (M[3] * u + offsetY) * r
      if (sx < 0 || sy < 0 || sx > 1 || sy > 1) continue
      sx = Math.min(sw - 1.000001, Math.max(0, sx * sw - 0.5))
      sy = Math.min(sh - 1.000001, Math.max(0, sy * sh - 0.5))
      const X = sx | 0,
        Y = sy | 0,
        dx = sx - X,
        dy = sy - Y,
        j = (Y * sw + X) * 4,
        k = j + sw * 4
      for (let c = 0; c < 3; c++) {
        const top = s[j + c] + dx * (s[j + c + 4] - s[j + c])
        const bottom = s[k + c] + dx * (s[k + c + 4] - s[k + c])
        data[i + c] = top + dy * (bottom - top)
      }
      data[i + 3] = 255
    }
  }
  return { data, w, h }
}
function rectify(src, q, width, height, cap = 2048) {
  if (!convex(q) || !(width > 0 && height > 0)) throw Error('Check the dimensions and corner order.')
  const scale = Math.min(cap, Math.max(src.w, src.h)) / Math.max(width, height)
  return warp(
    src,
    homography(q),
    Math.max(2, Math.round(width * scale)),
    Math.max(2, Math.round(height * scale)),
  )
}
function reduced(src, n = 580) {
  const ratio = Math.min(1, n / Math.max(src.w, src.h))
  return ratio === 1
    ? src
    : warp(
        src,
        [1, 0, 0, 0, 1, 0, 0, 0, 1],
        Math.max(2, Math.round(src.w * ratio)),
        Math.max(2, Math.round(src.h * ratio)),
      )
}

export { fullFrame, area, convex, homography, inverse, project, warp, rectify, reduced }

// Reproject all four corners, then bound them conservatively. A keep-out
// remains on the same physical patch after moving a corner or changing scale.
export function remapKeepouts(zones, from, to) {
  const old = homography(from),
    rev = inverse(homography(to))
  const updated = []
  for (const z of zones) {
    if (z.type !== 'avoid') continue
    const corners = fullFrame().map(([u, v]) =>
      project(rev, ...project(old, z.x + z.w * u, z.y + z.h * v)),
    )
    const xs = corners.map((p) => p[0]),
      ys = corners.map((p) => p[1])
    const x = Math.max(0, Math.min(...xs)),
      y = Math.max(0, Math.min(...ys))
    const w = Math.min(1, Math.max(...xs)) - x,
      h = Math.min(1, Math.max(...ys)) - y
    if (w > 0.00001 && h > 0.00001) updated.push({ x, y, w, h, type: 'avoid' })
  }
  return updated
}
