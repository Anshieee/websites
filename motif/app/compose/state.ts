import type {Site,Project} from '../model'
import {score} from '../score'
import {profile,faces} from '../design'
import {direction,makeSource,validForm,defaultForm,geometry} from './weave.mjs'
import {modes} from './engine.mjs'
import {scenes,frame} from './lab.mjs'
import {names} from './art.mjs'
import {essays} from './content'
export const catalogue:Record<string,any>={...modes,...scenes,sculpt:['Sculpt','Draw a path in the controls. Drag the sculpture to turn it or choose a piece to read.'],auto:['Follow sources','The dominant sources choose the way you navigate the collection.']}
export type Form=Omit<typeof defaultForm,'path'|'target'|'wide'|'phone'|'fx'>&{target:number[][],wide:number[],phone:number[],path:number[][],fx:[string,number][]}
export type Draft={form:Form,ids:string[],weights:number[],title:string,label:string,about:string,entries:{name:string,text:string}[]}
export type Props={project:Project,items:Site[],update:(p:Project)=>void,close:()=>void,brief:()=>void,notify:(s:string)=>void}
export const study=(s:Site)=>makeSource(s,score(s),profile(s))
export const typefaces:Record<string,{name:string,stack:string,weight:number,tracking:number,style:string}>={
 ...faces,
 'Cormorant Garamond':{name:'Cormorant Garamond',stack:'Corm',weight:400,tracking:-.067,style:'normal'},
 'DM Sans':faces.Sans,'DM Sans Light':faces.Hairline,'Inter Tight':faces.Wide,'Space Grotesk':{...faces.Space,weight:700},
 Lora:{name:'Lora',stack:'Lora',weight:400,tracking:-.058,style:'normal'}
}
export function start({project,items}:Props):Draft{
 const take=project.takes.map(t=>t.id)
 const ids=take.length?take:items.some(s=>s.id==='r2')&&items.some(s=>s.id==='r15')?['r2','r15']:items.slice(0,2).map(s=>s.id)
 const m=project.mix
 const draft:Draft={ids,weights:ids.map(id=>m?.weights?.[id]??50),form:structuredClone(defaultForm) as unknown as Form,
  title:m?.title||project.title.slice(0,45)||'Form Studies',label:m?.brand||'Independent editions',about:m?.statement||project.goal.slice(0,900)||'A journal of material experiments. Eight observations on the lives of objects, from translucent paper to the slow drift of a printing plate.',
  entries:names.map((name,i)=>({name,text:essays[i]}))}
 if(!draft.weights.some(Boolean))draft.weights.fill(50)
 if(ids.length===2){
  const [a,b]=ids.map(id=>study(items.find(s=>s.id===id)!))
  draft.form=direction(a,b) as unknown as Form
 }
 const stored=project.composition
 if(stored&&validForm(stored.form)){
  draft.form=stored.form;draft.title=stored.title;draft.label=stored.label;draft.about=stored.about;draft.entries=stored.entries
 }
 return draft
}
export function decode(raw:string,items:Site[],base:Draft,share=false):Draft{
 if(raw.length>100000)throw Error()
 const d=JSON.parse(raw)
 const str=(text:any,len:number)=>typeof text==='string'&&text.length<=len
 if(!validForm(d.form)||d.form.face&&!Object.hasOwn(typefaces,d.form.face)||!Array.isArray(d.ids)||!d.ids.length||new Set(d.ids).size!==d.ids.length||d.ids.some((id:string)=>!items.some(s=>s.id===id&&(!share||s.group!=='Added')))||!Array.isArray(d.weights)||d.weights.length!==d.ids.length||!d.weights.some(Boolean)||d.weights.some((n:number)=>!Number.isFinite(n)||n<0||n>100))throw Error()
 if(!share&&(!str(d.title,90)||!str(d.label,80)||!str(d.about,1200)||!Array.isArray(d.entries)||d.entries.length!==8||!d.entries.every((v:any)=>str(v.name,60)&&str(v.text,1600))))throw Error()
 const form=Object.fromEntries(Object.keys(defaultForm).map(k=>[k,d.form[k]])) as Form
 return {...(share?base:d),form,ids:d.ids,weights:d.weights}
}
export const pack=({ids,weights,form}:Draft)=>location.origin+'/?mix=compose#v1='+encodeURIComponent(JSON.stringify({ids,weights,form}))
export function box(p:any,phone:boolean){const custom=p.form[phone?'phone':'wide']
 return p.lab?frame(p,phone):custom.length?custom:geometry(p,phone)}
export function markdown(d:Draft,p:any){
 const f=d.form,face=Object.hasOwn(typefaces,p.face)?typefaces[p.face]:faces.Sans
 const bounds=(phone:boolean)=>box(p,phone).map((n:number)=>+n.toFixed(2)).join(', ')
 const sections=p.sources.flatMap((s:any,i:number)=>p.shares[i]?[[
  '### '+s.site.name+' · '+(100*p.shares[i]).toFixed(1)+'%',s.site.url,
  s.site.why,s.site.use,'Use '+s.plan.signature.toLowerCase()+' with '+s.plan.nav.toLowerCase()+' navigation and a '+s.plan.flow.toLowerCase()+' index. Source colours '+s.site.palette.join(', ')+'.'
 ].join('\n\n')]:[])
 const mode=p.mode
 return ['---','name: '+JSON.stringify(d.title),'colors:','  background: "'+p.stock.paper+'"','  foreground: "'+p.stock.ink+'"',...p.sources.flatMap((s:any,i:number)=>p.shares[i]?['  pigment-'+(i+1)+': "'+s.pigment+'"']:[]),'---','',
  '# '+d.title,d.label,d.about,'## Sources',...sections,'## Typography and layout',
  'Set display text in '+face.name+' at weight '+face.weight+' with '+face.tracking+'em tracking and '+f.scale+'% optical scale. Fit lines without stretching. Set controls in DM Sans.',
  'Use percentages for title and interactive art bounds, in the order x, y, width, height. Desktop '+bounds(false)+'. Narrow screens '+bounds(true)+'.',
  'Use the '+(f.flow||p.lead.plan.flow).toLowerCase()+' index. Make every entry accessible through the pager, keyboard and index. Respect reduced motion.',
  '## '+catalogue[mode][0],catalogue[mode][1],
  mode==='sculpt'?'Sweep '+f.count+' '+f.material.toLowerCase()+' over '+(f.path.length?'the supplied polyline':'a weighted path from the sources')+'. Width '+f.width+'%, depth '+f.depth+'%, rotation '+f.angle+'°. Apply in order '+(f.fx.map(([name,n])=>name+' '+n+'%').join(', ')||'without modifiers')+'.':p.lab?scenes[mode as keyof typeof scenes][3][0]+' '+f.shape+'%, '+scenes[mode as keyof typeof scenes][3][1]+' '+f.detail+'%.':'Arrange the collection as '+catalogue[mode][0].toLowerCase()+'.',
  ...(mode==='sculpt'&&f.target.length?['Resample both paths by point index and ease between them with a repeating cosine.']:[]),'Seed '+f.seed+'. Motion '+f.rate+'%. Selected item '+(f.selected+1)+'.',
  '## Composition data','```json',JSON.stringify({controls:f,sources:p.sources.map((s:any,i:number)=>({name:s.site.name,share:p.shares[i],cycles:[s.u,s.v],phase:s.phase,relief:s.relief,power:s.power,traits:s.traits})),layers:p.layers}),'```',
  '## Entries',...d.entries.flatMap(e=>['### '+e.name,e.text])
 ].join('\n')
}
