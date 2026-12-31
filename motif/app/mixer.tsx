"use client"
import React,{useEffect,useMemo,useRef,useState} from 'react'
import {Undo2,Redo2,Lock,LockOpen,ArrowLeft,ArrowRight,Blend,Check,ChevronDown,CodeXml,Copy,Download,Maximize2,Minimize2,Monitor,Pause,Play,Plus,RotateCcw,Search,Shuffle,Smartphone,X} from 'lucide-react'
import {Site,Project,blobOut} from './model'
import {Cover} from './art'
import {typeSpacing,companion,movements,overprints,bends,engines,MixOptions,limits,faces,grounds,screens,treatments,galleries,layouts,artworks,mixDesign,designMarkdown} from './design'
import {Specimen} from './specimen'
import {Builder,Vector,svgExport} from './vectors'
import {randomStack} from './recipe'
import {randomDrawing,mutate} from './curves'
import {frames} from './score'
import {sequences} from './direction'
import {Board,CurveTools} from './curve-editor'

type Props={compose?:()=>void,project:Project,items:Site[],update:(p:Project)=>void,close:()=>void,brief:()=>void,notify:(s:string)=>void}
const take=(s:Site)=>({id:s.id,role:s.topic,notes:s.use})
const tabs=['Desktop','Mobile','design.md']
const labels={frequency:'Repeats',drive:'Scatter',effectMix:'Amount',drift:'Travel',curve:'Bend',stretch:'Width',slant:'Slant',outline:'Stroke',scale:'Type size',space:'Margins',radius:'Corners',motion:'Motion',folds:'Folds',gradient:'Strength',angle:'Angle',dither:'Dither',dot:'Cell size',warp:'Warp',photoMix:'Image mix',zoom:'Art size',tilt:'Rotation',weight:'Weight',tracking:'Tracking',leading:'Line height',seed:'Seed',duo:'Duotone',texture:'Grain'}
const units:Partial<Record<keyof typeof limits,string>>={frequency:'',slant:'°',outline:'‰',radius:'px',dot:'px',folds:'',weight:'',tracking:'‰',angle:'°',tilt:'°',seed:''}
const channels={bg:'Canvas',ink:'Text',accent:'Accent',alt:'Second'}
const tools=['Blend','Art','FX','Colour','Type','Copy']
const samples=[
 {brand:'Fieldwork',title:'After Rain',copy:'A landscape studio growing gardens in courtyards, on roofs and between buildings.',statement:'We study how water moves across a site before we plant a thing. The gardens change with each season.'},
 {brand:'Side B',title:'Night Shift',copy:'Live sessions, small editions and records made after hours.',statement:'We record local musicians in the rooms they know best. Every release pairs a live take with an artist print.'},
 {brand:'Room 02',title:'Soft Light',copy:'A collection of paper lamps shaped by hand in a small workshop.',statement:'Each shade starts as a flat sheet. We score it, fold it and hold it to the light before fitting the frame.'},
 {brand:'Archivio',title:'In Motion',copy:'Posters and title sequences from the first decade of independent cinema.',statement:'Our studio restores prints, records oral histories and hosts screenings with the people behind the films.'},
 {brand:'Forma',title:'Form & Flux',copy:'An independent design practice working across identity, objects and moving image.',statement:'We work with artists, architects and cultural institutions, from the first sketch to the opening night.'}
]
const lockedKeys:Record<string,(keyof MixOptions)[]>={
 Blend:['frame','split','layout','space','radius','gallery','motion'],
 Art:['drawings','layers','medium','art','photo','photoMix','zoom','tilt','folds','warp','seed','duo','screen','dot','dither','texture'],
 Colour:['palette','ink','bg','accent','alt','ground','gradient','angle'],
 FX:['pattern','engineFX','frequency','effectMix','drive','drift'],
 Type:['bend','curve','outline','stretch','slant','face','secondary','weight','tracking','leading','scale','treatment']
}
const choices={layout:layouts,face:Object.keys(faces),art:artworks,palette:[],photo:[]}
const keys=Object.keys as <T extends object>(x:T)=>Array<keyof T>

function Range({label,value,min,max,end,set}:{label:string,value:number,min:number,max:number,end:string,set:(v:number)=>void}){
 return <label className="mxRange"><span>{label}</span><input type="range" aria-label={label} min={min} max={max} value={value} onChange={e=>set(e.target.valueAsNumber)} style={{'--progress':100*(value-min)/(max-min)+'%'} as React.CSSProperties}/><output>{value}{end}</output></label>
}
type Cut=keyof typeof faces
const pairings:[Cut,Cut][]=[['Bodoni','Italic'],['Grotesk','Serif'],['Sans','Italic'],['Wide','Wide'],['Serif','Serif'],['Space','Space']]
function TypePairs({d,set}:{d:ReturnType<typeof mixDesign>,set:(o:MixOptions)=>void}){
 const words=d.direction?.words||[d.title.split(' ')[0],d.title.split(' ').slice(1).join(' ')]
 const single=!words[1]
 return <div className="mxDuets">{pairings.map(([a,b])=>{
  const duo=!single&&a!==b
  const label=faces[a].name+(duo?' + '+faces[b].name:'')
  const selected=d.face===a&&(duo?d.treatment==='Duet'&&d.secondary===b:d.treatment==='Solid')
  return <button key={a} title={label} aria-label={label} aria-pressed={selected}
    onClick={()=>set({face:a,secondary:duo?b:undefined,treatment:duo?'Duet':'Solid',weight:undefined,tracking:undefined,stretch:100,slant:0,bend:'Plain',outline:0})}>
     {words.map((w,i)=>{
      const k=i?b:a,f=faces[k]
      return w&&<span key={i} style={{fontFamily:f.stack,fontWeight:f.weight,fontStyle:f.style,letterSpacing:typeSpacing(k,f.weight)/1000+'em',fontSize:'clamp(15px,'+Math.min(24,131/Math.max(...words.map(x=>x.length)))+'cqw,36px)'}}>{w}</span>
     })}
    </button>
 })}</div>
}
export function Mixer({compose,project,items,update,close,brief,notify}:Props){
 const el=useRef<HTMLDivElement>(null),output=useRef<HTMLTextAreaElement>(null)
 const [view,screen]=useState(0),[picker,pick]=useState(false),[query,search]=useState(''),[paused,pause]=useState(false)
 const [wild,randomness]=useState(71),[ideas,offer]=useState<MixOptions[]>([])
 const [tool,edit]=useState('Blend'),[locks,lock]=useState<string[]>([])
 const [past,remember]=useState<MixOptions[]>([]),[future,ahead]=useState<MixOptions[]>([])
 const group=useRef({key:'',time:0})
 const [full,expand]=useState(false)
 const [board,enlarge]=useState(false),[layer,chooseLayer]=useState(0)
 const [demo,sample]=useState(!project.takes.length&&items.length>=2)
 const [draft,change]=useState<MixOptions>(project.mix||{})
 const [demoIds,chooseIds]=useState(['r2','r15'])
 const pair=useMemo(()=>demoIds.map(id=>items.find(s=>s.id===id)).filter((s):s is Site=>!!s),[items,demoIds])
 const example=pair.length===2?pair:items.slice(0,2)
 useEffect(()=>{if(project.takes.length)sample(false)},[project.takes.length])
 const p=useMemo(()=>demo&&!project.takes.length?{...project,takes:example.map(take),mix:draft}:project,[demo,project,draft,pair,items])
 const m=p.mix||{}
 const d=useMemo(()=>p.takes.length?mixDesign(p,items):null,[p,items])
 const [inspect,inspectSite]=useState('')
 const study=useMemo(()=>inspect&&p.takes.some(t=>t.id===inspect)?mixDesign({...p,takes:p.takes.filter(t=>t.id===inspect),mix:{}},items):null,[inspect,p,items])
 useEffect(()=>{inspectSite('')},[p,tool,picker])
 useEffect(()=>{if(view===2)inspectSite('')},[view])
 const editing=board&&!!d&&tool==='Art'&&d.medium==='Curves'&&view!==2&&!picker&&!full
 useEffect(()=>{if(!editing)enlarge(false)},[editing])
 function drawingChange(o:MixOptions,group=''){replace({...m,...o},group)}
 const enough=p.takes.length>=1,md=view===2&&d&&enough?designMarkdown(p,d):''
 const latest=useRef(close);latest.current=close
 useEffect(()=>{
  const root=el.current!,last=document.activeElement as HTMLElement
  const siblings=[...root.parentElement!.children].filter(e=>e!==root&&e instanceof HTMLElement&&!e.inert&&!e.matches('.notices')) as HTMLElement[]
  siblings.forEach(e=>e.inert=true)
  root.focus()
  return ()=>{siblings.forEach(e=>e.inert=false);last?.focus({preventScroll:true})}
 },[])
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{
   if(e.key==='Escape'){if(inspect){inspectSite('')}else if(ideas.length){offer([])}else if(editing){enlarge(false)}else if(full){expand(false)}else if(picker){pick(false);search('')}else latest.current()}
   if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'&&!picker&&!/INPUT|TEXTAREA/.test((e.target as HTMLElement).tagName)){
    e.preventDefault();if(e.shiftKey)redo();else undo();return
   }
   if(e.key!=='Tab')return
   const all=[...el.current!.querySelectorAll<HTMLElement>('button:enabled,input:enabled,select,textarea,[tabindex="0"]')].filter(x=>x.offsetWidth)
   if(e.shiftKey&&(document.activeElement===el.current||document.activeElement===all[0])){e.preventDefault();all.at(-1)?.focus()}
   else if(!e.shiftKey&&document.activeElement===all.at(-1)){e.preventDefault();all[0]?.focus()}
  }
  window.addEventListener('keydown',key)
  return ()=>window.removeEventListener('keydown',key)
 },[picker,full,past,future,m,ideas,editing,inspect])
 function write(mix:MixOptions){
  const clean=Object.fromEntries(Object.entries(mix).filter(([,v])=>v!==undefined))
  if(demo)change(clean)
  else update({...p,edition:undefined,mix:clean})
 }
 function replace(mix:MixOptions,key=''){
  const now=performance.now()
  if(!key||group.current.key!==key||now-group.current.time>460)remember(old=>[...old.slice(-39),m])
  group.current={key,time:now};ahead([]);write(mix)
 }
 function undo(){
  if(!past.length)return
  ahead([m,...future]);write(past.at(-1)!);remember(past.slice(0,-1));group.current.key=''
 }
 function redo(){
  if(!future.length)return
  remember([...past,m]);write(future[0]);ahead(future.slice(1));group.current.key=''
 }
 function set(o:MixOptions){
  const k=Object.keys(o)[0]
  const continuous=k==='split'||k==='medium'&&!!o.layers||k==='weights'||k==='brand'||k==='title'||k==='copy'||k==='statement'||Object.hasOwn(limits,k)||Object.hasOwn(channels,k)
  replace({...m,...o},continuous?Object.keys(o).join('|'):'')
 }
 function swapPair(){
  if(demo)chooseIds(example.slice().reverse().map(s=>s.id))
  else update({...project,edition:undefined,takes:[...project.takes].reverse()})
 }
 function explore(){
  const all=items.filter(s=>!demoIds.includes(s.id))
  if(all.length<2)return
  const first=all.splice(Math.floor(Math.random()*all.length),1)[0]
  chooseIds([first.id,all[Math.floor(Math.random()*all.length)].id])
  change({brand:draft.brand,title:draft.title,copy:draft.copy,statement:draft.statement})
  remember([]);ahead([])
 }
 function openPicker(){search('');pick(true)}
 function toggle(s:Site){
  const selected=project.takes.some(t=>t.id===s.id)
  const takes=selected?project.takes.filter(t=>t.id!==s.id):[...project.takes,take(s)]
  const mix={...project.mix}
  if(mix.weights){
   const weights=Object.fromEntries(takes.filter(t=>t.id!==s.id).map(t=>[t.id,mix.weights?.[t.id]??50]))
   if(!Object.values(weights).some(x=>x>0))for(const k in weights)weights[k]=50
   if(!selected)weights[s.id]=Math.min(100,Object.values(weights).reduce((a,b)=>a+b,0)/Math.max(1,takes.length-1))||50
   mix.weights=weights
  }
  if(selected){
   for(const k of keys(choices))if(mix[k]==='site/'+s.id)delete mix[k]
   if(mix.weights)mix.weights=Object.fromEntries(Object.entries(mix.weights).filter(([id])=>id!==s.id))
  }
  remember([]);ahead([]);sample(false);edit('Blend')
  update({...project,edition:undefined,takes,mix})
  if(takes.length<2&&view===2)screen(0)
 }
 function variation():MixOptions{
  if(!d)return {}
  const rand=(a:number,b:number)=>Math.floor(Math.random()*(b-a+1))+a
  const draw=(opts:readonly string[])=>opts[rand(0,opts.length-1)]
  const next=(opts:readonly string[],v:string)=>draw(opts.filter(x=>x!==v))
  const wildness=wild/100
  const chance=(v:number)=>Math.random()<v*wildness
  const generated=wild<42||wild<72&&m.drawings?d.drawings.map(l=>mutate(l,wild)):[randomDrawing()]
  const seed=rand(1,9999)
  const family=chance(1)?next(['Bodoni','Grotesk','Serif','Italic','Sans','Wide','Space','Jost','Condensed','Fraunces'],d.face):m.face
  const resolved=family&&Object.hasOwn(faces,family)?family as keyof typeof faces:d.face
  const result:MixOptions={
   brand:m.brand,copy:m.copy,title:m.title,statement:m.statement,weights:m.weights,medium:'Curves',drawings:generated,
   frame:!d.direction&&chance(1.1)?draw(frames) as MixOptions['frame']:m.frame,split:rand(37,56),layout:undefined,
   face:family,secondary:companion(resolved),
   treatment:draw(['Solid','Duet','Solid','Caps']),gallery:chance(.5)?d.direction?next(Object.keys(sequences),d.direction.body):next(galleries,d.gallery):undefined,
   ground:chance(.52)?draw(['Linear','Halo','Sunset']):'Solid',gradient:rand(12,35),angle:rand(0,360),
   warp:rand(29,72),motion:rand(28,79),seed,folds:rand(3,10),scale:rand(85,119),leading:rand(90,100),space:rand(3,8),
   zoom:rand(87,108),tilt:rand(-13,13),radius:rand(0,19),frequency:rand(4,18),drive:rand(0,Math.round(wildness*16)),
   drift:rand(13,64),engineFX:chance(.31)?draw(['Slice','Mirror','Echo']):'Clean',effectMix:rand(18,42),
   pattern:draw(['Float','Breathe','Pendulum']),bend:chance(.39)?draw(['Arc','Wave','Twist']):'Plain',
   curve:rand(-35,35),slant:0,stretch:100
  }
  if(chance(.8)){
   result.palette='site/'+draw(d.sources.filter((_,i)=>d.shares[i]>0).map(s=>s.site.id))
   if(chance(.58)){result.bg=d.ink;result.ink=d.bg}
  }
  if(wild<35){
   for(const key of ['frame','split','layout','face','secondary','gallery','ground','bg','ink','accent','alt','treatment','palette','space','scale','drive','warp','tilt','zoom','bend','slant','stretch','leading','engineFX'] as const)Object.assign(result,{[key]:m[key]})
  }
  for(const tab of locks)for(const k of lockedKeys[tab]){
   if(k==='frame'||k==='split'){Object.assign(result,{[k]:m[k]});continue}
   const value=m[k]??(k==='palette'?undefined:k==='photo'?'site/'+d.photoLead.site.id:d[k as keyof typeof d])
   if(k==='layout'&&d.adaptive&&!m.layout||k==='gallery'&&!m.gallery||value===undefined)delete result[k]
   else Object.assign(result,{[k]:value})
  }
  return result
 }
 function generate(){chooseLayer(0);replace({...m,medium:'Curves',drawings:[randomDrawing()],warp:50,drive:0,engineFX:'Clean',zoom:100,tilt:0})}
 function reroll(){offer(Array.from({length:4},()=>variation()))}
 function saveArt(){
  if(!d||!svgExport(el.current,d))notify('Open the desktop or mobile preview first.')
 }
 function distribute(id:string,share:number){
  if(!d||d.sources.length<2)return
  const i=d.sources.findIndex(x=>x.site.id===id)
  const rest=1-d.shares[i]
  set({weights:Object.fromEntries(d.sources.map((x,j)=>[x.site.id,i===j?share:Math.min(100,(100-share)*(rest<.00001?1/(d.sources.length-1):d.shares[j]/rest))]))})
 }
 function isolate(id:string){
  if(!d)return
  set({weights:Object.fromEntries(d.sources.map(s=>[s.site.id,s.site.id===id?100:0]))})
 }
 function exportFile(){if(enough&&d)blobOut(new Blob([md||designMarkdown(p,d)],{type:'text/markdown;charset=utf-8'}),'design.md')}
 async function copy(){
  try{await navigator.clipboard.writeText(md);notify('Design copied')}
  catch{output.current?.focus();output.current?.select();notify('Use Copy to copy the selected Markdown')}
 }
 function sourceChoice(k:keyof typeof choices,label:string,value:string){
  if(!d)return
  const values=choices[k] as readonly string[]
  const selected=m[k]||''
  return <label className="mxChoice">{label}<span><select aria-label={label} value={values.includes(selected)||d.sources.some(s=>'site/'+s.site.id===selected)?selected:''} onChange={e=>set({...(k==='palette'?{ink:undefined,bg:undefined,accent:undefined,alt:undefined}:k==='face'?{weight:undefined,tracking:undefined}:{}),[k]:e.target.value||undefined})}>
   <option value="">Auto · {value}</option>
   {values.map(v=><option key={v} value={v}>{k==='face'?faces[v as keyof typeof faces].name:v}</option>)}
   <optgroup label="Take from">{d.sources.map(s=><option key={s.site.id} value={'site/'+s.site.id}>{s.site.name}</option>)}</optgroup>
  </select><ChevronDown/></span></label>
 }
 const range=(k:keyof typeof limits)=>d&&<Range key={k} label={labels[k]} min={k==='weight'&&['Italic','Script'].includes(d.face)?200:limits[k][0]} max={k==='weight'&&['Italic','Script'].includes(d.face)?800:limits[k][1]} value={d[k]} end={units[k]??'%'} set={v=>set({[k]:v})}/>
 function selectOption(k:'pattern'|'engineFX'|'bend'|'secondary'|'ground'|'screen'|'treatment'|'gallery',title:string,options:readonly string[]){
  if(!d)return null
  return <label className="mxChoice">{title}<span><select aria-label={title} value={m[k]||''} onChange={e=>set({[k]:e.target.value||undefined})}>
   <option value="">Auto · {d[k]}</option>
   {options.map(v=><option key={v} value={v}>{k==='secondary'?faces[v as keyof typeof faces].name:v}</option>)}
  </select><ChevronDown/></span></label>
 }
 const dragFrame=useRef(0)
 const latestPad=useRef({warp:0,drive:0})
 const padBox=useRef<DOMRect|null>(null)
 useEffect(()=>()=>cancelAnimationFrame(dragFrame.current),[])
 function pad(e:React.PointerEvent<HTMLDivElement>){
  if(e.type==='pointerdown'||!padBox.current)padBox.current=e.currentTarget.getBoundingClientRect()
  const box=padBox.current
  const norm=(v:number)=>Math.max(0,Math.min(100,Math.round(v*100)))
  latestPad.current={warp:norm((e.clientX-box.left)/box.width),drive:norm(1-(e.clientY-box.top)/box.height)}
  if(!dragFrame.current)dragFrame.current=requestAnimationFrame(()=>{
   dragFrame.current=0
   const pos=latestPad.current
   if(d&&(pos.warp!==d.warp||pos.drive!==d.drive))set(pos)
  })
 }
 const results=items.filter(s=>(s.name+' '+s.topic+' '+s.method+' '+s.url).toLowerCase().includes(query.trim().toLowerCase()))
 return <div className={full?"mixer expanded":"mixer"} role="dialog" aria-label="Design mix" aria-modal="true" ref={el} tabIndex={-1}>
  <div className="mxTop">
   <div><button className="bare" aria-label="Close mix" title="Back to gallery" onClick={close}><ArrowLeft/></button><span className="vr"/><Blend/><h2>Mix</h2>{compose&&<button className="cpClassic" onClick={compose}>Compose</button>}</div>
   <div className="mxModes">{[Monitor,Smartphone,CodeXml].map((Icon,i)=><button key={i} onClick={()=>screen(i)} disabled={i===2&&!enough} aria-pressed={view===i} aria-label={tabs[i]} title={tabs[i]}><Icon/>{i===2&&<span>design.md</span>}</button>)}<button disabled={!d} aria-label={full?'Exit full preview':'Full preview'} title={full?'Exit full preview':'Full preview'} onClick={()=>expand(!full)}>{full?<Minimize2/>:<Maximize2/>}</button></div>
   <button className="solid" onClick={exportFile} disabled={!enough} aria-label="Download design.md" title="Download design.md"><Download/><span>Download design.md</span></button>
  </div>
  <div className="mxPanel">
   {picker||!d?<div className="mxPicker">
    <div className="mxRow"><h3>Choose sites</h3>{d&&<button onClick={()=>pick(false)}>Done <Check/></button>}</div>
    <div className="mxSearch"><Search/><input aria-label="Search references" placeholder="Search sites or techniques" value={query} onChange={e=>search(e.target.value)}/>{query&&<button aria-label="Clear search" onClick={()=>search('')}><X/></button>}</div>
    <small>{project.takes.length?project.takes.length+' selected for this brief':'Select a site to study, then add more to mix.'}</small>
    <div className="mxResults">
     {results.map(s=>{const included=project.takes.some(t=>t.id===s.id)
      return <button key={s.id} aria-pressed={included} onClick={()=>toggle(s)}><span className="thumb"><Cover s={s} compact loading="lazy"/></span><span>{s.name}<small>{s.topic}</small></span>{included?<Check/>:<Plus/>}</button>
     })}
     {!results.length&&<p>No sites match this search.</p>}
    </div>
   </div>:<div className="mxTools">
    <div className="mxFixed">
     <div className="mxHistory">
      <button className="mxDice" onClick={()=>replace(variation())} disabled={locks.length===5}><Shuffle/>Remix</button>
      <button title="Undo" aria-label="Undo" disabled={!past.length} onClick={undo}><Undo2/></button>
      <button title="Redo" aria-label="Redo" disabled={!future.length} onClick={redo}><Redo2/></button>
      <button title="Reset styling and weights" aria-label="Reset styling and weights" onClick={()=>{lock([]);replace({brand:m.brand,title:m.title,copy:m.copy,statement:m.statement})}}><RotateCcw/></button>
     </div>
     <div className="mxTray">{tools.map(k=><button key={k} aria-pressed={tool===k} onClick={()=>edit(k)}>{k}{locks.includes(k)&&<Lock/>}</button>)}</div>
    </div>
    <div className="mxSettings" key={tool}>
    {tool==='Blend'&&<><section>
     <div className="mxRow"><h3>{demo?'Sample mix':'Sources'} <small>{d.sources.length}</small></h3><button onClick={openPicker}><Plus/>{demo?'Choose sites':'Add'}</button></div>
     {d.sources.map(({site,plan},i)=><div className="mxSource" key={site.id}>
      <div><button className="thumb mxStudy" title="Preview source" aria-label={'Preview '+site.name} aria-pressed={inspect===site.id} onClick={()=>{if(view===2)screen(0);inspectSite(inspect===site.id?'':site.id)}}><Cover s={site} compact/><Maximize2/></button><div><strong>{site.name}</strong><small title={plan.origin}>{plan.signature}</small></div>
       <button className="mxSolo" aria-label={'Solo '+site.name} title="Give this source 100% influence" aria-pressed={d.shares[i]===1} onClick={()=>isolate(site.id)}>Solo</button>
       <output>{Math.round(d.shares[i]*100)}%</output>
       {!demo&&<button title="Remove from brief" aria-label={'Remove '+site.name+' from mix and brief'} onClick={()=>toggle(site)}><X/></button>}
      </div>
      {d.sources.length>2&&<Range label={site.name+' influence'} min={0} max={100} value={Math.round(d.shares[i]*100)} end="%" set={v=>distribute(site.id,v)}/>}
     </div>)}
     {d.sources.length===2&&<div className="mxBalance" style={{'--a':d.sources[0].colors[2],'--b':d.sources[1].colors[2]} as React.CSSProperties}>
      <Range label="Balance" value={Math.round(d.shares[1]*100)} min={0} max={100} end="%" set={v=>set({weights:{[d.sources[0].site.id]:100-v,[d.sources[1].site.id]:v}})}/>
     </div>}
     {d.sources.length>1&&<div className="mxPairs">
      <button className="mxUse" onClick={()=>set({weights:undefined})}>Equal blend</button>
      {d.sources.length===2&&<button className="mxUse" onClick={swapPair} title="Keep the percentages and reverse the source order">Swap order</button>}
     </div>}
     {demo&&items.length>3&&<button className="mxBrief" onClick={explore}><Shuffle/>Try another pair</button>}
     {m.layout&&<button className="mxUse" onClick={()=>set({layout:undefined,gallery:undefined})}>Follow source layouts</button>}
     {demo?<button className="mxUse"  onClick={()=>{update(p);sample(false);notify('Pair added to your brief')}}>Use this pair in brief <ArrowRight/></button>:
      d.sources.length===1?<button className="mxUse" onClick={openPicker}>Add a second site <Plus/></button>:<button className="mxBrief" onClick={brief}>Edit brief & source roles <ArrowRight/></button>}
    </section>
    {d.fused&&<section className="frameSection">
      <div className="mxRow"><h3>Composition</h3><button onClick={()=>set({frame:undefined,split:undefined,layout:undefined})} aria-pressed={!m.frame&&m.split===undefined}>Auto</button></div>
      {d.direction&&<p className="mxDirection">{d.direction.name} · {sequences[d.direction.body]}</p>}
      <div className="frameChoices">{frames.map(side=><button key={side} title={'Type '+side.toLowerCase()} aria-label={'Type '+side.toLowerCase()} aria-pressed={d.direction?m.frame===side:d.frame?.side===side} onClick={()=>set({frame:side})}>
       <span className={'frame'+side}><i/><b/></span></button>)}</div>
      <Range label="Type space" value={d.direction?m.split??46:d.division} min={28} max={66} end="%" set={split=>set({split})}/>
      <button className="mxUse" onClick={()=>edit('Art')}>Edit artwork</button>
     </section>}
    <section className="mxChance">
     <div className="mxRow"><h3>Variations</h3><button disabled={locks.length===5} onClick={reroll}><Shuffle/>Try four</button></div>
     <Range label="Surprise" value={wild} min={1} max={100} end="%" set={randomness}/>
    </section>
    <section>
     <h3>{d.fused?'Page settings':'Composition'}</h3>
     {sourceChoice('layout','Layout',d.adaptive?'Sources':d.layout)}
     {d.direction?<label className="mxChoice">Work<span><select aria-label="Work" value={m.gallery||''} onChange={e=>set({gallery:e.target.value||undefined})}>
      <option value="">Auto · {sequences[d.direction.chapter]}</option>
      {galleries.includes(m.gallery as typeof galleries[number])&&<option value={m.gallery}>{m.gallery}</option>}
      {Object.entries(sequences).map(([id,label])=><option key={id} value={id}>{label[0].toUpperCase()+label.slice(1)}</option>)}
     </select><ChevronDown/></span></label>:selectOption('gallery','Work',galleries)}
     {range('space')}{range('radius')}{range('motion')}
    </section>
    <section className="mxQuick"><h3>Quick adjustments</h3>{range('scale')}{range('warp')}{range('drive')}{range('zoom')}</section></>}
    {tool==='Art'&&<>
     <section>
      <div className="genMode">{['Curves','Vector','Print'].map((mode,i)=><button key={mode} aria-pressed={d.medium===mode} onClick={()=>set({medium:mode,...(i===1&&!m.layers?{layers:d.layers}:{}),...(i===2&&!m.art?{art:'Shutters',photoMix:100}:{})})}>{['Curves','Marks','Image'][i]}</button>)}</div>
      {d.medium==='Source'&&<p>Choose a generator to work from scratch or edit this study’s marks.</p>}
      {d.medium!=='Print'&&<button className="mxUse" onClick={d.medium==='Vector'?()=>replace({...m,medium:'Vector',layers:randomStack()}):generate}><Shuffle/>Generate artwork</button>}
      {d.medium==='Curves'&&m.drawings&&<button className="mxBrief" onClick={()=>{chooseLayer(0);set({drawings:undefined,warp:undefined,drive:undefined,zoom:undefined,tilt:undefined,engineFX:undefined})}}>Restore source curves</button>}
      {d.sources.length===1&&d.medium!=='Source'&&<button className="mxBrief" onClick={()=>set({medium:'Source'})}>Return to source</button>}
     </section>
     {d.direction&&!d.direction.manualArt&&d.medium==='Curves'&&<div className="mxSourceSVG" hidden><Vector d={d} paused/></div>}
     {d.medium==='Curves'&&<CurveTools d={d} layer={layer} choose={chooseLayer} change={drawingChange} save={saveArt} big={editing} expand={()=>{if(view===2)screen(0);enlarge(!editing)}}/>}
     {d.medium==='Vector'&&<Builder d={d} set={set} save={saveArt}/>}
     {d.medium==='Print'&&<section><h3>Image treatments</h3>
      {sourceChoice('art','Style',d.art)}{sourceChoice('photo','Lead image',d.photoLead.site.name)}
      {range('photoMix')}{range('folds')}{range('seed')}{selectOption('screen','Screen',screens)}
      {range('dither')}{range('dot')}{range('texture')}{range('duo')}
     </section>}
     <section><h3>Transform</h3>{range('zoom')}{range('tilt')}{range('warp')}{range('drive')}</section>
    </>}
    {tool==='FX'&&<>
     <section><div className="mxRow"><h3>Overprint</h3><button onClick={()=>replace({...m,engineFX:'Clean',pattern:'Float',drive:undefined,frequency:undefined,drift:undefined,effectMix:undefined})}>Reset</button></div>
      <div className="mxFX">{overprints.map(x=><button key={x} onClick={()=>set({engineFX:x})} aria-pressed={d.engineFX===x}>{x}</button>)}</div>
      {d.engineFX!=='Clean'&&range('effectMix')}
      <div className="mxPad" aria-label="Drag to change warp and scatter" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);pad(e)}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))pad(e)}}>
       <b style={{left:d.warp+'%',top:100-d.drive+'%'}}/><span>Warp × scatter</span>
      </div>
      {range('frequency')}{range('warp')}{range('drive')}
      <button className="mxUse" onClick={()=>{const v=variation();replace({...m,frequency:v.frequency,engineFX:v.engineFX==='Clean'?'Slice':v.engineFX,drive:v.drive,drift:v.drift,effectMix:v.effectMix,pattern:v.pattern})}}><Shuffle/>Shuffle effects</button>
     </section>
     <section><h3>Movement</h3>
      {selectOption('pattern','Loop',movements)}{range('motion')}{range('drift')}
     </section>
    </>}
    {tool==='Colour'&&<>
    <section>
     <div className="mxRow"><h3>Palette</h3><button onClick={()=>set({bg:undefined,ink:undefined,accent:undefined,alt:undefined,palette:undefined})}>Reset</button></div>
     {sourceChoice('palette','Source','Mixed')}
     <div className="mxColors">{keys(channels).map(k=><label key={k} title={'Edit '+channels[k]}><span style={{backgroundColor:d[k]}}><input aria-label={channels[k]+' colour'} type="color" value={d[k]} onChange={e=>set({[k]:e.target.value})}/></span>{channels[k]}<small>{d[k]}</small></label>)}</div>
     <small className={d.ratio<4.5?'mxWarn':''}>Text on canvas {d.ratio.toFixed(1)}:1 {d.ratio<4.5?' · Increase to 4.5:1 or higher':''}</small>
     <button className="mxUse" onClick={()=>set({bg:d.ink,ink:d.bg})}>Invert canvas & text</button>
    </section>
    <section><h3>Gradient</h3>
      {selectOption('ground','Fill',grounds)}
      <div className="mxSample" style={{background:d.tokens['--hero-fill']}}/>
      {d.ground!=='Solid'&&<>{range('gradient')}{range('angle')}</>}
    </section>
    </>}
    {tool==='Type'&&<>
    <section>
     <div className="mxRow"><h3>Typography</h3><button onClick={()=>set({face:undefined,treatment:undefined,secondary:undefined,weight:undefined,tracking:undefined,leading:undefined,stretch:undefined,slant:undefined,bend:undefined,outline:undefined,scale:undefined})}>Follow sources</button></div>
     <TypePairs d={d} set={set}/>
     {sourceChoice('face','Display',d.face)}
     {selectOption('treatment','Treatment',treatments)}
     {d.treatment==='Duet'&&selectOption('secondary','Accent font',Object.keys(faces))}
     {range('scale')}{['Hairline','Wide','Grotesk','Italic','Script','Sans'].includes(d.face)?range('weight'):['Bodoni','Condensed','Caveat','Space','Fraunces','Eczar','Jost','Oswald'].includes(d.face)?<label className="mxChoice">Weight<span><select aria-label="Weight" value={d.weight} onChange={e=>set({weight:Number(e.target.value)})}><option value={400}>Regular</option><option value={700}>Bold</option></select><ChevronDown/></span></label>:null}{range('tracking')}{range('leading')}
     {selectOption('bend','Path',bends)}{d.bend!=='Plain'&&range('curve')}{range('stretch')}{range('slant')}{range('outline')}
    </section>
    <section><div className="mxRow"><h3>Display styles</h3><a href="/type">Type lab</a></div><div className="mxFaces">{keys(faces).map(k=><button key={k} aria-pressed={k===d.face} onClick={()=>set({face:k,weight:undefined,tracking:undefined})}><span style={{fontFamily:faces[k].stack,fontWeight:faces[k].weight,fontStyle:faces[k].style}}>Aa</span>{faces[k].name}{k===d.face&&<Check/>}</button>)}</div></section></>}
    {tool==='Copy'&&<section className="mxCopy"><h3>Content</h3>
     <label className="mxChoice">Sample copy<span><select aria-label="Try sample copy" value="" onChange={e=>{
      const sample=samples.find(v=>v.brand===e.target.value)
      if(sample)replace({...m,...sample})
     }}><option value="">Try a project…</option>{samples.map(v=><option key={v.brand} value={v.brand}>{v.brand} · {v.title}</option>)}</select><ChevronDown/></span></label>
     <label>Wordmark<input maxLength={30} value={m.brand??d.brand} onChange={e=>set({brand:e.target.value})}/></label>
     <label>Headline<input maxLength={64} value={m.title??d.title} onChange={e=>set({title:e.target.value})}/></label>
     <label>Introduction<textarea rows={4} maxLength={240} value={m.copy??d.copy} onChange={e=>set({copy:e.target.value})}/></label>
     <label>Studio statement<textarea rows={4} maxLength={400} value={m.statement??d.statement} onChange={e=>set({statement:e.target.value})}/></label>
    </section>}
    {tool!=='Copy'&&<section className="mxLock">
     <button aria-pressed={locks.includes(tool)} onClick={()=>lock(locks.includes(tool)?locks.filter(x=>x!==tool):[...locks,tool])}>{locks.includes(tool)?<Lock/>:<LockOpen/>}{locks.includes(tool)?tool+' locked for Remix':'Lock '+tool+' for Remix'}</button>
     <p>{tool==='Blend'?'Move the balance to change the layout and artwork. Scroll the preview to see how the rest of the page responds.':tool==='Type'?'Duet sets the last word in a second typeface.':tool==='FX'?'Drag the pad horizontally for warp and vertically for scatter. Repeats and scatter shape the procedural generators.':tool==='Art'?'Curves interpolate between two paths. Marks repeat a shape. Image uses reference photos.':'Rotate the gradient to move light across the page.'}</p>
    </section>}
    </div>
   </div>}
  </div>
  <div className="mxStage">
   {editing&&<Board d={d} key={layer} layer={layer} change={drawingChange} big expand={()=>enlarge(false)}/>}
   {!!ideas.length&&<div className="mxVariants">
    <div className="mxRow"><h3>Pick a direction</h3><button onClick={reroll}><Shuffle/>Another four</button><button aria-label="Close variations" onClick={()=>offer([])}><X/></button></div>
    <div>{ideas.map((mix,i)=>{
      const choice=mixDesign({...p,mix},items)
      return <div key={i} className="mxProposal">
       <div inert><Specimen d={choice} mobile={false} proof paused/></div><button aria-label={'Use variation '+(i+1)} onClick={()=>{replace(mix);offer([]);screen(0)}}><span>{choice.medium==='Curves'?choice.drawings[0].style:choice.medium==='Print'?choice.art:choice.layers[0].path} · {choice.adaptive?choice.composition.signature:choice.layout}</span></button>
      </div>
    })}</div>
   </div>}
   {view===2&&md?<div className="mxDoc"><div className="mxRow"><strong>design.md</strong><button onClick={copy}><Copy/>Copy Markdown</button></div><textarea aria-label="Generated design.md" readOnly ref={output} value={md}/></div>:
   d?<><div className={'mxWindow'+(view?' narrow':'')}><div className="mxCanvas" inert={!!study}><Specimen d={d} paused={paused||!!ideas.length||editing||!!study} mobile={view===1}/></div>
    {study&&<div className="mxCompare"><Specimen d={study} paused={paused} mobile={view===1}/><button className="solid" onClick={()=>inspectSite('')}><ArrowLeft/>Back to mix</button></div>}</div>
    <div className="mxCaption"><span>{study?'Source preview':demo?'Sample preview':enough?'Live preview':'Select one more site'}</span>{d.motion>0&&d.pattern!=='Static'&&d.drift>0&&<button className="bare" aria-label={paused?'Play animation':'Pause animation'} onClick={()=>pause(!paused)}>{paused?<Play/>:<Pause/>}</button>}<span>{study?study.brand:(d.adaptive?d.composition.signature:d.layout)+' / '+d.font.name}</span></div></>:
    <div className="mxEmpty"><Blend/><h2>Pick a site</h2><p>Combine their type, colour and movement.</p></div>}
  </div>
 </div>
}
