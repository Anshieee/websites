import type {Analysis,Rect} from './score'
const clamp=(n:number,a=0,b=100)=>Math.min(b,Math.max(a,Math.round(n)))
type Tone=[number,number,number]
const hex=(rgb:Tone)=>'#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('')
const distance=(a:Tone,b:Tone)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
const light=([r,g,b]:Tone)=>r*.24+g*.66+b*.1
const contrast=(a:Tone,b:Tone)=>Math.abs(light(a)-light(b))
function region(x:number,y:number,w:number,h:number):Rect{
 const width=clamp(w,10),height=clamp(h,6)
 return [clamp(x,0,100-width),clamp(y,0,100-height),width,height]
}
// Sample only the opening viewport. Estimate the paper at its edges, then
// separate repeated edges on baselines from continuous, textured regions.
export function inspectPixels(data:Uint8ClampedArray,width:number,height:number){
 const pixels:Tone[]=[],bins=new Map<number,number[]>()
 for(let i=0;i<data.length;i+=4){
  const [r,g,b]=[data[i],data[i+1],data[i+2]]
  const x=i/4%width,y=i/4/width
  const key=(r>>5)*64+(g>>5)*8+(b>>5)
  const bin=bins.get(key)||[0,0,0,0,0]
  bin[0]+=r;bin[1]+=g;bin[2]+=b;bin[3]++
  bin[4]+=x<4||x>=width-4||y<4||y>=height-4?8:1
  bins.set(key,bin);pixels.push([r,g,b])
 }
 const colours=[...bins.values()].sort((a,b)=>b[4]-a[4]).map(bin=>bin.slice(0,3).map(v=>Math.round(v/bin[3])) as Tone)
 const paper=colours[0]
 const text=colours.slice(0,10).sort((a,b)=>contrast(paper,b)-contrast(paper,a)).find(c=>contrast(paper,c)>118)||(light(paper)>128?[15,15,18]:[253,251,240]) as Tone
 const accent=colours.find(c=>distance(c,paper)>92&&distance(c,text)>80&&Math.max(...c)-Math.min(...c)>50)||colours.find(c=>distance(c,paper)>66&&distance(c,text)>66)||text
 const rows=[],busy:number[]=[],activity:number[]=[],nav=[0,0,0]
 for(let y=0;y<height;y++){
  let edges=0,first=width,last=0,marks=0
  const points:number[]=[]
  for(let x=1;x<width;x++){
   const index=y*width+x,p=pixels[index],prev=pixels[index-1]
   const edge=contrast(prev,p)>48
   if(edge){
    points.push(x);edges++
    if(y<height*.12)nav[Math.floor(x/width*3)]++
   }
   if(contrast(p,paper)>64)marks++
   if(distance(p,paper)>48){
    const level=distance(p,prev)
    if(level<110&&distance(text,p)>48){
     busy.push(x);activity.push(y)
    }
   }
  }
  first=points[0]??width;last=points.at(-1)??0
  // Ignore straight image boundaries that continue through the text band.
  if(y>8&&y<height-9&&points.length>3){
   const glyphs=points.filter(x=>[-8,-4,4,8].some(d=>{
    const pos=(y+d)*width+x
    return contrast(pixels[pos],pixels[pos-1])<36
   }))
   if(glyphs.length>=3){first=glyphs[0];last=glyphs.at(-1)!}
  }
  const density=marks/width
  rows.push({first,last,edges,ink:edges>=4&&density<.84&&y>=height*.1&&y<height*.9})
 }
 const bands:{top:number,end:number,left:number,right:number,freq:number}[]=[]
 rows.forEach((row,y)=>{
  if(!row.ink)return
  const last=bands.at(-1)
  if(!last||y-last.end>2)bands.push({top:y,end:y,left:row.first,right:row.last,freq:row.edges})
  else{last.end=y;last.left=Math.min(row.first,last.left);last.right=Math.max(last.right,row.last);last.freq+=row.edges}
 })
 const weight=(b:typeof bands[number])=>Math.sqrt(b.right-b.left)*Math.min(22,b.end-b.top+1)*Math.min(1,b.freq/22)
 const best=bands.filter(b=>b.end-b.top<height*.55).sort((a,b)=>weight(b)-weight(a))[0]
 const primary=best?bands.filter(b=>weight(b)>.32*weight(best)&&b.top<best.end+height*.28&&b.end>best.top-height*.28).slice(0,4):[]
 const rect=primary.length?region(Math.min(...primary.map(b=>b.left))*100/width-2,primary[0].top*100/height-1,Math.max(28,(Math.max(...primary.map(b=>b.right))-Math.min(...primary.map(b=>b.left)))*100/width+5),Math.max(12,(primary.at(-1)!.end-primary[0].top+3)*100/height)):[7,23,70,32] as Rect
 const x=rect[0]+rect[2]/2
 busy.sort((a,b)=>a-b)
 const pct=(a:number[],f:number,dim:number)=>100*a[Math.floor((a.length-1)*f)]/dim
 const art=busy.length>width*height*.05?region(pct(busy,.02,width)-3,pct(activity,.02,height)-3,pct(busy,.98,width)-pct(busy,.02,width)+6,pct(activity,.98,height)-pct(activity,.02,height)+6):region(x<45?51:x>55?3:23,23,46,68)
 const stagger=primary.length>1&&Math.abs(primary[1].left-primary[0].left)>width*.18
 const rule=rows.slice(2,Math.floor(height*.17)).some(r=>r.first<width*.15&&r.last>width*.85&&r.edges<6)
 const fullness=busy.length/(width*height)
 const analysis:Analysis={via:'Screenshot',title:rect,art,caption:region(x<55?5:57,84,38,12),
  align:stagger?'Stagger':x<43?'Left':x>57?'Right':'Centre',nav:rule?'Rule':nav.reduce((s,n)=>s+n)<4?'Bare':nav[1]>10?'Centred':'Corners',
  columns:fullness>.32?3:2,flow:fullness>.52?'Feature':bands.length>6?'Table':fullness>.17?'Mosaic':'Journal',
  weight:clamp(310+Math.max(...rows.slice(10).map(r=>r.edges),0)*13,300,870),serif:false,energy:clamp(fullness*96+12),lines:Math.max(1,primary.length),headline:'',section:'Work'}
 return {analysis,palette:[paper,text,accent].map(hex)}
}

export type Signals={css:string,title:string,links:string[],media:number,rows:number,breaks:number,hasNav:boolean,video:boolean,mediaFirst:boolean}
export function inspectPage(raw:Signals){
 const css=raw.css.toLowerCase().replace(/\s+/g,' ')
 const rules=css.split('}').map(rule=>rule.split('{')).filter(pair=>pair.length===2)
 const style=(match:RegExp)=>rules.filter(([selector])=>match.test(selector)).map(([,values])=>values).join(';')
 const hero=style(/\b(h1|hero|intro|masthead|banner|heading|display)\b/),body=style(/\b(body|html|main|root)\b/)
 const nav=style(/nav|header|menu/)
 const font=hero+';'+body
 const width=Number(hero.match(/(?:^|;)\s*(?:max-)?width:\s*(\d{1,3})(?:vw|%)/)?.[1])||0
 const split=!!(width&&width<62)||/grid-template-columns:|row-reverse|display:\s*flex/.test(hero)&&raw.media>0
 const center=/text-align:\s*center|place-items:\s*center|justify-content:\s*center/.test(hero)
 const right=/text-align:\s*right|row-reverse/.test(hero)||!center&&split&&raw.mediaFirst
 const cols=Number(css.match(/grid-template-columns:\s*repeat\(\s*([1-6])\s*,/)?.[1])||clamp(Math.sqrt(raw.media),1,4)
 // Decorative split-text and marquee effects can repeat one heading
 // inside the same node. Compare complete phrases before shortening.
 let headline=raw.title.trim().replace(/\s+/g,' ')
 for(const count of [4,3,2]){
  const n=Math.floor(headline.length/count)
  const phrase=headline.slice(0,n).trim()
  if(phrase.length>=4&&[phrase.repeat(count),Array(count).fill(phrase).join(' ')].includes(headline))headline=phrase
 }
 headline=headline.slice(0,96)
 const lines=clamp(Math.max(raw.breaks+1,Math.ceil(headline.length/(split?13:22))),1,4)
 const large=/(?:font-size:\s*(?:[89]|1\d)vw|font-size:\s*\d{3}px|100[sd]?vh)/.test(hero)
 const w=clamp(width||(split?43:center?76:90),23,94),h=clamp(lines*(large?24:16),17,73)
 const top=/align-items:\s*(?:flex-)?end/.test(hero)?88-h:center||split?50-h/2:16
 const screen=raw.video||/background-image:|object-fit:\s*cover/.test(hero)
 const analysis:Analysis={via:'Page',title:region(center?50-w/2:right?95-w:5,top,w,h),
  art:split?region(right?3:51,14,46,80):screen?[0,0,100,100]:region(7,Math.min(72,top+h+5),86,Math.max(20,92-top-h)),
  caption:region(right&&!center?56:5,81,39,12),nav:!raw.hasNav?'Bare':/border-bottom/.test(nav)?'Rule':/bottom:\s*0/.test(nav)?'Dock':/justify-content:\s*center/.test(nav)?'Centred':/background/.test(nav)?'Strip':'Corners',
  flow:raw.video?'Reel':/carousel|scroll-snap/.test(css)?'Shelf':cols>=3?'Mosaic':raw.media<2?'Journal':raw.rows>=5?'Table':'Feature',columns:cols,lines,
  serif:/(?:^|[^-])\bserif\b|georgia|times new roman|garamond|bodoni/.test(font),
  weight:clamp(Number(font.match(/font-weight:\s*([1-9]\d\d)/)?.[1])||(/bold/.test(font)?700:460),100,900),
  energy:clamp((raw.video?46:12)+(css.match(/@keyframes|animation:|transition:/g)||[]).length*3),
  headline,section:raw.links.find(s=>/work|project|shop|portfolio|collection|archive|service/i.test(s)&&s.length<22)||'Work',
  align:center?'Centre':right?'Right':'Left'}
 const palette:string[]=[]
 for(const key of [/(?:^|;)\s*background(?:-color)?:\s*(#[a-f0-9]{3,6})\b/,/(?:^|;)\s*color:\s*(#[a-f0-9]{3,6})\b/,/--(?:accent|primary|brand)[^:;]{0,30}:\s*(#[a-f0-9]{3,6})\b/]){
  const v=(body+';'+hero).match(key)?.[1]||''
  palette.push(v.length===7?v:v.length===4?'#'+v.slice(1).split('').map(s=>s+s).join(''):'')
 }
 return {analysis,palette}
}
