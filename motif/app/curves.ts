import type {Site} from './model'
import type {score} from './score'
export type Point=[number,number]
export const styles=['Lines','Ribbons','Mesh','Dots','Threads'] as const
export const blends=['normal','multiply','screen','overlay','difference'] as const
export const curveBounds={count:[2,140],smooth:[0,100],rotation:[-180,180],turn:[-540,540],pitch:[1,16],wave:[-100,100],bias:[-90,90],radius:[5,190],stroke:[1,180],shift:[-100,100],x:[-90,90],y:[-90,90],opacity:[0,100],spin:[-100,100],seed:[1,9999]} as const
export type Drawing=Record<keyof typeof curveBounds,number>&{
 a:Point[],b:Point[],closed:boolean,hidden:boolean,style:typeof styles[number],blend:typeof blends[number],from:string,to:string
}
export function validDrawing(l:Drawing){
 return l&&[l.a,l.b].every(p=>Array.isArray(p)&&p.length>=2&&p.length<=48&&p.every(r=>Array.isArray(r)&&r.length===2&&r.every(n=>Number.isFinite(n)&&n>=0&&n<=1000)))&&
 [l.closed,l.hidden].every(b=>typeof b==='boolean')&&styles.includes(l.style)&&blends.includes(l.blend)&&
 [l.from,l.to].every(col=>typeof col==='string'&&/^(?:#[a-fA-F0-9]{6}|ink|accent|bg|alt)$/.test(col))&&
 (Object.keys(curveBounds) as (keyof typeof curveBounds)[]).every(k=>Number.isInteger(l[k])&&l[k]>=curveBounds[k][0]&&l[k]<=curveBounds[k][1])&&
 Object.keys(l).every(k=>Object.hasOwn(curveBounds,k)||['a','b','closed','hidden','style','blend','from','to'].includes(k))
}
const {sin,cos,PI,round}=Math,tau=PI*2
export const limit=(n:number,lo=0,hi=1000)=>Math.min(hi,Math.max(lo,round(n)))
export const point=(x:number,y:number):Point=>[limit(x),limit(y)]
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t
function ring(count:number,r:number,lobes=0,depth=0,offset=0,squeeze=1){
 return Array.from({length:count},(_,j)=>{
  const a=j*tau/count,radius=r*(1+cos(lobes*a+offset)*depth)
  return point(500+radius*cos(a),500+radius*sin(a)*squeeze)
 })
}
function strand(n:number,height:number,phase:number,cycles:number,depth:number){
 return Array.from({length:n},(_,j)=>{
  const t=j/(n-1),a=t*tau*cycles+phase
  return point(60+880*t,height+depth*(sin(a)+.4*sin(a*1.5+phase)))
 })
}
function build(p:Partial<Drawing>):Drawing{
 return {a:ring(16,96),b:ring(16,425),closed:true,hidden:false,count:65,smooth:91,style:'Lines',blend:'normal',from:'ink',to:'accent',turn:108,rotation:0,shift:0,pitch:4,wave:0,stroke:25,bias:0,radius:100,x:0,y:0,opacity:100,spin:0,seed:87,...p}
}
type Part={site:Site,plan:ReturnType<typeof score>,t:{role:string}}
// The outer silhouette comes from the art lead. Use the other sources for
// its inner contour, material, folding, colour and the rhythm of the strokes.
export function sourceDrawings(parts:Part[],shares:number[],votes=shares):Drawing[]{
 const feature=(fn:(p:Part)=>number)=>parts.reduce((v,p,i)=>v+fn(p)*shares[i],0)
 const influence=(...scenes:string[])=>feature(p=>Number(scenes.includes(p.plan.scene)))
 const facets=influence('Diamonds','Fold','Stack','Books','Slash','Index','Bands','Spine','Window','Crop')
 const horizon=influence('Hills','Vista','Threshold','Curtain','Cinema','World','Wash','Film','Room')
 const space=feature(p=>p.plan.art[2]/100),height=feature(p=>p.plan.title[3]/100)
 const motion=feature(p=>['Motion','Interaction','Depth'].includes(p.t.role)?1:.2)
 const signal=feature(p=>[...p.site.id].reduce((sum,c)=>(sum*31+c.charCodeAt(0))%991,17)/991)
 const seed=limit(signal*9999,1,9999),wave=round(4+14*horizon+motion*6)
 const pitch=limit(2+facets*5+motion+height*2,3,10)
 const stroke=limit(15+feature(p=>p.plan.weight)/85,14,42),count=limit(37+space*24+motion*14,26,90)
 const turn=round(31+motion*110+facets*145+horizon*29)
 // Give watches an engraved dial and independently editable minute track.
 if(influence('Dial')>.12){
  const k=pitch*2,n=Math.min(48,k*4)
  const a=ring(n,111,k,.12+facets*.26,signal*3,1-motion*.36)
  const b=ring(n,365,k,.055+facets*.19+motion*.065,signal*4,1-motion*.14)
  return [build({seed,a,b,turn,count,stroke:stroke+5,smooth:limit(99-48*facets),pitch,wave,bias:-16,spin:6}),
   build({a:ring(24,414),b:ring(24,444),turn:0,count:84,style:'Threads',stroke:32,seed,spin:-5})]
 }
 const active=parts.map((p,i)=>({...p,share:votes[i]})).filter(p=>p.share>0).sort((a,b)=>b.share-a.share)
 const lead=active.reduce((a,b)=>a.share>b.share?a:b)
 const second=active.find(x=>x!==lead)||lead
 const scene=lead.plan.scene,partner=second.plan
 const corners=limit(2+partner.columns+partner.title[2]/32,3,9)
 const phase=signal*tau,skew=round((height-.33)*60),sweep=round(38*motion-19)
 const shape=(n:number,fn:(t:number,a:number)=>[number,number],closed=true)=>
   Array.from({length:n},(_,i)=>{const t=i/(n-(closed?0:1));return point(...fn(t,t*tau))})
 const swoop=(fn:(x:number,a:number)=>number)=>shape(32,(x,a)=>[50+x*900,fn(x,a)],false)
 const polygon=(n:number,r:number,tilt:number,wide=1)=>shape(n,(_,a)=>[500+cos(a+tilt)*r*wide,500+sin(a+tilt)*r])
 const ellipse=(rx:number,ry:number,x=500,y=500)=>shape(32,(_,a)=>[x+cos(a)*rx,y+sin(a)*ry])
 const base={seed,pitch,stroke,count,turn,wave,rotation:skew,spin:0,smooth:limit(98-facets*40)}
 const draw=(p:Partial<Drawing>)=>build({...base,...p})
 // Allow space for parallax and drift. Measure the two master paths and
 // intermediate sections, including rotation. Store the fit in the editable
 // scale so switching to hand editing never changes the artwork.
 const one=(p:Partial<Drawing>)=>{
  const layer=draw(p)
  let extent=1
  const from=layer.a,to=layer.b
  for(let j=0;j<=48;j++){
   const u=j/48,a=sample(from,u,layer.closed,layer.smooth),b=sample(to,u,layer.closed,layer.smooth)
   for(let k=0;k<=8;k++){
    const t=k/8,rad=(layer.rotation+layer.turn*t)*PI/180
    const x=lerp(a[0],b[0],t)-500,y=lerp(a[1],b[1],t)-500
    const bound=layer.spin?Math.hypot(x,y):Math.max(Math.abs(cos(rad)*x-sin(rad)*y),Math.abs(sin(rad)*x+cos(rad)*y))
    extent=Math.max(extent,bound+Math.sin(t*PI)*Math.abs(layer.wave)*3.4)
   }
  }
  layer.radius=limit(43600/extent,62,116)
  return [layer]
 }
 const inner=ring(corners*3,142+height*81,corners,.04+facets*.32,phase,.48+motion*.44)
 const lineCount=limit(count*.68,23,60),depth=70+95*space
 switch(scene){
  case 'Diamonds':case 'Fold':case 'Stack':case 'Slash':case 'Window':case 'Frame':{
   const n=scene==='Diamonds'||scene==='Window'?4:scene==='Fold'?3:Math.min(8,corners+1)
   const slant=scene==='Window'?PI/4:0
   return one({style:scene==='Stack'?'Mesh':scene==='Frame'?'Threads':'Ribbons',
    a:polygon(n,85+height*135,slant,.74),b:polygon(n,scene==='Window'?521:445,slant),
    rotation:scene==='Slash'?28:skew,turn:round(turn*.72),smooth:scene==='Frame'?65:8,wave:round(wave*.33),bias:-29,count:lineCount,stroke:scene==='Frame'?62:33})
  }
  case 'Hills':case 'Vista':case 'Threshold':case 'World':case 'Wash':case 'Film':case 'Cinema':case 'Curtain':case 'Room':{
   const ridge=scene==='Hills'||scene==='Vista'||scene==='Wash',freq=.6+corners*.11
   const a=swoop((t,u)=>308+depth*(.83*sin(phase+u*freq)+.28*sin(u*3))+sweep*t)
   const b=swoop((t,u)=>693+depth*(.82*cos(u*(.86+motion*.64)-phase)+.34*sin(u*2.3)))
   return one({a,b,closed:false,style:ridge?'Lines':scene==='Threshold'?'Mesh':scene==='Film'?'Dots':scene==='Room'?'Threads':'Ribbons',
    stroke:scene==='Film'?65:scene==='Room'?57:scene==='Threshold'?38:32,turn:skew,rotation:sweep,wave:ridge?wave:round(wave*.64),bias:-20,smooth:scene==='Threshold'?0:96,count:ridge?count:lineCount})
  }
  case 'Books':case 'Tape':case 'Deck':case 'Index':case 'Bands':case 'Spine':case 'Crop':case 'Menu':{
   const vertical=scene==='Books'||scene==='Spine'||scene==='Index'
   const a=swoop((t,u)=>210+110*cos(u+phase))
   const b=swoop((t,u)=>770+122*sin((1+facets)*u))
   return one({closed:false,a,b,style:scene==='Deck'?'Mesh':scene==='Tape'?'Threads':'Ribbons',smooth:40,
    rotation:(vertical?90:0)+skew,turn:sweep,wave:scene==='Bands'?27:wave,bias:24,count:limit(12+space*18+motion*9,14,36),stroke:scene==='Tape'?74:42})
  }
  case 'Cards':{
   const a=polygon(4,285,PI/4,.36),b=polygon(4,570,PI/4,.79)
   return one({a,b,style:'Ribbons',count:limit(corners*3+5,15,32),turn:round(38+height*62),rotation:-31,stroke:31,smooth:27,wave:4,bias:24})
  }
  case 'Beads':case 'Scatter':case 'Loop':case 'Portrait':case 'Surround':case 'Pinboard':{
   const lobes=scene==='Loop'?2:Math.min(5,corners)
   const a=shape(44,(_,u)=>[500+346*sin(u),500+225*sin(lobes*u+phase)])
   const b=shape(44,(_,u)=>[500+408*cos(u+phase),500+359*sin(u)])
   return one({a,b,style:['Beads','Scatter','Pinboard'].includes(scene)?'Dots':'Lines',
    wave:round(wave*.6),turn:sweep,stroke:scene==='Loop'?36:51,count:scene==='Loop'?33:24,rotation:skew,bias:-28})
  }
  case 'Fan':case 'Tapes':case 'Screen':case 'Windows':case 'Poster':case 'Cut':{
   const a=shape(27,(t,u)=>[115+t*740,204+86*sin(u+phase)],false)
   const b=shape(27,(t,u)=>[60+t*880,733+95*cos(u+phase)],false)
   return one({a,b,closed:false,style:scene==='Poster'||scene==='Cut'?'Ribbons':scene==='Screen'?'Mesh':'Threads',
    stroke:scene==='Screen'?38:54,count:lineCount,turn:round(60+85*motion),rotation:round(-35-44*motion+skew),wave:8})
  }
  case 'Aperture':case 'Mark':case 'Letter':case 'Echo':case 'Gallery':case 'Console':{
   const n=scene==='Console'?4:scene==='Aperture'?corners+2:32
   const smooth=scene==='Console'?46:scene==='Aperture'?28:100
   const b=polygon(n,n===4?505:429,n===4?PI/4:0)
   const a=scene==='Echo'?inner:ellipse(130,123,500+116*cos(phase),500+116*sin(phase))
   return one({style:scene==='Letter'?'Threads':scene==='Gallery'?'Lines':'Ribbons',a,b,count:lineCount,
    rotation:0,smooth,stroke:scene==='Letter'?67:38,wave:scene==='Echo'?23:4,turn:round(turn*.47),bias:23,spin:4})
  }
  case 'Metal':case 'Mirror':case 'Orbit':
   return one({a:inner,b:ring(32,383,corners,.10+facets*.07,phase,.92),wave,turn,count,stroke:stroke+7,spin:10,bias:-25})
  default:
   return one({a:inner,b:ellipse(406,315),turn,count,stroke,rotation:skew,pitch,wave,seed,smooth:limit(86-facets*72),spin:7})
 }
}
export function randomDrawing():Drawing{
 const rand=(lo:number,hi:number)=>lo+Math.floor(Math.random()*(hi+1-lo))
 const pick=<T,>(options:readonly T[])=>options[rand(0,options.length-1)]
 const closed=Math.random()<.63,n=rand(3,9),seed=rand(1,9999)
 const a=closed?ring(n*3,rand(52,255),n,Math.random()*.46,rand(0,6),.24+Math.random()*.71):strand(15,rand(235,434),Math.random()*tau,.56+Math.random()*1.7,rand(68,185))
 const b=closed?ring(n*3,rand(298,418),rand(2,n),.08+Math.random()*.25,rand(0,6),.52+Math.random()*.54):strand(15,rand(546,740),Math.random()*tau,.5+Math.random()*1.25,rand(90,195))
 const style=pick(['Lines','Lines','Mesh','Dots','Ribbons','Threads'] as const)
 return build({a,b,closed,seed,style,from:pick(['ink','ink','alt','accent']),to:pick(['ink','accent']),pitch:rand(1,8),wave:rand(-26,26),
  spin:closed?rand(-26,26):0,count:style==='Ribbons'?rand(9,46):rand(33,96),smooth:rand(24,100),bias:rand(-57,57),
  turn:closed?rand(-252,276):rand(-66,72),rotation:closed?rand(-90,90):rand(-19,19),stroke:style==='Dots'?rand(34,75):rand(17,36),shift:closed?rand(-18,18):0})
}
export function mutate(l:Drawing,amount:number):Drawing{
 const vary=(key:keyof typeof curveBounds,spread:number)=>limit(l[key]+(2*Math.random()-1)*spread*amount/100,...curveBounds[key])
 return {...l,turn:vary('turn',173),pitch:vary('pitch',5),stroke:vary('stroke',16),count:vary('count',49),wave:vary('wave',41),bias:vary('bias',50),rotation:vary('rotation',51),smooth:vary('smooth',56),seed:vary('seed',4999)}
}
// Evaluate two splines independently. Each can have a different point count.
function sample(nodes:Point[],t:number,closed:boolean,smooth:number):Point{
 const n=nodes.length,f=(closed?t-Math.floor(t):Math.max(0,Math.min(1,t)))*(closed?n:n-1),i=Math.floor(f),s=f-i
 const at=(j:number)=>nodes[closed?(j+n)%n:Math.max(0,Math.min(n-1,j))]
 const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2)
 const dim=(k:number)=>lerp(lerp(b[k],c[k],s),b[k]+.5*s*((c[k]-a[k])+s*((2*a[k]-5*b[k]+4*c[k]-d[k])+s*(3*(b[k]-c[k])+d[k]-a[k]))),smooth/100)
 return [dim(0),dim(1)]
}
export const line=(points:Point[],closed:boolean)=>'M'+points.map(p=>round(p[0]*10)/10+','+round(p[1]*10)/10).join(' ')+(closed?'Z':'')
export const guide=(l:Drawing,s:'a'|'b')=>line(Array.from({length:161},(_,j)=>sample(l[s],j/160,l.closed,l.smooth)),l.closed)
export function pathsFor(l:Drawing,warp=50,scatter=0,frequency=12){
 const {style,closed,count:n}=l,columns=Math.max(66,Math.min(144,Math.max(l.a.length,l.b.length)*5))
 const profiles=Array.from({length:columns+(closed?0:1)},(_,i)=>{
  const s=i/columns
  return {a:sample(l.a,s,closed,l.smooth),b:sample(l.b,closed?s+l.shift/200:s,closed,l.smooth),s}
 })
 const rows:Point[][]=[]
 const phase=l.seed*.017,wind=(warp-50)*1.15,size=l.radius/100
 for(let i=0;i<n;i++){
  const t=i/(n-1),u=l.bias<0?Math.pow(t,1-l.bias/50):1-Math.pow(1-t,1+l.bias/50)
  const theta=(l.rotation+l.turn*u)*PI/180,c=cos(theta)*size,s=sin(theta)*size,bulge=sin(t*PI)
  const r:Point[]=[],dx=scatter*.45*sin(i*27.13+phase),dy=scatter*.45*cos(i*17.71+phase)
  for(const p of profiles){
   const w=bulge*l.wave*(sin(p.s*tau*l.pitch+phase+u*4)*1.7+.7*cos(p.s*tau*l.pitch-u*7))
   const x=lerp(p.a[0],p.b[0],u)-500+w+bulge*wind*sin(frequency*.18*p.s*tau+u*4)+(!closed?l.shift*3*(u-.5):0)
   const y=lerp(p.a[1],p.b[1],u)-500+w*cos(p.s*tau+phase)+bulge*wind*cos(p.s*tau+u*6)
   r.push([500+l.x*5+c*x-s*y+dx,500+l.y*5+s*x+c*y+dy])
  }
  rows.push(r)
 }
 const shapes:string[]=[]
 if(style!=='Threads')for(let i=0;i<n;i++){
  if(style==='Ribbons'){
   if(i%2===0&&rows[i+1])shapes.push(line(rows[i].concat([...rows[i+1]].reverse()),true))
  }else shapes.push(line(rows[i],closed))
 }
 if(style==='Mesh'||style==='Threads'){
  const runs=style==='Threads'?Math.max(12,n*2):Math.min(columns,n)
  for(let j=0;j<runs;j++){
   const pos=j*(closed?columns:columns-1)/(closed?runs:runs-1),k=Math.floor(pos),t=pos-k
   shapes.push(line(rows.map(r=>{
    const a=r[k],b=r[(k+1)%r.length]
    return [lerp(a[0],b[0],t),lerp(a[1],b[1],t)] as Point
   }),false))
  }
 }
 return shapes
}
