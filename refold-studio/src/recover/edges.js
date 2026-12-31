import { reduced, convex, area, fullFrame } from './geometry.js'
// Score families of long straight edges. Use the strongest colour channel so
// edges between colours with similar luminance can still be detected.
function edgeMap(image) {
  const { data, w, h } = image,
    dx = new Float32Array(w * h),
    dy = new Float32Array(w * h)
  for (let y = 2; y < h - 2; y++)
    for (let x = 2, i = y * w + 2; x < w - 2; x++, i++) {
      let best = 0
      for (let c = 0; c < 3; c++) {
        const a = i * 4 + c,
          b = w * 4
        const u =
          (data[a + 4] - data[a - 4]) * 2 +
          data[a + 4 - b] -
          data[a - 4 - b] +
          data[a + 4 + b] -
          data[a - 4 + b]
        const v =
          (data[a + b] - data[a - b]) * 2 +
          data[a + b - 4] -
          data[a - b - 4] +
          data[a + b + 4] -
          data[a - b + 4]
        if (u * u + v * v > best) {
          best = u * u + v * v
          dx[i] = Math.abs(u) / 4
          dy[i] = Math.abs(v) / 4
        }
      }
    }
  return { dx, dy }
}
function candidates(w, h, g, other, vertical) {
  const W = vertical ? h : w,
    H = vertical ? w : h,
    X = W * 0.5,
    Y = H * 0.5
  const ix = (a, b) => (vertical ? a * w + b : b * w + a),
    lines = [],
    points = []
  for (let b = 2; b < H - 2; b++)
    for (let a = 2; a < W - 2; a++) {
      const i = ix(a, b),
        s = g[i]
      if (s < 13 || s < 0.85 * other[i] || s < g[ix(a, b - 1)] || s <= g[ix(a, b + 1)]) continue
      points.push([a + 0.5 - X, b + 0.5 - Y, Math.min(1, s / 48)])
    }
  const bins = new Float32Array(2 * (W + H) + 10),
    mid = W + H
  for (let angle = -44; angle <= 44; angle++) {
    const slope = Math.tan((angle * Math.PI) / 180)
    bins.fill(0)
    for (let [x, y, v] of points) bins[Math.round(y - x * slope) + mid] += v
    for (let j = mid - Math.ceil(Y); j <= mid + Y; j++) {
      const score = bins[j] + 0.8 * (bins[j - 1] + bins[j + 1]) + 0.32 * (bins[j - 2] + bins[j + 2])
      if (score > W * 0.108 && bins[j] >= bins[j - 1] && bins[j] > bins[j + 1])
        lines.push({ slope, off: j - mid, score })
    }
  }
  lines.sort((a, b) => b.score - a.score)
  const sides = [[], []]
  for (let line of lines) {
    let { off, slope, score } = line,
      side = sides[+(off >= 0)]
    if (
      side.length >= 8 ||
      side.some((l) => Math.abs(l.off - off) < 0.035 * H && Math.abs(l.slope - slope) < 0.09)
    )
      continue
    for (let tol of [3.7, 1.9]) {
      let n = 0,
        sx = 0,
        sy = 0,
        sxy = 0,
        sxx = 0
      for (let [x, y, wt] of points)
        if (Math.abs(y - off - slope * x) < tol) {
          n += wt
          sx += x * wt
          sy += y * wt
          sxy += x * y * wt
          sxx += x * x * wt
        }
      if (n * sxx - sx * sx > 1) {
        slope = (n * sxy - sx * sy) / (n * sxx - sx * sx)
        off = (sy - slope * sx) / n
      }
    }
    if (!side.some((l) => Math.abs(l.off - off) < 0.025 * H && Math.abs(l.slope - slope) < 0.05))
      side.push({ slope, off, score: score / W })
  }
  return sides
}
function detectBanner(input) {
  const image = reduced(input, 540),
    { w, h } = image,
    { dx, dy } = edgeMap(image)
  const [T, B] = candidates(w, h, dy, dx, false),
    [L, R] = candidates(w, h, dx, dy, true)
  function intersection(row, col) {
    const x = (col.slope * row.off + col.off) / (1 - col.slope * row.slope)
    return [0.5 + x / w, 0.5 + (row.slope * x + row.off) / h]
  }
  const clip = (v) => Math.min(1, Math.max(0, v))
  function support(p, q, g, vertical) {
    let sum = 0
    for (let t = 0.025; t < 0.99; t += 0.025) {
      const x = Math.floor((p[0] + t * (q[0] - p[0])) * w),
        y = Math.floor((p[1] + t * (q[1] - p[1])) * h)
      let peak = 0
      for (let d = -2; d <= 2; d++) {
        const i = x + (vertical ? d : 0),
          j = y + (vertical ? 0 : d)
        if (i >= 0 && i < w && j >= 0 && j < h) peak = Math.max(peak, g[j * w + i])
      }
      sum += Math.min(1, peak / 35)
    }
    return sum / 39
  }
  let best = null
  for (const top of T)
    for (const bottom of B)
      for (const left of L)
        for (const right of R) {
          const q = [
            intersection(top, left),
            intersection(top, right),
            intersection(bottom, right),
            intersection(bottom, left),
          ]
          if (q.some((p) => p.some((c) => c < -0.035 || c > 1.035))) continue
          const corners = q.map((v) => v.map(clip)),
            size = area(corners)
          if (size < 0.125 || !convex(corners)) continue
          const coverage = corners.map((p, i) =>
            support(p, corners[(i + 1) % 4], i % 2 ? dx : dy, i % 2),
          )
          const worst = Math.min(...coverage),
            mean = coverage.reduce((a, b) => a + b, 0) / 4
          const skew = Math.abs(top.slope - bottom.slope) + Math.abs(left.slope - right.slope)
          const score = mean * 0.49 + worst * 0.16 + 0.46 * Math.sqrt(size) - skew * 0.065
          if (mean > 0.48 && worst > 0.24 && (!best || score > best.score))
            best = { corners, score, coverage }
        }
  if (!best)
    return {
      corners: fullFrame(),
      auto: false,
      reason: 'Set the corners manually or use the whole image.',
    }
  return { ...best, auto: true, reason: 'Check the four detected corners before straightening.' }
}

export { detectBanner }
