import { esc } from './math.js'
let svgId = 0
const svg = (view, body, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${view}" ${extra}>${body}</svg>`
const group = (t, body, extra = '') => `<g transform="${t}" ${extra}>${body}</g>`
const path = (d, c, extra = '') => `<path d="${d}" fill="${c}" ${extra}/>`
const stroke = (d, c, width, extra = '') => path(d, 'none', `stroke="${c}" stroke-width="${width}" ${extra}`)
const rect = (x, y, w, h, c, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${extra}/>`
const circle = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const txt = (x, y, size, c, label, more = '') =>
  `<text x="${x}" y="${y}" fill="${c}" font-family="Arial, sans-serif" font-size="${size}" ${more}>${esc(label)}</text>`
const repeat = (n, fn) => Array.from({ length: n }, (_, j) => fn(j)).join('')
const bitmap = (uri, x, y, w, h, fit = 'xMidYMid meet') =>
  `<image xlink:href="${esc(uri)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${fit}"/>`
const use = (dx = 0, dy = 0) => `<use xlink:href="#printArt" x="${dx}" y="${dy}"/>`
function clip(d, content) {
  const id = 'mask' + ++svgId
  return (
    '<defs><clipPath id="' +
    id +
    '">' +
    path(d, 'white') +
    '</clipPath></defs><g clip-path="url(#' +
    id +
    ')">' +
    content +
    '</g>'
  )
}
const boxD = (x, y, w, h) => 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h-' + w + 'Z'
function guides(p, weight = 0.065, onScreen = false) {
  let common = 'stroke-linejoin="round" stroke-linecap="round"'
  const line = (d, c, dash = '', thickness = 1) =>
    d
      ? stroke(d, onScreen ? '#080808' : '#fff', weight * (1.8 + thickness), common + dash) +
        stroke(d, onScreen ? '#fff' : c, weight * thickness, common + dash)
      : ''
  return (
    line(p.outline, '#152223') +
    line(p.slits, '#d62322', '', onScreen ? 2.6 : 1) +
    line(p.folds, '#0067a8', ' stroke-dasharray="' + weight * 6 + ' ' + weight * 4 + '"') +
    line(p.stitch, '#8b3aa8', ' stroke-dasharray="' + weight * 1.4 + ' ' + weight * 2.5 + '"')
  )
}
const crop = (p) => use(-p.x, -p.y)

export { svg, group, path, stroke, rect, circle, txt, repeat, bitmap, use, clip, boxD, guides, crop }
