// Read across a profile: title fragments, printed object, type, opening layout, signature ink.
// All references use the curated catalogue ID, never its position in a user's library.
export const profiles=[null,
 ['Moving','Type','fan','Tight',4,2],
 ['Golden','Hour','window','Instrument',0,1],
 ['Electric','Radio','record','LabBebas',1,2],
 ['Hidden','Layers','stack','Space',2,1],
 ['Quiet','Lines','fan','Corm',3,1],
 ['Liquid','Studies','loupe','Tight',5,0],
 ['Little','Stories','wall','Lora',6,2],
 ['Modular','Grid','tiles','LabCondensed',7,1],
 ['Alpine','Retreat','horizon','Instrument',8,2],
 ['Wild','Garden','iris','Corm',0,1],
 ['Private','Rooms','stack','Space',9,1],
 ['Stereo','Signal','strip','Tight',10,1],
 ['Printed','Matter','page','Instrument',4,2],
 ['Primary','Forms','tiles','Lora',11,0],
 ['Orbital','Physics','orbit','Tight',1,0],
 ['Soft','Light','mirror','Corm',5,1],
 ['Pocket','Arcade','console','Space',2,0],
 ['Pacific','Club','window','LabCondensed',3,0],
 ['Bound','Volumes','book','Instrument',8,2],
 ['Open','Circuit','wall','Tight',6,1],
 ['Paper','Animals','fan','Space',0,1],
 ['Neon','Drive','horizon','LabBebas',5,0],
 ['Polar','Station','orbit','Space',11,2],
 ['Analog','Instruments','console','Mono',1,2],
 ['Blue','Reflections','mirror','Instrument',3,1],
 ['Grand','Monument','page','LabCondensed',4,0],
 ['Sticky','Tape','record','LabBebas',7,2],
 ['Collected','Notes','fan','Tight',6,2],
 ['Inside','Casa','window','Lora',9,1],
 ['Magnetic','Archives','strip','Mono',2,2],
 ['Shifting','Faces','orbit','Space',5,2],
 ['Public','Works','wall','LabCondensed',1,1],
 ['Modern','Houses','tiles','Tight',8,2],
 ['Rhythmic','Years','record','LabBebas',0,2],
 ['Live','Wire','console','Space',4,0],
 ['Growing','Roots','iris','Instrument',6,2],
 ['Precise','Time','loupe','Lora',3,1],
 ['Distant','Worlds','horizon','LabBebas',10,1],
 ['Living','Systems','iris','Space',9,1],
 ['Folding','Slides','stack','Tight',2,2],
 ['Digital','Screens','console','Space',5,1],
 ['Handmade','Editions','book','LabCondensed',0,2],
 ['Midnight','Cinema','strip','Tight',8,2],
 ['Scarlet','Letters','page','Instrument',4,0],
 ['Solid','Shapes','stack','LabBebas',7,1],
 ['Still','Spaces','window','Tight',11,2],
 ['Floating','Stage','mirror','Tight',1,2],
 ['Roasted','Origins','book','Lora',9,2]
]
// Primary title, second reading, continuous object, six selectable specimens, score, action.
/** @type {Record<string,string[]>} */
export const pilots={
 '2-8':['Pleat','Pattern','zeitler-grids'],
 '12-15':['Speaker','Vinyl','formant'],
 '17-19':['Short stories','Flipbooks','press-play'],
 '8-15':['Fault Line','Wireframe','terrain','Afar|Etna|Hekla|Taal|Erebus|Vesuvius','76b390251','Drag to shift the terrain'],
 '8-17':['Block Party','Night Shift','maze','Courtyard|Canal|Spiral|Arcade|Tunnel|Rooftop','746a85102','Drag to move the token'],
 '8-19':['Paper City','Long Shelf','city','Market|Terminal|Quay|Museum|Library|Cinema','761035498','Drag to raise the skyline'],
 '8-12':['Dead Line','Overprint','flap','Rush|Break|Live|Hold|Final|Wrap','74291568a','Drag to set the counter'],
 '15-17':['Red Shift','Telemetry','tunnel','Launch|Orbit|Burn|Transit|Descent|Dock','1b6835902','Drag to steer'],
 '15-19':['Totality','Orrery','eclipse','Mercury|Venus|Earth|Mars|Jupiter|Saturn','15249b038','Drag to align the moons'],
 '2-15':['Silk Engine','The Loom','silk','Moiré|Organza|Satin|Chiffon|Velvet|Twill','03b825691','Drag to twist the threads'],
 '12-17':['Side A','Pressing','disc','Needle drop|Slow burn|Backbeat|Interlude|Afterglow|Reprise','a48630512','Drag to spin the record'],
 '2-17':['Summer Break','Contact Sheet','holiday','At the lake|Air mail|High season|Pink sky|Night swim|Departures','039148652','Drag to wind the film'],
 '12-19':['First Issue','Newsstand','press','Culture|Sound|Fashion|Art|Design|Books','a46721508','Drag to feed the press'],
 '2-19':['Hortus','Herbarium','flower','Dahlia|Aster|Cosmos|Marigold|Camellia|Zinnia','0316b5278','Drag to open the petals'],
 '2-12':['After Hours','Time Zones','clock','Tokyo|London|Paris|Delhi|New York|Sydney','03952618a','Drag to wind the hands']
}
/** @type {Record<string,[number,string,string]>} */
export const physical={
 '2-8':[2,'pleat','pattern'],'12-15':[15,'speaker','vinyl'],'17-19':[19,'stories','flip']
}
export const idsOf=s=>/^r\d+$/.test(s.id)&&profiles[+s.id.slice(1)]?+s.id.slice(1):0
export function pairKey(a,b){return [idsOf(a),idsOf(b)].sort((x,y)=>x-y).join('-')}
const profile=s=>profiles[idsOf(s)]||[s.name.split(' ')[0].slice(0,12),'Archive','page','Tight',4,0]
export function names(a,b){
 const p=pilots[pairKey(a,b)]
 if(p)return p.slice(0,2)
 if(a.id.localeCompare(b.id, 'en', {numeric:true})>0)[a,b]=[b,a]
 const l=profile(a),r=profile(b)
 return [l[0]+' '+r[1],r[0]+' '+l[1]]
}
const seedOf=str=>[...str].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261)
function sequence(key,l,r){
 // Each reading approaches the composition of the nearest reference from a different route.
 let n=seedOf(key),a=pilots[key]?.[4]
 function score(){
  const pool=Array.from({length:12},(_,i)=>i).filter(x=>x!==l[4]&&x!==r[4])
  const pick=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return pool.splice(n%pool.length,1)[0]}
  return [l[4],...Array.from({length:7},pick),r[4]].map(v=>v.toString(16)).join('')
 }
 return [a||score(),score()]
}
export function compile(a,b){
 const key=pairKey(a,b)
 return sequence(key.startsWith('0-')?a.id+'|'+b.id:key,profile(a),profile(b))
}
// Object and headline boxes in a 1200 × 630 master. Navigation and running heads live outside the boxes.
/** @type {Array<[string,number[],number[]]>} */
export const layouts=[
 ['Invitation',[464,54,724,516],[46,125,422,365]],
 ['Specimen',[20,56,708,505],[730,99,433,396]],
 ['Cabinet',[565,75,582,470],[58,65,480,467]],
 ['Frontispiece',[46,65,542,477],[628,125,518,334]],
 ['Masthead',[40,210,1120,346],[36,49,1128,154]],
 ['Margin',[325,64,842,494],[33,107,315,378]],
 ['Contact sheet',[64,70,1062,337],[51,404,1098,150]],
 ['Register',[488,49,692,519],[41,58,429,252]],
 ['Panorama',[8,196,1184,364],[40,47,1118,142]],
 ['Balance',[597,71,570,467],[48,168,533,304]],
 ['Broadside',[34,66,674,488],[724,212,434,315]],
 ['Plate',[28,88,595,432],[630,65,521,315]]
]
const light=hex=>{
 const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4)
 return .2126*r+.7152*g+.0722*b
}
export const contrast=(a,b)=>(Math.max(light(a),light(b))+.05)/(Math.min(light(a),light(b))+.05)
const colors=s=>s.palette.filter(c=>/^#[a-f0-9]{6}$/i.test(c)).concat(['#f7f4ea','#161616','#ef5629']).slice(0,3)
export function plan(a,b,at,alt,book){
 const reversed=a.id.localeCompare(b.id,'en',{numeric:true})>0
 if(reversed)[a,b]=[b,a]
 const key=pairKey(a,b), pilot=pilots[key], index=+alt
 const t=Math.max(1,Math.min(9,(reversed?100-at:at)/10)),u=t/10
 const A=profile(a),B=profile(b),seed=seedOf(a.id+'|'+b.id)
 const score=(book[key]||compile(a,b))[index],layout=parseInt(score[t-1],16)
 const primary=t===5?!!((seed+index)%2):t<5
 const near=primary?A:B,far=primary?B:A
 const base=colors(primary?a:b),guest=colors(primary?b:a)
 const paper=base[alt?(t===5?2:1):0]
 const ink=[...base,...guest].find(c=>contrast(c,paper)>=4.5)|| (light(paper)>.179?'#080808':'#ffffff')
 const accent=guest[far[5]]===paper?guest.find(c=>c!==paper)||ink:guest[far[5]]
 const face=(t===5?far:near)[3]
 const title=names(a,b)[index],obj=pilot?.[2]||((t===5||alt&&t>=3&&t<=7)?far:near)[2]
 const second=obj===near[2]?far[2]:near[2]
 const tall=[4,6,8].includes(layout), top=layout!==6
 const portrait=layout%3===0?[[10,62,370,346],[18,422,354,164]]:layout%3===1?[[8,220,374,363],[18,60,354,151]]:[[0,158,390,426],[16,55,358,93]]
 return {key,t,u,seed,score,layout,boxes:layouts[layout],portrait,face,ink,paper,accent,base,guest,primary,title,obj,second,alt,tall,top,action:pilot?.[5]||'Drag to explore',entries:pilot?.[3]?.split('|')||[a.method,a.idea,a.topic,b.method,b.idea,b.topic],a,b}
}
