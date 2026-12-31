// A small offline PDF writer. All paths use millimetres from the top left.
// The 72/25.4 transform applies to every layer, including registration marks.
const n = (x) => String(+x.toFixed(5))
const rgb = (c) =>
  c
    .match(/\w\w/g)
    .map((a) => n(parseInt(a, 16) / 255))
    .join(' ')
const literal = (s) =>
  String(s)
    .replace(/[^\x20-\x7E]/g, (c) => ({ '×': 'x', '·': '-', '²': '2', '–': '-', '—': '-' })[c] || '?')
    .replace(/[()\\]/g, '\\$&')
export function documentPDF() {
  const encode = new TextEncoder()
  const objects = [
    '',
    '',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
  ]
  const pages = [],
    images = []
  function jpeg(canvas) {
    const binary = atob(canvas.toDataURL('image/jpeg', 0.96).split(',')[1])
    const buf = Uint8Array.from(binary, (s) => s.charCodeAt(0))
    const id = objects.push([
      '<< /Type /XObject /Subtype /Image /Width ' +
        canvas.width +
        ' /Height ' +
        canvas.height +
        ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' +
        buf.length +
        ' >>\nstream\n',
      buf,
      '\nendstream',
    ])
    const name = 'Im' + images.length
    images.push('/' + name + ' ' + id + ' 0 R')
    return name
  }
  function page(w, h) {
    const scale = 72 / 25.4
    let s = 'q ' + n(scale) + ' 0 0 -' + n(scale) + ' 0 ' + n(h * scale) + ' cm\n1 J 1 j\n'
    const path = (pts, closed) =>
      pts.map(([x, y], i) => n(x) + ' ' + n(y) + (i ? ' l' : ' m')).join(' ') + (closed ? ' h ' : ' ')
    return {
      save() {
        s += 'q\n'
      },
      restore() {
        s += 'Q\n'
      },
      clip(pts) {
        s += path(pts, true) + 'W n\n'
      },
      shift(x, y) {
        s += '1 0 0 1 ' + n(x) + ' ' + n(y) + ' cm\n'
      },
      image(name, x, y, width, height) {
        s +=
          'q ' +
          n(width) +
          ' 0 0 ' +
          n(-height) +
          ' ' +
          n(x) +
          ' ' +
          n(y + height) +
          ' cm /' +
          name +
          ' Do Q\n'
      },
      line(pts, color = '#152925', width = 0.33, dash = [], close = false) {
        s +=
          rgb(color) + ' RG ' + n(width) + ' w [' + dash.join(' ') + '] 0 d ' + path(pts, close) + 'S\n'
      },
      box(x, y, width, height, color) {
        s += rgb(color) + ' rg ' + [x, y, width, height].map(n).join(' ') + ' re f\n'
      },
      text(str, x, y, size = 3.5, bold = false, color = '#123e35', limit = 0) {
        const txt = literal(str)
        const base = limit ? Math.min(size, limit / (0.59 * Math.max(1, String(str).length))) : size
        s +=
          rgb(color) +
          ' rg BT /F' +
          (bold ? '2' : '1') +
          ' ' +
          n(base) +
          ' Tf 1 0 0 -1 ' +
          n(x) +
          ' ' +
          n(y) +
          ' Tm (' +
          txt +
          ') Tj ET\n'
      },
      done() {
        s += 'Q\n'
        const stream = objects.push('<< /Length ' + s.length + ' >>\nstream\n' + s + 'endstream')
        pages.push(
          objects.push(
            '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' +
              n(w * scale) +
              ' ' +
              n(h * scale) +
              '] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << ' +
              images.join(' ') +
              ' >> >> /Contents ' +
              stream +
              ' 0 R >>',
          ),
        )
      },
    }
  }
  function bytes() {
    objects[0] = '<< /Type /Catalog /Pages 2 0 R >>'
    objects[1] =
      '<< /Type /Pages /Kids [' +
      pages.map((a) => a + ' 0 R').join(' ') +
      '] /Count ' +
      pages.length +
      ' >>'
    const buffers = [],
      offsets = []
    let len = 0
    const add = (v) => {
      const b = typeof v === 'string' ? encode.encode(v) : v
      buffers.push(b)
      len += b.length
    }
    add('%PDF-1.4\n%RF6\n')
    objects.forEach((obj, i) => {
      offsets.push(len)
      add(i + 1 + ' 0 obj\n')
      ;[obj].flat().forEach(add)
      add('\nendobj\n')
    })
    const xref = len
    add('xref\n0 ' + (objects.length + 1) + '\n0000000000 65535 f \n')
    offsets.forEach((pos) => add(String(pos).padStart(10, '0') + ' 00000 n \n'))
    add(
      'trailer\n<< /Size ' + (objects.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n',
    )
    const out = new Uint8Array(len)
    let nbytes = 0
    for (const buffer of buffers) {
      out.set(buffer, nbytes)
      nbytes += buffer.length
    }
    return out
  }
  return { page, jpeg, bytes }
}
