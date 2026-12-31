import { $, icon, dialog } from './dom.js'
import { enter, animate, reduced } from './motion.js'
import { datePanel } from '../core/art.js'

// Editor-only controls. No interaction layers enter the SVG sent to the printer.
export function bindEditor() {
  const buttons = [$('editEvent'), $('editStyle')]
  function panel(i) {
    const old = Number($('editStyle').getAttribute('aria-pressed') === 'true')
    buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)))
    $('editFields').hidden = !!i
    $('styleFields').hidden = !i
    if (old !== i) enter($(i ? 'styleFields' : 'editFields'), i - old)
    $('tools').scrollTop = 0
  }
  buttons.forEach((b, n) => (b.onclick = () => panel(n)))
  $('artShortcut').onclick = () => panel(1)
  $('eventShortcut').onclick = () => panel(0)
  $('photoMenu').onclick = () => {
    const d = dialog(
      'Work from a banner photo',
      `<p>Use the photo workspace to correct perspective, mark damage and keep cuts away from text.</p>
      <div class="photo-paths">
      <button id="goPhoto">${icon('scan', 24)}<span>Open photo workspace<small>Take a photo, choose a file or resume your last photo.</small></span></button>
      <button id="goTransfer">${icon('photo', 24)}<span>Use this design<small>Try the same tools on your current artwork.</small></span></button>
      </div>`,
    )
    $('goPhoto').onclick = () => {
      d.close()
      $('returnToScan').click()
    }
    $('goTransfer').onclick = () => {
      d.close()
      $('scanDesign').click()
    }
  }
  $('discardSize').onclick = () => {
    for (const k of ['W', 'H']) $(k).value = $(k).dataset.applied
    $('apply').hidden = true
    $('discardSize').hidden = true
  }
  // A pending resize can move every cut. Keep the user's dimensions visible
  // until they choose whether to recalculate the layout or retain the old one.
  document.addEventListener(
    'click',
    (e) => {
      if ($('designStudio').hidden || $('designPanel').hidden || $('apply').hidden || $('modal').open)
        return
      const target = e.target.closest('button')
      if (
        !target?.matches(
          '#editStyle,#artShortcut,#photoMenu,#openWorkshop,#compare,#banner,#plan,#fold,#export,#next,[data-piece],#undo,#redo',
        )
      )
        return
      e.preventDefault()
      e.stopImmediatePropagation()
      const buttons = [target.dataset.piece, target.id]
      const proceed = () => {
        const next = buttons[1]
          ? $(buttons[1])
          : Array.from(document.querySelectorAll('[data-piece]')).find(
              (b) => b.dataset.piece === buttons[0],
            )
        if (next && !next.disabled) next.click()
      }
      const modal = dialog(
        'Apply the new size?',
        `<p>Changing the banner size rearranges the cut plan. You can keep the current ${Number($('W').dataset.applied)} × ${Number($('H').dataset.applied)} cm layout instead.</p>
      <div class="size-decision"><button class="line" id="keepSize">Keep current size</button><button class="primary" id="useSize">Apply new size</button></div>`,
      )
      $('keepSize').onclick = () => {
        modal.close()
        $('discardSize').click()
        proceed()
      }
      $('useSize').onclick = () => {
        modal.close()
        $('apply').click()
        if ($('apply').hidden) proceed()
      }
    },
    true,
  )
  return panel
}

export function editTargets(S, panel) {
  const sheet = $('sheet')
  if (!sheet || S.recovered) return
  const width = S.poster ? 47 : 58
  const date = S.date && !datePanel(S)
  const zones = [
    ['org', 'Organiser', 5, 6, width, 9],
    ['name', 'Event name', 4, 15, width, 21],
    ['tag', 'Tagline', 5, 36, width, 10],
    ['date', 'Date', 5, 46, 19, 10],
    ['venue', 'Venue', date ? 24.5 : 5, 46, 25, 10],
  ]
  for (const [k, label, x, y, w, h] of zones) {
    if (!S[k] || (k === 'date' && !date)) continue
    const b = document.createElement('button')
    b.type = 'button'
    b.setAttribute('aria-label', 'Edit ' + label.toLowerCase())
    b.className = 'edit-target'
    b.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`
    b.onclick = () => {
      if (document.body.classList.contains('wide')) $('expand').click()
      panel(0)
      const field = $(k)
      field.focus({ preventScroll: true })
      field.select()
      field.scrollIntoView?.({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' })
      animate(field, [{ boxShadow: '0 0 0 5px #71d69e75' }, { boxShadow: '0 0 0 3px #0a926719' }], {
        duration: 570,
      })
    }
    sheet.append(b)
  }
}
