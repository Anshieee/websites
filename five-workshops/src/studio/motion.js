// Keep state updates synchronous. Motion only decorates the committed state.
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const easeOut = 'cubic-bezier(.2,.78,.22,1)'
export function animate(el, frames, options = {}) {
  if (!el?.animate || reduced()) return
  return el.animate(frames, { duration: 320, easing: easeOut, ...options })
}
export function enter(el, direction = 0, delay = 0) {
  if (!el) return
  el.getAnimations?.()
    .filter((a) => a.id === 'rf-enter')
    .forEach((a) => a.cancel())
  animate(
    el,
    [
      { opacity: 0, transform: `translate(${direction * 13}px,${direction ? 0 : 9}px)` },
      { opacity: 1, transform: 'translate(0,0)' },
    ],
    { id: 'rf-enter', delay, fill: 'backwards' },
  )
}

// Slide the active surface between buttons even when their labels differ in width.
export function markGroup(group) {
  if (!group || !group.offsetWidth) return
  const active = group.querySelector('button[aria-pressed="true"]')
  if (!active || !active.offsetWidth) {
    group.classList.remove('rf-slide')
    return
  }
  group.classList.add('rf-slide')
  group.style.setProperty('--tab-left', active.offsetLeft + 'px')
  group.style.setProperty('--tab-width', active.offsetWidth + 'px')
  group.style.setProperty('--tab-top', active.offsetTop + 'px')
  group.style.setProperty('--tab-height', active.offsetHeight + 'px')
}

export function installMotion() {
  const modal = document.getElementById('modal')
  const outside = (e) => {
    if (e.target !== modal) return false
    const rect = modal.getBoundingClientRect()
    return (
      e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom
    )
  }
  let downOutside = false
  modal.addEventListener('pointerdown', (e) => {
    downOutside = outside(e)
  })
  modal.addEventListener('click', (e) => {
    if (downOutside && outside(e)) modal.close()
    downOutside = false
  })
  const selector = '.v-switch, #designStudio header nav, .design-switch, #camera, .rf-switch'
  const handles = new WeakMap()
  function attach(g) {
    if (handles.has(g)) return
    const observer = new ResizeObserver(() => markGroup(g))
    handles.set(g, observer)
    observer.observe(g)
    markGroup(g)
  }
  function groups(el, fn) {
    if (el.nodeType !== 1) return
    if (el.matches(selector)) fn(el)
    el.querySelectorAll(selector).forEach(fn)
  }
  groups(document.body, attach)
  new MutationObserver((records) => {
    const update = new Set()
    for (const r of records) {
      if (r.type === 'attributes') {
        if (r.target.parentElement?.matches(selector)) update.add(r.target.parentElement)
      } else {
        for (const el of r.addedNodes) groups(el, attach)
        for (const el of r.removedNodes)
          groups(el, (group) => {
            if (group.isConnected) return
            handles.get(group)?.disconnect?.()
            handles.delete(group)
          })
      }
    }
    update.forEach(markGroup)
  }).observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['aria-pressed'],
  })

  // Animate native disclosures in both directions while preserving keyboard behaviour.
  document.addEventListener('click', (e) => {
    const summary = e.target.closest?.('summary')
    if (
      !summary ||
      e.defaultPrevented ||
      reduced() ||
      !summary.animate ||
      e.target.closest('button,input,a')
    )
      return
    const d = summary.parentElement
    if (!d.matches('details')) return
    e.preventDefault()
    const start = d.getBoundingClientRect().height
    const open = d.dataset.closing === 'true' || !d.open
    d.getAnimations()
      .filter((a) => a.id === 'rf-expand')
      .forEach((a) => a.cancel())
    d.open = open
    const end = d.getBoundingClientRect().height
    d.open = true
    d.dataset.closing = String(!open)
    const a = animate(
      d,
      [
        { height: start + 'px', overflow: 'hidden' },
        { height: end + 'px', overflow: 'hidden' },
      ],
      { duration: 255, id: 'rf-expand' },
    )
    const finish = () => {
      d.open = open
      delete d.dataset.closing
    }
    if (a) a.onfinish = finish
    else finish()
  })
}

// Wipe between two fully rendered maps. Never re-rasterize the banner per frame.
export function reveal(canvas, draw, direction = 1) {
  const parent = canvas.parentElement
  parent.querySelector('.map-snapshot')?.remove()
  if (reduced() || !canvas.animate || !canvas.clientWidth) return draw()
  const old = document.createElement('canvas')
  old.className = 'map-snapshot'
  old.width = canvas.width
  old.height = canvas.height
  old.setAttribute('aria-hidden', 'true')
  old.getContext('2d').drawImage(canvas, 0, 0)
  parent.append(old)
  draw()
  const a = animate(
    old,
    [
      { clipPath: 'inset(0 0 0 0)' },
      { clipPath: direction < 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)' },
    ],
    { duration: 460, easing: 'cubic-bezier(.3,.64,.21,1)' },
  )
  a.onfinish = a.oncancel = () => old.remove()
}
