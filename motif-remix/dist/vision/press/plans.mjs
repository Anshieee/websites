import {plans} from './compiled.mjs'
export {plans}
export const sources=[{name:'Stripe Press',url:'https://stripe.press/',img:'./evidence/19.jpg'},{name:'Playdate',url:'https://play.date/',img:'./evidence/17.jpg'}]
export const directions=['Short stories','Flipbooks']
const layouts={
 shelf:'Keep the Stripe Press shelf almost edge to edge. Set seven cloth spines with rotated titles and bylines behind the raised volume. Set its title on the upper left and a fine-line print in the centre. On portrait screens the shelf continues beyond the viewport.',
 fan:'Use an asymmetric split. Set the headline left at x 69 in 125px Instrument Serif with a two-line break. On the right, splay four 352 × 444 books behind the selected jacket. Stack the jacket above a centred 75px title on phones.',
 proof:'Lay out eight ink prints in a two-column contact sheet centred on the left. Each print uses a cream paper border with its story title underneath. The selected print gets a yellow mat. On phones move the grid below the book and wrap into four columns.',
 list:'Float a clothbound volume at left on a wine-coloured background. At right set an eight-row contents list with 32px Instrument Serif, italic author names, fine dividers and an inverted active row. On phones show the current entry between four neighbours below the book.',
 rack:'Anchor an orange cut-out cover between a bank of four spines and a bank of three. Set the cover in 57px Space Grotesk with the title on two lines. Let the crank emerge through the right edge of the cloth. In portrait let the shelf extend past both edges.',
 film:'Run a perforated black filmstrip horizontally behind the hero. Show a brown jacket with amber type and a recessed LCD in front. Keep neighbouring panels partially visible behind the main book.',
 spread:'Use a cobalt radial gradient from #5476f5 to #17349e. The left leaf is warm stacked paper with a 66px Instrument Serif title, a fine-line colophon and a 32px italic byline. The yellow right side is an inset LCD reader. Keep both pages visible on phones.',
 project:'Set the open book on a warm darkroom gradient. Project the moving plate onto the cream paper on the left. Build a 218px radial brass shutter on black with a 146px circular viewfinder and frame counter at right.',
 cart:'Place a two-line 86px Space Grotesk title and 30px italic byline above seven removable cartridges on the left. Dock the eighth cartridge in the top of the right-hand console. In portrait put the tray below the console and the title underneath.',
 stack:'Arrange seven 176 × 249 rounded, ridged cassettes on an arc behind the reader with visible contacts and contrasting labels. The outer edges should be clickable. Reduce cassette size and lift the arc on phones.',
 poster:'Place a tilted handheld at left on yellow. Set the title in uppercase 111px Barlow Condensed on the right above a mono byline. On phones stack a centred 68px heading below the machine.',
 marquee:'Use a dark violet room with a rose-coloured projected print behind a left-aligned 86px title. The optical reader at right advances the print. Move the title beneath the projection on phones.',
 console:'Centre the console on a full-bleed violet-to-gold sky. Keep it upright and clear of other objects. Push the library navigation into the upper corners and the action into the lower right.'
}
const illustrations=['lighthouse above a rocky headland, sea, gulls and the keeper’s cottage','deep pine valley under a rising sun','a ringed planet over layered mountain ridges','six sailboats on rippling water','a train crossing a stone viaduct','a broadcast tower above a waterfront skyline','hot air balloons drifting over high ground','a lit cabin between fir trees on a winter night']
export function design({plan,book,alt,page,frame}){
 const {name,wall,ink,layout,jacket,wide,small,fold,arm,angle,notes,step}=plan
 if(step===0||step===10){
  const src=sources[step/10]
  return ['# '+src.name+' — original hero','[Reference]('+src.url+')','## Composition',step===0?'Use a 1200 × 630 opening frame. Set a narrow black serif masthead above a full-width shelf on an off-white stock. Lift the olive clothbound book with gilt line art forward at (443,61), sized 345 × 514. Leave narrow bands of deep shadow at each side.':'Use a 1440 × 754 opening frame. Float the yellow handheld over a seamless vertical gradient from violet through rose to amber. The shell spans x 469–945 and y 94–642. A metal crank extends to x 1104. Keep the LCD near black with a cream logotype.', '## Interaction',notes,'The preview uses a static archived frame linked to the original. Use cleared assets for a new implementation.'].join('\n\n')
 }
 return [
  '# '+(step===0||step===10?name:(alt?'Flip Press':'Pocket Press')+' — '+book.title),
  '## Hero brief',directions[alt]+' · '+name+' · '+(100-step*10)+'% Stripe Press × '+step*10+'% Playdate',
  notes,
  '## Source decisions',
  '- [Stripe Press](https://stripe.press/) supplies the library, tactile cloth and gilt bindings, narrow editorial serif and generous margins.\n- [Playdate](https://play.date/) supplies a mechanical crank, injection-moulded yellow shell, D-pad, monochrome illustrations and a vertical sunset gradient.',
  '## Content',step%10===0?'Refer to the captured source state.':book.title+' by '+book.author+'\n\n'+(alt?'Frame '+(frame+1)+' of 48. The crank scrubs the illustration in either direction.':book.pages.join('\n\n')),
  '## Visual system','- Ground '+wall+'\n- Foreground '+ink+'\n- Binding '+book.paper+' with foil '+book.ink+'\n- Hardware #ffca32, warm paper #fff8df, LCD #d2d1ad and #191c17\n- Instrument Serif for display titles, Lora for reading, DM Sans for controls, DM Mono for folios, Barlow Condensed for posters.',
  '## Layout and behaviour',layouts[layout],
  'Keep the bookshop hero independent of the Motif source controls. Place the imprint at top left, Library and About at top right. Give the lower row previous and next title controls, a contextual gesture hint and an action at the right.',
  'Illustrate a '+illustrations[book.id]+' as a 384 × 232 two-ink print. Use deterministic dithering. Retain the illustration across the cover, cartridges and display.',
  alt?'The selected frame is '+(frame+1)+' of 48. Map a full crank revolution to a full sequence. Let A toggle playback and B return one frame.':'Page '+page+' of four, with zero representing the title leaf. The D-pad chooses books, A opens the story and B goes back one page. Save the page per book.',
  'Set adjacent hinge and position transitions to 540ms cubic-bezier(.22,.73,.18,1). Preserve the direction of a reversed drag and use instant placement with reduced motion.',

  'Anchor the 352 × 444 object at its left binding, vertically centred on the hinge. Use proportional scale. The jacket opens around that axis. Keep the selected volume and page during ratio changes. Touch and keyboard controls should match the physical controls. Provide a reduced motion mode.',
  'The desktop canvas is 1200 × 630. The portrait canvas is 660 × 920. Each pose lists hinge x, hinge y, scale and rotation in degrees.',
  '```json\n'+JSON.stringify({layout,jacket,wide,small,fold,arm,angle,selected:book.title,page,frame},null,2)+'\n```',
  '## Neighbouring states',plans[alt].slice(Math.max(0,step-1),step+2).map(s=>'- '+(100-s.step*10)+'/'+s.step*10+' · '+s.notes).join('\n'),
  'Recreate the physical interaction and original print illustrations. Replace reference imagery and marks with cleared assets before commercial use.'
 ].join('\n\n')
}
