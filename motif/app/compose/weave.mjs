import {profiles,clamp,smooth,contrast,candidates,modes} from './engine.mjs'
import {scenes,experiment} from './lab.mjs'

// Native object, editorial axis (left/top/right), path cycles, phase offset,
// relief and profile exponent. Authored against each archive layout.
const sheets=[
 ['fold',1,3,2,12,50,.8],['print',0,1,2,9,52,1.2],['slices',1.92,2,3,39,96,.52],
 ['slices',.04,1,5,24,42,3],['wave',.93,2,1,42,25,1],['press',1.87,2,2,20,85,.6],
 ['print',.2,5,3,83,34,1.4],['grid',1,4,1,24,18,4],['press',.82,1,3,63,20,1],
 ['fold',0,3,4,80,23,.62],['grid',1,3,1,43,79,2],['receipt',.95,1,4,24,33,3],
 ['print',.25,2,1,0,14,.65],['grid',1.85,1,1,25,8,1],['orbit',.06,2,3,22,98,1],
 ['slices',1.75,1,2,33,94,.9],['dial',.15,1,1,25,56,2.6],['grid',1.8,2,2,44,67,3],
 ['shelf',1,6,1,3,18,2.9],['orbit',.8,3,3,26,71,1.45],['print',1.85,1,2,52,36,.6],
 ['dial',.05,3,2,74,84,1.8],['orbit',.24,1,2,2,93,.8],['wave',1.94,7,1,23,52,3],
 ['fold',1.77,2,3,18,47,1.2],['press',.73,1,1,7,64,.52],['dial',1.32,3,3,76,69,1],
 ['orbit',1.16,4,5,35,32,1.8],['press',.15,1,1,25,45,3.2],['shelf',1.9,3,1,53,63,2],
 ['slices',1.78,5,2,83,86,.91],['receipt',.08,1,4,28,20,3.7],['press',1.95,2,1,1,53,3],
 ['receipt',0,1,6,3,38,2],['wave',1,3,2,45,14,.66],['print',.65,4,3,61,37,1.2],
 ['dial',1.83,1,1,25,92,1],['press',0,1,5,16,68,2.3],['orbit',1.63,4,4,27,67,.82],
 ['fold',.27,3,2,0,85,2],['grid',.04,3,1,47,77,2.4],['print',.18,2,1,74,32,.65],
 ['slices',.9,2,2,6,84,3.3],['receipt',0,2,5,27,23,1.55],['fold',.12,1,3,53,82,.77],
 ['grid',1,2,2,32,14,4],['press',1.85,2,1,5,92,1.9],['shelf',.23,3,2,79,51,1.6]
]
const hash=s=>Array.from(s).reduce((v,c)=>(31*v+c.codePointAt(0))%65521,17)
export const materials=['Plates','Wire','Ribbon','Beads','Letters']
export const effects=['Twist','Ripple','Pleat','Spiral','Pinch','Scatter','Mirror','Steps','Bulge','Orbit']
export const defaultForm={seed:0,material:'Plates',path:[],target:[],wide:[],phone:[],flow:'',count:112,width:55,depth:54,rate:45,angle:0,axis:-1,scale:100,face:'',fx:[['Twist',42],['Ripple',16]],mode:'sculpt',scene:'terrain',shape:58,detail:52,selected:0}
export function validForm(v){
 if(!v||![...Object.keys(modes),...Object.keys(scenes),'sculpt','auto'].includes(v.mode)||!Object.hasOwn(scenes,v.scene)||!materials.includes(v.material)||typeof v.face!=='string'||v.face.length>40)return false
 for(const [k,min,max] of [['seed',0,99999],['count',12,220],['width',5,100],['depth',0,100],['rate',0,100],['angle',-180,180],['axis',-1,200],['scale',50,125],['shape',0,100],['detail',0,100],['selected',0,7]]){
  if(!Number.isInteger(v[k])||v[k]<min||v[k]>max)return false
 }
 if(!['','Shelf','Mosaic','Journal','Table','Reel','Feature'].includes(v.flow))return false
 if(![v.wide,v.phone].every(box=>Array.isArray(box)&&(!box.length||box.length===8&&box.every((x,i)=>Number.isFinite(x)&&x>=0&&x<=100&&(i%4<2||x>=5&&x+box[i-2]<=100.001)))))return false
 return [v.path,v.target].every(path=>Array.isArray(path)&&path.length<=160&&path.every(p=>Array.isArray(p)&&p.length===2&&p.every(x=>Number.isInteger(x)&&x>=0&&x<=1000)))&&Array.isArray(v.fx)&&v.fx.length<=12&&v.fx.every(k=>Array.isArray(k)&&k.length===2&&effects.includes(k[0])&&Number.isInteger(k[1])&&Math.abs(k[1])<=100)
}
const blend=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')
export function makeSource(site,plan,style){
 const key=hash(site.url),idx=/^r[1-9]\d*$/.test(site.id)&&!site.analysis?Number(site.id.slice(1)):0
 const [native,axis,u,v,phase,relief,power]=sheets[idx-1]||[
  ({Table:'receipt',Shelf:'shelf',Feature:'print',Journal:'fold',Reel:'orbit',Mosaic:'grid'})[plan.flow],
  plan.title[2]>68?1:plan.title[0]>45?2:0,plan.columns,plan.lines+1,key%100,style[7],.6+(key%31)/12]
 const pilot=profiles.find(s=>s.ref===idx)
 const colors=style[3].split('').map(i=>site.palette[+i])
 const paper=pilot&&site.palette.includes(pilot.paper)?pilot.paper:colors[0]
 const ink=[pilot?.ink,...colors].find(c=>site.palette.includes(c)&&contrast(c,paper)>=4.5)||(contrast('#ffffff',paper)>4.5?'#ffffff':'#000000')
 const pigment=pilot&&site.palette.includes(pilot.pigment)?pilot.pigment:colors[2]
 const traits=pilot?.traits||{
  step:plan.align==='Stagger'?1:plan.align==='Bookends'?.91:clamp(.06+plan.lines*.078+plan.title[0]/130),
  depth:relief/100, bind:plan.flow==='Shelf'?.94:plan.flow==='Journal'?.69:clamp(plan.columns*.07),
  pulse:style[7]/100,echo:plan.align==='Echo'?1:plan.flow==='Table'?.72:clamp((plan.lines+style[8])/16),
  grid:plan.flow==='Mosaic'?.9:plan.flow==='Table'?.74:clamp((plan.columns+plan.lines)/13)
 }
 return {site,key,plan,native,axis,u,v,phase,relief,power,traits,paper,ink,pigment,face:pilot?.face||plan.face}
}
export function resolve(sources,weights,form){
 const sum=weights.reduce((a,b)=>a+b,0)
 const shares=sources.map((s,i)=>sum?weights[i]/sum:1/sources.length)
 const order=shares.map((_,i)=>i).sort((a,b)=>shares[b]-shares[a])
 const lead=sources[order[0]],other=sources[order[1]]||lead
 const avg=fn=>sources.reduce((n,s,i)=>n+shares[i]*fn(s),0)
 const traits=Object.fromEntries(Object.keys(lead.traits).map(k=>[k,avg(s=>s.traits[k])]))
 const choices=candidates(sources[Math.min(order[0],order[1]??0)],sources[Math.max(order[0],order[1]??0)])
 const layers={}
 const solo=smooth((shares[order[0]]-.64)/.36)
 const push=(k,v)=>{if(v>0)layers[k]=(layers[k]||0)+v}
 if(form.mode==='auto'){push(lead.native,solo);push(choices[0].mode,1-solo)}
 else push(form.mode,1)
 const mode=Object.keys(layers).sort((a,b)=>layers[b]-layers[a])[0]
 const source=u=>{
  let end=0
  for(let i=0;i<sources.length;i++)if(u<(end+=shares[i]))return sources[i]
  return lead
 }
 function color(u,w=.04){
  let end=0
  for(let i=0;i<sources.length;i++){
   if(!shares[i])continue
   end+=shares[i]
   if(u<end-w*.5||end>.999999)return sources[i].pigment
   if(u<end+w*.5)return blend(sources[i].pigment,source(end+.0000001).pigment,smooth(.5+(u-end)/w))
  }
  return lead.pigment
 }
 // Press the papers against one another, keeping original contrasting ink on each.
 const a=sources[0],b=sources[1]||a,t=sources.length===2?shares[1]:0
 const reveal=sources.length===2?smooth((t-.37)/.49):0
 const stock=sources.length===2?(reveal>.5?b:a):lead
 const plan={form,a,b,t,lead,other,shares,sources,source,color,avg,stock,reveal,traits,mode,choices,layers,
  axis:form.axis>=0?form.axis/100:avg(s=>s.axis),face:form.face||lead.face,
  speed:form.rate/45*(.22+traits.depth*.55+traits.pulse*.55),audio:['dial','wave','vinyl'].includes(mode)}
 if(Object.hasOwn(scenes,mode)){
  const q=experiment(sources.length>2?{...plan,a:lead,b:other,t:1-shares[order[0]]}:plan,{...form,scene:mode})
  if(sources.length>2){q.reveal=0;q.stock=q.surfaces[0]}
  return {...q,speed:plan.speed}
 }
 return plan
}
export function geometry(p,narrow){
 if(narrow)return [6,12,88,18,2,31,96,54]
 const r=p.axis,top=1-Math.abs(r-1),right=r>1
 const step=p.avg(s=>s.plan.title[2]),height=p.avg(s=>s.plan.title[3])
 const wide=clamp(29+step*.145+p.traits.step*4,31,46)
 const up=p.avg(s=>s.plan.title[1]+.5*s.plan.title[3])
 const h=clamp(29+height*.35,32,50),y=clamp(up*.69+15-h/2,16,82-h)
 const side=[right?95-wide:5,y,wide,h,right?1:wide+5,12,94-wide,74]
 const banner=[6,12,88,21,3,33,94,54]
 // First lift the heading, then expand it across the masthead.
 return side.map((n,i)=>{const v=smooth(i<4&&i%2===0?(top-.52)/.48:i>=4&&i%2===0?(top-.48)/.52:top/.55);return n+(banner[i]-n)*v})
}

// Select a starting material from the subjects of a pair. It stays editable
// when weights change and is serialized like any hand-made drawing.
export function direction(a,b){
 const f=structuredClone(defaultForm)
 const rhythm=a.traits.pulse+b.traits.echo, depth=a.traits.depth+b.traits.depth
 const topics=[a.site.topic,b.site.topic]
 if(a.native==='print'&&b.native==='orbit')return f
 if(topics.includes('Typography')&&rhythm>.77){
  f.material='Letters';f.width=39;f.count=24;f.fx=[['Twist',12],['Orbit',28]]
 }else if(depth>1.31||a.native==='dial'){
  f.material='Beads';f.width=68;f.count=64;f.fx=[['Orbit',42],['Bulge',56],['Pleat',20]]
 }else if(a.traits.grid>.73||b.native==='wave'){
  f.material='Wire';f.count=124;f.width=81;f.fx=[['Twist',-26],['Spiral',30]]
 }else if(a.traits.bind+b.traits.bind>.95||topics.includes('Space')){
  f.material='Ribbon';f.width=76;f.count=206;f.fx=[['Spiral',16],['Twist',36]]
 }else{
  f.width=Math.round(42+20*depth);f.count=Math.round(60+rhythm*55)
  f.fx=[['Twist',Math.round(19+rhythm*20)],['Ripple',Math.round(18*depth)]]
 }
 return f
}
