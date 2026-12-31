import { stats } from './patterns.js'
// A4 is a unit of comparison only. All area inputs include stock that will
// become seams and tabs. No second count for the hidden faces.
export const A4 = 21 * 29.7
export function savings(project) {
  const { area, total, products } = stats(project)
  const sheets = products / A4,
    poster = area - products
  const format = (n) => (n > 0 && n < 1000 ? Math.round(n) + ' cm²' : (n / 10000).toFixed(2) + ' m²')
  return {
    area,
    products,
    poster,
    unused: total - area,
    sheets,
    headline: area ? format(area) + ' planned for reuse' : 'No cuts planned yet',
    equivalent: sheets
      ? '≈ ' + (sheets >= 10 ? Math.round(sheets) : +sheets.toFixed(1)) + ' A4 sheets'
      : '',
    description:
      'If the banner would otherwise be discarded, these cuts keep ' +
      format(area) +
      ' of it in use. The A4 comparison uses only the product area. Actual paper savings depend on what the finished products replace.',
  }
}
