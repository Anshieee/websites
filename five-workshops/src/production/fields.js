import { icon } from '../studio/dom.js'
import { kinds } from '../core/patterns.js'

export function counter(kind, n, max, field) {
  const name = kinds[kind]
  return `<div class="count-field">
 <button type="button" aria-label="Remove one ${name}" data-step="-1">${icon('minus', 14)}</button>
 <input type="number" inputmode="numeric" data-${field}="${kind}" aria-label="${name}s made" step="1" min="0" max="${max}" value="${n}">
 <button type="button" aria-label="Add one ${name}" data-step="1">${icon('plus', 14)}</button>
 </div>`
}

export function counters(root) {
  for (const field of root.querySelectorAll('.count-field')) {
    const input = field.querySelector('input'),
      buttons = field.querySelectorAll('button')
    function update() {
      const amount = Number(input.value)
      buttons[0].disabled = amount <= 0
      buttons[1].disabled = amount >= Number(input.max)
    }
    for (const button of buttons)
      button.onclick = () => {
        const count = Math.trunc(Number(input.value)) + Number(button.dataset.step)
        input.value = Math.min(Math.max(count, 0), Number(input.max))
        input.dispatchEvent(new Event('input', { bubbles: true }))
      }
    input.addEventListener('input', update)
    input.addEventListener('change', update)
    update()
  }
}
export const symbol = (code) => ({ INR: '₹', USD: '$', GBP: '£', EUR: '€' })[code] || code
