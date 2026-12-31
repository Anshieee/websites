import { reduced } from './geometry.js'
const bound = (x) => Math.max(0, Math.min(1, x))
// Integral image of luminance and colour variation. A busy area of a banner
// can be a good front panel even when no isolated component was found there.
function interest(raster, W, H) {
  if (!raster) return () => 0
  const { w, h, data } = reduced(raster, 192),
    n = w + 1
  const tables = Array.from({ length: 6 }, () => new Float64Array(n * (h + 1)))
  for (let y = 1; y <= h; y++)
    for (let x = 1; x <= w; x++) {
      const i = y * n + x,
        p = ((y - 1) * w + x - 1) * 4
      for (let c = 0; c < 6; c++) {
        const f = tables[c],
          v = data[p + (c % 3)]
        f[i] = f[i - 1] + f[i - n] - f[i - n - 1] + (c < 3 ? v : v * v)
      }
    }
  function sum(a, i, j, k, l) {
    return a[i] + a[l] - a[k] - a[j]
  }
  return (rect) => {
    const x = Math.max(0, Math.floor((rect.x * w) / W)),
      y = Math.max(0, Math.floor((rect.y * h) / H))
    const b = Math.min(w, Math.ceil(((rect.x + rect.w) * w) / W)),
      d = Math.min(h, Math.ceil(((rect.y + rect.h) * h) / H))
    const total = Math.max(1, (b - x) * (d - y)),
      i = y * n + x,
      j = y * n + b,
      k = d * n + x,
      l = d * n + b
    let v = 0
    for (let c = 0; c < 3; c++)
      v += sum(tables[c + 3], i, j, k, l) / total - (sum(tables[c], i, j, k, l) / total) ** 2
    return 2.2 * bound((Math.sqrt(Math.max(0, v / 3)) - 4) / 65)
  }
}

export { interest }
