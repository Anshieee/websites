import { svg, group, path, stroke, rect, circle, txt, repeat, bitmap } from './svg.js'
// Six independent inks. Changing the UI theme never transforms saved artwork.
export const monochrome = ['#171717', '#454545', '#848484', '#dedede', '#bcbcbc', '#ffffff']
export const isMonochrome = (colors) => monochrome.every((ink, i) => ink === colors[i])
const palettes = [
  ['#073e38', '#087969', '#43b796', '#d0ea72', '#ff9963', '#fffce7'],
  ['#241a49', '#5143ba', '#9f92ff', '#ffb7d1', '#ff5438', '#fff5e8'],
  ['#3c1836', '#962e58', '#fa6976', '#f6ca54', '#fb8541', '#ffefd1'],
]
const defaults = () => ({
  name: 'Greenovate',
  org: 'Campus Design Festival',
  tag: 'Design for a second life.',
  date: '18 Mar 2027',
  venue: 'Campus Hall',
  W: 190,
  H: 98,
  style: 0,
  col: [...palettes[0]],
  q: [1, 1, 2, 2],
  pieces: [],
  logo: '',
  photo: '',
  focus: 50,
  poster: true,
  protect: true,
  margin: 1,
  shift: 0,
  variant: 0,
  hem: false,
  finish: 'canvas',
  mm: 0.45,
})
// A single, continuous print. Every sample uses this geometry in sheet coordinates.
function scene(style, col, ratio = 2, variation = 0) {
  const [dx, dy, zoom] = [
    [0, 0, 1],
    [-121, -47, 0.83],
    [91, 49, 1.19],
    [-30, 63, 0.95],
  ][variation]
  const [ink, dark, mid, light, sun, paper] = col
  const leaf = (x, y, sz, a, c, vein) =>
    group(
      'translate(' + x + ' ' + y + ') rotate(' + a + ') scale(' + sz + ')',
      path('M0 0 Q-110 -105 20 -258 Q97 -117 0 0', c) +
        stroke('M0 0 Q-3 -99 20 -247 M3 -103l-28 -34 M6 -138l28 -30 M0 -63l25 -29', vein, 2.8),
    )
  const bloom = (x, y, r, n, c, d, angle = 0) =>
    group(
      'translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + r + ')',
      repeat(
        n,
        (i) => `<ellipse cy="-55" rx="24" ry="53" fill="${c}" transform="rotate(${(i * 360) / n})"/>`,
      ) + circle(0, 0, 31, d),
    )
  let s = rect(0, 0, 1680, 840, ink)
  if (style === 0) {
    s += path('M1000 630C1290 250 1510 350 1680 50V840H0V718Z', dark)
    s += group(
      'translate(' +
        (1330 + dx) +
        ' ' +
        (302 + dy) +
        ') scale(' +
        Math.min(1.15, (zoom * 2) / ratio) +
        ' ' +
        zoom +
        ')',
      circle(0, 0, 202, sun) + repeat(7, (i) => rect(-205, 48 + 20 * i, 410, 2 + i * 1.4, ink)),
    )
    s += repeat(4, (i) =>
      group(
        'translate(' +
          (1070 + 84 * i + dx * 0.39) +
          ' ' +
          (176 - 56 * (i % 2) + 12 * i) +
          ') rotate(' +
          (-12 + i * 6) +
          ') scale(' +
          (1 - i * 0.11) +
          ')',
        path('M-42 -7Q-20 -13 0 8Q14 -8 42 -8Q21 -4 0 21Q-15 2 -42 -7', paper),
      ),
    )
    s += path('M790 580Q940 553 1024 453T1180 356Q1268 349 1357 391Q1440 443 1680 177V840H0V604Z', mid)
    s += path('M320 645C699 597 908 471 1090 497C1320 530 1476 277 1680 304V840H0V651Z', light)
    s += repeat(9, (i) =>
      stroke(
        'M760 ' +
          (595 + i * 9) +
          'C1095 ' +
          (401 + dy * 0.46 + i * 16) +
          ' 1270 ' +
          (630 + i * 13) +
          ' 1680 ' +
          (227 + i * 15),
        dark,
        1.4,
        'opacity=".45"',
      ),
    )
    s += path('M0 509C311 415 603 712 904 594C1123 509 1280 493 1410 543L1680 476V840H0Z', dark)
    s += path(
      'M0 555C206 488 354 540 483 603C641 680 845 661 977 580C831 716 637 758 400 713L0 717Z',
      mid,
    )
    s += repeat(12, (i) =>
      stroke(
        'M0 ' +
          (546 + i * 13) +
          ' Q176 ' +
          (505 + dy * 0.45 + i * 7) +
          ' 407 ' +
          (604 + i * 10) +
          ' T825 ' +
          (620 + i * 9),
        paper,
        1.65,
        'opacity=".49"',
      ),
    )
    s += path(
      'M456 840C486 684 1080 773 1207 573C1218 555 1186 532 1155 528C1320 562 1135 653 1030 686C904 722 655 788 689 840Z',
      light,
    )
    s += path('M0 685Q239 573 570 840H0ZM789 840C980 706 1153 765 1396 506L1680 433V840Z', ink)
    s += repeat(32, (i) => {
      let x = 1198 + i * 16,
        h = 112 + 61 * Math.sin(i * 4.35) + (i % 3) * 23,
        y = 692 - i * 7
      return group(
        'translate(' + x + ' ' + y + ') scale(' + h / 180 + ')',
        path(
          'M0 -180L-26 -97L-15 -102L-40 -46L-25 -52L-48 -4H48L25 -52L40 -46L15 -102L26 -97Z M-4 -5H4V63H-4Z',
          ink,
        ),
      )
    })
    s +=
      leaf(1642, 806, 1.94, -27, dark, mid) +
      leaf(1600, 846, 1.88, 6, mid, ink) +
      leaf(1600, 879, 1.49 * zoom, -50 + dx * 0.1, light, ink) +
      leaf(1460, 875, 1.1, -76, mid, ink) +
      leaf(1533, 863, 0.99, 43, dark, light)
    s +=
      leaf(44, 855, 1.01, -6, light, ink) +
      leaf(73, 882, 1.13 * zoom, 39 + dy * 0.1, dark, light) +
      leaf(143, 885, 0.94, 58, mid, ink) +
      leaf(292, 871, 0.69, 42, light, ink)
  } else if (style === 1) {
    s += repeat(13, (i) =>
      stroke(
        'M-80 ' +
          (555 + i * 37) +
          ' C600 ' +
          (378 + i * 56 + dy) +
          ' 661 ' +
          (1278 + i * 33 + dx) +
          ' ' +
          (1250 + dx + i * 36) +
          ' -90',
        [mid, paper, dark, sun, light][i % 5],
        32,
      ),
    )
    s +=
      circle(1480 + dx, 624 + dy, 267 * zoom, sun) +
      repeat(10, (i) => stroke('M1180 ' + (426 + i * 44) + 'l543 260', ink, 11))
    s += circle(1367 + dx, 242 + dy, 106 * zoom, light) + circle(1367 + dx, 242 + dy, 49 * zoom, ink)
  } else {
    s +=
      leaf(1034, 733, 2.46, 40, mid, ink) +
      leaf(1391, 690, 2.55, -4, dark, mid) +
      bloom(1480 + dx, 140 + dy, 3.4 * zoom, 11, light, sun) +
      bloom(1252 + dx, 468 + dy, 2.68 * zoom, 10, mid, ink, 18) +
      bloom(1648, 659, 2.86, 12, sun, light) +
      leaf(1219, 953, 2, -25, light, ink)
    s += repeat(6, (i) =>
      bloom(
        26 + 166 * i + dx * 0.55,
        790 + 66 * Math.sin(i * 2 + dy * 0.04),
        2.43 - i * 0.16,
        10,
        [mid, dark, sun][i % 3],
        i % 2 ? light : ink,
        8 * i,
      ),
    )
  }
  return s
}
let textCtx
function lettering(str, x, y, max, size, col, weight = 700, kern = 0) {
  if (!str) return ''
  textCtx ??= document.createElement('canvas').getContext('2d')
  textCtx.font = weight + ' 100px Arial'
  let factor = textCtx.measureText(str).width / 100 + kern * Array.from(str).length
  let px = Math.min(size, max / Math.max(0.2, factor))
  return txt(x, y, px, col, str, `font-weight="${weight}" letter-spacing="${kern * px}"`)
}
function eventArt(S) {
  if (S.recovered) return bitmap(S.recovered, 0, 0, S.W, S.H, 'none')
  const {
    W,
    H,
    col: [ink, dark, mid, light, sun, paper],
    style,
    photo,
    focus,
  } = S
  const scale = Math.min(W / 1680, H / 840),
    sx = W / 1680,
    sy = H / 840
  let base = group('scale(' + sx + ' ' + sy + ')', scene(style, S.col, W / H, S.variant))
  if (photo) {
    const photoW = Math.max(W, H * S.ratio),
      photoH = photoW / S.ratio
    base =
      bitmap(
        photo,
        ((W - photoW) * focus) / 100,
        ((H - photoH) * focus) / 100,
        photoW,
        photoH,
        'none',
      ) +
      `<defs><linearGradient id="photoWash"><stop stop-color="${ink}"/><stop offset=".44" stop-color="${ink}" stop-opacity=".82"/><stop offset=".89" stop-color="${ink}" stop-opacity=".03"/></linearGradient></defs>` +
      rect(0, 0, W, H, 'url(#photoWash)')
  }
  const x = W * 0.055
  let logomark = S.logo
    ? bitmap(S.logo, 0, -46, 126, 70, 'xMinYMid meet')
    : group(
        'translate(31 -10) scale(.31)',
        repeat(6, (i) =>
          group('rotate(' + i * 60 + ')', path('M0 0Q-51 -47 0 -104Q48 -55 0 0', light)),
        ) + circle(0, 0, 18, ink),
      )
  let art = group(
    'translate(' + x + ' ' + H * 0.134 + ') scale(' + scale + ')',
    logomark +
      lettering(
        S.org.toUpperCase(),
        S.logo ? 144 : 82,
        0,
        (W * (S.poster ? 0.45 : 0.48)) / scale - (S.logo ? 144 : 82),
        26,
        paper,
        700,
        0.095,
      ),
  )
  art += lettering(
    S.name,
    x - W * 0.005,
    H * 0.341,
    W * (S.poster ? 0.43 : 0.555),
    171 * scale,
    paper,
    700,
    -0.062,
  )
  art += lettering(S.tag, x, H * 0.427, W * (S.poster ? 0.451 : 0.514), 51 * scale, light, 400, -0.022)
  let info = (str, X, draw, max) =>
    str
      ? group(
          'translate(' + X + ' ' + H * 0.528 + ') scale(' + scale + ')',
          stroke(draw, paper, 2.75, 'stroke-linejoin="round" stroke-linecap="round"') +
            lettering(str, 45, 0, max / scale - 45, 32, paper, 500, -0.01),
        )
      : ''
  if (!datePanel(S)) art += info(S.date, x, 'M2 -21h27V3H2ZM2 -14h27M9 -26v10M22 -26v10', W * 0.18)
  art += info(
    S.venue,
    S.date && !datePanel(S) ? x + W * 0.195 : x,
    'M15 4Q-7 -15 7 -24Q15 -29 23 -24Q37 -15 15 4M19 -15a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    W * 0.24,
  )
  return base + art + hemPrint(S)
}
const datePanel = (S) => (S.hem && S.date ? S.pieces.find((p) => p.k === 1) : null)
function hemPrint(S) {
  const p = datePanel(S)
  if (!p) return ''
  return group(
    'translate(' + (p.x + 2) + ' ' + (p.y + 0.17) + ')',
    rect(0, 0, 32, 1.58, S.col[0], 'rx=".21"') +
      lettering(S.date, 0.65, 1.21, 30.5, 1.19, S.col[5], 700, 0.04),
  )
}
function artRaster(d, w, h, crop = null) {
  const S = d,
    s = svg(
      crop ? [crop.x, crop.y, crop.w, crop.h].join(' ') : '0 0 ' + S.W + ' ' + S.H,
      eventArt(S),
      'width="' + w + '" height="' + h + '" preserveAspectRatio="none"',
    )
  return new Promise((resolve) => {
    let img = new Image()
    img.onload = () => {
      try {
        const cv = document.createElement('canvas')
        cv.width = w
        cv.height = h
        let ctx = cv.getContext('2d')
        ctx.drawImage(img, 0, 0, w, h)
        resolve(crop ? cv : { data: ctx.getImageData(0, 0, w, h).data, w, h, W: d.W, H: d.H })
      } catch {
        resolve(null)
      }
    }
    img.onerror = () => resolve(null)
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s)
  })
}
function copySamples(tex) {
  let out = new Uint8ClampedArray(160 * 80 * 4)
  for (let y = 0; y < 80; y++)
    for (let x = 0; x < 160; x++) {
      let a = ((((y * tex.h) / 80) | 0) * tex.w + (((x * tex.w) / 160) | 0)) * 4,
        b = (y * 160 + x) * 4
      for (let k = 0; k < 4; k++) out[b + k] = tex.data[a + k]
    }
  return out
}
const variantNames = ['Original', 'Sunrise', 'High tide', 'Canopy']

export { palettes, defaults, scene, eventArt, datePanel, artRaster, copySamples, variantNames }
