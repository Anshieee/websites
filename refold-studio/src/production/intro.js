import { esc } from '../core/math.js'
import { icon } from '../studio/dom.js'

// The event name belongs to the artwork. Explain the job of the workshop first.
const names = [
  ['an A4 folder', 'A4 folders'],
  ['a tote bag', 'tote bags'],
  ['a pencil case', 'pencil cases'],
  ['a card wallet', 'card wallets'],
]

export function workshopIntro(job) {
  const count = job.pieces.length
  if (!count || !job.preflight.clear) {
    return {
      heading: 'Give your event banner a second life',
      detail: count
        ? 'Review the cut plan before turning the banner into new products.'
        : 'Choose what to make and Refold will lay out the cutting patterns on your banner.',
    }
  }
  const products = [1, 3, 0, 2].filter((k) => job.count[k]).map((k) => names[k][job.count[k] === 1 ? 0 : 1])
  const output = count === 1 ? products[0] : count + ' products'
  const examples =
    products.length > 2 ? products.slice(0, 2).join(', ') + ' and more' : products.join(' and ')
  const action = job.count[1] ? 'cut, fold and sew' : 'cut and fold'
  return {
    heading: 'Turn one banner into ' + output,
    detail:
      count === 1
        ? 'After your event, follow the guides to ' + action + ' the banner into shape.'
        : 'Refold shows you where to cut your event banner to make ' + examples + '.',
  }
}

export function projectHeading(job, tab) {
  if (tab === 'work') {
    const { heading, detail } = workshopIntro(job)
    return '<h1>' + heading + '</h1><p class="workshop-purpose">' + detail + '</p>'
  }
  const count = job.pieces.length
  return `<h1>${esc(job.title)}</h1><div class="project-meta"><span>${icon('ruler', 16)}${job.W} × ${job.H} cm</span><span>${icon('box', 15)}${count} ${count === 1 ? 'product' : 'products'}</span>${job.poster ? '<span>' + icon('photo', 15) + '1 poster</span>' : ''}</div>`
}
