// Only the physical sheet surfaces count. Stitch marks, cut-edge highlights,
// seam allowances and the ground are not part of this geometric check.
function triangles(mesh, name) {
  const list = []
  for (const { part, from, count } of mesh.ranges) {
    if (name !== part) continue
    for (let i = from; i < from + count; i++) {
      const [i0, i1, i2] = mesh.tris[i]
      const a = mesh.vertices[i0],
        b = mesh.vertices[i1],
        c = mesh.vertices[i2]
      const min = [0, 1, 2].map((j) => Math.min(a[j], b[j], c[j]))
      const max = [0, 1, 2].map((j) => Math.max(a[j], b[j], c[j]))
      list.push({ a, b, c, min, max })
    }
  }
  if (!list.length) throw Error('Missing surface ' + name)
  return list
}
const diff = (u, v) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]]
const cross = (u, v) => [
  u[1] * v[2] - u[2] * v[1],
  u[2] * v[0] - u[0] * v[2],
  u[0] * v[1] - u[1] * v[0],
]
const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2]
function penetrates(x, y, { a, b, c }) {
  const e = 1e-8,
    r = diff(y, x),
    one = diff(b, a),
    two = diff(c, a),
    s = diff(x, a),
    p = cross(r, two)
  const det = dot(p, one)
  if (Math.abs(det) < 1e-10) return false
  const u = dot(p, s) / det
  if (u < -e || u > 1 + e) return false
  const q = cross(s, one),
    v = dot(q, r) / det
  if (v < -e || u + v > 1 + e) return false
  const t = dot(q, two) / det
  return t > e && t < 1 - e
}
const crosses = (a, b) =>
  penetrates(a.a, a.b, b) || penetrates(a.b, a.c, b) || penetrates(a.c, a.a, b)
export function collision(mesh, left, right) {
  const x = triangles(mesh, left),
    y = triangles(mesh, right)
  const xMin = Math.min(...x.map((o) => o.min[0])),
    xMax = Math.max(...x.map((o) => o.max[0]))
  const yMin = Math.min(...y.map((o) => o.min[0])),
    yMax = Math.max(...y.map((o) => o.max[0]))
  const a = x.filter((o) => o.min[0] <= yMax && o.max[0] >= yMin)
  const bins = new Map()
  for (const r of y) {
    if (r.min[0] > xMax || r.max[0] < xMin) continue
    for (let j = Math.floor(r.min[1] * 4); j <= r.max[1] * 4; j++) {
      if (!bins.has(j)) bins.set(j, [])
      bins.get(j).push(r)
    }
  }
  for (let l of a)
    for (let j = Math.floor(l.min[1] * 4); j <= l.max[1] * 4; j++)
      for (let r of bins.get(j) || []) {
        if (r.min[1] > l.max[1]) continue
        if (
          l.min[1] > r.max[1] ||
          l.min[0] > r.max[0] ||
          l.max[0] < r.min[0] ||
          l.min[2] > r.max[2] ||
          l.max[2] < r.min[2]
        )
          continue
        if (crosses(l, r) || crosses(r, l)) return [l.a.slice(0, 3), r.a.slice(0, 3)]
      }
  return null
}
