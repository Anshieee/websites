// One unit control for banner dimensions, clear margins and piece coordinates.
export function measure(id, label, { min, max, step = 1, value } = {}) {
  const attrs = Object.entries({ min, max, step, value })
    .filter(([, v]) => Number.isFinite(v))
    .map(([name, v]) => name + '="' + v + '"')
    .join(' ')
  return (
    '<label class="field length">' +
    label +
    '<span class="unitField"><input id="' +
    id +
    '" aria-label="' +
    label +
    ' in centimetres" type="number" inputmode="decimal" required ' +
    attrs +
    '><span aria-hidden="true">cm</span></span></label>'
  )
}
