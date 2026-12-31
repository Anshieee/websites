import { svg, rect, group, path, stroke, clip, boxD, txt, guides } from './svg.js'
import { fmt } from './math.js'
import { P, posterBox, title } from './patterns.js'
import { eventArt } from './art.js'
function posterGuide(S, w) {
  if (!S.poster) return ''
  let [x, y, a, b] = posterBox(S),
    d = boxD(x, y, a, b)
  return stroke(d, 'white', w * 2.5) + stroke(d, '#102429', w)
}
function printFile(S, style) {
  let content = style === 'patterns' ? '' : eventArt(S)
  if (style !== 'art')
    content +=
      posterGuide(S, 0.047) +
      S.pieces.map((p) => group('translate(' + p.x + ' ' + p.y + ')', guides(P[p.k], 0.047))).join('')
  return svg('0 0 ' + S.W + ' ' + S.H, content, 'width="' + S.W + 'cm" height="' + S.H + 'cm"')
}
function trialSvg(S, piece) {
  const p = P[piece.k],
    scale = Math.min(1, 26.6 / p.W, 16.3 / p.H),
    guideWeight = 0.034 / scale
  const cut =
    clip(
      p.outline,
      group(
        (piece.rot ? 'translate(0 ' + p.H + ') rotate(-90) ' : '') +
          'translate(' +
          -piece.x +
          ' ' +
          -piece.y +
          ')',
        eventArt(S),
      ),
    ) + guides(p, guideWeight)
  let content =
    rect(0, 0, 29.7, 21, 'white') +
    txt(
      1,
      1.25,
      0.43,
      '#123b32',
      'Refold   /   ' +
        title(S, piece) +
        '   ·   ' +
        (scale === 1 ? 'Full size' : 'Model at ' + (scale * 100).toFixed(1) + '%') +
        '   ·   Flat pattern ' +
        fmt(p.W) +
        ' × ' +
        fmt(p.H) +
        ' cm',
      'font-weight="bold"',
    ) +
    stroke('M23.5 .77v.4M23.5 .97h5M28.5 .77v.4', '#173a32', 0.035) +
    txt(25.3, 1.49, 0.32, '#173a32', '5 cm') +
    group(
      'translate(' +
        (29.7 - p.W * scale) / 2 +
        ' ' +
        (1.85 + (16.3 - p.H * scale) / 2) +
        ') scale(' +
        scale +
        ')',
      cut,
    ) +
    txt(
      1,
      19,
      0.36,
      '#153a30',
      p.k === 1
        ? 'Cut black. Fold blue. Sew purple. Add separate webbing straps.'
        : 'Cut black perimeter and red slots. Fold blue dashes. Begin print down with the tongue at the top.',
    ) +
    txt(
      1,
      19.65,
      0.33,
      '#153a30',
      p.k === 1
        ? 'Fold 2 cm hems (full size), fold across centre, bind sides and reinforce each handle.'
        : 'Interlock the two side wings. Fold the bottom panel up, then tuck the tongue into the front slot.',
    )
  return svg('0 0 29.7 21', content, 'width="297mm" height="210mm"')
}
export { posterGuide, printFile, trialSvg }
