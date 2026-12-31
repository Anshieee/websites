import { reduced } from './geometry.js'
function overlap(a, b) {
  return (
    Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
    Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))
  )
}
function padBox(box, padX, padY) {
  const x = Math.max(0, box.x - padX),
    y = Math.max(0, box.y - padY)
  return {
    ...box,
    x,
    y,
    w: Math.min(1, box.x + box.w + padX) - x,
    h: Math.min(1, box.y + box.h + padY) - y,
  }
}
// Connected components at several thresholds recover dark lettering on light
// banners and light lettering on dark ones. No text is sent for transcription.
function recognize(src) {
  const { data, w, h } = reduced(src, 840)
  const lum = new Uint8Array(w * h),
    queue = new Int32Array(w * h),
    seen = new Uint8Array(w * h)
  let mean = 0,
    sq = 0
  for (let i = 0; i < w * h; i++) {
    const a = i * 4,
      v = (lum[i] = (data[a] * 0.299 + data[a + 1] * 0.587 + data[a + 2] * 0.114) | 0)
    mean += v
    sq += v * v
  }
  mean /= w * h
  const sd = Math.sqrt(Math.max(0, sq / (w * h) - mean * mean))
  if (sd < 5) return []
  const proposals = []
  for (const level of [mean, mean + 0.55 * sd, mean - 0.45 * sd, mean + 1.1 * sd]) {
    seen.fill(0)
    const comp = []
    for (let i = 0; i < w * h; i++) {
      if (seen[i]) continue
      let head = 0,
        tail = 1,
        L = w,
        T = h,
        R = 0,
        B = 0
      const high = lum[i] > level
      queue[0] = i
      seen[i] = 1
      while (head < tail) {
        const n = queue[head++],
          x = n % w,
          y = (n / w) | 0
        L = Math.min(L, x)
        R = Math.max(R, x)
        T = Math.min(T, y)
        B = Math.max(B, y)
        for (let d = 0; d < 4; d++) {
          const j = n + (d === 0 ? -w : d === 1 ? w : d === 2 ? -1 : 1)
          if (
            j < 0 ||
            j >= w * h ||
            (d === 2 && !x) ||
            (d === 3 && x === w - 1) ||
            seen[j] ||
            lum[j] > level !== high
          )
            continue
          queue[tail++] = j
          seen[j] = 1
        }
      }
      const ch = B - T + 1,
        cw = R - L + 1,
        fill = tail / (cw * ch)
      if (
        ch < Math.max(5, h * 0.013) ||
        cw < 2 ||
        tail < 9 ||
        fill < 0.07 ||
        L < 1 ||
        T < 1 ||
        R >= w - 1 ||
        B >= h - 1 ||
        cw > w * 0.7 ||
        ch > h * 0.85
      )
        continue
      comp.push({ x: L, y: T, w: cw, h: ch, high, fill, cx: L + cw / 2, cy: T + ch / 2 })
    }
    const rows = comp
      .filter((c) => c.h < h * 0.32 && c.w <= c.h * 2.3 && c.w < w * 0.21)
      .sort((a, b) => a.x - b.x)
      .slice(0, 1700)
    const used = new Set()
    for (const first of rows) {
      if (used.has(first)) continue
      let group = [first],
        end = first.x + first.w
      for (const c of rows) {
        if (c.x > end + first.h * 1.25) break
        if (
          c.high !== first.high ||
          used.has(c) ||
          c.x < end - first.h * 0.17 ||
          c.cx <= group.at(-1).cx
        )
          continue
        if (
          c.h < first.h * 0.46 ||
          c.h > first.h * 1.96 ||
          Math.abs(c.cy - first.cy) > Math.max(c.h, first.h) * 0.41
        )
          continue
        end = Math.max(end, c.x + c.w)
        group.push(c)
      }
      if (group.length < 3) continue
      // Three repeated round marks are often ornaments, especially on event posters.
      if (
        group.length <= 4 &&
        group.every(
          (c) => Math.abs(c.w / c.h - 1) < 0.18 && c.fill > 0.67 && Math.abs(c.h - first.h) < 2.5,
        )
      )
        continue
      const y = Math.min(...group.map((g) => g.y)),
        height = Math.max(...group.map((g) => g.y + g.h)) - y,
        width = end - first.x
      if (width < Math.max(w * 0.049, height * 1.45) || height > h * 0.34) continue
      const density = group.reduce((s, c) => s + c.w, 0) / width
      if (density < 0.22) continue
      for (const c of group) used.add(c)
      proposals.push({
        x: first.x / w,
        y: y / h,
        w: width / w,
        h: height / h,
        type: 'text',
        rank: 10 + Math.min(group.length, 12) * 0.32 + (width / w) * 4 + (height / h) * 3,
      })
    }
    for (const c of comp) {
      if (used.has(c) || c.h < h * 0.045 || c.w < w * 0.019 || c.fill < 0.11) continue
      const aspect = c.w / c.h
      if (aspect < 0.28 || aspect > 3.1) continue
      const edge = (c.cy / h < 0.32 || c.cy / h > 0.73) && (c.cx / w < 0.34 || c.cx / w > 0.66)
      const logo =
          edge && c.w < w * 0.18 && c.h < h * 0.21 && c.x + c.w < w * 0.985 && c.y + c.h < h * 0.966,
        graphic = c.w * c.h > w * h * 0.023
      if (!logo && !graphic) continue
      proposals.push({
        x: c.x / w,
        y: c.y / h,
        w: c.w / w,
        h: c.h / h,
        type: logo ? 'logo' : 'art',
        rank: (logo ? 6 : 4) + Math.min(0.24, (c.w * c.h) / (w * h)) * 8 + 0.5 * c.fill,
      })
    }
  }
  proposals.sort((a, b) => b.rank - a.rank)
  const regions = [],
    limits = { text: 6, logo: 2, art: 3 }
  for (const box of proposals) {
    if (
      !limits[box.type] ||
      regions.some((r) => overlap(r, box) > 0.55 * Math.min(r.w * r.h, box.w * box.h))
    )
      continue
    regions.push(padBox({ x: box.x, y: box.y, w: box.w, h: box.h, type: box.type }, 0.005, 0.01))
    limits[box.type]--
  }
  return regions
}

export { overlap, recognize }
