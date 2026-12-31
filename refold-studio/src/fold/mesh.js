// World x runs right, y runs to the bottom of the flat piece, +z rises from the work surface.
// Vertex tuple [x, y, z, patternU, patternV, ambient light, stitch phase, material ID].
import { P } from '../core/patterns.js'
import { envelope } from './envelope.js'
import { tote } from './tote.js'

export function geometry(k, t, mm) {
  const vertices = [],
    tris = [],
    ranges = []
  function panel(nx, ny, f, material = 0, part) {
    if (part) ranges.push({ part, from: tris.length, count: nx * ny * 2 })
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        const p = f(i / nx, j / ny)
        p[5] ??= 1
        p[6] ??= 0
        p[7] = material
        const n = vertices.push(p) - 1
        if (i && j) {
          const a = n - nx - 2,
            b = n - nx - 1,
            c = n - 1
          tris.push([a, b, n, material], [a, n, c, material])
        }
      }
  }
  const pattern = P[k]
  const make = k === 1 ? tote : envelope
  make({ p: pattern, t, mm, panel })
  return { vertices, tris, ranges }
}
