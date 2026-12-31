import { detail, detailGraphic } from '../fold/details.js'
import { $ } from './dom.js'
export function updateLens(p, t, mm, guided) {
  const root = $('joinLens')
  const info = guided && detail(p, t, mm)
  root.hidden = !info
  if (!info) return
  root.style.opacity = info.opacity
  root.innerHTML =
    '<div class="between"><b>' +
    info.title +
    '</b><span>' +
    info.value +
    '</span></div>' +
    detailGraphic(info) +
    '<div class="lensKey"><span>' +
    info.key[0] +
    '</span><span>' +
    info.key[1] +
    '</span></div>'
}
