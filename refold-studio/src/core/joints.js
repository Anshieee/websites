// Single cut definition in flat artwork coordinates (cm). The SVG path, pattern
// outline, mesh boundaries and instructional views all consume these dimensions.
export function joints({ w, W, a, o, U, V, C, b, h, f, tab, clearance }) {
  const middle = W / 2,
    overrun = 0.1,
    taper = 0.14
  const slot = { x1: middle - tab / 2 - clearance, x2: middle + tab / 2 + clearance, y: b - h + f }
  const wings = [
    { x: o, start: U, end: C + overrun, hinge: a },
    { x: W - o, start: V, end: C - overrun, hinge: a + w },
  ]
  const path =
    'M' +
    slot.x1 +
    ' ' +
    slot.y +
    'H' +
    slot.x2 +
    wings.map((c) => 'M' + c.x + ' ' + c.start + 'V' + c.end).join('')
  return { slot, wings, path, taper }
}
