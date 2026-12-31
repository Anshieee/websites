import { envelopeSteps } from './motion.js'
// Times are normalised. Each hold is long enough to identify the new edge.
const envelope = [
  [
    'Prepare the cut',
    'Start with the unprinted side up. Cut the two wing slits and the horizontal slot.',
  ],
  ['Fold the left wing', 'Fold the left wing in. Its slit opens from the bottom edge.'],
  [
    'Lock the two wings',
    'Curve the wings to meet at the open ends of the slits. Slide them together until both wings lie flat.',
  ],
  ['Lift the front', 'Bring the long panel over the joined wings. Keep the horizontal slot clear.'],
  ['Lower the flap', 'Arch the flap and aim the narrow end of the tongue at the slot.'],
  ['Tuck the tongue', 'Lift the lower lip. Feed the tongue under it, then press the flap flat.'],
].map(([name, hint], i) => [envelopeSteps[i], envelopeSteps[i + 1], name, hint])
const tote = [
  [
    0,
    0.085,
    'Prepare the panel',
    'Lay the 36 × 76 cm piece print side down. Prepare two 55 × 2.5 cm webbing handles.',
  ],
  [
    0.085,
    0.245,
    'Turn in the hems',
    'Turn each short edge in by 2 cm. Sew both hems before joining the sides.',
  ],
  [
    0.245,
    0.526,
    'Bring the faces together',
    'Fold at the centre with the print out. Line up the two hemmed edges.',
  ],
  [
    0.526,
    0.689,
    'Bind the sides',
    'Bind and stitch each side 1 cm from the cut edge, leaving the top open.',
  ],
  [
    0.689,
    0.856,
    'Add the webbing',
    'Place one loop on each face, overlapping the fabric by 5 cm at both ends.',
  ],
  [
    0.856,
    1,
    'Reinforce the handles',
    'Sew a box and cross at each end. Test the seams with a light load.',
  ],
]
export const stages = (k) => (k === 1 ? tote : envelope)
export const activeIndex = (k, t) => stages(k).reduce((a, s, i) => (t >= s[0] ? i : a), 0)
export const duration = (k) => (k === 1 ? 13700 : 19600)
export const rest = (k, i) => (i === stages(k).length - 1 ? 1 : stages(k)[i][1] - 0.013)
