import {profiles,smooth,clamp} from '../engine.mjs'
import {catalog} from './library.mjs'
import {pilots} from './archive.mjs'
import {books} from '../vision/press/books.mjs'

// Profiles add structural decisions to the existing Motif catalogue.
// Width, relative scale, tracking, indent, tempo, index structure, motion.
const personality={
  2:[86,1.11,-.06,.18,.32,'list','drape'],
  15:[118,.81,-.043,0,1.02,'orbit','turn'],
  19:[88,.72,-.05,.04,.42,'shelf','lift'],
  17:[105,.86,-.052,.015,1.26,'keys','wind'],
  12:[108,1.04,-.075,0,.62,'receipt','feed'],
  8:[76,1.09,-.06,0,.78,'cells','step']
}
export const sources=Object.fromEntries(profiles.map(p=>{
 const id=p.ref
 const [width,size,tracking,indent,tempo,index,motion]=personality[id]
 return [id,{...p,...catalog.find(c=>c.id==='r'+id),id,width,size,tracking,indent,tempo,index,motion,
  thumb:'./ref/'+id+'.jpg',cover:'./vision/evidence/'+id+'.jpg'}]
}))
export const order=profiles.map(p=>p.ref)
export const keyOf=(a,b)=>[a,b].sort((a,b)=>a-b).join('-')
export const mix=(a,b,t)=>a+(b-a)*t
const path=(list,t)=>{
 const u=clamp(t)*(list.length-1),i=Math.min(list.length-2,Math.floor(u)),f=u-i
 return list[i].map((v,j)=>mix(v,list[i+1][j],f*f*(3-2*f)))
}
export function dye(a,b,t){
 return '#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),clamp(t))).toString(16).padStart(2,'0')).join('')
}
// Named composition anchors. Title x/y/w/h and artwork centre x/y/w/h in percent,
// then the relative indentation, arch of the baseline and alignment within the title box.
const anchors={
 step:[6,20,43,58,73,51,52,65,.17,0,0],
 jewel:[6,18,45,61,74,50,55,77,.17,0,0],
 drift:[6,23,40,52,72,50,61,97,.17,0,0],
 space:[4,25,34,47,66,49,69,98,.02,0,0],
 plate:[5,34,28,35,65,49,68,83,0,0,0],
 column:[5,18,31,46,68,52,56,72,0,0,0],
 block:[4,16,39,44,72,52,49,73,0,0,0],
 foot:[4,49,38,34,69,46,56,74,0,0,0],
 right:[58,24,37,54,29,50,55,72,.1,0,0],
 rightBig:[50,17,46,64,25,50,47,70,.12,0,0],
 rightTop:[60,15,36,40,31,50,55,73,0,0,0],
 rightLow:[61,43,34,37,31,49,59,74,0,0,0],
 rightMin:[69,31,28,36,34,50,66,78,0,0,0],
 banner:[5,15,90,23,50,60,89,48,0,1,.5],
 shelf:[5,14,90,18,50,58,92,50,0,1,0],
 headline:[4,14,92,26,50,62,90,46,0,1,0],
 float:[19,15,62,18,50,59,82,52,0,1,.5],
 base:[5,66,90,17,50,38,86,45,0,1,.5],
 bill:[5,64,90,18,50,37,86,44,0,1,0],
 skyline:[4,16,33,38,68,51,64,65,.03,0,0]
}
// The central composition, interaction and silhouette are authored per pair.
// Order is canonical. Swapping sources and complementing the value exactly retraces a path.
const treatments={
 '2-15':['Silk Engine','silk','Material Studies','Twist the fabric','step jewel drift space plate','Loom Weft','#271b1a #0b0c15 #091238','#fff4df','A stepped serif meets a volume of luminous threads. Pull the fabric to wind the weave around its central opening.'],
 '2-8':['Pleat','pleat','Bias Studio','Open the pleats','rightBig right rightLow rightTop rightMin','Weft Poster','#efdfcc #f4eee6 #f4f4f1','#251914','The folds of a couture skirt become columns of a typesetting grid. Pull to reveal the cut of each silhouette.','Plissé|Cocoon|Drift|Veil|Crush|Sweep'],
 '2-12':['After Hours','clock','World Time','Wind the clock','step drift column foot plate','Loom Grotesk','#302019 #1b1b19 #11121b','#fff3d9','The hands of a world clock carry a receipt of city times. Rotate the dial to compare the same moment in six cities.'],
 '2-17':['Summer Break','holiday','Holiday Club','Wind the film','rightBig right rightTop rightLow rightMin','Weft Poster','#fae8cc #ffbc8d #ffdb49','#381e1a','A pocket viewfinder winds through six seaside postcards. The crank moves the horizon and changes the light.'],
 '2-19':['Hortus','flower','Botanical Press','Unfold the petals','step jewel column skyline foot','Loom Weft','#f5e6d6 #f8efd7 #ecead5','#373d24','A botanical folio unfolds into a flower of printed pages. Pull the binding open to vary the blossom.'],
 '8-12':['Dead Line','flap','Wire Service','Roll the counter','headline banner shelf float banner','Poster Grotesk','#f2f2ee #dce2e7 #f0eee9','#171819','A split-flap bulletin breaks a typographic grid into a sequence of timed headlines. Scrub the line to set the print time.'],
 '8-15':['Fault Line','terrain','Seismic Atlas','Shift the terrain','block column skyline space plate','Poster Grotesk','#f4f5ef #dde8fb #aebdff','#10162d','A strict coordinate grid rises into a volcanic landscape. Drag across the contours to move the summit.'],
 '8-17':['Block Party','maze','Grid Games','Move the token','rightTop rightBig right rightLow rightMin','Poster Poster','#f0ede5 #ffda33 #ffb135','#171613','The modular index becomes a pocket maze. Drag to move the token along the route or press Play to follow it automatically.'],
 '8-19':['Paper City','city','City Editions','Raise the skyline','headline shelf banner float shelf','Poster Folio','#f4f4f1 #f0eada #e5dbc2','#213431','Printed volumes rise into a city. Drag past the spines to change the skyline of each neighbourhood.'],
 '12-15':['Formant','sound','Stereo Works','Tune the speaker','bill base bill base bill','Grotesk Poster','#ededf3 #d9e0fe #9dafff','#101327','A receipt of sounds is wound around a modular speaker. Drag to tune the moving cones or play the original Motif recordings.','Soft Signal|After Rain|Night Bus'],
 '12-17':['Side A','disc','Pocket Radio','Spin the record','plate space foot column block','Grotesk Poster','#f6f3ed #ffd4dd #ffcd44','#241421','A turntable with pocket controls unspools a record label into a printed track list. Scrub the grooves to move the needle.'],
 '12-19':['First Issue','press','The Newsstand','Feed the press','rightMin rightLow rightTop right rightBig','Grotesk Folio','#f4f4ef #fff6e7 #e8e4d4','#171916','A loose receipt slips between bound magazines. Pull a proof from the press and inspect the printed cover.'],
 '15-17':['Red Shift','tunnel','Orbit Arcade','Steer the capsule','space plate drift column block','Grotesk Poster','#0a1233 #1e1451 #571759','#fff0c8','A flight through an orbital arcade. Steer the tiny ship through a moving sequence of rings using the console controls.'],
 '15-19':['Totality','eclipse','Celestial Library','Align the moons','rightMin rightLow right rightTop rightBig','Grotesk Loom','#091331 #101923 #152d29','#fff3d9','An illustrated library of orbital systems. Slide the moons past their planet and watch its gilded cover take shape.'],
 '17-19':['Pocket Press','reader','Little Editions','Turn the page','rightMin right rightLow rightTop rightBig','Poster Folio','#ffce34 #f6e7c7 #e9e6dd','#29261b','A pocket reader bound like a book. Turn the crank to read the next page of each original short story.',books.map(b=>b.title).join('|')]
}
function read(key){
 const [title,art,brand,gesture,route,faces,bg,ink,info,items]=treatments[key]
 const [a,b]=key.split('-').map(Number)
 return {key,a,b,title,art,brand,gesture,route:route.split(' '),faces:faces.split(' '),bg:bg.split(' '),ink,info,entries:(items||pilots[key][3]).split('|')}
}
export const pairs=Object.fromEntries(Object.keys(treatments).map(k=>[k,read(k)]))
export const collection=order.flatMap((id,i)=>order.slice(i+1).map(j=>pairs[keyOf(id,j)]).filter(Boolean))
export function canonicalValue(pair,first,value){
 if(first!==pair.a&&first!==pair.b)throw new RangeError('Source does not belong to pair')
 return first===pair.a?value:100-value
}
export function resolve(pair,percent,portrait=false,settings={}){
 const a=sources[pair.a],b=sources[pair.b],t=clamp(percent/100),mid=4*t*(1-t)
 const get=k=>mix(a[k],b[k],t)
 const f=path(pair.route.map(k=>anchors[k]),t)
 const [x,y,w,h,cx,cy,aw,ah,indent,row,align]=f
 const paper=t<.5?dye(pair.bg[0],pair.bg[1],2*t):dye(pair.bg[1],pair.bg[2],2*t-1)
 const forces={drape:0,turn:0,lift:0,wind:0,feed:0,step:0}
 forces[a.motion]+=1-t
 forces[b.motion]+=t
 const {step:grid,wind:play,lift:press,feed:receipt,turn:space,drape:steps}=forces
 // As either source takes over, its functional index claims layout space.
 const strength=smooth((Math.max(t,1-t)-.5)/.32)
 const mode=(t<.5?a:b).index
 const axis=portrait?'bottom':({cells:'left',receipt:'right',shelf:'bottom',list:'right',keys:'bottom',orbit:'none'})[mode]
 const extent=({cells:21,receipt:17,shelf:22,list:19,keys:15,orbit:0})[mode]*strength
 const inset=portrait?extent*.58:extent
 const frame=[axis==='left'?inset:0,0,100-(['left','right'].includes(axis)?inset:0),100-(axis==='bottom'?inset:0)]
 const navigation={mode,axis,inset,strength}
 const title=portrait?[6,12+(1-get('size'))*6,88,row?14:24+2*steps]:[x,y,w,h]
 const art=portrait?[50,57+6*(1-row),90+space*12,43+5*row]:[cx,cy,aw,ah]
 if(!portrait){
  if(pair.art==='disc'||pair.art==='reader'||pair.art==='maze'||pair.art==='holiday')art[3]=Math.min(art[3],74)
  if(pair.art==='press')art[3]*=.88
  if(pair.art==='tunnel')art[3]*=.8
  if(pair.art==='terrain'){art[0]+=2;art[3]*=.83;art[2]*=.94}
  if(pair.art==='clock'){art[3]*=.91;art[2]*=.97}
  if(pair.art==='city'){art[1]+=2;art[3]*=.88}
  if(pair.art==='flap')art[1]-=1.8
  if(pair.art==='flower'){art[3]=Math.min(76,art[3]+4);title[2]+=3}
 }
 if(portrait&&pair.art==='tunnel')art[3]*=.83
 // Indentation and header density follow the active reading direction.
 const style={width:clamp(get('width')+(settings.width||0),70,124),size:get('size'),tracking:get('tracking'),indent:(indent*.89+get('indent')*.11)*(portrait?.68:1),row,align:portrait?.5:align}
 const pace=get('tempo')*(settings.speed??1)

 return {pair,frame,navigation,forces,t,mid,grid,press,space,receipt,play,steps,title,art,style,paper,ink:pair.ink,pace,portrait,
  endpoint:t===0?a:t===1?b:null,index:strength>.28?mode:'pair',intensity:settings.intensity??1}
}
// Inertial orbit, winding, typesetter detents and soft cloth all respond to
// the same pointer. Blend displacements and phase rather than changing clocks.
export function phase(p,turn,time){
 const {drape,turn:orbit,lift,wind,feed,step}=p.forces
 const k=turn*4.2
 const soft=k+.42*Math.sin(k)
 const ratchet=k-.055*Math.sin(16*k)
 const quantized=k-.122*Math.sin(k*8)
 const offset=soft*drape+orbit*k+lift*(k+.27*Math.sin(k*2))+wind*ratchet+feed*(k+.065*Math.sin(k*10))+step*quantized
 return offset+.21*orbit*Math.sin(time*1.4)+.06*wind*Math.sin(5*time)+.32*drape*Math.sin(time*.54)+.23*lift*Math.sin(.71*time)+time*.32+.34*orbit*Math.sin(time*.8)
}
export const pad=n=>String(n).padStart(2,'0')
export const mod=(n,d)=>(n%d+d)%d
export const pointOn=(degrees,r)=>[Math.cos(degrees*Math.PI/180)*r,Math.sin(degrees*Math.PI/180)*r]
