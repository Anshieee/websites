import type {Site} from './model'
import frames from './frames.json'
import {profile} from './design'
import {score,type Rect} from './score'
import {lab,hsl,pigment,clamp} from './traits'

export const lenses=['Style','Colour','Type','Layout','Motion'] as const
export type Lens=typeof lenses[number]
export const views=['Focus','Map','Flow','Spectrum','Clusters','Trail'] as const
export type View=typeof views[number]
export const filters=[
 ['Tone','Light','Dark'],
 ['Saturation','Vivid','Muted'],
 ['Type','Serif','Sans','Mono'],
 ['Composition','Split','Poster','Stack'],
 ['Movement','Still','Gentle','Kinetic']
]
export function characteristics(s:Site){
 const p=profile(s)
 return [hsl(s.palette[+p[3][0]]).l>.52?'Light':'Dark',pigment(s).c>.48?'Vivid':'Muted',
  ['Serif','Italic'].includes(p[1])?'Serif':p[1]==='Mono'?'Mono':'Sans',
  p[0],p[7]<35?'Still':p[7]<65?'Gentle':'Kinetic']
}
export function traits(s:Site){
 const p=profile(s),a=score(s)
 const [tone,chroma,family,layout,motion]=characteristics(s)
 return {id:s.id,a,p,tone,chroma,family,layout,motion,swatches:s.palette.map(lab),swatch:pigment(s).hex}
}
type Traits=ReturnType<typeof traits>
function swatchDistance(l:number[],r:number[]){
 return Math.hypot(l[0]-r[0],l[1]-r[1],l[2]-r[2])
}
function paletteDistance(l:Traits,r:Traits){
 // Match paper, ink and accent even when the saved swatches are in a different order.
 const d=l.swatches.map(a=>r.swatches.map(b=>swatchDistance(a,b)))
 const total=Math.min(...[0,1,2].flatMap(i=>[1,2].map(j=>d[0][i]+d[1][(i+j)%3]+d[2][(i+2*j)%3])))
 return clamp(.55*total/1.35+.45*swatchDistance(lab(l.swatch),lab(r.swatch))/.58)
}
function box(a:Rect,b:Rect){
 return a.reduce((sum,v,i)=>sum+Math.abs(v-b[i]),0)/240
}
export function distances(a:Traits,b:Traits){
 const colour=paletteDistance(a,b)
 const type=+ (a.family!==b.family)*.46+Math.abs(a.a.weight-b.a.weight)/800*.23+Math.abs(a.p[4]-b.p[4])/40*.16+Math.abs(a.a.lines-b.a.lines)/3*.15
 const layout=+(a.layout!==b.layout)*.21+ +(a.a.align!==b.a.align)*.17+ +(a.a.flow!==b.a.flow)*.14+box(a.a.title,b.a.title)*.24+box(a.a.art,b.a.art)*.24
 const motion=Math.abs(a.p[7]-b.p[7])/100
 const style=colour*.21+type*.17+layout*.22+motion*.15+ +(a.p[2]!==b.p[2])*.13+ +(a.tone!==b.tone)*.12
 return {Style:style,Colour:colour,Type:type,Layout:layout,Motion:motion}
}
export function rankFrom(anchor:Site,sites:Site[],by:Lens){
 const from=traits(anchor)
 return sites.filter(s=>s.id!==anchor.id).map(s=>{
  const meta=traits(s),d=distances(from,meta)
  const shared=Number(s.topic===anchor.topic)+Number(s.idea===anchor.idea)
  const style=d.Style*.85+.075*(2-shared)
  return {s,meta,rank:by==='Style'?style:d[by]*.96+style*.04}
 }).sort((a,b)=>a.rank-b.rank||a.s.name.localeCompare(b.s.name))
}
export type Match=ReturnType<typeof rankFrom>[number]
// Keep the two ends disjoint, including filtered sets with only a few sites left.
export function groupsFor(ranking:Match[],page:number,count=4){
 const half=Math.ceil(ranking.length/2)
 const pages=Math.max(1,Math.ceil(half/count)),i=page%pages
 // Split both arcs evenly so refreshing never repeats a card before the cycle ends.
 const chunk=(list:Match[])=>list.slice(Math.ceil(i*list.length/pages),Math.ceil((i+1)*list.length/pages))
 return [chunk(ranking.slice(0,half)),chunk(ranking.slice(half).reverse())]
}
export function labels(s:Site,by:Lens){
 const a=traits(s)
 return {Style:s.method||s.topic,Colour:a.tone+' · '+a.chroma,Type:a.family+' · '+a.a.weight,Layout:a.layout+' · '+a.a.flow,Motion:a.motion+' · '+a.p[7]+'/100'}[by]
}
export function shareable(s?:Site){return !!s&&s.group!=='Added'&&/^r[0-9]+$/.test(s.id)}
export function pickItem<T extends string>(values:readonly T[],value:string|null,fallback:T):T{
 return values.find(k=>k.toLowerCase()===value?.toLowerCase())??fallback
}
export const hex=(v:string)=>/^#[\da-f]{6}$/i.test(v)?v:''

// Some archive records lead with a project photograph. The Atlas starts with
// the frame that best represents the recorded layout. Keep every original.
const illustrated:Record<string,string>={r2:'/covers/2.svg',r12:'/covers/12.svg'}
const preferDetail:Record<string,number>={r16:0,r30:0,r32:0,r35:0,r39:0,r44:1}
export function atlasFrames(s:Site){
 if(!shareable(s)||!s.cover.startsWith('/covers/'))return [s.cover]
 const extra=(frames as Record<string,string[]>)[s.id]||[]
 const study=illustrated[s.id]
 const original=study?study.replace('.svg','.jpg'):s.cover
 return [...new Set([study||extra[preferDetail[s.id]]||s.cover,s.cover,original,...extra])]
}
export function frameNumber(s:Site,entry:number){
 return Number.isInteger(entry)&&entry>=0&&entry<atlasFrames(s).length?entry:0
}
