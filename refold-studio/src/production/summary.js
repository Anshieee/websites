import { impact, percent, m2 } from './batch.js'
import { kg } from './material.js'
import { icon } from '../studio/dom.js'
export function recoverySummary(job) {
  const a = impact(job)
  const rows = [
    [a.product, 'Products', a.productKg],
    [a.signage, 'Poster', a.signKg],
    [a.other, 'Offcuts', a.otherKg],
  ]
  let offset = 0
  const arcs = rows
    .map(([area], i) => {
      const length = (area / a.total) * 100,
        gap = Math.min(length * 0.12, 0.95)
      const arc = `<circle class="arc-${i}" cx="68" cy="68" r="60" pathLength="100" stroke-dasharray="${length - gap} ${100 - length + gap}" stroke-dashoffset="${-offset - gap / 2}"/>`
      offset += length
      return length > 0 ? arc : ''
    })
    .join('')
  return `<div class="recover-grid">
 <div class="recover-ring" title="${m2(a.used)} of ${m2(a.total)} planned for reuse">
 <svg viewBox="0 0 136 136" fill="none" stroke-width="12" aria-hidden="true"><g transform="rotate(-90 68 68)">${arcs}</g></svg>
 <div><strong>${percent(a.used, a.total)}</strong><span>Planned reuse</span></div>
 </div>
 <div class="recover-key">${rows.map(([area, label, m], i) => `<div><i class="r-c${i}"></i><span>${label}</span><b>${percent(area, a.total)}</b><small>${m2(area)}${a.mass ? ' · ' + kg(m) : ''}</small></div>`).join('')}</div></div>
 <div class="paper-note">${icon('sheet', 20)}<span>Products cover about <b>${Number(a.sheets.toFixed(1))} A4 ${a.sheets.toFixed(1) === '1.0' ? 'sheet' : 'sheets'}</b>${a.mass ? '<small>Est. reuse ' + kg(a.usedKg) + (a.signage ? ' including poster' : '') + '</small>' : ''}</span></div>`
}
export function guideLegend(sew) {
  return `<span class="guide-key"><span>Cut</span><span>Slit</span><span>Fold</span>${sew ? '<span>Sew</span>' : ''}</span>`
}
