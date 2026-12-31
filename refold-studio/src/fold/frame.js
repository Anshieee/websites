import { geometry } from './mesh.js'
import { camera } from './camera.js'
import { P } from '../core/patterns.js'
import { motion } from './motion.js'
import { phase } from '../core/math.js'
export const stride = 14
// Project the same centimetre mesh into the camera and into a directional light.
export function frame(piece, t, texture, width, height, view, stock) {
  const k = piece.k,
    mesh = geometry(k, t, stock.mm),
    { vertices, tris } = mesh
  const cam = camera(k, t, view, width, height),
    u = cam.unit,
    p = P[k]
  const floorZ = k === 1 ? -0.28 - 4.2 * phase(t, 0.51, 0.85) : -0.14 - 0.053 * p.h * motion(t).finish
  const ground = vertices.length
  for (let j of [-1.22, 1.22])
    for (let i of [-1.22, 1.22])
      vertices.push([p.w / 2 + u * i, p.h / 2 + u * j, floorZ, 0, 0, 1, 0, 8])
  tris.push([ground, ground + 1, ground + 3, 8], [ground, ground + 3, ground + 2, 8])
  const attrs = new Float32Array(vertices.length * stride),
    indices = new Uint16Array(tris.length * 3)
  const q = cam.scale * u * 2.8
  for (let i = 0; i < vertices.length; i++) {
    const [x, y, z, U, V, light, thread, mat] = vertices[i],
      a = i * stride
    let [px, py, pz] = cam.project(x, y, z)
    attrs[a] = (2 * px) / width - 1
    attrs[a + 1] = 1 - (2 * py) / height
    attrs[a + 2] = -pz / q
    attrs[a + 3] = ((piece.rot ? p.H - V : U) + piece.x) / texture.W
    attrs[a + 4] = ((piece.rot ? U : V) + piece.y) / texture.H
    attrs[a + 8] = (x - p.w * 0.5 + 0.43 * z) / (u * 1.65) + 0.5
    attrs[a + 9] = (y - (k === 1 ? 28 : p.h * 0.5) + 0.53 * z) / (u * 1.65) + 0.5
    attrs[a + 10] = 0.74 - z / (u * 1.9)
    attrs[a + 11] = light
    attrs[a + 12] = thread
    attrs[a + 13] = mat
  }
  // Area weighted normals per surface, without welding across the crease.
  let index = 0
  for (let [a, b, c] of tris) {
    indices[index++] = a
    indices[index++] = b
    indices[index++] = c
    const i = a * stride,
      j = b * stride,
      m = c * stride
    let ax = (attrs[j] - attrs[i]) * width * 0.5,
      ay = (attrs[i + 1] - attrs[j + 1]) * height * 0.5,
      az = (attrs[i + 2] - attrs[j + 2]) * q,
      bx = (attrs[m] - attrs[i]) * width * 0.5,
      by = (attrs[i + 1] - attrs[m + 1]) * height * 0.5,
      bz = (attrs[i + 2] - attrs[m + 2]) * q
    const nx = ay * bz - az * by,
      ny = az * bx - ax * bz,
      nz = ax * by - ay * bx
    for (let offset of [i, j, m]) {
      attrs[offset + 5] += nx
      attrs[offset + 6] += ny
      attrs[offset + 7] += nz
    }
  }
  for (let i = 0; i < attrs.length; i += stride) {
    const l = Math.hypot(attrs[i + 5], attrs[i + 6], attrs[i + 7]) || 1
    attrs[i + 5] /= l
    attrs[i + 6] /= l
    attrs[i + 7] /= l
  }
  return { attrs, indices }
}
