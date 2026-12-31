const icons = {
  rotate: 'M4 9C0 11 2 16 11 16S24 11 20 9M7 13l4 3-4 3M12 4v7',
  pointer: 'M4 3l16 9-7 1 4 7-3 1-4-7-5 4Z',
  more: 'M5 12h.1M12 12h.1M19 12h.1',
  palette: 'M12 3a9 9 0 1 0 0 18h1c3 0 0-5 3-5h2c5 0 4-13-6-13ZM7 12h.3M9 8h.3M14 7h.3M17 11h.3',

  layout: 'M3 4h18v16H3zM3 10h18M10 10v10',
  scan: 'M3 8V4h4M17 4h4v4M3 16v4h4M21 16v4h-4M3 12h18M8 8h8m-8 8h8',
  tick: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 12l2.8 2.8L16.5 9',
  flag: 'M12 3 2 21h20L12 3ZM12 9v5m0 3v.1',
  crop: 'M3 8V4h4M17 4h4v4M3 16v4h4M21 16v4h-4M8 9h8v6H8z',
  pie: 'M10 2.5a9.6 9.6 0 1 0 11.5 11.4H10Z M14 2.5a9.7 9.7 0 0 1 7.5 7.4H14Z',
  left: 'M14.5 5.5 8 12l6.5 6.5',
  arrow: 'M3 12h18m-6-6 6 6-6 6',
  right: 'm9.5 5.5 6.5 6.5-6.5 6.5',
  back: 'm10 5-7 7 7 7M3 12h18',
  sheet: 'M6 3h9l4 4v12H6zM14 3v5h5M3 7v15h12M9.5 12h6m-6 3h4',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  magnify: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  weight: 'M9 6a3 3 0 1 1 6 0 3 3 0 1 1-6 0ZM6 9h12l3 12H3Z',
  focus: 'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M8 8h8v8H8Z',
  file: 'M5 2.5h9l5 5v14H5zM14 2.5v5h5M9 12h6m-6 4h6',
  tag: 'M3 3h9l9 9-9 9-9-9ZM7 7h.3',
  tasks: 'M8 5H4v16h16V5h-4M9 3h6v4H9zM8 14l2.5 2.5L16 11',
  chart: 'M4 20h16M6 16v-5M12 16V4M18 16V8',
  stack: 'M3 7l9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4',
  cam: 'M4 7h4l1-3h6l1 3h4a1 1 0 0 1 1 1v11H3V8z M16 13a4 4 0 1 1-8 0a4 4 0 1 1 8 0',

  prev: 'M5 5v14m14-14L8 12l11 7Z',
  next: 'M19 5v14M5 5l11 7-11 7Z',
  pen: 'M14 5l5 5M4 20l5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L5 15zM13 21h8',
  box: 'M12 2L2 7.5v10L12 23l10-5.5v-10zM2 7.5L12 13l10-5.5M12 13v10M7 5l10 5.5v4',
  undo: 'M9 5L3 11l6 6M4 11h10c5 0 7 3 7 8',
  redo: 'M15 5l6 6-6 6M20 11H10c-5 0-7 3-7 8',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2q-2 1-2 3M12 17v.1',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  upload: 'M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5',
  photo:
    'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M3 17l5-5 4 4 4-6 5 6M9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  cut: 'M9 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 8l13 13M8 16L21 3',
  expand: 'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
  shrink: 'M9 3v6H3M15 3v6h6M21 15h-6v6M9 21v-6H3',
  ruler: 'M2 7h20v10H2zM6 7v4m4-4v2m4-2v4m4-4v2',
  check: 'M4 12l5 5L20 6',
  close: 'M6 6l12 12M6 18L18 6',
  plus: 'M4 12h16M12 4v16',
  minus: 'M4 12h16',
  play: 'M6 4v16l13-8Z',
  pause: 'M8 5v14M16 5v14',
  reset: 'M4 10a8.5 8.5 0 1 1 2 8M4 4v6h6',
  flip: 'M9 3L3 6v12l6 3ZM15 3l6 3v12l-6 3ZM12 2v20',
  move: 'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
  folder: 'M2 6q0-2 2-2h6l3 3h7q2 0 2 2v9q0 2-2 2H4q-2 0-2-2zM3 10h18',
  wallet: 'M3 7V5l14-2v4M3 7h18v13H3ZM21 12h-6v4h6',
  pouch: 'M2 7h20v12H2zM2 11h20M16 11v3',
  tote: 'M4 8h16l1 13H3ZM8 10V6a4 4 0 0 1 8 0v4',
  print: 'M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6ZM18 11h1',
  auto: 'M3 3h8v11H3zM15 3h6v6h-6zM15 13h6v8h-6zM3 18h8v3H3z',
}
const icon = (k, z = 18) =>
  `<svg class="ico" width="${z}" height="${z}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`
function dl(name, content, type = 'image/svg+xml') {
  let href = URL.createObjectURL(new Blob([content], { type })),
    a = document.createElement('a')
  a.href = href
  a.download = 'Refold-' + name
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(href), 60000)
}

const $ = (id) => document.getElementById(id)
let timer
function toast(t) {
  $('toast').textContent = t
  $('toast').hidden = false
  clearTimeout(timer)
  timer = setTimeout(() => ($('toast').hidden = true), 3000)
}
function dialog(title, html, wide = false) {
  const modal = $('modal')
  modal.setAttribute('aria-labelledby', 'rf-modal-title')
  modal.scrollTop = 0
  modal.className = wide ? 'compare' : ''
  modal.innerHTML =
    '<div class="between"><h2 id="rf-modal-title">' +
    title +
    '</h2><button id="close" aria-label="Close" class="square">' +
    icon('close') +
    '</button></div>' +
    html
  $('close').onclick = () => modal.close()
  if (!modal.open) modal.showModal()
  return modal
}
export { icon, $, dl, toast, dialog }
