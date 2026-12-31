"use client"
import React,{useRef,useState,useEffect,useLayoutEffect} from 'react'
import {Aperture,Blend,Check,Plus,X,ChevronLeft,ChevronRight,Pencil,Maximize2,Minus,Grid2X2} from 'lucide-react'
import {Cover, Mark} from './art'
import {Site,Lib,number,initial} from './model'
import frames from './frames.json'
import mattes from './mattes.json'
import {wallOrder} from './wall'
import {MatchChooser} from './focus'

type Info={s:Site,mix:(source:Site,second?:Site)=>void,atlas:(s:Site)=>void,mode:string,lib:Lib,list:Site[],included:boolean,select:(s:Site)=>void,close:()=>void,show:(s:Site)=>void,edit:()=>void,filter:(t:string,m:string)=>void,source:HTMLElement|null,brief:()=>void}
type Point={x:number,y:number}
const reduce=()=>window.matchMedia('(prefers-reduced-motion:reduce)').matches
const fit=(v:number,a:number,b:number)=>Math.min(Math.max(a,b),Math.max(a,v))
const travel='cubic-bezier(.18,.83,.14,1)'
function contrast(hex:string){
 const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
 return .299*r+.587*g+.114*b>150?'#111':'white'
}
function photoTween(a:DOMRect,b:DOMRect){
 return 'translate3d('+(a.x+a.width/2-b.x-b.width/2)+'px,'+(a.y+a.height/2-b.y-b.height/2)+'px,0) scale('+(a.width/b.width)+','+(a.height/b.height)+')'
}
function Study({s}:{s:Site}){
 const [bg,,accent]=s.palette
 return <div className={'typeStudy study'+s.topic} style={{backgroundColor:bg,color:contrast(bg)}}>
  <div className="specimen" aria-hidden>
   {s.topic==='Typography'?<span>Aa</span>:<svg viewBox="-120 -120 240 240">
    {Array.from({length:28},(_,i)=>{
     const u=i/27
     if(s.topic==='Depth')return <rect x={-102+u*103} y={-102+u*50} width={204-u*174} height={204-u*174} key={i}/>
     if(s.topic==='Space')return <path key={i} d={'M'+(-110+220*u)+' -110L'+(-110+220*Math.pow(u,1.8))+' 110M-110 '+(-110+220*u)+'H110'}/>
     if(s.topic==='Colour')return <circle key={i} cx={35*Math.sin(u*4)} cy={35*Math.cos(u*4)} r={67-u*38} stroke={i%2?accent:'currentColor'} strokeWidth="3"/>
     return <ellipse key={i} cx={s.topic==='Motion'?(-61+u*122):0} rx={s.topic==='Motion'?34:32} ry={s.topic==='Motion'?80:105} transform={'rotate('+(s.topic==='Motion'?u*54:u*180)+')'}/>
    })}
   </svg>}
  </div>
  <span>{s.topic}</span><span>{s.idea}</span>
 </div>
}
export function Detail({s,mix,atlas,mode,lib,list,included,select,close,show,edit,filter,source,brief}:Info){
 const collection=list.some(x=>x.id===s.id)?list:lib.items
 const records=React.useMemo(()=>mode==='Wall'?wallOrder(collection):collection,[mode,collection])
 const idx=records.findIndex(x=>x.id===s.id)
 const related=lib.items.filter(a=>a.id!==s.id&&(a.topic===s.topic||a.idea===s.idea||a.also===s.topic||s.also===a.topic))
  .sort((a,b)=>Number(b.group===s.group)-Number(a.group===s.group)||Number(b.topic===s.topic)-Number(a.topic===s.topic)).slice(0,3)
 const seed=initial.items.find(a=>a.id===s.id&&a.url===s.url&&(a.cover===s.cover||s.credit==='Illustrated study'))
 const extras=seed?(frames as Record<string,string[]>)[s.id]||[]:[]
 const picked=source?.dataset.preview
 const lead=picked&&extras.includes(picked)?picked:s.cover
 const other=lead===s.cover?extras:[s.cover,...extras.filter(x=>x!==lead)]
 const view=useRef<HTMLDivElement>(null),board=useRef<HTMLDivElement>(null),paper=useRef<HTMLElement>(null)
 const read=useRef<HTMLButtonElement>(null),cursor=useRef<HTMLDivElement>(null),preview=useRef<HTMLButtonElement>(null)
 const [pickingMix,pickMix]=useState(false)
 const [notes,setNotes]=useState(false)
 const [zoom,setZoom]=useState<null|string>(null),[copied,copy]=useState('')
 const last=useRef({id:s.id,source}),closing=useRef(false),dir=useRef(0),wheelAt=useRef(0)
 const place=useRef<Point|null>(null)
 const touch=useRef<{x:number,y:number,d:number}|null>(null)
 const zoomFrom=useRef<HTMLElement|null>(null)
 const timer=useRef(0)
 function go(next:Site,d=1){
  if(closing.current||next.id===s.id)return
  dir.current=d;place.current=null;setZoom(null);show(next)
 }
 function step(d:number){go(records[(idx+records.length+d)%records.length],d)}
 function returnTile(){
  if(last.current.id===s.id&&last.current.source?.isConnected)return last.current.source
  return [...document.querySelectorAll<HTMLElement>('.wallImage')].find(x=>x.dataset.title===s.name&&!x.parentElement?.inert)
 }
 function exit(){
  if(closing.current)return
  if(zoom!==null){shrink();return}
  if(reduce()){close();return}
  closing.current=true
  const root=view.current!,photo=board.current!.querySelector<HTMLElement>('.leadFrame')!
  const a=returnTile()?.querySelector('.art')?.getBoundingClientRect()
  const b=photo.getBoundingClientRect()
  root.classList.add('depart')
  if(a?.width){
   photo.animate([{transform:'none'},{transform:photoTween(a,b)}],{duration:510,easing:'cubic-bezier(.56,0,.17,1)',fill:'forwards'})
  }else photo.animate([{transform:'none',opacity:1},{transform:'scale(.8)',opacity:0}],{duration:340,fill:'forwards'})
  timer.current=window.setTimeout(close,a?.width?510:350)
 }
 function enlarge(img:string,el:HTMLElement){
  zoomFrom.current=el;setZoom(img)
 }
 function shrink(){
  const el=preview.current?.firstElementChild
  const to=zoomFrom.current
  if(el&&to&&!reduce()){
   const end=photoTween(to.getBoundingClientRect(),el.getBoundingClientRect())
   const layer=preview.current!
   layer.classList.add('shrinking')
   el.animate([{transform:'none'},{transform:end}],{duration:380,easing:travel,fill:'forwards'}).finished.then(()=>{setZoom(null);to.focus({preventScroll:true})}).catch(()=>{})
  }else {setZoom(null);to?.focus({preventScroll:true})}
 }
 useLayoutEffect(()=>{
  if(zoom===null)return
  const el=preview.current!,image=el.firstElementChild as HTMLElement
  el.focus({preventScroll:true})
  if(zoomFrom.current&&!reduce()){
   const from=photoTween(zoomFrom.current.getBoundingClientRect(),image.getBoundingClientRect())
   image.animate([{transform:from},{transform:'none'}],{duration:590,easing:travel})
  }
 },[zoom])
 useLayoutEffect(()=>{
  const root=view.current!,mosaic=board.current!
  root.focus({preventScroll:true})
  if(reduce())return
  const a=source?.querySelector('.art')?.getBoundingClientRect()
  const reverse=dir.current<0
  const total=mosaic.children.length
  const durations:Animation[]=[]
  for(const [i,cell] of [...mosaic.querySelectorAll<HTMLElement>('.piece')].entries()){
   const b=cell.getBoundingClientRect()
   const main=i===0&&a?.width
   const from=main?photoTween(a,b):dir.current?'translateY('+(reverse?-1:1)*(40+i*5)+'vh) rotateX('+(reverse?11:-11)+'deg)':'translate3d('+((a?a.x+a.width/2:innerWidth/2)-b.x-b.width/2)*.78+'px,'+((a?a.y+a.height/2:innerHeight/2)-b.y-b.height/2)*.78+'px,0) scale(.31) rotateX(15deg)'
   durations.push(cell.animate([{transform:from,opacity:main?1:0},{transform:'none',opacity:1}],{duration:dir.current?570:760,delay:dir.current?(reverse?total-1-i:i)*21:i?90+i*34:0,easing:travel,fill:'backwards'}))
  }
  return ()=>{durations.forEach(a=>a.cancel())}
 },[s.id])
 useEffect(()=>{
  const target=last.current.source
  return ()=>{clearTimeout(timer.current);target?.focus({preventScroll:true})}
 },[])
 function toggle(at?:Point){
  place.current=notes?null:at||null
  setNotes(!notes)
 }
 useLayoutEffect(()=>{
  const box=paper.current,root=view.current!,mosaic=board.current!,tag=cursor.current!
  let raf=0,px=0,py=0,x=0,y=0,tx=0,ty=0,tagX=0,tagY=0,t=0
  let baseX=0,baseY=0,inside=false
  function position(){
   if(!box)return
   const w=root.clientWidth,h=root.clientHeight,bw=box.offsetWidth,bh=box.offsetHeight
   const pt=place.current
   baseX=fit(pt?(pt.x+bw+30<w?pt.x+15:pt.x-bw-15):w*.69-bw*.5,22,w-bw-22)
   baseY=fit(pt?pt.y-bh*.55:(h-bh)*.47,70,h-bh-65)
   box.style.left=baseX+'px';box.style.top=baseY+'px'
  }
  position()
  const observer=new ResizeObserver(position)
  if(box)observer.observe(box)
  function render(now:number){
   const dt=t?fit(now-t,1,48):16;t=now
   const f=1-Math.exp(-dt/105),k=1-Math.exp(-dt/67)
   x+=(px-x)*f;y+=(py-y)*f
   tagX+=(tx-tagX)*k;tagY+=(ty-tagY)*k
   // Let the label trail the pointer. Hold the reading surface still over its controls.
   if(box&&!inside)box.style.transform='perspective(1100px) translate3d('+(x*12)+'px,'+(y*10)+'px,0) rotateY('+(x*5.8+(px-x)*3)+'deg) rotateX('+(-y*4.8)+'deg) rotateZ('+(x*.86)+'deg)'
   tag.style.transform='translate3d('+tagX+'px,'+tagY+'px,0) rotate('+fit((tx-tagX)*.048,-6,6)+'deg)'
   mosaic.style.setProperty('--mx',String(x));mosaic.style.setProperty('--my',String(y))
   if(Math.abs(px-x)+Math.abs(py-y)>.001||Math.abs(tx-tagX)+Math.abs(ty-tagY)>.25)raf=requestAnimationFrame(render)
   else {raf=0;t=0}
  }
  function move(e:PointerEvent){
   if(e.pointerType!=='mouse'||reduce()||closing.current||zoom!==null)return
   const target=e.target as HTMLElement
   const button=target.closest('.surface')
   tag.style.opacity=button&&!notes?'1':'0'
   const w=root.clientWidth,h=root.clientHeight
   inside=!!box?.contains(target)
   px=e.clientX/w*2-1;py=e.clientY/h*2-1
   tx=fit(e.clientX+16,12,w-tag.offsetWidth-14);ty=fit(e.clientY+16,8,h-54)
   if(!tagX){tagX=tx;tagY=ty}
   if(!raf)raf=requestAnimationFrame(render)
  }
  function leave(){tag.style.opacity='0';px=py=0;inside=false;if(!raf)raf=requestAnimationFrame(render)}
  root.addEventListener('pointermove',move);root.addEventListener('pointerleave',leave)
  window.addEventListener('resize',position)
  return ()=>{observer.disconnect();cancelAnimationFrame(raf);root.removeEventListener('pointermove',move);root.removeEventListener('pointerleave',leave);tag.style.opacity='0';window.removeEventListener('resize',position)}
 },[notes,s.id,zoom])
 useEffect(()=>{
  if(pickingMix)return
  function key(e:KeyboardEvent){
   if(e.key==='Escape'||(e.key==='-'&&!e.ctrlKey&&!e.metaKey)){e.preventDefault();exit();return}
   if(zoom!==null){if(e.key==='Tab')e.preventDefault();return}
   if(e.key==='ArrowLeft')step(-1)
   if(e.key==='ArrowRight')step(1)
   if(e.key==='i')toggle()
   if(e.key==='Tab'){
    const root=view.current!,items=[...root.querySelectorAll<HTMLElement>('a,button:not([disabled])')].filter(b=>b.offsetWidth>0)
    const a=items[0],b=items[items.length-1]
    if(e.shiftKey&&(document.activeElement===a||document.activeElement===root)){e.preventDefault();b.focus()}
    else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus()}
   }
  }
  function wheel(e:WheelEvent){
   if((e.target as HTMLElement).closest('.notePaper')&&!e.ctrlKey)return
   e.preventDefault()
   if(e.ctrlKey||e.metaKey||e.altKey){
    if(e.deltaY>1)exit()
    return
   }
   if(zoom!==null||Date.now()-wheelAt.current<710||Math.abs(e.deltaY)+Math.abs(e.deltaX)<6)return
   const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
   wheelAt.current=Date.now()
   step(d>0?1:-1)
  }
  const root=view.current!
  root.addEventListener('wheel',wheel,{passive:false});window.addEventListener('keydown',key)
  return ()=>{root.removeEventListener('wheel',wheel);window.removeEventListener('keydown',key)}
 })
 function touchStart(e:React.TouchEvent){
  if(pickingMix||(e.target as HTMLElement).closest('.notePaper'))return
  const [a,b]=Array.from(e.touches)
  touch.current={x:a.clientX,y:a.clientY,d:b?Math.hypot(b.clientX-a.clientX,b.clientY-a.clientY):0}
 }
 function touchMove(e:React.TouchEvent){
  const p=touch.current
  if(!p?.d||e.touches.length<2)return
  const [a,b]=Array.from(e.touches)
  if(Math.hypot(b.clientX-a.clientX,b.clientY-a.clientY)<p.d*.8){touch.current=null;exit()}
 }
 function touchEnd(e:React.TouchEvent){
  const p=touch.current;touch.current=null
  if(!p||p.d||zoom!==null)return
  const a=e.changedTouches[0],dx=a.clientX-p.x,dy=a.clientY-p.y
  if(Math.max(Math.abs(dx),Math.abs(dy))>55)step((Math.abs(dx)>Math.abs(dy)?dx:dy)<0?1:-1)
 }
 async function swatch(hex:string){
  try{await navigator.clipboard.writeText(hex);copy(hex);window.setTimeout(()=>copy(''),1350)}
  catch{window.prompt('Copy colour',hex)}
 }
 function piece(name:string,img:string,interior?:React.ReactNode){
  const matte=(mattes as Record<string,string>)[img]||'#f2f2f0'
  return <div className={'piece '+name} style={{backgroundColor:matte}}>
   <button className="surface" aria-label={(notes?'Hide':'Show')+' details for '+s.name} onClick={e=>toggle(e.detail?{x:e.clientX,y:e.clientY}:undefined)}>
    {interior||(img?<img draggable="false" alt={s.name+' artwork'} src={img}/>:<Cover s={s}/>)}
   </button>
   {!interior&&<button className="expandFrame" aria-label={'Enlarge '+(name==='leadFrame'?'preview':name==='wideFrame'?'second view':name==='portraitFrame'?'third view':'fourth view')} onClick={e=>enlarge(img,e.currentTarget.parentElement!)}><Maximize2/></button>}
  </div>
 }
 const briefButton=<button className="applySite" onClick={()=>select(s)} aria-pressed={included}>{included?<Check/>:<Plus/>}{included?'In brief':'Add to brief'}</button>
 const closeNotes=()=>{setNotes(false);read.current?.focus({preventScroll:true})}
 return <div ref={view} className="folio" role="dialog" aria-modal="true" aria-label={s.name} tabIndex={-1} onTouchStart={touchStart} onTouchMove={touchMove} onTouchEnd={touchEnd}>
  <div className="folioPaper"/>
  <header className="folioBar">
   <button className="backWall" aria-label={'Back to '+mode} onClick={exit}><Grid2X2/><span>{mode}</span></button>
   <div className="flip">
    <button aria-label="Previous reference" disabled={records.length<2} onClick={()=>step(-1)}><ChevronLeft/></button>
    <h1 key={s.id}>{s.name}</h1>
    <button aria-label="Next reference" disabled={records.length<2} onClick={()=>step(1)}><ChevronRight/></button>
   </div>
   <a href={s.url} target="_blank" rel="noreferrer" className="visit">Visit site</a>
  </header>
  <div className={"mosaic"+(seed&&lead==="/covers/2.jpg"?" portraitLead":seed&&["r14","r15","r17","r20"].includes(s.id)?" landscapeLead":"")} data-id={s.id} data-shots={other.length+1} key={'board/'+s.id} ref={board}>
   {piece('leadFrame',lead)}
   {other[1]&&piece('portraitFrame',other[1])}
   <div className="piece palettePlate">{s.palette.map((v,i)=><button key={i} style={{background:v,color:contrast(v)}} aria-label={'Copy '+v} onClick={()=>swatch(v)}><span>{copied===v?'Copied':v}</span></button>)}</div>
   {other[2]&&piece('cutFrame',other[2])}
   {piece('formFrame','',<Study s={s}/>)}
   {other[0]&&piece('wideFrame',other[0])}
   {other.length<3&&piece('methodFrame','',<div className="methodPlate"><Mark/><strong>{s.method||s.name}</strong></div>)}
  </div>
  <footer className={'folioBar folioFoot'+(mode==='Wall'?' wallFoot':'')}>
   <div className="siteCredit"><span>{number(idx+1)} / {number(records.length)}</span>{s.source?<a target="_blank" rel="noreferrer" href={s.source}>{s.credit}</a>:<span>{s.credit}</span>}</div>
   <button className="toggleNotes" ref={read} aria-expanded={notes} onClick={()=>toggle()}>{notes?<Minus/>:<Plus/>}Details</button>
   {mode==='Wall'?<div className="wallActions">
    {briefButton}
    <button className="wallMix outlined" aria-haspopup="dialog" onClick={()=>pickMix(true)}><Blend/>Add to Mix</button>
   </div>:briefButton}
  </footer>
  <div aria-hidden ref={cursor} className="paperCursor">Details <Plus/></div>
  {notes&&<aside key={'notes/'+s.id} ref={paper} className="notePaper" aria-label="Reference details">
   <div className="noteInner">
    <div className="noteTop"><button onClick={()=>filter(s.topic,'')}>{s.topic}</button><span>/</span><button onClick={()=>filter('',s.idea)}>{s.idea}</button><button className="closePaper" aria-label="Hide details" onClick={closeNotes}><X/></button></div>
    <h2>{s.name}</h2>
    {s.method&&<h3>{s.method}</h3>}{s.why&&<p>{s.why}</p>}
    {s.use&&<><h3>How to use it</h3><p>{s.use}</p></>}
    <div className="noteTools"><button onClick={edit}><Pencil/>Edit site</button>{included?<button onClick={brief}>Open brief</button>:<a target="_blank" rel="noreferrer" href={s.url}>{new URL(s.url).hostname.replace(/^www\./,'')}</a>}</div>
    <div className="seeAlso"><h3>Connections<button className="atStart" onClick={()=>atlas(s)}><Aperture/>Open in Atlas</button></h3>{related.map(a=><button key={a.id} onClick={()=>go(a)}>{a.name}</button>)}</div>
   </div>
  </aside>}
  {pickingMix&&<MatchChooser sites={lib.items} start={s} choose={other=>mix(s,other)} solo={()=>mix(s)} close={()=>pickMix(false)}/>}
  {zoom!==null&&<button className="printViewer" ref={preview} aria-label="Close enlarged preview" onClick={shrink}><span>{zoom?<img alt={s.name} src={zoom} draggable={false}/>:<Cover s={s}/>}</span><i><X/></i></button>}
 </div>
}
