import {direct,sequences,describeStudy,behaviours,studioFirst} from './direction'
import {validDrawing,sourceDrawings,type Drawing} from './curves'
import {score,compose,arrange,editorial,frames,type Frame} from './score'
import {sketch,validLayer,type Layer} from './recipe'
import {clamp,pigment} from './traits'
import type {Project,Site} from './model'

export const faces={
 Bodoni:{name:'Bodoni Moda',stack:'LabBodoni, sans-serif',weight:400,tracking:-.048,style:'normal'},
 Condensed:{name:'Barlow Condensed',stack:'LabCondensed, sans-serif',weight:400,tracking:-.048,style:'normal'},
 Bebas:{name:'Bebas Neue',stack:'LabBebas, sans-serif',weight:400,tracking:-.048,style:'normal'},
 Caveat:{name:'Caveat',stack:'LabCaveat, sans-serif',weight:400,tracking:-.048,style:'normal'},
 MonoDM:{name:'DM Mono',stack:'LabMonoDM, sans-serif',weight:400,tracking:-.048,style:'normal'},
 Space:{name:'Space Grotesk',stack:'LabSpace, sans-serif',weight:400,tracking:-.048,style:'normal'},
 Fraunces:{name:'Fraunces',stack:'LabFraunces, sans-serif',weight:400,tracking:-.048,style:'normal'},
 Eczar:{name:'Eczar',stack:'LabEczar, sans-serif',weight:400,tracking:-.048,style:'normal'},
 Jost:{name:'Jost',stack:'LabJost, sans-serif',weight:400,tracking:-.048,style:'normal'},
 Oswald:{name:'Oswald',stack:'LabOswald, sans-serif',weight:400,tracking:-.048,style:'normal'},

 Wide:{name:'Inter Tight Black',stack:'InterTight, Arial, sans-serif',weight:890,tracking:-.065,style:'normal'},
 Roman:{name:'Georgia',stack:'Georgia, serif',weight:400,tracking:-.065,style:'normal'},
 Hairline:{name:'DM Sans Light',stack:'DM, Arial, sans-serif',weight:230,tracking:-.08,style:'normal'},
 Script:{name:'Newsreader Bold Italic',stack:'News, Georgia, serif',weight:710,tracking:-.06,style:'italic'},
 Serif:{name:'Instrument Serif',stack:'Instrument, "Times New Roman", serif',weight:400,tracking:-.054,style:'normal'},
 Grotesk:{name:'Inter Tight',stack:'InterTight, Arial, sans-serif',weight:620,tracking:-.072,style:'normal'},
 Italic:{name:'Newsreader',stack:'News, Georgia, serif',weight:390,tracking:-.065,style:'italic'},
 Mono:{name:'Monospace',stack:'"Courier New", monospace',weight:500,tracking:-.085,style:'normal'},
 Sans:{name:'DM Sans',stack:'DM, Arial, sans-serif',weight:480,tracking:-.08,style:'normal'}
}
export const layouts=['Split','Poster','Stack','Jacket','Spread','Marquee'] as const
export const engines=['Filament','Terrain','Nebula','Chorus','Lattice','Torrent','Resonance','Orbitals'] as const
export const movements=['Float','Revolve','Breathe','Tumble','Pendulum','Static'] as const
export const overprints=['Clean','Echo','Slice','Mirror','Tunnel','Scatter','Chromatic','Strobe'] as const
export const bends=['Plain','Wave','Arc','Fan','Ripple','Steps','Twist','Bounce'] as const
export const artworks=['Ribbon','Bloom','Fusion','Sculpture','Collage','Shutters','Prism','Weave',...engines] as const
type Layout=typeof layouts[number]
type Face=keyof typeof faces
type Art=typeof artworks[number]
type Profile=[Layout,Face,Art,string,number,number,number,number,number,number]
// Composition, type, image treatment, paper/ink/accent indices in the saved
// palette, display scale, margin, corner radius, motion, folds, image study.
const profiles:Record<string,Profile>={
 r1:['Poster','Grotesk','Collage','012',112,4,10,92,4,1],
 r2:['Split','Serif','Shutters','012',116,5,0,24,3,1],
 r3:['Poster','Mono','Sculpture','021',86,4,3,77,6,0],
 r4:['Split','Sans','Sculpture','021',94,6,24,65,4,0],
 r5:['Poster','Italic','Shutters','102',97,7,0,38,2,0],
 r6:['Poster','Grotesk','Sculpture','210',110,4,22,86,4,0],
 r7:['Stack','Italic','Collage','012',92,6,4,55,5,2],
 r8:['Stack','Grotesk','Collage','012',114,3,0,22,3,0],
 r9:['Split','Serif','Shutters','120',92,7,1,26,2,1],
 r10:['Poster','Italic','Shutters','021',102,6,0,40,3,0],
 r11:['Split','Sans','Collage','210',98,5,21,80,5,0],
 r12:['Stack','Mono','Sculpture','012',116,3,0,61,6,0],
 r13:['Split','Serif','Shutters','102',113,6,0,21,2,0],
 r14:['Stack','Grotesk','Collage','120',104,4,0,25,3,1],
 r15:['Poster','Sans','Sculpture','210',96,4,10,94,4,1],
 r16:['Poster','Italic','Sculpture','210',103,5,18,65,3,1],
 r17:['Split','Grotesk','Collage','012',93,5,24,58,5,2],
 r18:['Stack','Mono','Collage','021',84,5,6,53,4,0],
 r19:['Stack','Serif','Collage','102',98,6,1,42,2,0],
 r20:['Poster','Grotesk','Sculpture','012',108,4,8,66,4,1],
 r21:['Split','Serif','Collage','021',97,5,28,79,3,0],
 r22:['Poster','Sans','Sculpture','210',84,4,30,96,6,0],
 r23:['Poster','Sans','Sculpture','021',96,7,12,70,3,1],
 r24:['Split','Mono','Shutters','102',82,4,4,39,3,0],
 r25:['Poster','Serif','Shutters','012',104,7,0,49,3,2],
 r26:['Stack','Grotesk','Collage','120',120,3,0,49,4,2],
 r27:['Poster','Grotesk','Sculpture','012',114,4,26,85,6,0],
 r28:['Stack','Sans','Collage','012',89,3,2,61,4,0],
 r29:['Split','Serif','Shutters','102',101,7,0,28,3,2],
 r30:['Stack','Mono','Collage','012',85,4,2,54,5,0],
 r31:['Poster','Italic','Shutters','012',99,5,5,76,4,0],
 r32:['Stack','Grotesk','Collage','021',106,4,12,67,6,2],
 r33:['Split','Sans','Shutters','012',89,7,0,22,2,1],
 r34:['Stack','Grotesk','Shutters','012',112,3,0,68,4,2],
 r35:['Stack','Sans','Sculpture','120',102,4,12,73,5,0],
 r36:['Poster','Serif','Collage','012',109,6,1,47,3,0],
 r37:['Split','Serif','Shutters','012',92,7,1,34,2,1],
 r38:['Poster','Grotesk','Shutters','021',107,4,2,68,3,0],
 r39:['Split','Sans','Sculpture','021',93,5,18,76,5,2],
 r40:['Stack','Grotesk','Sculpture','012',109,4,16,95,5,2],
 r41:['Stack','Mono','Collage','012',90,4,1,62,4,2],
 r42:['Stack','Serif','Collage','012',103,4,2,68,5,0],
 r43:['Poster','Grotesk','Shutters','012',112,4,0,82,4,0],
 r44:['Split','Grotesk','Shutters','210',116,4,0,73,3,1],
 r45:['Poster','Grotesk','Sculpture','012',111,3,4,75,5,1],
 r46:['Split','Sans','Shutters','012',89,8,0,19,2,1],
 r47:['Poster','Sans','Collage','012',94,6,9,72,3,1],
 r48:['Stack','Serif','Collage','012',101,5,3,53,4,2]
}
const fallback:Record<string,string>={Typography:'r13',Motion:'r15',Depth:'r23',Colour:'r17',Space:'r33',Interaction:'r28'}
export function profile(s:Site):Profile{
 if(s.analysis){
  const a=s.analysis
  return [a.title[2]>68?'Stack':a.align==='Centre'?'Poster':'Split',a.serif?'Serif':'Grotesk','Sculpture','012',Math.round(84+a.title[2]*.37),Math.max(2,Math.min(12,Math.round(a.title[0]))),a.flow==='Shelf'?12:0,a.energy,a.columns+2,0]
 }
 if(Object.hasOwn(profiles,s.id))return profiles[s.id]
 const data:Profile=[...profiles[fallback[s.topic]]]
 data[3]='012'
 return data
}
export const grounds=['Solid','Aurora','Linear','Halo','Sunset'] as const
export const screens=['Bayer','Halftone','Grain','Lines'] as const
export const treatments=['Duet','Solid','Outline','Caps'] as const
export const galleries=['Grid','Offset','List'] as const
export type MixOptions={
 layers?:Layer[],medium?:string,drawings?:Drawing[],frame?:Frame,split?:number,
 engineFX?:string,pattern?:string,effectMix?:number,frequency?:number,drift?:number,drive?:number,
 bend?:string,curve?:number,stretch?:number,slant?:number,outline?:number,

 ground?:string,screen?:string,treatment?:string,secondary?:string,alt?:string,gallery?:string,
 gradient?:number,angle?:number,dither?:number,dot?:number,warp?:number,photoMix?:number,zoom?:number,tilt?:number,weight?:number,tracking?:number,leading?:number,seed?:number,duo?:number,texture?:number,
 weights?:Record<string,number>,layout?:string,face?:string,art?:string,palette?:string,photo?:string,
 scale?:number,space?:number,radius?:number,motion?:number,folds?:number,
 bg?:string,ink?:string,accent?:string,brand?:string,title?:string,copy?:string,statement?:string
}
export const limits={effectMix:[0,100],frequency:[2,36],drift:[0,100],drive:[0,100],curve:[-100,100],stretch:[55,165],slant:[-36,36],outline:[0,65],scale:[45,165],space:[2,12],radius:[0,100],motion:[0,100],folds:[2,14],gradient:[0,100],angle:[0,360],dither:[0,100],dot:[1,16],warp:[0,100],photoMix:[0,100],zoom:[45,185],tilt:[-180,180],weight:[100,900],tracking:[-100,120],leading:[72,142],seed:[0,9999],duo:[0,100],texture:[0,100]} as const
export function validateMix(m:unknown){
 if(!m||typeof m!=='object'||Array.isArray(m))throw Error('Invalid design')
 for(const [key,v] of Object.entries(m)){
  if(v===undefined)continue
  if(key==='drawings'&&Array.isArray(v)&&v.length>0&&v.length<=8&&v.every(validDrawing))continue
  if(key==='frame'&&frames.includes(v as Frame))continue
  if(key==='split'&&Number.isInteger(v)&&v>=28&&v<=66)continue
  if(key==='layers'&&Array.isArray(v)&&v.length>=1&&v.length<=4&&v.every(validLayer))continue
  if(key==='medium'&&['Curves','Vector','Print','Source'].includes(v as string))continue
  if(key==='weights'&&v&&typeof v==='object'&&!Array.isArray(v)&&Object.values(v).every(x=>typeof x==='number'&&x>=0&&x<=100))continue
  if(Object.hasOwn(limits,key)){
   const [lo,hi]=limits[key as keyof typeof limits]
   if(Number.isInteger(v)&&v>=lo&&v<=hi)continue
  }
  if(typeof v==='string'){
   if(['bg','ink','accent','alt'].includes(key)&&/^#[\da-f]{6}$/i.test(v))continue
   if(['bend','engineFX','pattern','ground','screen','treatment','secondary','gallery','layout','face','art','palette','photo','brand','title','copy','statement'].includes(key)&&v.length<=500)continue
  }
  throw Error('Invalid design setting')
 }
}
const rgb=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
const linear=(x:number)=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4
const lum=(hex:string)=>{const [r,g,b]=rgb(hex).map(linear);return .2126*r+.7152*g+.0722*b}
export const contrast=(a:string,b:string)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05)
const readable=(bg:string)=>lum(bg)>.179?'#000000':'#ffffff'
function blend(colors:string[],weights:number[]){
 const channels=colors.map(rgb)
 return '#'+[0,1,2].map(i=>Math.round(255*channels.reduce((sum,c,j)=>sum+c[i]*weights[j],0)).toString(16).padStart(2,'0')).join('')
}
function ensure(bg:string,ink:string,min:number){
 if(contrast(bg,ink)>=min)return ink
 const target=readable(bg)
 for(let i=1;i<=20;i++){
  const next=blend([ink,target],[1-i/20,i/20])
  if(contrast(bg,next)>=min)return next
 }
 return target
}
function option<T extends readonly string[]>(items:T,value:string|undefined,fallback:T[number]):T[number]{
 return value&&items.includes(value)?value:fallback
}
function hash(name:string){
 let value=29
 for(const char of name)value=(value*31+char.charCodeAt(0))%10007
 return value/10007
}
// Set at display sizes. Spacing is in thousandths of an em.
export function typeSpacing(face:Face,weight:number){
 const spacing:Record<Face,number>={
  Bodoni:-37,Serif:-24,Italic:-34,Script:-29,Roman:-42,Fraunces:-39,Eczar:-26,
  Wide:-16,Grotesk:weight>680?-18:-29,Hairline:-55,Sans:-49,
  Space:-46,Jost:-34,Condensed:-14,Bebas:3,Oswald:-8,MonoDM:-59,Mono:-48,Caveat:0
 }
 return spacing[face]
}
export function companion(face:Face,other?:Face):Face{
 if(['Italic','Script','Caveat'].includes(face))return 'Serif'
 if(['Bodoni','Serif','Roman','Fraunces','Eczar'].includes(face))return 'Italic'
 if(['Condensed','Bebas','Oswald'].includes(face))return 'Wide'
 if(['MonoDM','Mono'].includes(face))return 'Sans'
 return other==='Serif'||other==='Bodoni'?other:'Italic'
}
export function mixDesign(p:Project,items:Site[]){
 const m=p.mix||{}
 const anyWeights=m.weights&&p.takes.some(t=>(m.weights?.[t.id]||0)>0)
 const sources=p.takes.map(t=>{
  const site=items.find(s=>s.id===t.id)!
  const profileData=profile(site)
  const weight=m.weights&&Object.hasOwn(m.weights,t.id)&&anyWeights?m.weights[t.id]:50
  const plan=score(site)
  return {site,t,plan,weight,profile:profileData,colors:(['r2','r12','r14','r27','r40'].includes(site.id)?'012':profileData[3]).split('').map(i=>site.palette[+i])}
 })
 if(!sources.length)throw Error('Choose a reference first')
 const total=sources.reduce((a,x)=>a+x.weight,0)
 const shares=sources.map(x=>total?x.weight/total:1/sources.length)
 const adaptive=!layouts.includes(m.layout as Layout)
 const dominant=Math.max(...shares)
 const solo=dominant>.9999
 const medium=m.medium==='Print'||m.medium==='Vector'||m.medium==='Curves'?m.medium:m.layers&&!m.medium?'Vector':sources.length===1?'Source':'Curves'
 const fused=adaptive&&(!solo||medium!=='Source')
 // Keep the two sources in their complementary roles near the midpoint.
 // Only discrete choices use these votes. All geometry and pigment mixing
 // use the exact slider shares, including inside the balance range.
 const balanced=fused&&shares.length===2&&dominant<=.55
 const votes=balanced?[.5,.5]:shares
 const composition=compose(sources,shares,m.layout,votes)
 const drawings=m.drawings||sourceDrawings(sources,shares,votes)
 const live=sources.filter((_,i)=>shares[i]>0)
 const rank=[...live].sort((a,b)=>b.weight-a.weight)
 const average=(index:4|5|6|7|8)=>Math.round(sources.reduce((sum,x,i)=>sum+shares[i]*x.profile[index],0))
 // A site's assigned role leads that aspect of the mix. Manual pins win.
 function lead(key:string|undefined,roles:string[],last=false){
  const pinned=sources.find(s=>'site/'+s.site.id===key)
  if(pinned)return pinned
  const score=(s:typeof sources[number])=>(balanced?1:s.weight)*(roles.includes(s.t.role)?1.6:1)
  return live.reduce((a,b)=>score(b)>score(a)||last&&score(b)===score(a)?b:a)
 }
 const typeLead=lead(m.face,['Typography']),layoutLead=lead(m.layout,['Space','Interaction','Layout','Navigation'])
 const artLead=lead(m.art,['Motion','Depth','Colour','Art direction'],true),photoLead=lead(m.photo,['Colour','Depth','Art direction'],true)
 const face=m.face&&Object.hasOwn(faces,m.face)?m.face as Face:typeLead.plan.face
 // Pair complementary structures when no single source dominates.
 const dual=sources.length>1&&Math.max(...shares)<.66
 const layoutPair=[layoutLead.profile[0],(live.filter(s=>s!==layoutLead).sort((a,b)=>b.weight-a.weight)[0]||layoutLead).profile[0]].sort().join('/')
 const combined:Record<string,Layout>={'Poster/Split':'Jacket','Poster/Stack':'Marquee','Split/Stack':'Spread'}
 const layout=layouts.includes(m.layout as Layout)?m.layout as Layout:dual&&!m.layout&&combined[layoutPair]&&layoutLead.t.role!=='Space'&&typeLead.t.role!=='Typography'?combined[layoutPair]:layoutLead.profile[0]
 const native=artLead.profile[2]
 const maps:Record<string,Art>={Motion:'Ribbon',Typography:'Fusion',Colour:'Bloom',Depth:'Sculpture',Interaction:'Collage',Space:'Shutters'}
 const roles=rank.map(x=>x.t.role)
 const synthesis:Record<string,Art>={
  'Colour/Depth':'Prism','Space/Typography':'Weave','Typography/Typography':'Chorus','Interaction/Typography':'Chorus',
  'Depth/Space':'Terrain','Motion/Space':'Filament','Depth/Motion':'Nebula','Colour/Interaction':'Orbitals',
  'Interaction/Space':'Lattice','Colour/Motion':'Torrent','Interaction/Motion':'Resonance'
 }
 const mixedArt=dual?synthesis[roles.slice(0,2).sort().join('/')]:undefined
 const art=artworks.includes(m.art as Art)?m.art as Art:m.art?.startsWith('site/')?native:mixedArt||maps[artLead.t.role]||native
 const palette=sources.find(s=>'site/'+s.site.id===m.palette)
 const colorWeights=sources.map(({colors,t,weight})=>{
  const ch=rgb(colors[2])
  return (total?weight:1)*(t.role==='Colour'?2:1)*(.78+Math.max(...ch)-Math.min(...ch))
 })
 // Align light and dark palettes before averaging. Otherwise equal shares
 // of a dark page and a light page turn both the paper and ink middle grey.
 const lightShare=shares.reduce((sum,v,i)=>sum+(lum(sources[i].colors[0])>lum(sources[i].colors[1])?v:0),0)
 const paperLead=balanced?live[0]:rank[0]
 const light=balanced||lightShare===.5?lum(paperLead.colors[0])>lum(paperLead.colors[1]):lightShare>.5
 const aligned=sources.map(({colors:[a,b]})=>(lum(a)>lum(b))===light?[a,b]:[b,a])
 const paperShares=shares.map((s,i)=>s*(1+.45*s))
 const paperSum=paperShares.reduce((a,b)=>a+b,0)
 const bg=m.bg||palette?.colors[0]||blend(aligned.map(c=>c[0]),paperShares.map(x=>x/paperSum))
 const rawInk=palette?.colors[1]||blend(aligned.map(c=>c[1]),shares)
 const ink=m.ink||ensure(bg,rawInk,7)
 const chroma=colorWeights.reduce((a,b)=>a+b,0)
 const tint=palette?.colors[2]||blend(sources.map(s=>s.colors[2]),colorWeights.map(v=>v/chroma))
 const accent=m.accent||ensure(bg,tint,fused?4:2.4)
 // Keep continuous traits independent of discrete layout and face choices.
 const signature=sources.reduce((v,x,i)=>v+hash(x.site.url)*shares[i],0)
 const balance=solo?.5:.5+Math.min(1,(1-dominant)*2)*(shares.reduce((v,x,i)=>v+x*i/(sources.length-1),0)-.5)
 const intensity=shares.reduce((v,x,i)=>v+x*sources[i].profile[7]/100,0)
 const scale=m.scale??Math.round(average(4)*(.86+.27*intensity)),space=m.space??average(5),radius=m.radius??average(6),motion=m.motion??average(7),folds=m.folds??average(8)
 const seed=m.seed??Math.floor(signature*9999)
 // A weight of zero mutes style, never the project copy.
 const writing=editorial(sources)
 const frame=fused?arrange(composition,space,m.frame,m.split):undefined
 if(fused)composition.section=writing.section
 const layers=medium==='Source'?sketch(sources,shares,seed):m.layers||sketch(sources,shares,seed)
 const phase=signature*7+balance*4+seed*.01
 const alternate=sources.filter(x=>x!==typeLead).sort((a,b)=>b.weight-a.weight)[0]||typeLead
 const secondary=m.secondary&&Object.hasOwn(faces,m.secondary)?m.secondary as Face:companion(face,alternate.plan.face)
 const treatment=option(treatments,m.treatment,'Solid')
 const flow=m.gallery||!adaptive?'Custom':composition.flow
 const gallery=option(galleries,m.gallery,flow==='Table'?'List':flow==='Journal'?'Offset':'Grid')
 const averageWeight=Math.round(sources.reduce((n,s,i)=>n+shares[i]*s.plan.weight,0))
 const requested=m.weight??(m.face?faces[face].weight:averageWeight)
 // The archive includes static cuts and variable faces. Never let the
 // browser invent bold strokes or switch static cuts halfway through a drag.
 const variable=['Sans','Hairline','Wide','Grotesk','Italic','Script'].includes(face)
 const availableBold=['Bodoni','Condensed','Caveat','Space','Fraunces','Eczar','Jost','Oswald'].includes(face)
 const cut=m.weight??(m.face?faces[face].weight:typeLead.plan.weight)
 const weight=variable?Math.min(['Italic','Script'].includes(face)?800:900,Math.max(['Italic','Script'].includes(face)?200:100,requested)):availableBold&&cut>=550?700:400
 const tracking=m.tracking??typeSpacing(face,weight)
 const leading=m.leading??Math.round(97-intensity*9)
 const font={...faces[face],weight,tracking:tracking/1000}
 const swatches=sources.map(x=>pigment(x.site).hex)
 // Keep a second actual pigment in play, especially when two opposite
 // colours would otherwise cancel into a grey average.
 const hueWeights=shares.map((v,i)=>v*(.85+rgb(swatches[i]).reduce((out,c,k)=>out+Math.abs(c-rgb(accent)[k]),0)*.46))
 const sum=hueWeights.reduce((a,b)=>a+b,0)
 const alt=m.alt||(palette?pigment(palette.site).hex:blend(swatches,hueWeights.map(v=>v/sum)))
 const ambience=composition.main.scene
 const atmosphere:typeof grounds[number]=['Metal','Orbit','Mirror','World','Beads','Aperture'].includes(ambience)?'Halo':
  ['Wash','Vista','Hills','Threshold','Room'].includes(ambience)?'Sunset':
  ['Film','Fan','Cards','Stack','Fold','Loop','Gallery'].includes(ambience)?'Aurora':'Solid'
 const ground=option(grounds,m.ground,fused?atmosphere:adaptive?'Solid':layoutLead.site.idea==='Calm'?'Halo':intensity>.72?'Sunset':'Aurora')
 const screen=option(screens,m.screen,artLead.site.topic==='Typography'?'Halftone':'Bayer')
 const gradient=m.gradient??(fused?Math.round(9+intensity*7):Math.round(20+intensity*44)),angle=m.angle??Math.round(55+balance*240)
 const dither=m.dither??Math.round(6+signature*13),dot=m.dot??3
 const warp=m.warp??(medium==='Curves'?50:Math.round(intensity*69+signature*20))
 const photoMix=m.photoMix??(['Fusion','Shutters','Collage','Weave','Prism'].includes(art)?90:Math.round(24+balance*33))
 const zoom=m.zoom??(fused?100:Math.round(86+balance*32)),tilt=m.tilt??(fused?0:Math.round((balance-.5)*105))
 const duo=m.duo??Math.round(intensity*28),texture=m.texture??8
 const ox=Math.round(50+47*Math.cos(angle*Math.PI/180)),oy=Math.round(50+47*Math.sin(angle*Math.PI/180))
 const wash=(col:string,amount:number)=>'color-mix(in srgb, '+col+' '+Math.round(gradient*amount)+'%, '+bg+')'
 const paint=ground==='Solid'?bg:ground==='Linear'?'linear-gradient('+angle+'deg,'+bg+' 10%,'+wash(alt,.82)+','+wash(accent,1)+')':
 ground==='Halo'?'radial-gradient(circle at '+Math.round(50+38*Math.cos(angle*Math.PI/180))+'% '+Math.round(50+38*Math.sin(angle*Math.PI/180))+'%,'+wash(alt,1)+','+wash(accent,.69)+' 22%,'+bg+' 68%)':
 ground==='Sunset'?'linear-gradient('+angle+'deg,'+wash(alt,.95)+' 0%,'+bg+' 39%,'+bg+' 56%,'+wash(accent,1)+' 90%,'+wash(alt,.9)+')':
 'radial-gradient(ellipse at '+ox+'% '+oy+'%,'+wash(accent,.86)+',transparent 58%),radial-gradient(ellipse at '+(100-ox)+'% '+(100-oy)+'%,'+wash(alt,.85)+',transparent 64%),linear-gradient('+angle+'deg,'+bg+' 23%,'+wash(alt,.35)+')'
 const division=frame?.share??Math.round(34+balance*24)
 const artRatio=+(1.08-balance*.2).toFixed(3)
 const cols=adaptive?composition.columns:Math.max(1,Math.round(3-balance*2))

 const originalTitle=composition.main.headline.replaceAll('|',' ')
 const isStudy=adaptive&&!m.title?.trim()&&solo&&medium==='Source'
 const title=m.title?.trim()||(isStudy?originalTitle:p.title.trim().slice(0,50)||writing.title)
 const brand=m.brand?.trim()||(isStudy?rank[0].site.name:p.title.trim().slice(0,30)||writing.brand)
 const copy=m.copy?.trim()||(isStudy?rank[0].site.why:writing.copy)
 const statement=m.statement?.trim()||(isStudy?rank[0].site.use:writing.statement)
 const size=+(scale*(['Split','Spread'].includes(layout)?.124:layout==='Marquee'?.183:layout==='Poster'?.151:.135)).toFixed(2)
 const duration=motion?Math.round(1100-motion*9):0
 const pattern=option(movements,m.pattern,medium==='Curves'?'Float':art==='Prism'||art==='Bloom'||art==='Filament'?'Revolve':'Float')
 const engineFX=option(overprints,m.engineFX,'Clean')
 const frequency=m.frequency??(folds*2+3),effectMix=m.effectMix??53,drive=m.drive??(medium==='Curves'?0:Math.round(25+signature*49)),drift=m.drift??48
 const bend=option(bends,m.bend,'Plain'),curve=m.curve??36,stretch=m.stretch??100,slant=m.slant??0,outline=m.outline??0
 const tokens={
  '--type-stretch':stretch/100,'--type-slant':slant+'deg','--type-outline':outline/1000+'em','--type-curve':curve/100,
  '--copies':frequency,'--scatter':drive/100,'--effect-mix':effectMix/100,'--drift':drift/100,
  '--hero-fill':paint,'--second-color':alt,'--line-height':leading/100,'--division':division+'%','--art-zoom':zoom/100,'--art-tilt':tilt+'deg',
  '--dither':dither/100,'--grain':texture/100,'--dot-size':dot+'px','--image-mix':photoMix/100,'--warp':warp/100,'--duotone':duo/100,'--grid-cols':cols,
  '--paper-color':bg,'--text-color':ink,'--accent-color':accent,'--on-accent':readable(accent),
  '--display-font':font.stack.replace(/Lab[a-zA-Z]+,/, '"'+font.name+'",').replace('InterTight','"Inter Tight"').replace('Instrument,','"Instrument Serif",').replace('News,','Newsreader,').replace('DM,','"DM Sans",'),
  '--motion-intensity':motion/100,'--fold-count':folds,'--art-period':(17-motion*.115).toFixed(3)+'s',
  '--display-stroke':'0em','--display-style':font.style,'--display-weight':font.weight,'--tracking':font.tracking+'em',
  '--display-size':size+'cqw','--gutter':space+'cqw','--radius':radius+'px','--duration':duration+'ms',
  '--ease-out':'cubic-bezier(.2,.75,.16,1)'
 }
 const direction=fused?direct(sources,shares,m,title,scale,leading):undefined
 if(direction)composition.signature=direction.name
 const aspect=!direction&&frame?.wide&&medium==='Curves'?(drawings[0].closed?1.36:2.25):1
 return {direction,drawings,fused,frame,aspect,flow,composition,adaptive,layers,medium,solo,isStudy,dominant,pattern,engineFX,frequency,drive,drift,effectMix,bend,curve,stretch,slant,outline,seed,phase,balance,alt,ground,screen,texture,gradient,angle,dither,dot,warp,photoMix,zoom,tilt,duo,treatment,secondary,gallery,weight,tracking,leading,division,cols,artRatio,sources,shares,layout,art,face,font,bg,ink,accent,scale,space,radius,motion,folds,brand,title,copy,statement,size,duration,tokens,photoLead,typeLead,layoutLead,artLead,palette,ratio:contrast(bg,ink)}
}
export type Design=ReturnType<typeof mixDesign>
export const layoutNotes={
 Jacket:'Run the artwork to the edge like a record sleeve. Place the heading at the lower left and the action along the baseline.',
 Spread:'Put the visual on the left and a narrow title column on the right, like facing pages.',
 Marquee:'Lead with an oversized full-width wordmark and frame the artwork with two smaller photographic studies.',
 Split:'Place the headline and introduction in the left half of the hero. Give the artwork the right half, with room to extend into the centre.',
 Poster:'Centre the headline across the hero with the artwork behind it. Fade the middle of the art for legibility. Centre the introduction and action below.',
 Stack:'Set the headline above a wide band of artwork. Align the introduction and primary action below the image on opposite edges.'
}
export const artNotes={
 Filament:'Twist overlapping loops through a torus. Vary the radii with a harmonic wave, alternating the two inks across depth.',
 Terrain:'Stack offset contour lines, raising crests with the seeded phase. Fade the slopes into the background.',
 Nebula:'Distribute particles along spiral arms. Use depth to scale each dot and the two pigments to model light.',
 Chorus:'Repeat the headline along an undulating bank of rows with varying offsets and alternating outlines.',
 Lattice:'Project a folded three-dimensional mesh. Draw the shared edges with a continuous gradient.',
 Torrent:'Trace a field of short curved streamlines, with direction driven by overlapping sine waves.',
 Resonance:'Overlap eccentric contour rings from two oscillating centres to produce interference.',
 Orbitals:'Arrange shaded spheres around a tilted orbital track. Vary size with depth and scatter.',
 Prism:'Arrange mirrored triangular segments around a centre. Refract the blended imagery through each pair and turn it slowly. Use twice the fold count plus six facets.',
 Weave:'Cut the blended image into a square weave. Alternate bands of the upright and mirrored image, with distortion setting the offset between threads.',
 Ribbon:'Sweep layered contours through a folded three-dimensional ribbon, weaving reference photography through the highlights.',
 Bloom:'Build a radial flower from translucent elliptical petals, cycling through the sources and two inks.',
 Fusion:'Blend the sources as a continuous picture with a feathered, undulating seam. Allocate horizontal area by source share.',
 Sculpture:'Draw a ridged, looping sculpture from successive elliptical sections. Modulate the curve with the fold count. Shade the ridges with the accent, deep shadows and pale specular highlights.',
 Collage:'Fan the reference imagery into a layered, staggered set of prints. Angle the outer prints away from the lead image. Use the fold count to set the spread.',
 Shutters:'Cut the blended image into vertical strips. Offset alternate strips vertically and use a slightly tighter crop on every second strip. Use twice the fold count plus one strips.'
}
const safe=(x:string)=>x.replace(/[<>]/g,c=>c==='<'?'&lt;':'&gt;').replace(/`/g,'\\`')
export function designMarkdown(p:Project,d:Design){
 const {layout,art,face,font,sources,shares,ratio,motion,composition:a}=d
 const shape=(r:number[])=>r.map(x=>+x.toFixed(2)+'%').join(' / ')
 const usesDrawing=d.medium==='Vector'||d.medium==='Source'&&(a.hybrid>.1||a.main.media===-1&&!['Mark','Menu','Echo','Console','Tape','Pinboard','Surround','Scatter','Cards','Books','Tapes','Windows','Index','Bands'].includes(a.scene))
 const r=d.direction
 const visual=r&&!r.manualArt?r.active.map(i=>sources[i].plan.signature).join(' + '):d.medium==='Curves'?d.drawings.filter(l=>!l.hidden).map(l=>l.style).join(' + ')||'No visible layers':d.medium==='Print'?art:d.medium==='Vector'?d.layers.map(l=>l.path+' '+l.mark).join(' + '):a.signature
 const location=(rect:number[])=>shape(rect.slice(0,4))+' at '+rect[4].toFixed(1)+'°'
 const responsive=r?[
  '## Source composition',
  r.name+(r.inset!==r.name?' combined with '+r.inset.toLowerCase():'')+'. Use '+r.nav+' navigation and a '+r.field+' background. Make the stage '+r.height+'% of its width. All boxes below use x, y, width and height relative to this stage, followed by clockwise rotation around the centre.',
  ...r.words.map((text,i)=>text&&'- Set “'+safe(text)+'” at '+location(r.boxes[i])+'. Keep both runs in one accessible heading.'),
  '- Keep the native glyph proportions and kerning. Fit the two runs together optically and align their baselines on a single line. Keep this composition mounted through 0% and 100%.',
  shares[r.a]>0&&'- Place the '+sources[r.a].plan.signature.toLowerCase()+' layer from '+safe(sources[r.a].site.name)+' at '+location(r.echo)+'. '+describeStudy(sources[r.a]),
  (r.manualArt||shares[r.b]>0)&&'- Place the '+(r.manualArt?visual:sources[r.b].plan.signature.toLowerCase())+' layer at '+location(r.art)+'. '+(r.manualArt?'Use the custom art recipe below.':describeStudy(sources[r.b])),
  ...r.extra.map(i=>'- Add a smaller study from '+safe(sources[i].site.name)+' along the lower edge. '+describeStudy(sources[i])),
  '- Use '+sequences[r.body]+' for '+safe(a.section)+'. '+behaviours[r.body]+' Link the opening to the work and studio. Make each item available by keyboard, with a return path to the same position.',
  '- Sequence the pieces as '+r.titles.map(safe).join(' / ')+'. Set the studio statement '+(studioFirst(r.ending)?'before':'after')+' this section. Follow it with the site name and return links.',
  '- Pair the artwork with the section titles in '+(r.t>.62?'reverse':'forward')+' order. On pointer movement shift the two illustrations in opposite directions. The rosette button cycles six variations. Honour reduced motion.',
  '- Keep the motion and progression distinct from the colour scheme. Source balance sets the placement of both word groups, both art layers, section spacing and the direction of the reading sequence.',
  '- On phones keep the stage direction, enlarge the type, stack multi-column sections, and keep all navigation within reach.'
 ].filter(Boolean).join('\n'):d.adaptive?[
  '## Source composition',
  'Desktop canvas ratio 100 to 64. Measurements use left, top, width and height as percentages of the opening section.',
  '- Headline '+shape(a.title)+' · '+a.align+' · '+a.lines+(a.lines===1?' line. ':' lines. ')+(d.isStudy&&a.main.origin==='Archive'?'Line breaks — '+safe(a.main.headline):'Balance the words across the available lines.'),
  '- Visual '+shape(a.art)+' · '+(d.fused?visual:a.scene)+' composition.',
  ...(d.frame?.wide&&d.medium==='Curves'?['- Set the vector in a wide horizontal field with '+d.aspect+'× horizontal spread. Keep it inside the illustration track.']:[]),
  '- Supporting copy '+shape(a.caption)+'. Move it below the opening section if the title overlaps.',
  '- Navigation '+a.nav+'. Follow with '+safe(a.section)+' in a '+d.flow+' sequence, '+d.cols+' columns where applicable.',
  '- On phones, expand the headline around its source anchor and reduce grids to one column. Keep type and artwork separate. Move the introduction below the art.'
 ].join('\n'):''
 const pin=(key:string|undefined,name:string)=>key?.startsWith('site/')&&sources.some(s=>'site/'+s.site.id===key)?'pinned to '+name:key&&!key.startsWith('site/')?'manual choice':'led by '+name
 return [
  '# '+safe(p.title.trim()||d.brand)+' — Design system',
  p.goal.trim()&&safe(p.goal.trim()),
  '## Direction',
  safe(d.brand)+' / '+safe(d.title)+'\n\n'+safe(d.copy),
  (d.adaptive?a.signature:layout)+' composition, '+font.name+' display type and '+visual+' artwork. '+(d.adaptive?'':layoutNotes[layout]),
  responsive,
  '## Reference mix',
  ...sources.map(({site,t,weight,profile,plan},i)=>shares[i]===0?'### '+(i+1)+'. '+safe(site.name)+' · 0% (muted)':[
   '### '+(i+1)+'. '+safe(site.name)+' · '+(shares[i]*100).toFixed(1)+'% (weight '+weight+')',
   '<'+site.url+'>',
   safe(t.role)+' / '+safe(site.method||site.idea)+(t.notes.trim()||site.use?' — '+safe(t.notes.trim()||site.use):''),
   'Source profile — '+plan.signature+' ('+plan.origin+'), '+faces[plan.face].name+', '+plan.nav+' header, '+plan.flow+' work, headline '+shape(plan.title)+', visual '+shape(plan.art)+' · '+site.palette.join(' / ')
  ].join('\n\n')),
  '## Composition and imagery',
  '- Layout — '+(d.adaptive?a.signature:layout)+', '+pin(p.mix?.layout,safe(d.layoutLead.site.name))+'\n- Type — '+face+', '+pin(p.mix?.face,safe(d.typeLead.site.name))+'\n- Artwork — '+visual+', '+pin(p.mix?.art,safe(d.artLead.site.name))+(d.medium==='Print'?'\n- Image direction — '+safe(d.photoLead.site.name):'')+'\n- Palette — '+(d.palette?safe(d.palette.site.name):'weighted mix with saturation emphasis on the accent'),
  'Studio statement — '+safe(d.statement),
  r&&d.medium==='Curves'?'Build original vector illustrations based on each source motif. Keep manually generated curves separate from the reference illustrations. Keep the words legible where they cross artwork.':d.medium==='Curves'?'Keep the graphic in its own region. Use original vector paths throughout the page, including the work series. Do not place site captures behind text.':
  (d.medium==='Print'?artNotes[art]:d.medium==='Source'?('Follow the '+a.scene+' composition. '+(a.main.media!==-1?'Place a licensed image on the photo track. ':'')+(usesDrawing?'Add the generated motif.':'Preserve the editorial arrangement.')):'Construct scalable paths and repeat a mark along each path. Render back to front by depth. Extend the same drawing into the work sequence by varying phase, twist and palette.')+' Fold count '+d.folds+'. '+'Use original or licensed imagery in the finished site. Reference images are for direction.',
  r&&!r.manualArt?'## Editable curve settings':'## Generator settings',
  r&&!r.manualArt?'Use the source illustrations for the main artwork. The curve recipe below is available for editing. '+(d.drive>0||d.engineFX!=='Clean'?'Overprint the curves at '+Math.round(r.peak*65)+'% opacity.':['echo','proof','island'].includes(r.field)?'Use a faint curve layer at '+Math.round(r.peak*8)+'% opacity.':'Leave the auxiliary curves hidden in this view.'):'',
  d.medium==='Curves'?'Build an SVG with viewBox="0 0 1000 1000". Interpolate the two splines a and b in each layer. Sample both by segment index at equal intervals with Catmull–Rom smoothing from 0 to 100%. Use count contour steps. Bias adjusts their spacing. Rotate each about (500, 500) by rotation + turn × step in degrees. Threads join corresponding points, Mesh draws both directions, Ribbons fill alternate strips and Dots use round dashed strokes. Line weight is stroke / 10. Offsets x and y are in units of 5. Spin is signed. Colours use the palette keys ink, accent, bg and alt or custom hex values.\n\n```json\n'+JSON.stringify(d.drawings)+'\n```':
  usesDrawing?'Editable vector layers in painting order. Use a centred 1000 × 1000 SVG viewBox. Offsets are percentages of the half-width, rotations are in degrees and speed controls signed spin.\n\n```json\n'+JSON.stringify(d.layers,null,2)+'\n```':'',
  d.medium==='Curves'?'Global warp '+d.warp+'% (50 is neutral), scatter '+d.drive+'%, frequency '+d.frequency+'. Overprint '+d.engineFX+' at '+d.effectMix+'%. Motion '+d.pattern+', travel '+d.drift+'%.':visual+' with '+d.frequency+' repeats, '+d.drive+'% scatter and a seed of '+d.seed+'. Apply '+d.engineFX+' at '+d.effectMix+'% before the print pass. Animate with '+d.pattern+' and '+d.drift+'% travel. Keep the text layer separate.',
  'Display lettering — '+d.bend+' at '+d.curve+'% curvature, '+d.stretch+'% horizontal scale, '+d.slant+'° skew and '+d.outline/1000+'em outline.'+(d.bend!=='Plain'?' Position each character along the path in reading order and preserve an accessible version of the text.':''),
  '## Surface and image recipe',
  d.medium==='Curves'?d.ground+' canvas at '+d.angle+'° with '+d.gradient+'% intensity. Second colour '+d.alt+'. Scale the artwork to '+d.zoom+'%, rotate '+d.tilt+'°. Use '+d.treatment+' text'+(d.treatment==='Duet'?' with '+faces[d.secondary].name+' on the final line.':'.'):
  '- Seed '+d.seed+' · phase '+d.phase.toFixed(4)+' · '+d.ground+' at '+d.angle+'° with '+d.gradient+'% intensity. Use '+d.alt+' as the second colour and --hero-fill for the CSS background.\n- Artwork scale '+d.zoom+'%, rotation '+d.tilt+'°, distortion '+d.warp+'%, image blend '+d.photoMix+'%, duotone '+d.duo+'%.\n- Apply '+d.screen+' at '+d.dither+'% with '+d.dot+'px cells, then '+d.texture+'% paper grain. Keep textures off text.\n- '+d.treatment+' heading. '+(d.treatment==='Duet'?'Set the last word in '+faces[d.secondary].name+' at '+faces[d.secondary].weight+' '+faces[d.secondary].style+'. ':'')+'Use a '+d.division+'% text column on divided layouts.\n- Check legibility against the lightest and darkest parts of the gradient before release.',
  '## Colour and type',
  'Canvas '+d.bg+', text '+d.ink+', accent '+d.accent+'. Reserve the accent for the artwork. Set the primary action in the text colour with a canvas-coloured label. Body contrast is '+ratio.toFixed(2)+':1. '+(ratio<4.5?'Adjust the text colour to at least 4.5:1 before shipping.':'Maintain at least 4.5:1 for body text.'),
  'Use '+font.name+' '+font.style+' '+font.weight+' for display at '+d.scale+'% scale, '+font.tracking+'em tracking and '+(d.leading/100)+' line height and 0.055em word spacing. Start at '+d.size+'% of the container width and scale down to fit the available line. Use DM Sans 500 at 14–18px for navigation and 14–26px for the introduction, with 1.4 line height.',
  '## Components and responsive layout',
  r?'Use the '+r.nav+' navigation layout. Place the introduction alongside the '+safe(a.section)+' link. Let the '+sequences[r.body]+' control the work section. Finish with a footer containing the brand, a back to top action and a link to the collection.':'- Use an inline-size container, a '+d.space+'% outer gutter and '+d.radius+'px corner radius for media and actions.\n- Header — '+(d.adaptive?a.nav:'wordmark left, links right')+'.\n- Use one H1 and link the navigation to the work and studio sections.\n- Work — '+d.gallery+' arrangement with numbered captions. '+(d.gallery==='Grid'?'Use '+d.cols+' columns.':'')+' Follow with a studio statement and a Back to top action.\n- At 560px and below, stack content in one column. Fit the heading to the width, allow wrapping and keep controls at least 44px tall.',
  '## Motion',
  motion&&d.pattern!=='Static'?'Motion intensity '+motion+'/100. Give the hero slow continuous movement and a small pointer response. Use '+d.duration+'ms for hover and reveal transitions with '+d.tokens['--ease-out']+'.':'Keep artwork and transitions static.',
  'Respect reduced motion by pausing artwork, removing pointer offsets and using instant scrolling. Pair hover with visible keyboard focus.',
  '## CSS tokens',
  '```css\n:root {\n'+Object.entries(d.tokens).map(([k,v])=>'  '+k+': '+v+';').join('\n')+'\n}\n```',
  p.requirements.trim()&&'## Project requirements\n\n'+safe(p.requirements.trim())
 ].filter(Boolean).join('\n\n')+'\n'
}
