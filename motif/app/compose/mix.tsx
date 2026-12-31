"use client"
import React,{useEffect,useRef,useState,useMemo} from 'react'
import {ArrowLeft,Blend,ChevronDown,ChevronUp,Download,Link2,Maximize2,Minimize2,Monitor,Pause,Play,Plus,Redo2,RotateCcw,Search,Shuffle,Smartphone,Undo2,X,Check,PencilLine,SlidersHorizontal,Bookmark,Mountain,Disc3,Orbit,FileCode,Upload} from 'lucide-react'
import {Cover} from '../art'
import {Editions,openSession,snap} from '../editions/workspace'
import {Mixer} from '../mixer'
import {flows} from '../score'
import {blobOut,type Site} from '../model'
import {modes} from './engine.mjs'
import {scenes} from './lab.mjs'
import {defaultForm,direction,materials,effects,resolve} from './weave.mjs'
import {trace} from './loom.mjs'
import {Pairs} from './pairs'
import {Preview} from './stage'
import {catalogue,decode,start,study,typefaces,pack,markdown,type Props,type Draft,type Form} from './state'
const cache=new Map<string,Draft>()
const keyOf=(props:Pick<Props,'project'>)=>JSON.stringify([props.project.id,props.project.takes.map(t=>t.id)])
// A one-site brief may have an unsaved multi-site draft. Leave that draft intact.
export function canResumeSolo(project:Props['project'],id:string){
 const draft=cache.get(keyOf({project}))
 return !draft||(draft.ids.length===1&&draft.ids[0]===id)
}
const choose=<T,>(a:T[])=>a[Math.floor(Math.random()*a.length)]
const random=(min:number,max:number)=>Math.floor(Math.random()*(max-min+1))+min
const labList=Object.keys(scenes)
const modeTab=(mode:string)=>mode==='sculpt'?'Sculpt':labList.includes(mode)?'Lab':'Studio'
const initial=()=>structuredClone(defaultForm) as unknown as Form
function Range({label,value,min=0,max=100,set}:{label:string,value:number,min?:number,max?:number,set:(n:number)=>void}){
 return <label className="cpRange">{label}<input type="range" aria-label={label} min={min} max={max} value={value} onChange={e=>set(e.target.valueAsNumber)}/><output>{value}</output></label>
}
function Pad({p,f,set}:{p:any,f:Form,set:(path:number[][],second:boolean)=>void}){
 const [second,toEnd]=useState(false)
 const path=second?f.target:f.path
 const points=useRef<number[][]|null>(null)
 const pos=(e:React.PointerEvent)=>{const b=e.currentTarget.getBoundingClientRect();return [(e.clientX-b.x)/b.width,(e.clientY-b.y)/b.height].map(x=>Math.round(Math.max(0,Math.min(1,x))*1000))}
 const line=path.length>1?path:second?[]:Array.from({length:160},(_,i)=>trace(p,f,i/159).slice(0,2).map((n:number)=>500+n*406))
 function draw(e:React.PointerEvent){
  if(!points.current)return
  const point=pos(e),last=points.current.at(-1)!
  if(Math.hypot(point[0]-last[0],point[1]-last[1])<10)return
  if(points.current.length>=160)points.current=points.current.filter((_,i)=>i%2===0)
  points.current.push(point);set([...points.current],second)
 }
 return <><div className="cpKeys"><button aria-pressed={!second} onClick={()=>toEnd(false)}>Path A</button><button aria-pressed={second} onClick={()=>toEnd(true)}>{f.target.length?'Path B':'+ Animate to B'}</button></div><div className="cpPad">
  <svg role="img" aria-label="Draw a freehand path here" viewBox="0 0 1000 1000" preserveAspectRatio="none" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);points.current=[pos(e)]}} onPointerMove={draw} onPointerUp={()=>points.current=null} onPointerCancel={()=>points.current=null}>
   <polyline points={line.map(a=>a.join(',')).join(' ')} stroke="#f34a19" fill="none" strokeWidth="2.2" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
  <div><PencilLine/>{second?'Draw destination':'Draw a path'}<button onClick={()=>set([],second)} disabled={!path.length}>{second?'Clear B':'Use sources'}</button></div>
 </div></>
}
function readLink(props:Props){
 const d=start(props)
 if(location.hash.startsWith('#v1=')){
  try{return decode(decodeURIComponent(location.hash.slice(4)),props.items,d,true)}catch{return null}
 }
 const cached=cache.get(keyOf(props))
 if(cached&&cached.ids.every(id=>props.items.some(s=>s.id===id)))return cached
 return d
}
export function MixWorkspace(props:Props&{classic?:boolean}){
 const [classic,setClassic]=useState(!!props.classic)
 const [session,set]=useState(()=>openSession(props))
 const [composing,mode]=useState(()=>{
  const route=new URLSearchParams(location.search).get('mix')
  return route==='compose'||(route!=='pair'&&(props.project.takes.length>2||!!props.project.composition&&!props.project.edition))
 })
 const [incoming,enter]=useState<Draft|null>(null)
 const toCompose=()=>{
  const ids=session.ids,weights=[100-session.at,session.at]
  const cached=cache.get(keyOf(props))
  const same=(list:string[])=>list.join('|')===ids.join('|')
  const draft=cached&&same(cached.ids)?cached:start({...props,project:{...props.project,
   composition:same(props.project.takes.map(t=>t.id))?props.project.composition:undefined,
   takes:ids.map(id=>({id,role:'',notes:''}))}})
  enter({...draft,ids,weights});mode(true)
  history.replaceState(history.state,'','/?mix=compose')
 }
 function toPair(d:Draft){
  const ids=d.ids.length>=2?d.ids.slice(0,2):[d.ids[0],props.items.find(s=>s.id!==d.ids[0])!.id]
  const at=snap(100*d.weights[1]/(d.weights[0]+d.weights[1]))
  const same=ids.every((id,i)=>session.ids[i]===id)
  set({...session,ids,at,...same?{}:{n:0,x:.5,alt:false}})
  mode(false);enter(null)
 }
 if(classic||!props.items.length)return <Mixer {...props} compose={props.items.length?()=>{mode(true);enter(null);setClassic(false)}:undefined}/>
 if(!composing&&props.items.length>=2)return <Editions {...props} session={session} set={set} compose={toCompose}/>
 return <Compose {...props} incoming={incoming} toPair={toPair} classicMode={()=>{enter(null);setClassic(true)}}/>
}
function Compose(props:Props&{incoming:Draft|null,toPair:(d:Draft)=>void,classicMode:()=>void}){
 const {items,project,update,notify,close}=props
 const [d,write]=useState(()=>props.incoming||readLink(props)||start(props))
 const [page,tab]=useState('Shape'),[overlay,show]=useState(''),[filter,query]=useState(''),[which,index]=useState(-1)
 const [paused,pause]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),[mobile,phone]=useState(false),[full,expand]=useState(false)
 const [panel,toggle]=useState(false)
 const [error,warn]=useState('')
 const root=useRef<HTMLDivElement>(null),past=useRef<Draft[]>([]),future=useRef<Draft[]>([]),group=useRef(''),last=useRef(0)
 const f=d.form,section=modeTab(f.mode)
 const sources=useMemo(()=>d.ids.map(id=>study(items.find(s=>s.id===id)!)),[items,d.ids])
 const p=useMemo(()=>resolve(sources,d.weights,f),[sources,d.weights,f])
 const all=items.filter(s=>[s.name,s.url,s.method,s.topic,s.idea].join(' ').toLowerCase().includes(filter.toLowerCase().trim()))
 const shareable=sources.every(s=>s.site.group!=='Added'&&/^r\d+$/.test(s.site.id))
 const md=overlay==='Export'?markdown(d,p):''
 const link=overlay==='Share'&&shareable?pack(d):''
 useEffect(()=>{
  const node=root.current!,was=document.activeElement as HTMLElement
  const siblings=[...node.parentElement!.children].filter(x=>x!==node&&!x.classList.contains('notices')) as HTMLElement[]
  siblings.forEach(el=>el.inert=true);node.focus()
  if(location.hash.startsWith('#v1=')&&!readLink(props))notify('That link needs sources missing from this library. Your draft is open.')
  const load=()=>{if(!location.hash.startsWith('#v1='))return;const v=readLink(props);if(v){write(v);show('')}else notify('Invalid mix link')}
  window.addEventListener('hashchange',load)
  return ()=>{siblings.forEach(el=>el.inert=false);was?.focus({preventScroll:true});window.removeEventListener('hashchange',load)}
 },[])
 useEffect(()=>{cache.set(keyOf(props),d)},[d,project])
 function edit(part:Partial<Draft>,key=''){
  if(!key||group.current!==key||Date.now()-last.current>700)past.current=[...past.current.slice(-49),d]
  group.current=key;last.current=Date.now();future.current=[]
  write(prev=>({...prev,...part}))
 }
 function change(part:Partial<Form>,key=''){edit({form:{...f,...part}},key)}
 function undo(back=true){
  const a=back?past:future,b=back?future:past,v=a.current.pop()
  if(v){b.current.push(d);group.current='';write(v)}
 }
 function select(i:number){change({selected:((i%8)+8)%8},'essay')}
 function dismiss(){show('');warn('');query('')}
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if(e.key==='Escape'){if(overlay)dismiss();else if(full)expand(false);else if(panel)toggle(false);else if(editing)arrange(false);else close();return}
   if(e.key==='Tab'){
    const els=[...root.current!.querySelectorAll<HTMLElement>((overlay?'.cpDialog ':'')+':is(button:enabled,input:enabled,textarea,select)')].filter(el=>el.offsetWidth)
    if(e.shiftKey&&(!els.includes(document.activeElement as HTMLElement)||document.activeElement===els[0])){e.preventDefault();els.at(-1)?.focus()}
    else if(document.activeElement===els.at(-1)){e.preventDefault();els[0]?.focus()}
   }
   if(overlay||/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName))return
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo(!e.shiftKey)}
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(f.selected+(e.key==='ArrowLeft'?-1:1))}
  }
  window.addEventListener('keydown',key)
  return ()=>window.removeEventListener('keydown',key)
 })
 function pick(i=-1){index(i);show('Sources');query('')}
 function source(s:Site){
  if(d.ids.includes(s.id))return
  if(which<0){
   edit({ids:[...d.ids,s.id],weights:[...d.weights,Math.max(1,Math.round(d.weights.reduce((a,b)=>a+b,0)/d.weights.length))]})
  }else edit({ids:d.ids.map((id,i)=>i===which?s.id:id)})
  dismiss()
 }
 function remove(i:number){
  const weights=d.weights.filter((_,k)=>k!==i)
  edit({ids:d.ids.filter((_,k)=>k!==i),weights:weights.some(Boolean)?weights:weights.map(()=>50)})
 }
 function influence(i:number,n:number){
  const a=d.weights.map((_,k)=>k).filter(k=>k!==i)
  const sum=a.reduce((v,k)=>v+d.weights[k],0)
  edit({weights:d.weights.map((v,k)=>i===k?n:(100-n)*(sum?v/sum:1/a.length))},'weight'+i)
 }
 function save(){
  const {ids,weights,...composition}=d
  update({...project,edition:undefined,takes:ids.map((id,i)=>project.takes.find(t=>t.id===id)||{id,role:sources[i].site.topic,notes:sources[i].site.use}),mix:{...project.mix,weights:Object.fromEntries(ids.map((id,i)=>[id,weights[i]]))},composition})
  notify('Composition saved to this brief')
 }
 function shuffle(){
  const seed=random(1,99999)
  if(section==='Lab')change({shape:random(0,100),detail:random(0,100),seed})
  else if(section==='Studio')change({mode:choose(Object.keys(modes).filter(k=>k!==p.mode)),axis:random(0,200),rate:random(16,85),seed})
  else change({seed,material:choose(materials),width:random(28,90),depth:random(20,100),angle:random(-170,170),count:random(30,175),fx:Array.from({length:random(1,4)},()=>[choose(effects),random(20,83)*(Math.random()>.5?1:-1)])})
 }
 function knob(label:string,k:keyof Form,min=0,max=100){return <Range label={label} min={min} max={max} value={f[k] as number} set={n=>change({[k]:n},String(k))}/>}
 function materialFor(a:Site,b:Site){
  const {material,width,count,fx}=direction(study(a),study(b)) as unknown as Form
  return {material,width,count,fx}
 }
 function randomPair(){
  const a=choose(items),b=choose(items.filter(s=>s.id!==a.id))
  if(b)edit({ids:[a.id,b.id],weights:[50,50],...(art&&!f.path.length&&!f.target.length?{form:{...f,...materialFor(a,b)}}:{})})
 }
 function file(name:string,text:string){blobOut(new Blob([text],{type:'text/plain;charset=utf-8'}),name)}
 async function restore(file?:File){
  if(!file)return
  try{if(file.size>100000)throw Error();edit(decode(await file.text(),items,start(props)));dismiss();notify('Mix restored')}
  catch{warn('Choose a Mix file that uses sites in this library.')}
 }
 const art=section==='Sculpt'
 const fx=(v:Form['fx'],key='')=>change({fx:v},key)
 const [placing,arrange]=useState(false)
 const editing=placing&&page==='Layout'&&section!=='Lab'&&!full

 return <div className={'cpRoot'+(full?' cpFull':'')+(panel?' cpToolsOpen':'')} ref={root} role="dialog" aria-modal="true" aria-label="Motif Mix" tabIndex={-1}>
  <header className="cpTop">
   <div><button className="bare" aria-label={props.incoming?"Back to pair":"Close mix"} onClick={props.incoming?()=>props.toPair(d):close}><ArrowLeft/></button><i className="vr"/><Blend/><h2>Compose</h2>{items.length>1&&<button className="cpClassic" onClick={()=>props.toPair(d)}>Pairs</button>}</div>
   <div className="cpTabs">{['Sculpt','Studio','Lab'].map(t=><button key={t} aria-pressed={section===t} onClick={()=>{if(innerWidth<=800&&t!=='Sculpt')toggle(true);if(section!==t)change({mode:t==='Lab'?f.scene:t==='Studio'?'auto':'sculpt'});tab('Shape')}}>{t}</button>)}</div>
   <div><button className="bare" title="Save to brief" aria-label="Save composition" onClick={save}><Bookmark/></button><button className="bare" aria-label="Share mix" title="Share mix" onClick={()=>show('Share')}><Link2/></button><button className="solid" aria-label="Export" onClick={()=>show('Export')}><Download/><span>Export</span></button></div>
  </header>
  <aside className="cpTools">
   <div className="cpRow cpHead"><h3>Sources</h3><button onClick={()=>show('All pairs')} disabled={items.length<2}>All pairs</button><button onClick={randomPair} disabled={items.length<2} aria-label="Random pair" title="Random pair"><Shuffle/></button><button onClick={()=>pick()} disabled={items.length===sources.length}><Plus/>Add</button><button className="cpDone" onClick={()=>toggle(false)}>Done</button></div>
   <div className="cpSources">{sources.map((s,i)=><div key={s.site.id}>
    <div className="cpRow"><button className="cpSource" onClick={()=>pick(i)} title={'Replace '+s.site.name}><span className="thumb"><Cover s={s.site} compact/></span><span>{s.site.name}<small>{s.plan.signature}</small></span><ChevronDown/></button>
    <button className="cpPercent" title="Solo this source" onClick={()=>influence(i,100)}>{Math.round(p.shares[i]*100)}%</button>
    <button aria-label={'Remove '+s.site.name} disabled={sources.length===1} onClick={()=>remove(i)}><X/></button></div>
    {sources.length>1&&<input type="range" min="0" max="100" aria-label={s.site.name+' influence'} value={Math.round(100*p.shares[i])} onChange={e=>influence(i,e.target.valueAsNumber)}/>}
    </div>)}</div>
   <div className="cpRow cpBalance"><button disabled={sources.length===1} onClick={()=>edit({weights:sources.map(()=>50)})}>Equal blend</button><button onClick={()=>show('Inspect')}>Inspect mix</button></div>
   <div className="cpSub">{['Shape','Layout','Copy'].map(t=><button key={t} aria-pressed={page===t} onClick={()=>tab(t)}>{t}</button>)}</div>
   {page==='Shape'&&<>{art?<><Pad p={p} f={f} set={(path,second)=>change(second?{target:path}:{path},second?'target':'path')}/>
    <label className="cpField">Material<select value={f.material} onChange={e=>change({material:e.target.value})}>{materials.map(s=><option key={s}>{s}</option>)}</select></label>
    {knob('Copies','count',12,220)}{knob('Width','width',5)}{knob('Depth','depth')}{knob('Rotation','angle',-180,180)}
    <div className="cpRow cpHead"><h3>Effects</h3><select aria-label="Add effect" value="" disabled={f.fx.length>=12} onChange={e=>fx([...f.fx,[e.target.value,38]])}><option disabled value="">+ Add effect</option>{effects.map(v=><option key={v}>{v}</option>)}</select></div>
    {f.fx.map(([op,n],i)=><div className="cpFx" key={i}><Range min={-100} label={op} value={n} set={v=>fx(f.fx.map((k,j)=>i===j?[op,v]:k),'fx'+i)}/><button disabled={!i} title="Move up" aria-label={'Move '+op+' up'} onClick={()=>{let a=[...f.fx];a.splice(i-1,0,...a.splice(i,1));fx(a)}}><ChevronUp/></button><button aria-label={'Remove '+op} onClick={()=>fx(f.fx.filter((_,j)=>i!==j))}><X/></button></div>)}
   </>:section==='Studio'?<>
    <label className="cpField">Interaction<select value={f.mode} onChange={e=>change({mode:e.target.value})}>{['auto',...Object.keys(modes)].map(k=><option value={k} key={k}>{catalogue[k][0]}</option>)}</select></label>
    <p>{catalogue[p.mode][1]}</p><h4>Suggested for these sources</h4>
    {p.choices.map((k:any)=><button key={k.mode} className="cpSuggest" onClick={()=>change({mode:k.mode})}>{catalogue[k.mode][0]}<small>{k.link.join(' + ')}</small></button>)}
   </>:<>
    <div className="cpScenes">{[Mountain,Disc3,Orbit].map((Icon,i)=><button key={i} aria-pressed={f.mode===labList[i]} onClick={()=>change({mode:labList[i],scene:labList[i]})}><Icon/>{catalogue[labList[i]][0]}</button>)}</div>
    <p>{catalogue[f.mode][1]}</p>{knob(catalogue[f.mode][3][0],'shape')}{knob(catalogue[f.mode][3][1],'detail')}
   </>}{knob('Speed','rate')}<button className="cpReset" onClick={()=>change({...initial(),mode:f.mode,scene:f.scene})}><RotateCcw/>Reset controls</button></>}
   {page==='Layout'&&<>
    {section!=='Lab'&&<><div className="cpRow cpHead"><h3>Placement</h3><button onClick={()=>change({axis:-1,wide:[],phone:[]})} disabled={f.axis===-1&&!f.wide.length&&!f.phone.length}>Follow sources</button></div>
    <Range label="Title axis" min={0} max={200} value={Math.round(p.axis*100)} set={v=>change({axis:v,wide:[]},'axis')}/><div className="cpRow cpBalance">{['Left','Top','Right'].map((v,i)=><button key={i} onClick={()=>change({axis:i*100,wide:[]})}>{v}</button>)}</div>
    <button className="cpArrange" aria-pressed={editing} onClick={()=>{arrange(!placing);toggle(false)}}><PencilLine/>{editing?'Finish positioning':'Move & resize on preview'}</button>
    {editing&&<small>Drag either box. Resize from the bottom corner. Phone and desktop positions save separately.</small>}
    </>}
    <label className="cpField">Index<select value={f.flow} onChange={e=>change({flow:e.target.value})}><option value="">Follow sources</option>{flows.map(k=><option key={k}>{k}</option>)}</select></label>
    <label className="cpField">Display<select value={f.face} onChange={e=>change({face:e.target.value})}><option value="">Follow sources</option>{Object.keys(typefaces).filter(k=>!['DM Sans','DM Sans Light','Inter Tight'].includes(k)).map(k=><option key={k} value={k}>{typefaces[k].name}</option>)}</select></label>
    {knob('Type size','scale',50,125)}{knob('Speed','rate')}
    <p>Scroll below the artwork to see the {(f.flow||p.lead.plan.flow).toLowerCase()} index.</p>
   </>}
   {page==='Copy'&&<>
    <label className="cpText">Headline<input value={d.title} maxLength={90} onChange={e=>edit({title:e.target.value},'title')}/></label>
    <label className="cpText">Publication<input value={d.label} maxLength={80} onChange={e=>edit({label:e.target.value},'label')}/></label>
    <label className="cpText">About<textarea value={d.about} maxLength={1200} onChange={e=>edit({about:e.target.value},'about')}/></label>
    <label className="cpField">Edit entry<select value={f.selected} onChange={e=>select(+e.target.value)}>{d.entries.map((v,i)=><option key={i} value={i}>{i+1} · {v.name}</option>)}</select></label>
    <label className="cpText">Title<input value={d.entries[f.selected].name} maxLength={60} onChange={e=>edit({entries:d.entries.map((v,i)=>f.selected===i?{...v,name:e.target.value}:v)},'entry')}/></label>
    <label className="cpText">Essay<textarea value={d.entries[f.selected].text} maxLength={1600} onChange={e=>edit({entries:d.entries.map((v,i)=>f.selected===i?{...v,text:e.target.value}:v)},'essay')}/></label>
   </>}
   <div className="cpRow cpFoot">{items.length>1&&<button onClick={()=>props.toPair(d)}>Pairs</button>}<button onClick={save}><Bookmark/>Save to brief</button><button onClick={props.brief}>View brief</button><button onClick={props.classicMode}>Classic</button></div>
  </aside>
  <div className="cpMain">
   <div className={'cpScreen'+(mobile?' cpPhone':'')}><Preview arrange={editing} place={(bounds,narrow)=>change(narrow?{phone:bounds}:{wide:bounds},'position')} d={d} p={p} paused={paused||!!overlay} change={select}/></div>
   <div className="cpBar">
    <button className="cpMobileTools" aria-label="Controls" onClick={()=>toggle(!panel)}><SlidersHorizontal/></button>
    <button className="solid" onClick={shuffle} aria-label="Remix"><Shuffle/><span>Remix</span></button>
    <button className="bare" disabled={!past.current.length} aria-label="Undo" onClick={()=>undo()}><Undo2/></button>
    <button className="bare" disabled={!future.current.length} aria-label="Redo" onClick={()=>undo(false)}><Redo2/></button>
    <div className="cpHint">{art?'Drag to turn · Click to select':catalogue[p.mode][0]}</div>
    <button className="bare cpDevice" aria-pressed={!mobile} onClick={()=>phone(false)} aria-label="Desktop"><Monitor/></button>
    <button className="bare cpDevice" aria-pressed={mobile} onClick={()=>phone(true)} aria-label="Phone"><Smartphone/></button>
    <button className="bare" aria-label={paused?'Play motion':'Pause motion'} onClick={()=>pause(!paused)}>{paused?<Play/>:<Pause/>}</button>
    <button className="bare" aria-label={full?'Exit full preview':'Full preview'} onClick={()=>expand(!full)}>{full?<Minimize2/>:<Maximize2/>}</button>
   </div>
  </div>
  {overlay&&<div className="cpDim" onMouseDown={e=>{if(e.target===e.currentTarget)dismiss()}}>
   <div className={'cpDialog'+(overlay==='All pairs'?' cpBrowser':'')} role="dialog" aria-modal="true" aria-label={overlay}>
   <div className="cpRow"><h2>{overlay==='Sources'?(which<0?'Add a source':'Replace source'):overlay}</h2><button className="bare" onClick={dismiss} aria-label="Close"><X/></button></div>
   {overlay==='All pairs'&&<Pairs items={items} pick={ids=>{const [a,b]=ids.map(id=>study(items.find(s=>s.id===id)!));edit({ids,weights:[50,50],form:direction(a,b) as unknown as Form});arrange(false);tab('Shape');toggle(false);dismiss()}}/>}
   {overlay==='Sources'&&<><label className="cpSearch"><Search/><input autoFocus placeholder={'Search '+items.length+' sites and techniques'} value={filter} onChange={e=>query(e.target.value)}/></label>
    <div className="cpList">{all.map(s=><button key={s.id} disabled={d.ids.includes(s.id)} onClick={()=>source(s)}><span className="thumb"><Cover s={s} compact loading="lazy"/></span><span>{s.name}<small>{s.method}</small></span>{d.ids.includes(s.id)?<Check/>:<Plus/>}</button>)}{!all.length&&<p>No matching sites</p>}</div></>}
   {overlay==='Inspect'&&<><p>{catalogue[p.mode][1]}</p>{sources.map((s,i)=><article key={i}><b>{s.site.name} · {Math.round(p.shares[i]*100)}%</b><p>{s.site.why}</p><small>{s.plan.signature} · {s.plan.flow} · {typefaces[s.face]?.name}</small><div>{s.site.palette.map((v:string,k:number)=><i style={{background:v}} key={k} title={v}/>)}</div></article>)}</>}
   {overlay==='Share'&&(shareable?<><p>Anyone with this link can remix the sources, artwork and settings. Your written copy stays out of the link.</p><input readOnly aria-label="Public mix link" value={link} onFocus={e=>e.target.select()}/><button className="solid" onClick={async()=>{try{await navigator.clipboard.writeText(link);dismiss();notify('Mix link copied')}catch{warn('Select and copy the link above.')}}}><Link2/>Copy link</button></>:<p>This mix includes a personal site. Export mix.json to save it or switch to archive sources to share a link.</p>)}
   {overlay==='Export'&&<><p>Use design.md as a build brief. Keep mix.json to reopen the drawing, controls and text.</p><div className="cpExports">
    <button className="solid" onClick={()=>file('design.md',md)}><FileCode/>design.md</button><button className="outlined" onClick={()=>file('mix.json',JSON.stringify(d,null,2))}><Download/>mix.json</button>
    <label><Upload/>Restore<input type="file" accept=".json" onChange={e=>{restore(e.target.files?.[0]);e.target.value=''}}/></label>
    </div><pre>{md}</pre></>}
   {error&&<p role="alert">{error}</p>}
   </div></div>}
 </div>
}
