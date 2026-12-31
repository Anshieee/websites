import { fullFrame, convex, area } from './geometry.js'
import { palettes, templates, cmZones, place, allowed } from './planner.js'
export const state = () => ({
  photo: null,
  flat: null,
  W: 190,
  H: 98,
  q: fullFrame(),
  zones: [],
  plan: null,
  sample: true,
  name: 'Greenovate',
  tag: 'Good ideas grow back.',
  scheme: 0,
  qty: [1, 1, 2, 4],
  margin: 1,
  skip: true,
  turn: true,
  notice: '',
  alternate: 0,
  prepared: '',
  selected: 0,
})

export function parseProject(raw) {
  const p = JSON.parse(raw),
    num = (v, a, b) => Number.isFinite(v) && v >= a && v <= b
  if (
    ![5, 6, 7].includes(p.version) ||
    ![0, 1].includes(p.mode) ||
    !num(p.W, 5, 2000) ||
    !num(p.H, 5, 2000) ||
    !num(p.W / p.H, 0.09, 12) ||
    !num(p.margin, 0, 100) ||
    !Array.isArray(p.q) ||
    !p.q.every((pt) => Array.isArray(pt) && pt.length === 2 && pt.every((n) => num(n, 0, 1))) ||
    !convex(p.q) ||
    ![0, 1, 2].includes(p.scheme) ||
    !Array.isArray(p.qty) ||
    p.qty.length !== 4 ||
    p.qty.some((n) => !Number.isInteger(n) || !num(n, 0, 8)) ||
    (p.zones !== null &&
      (!Array.isArray(p.zones) ||
        p.zones.length > 50 ||
        p.zones.some(
          (z) =>
            !Object.keys(palettes).includes(z.type) ||
            !num(z.x, 0, 1) ||
            !num(z.y, 0, 1) ||
            !num(z.w, 0.00001, 1) ||
            !num(z.h, 0.00001, 1) ||
            z.x + z.w > 1.00002 ||
            z.y + z.h > 1.00002,
        )))
  )
    throw new Error('Invalid recovery project')
  const draft = state()
  for (const key of ['W', 'H', 'q', 'qty', 'margin', 'scheme']) draft[key] = p[key]
  Object.assign(draft, {
    sample: false,
    skip: !!p.skip,
    turn: !!p.turn,
    name: String(p.name).slice(0, 64),
    tag: String(p.tag).slice(0, 100),
  })
  if (p.zones !== null) draft.zones = p.zones.map(({ x, y, w, h, type }) => ({ x, y, w, h, type }))
  if (p.items !== null && p.zones !== null) {
    if (!Array.isArray(p.items) || p.items.length > 32) throw new Error('Invalid recovery project')
    const avoid = cmZones(draft.zones, p.W, p.H).filter(
      (z) => z.type === 'avoid' || (draft.skip && z.type === 'text'),
    )
    let pieces = [],
      saved = 0,
      counts = [0, 0, 0, 0]
    for (const { k, x, y, rot } of p.items) {
      if (
        !Number.isInteger(k) ||
        !num(k, 0, 3) ||
        !num(x, 0, p.W) ||
        !num(y, 0, p.H) ||
        ++counts[k] > p.qty[k]
      )
        throw new Error('Invalid recovery project')
      const v = place(k, x, y, !!rot)
      if (
        !allowed(
          v,
          p.W,
          p.H,
          p.margin,
          pieces.flatMap((r) => r.blocks),
          avoid,
        )
      )
        throw new Error('Invalid recovery project')
      pieces.push(v)
      saved += Math.abs(area(templates[k].poly))
    }
    draft.plan = { pieces, saved, target: p.qty.reduce((a, b) => a + b, 0) }
    if (Number.isInteger(p.selected) && num(p.selected, 0, pieces.length - 1))
      draft.selected = p.selected
  }

  return { p, draft }
}
