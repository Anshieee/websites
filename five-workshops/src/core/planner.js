import { P, hit, fits, allowedPoster, placedBoxes, reserved, counts } from './patterns.js'
import { artRaster, copySamples } from './art.js'
import { round, clamp } from './math.js'
function duplicate(d) {
  return { ...d, q: d.q.slice(), col: d.col.slice(), pieces: d.pieces.map((p) => ({ ...p })) }
}
function faceScore(piece, tex) {
  if (!tex) return 0
  const p = P[piece.k],
    bag = p.k === 1
  let x = piece.x + (bag ? 1 : p.a),
    y = piece.y + (bag ? 2 : p.f - 0.1 * p.h),
    w = p.fw,
    h = bag ? p.fh : p.h - p.f
  function rate(x, y, w, h) {
    let R = 0,
      G = 0,
      B = 0,
      sum2 = 0,
      edge = 0,
      avg = 0,
      n = 0,
      px = []
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 10; i++) {
        let xx = Math.floor(((x + (w * (i + 0.5)) / 10) * tex.w) / tex.W),
          yy = Math.floor(((y + (h * (j + 0.5)) / 8) * tex.h) / tex.H),
          k = (xx + yy * tex.w) * 4
        let r = tex.data[k],
          g = tex.data[k + 1],
          b = tex.data[k + 2],
          l = (r + g * 2 + b) / 4
        R += r
        G += g
        B += b
        sum2 += r * r + g * g + b * b
        if (i) edge += Math.abs(px[n - 1] - l)
        if (j) edge += Math.abs(px[n - 10] - l)
        px.push(l)
        avg += l
        n++
      }
    let spread = Math.sqrt(Math.max(0, sum2 / n - (R * R + G * G + B * B) / n / n) / 3)
    return [Math.min(1, spread / 54) * 0.72 + Math.min(1, edge / (n * 29)) * 0.28, avg / n]
  }
  const [front, fl] = rate(x, y, w, h),
    [lid, ll] = bag ? rate(x, y + 36, w, 36) : rate(x, piece.y + p.foot + p.f * 0.05, w, p.f * 0.85)
  let headline = hit([x, y, w, h], [0.05 * tex.W, 0.187 * tex.H, tex.W * 0.43, 0.16 * tex.H], 0)
  return clamp(
    0.66 * front + 0.19 * lid + 0.15 * Math.min(1, Math.abs(ll - fl) / 66) - (headline ? 0.34 : 0),
    0,
    1,
  )
}
const layouts = [
  [0, 1, 2, 3],
  [1, 0, 2, 3],
  [0, 2, 1, 3],
  [1, 2, 0, 3],
  [2, 0, 1, 3],
  [3, 0, 1, 2],
  [1, 0, 3, 2],
  [0, 1, 3, 2],
]
function tryOrder(S, order, strategy, swatchData = null) {
  let obs = reserved(S),
    pieces = []
  for (let k of order)
    for (let j = 0; j < S.q[k]; j++) {
      let p = position(S, k, obs, strategy, swatchData)
      if (!p) break
      p.id = k + '-' + j
      pieces.push(p)
      obs.push(...placedBoxes(p))
    }
  return pieces.sort((a, b) => a.k - b.k || a.id.localeCompare(b.id))
}
function isComplete(d) {
  return d.pieces.length === d.q.reduce((a, b) => a + b, 0)
}
function valid(S) {
  if (S.poster && !allowedPoster(S)) return false
  let obs = reserved(S)
  for (let p of S.pieces) {
    if (!fits(S, p.k, p.x, p.y, obs)) return false
    obs.push(...placedBoxes(p))
  }
  return true
}
function extraWallets(d, dir) {
  const S = duplicate(d)
  let obs = reserved(S).concat(S.pieces.flatMap(placedBoxes))
  for (let i = counts(S)[3]; i < 12; i++) {
    let p = position(S, 3, obs, dir)
    if (!p) break
    p.id = '3-' + i
    S.pieces.push(p)
    S.q[3] = Math.max(S.q[3], i + 1)
    obs.push(...placedBoxes(p))
  }
  return S
}
function compactTrials(d) {
  const active = P.filter((p, k) => d.q[k] > 0),
    m = d.margin
  let minW = Math.max(30, Math.ceil(Math.max(...active.map((p) => p.W)) + 2 * m)),
    minH = Math.max(25, Math.ceil(Math.max(...active.map((p) => p.H)) + 2 * m))
  let needed = d.q.reduce((a, n, i) => a + n * P[i].area, 0)
  const dims = new Map()
  function test(x, y) {
    x = Math.ceil(x)
    y = Math.ceil(y)
    if (
      x < minW ||
      y < minH ||
      x > 500 ||
      y > 350 ||
      x / y < 0.55 ||
      x / y > 3.3 ||
      (x === d.W && y === d.H)
    )
      return
    if ((x - 2 * m) * (y - 2 * m) - (d.poster ? (x * 0.53 - m) * (y * 0.561 - m) : 0) < needed) return
    dims.set(x + 'x' + y, [x, y])
  }
  let right = P[0].W + P[1].W + 0.6
  let edge = d.poster ? Math.ceil((right + m) / 0.47) : Math.ceil(right + 2 * m)
  let reference = Math.ceil(Math.sqrt((needed * 2) / (d.poster ? 0.48 : 0.64)))
  for (let w of [
    d.W,
    edge,
    edge + 1,
    edge + 3,
    Math.ceil(d.W * 0.95),
    Math.ceil(d.W * 0.9),
    Math.ceil(d.W * 0.83),
    Math.ceil(d.W * 0.72),
    minW,
    reference,
  ]) {
    for (let h of [
      d.H,
      minH,
      minH + 2,
      Math.ceil(0.9 * d.H),
      Math.ceil(0.81 * d.H),
      Math.ceil(0.71 * d.H),
      Math.ceil(w / 2),
    ])
      test(w, h)
  }
  for (let f of [0.6, 0.75, 0.85, 0.93, 1.07, 1.2, 1.45, 1.8, 2.2, 3]) {
    test(d.W * f, d.H * f)
    test(d.W * f, d.H)
    test(d.W, d.H * f)
  }
  for (let w of [reference, reference * 1.18, reference * 1.45, 500])
    test(w, w === 500 ? 350 : Math.max(minH, w / 1.95))
  return [...dims.values()].sort((a, b) => a[0] * a[1] - b[0] * b[1])
}
function fitAt(d, W, H) {
  const S = { ...d, W, H, pieces: [] }
  if (S.poster && !allowedPoster(S)) return null
  let qty = S.q.reduce((a, b) => a + b, 0)
  for (let i = 0; i < (qty > 18 ? 2 : qty > 9 ? 4 : 8); i++) {
    S.pieces = tryOrder(S, layouts[i], (i * 3) % 4)
    if (isComplete(S) && valid(S)) return duplicate(S)
  }
  return null
}
function rated(d, tex) {
  const marks = d.pieces.map((p) => faceScore(p, tex)),
    n = marks.length
  return n ? (0.76 * marks.reduce((a, b) => a + b, 0)) / n + 0.24 * Math.min(...marks) : 0
}
function changeScene(d, i) {
  let x = duplicate(d)
  if (d.photo) x.focus = [d.focus, 12, 50, 88][i]
  else x.variant = (d.variant + i) % 4
  return x
}
async function solve(base, notify, bitmapFn = artRaster) {
  const qty = base.q.reduce((a, b) => a + b, 0)
  let bestArt = null,
    bestSize = null,
    bestExtras = null,
    sizes = compactTrials(base),
    candidates = []
  function keep(d) {
    if (!valid(d)) return
    if (!d.q.every((n, i) => n === base.q[i])) return
    let record = duplicate(d)
    candidates.push(record)
  }
  keep(base)
  let limit = qty <= 10 ? 80 : qty <= 18 ? 32 : 14
  const smaller = sizes.filter((v) => v[0] * v[1] < base.W * base.H),
    larger = sizes.filter((v) => v[0] * v[1] >= base.W * base.H)
  const sample = (a, n) =>
    a.length <= n
      ? a
      : a.filter(
          (_, i) =>
            i === a.length - 1 ||
            Math.floor((i * (n - 1)) / a.length) !== Math.floor(((i - 1) * (n - 1)) / a.length),
        )
  const tests = [...sample(smaller, limit), ...(!isComplete(base) ? sample(larger, 10) : [])]
  for (let i = 0; i < tests.length; i++) {
    if (i % 3 === 0 || qty > 12) await notify('Testing print sizes', (0.45 * i) / tests.length)
    let [W, H] = tests[i]
    let d = fitAt(base, W, H)
    if (!d) continue
    bestSize = d
    break
  }
  if (!bestSize && isComplete(base)) bestSize = duplicate(base)
  if (bestSize && qty <= 12) {
    for (let [dw, dh] of [
      [-1, 0],
      [0, -1],
    ]) {
      for (let r = 0; r < 5; r++) {
        const W = bestSize.W + dw,
          H = bestSize.H + dh
        if (W < 30 || H < 25) break
        const d = fitAt(base, W, H)
        if (!d) break
        bestSize = d
      }
    }
  }
  const tex = []
  for (let i = 0; i < 4; i++) {
    await notify('Comparing artwork on folded faces', 0.46 + 0.08 * i)
    let d = changeScene(base, i),
      t = await bitmapFn(d, 400, 220)
    tex.push(t)
    let sample = t ? copySamples(t) : null
    for (let j = 0; j < (qty > 18 ? 1 : 3); j++) {
      d.pieces = tryOrder(d, layouts[(i * 2 + j) % 8], (i + j * 3) % 8, sample)
      keep(d)
    }
  }
  const minCounts = counts(base)
  candidates = candidates.filter((d) => counts(d).every((n, k) => n >= minCounts[k]))
  candidates.sort((a, b) => b.pieces.length - a.pieces.length)
  for (let d of candidates) {
    if (d.pieces.length < candidates[0].pieces.length) continue
    for (let i = 0; i < 4; i++) {
      let layout = changeScene(base, i)
      layout.pieces = d.pieces
      let score = rated(layout, tex[i])
      if (!bestArt || score > bestArt.score) bestArt = { d: layout, score }
    }
  }
  await notify('Fitting extra wallets', 0.8)
  let locked = bestArt.d.pieces.length
  for (let d of candidates.filter((a) => a.pieces.length === locked).slice(0, qty > 18 ? 3 : 10)) {
    for (let dir of [0, 1, 2, 3]) {
      let lay = extraWallets(d, dir)
      if (!valid(lay)) continue
      if (bestExtras && bestExtras.d.pieces.length > lay.pieces.length) continue
      for (let i = 0; i < 4; i++) {
        let layout = changeScene(base, i)
        layout.pieces = lay.pieces
        layout.q = lay.q
        let score = rated(layout, tex[i])
        if (
          !bestExtras ||
          layout.pieces.length > bestExtras.d.pieces.length ||
          score > bestExtras.score
        )
          bestExtras = { d: layout, score }
      }
    }
  }
  await notify('Checking cut clearances', 0.91)
  let compact = null
  if (bestSize) {
    for (let i = 0; i < 4; i++) {
      let d = changeScene(bestSize, i),
        t = await bitmapFn(d, 400, 220),
        score = rated(d, t)
      if (!compact || score > compact.score) compact = { d, score }
    }
  }
  return [bestArt, compact, bestExtras]
}
function quality(S, k, x, y, swatchData) {
  const p = P[k],
    t = k === 1,
    face = [x + (t ? 1 : p.a), y + (t ? 2 : p.f - p.h * 0.1), p.fw, t ? p.fh : p.h - p.f]
  let score = 0
  if (swatchData) {
    let min = 255,
      max = 0
    for (let u = 0; u < 5; u++)
      for (let v = 0; v < 5; v++) {
        let px = Math.floor(((face[0] + (face[2] * (u + 0.5)) / 5) * 160) / S.W),
          py = Math.floor(((face[1] + (face[3] * (v + 0.5)) / 5) * 80) / S.H),
          idx = 4 * (py * 160 + px)
        let lum = swatchData[idx] * 0.28 + swatchData[idx + 1] * 0.58 + swatchData[idx + 2] * 0.14
        min = Math.min(min, lum)
        max = Math.max(max, lum)
      }
    score += Math.min(1, (max - min) / 115)
  }
  if (hit(face, [0.05 * S.W, 0.175 * S.H, 0.55 * S.W, 0.17 * S.H], 0)) score -= 0.78
  if (face[0] > 0.57 * S.W || face[1] > 0.56 * S.H) score += 0.22
  return score
}
function position(S, k, obs, strategy, swatchData = null) {
  const p = P[k],
    m = S.margin,
    xmax = S.W - m - p.W,
    ymax = S.H - m - p.H
  if (xmax < m || ymax < m) return null
  const xs = new Set([m, round(xmax)]),
    ys = new Set([m, round(ymax)])
  const add = (s, x, max) => {
    if (x >= m && x <= max) s.add(round(x))
  }
  for (const [x, y, w, h] of obs)
    for (const [i, j, a, b] of p.boxes) {
      add(xs, x + w + 0.3 - i, xmax)
      add(xs, x - 0.3 - i - a, xmax)
      add(ys, y + h + 0.3 - j, ymax)
      add(ys, y - 0.3 - j - b, ymax)
    }
  for (let i = 1; i < 9; i++) {
    add(xs, m + ((xmax - m) * i) / 9, xmax)
    add(ys, m + ((ymax - m) * i) / 9, ymax)
  }
  let best = -1e5,
    r = null
  for (let x of xs)
    for (let y of ys) {
      if (!fits(S, k, x, y, obs)) continue
      let edge = (strategy % 2 ? xmax - x : x) / S.W + (strategy % 4 > 1 ? ymax - y : y) / S.H
      let score = (strategy >= 4 ? 1.15 : 0.12) * quality(S, k, x, y, swatchData) - edge
      if (score > best) {
        best = score
        r = { x, y, k }
      }
    }
  return r
}
function sampleLayout(S) {
  // Curated starting crops for the illustrated sample. Repacking uses the live search.
  let anchors = [
    [0, 101, 14],
    [1, 153, 21],
    [2, 55.6, 74.65],
    [2, 10.3, 74.65],
    [3, 78, 58.43],
    [3, 44.8, 64.714],
  ]
  let obs = reserved(S),
    ix = [0, 0, 0, 0],
    pieces = []
  for (let [k, x, y] of anchors) {
    if (!fits(S, k, x, y, obs)) {
      optimise(S)
      return
    }
    let p = { k, x, y, id: k + '-' + ix[k]++ }
    pieces.push(p)
    obs.push(...placedBoxes(p))
  }
  S.pieces = pieces
}

function optimise(S, samples = null) {
  let best = -Infinity,
    winner = []
  for (let i = 0; i < (S.q.reduce((a, b) => a + b, 0) > 22 ? 5 : 14); i++) {
    const pieces = tryOrder(S, layouts[i % 5], (i + S.shift) % 8, samples)
    const value = pieces.reduce(
      (sum, p) => sum + 1000 + P[p.k].area / 10 + quality(S, p.k, p.x, p.y, samples) * 4,
      0,
    )
    if (value > best) {
      best = value
      winner = pieces
    }
  }
  S.pieces = winner
}
export { valid, optimise, duplicate, extraWallets, solve, sampleLayout }
