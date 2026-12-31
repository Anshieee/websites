import { templates, place, rectPath } from './planner.js'
function num(v) {
  return String(Math.round(v * 1000) / 1000)
}
function guides(list, W, H, one = false) {
  const items = one ? [place(list[0].k, 0, 0)] : list
  if (one) {
    W = items[0].w
    H = items[0].h
  }
  function path(p, points, closed = false) {
    return (
      '<path d="M' +
      points.map((v) => p.point(v).map(num).join(' ')).join(' L') +
      (closed ? ' Z' : '') +
      '"/>'
    )
  }
  function layer(id, color, key, dash = '') {
    return (
      '<g id="' +
      id +
      '" stroke="' +
      color +
      '"' +
      (dash ? ' stroke-dasharray="' + dash + '"' : '') +
      '>' +
      items
        .map((p) =>
          key
            ? templates[p.k][key].map((line) => path(p, line)).join('')
            : path(p, templates[p.k].poly, true),
        )
        .join('') +
      '</g>'
    )
  }
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    num(W * 10) +
    'mm" height="' +
    num(H * 10) +
    'mm" viewBox="0 0 ' +
    num(W) +
    ' ' +
    num(H) +
    '" fill="none" stroke-width=".035"><title>Refold • solid cut, red slots, dashed fold, dotted stitch • print at 100%</title>' +
    layer('outlines', '#172d27') +
    layer('slots', '#dc3123', 'cuts') +
    layer('folds', '#187594', 'folds', '.4 .22') +
    layer('stitches', '#823799', 'sew', '.09 .14') +
    '<g id="straps" stroke="#823799" stroke-dasharray=".09 .14">' +
    items
      .filter((p) => p.k === 1)
      .map((p) =>
        [7, 26.5]
          .map((x) =>
            [2, 69]
              .map(
                (y) =>
                  path(p, [
                    [x, y],
                    [x + 2.5, y],
                    [x + 2.5, y + 5],
                    [x, y + 5],
                    [x, y],
                    [x + 2.5, y + 5],
                  ]) +
                  path(p, [
                    [x, y + 5],
                    [x + 2.5, y],
                  ]),
              )
              .join(''),
          )
          .join(''),
      )
      .join('') +
    '</g>' +
    '</svg>'
  )
}

export { num, guides }
