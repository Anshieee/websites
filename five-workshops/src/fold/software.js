import { P } from '../core/patterns.js'
import { geometry } from './mesh.js'
import { camera } from './camera.js'
import { clamp } from '../core/math.js'
export function projectModel(piece, r, tex, width, height, view, stock) {
  const { vertices, tris } = geometry(piece.k, r, stock.mm)
  const cam = camera(piece.k, r, view, width, height)
  const projected = vertices.map(([x, y, z, u, v, ambient, thread]) => [
    ...cam.project(x, y, z * (view.relief ?? 1)),
    (((piece.rot ? P[piece.k].H - v : u) + piece.x) * tex.w) / tex.W,
    (((piece.rot ? u : v) + piece.y) * tex.h) / tex.H,
    ambient,
    thread,
  ])
  const pixels = new Uint8ClampedArray(width * height * 4),
    zbuf = new Float32Array(width * height).fill(-1e20)
  let data = tex.data,
    tw = tex.w,
    th = tex.h,
    canvas = stock.finish === 'canvas',
    satin = stock.finish === 'satin'
  for (let [ia, ib, ic, mat] of tris) {
    let A = projected[ia],
      B = projected[ib],
      C = projected[ic],
      x = A[0],
      y = A[1],
      ux = B[0] - x,
      uy = B[1] - y,
      uz = B[2] - A[2],
      vx = C[0] - x,
      vy = C[1] - y,
      vz = C[2] - A[2]
    let det = ux * vy - uy * vx
    if (Math.abs(det) < 1e-6) continue
    const minX = Math.max(0, Math.floor(Math.min(x, B[0], C[0]))),
      maxX = Math.min(width - 1, Math.ceil(Math.max(x, B[0], C[0]))),
      minY = Math.max(0, Math.floor(Math.min(y, B[1], C[1]))),
      maxY = Math.min(height - 1, Math.ceil(Math.max(y, B[1], C[1])))
    let nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = det,
      norm = Math.hypot(nx, ny, nz) * Math.sign(det)
    nx /= norm
    ny /= norm
    nz /= norm
    const shade = view.relief
      ? 0.52 + 0.61 * Math.max(0, nz * 0.80 - nx * 0.39 - ny * 0.45) + 0.14 * (1 - nz) ** 3
      : 0.64 + 0.43 * Math.max(0, nz * 0.81 - nx * 0.35 - ny * 0.47)
    const shine =
      (satin ? 26 : canvas ? 2 : 7) *
      Math.pow(Math.max(0, nz * 0.941 - nx * 0.3 - ny * 0.15), satin ? 30 : 15)
    const isInk = det < 0
    let bx = vy / det,
      by = -vx / det,
      cx = -uy / det,
      cy = ux / det
    for (let j = minY; j <= maxY; j++) {
      let m = (minX + 0.5 - x) * bx + (j + 0.5 - y) * by,
        n = (minX + 0.5 - x) * cx + (j + 0.5 - y) * cy
      for (let i = minX; i <= maxX; i++, m += bx, n += cx) {
        let a = 1 - m - n
        if (m < -0.000001 || n < -0.000001 || a < -0.000001) continue
        let k = j * width + i,
          z = A[2] + m * uz + n * vz
        if (z < zbuf[k]) continue
        let q = A[6] * a + B[6] * m + C[6] * n
        if (mat >= 5 && q % 1 > 0.64) continue
        let u = A[3] * a + B[3] * m + C[3] * n,
          v = A[4] * a + B[4] * m + C[4] * n
        let R, G, Bl
        if (mat === 9) {
          R = 255
          G = 233
          Bl = 172
        } else if (mat === 7) {
          R = 28
          G = 139
          Bl = 115
        } else if (mat === 2) {
          R = 242
          G = 216
          Bl = 174
        } else if (mat === 3) {
          R = 172
          G = 167
          Bl = 143
        } else if (mat === 4) {
          R = 43
          G = 48
          Bl = 41
        } else if (mat === 5) {
          R = 237
          G = 225
          Bl = 190
        } else if (mat === 6) {
          R = 122
          G = 94
          Bl = 69
        } else if (isInk) {
          let tx = clamp(u - 0.5, 0, tw - 1.001),
            ty = clamp(v - 0.5, 0, th - 1.001),
            ix = tx | 0,
            iy = ty | 0,
            idx = (iy * tw + ix) * 4,
            at = idx + tw * 4
          let fx = tx - ix,
            fy = ty - iy,
            b0 = (1 - fx) * (1 - fy),
            b1 = fx * (1 - fy),
            b2 = (1 - fx) * fy,
            b3 = fx * fy
          R = data[idx] * b0 + data[idx + 4] * b1 + data[at] * b2 + data[at + 4] * b3
          G = data[idx + 1] * b0 + data[idx + 5] * b1 + data[at + 1] * b2 + data[at + 5] * b3
          Bl = data[idx + 2] * b0 + data[idx + 6] * b1 + data[at + 2] * b2 + data[at + 6] * b3
        } else {
          let index = (clamp(v | 0, 0, th - 1) * tw + clamp(u | 0, 0, tw - 1)) * 4
          R = 200 + 0.17 * data[index]
          G = 195 + 0.17 * data[index + 1]
          Bl = 184 + 0.17 * data[index + 2]
        }
        zbuf[k] = z
        let light = (A[5] * a + B[5] * m + C[5] * n) * shade
        let grain =
          (((Math.imul(k + 131, 2654435761) >>> 0) % 257) / 256 - 0.5) *
          (mat === 2 ? 18 : canvas ? 11 : 5)
        if (mat === 2 || canvas)
          grain +=
            (Math.floor(u * 1.85) % 2 === Math.floor(v * 1.85) % 2 ? 1 : -1) * (mat === 2 ? 6 : 3)
        let bright = grain + shine
        pixels[k * 4] = R * light + bright
        pixels[k * 4 + 1] = G * light + bright
        pixels[k * 4 + 2] = Bl * light + bright
        pixels[k * 4 + 3] = 255
      }
    }
  }
  // Local occlusion on the lower layers and narrow edge highlights.
  const stride = Math.max(1, Math.round(height / 320))
  for (let j = stride; j < height - stride; j++)
    for (let i = stride; i < width - stride; i++) {
      let k = j * width + i,
        z = zbuf[k]
      if (z < -1e15) continue
      let shadow = 0
      for (let d = 1; d <= 3; d++) {
        let h = k - (width + 1) * d * stride
        if (h >= 0 && zbuf[h] > z + 0.48 * d * stride) shadow += 0.065
      }
      if (zbuf[k - stride * width] < -1e15) shadow -= 0.075
      if (shadow) for (let ch = 0; ch < 3; ch++) pixels[k * 4 + ch] *= 1 - shadow
    }
  return pixels
}
