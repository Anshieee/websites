import {duets} from './pairs'
import type {Site} from './model'
import type {score} from './score'
import type {MixOptions} from './design'

// Spatial keyframes. Each box describes x, y, width, height, and roll.
// The type can break around the art or cross it. The foreground and
// background are two separate drawing surfaces with independent motion.
type Box=[number,number,number,number,number]
type Area=[number,number,number,number,number?]
const box=([x,y,w,h,r=0]:Area):Box=>[x,y,w,h,r]
function stage(name:string,nav:string,field:string,first:Area,last:Area,front:Area,back:Area,scale:number){
 return {name,nav,field,first:box(first),last:box(last),front:box(front),back:box(back),scale}
}
export const stages:Record<string,ReturnType<typeof stage>>={
 A:stage('Opposing edges','corners','bare',[4,3,44,23],[52,3,44,23],[28,27,56,70],[14,40,25,35,-9],64),
 B:stage('Stepped display','rule','bare',[6,17,41,28],[11,45,43,30],[55,6,44,72,8],[62,53,31,42,-8],72),
 C:stage('Cinema credits','centre','scope',[5,58,47,18],[5,76,47,19],[35,-5,71,99],[9,5,28,39],56),
 D:stage('Exploded assembly','rail','grid',[6,25,38,24],[6,49,38,24],[44,13,54,81,-5],[52,3,39,55,17],68),
 E:stage('Panorama','rule','sky',[5,5,50,20],[5,25,50,20],[0,41,100,62],[60,5,33,41],66),
 F:stage('Exhibition print','corners','mat',[5,5,42,20],[53,76,42,19],[18,24,64,52],[59,22,27,44,7],73),
 G:stage('Loose prints','dock','pins',[5,9,42,24,-4],[53,67,42,24,4],[40,3,51,63,9],[8,42,34,51,-13],74),
 H:stage('Masthead','dock','grid',[3,1,45,30],[52,1,45,30],[40,34,57,63],[5,43,32,48],65),
 I:stage('Deep horizon','centre','haze',[5,6,43,20],[52,6,43,20],[-1,30,102,74],[29,37,59,62],58),
 J:stage('Verse in the margin','corners','wash',[6,33,33,17],[6,50,33,17],[41,4,60,92],[51,11,36,64,-9],71),
 K:stage('Facing pages','split','gutter',[5,5,40,24],[55,71,40,24],[52,3,45,65],[3,32,45,65],69),
 L:stage('Typographic echo','rail','echo',[5,10,75,37],[20,48,75,39],[44,8,48,78],[4,44,43,48],64),
 M:stage('Printed curtain','centre','curtain',[4,38,44,23],[52,38,44,23],[0,0,100,100],[30,0,40,100],58),
 N:stage('Fixed signature','minimal','seal',[16,38,33,24],[51,38,33,24],[30,0,40,35],[41,66,18,28,180],55),
 O:stage('Orbital theatre','corners','orbit',[6,22,41,26],[6,48,41,26],[46,0,54,93],[50,50,33,42,-12],71),
 P:stage('Waterline','centre','mirror',[10,7,39,19],[51,7,39,19],[11,29,78,66],[35,35,36,57,180],72),
 Q:stage('Product plinth','minimal','plinth',[4,38,24,20],[72,38,24,20],[31,3,38,90],[26,8,47,83],69),
 R:stage('Desktop windows','dock','window',[5,9,45,23],[5,32,45,23],[51,14,43,71],[13,58,35,38],63),
 S:stage('Shelf','split','shelf',[3,3,46,21],[51,3,46,21],[31,26,65,73],[5,31,29,63],66),
 T:stage('Open centre','corners','island',[22,31,56,19],[22,50,56,19],[66,-5,38,46],[-3,54,37,53],65),
 U:stage('Annotated initial','rail','proof',[4,8,44,42],[54,64,42,23],[55,5,41,52],[10,56,32,42],78),
 V:stage('Two planes','rail','slash',[7,11,49,25,-6],[45,65,49,25,-6],[56,3,41,56,10],[4,45,38,51,-10],68),
 W:stage('Corner to corner','minimal','frame',[5,6,47,20],[48,74,47,20],[20,24,60,52],[57,28,31,42,9],71),
 X:stage('Vertical binding','dock','binding',[-14,35,46,23,-90],[27,70,66,25],[24,2,74,64],[28,8,33,45],64),
 Y:stage('Story deck','centre','cards',[5,38,39,23],[5,61,39,23],[48,9,45,79,8],[43,9,44,76,-8],68),
 Z:stage('Cut lettering','rule','cut',[3,6,93,40],[4,53,92,40],[30,8,40,83,-10],[6,32,87,42],72)
}
export const sequences:Record<string,string>={
 a:'ruled index',b:'facing folios',c:'screening room',d:'pinboard',e:'field notes',f:'folding panels',g:'picture rail',h:'colour chapters',
 i:'timeline',j:'printed journal',k:'book spines',l:'player',m:'expanding menu',n:'type posters',o:'orbital selector',p:'comparison'
}
// Native directions and four named pieces for each of the 48 source briefs.
// New references use their measured composition without borrowing an ID.
const catalog=[
 '',
 'Ag|Opening titles|Halftime|Curtain call|Sound check',
 'Bb|Paper theatre|Gallery season|Print archive|Museum night',
 'Cc|Blue static|Late entry|Bass culture|Night bus',
 'Df|Collect|Organise|Build|Publish',
 'Ee|The foothills|Pine crossing|The ridge|Old chapel',
 'Fg|In suspension|Monolith|Negative space|Glass study',
 'Gd|Sunday paper|Night market|The last tram|Home again',
 'Ha|Train tickets|Record covers|Programmes|Newspapers',
 'Ib|The stone house|Larch cabin|South terrace|Garden room',
 'Jj|Salt air|In the shallows|High water|Last light',
 'Rl|Vinyl room|Listening bar|Broadcast booth|Live room',
 'Ln|Sound check|First set|Interlude|Encore',
 'Mj|Roman|Italic|Display|Small caps',
 'Na|The bakery|Local radio|Fruit market|Book club',
 'Oo|Afterimage|Kinetic study|Moving type|Light test',
 'Pc|Prism|Refraction|Still water|Glasshouse',
 'Ql|Rocket club|Lucky spin|Stargazer|Pocket rally',
 'Rl|Poolside|Daybreak|Sundown|After hours',
 'Sk|New essays|Field guides|Monographs|First editions',
 'Td|Exhibitions|Stage sets|Public spaces|Installations',
 'Um|Shop signs|Street type|Book covers|Large format',
 'Gg|The courtyard|Shortcut|Market square|Lookout',
 'Ic|Mountain pass|Snow line|Blue hour|North face',
 'Qp|Sampler|Sequencer|Field recorder|Mixer',
 'Wj|Early spring|Water lilies|The footbridge|Winter sun',
 'Vn|In transit|Side street|No signal|Still awake',
 'Sh|Demo tapes|Live sessions|B-sides|Alternate takes',
 'Td|Murals|Pavilions|Stage design|Signage',
 'Wb|The courtyard|Olive room|The veranda|Sea view',
 'Yl|Title sequence|Stop motion|Archive film|The outtakes',
 'Oo|Northern sky|The equator|Summer stars|South pole',
 'Hh|First pulls|Overprints|Test proofs|Small editions',
 'Fa|Courtyards|Studios|Houses|Public spaces',
 'Xi|First show|On the road|Homecoming|Final night',
 'Ag|Festival|Film titles|Broadcast|Museum',
 'Ge|Seed library|Roof gardens|First shoots|Harvest',
 'Qp|Dawn|Midday|Dusk|Midnight',
 'Xf|The arrival|Hidden city|The crossing|Last train',
 'Pp|Cell wall|Division|Growth|Symmetry',
 'Vf|Half fold|Gatefold|Concertina|Map fold',
 'Rl|Signals|Interference|On screen|Feedback',
 'Jd|At work|In rehearsal|Day off|Self portraits',
 'Cc|The crossing|Second take|Out of frame|Home movies',
 'Nm|Grocers|Growers|Bakeries|Kitchens',
 'Zg|Campaigns|Music video|Live sets|Short films',
 'Ha|Cabins|Bath house|Reading room|Woodland paths',
 'Ac|Sound check|First set|Night train|Last song',
 'Yg|Harvest|Drying|Roasting|First cup'
].map(row=>row.split('|'))
type Source={site:Site,plan:ReturnType<typeof score>,t:{role:string}}
const homes:Record<string,string>={Shelf:'Sk',Mosaic:'Gd',Feature:'Fb',Reel:'Cc',Table:'Ha',Journal:'Jj'}
export const identity=(source:Source)=>{
 const id=Number(source.site.id.match(/^r(\d+)$/)?.[1])
 return catalog[id]&&source.plan.origin==='Archive'?id:0
}
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
export const blendBox=(a:Box,b:Box,t:number)=>a.map((v,i)=>mix(v,b[i],t)) as Box
export function direct(sources:Source[],shares:number[],m:MixOptions,title:string,scale:number,leading:number){
 if(sources.length<2)return
 // Keep both keyframes even at an endpoint. Silent tracks keep their
 // geometry for the return trip but contribute no visible artwork.
 const tracks=sources.map((s,i)=>({...s,i,id:identity(s),share:shares[i]}))
 const active=tracks.filter(s=>s.share>0)
 // Choose the two strongest parts in original reading order. Other sources
 // contribute their own space, chapters and drawings to the book.
 const ranked=tracks.slice().sort((a,b)=>b.share-a.share)
 const [a,b]=ranked.slice(0,2).sort((a,b)=>a.i-b.i)
 const native=(s:typeof a)=>catalog[s.id]?.[0]||homes[s.plan.flow]
 const first=native(a),last=native(b)
 const mid=duets[a.id]?.[b.id-1]||last[0]+first[1]
 const counter=duets[b.id]?.[a.id-1]||first[0]+last[1]
 const t=b.share/(a.share+b.share),peak=1-Math.abs(2*t-1)
 const focus=t<=.5?first:last
 const src=stages[focus[0]],bridge=stages[mid[0]],other=stages[counter[0]]
 const inset=stages[mid[2]]||other
 const page=t<.24||t>.76?src:bridge
 const chapter=t<.30||t>.70?focus[1]:mid[1]
 const ending=t<.36||t>.64?focus[1]:counter[1]
 const pinned=sources.find(s=>m.layout==='site/'+s.site.id)
 const layout=pinned?stages[(catalog[identity(pinned)]?.[0]||homes[pinned.plan.flow])[0]]:null
 const manualArt=!!m.drawings||!!m.layers||m.medium==='Print'||m.medium==='Vector'
 const curve=peak*peak*(3-2*peak)
 const base=(key:'first'|'last'|'front'|'back')=>{
  const end=key==='front'||key==='back'
  const origin=(part:typeof a,keyframe:typeof src)=>{
   if(part.id)return keyframe[key]
   const [x,y,w,h]=end?part.plan.art:part.plan.title
   return box([x,key==='last'?y+h/2:y,w,end?h:h/2])
  }
  if(layout)return layout[key]
  // Move from a native spread through the authored duet to the opposite
  // spread. The incoming plate starts at its partner's resting place.
  const nativeFrame=origin(t<.5?a:b,src)
  const home=end&&!manualArt&&t<.5&&a.id?key==='front'?src.back:src.front:nativeFrame
  const partner=blendBox(inset[key],other[key],.22)
  const middle=blendBox(bridge[key],partner,end?key==='back'?.28:.12:.055)
  // Small shifts keep the turn alive without distorting the line of type.
  middle[0]+=(partner[0]-bridge[key][0])*.028
  middle[4]=end?middle[4]:bridge[key][4]
  // Keep each source's native proportions in the midpoint too.
  const likeness=end?(key==='front'?b:a):(key==='first'?a:b)
  const nativeArea=end?likeness.plan.art:likeness.plan.title
  const mass=.77+nativeArea[2]*.0027+nativeArea[3]*.0006
  const factor=end?mass:1+(mass-1)*.55
  middle[0]+=middle[2]*(1-factor)*.5
  middle[1]+=middle[3]*(1-factor)*.5
  middle[2]*=factor;middle[3]*=factor
  // Opposite reading order contributes a second focal point. Interpolate
  // the two titles independently, even for vertical and diagonal bindings.
  const blend=blendBox(home,middle,curve)
  if(end)blend[4]+=(t-.5)*curve*(key==='back'?-14:9)
  const spread=m.frame?0:(m.split??46)-46,margin=(m.space??5)-5
  if(!end){
   blend[0]+=margin*(.5-blend[0]/100)
   blend[2]=Math.max(10,blend[2]*(1+spread/85)-margin*.6)
  }else{
   blend[2]*=1-spread/83;blend[0]+=spread*.27
  }
  return blend
 }
 // A manual type placement constrains only the reading bands, retaining
 // the two drawings, their relative tilt and the rest of the pair.
 function place(key:'first'|'last'|'front'|'back'){
  const [x,y,w,h,roll]=base(key)
  if(!m.frame)return box([x,y,w,h,roll])
  const side=m.frame==='Left'||m.frame==='Right',text=key==='first'||key==='last'
  const section=side?100:94
  const label=(m.split??46)*section/100
  const start=m.frame==='Left'||m.frame==='Above'
  const length=text?label:section-label
  const offset=text===start?0:section-length
  if(text){
   const width=(side?length:100)-7
   const top=(side?17:offset+4)+(key==='last'?(side?34:length*.48):0)
   return box([side?offset+3.5:3.5,top,width,side?31:length*.43])
  }
  return side?box([offset+x*length/100,y,w*length/100,h,roll]):box([x,offset+3+y*length/100,w,h*length/100,roll])
 }
 const lead=place('first'),tail=place('last'),art=place('front'),echo=place('back')
 const span=active.reduce((n,s)=>n+s.share*s.plan.title[2],0)
 const paper=layout||page
 const height=+(mix(src.scale,bridge.scale,curve)*.82+7).toFixed(2)
 const primary=tracks[0]
 const titles=(catalog[primary.id]||[]).slice(1)
 const bits=title.trim().split(/\s+/)
 let cut=1
 for(let i=2;i<bits.length;i++)if(Math.abs(bits.slice(0,i).join(' ').length-title.length*.5)<Math.abs(bits.slice(0,cut).join(' ').length-title.length*.5))cut=i
 const words=[bits.slice(0,cut).join(' '),bits.slice(cut).join(' ')]
 if(!words[1]){
  if(Math.abs(lead[0]-tail[0])<12&&Math.abs(lead[4])<20)lead[3]+=tail[1]-lead[1]
  else if(Math.abs(lead[1]-tail[1])<6&&paper.field!=='plinth')lead[2]=tail[0]+tail[2]-lead[0]
 }
 const boxes=fitWords(lead,tail,height,scale,leading,!words[1])
 const motion=active.reduce((v,s)=>v+s.share*(['Interaction','Motion','Depth'].includes(s.t.role)?1:.3),0)
 const extra=ranked.slice(2).filter(s=>s.share>0)
 return {a:a.i,b:b.i,mid,counter,first,last,t,peak,words,boxes,art,echo,height,span,motion,
   field:paper.field,nav:!layout&&page===bridge?inset.nav:paper.nav,name:paper.name+(m.frame?' · type '+m.frame.toLowerCase():''),
   inset:!layout&&page===bridge?inset.name:paper.name,chapter,ending,extra:extra.map(s=>s.i),
   titles:titles.length?titles:['Introduction','Process','Collection','Details'],
   manualArt,
   body:m.gallery&&Object.hasOwn(sequences,m.gallery)?m.gallery:m.gallery==='List'?'a':m.gallery==='Offset'?'j':m.gallery==='Grid'?'b':chapter,
   mode:ending,active:active.map(s=>s.i)}
}

// Fit independently positioned words in physical page units. Rotation changes
// their projected bounds, so a horizontal width clamp alone is insufficient.
export function fitWords(a:Box,b:Box,height:number,scale:number,leading:number,single=false){
 const size=Math.max(.45,Math.min(1.55,scale/100))
 function bounds(r:Box){
  const [x,y,w,h,angle]=r,rad=angle*Math.PI/180
  const cos=Math.abs(Math.cos(rad)),sin=Math.abs(Math.sin(rad))
  let ww=w*size,hh=h*size*height/100
  const k=Math.min(1,95/(ww*cos+hh*sin),(height-4)/(hh*cos+ww*sin))
  ww*=k;hh*=k
  const rx=(ww*cos+hh*sin)/2,ry=(hh*cos+ww*sin)/2
  return {x:Math.min(98-rx,Math.max(rx+2,x+w/2)),y:Math.min(height-2-ry,Math.max(ry+2,(y+h/2)*height/100)),ww,hh,angle,rx,ry}
 }
 const p=bounds(a),q=bounds(b)
 if(!single){
  const dx=q.x-p.x,dy=q.y-p.y
  const ratio=Math.max(.7,Math.min(1.4,leading/93))
  if(Math.abs(dy)>(p.ry+q.ry)*.48){
   p.y-=dy*(ratio-1)*.5;q.y+=dy*(ratio-1)*.5
  }
  const fixY=()=>{
   const left=p.y<=q.y?p:q,right=p===left?q:p
   const fit=Math.min(1,(height-5)/(2*(p.ry+q.ry)))
   for(const el of [left,right]){el.ww*=fit;el.hh*=fit;el.ry*=fit}
   const gap=left.ry+right.ry+height*.009
   const mid=Math.max(left.ry+2+gap/2,Math.min(height-2-right.ry-gap/2,(left.y+right.y)*.5))
   left.y=mid-gap/2;right.y=mid+gap/2
  }
  if(Math.abs(dx)<p.rx+q.rx+1&&Math.abs(p.y-q.y)<p.ry+q.ry+.6){
   if(Math.abs(dx)/(p.rx+q.rx)>Math.abs(dy)/(p.ry+q.ry)){
    const left=dx>0?p:q,right=dx>0?q:p
    const fit=Math.min(1,47/(p.rx+q.rx))
    for(const el of [left,right]){el.ww*=fit;el.hh*=fit;el.rx*=fit}
    const gap=left.rx+right.rx+1.25
    const mid=Math.max(left.rx+2+gap/2,Math.min(98-right.rx-gap/2,(left.x+right.x)*.5))
    left.x=mid-gap/2;right.x=mid+gap/2
   }else fixY()
  }
 }
 const toBox=(r:typeof p):Box=>[r.x-r.ww/2,(Math.max(r.ry+1,Math.min(height-r.ry-1,r.y))-r.hh/2)*100/height,r.ww,r.hh*100/height,r.angle]
 return [toBox(p),toBox(q)]
}

// The exported brief must describe the drawings as well as their rectangles.
const studies=[
 'Create a line study using the proportions of the measured image area.',
 'Fan nineteen offset cards around a pivot, alternating flat and gradient faces.',
 'Step six folded sheets diagonally and turn the final loose page over.',
 'Stack chrome ellipses along a tilted spindle with a changing waist.',
 'Explode six stacked plates vertically and trace the top of each plate.',
 'Draw rolling contour lines below a moving sun and add fine stem marks.',
 'Twist nine nested frames around a shaded marble.',
 'Pin sixteen illustrated cards at irregular angles on a four-column board.',
 'Build a ruled index with six columns of ink blocks and eleven tracks.',
 'Cut the skyline into paper hills, a sun and a miniature skyline of windows.',
 'Layer transparent leaves around a branching white vein.',
 'Expose the seams and translucent faces of an isometric room.',
 'Repeat a two-letter monogram in close registration with diverging outlines.',
 'Lay a large italic ligature over pleated theatrical curtains.',
 'Cut a star from another star and rotate the resulting silhouette.',
 'Sweep 112 thin reflective plates around a tilted trefoil, sorting from back to front. Rotate the loop as the source gains weight.',
 'Reflect a folded plane on a rippled horizontal axis at half opacity.',
 'Draw a handheld console with a recessed screen, cross pad and circular keys.',
 'Cascade four desktop player windows around a bar graph.',
 'Align eight upright spines on a shelf with staggered heights and rotated labels.',
 'Arrange nine coloured swatches around an empty circular centre.',
 'Frame a large italic ampersand with registration points and guide lines.',
 'Build two streets of small isometric blocks on perspective grid lines.',
 'Place an oval lens over eight ridges receding into mist.',
 'Tilt an aluminium sampler with a central jog wheel, faders and a button strip.',
 'Nest twelve receding door frames above a triangular path.',
 'Cut a slanted set of seven parallel stripes across the page.',
 'Construct a thick tilted tape roll with an open centre and a loose end.',
 'Splay a row of seven illustrated prints along a shallow arc.',
 'Place a bright disc and vertical fluting inside an arched opening.',
 'Stack three cassettes with offset tape reels and angled labels.',
 'Scatter seventy-eight glinting beads on a spiral with widening radii.',
 'Overprint eight wavy bands with contrasting inks.',
 'Draw a facade in oblique projection, dividing its bays with narrow mullions.',
 'Surround a bold year with a rotating wreath of sixteen curved blades.',
 'Loop a continuous strand across itself in three parallel strokes.',
 'Interlace broad leaves with two fine crossing stems.',
 'Engrave a circular dial with radial ticks, two hands and a polished bezel.',
 'Place a blood-red sun behind rising vertical city silhouettes.',
 'Ring a cluster of spheres with fourteen concentric ripples.',
 'Fold four connected panels into a shallow accordion with opposing highlights.',
 'Put a fluctuating signal on a freestanding metallic monitor.',
 'Cut a profile from a translucent oval and sign it with a sweeping line.',
 'Angle a perforated filmstrip around a single glowing frame.',
 'Overprint five lip-shaped petals around a central opening.',
 'Slice the image into ten sloping bars with irregular cut edges.',
 'Interrupt four tall image strips with offset horizontal crops.',
 'Offset five tilted frames to reveal the successive edges of a screen.',
 'Fan six packaging labels around a common pin with a dark central diamond.'
]
export const describeStudy=(s:Source)=>studies[identity(s)]
export const behaviours:Record<string,string>={
 a:'Expand the miniature image in the selected row of a ruled list.',
 b:'Pair prints on facing pages. Open each in a larger reader.',
 c:'Frame the active piece between dark wings with a strip of scene selectors underneath.',
 d:'Alternate the tilt of loose prints and straighten each on hover. Open on selection.',
 e:'Alternate text and image down a series of horizontal entries. Open each as a plate.',
 f:'Expand one folded panel at a time, leaving the labels of its neighbours visible.',
 g:'Set a smaller preview beside the feature. Use it to advance through the series.',
 h:'Give each full-width chapter its own tint and expand the selected illustration.',
 i:'Lead each row with the year. Reveal the artwork for the selected date.',
 j:'Stagger portrait prints across two columns and open a reader on selection.',
 k:'Arrange upright book spines. Expand the selected spine into a cover.',
 l:'Place a playlist beside a square stage. Selecting a track changes the stage.',
 m:'Show the artwork of the open entry and a plus beside each closed entry.',
 n:'Use the title of each print as a full-width poster over pale artwork. Open on selection.',
 o:'Arrange four selectable titles around a circular stage. Move them below on narrow screens.',
 p:'Compare adjacent pieces in positive and negative. Advance the pair together.'
}
export const studioFirst=(ending:string)=>['j','e','b','o'].includes(ending)
