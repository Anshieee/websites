import { P } from '../core/patterns.js'
import { svg, group, path, stroke, rect, clip, crop, boxD } from '../core/svg.js'
let svgId = 0
function faceView(piece, reverse = false) {
  const p = P[piece.k],
    { w, h, f, d, tab } = p,
    print = crop(piece)
  if (p.k === 1) {
    let straps =
      stroke('M7.25 4V-8Q7.25 -17 17 -17T26.75 -8V4', '#cbbda4', 2.45) +
      stroke('M7.25 4V-7Q7.25 -16 17 -16T26.75 -7V4', '#f6ebcf', 2.5)
    let front = reverse
      ? group('translate(35 74) rotate(180)', print)
      : group('translate(-1 -2)', print)
    return (
      straps +
      clip(boxD(0, 0, 34, 36), front) +
      stroke(
        'M.4 0V35.6H33.6V0M0 1.55H34',
        '#fbf6df',
        0.11,
        'stroke-dasharray=".34 .2" opacity=".8"',
      ) +
      rect(6, 0, 2.5, 5, '#f6ebcf') +
      rect(25.5, 0, 2.5, 5, '#f6ebcf') +
      stroke('M6 0l2.5 5M6 5l2.5 -5M25.5 0l2.5 5M25.5 5l2.5 -5', '#8e8167', 0.085)
    )
  }
  if (reverse)
    return clip(
      boxD(0, 0, w, h),
      group('translate(' + (p.a + w) + ' ' + p.foot + ') rotate(180)', print),
    )
  const flap = 'M0 0H' + w + 'L' + (w - d) + ' ' + f + 'H' + d + 'Z'
  return (
    rect(0, 0, w, h, '#e4e2d5') +
    clip(boxD(0, h - p.b, w, p.b), group('translate(' + -p.a + ' ' + (h - p.b) + ')', print)) +
    group('translate(0 ' + h * 0.019 + ')', path(flap, '#001914', 'opacity=".24"')) +
    clip(flap, group('translate(' + -p.a + ' ' + -p.foot + ')', print)) +
    stroke('M' + ((w - tab) / 2 - p.z) + ' ' + f + 'h' + (tab + 2 * p.z), '#132e29', h * 0.009) +
    stroke('M0 0H' + w, '#fff', h * 0.018, 'opacity=".38"')
  )
}
function lighting(piece) {
  const p = P[piece.k],
    w = p.fw,
    h = p.fh,
    id = 'light' + ++svgId
  const grad = (name, points) =>
    '<linearGradient id="' +
    name +
    '">' +
    points
      .map(
        ([pct, c, a]) =>
          '<stop offset="' + pct + '%" stop-color="' + c + '" stop-opacity="' + a + '"/>',
      )
      .join('') +
    '</linearGradient>'
  const fill = grad(
    id,
    p.k === 1
      ? [
          [0, '#061510', 0.25],
          [4, 'white', 0.07],
          [10, '#05120d', 0.04],
          [24, 'white', 0.08],
          [43, 'black', 0.02],
          [70, 'white', 0.08],
          [86, 'black', 0.03],
          [92, '#13211b', 0.16],
          [96, 'white', 0.08],
          [100, 'black', 0.15],
        ]
      : [
          [0, 'black', 0.05],
          [4, 'white', 0.1],
          [59, 'white', 0],
          [97, '#061719', 0.05],
          [100, 'black', 0.12],
        ],
  )
  return (
    '<defs>' +
    fill +
    '</defs>' +
    rect(0, 0, w, h, 'url(#' + id + ')') +
    stroke('M0 0H' + w + 'V' + h + 'H0Z', '#081c17', w * 0.004, 'opacity=".18"')
  )
}
function preview(piece, reverse = false) {
  const p = P[piece.k],
    a = p.k === 1 ? 18 : 0,
    s = p.fw * 0.09,
    v = [-s, -s - a, p.fw + 2 * s, p.fh + 2 * s + a].join(' ')
  return svg(
    v,
    group('rotate(-4 ' + p.fw / 2 + ' ' + p.fh / 2 + ')', faceView(piece, reverse) + lighting(piece)),
  )
}
export { preview }
