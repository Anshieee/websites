"use client"
import React,{useEffect,useMemo,useRef,useState} from 'react'
import {ArrowLeft,Blend,Bookmark,ChevronDown,Check,Download,Link2,Search,Shuffle,X,ArrowLeftRight,Layers} from 'lucide-react'
import {blobOut,type Site} from '../model'
import type {Props} from '../compose/state'
import {idsOf,names,physical,pilots,pairKey,plan} from './direction.mjs'
import scores from './scores.json'
import {Hero,description} from './hero'

export type Session={ids:string[],at:number,alt:boolean,n:number,x:number}
const lookup=physical as Record<string,[number,string,string]>
const special=pilots as Record<string,string[]>
const count=(key:string)=>key==='17-19'?8:key==='12-15'?3:6
export const snap=(at:number)=>Math.round(Math.min(100,Math.max(0,Number.isFinite(at)?at:50))/10)*10
const fresh=(a:string,b:string,at=50):Session=>({ids:[a,b],at:snap(at),alt:false,n:0,x:.5})
export function openSession({project,items}:Props):Session{
 const q=new URLSearchParams(location.search),ids=q.get('pair')?.split('-')||[]
 const known=(id:string)=>items.find(s=>s.id===id)
 if(q.get('mix')==='pair'&&ids.length===2&&ids[0]!==ids[1]&&ids.every(id=>known(id)&&idsOf(known(id)))){
  const key=pairKey(known(ids[0]),known(ids[1]))
  return {...fresh(ids[0],ids[1],Number(q.get('at')??50)),alt:q.get('edition')===(lookup[key]?.[2]||'2'),
   n:Math.min(count(key)-1,Math.max(0,Math.round(Number(q.get('study'))||0))),x:Math.min(1,Math.max(0,Number(q.get('position')??.5)||0))}
 }
 const [first,second]=project.takes.length>2?[]:project.takes.map(t=>t.id).filter(known)
 const a=first||(known('r2')?'r2':items[0]?.id)
 const b=second||(a!=='r8'&&known('r8')?'r8':items.find(s=>s.id!==a)?.id||a)
 const w=project.mix?.weights
 const v=first&&second&&w?100*w[b]/(w[a]+w[b]):50
 const saved=project.edition
 if(saved?.ids?.[0]===a&&saved.ids[1]===b)return {...fresh(a,b,v),alt:saved.alt===true,n:Math.min(count(pairKey(known(a),known(b)))-1,Math.max(0,Math.round(Number(saved.n)||0))),x:Math.min(1,Math.max(0,Number(saved.x)||0))}
 return fresh(a,b,v)
}
function Mini({s}:{s:Site}){
 return s.cover?<img loading="lazy" alt="" src={s.cover.startsWith('/covers/')&&s.cover.endsWith('.jpg')?s.cover.replace('/covers/','/thumbs/'):s.cover}/>:<i style={{backgroundColor:s.palette[0]}}/>
}
type ChoiceProps={items:Site[],pair:Site[],session:Session,set:(s:Session)=>void,slot:number,dismiss:()=>void}
function Picker({items,pair,session,set,slot,dismiss}:ChoiceProps){
 const [term,search]=useState(''),[all,pairs]=useState(slot===2),[limit,show]=useState(24)
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const d=dialog.current!;d.showModal();return ()=>d.close()},[])
 const match=(s:string)=>term.toLowerCase().split(/\s+/).every(word=>s.toLowerCase().includes(word))
 const results=useMemo(()=>{
  if(!all)return []
  return items.flatMap((a,i)=>items.slice(i+1).map(b=>({a,b,key:pairKey(a,b),titles:names(a,b)})))
  .filter(({a,b,titles})=>match([a.name,b.name,...titles].join(' ')))
  .sort((a,b)=>Number(!!special[b.key])-Number(!!special[a.key]))
 },[items,all,term])
 const choose=(s:Session)=>{set(s);dismiss()}
 const swap=()=>choose({...session,ids:[session.ids[1],session.ids[0]],at:100-session.at})
 const select=(s:Site)=>{
  const i=slot===1?1:0
  if(s.id===session.ids[i])return dismiss()
  if(s.id===session.ids[1-i])return swap()
  choose(fresh(i===0?s.id:pair[0].id,i===1?s.id:pair[1].id))
 }
 const filtered=items.filter(s=>match([s.name,s.topic,s.idea,s.method].join(' ')))
 const count=all?results.length:filtered.length
 return <dialog className="edPicker" ref={dialog} aria-label="Choose a mix" onCancel={e=>{e.preventDefault();dismiss()}} onClick={e=>{if(e.target===dialog.current)dismiss()}}>
  <div><div className="edLine"><h2>{pair[0].name} × {pair[1].name}</h2><button aria-label="Swap sources" title="Swap sources" onClick={swap}><ArrowLeftRight/></button><button aria-label="Close picker" onClick={dismiss}><X/></button></div>
   <div className="edEditions">{names(pair[0],pair[1]).map((name:string,i:number)=><button key={i} aria-pressed={!!i===session.alt} onClick={()=>choose({...session,alt:!!i})}><span>{i?'II':'I'}</span>{name}{session.alt===!!i&&<Check/>}</button>)}</div>
   <div className="edLine"><button aria-pressed={!all} onClick={()=>{pairs(false);search('');show(24)}}>Replace {pair[slot===1?1:0].name}</button><button aria-pressed={all} onClick={()=>{pairs(true);search('');show(24)}}>All pairs</button>
    <button aria-label="Random pair" title="Random pair" onClick={()=>{const a=items[Math.floor(Math.random()*items.length)],rest=items.filter(s=>s.id!==a.id);choose(fresh(a.id,rest[Math.floor(Math.random()*rest.length)].id))}}><Shuffle/></button>
   </div>
   <label><Search/><input type="search" aria-label={all?'Search pairs':'Search sources'} placeholder={all?'Search either site or both':'Search the archive'} value={term} onChange={e=>{search(e.target.value);show(24)}}/><output>{count.toLocaleString('en-US')}</output></label>
   <div className="edResults" key={term+String(all)}>
    {all?results.slice(0,limit).map(({a,b,titles})=><button key={a.id+b.id} onClick={()=>choose(fresh(a.id,b.id))}><Mini s={a}/><Mini s={b}/><span>{a.name} × {b.name}<small>{titles.join(' · ')}</small></span></button>)
    :filtered.slice(0,limit).map(s=><button key={s.id} onClick={()=>select(s)}><Mini s={s}/><span>{s.name}<small>{s.method}</small></span>{session.ids.includes(s.id)&&(session.ids[slot===1?1:0]===s.id?<Check/>:<ArrowLeftRight/>)}</button>)}
    {!count&&<p>No matches. Try a different name.</p>}
    {count>limit&&<button className="edMore" onClick={()=>show(limit+48)}>Show more</button>}
   </div>
  </div>
 </dialog>
}
function Original({frame,id,edition,at,ready,select,n}:{n:number,select:(n:number)=>void,frame:React.RefObject<HTMLIFrameElement|null>,id:string,edition:string,at:number,ready:(v:boolean)=>void}){
 const [url]=useState(()=>'/editions/mix.html?embed=1&pair='+id+'&edition='+edition+'&mix='+at+'&play='+at+'&study='+n)
 const onChange=useRef(select);onChange.current=select
 const [loaded,load]=useState(false),[error,warn]=useState(false)
 useEffect(()=>{
  ready(false)
  let win:Window|null=null
  const listener=(e:Event)=>onChange.current((e as CustomEvent).detail)
  let tries=0
  const check=()=>{
   const doc=frame.current?.contentDocument
   if(doc?.getElementById('s1')?.oninput&&doc.getElementById('export')?.onclick){win=frame.current?.contentWindow||null;win?.addEventListener('study',listener);load(true);ready(true);clearInterval(timer)}
   else if(++tries>300){warn(true);clearInterval(timer)}
  }
  const timer=setInterval(check,50)
  check()
  return ()=>{win?.removeEventListener('study',listener);clearInterval(timer)}
 },[])
 useEffect(()=>{
  const el=frame.current?.contentDocument?.getElementById('s1') as HTMLInputElement|null
  if(loaded&&el&&el.valueAsNumber!==at){el.value=String(at);el.dispatchEvent(new Event('input',{bubbles:true}))}
 },[loaded,at])
 if(error)return <div className="edError">This edition couldn’t load. <button onClick={()=>location.reload()}>Retry</button></div>
 return <iframe ref={frame} title={id+' interactive hero'} src={url} allow="autoplay"/>
}
export function Editions(props:Props&{session:Session,set:(s:Session)=>void,compose:()=>void}){
 const {session,set,items,close,project,update,notify}=props
 const {ids,at,alt,n,x}=session
 const link=useRef('')
 const [slot,choose]=useState(-1),[ready,loaded]=useState(false)
 const root=useRef<HTMLDivElement>(null),frame=useRef<HTMLIFrameElement>(null)
 const pair=ids.map(id=>items.find(s=>s.id===id)!)
 const [a,b]=pair,key=pairKey(a,b),original=lookup[key],id=special[key]?.[2]
 const edition=original?.[alt?2:1]||(alt?'2':'1')
 const p=useMemo(()=>plan(a,b,at,alt,scores),[a,b,at,alt])
 const source=at===0?a:at===100?b:undefined
 const publishable=pair.every(s=>s.group!=='Added'&&idsOf(s))
 useEffect(()=>{
  const node=root.current!,was=document.activeElement as HTMLElement
  const siblings=Array.from(node.parentElement!.children).filter(el=>el!==node&&!el.classList.contains('notices')&&el instanceof HTMLElement&&!el.inert) as HTMLElement[]
  siblings.forEach(el=>el.inert=true);node.focus()
  return ()=>{siblings.forEach(el=>el.inert=false);was?.focus({preventScroll:true})}
 },[])
 useEffect(()=>{
  const u=new URLSearchParams({mix:'pair'})
  if(publishable){
   u.set('pair',ids.join('-'));u.set('edition',edition);u.set('at',String(at))
   if(n)u.set('study',String(n))
   if(!original&&x!==.5)u.set('position',x.toFixed(3))
  }
  link.current=location.origin+'/?'+u
  const timer=window.setTimeout(()=>history.replaceState(history.state,'','/?'+u),x===.5?0:110)
  return ()=>clearTimeout(timer)
 },[ids,at,edition,n,x,publishable])
 function markdown(){
  const win=frame.current?.contentWindow as (Window&{editionMarkdown?:()=>string})|null
  const brief=original?win?.editionMarkdown?.():description(p,n,x,source)
  return brief&&publishable&&link.current?brief+'\n\n[Open this mix in Motif]('+link.current+')\n':brief
 }
 function download(){
  const text=markdown()
  if(!text){notify('This edition is still loading');return}
  blobOut(new Blob([text],{type:'text/markdown;charset=utf-8'}),'design.md')
 }
 function save(){
  update({...project,takes:pair.map(s=>project.takes.find(t=>t.id===s.id)||{id:s.id,role:s.topic,notes:s.use}),edition:{ids,alt,n,x,markdown:markdown()},mix:{...project.mix,weights:{[a.id]:100-at,[b.id]:at}}})
  notify('Pair and influence saved to brief')
 }
 return <div className="edRoot" ref={root} role="dialog" aria-modal="true" aria-label="Motif Mix" tabIndex={-1} onKeyDown={e=>{if(e.key==='Escape'&&slot<0)close()}}>
  <header className="edTop"><div className="edHome">
   <button aria-label="Back to Motif" title="Back to Motif" onClick={close}><ArrowLeft/></button>
   <b><Blend/>Mix</b><button className="edCompose" title="Open these sources in Compose" onClick={props.compose}>Compose</button>
  </div>
  <div className="edChannels">{pair.map((s,i)=>{
   const value=i?at:100-at
   return <div key={i}><button onClick={()=>choose(i)} aria-haspopup="dialog" title={'Change '+s.name+' or choose another edition'}><Mini s={s}/><span>{s.name}</span><ChevronDown/></button><output>{value}%</output>
    <input type="range" aria-label={s.name+' influence'} aria-valuetext={value+'%'} min={0} max={100} step={10} value={value} style={{'--fill':value+'%'} as React.CSSProperties} onChange={e=>set({...session,at:i?e.target.valueAsNumber:100-e.target.valueAsNumber})}/></div>
  })}</div>
  <div className="edActions">
   <button aria-label="All pairs" title="All pairs and editions" onClick={()=>choose(2)}><Layers/></button>
   <button aria-label="Save pair to brief" title="Save pair to brief" disabled={!!original&&!ready} onClick={save}><Bookmark/></button>
   {publishable&&<button aria-label="Copy mix link" title="Copy mix link" onClick={async()=>{try{await navigator.clipboard.writeText(link.current||location.href);notify('Mix link copied')}catch{notify('Copy the link from your address bar')}}}><Link2/></button>}
   <button className="edDownload" aria-label="Download design.md" disabled={!!original&&!ready} onClick={download}><Download/><span>design.md</span></button>
  </div></header>
  {original?<Original n={n} select={n=>set({...session,n})} key={id+edition} id={id} frame={frame} ready={loaded} edition={edition} at={idsOf(a)===original[0]?at:100-at}/>:<Hero p={p} n={n} x={x} source={source} focus={n=>set({...session,n})} wind={x=>set({...session,x})}/>}
  {slot>=0&&<Picker pair={pair} slot={slot} items={items} session={session} set={set} dismiss={()=>choose(-1)}/>}
 </div>
}
