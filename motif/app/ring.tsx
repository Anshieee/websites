"use client"
import React,{useLayoutEffect,useMemo,useRef,useState} from 'react'
import {ArrowUpRight,Blend,Check,ChevronLeft,ChevronRight,Pin,Plus,X,Shuffle} from 'lucide-react'
import {Cover,GalleryProps} from './art'
import {number,Site} from './model'
import {byHue,clamp,related,wrap} from './traits'

// Render a whole photographic print inside one continuous, antialiased
// silhouette. The rim lags behind the spine as the dial accelerates.
function dial(deck:HTMLDivElement,sites:Site[],initial:number,select:(s:Site)=>void){
 const n=sites.length,tau=2*Math.PI,arc=tau/n
 const media=matchMedia('(prefers-reduced-motion:reduce)')
 const ac=new AbortController(),opts={signal:ac.signal}
 let w=0,h=0,r=0,time=0,raf=0,disposed=false,blocked=false
 let target=initial,roll=initial,px=0,py=0,tx=0,ty=0,bend=0,rate=0,hover=-1,last=initial,seek=false
 let pid=-1,ox=0,oy=0,stamp=0,momentum=0,drag=false,horizontal=true
 // The page compositor keeps one decoded texture per print. Each frame
 // updates just the affine transform and which sheet is in front.
 const tiles=sites.map(s=>{
  const sheet=document.createElement('div')
  sheet.style.backgroundColor=s.palette[0]
  if(s.cover){
   const img=new Image()
   img.decoding='async';img.draggable=false;img.alt=''
   img.src=s.cover.startsWith('/covers/')&&s.cover.endsWith('.jpg')?s.cover.replace('/covers/','/thumbs/'):s.cover
   sheet.appendChild(img)
  }else{sheet.style.color=s.palette[1];sheet.textContent=s.name}
  deck.appendChild(sheet);return sheet
 })
 type Hit={i:number,x:number,y:number,vx:number,vy:number,ux:number,uy:number,det:number}
 const hit:Hit[]=[]
 const lift=sites.map(()=>0)
 let lastCard=0
 function wake(){if(!raf&&!disposed&&!blocked&&!document.hidden)raf=requestAnimationFrame(paint)}
 function size(){
  w=deck.clientWidth;h=deck.clientHeight
  r=Math.min(w*.445,h*.53)
  wake()
 }
 function point(e:PointerEvent){
  const box=deck.getBoundingClientRect()
  const x=e.clientX-box.left,y=e.clientY-box.top
  for(let k=hit.length-1;k>=0;k--){
   const a=hit[k],dx=x-a.x,dy=y-a.y
   if(Math.abs(dx*a.uy-dy*a.ux)*2<a.det&&Math.abs(dy*a.vx-dx*a.vy)*2<a.det)return a.i
  }
  return -1
 }
 function paint(now:number){
  raf=0
  if(blocked||disposed||document.hidden){time=0;return}
  const elapsed=time?now-time:16,dt=clamp(elapsed,1,60);time=now
  const reduced=media.matches
  const before=roll
  roll+=(target-roll)*(reduced?1:1-Math.exp(-dt/(drag?58:168)))
  px+=(tx-px)*(1-Math.exp(-dt/146));py+=(ty-py)*(1-Math.exp(-dt/163))
  const speed=(roll-before)*arc/dt
  const force=reduced?0:Math.tanh(speed*410)
  const steps=Math.ceil(dt/8),step=dt/steps*.001
  for(let j=0;j<steps;j++){
   rate+=((force-bend)*252-rate*17)*step
   bend+=rate*step
  }
  if(reduced)px=py=tx=ty=bend=rate=0
  const active=wrap(Math.round(seek?target:roll),n)
  if(Math.abs(roll-target)<.06)seek=false
  if(active!==last&&(seek||now-lastCard>72||Math.abs(target-roll)<.1)){lastCard=now;last=active;select(sites[active])}
  let moving=Math.abs(roll-target)>.00006||Math.abs(tx-px)+Math.abs(ty-py)>.0003||Math.abs(bend)+Math.abs(rate)>.0005
  const tilt=.33+py*.095
  const cards=sites.map((s,i)=>{
   const a=(i-roll)*arc-(n<7?1.04:.65)+px*.112
   const z=Math.cos(a)
   return {s,i,a,z}
  }).sort((a,b)=>a.z-b.z)
  hit.length=0
  const centre=w*.5,base=h*.548
  // Draw from far to near so the physical order is also the click order.
  let order=0
  for(const {i,a,z} of cards){
   const focus=Math.exp(-4.2*Math.pow(Math.sin((i-roll)*arc*.5)/Math.min(.24,arc*.78),2))
   const goal=focus*.8+(hover===i?.072:0)
   lift[i]+=(goal-lift[i])*(reduced?1:1-Math.exp(-dt/125))
   if(Math.abs(lift[i]-goal)>.0004)moving=true
   const pull=lift[i],sin=Math.sin(a),phase=tau*i/n
   const lag=bend*(.31+.045*Math.cos(phase*4))
   const y0=base-r*(.45+.184*pull+Math.abs(bend)*.024)
   const height=r*(.84+.086*z)
   // Fit the moving paper to the average tangents of its four corners.
   function vertex(u:number,v:number){
    const radius=.33+u*(.65+.068*pull)
    const t=a+lag*(.12+.88*u)*(.35+1.18*v-.72*v*v)+.022*pull*v
    const depth=radius*Math.cos(t)
    const x=centre+r*(radius*Math.sin(t)+.037*px*(v-.5))
    const y=y0+v*height+r*(depth*tilt-.06*u*pull+.075*u*bend*Math.sin(phase*3))
    return {x,y}
   }
   const A=vertex(0,0),B=vertex(1,0),C=vertex(1,1),D=vertex(0,1)
   const vx=(B.x-A.x+C.x-D.x)/2,vy=(B.y-A.y+C.y-D.y)/2
   const ux=(D.x-A.x+C.x-B.x)/2,uy=(D.y-A.y+C.y-B.y)/2
   const det=vx*uy-vy*ux
   const style=tiles[i].style
   if(Math.abs(det)<r*1.2){style.transform="scale(0)";continue}
   const x=(A.x+B.x+C.x+D.x)*.25,y=(A.y+B.y+C.y+D.y)*.25
   hit.push({i,x,y,vx,vy,ux,uy,det:Math.abs(det)})
   const sign=det<0?-1:1
   const dx=x-(vx*sign+ux)/2,dy=y-(vy*sign+uy)/2
   const index=String(++order)
   if(style.zIndex!==index)style.zIndex=index
   style.transform='matrix('+vx*sign/240+','+vy*sign/240+','+ux/320+','+uy/320+','+dx+','+dy+') translateZ(0)'
  }
  if(moving)wake()
  else time=0
 }
 function go(i:number){
  hover=-1;seek=true
  target+=wrap(i-target+n/2,n)-n/2
  wake()
 }
 function turn(step:number){go(Math.round(target)+step)}
 function down(e:PointerEvent){
  if(e.button!==0||pid>=0)return
  pid=e.pointerId;ox=e.clientX;oy=e.clientY;stamp=e.timeStamp;drag=false;momentum=0
  seek=false;target=roll;deck.setPointerCapture(pid)
 }
 function move(e:PointerEvent){
  if(pid<0){
   if(e.pointerType==='touch')return
   const box=deck.getBoundingClientRect()
   tx=clamp((e.clientX-box.left)/w*2-1,-1,1);ty=clamp((e.clientY-box.top)/h*2-1,-1,1)
   hover=point(e);deck.style.cursor=hover<0?'grab':'pointer'
   wake();return
  }
  if(e.pointerId!==pid)return
  const dx=e.clientX-ox,dy=e.clientY-oy
  if(!drag){
   if(Math.hypot(dx,dy)<(e.pointerType==='mouse'?1.5:4))return
   drag=true;hover=-1;horizontal=Math.abs(dx)>Math.abs(dy);deck.style.cursor='grabbing'
  }
  const delta=(horizontal?-dx:dy)/Math.max(32,arc*r)
  target+=delta
  momentum=.67*momentum+.33*delta/Math.max(12,e.timeStamp-stamp)
  stamp=e.timeStamp;ox=e.clientX;oy=e.clientY;wake()
 }
 function up(e:PointerEvent){
  if(pid!==e.pointerId)return
  pid=-1;deck.style.cursor='grab'
  if(!drag&&e.type==='pointerup'){
   const i=point(e);if(i!==-1)go(i)
  }else if(drag&&!media.matches&&e.type==='pointerup'&&e.timeStamp-stamp<100)target+=clamp(momentum*134,-n*.24,n*.24)
  drag=false;wake()
 }
 function wheel(e:WheelEvent){
  if(e.ctrlKey||e.metaKey||pid>=0||n===1)return
  e.preventDefault();hover=-1;seek=false
  const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
  target+=clamp(delta*(e.deltaMode===1?17:1)/96,-4,4);wake()
 }
 function lock(){blocked=!!document.querySelector('[aria-modal=true],.fly');if(!blocked)wake()}
 function key(e:KeyboardEvent){
  if(blocked||e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test((e.target as HTMLElement).tagName))return
  if(e.key.startsWith('Arrow')){e.preventDefault();turn(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)}
 }
 const resize=new ResizeObserver(size);resize.observe(deck)
 const modal=new MutationObserver(lock);modal.observe(deck.closest('main')!,{childList:true})
 window.addEventListener('keydown',key,opts)
 document.addEventListener('visibilitychange',wake,opts)
 deck.addEventListener('pointerdown',down,opts);deck.addEventListener('pointermove',move,opts)
 deck.addEventListener('pointerleave',()=>{hover=-1;tx=ty=0;wake()},opts)
 for(const event of ['pointerup','pointercancel','lostpointercapture'] as const)deck.addEventListener(event,up,opts)
 deck.addEventListener('wheel',wheel,{...opts,passive:false})
 select(sites[initial]);size();lock()
 return {go,turn,dispose(){disposed=true;resize.disconnect();modal.disconnect();ac.abort();cancelAnimationFrame(raf);deck.replaceChildren()}}
}

export function Ring(opt:GalleryProps){
 const [order,sort]=useState('Archive'),[focus,select]=useState(opt.sites[0]),[pin,hold]=useState<Site|null>(null)
 const deck=useRef<HTMLDivElement>(null),control=useRef<ReturnType<typeof dial>|null>(null)
 const sites=useMemo(()=>order==='Archive'?opt.sites:[...opt.sites].sort(order==='Hue'?byHue:(a,b)=>a.topic.localeCompare(b.topic)),[order,opt.sites])
 useLayoutEffect(()=>{
  const c=dial(deck.current!,sites,Math.max(0,sites.findIndex(x=>x.id===focus.id)),select);control.current=c
  return ()=>c.dispose()
 },[sites])
 const s=sites.find(x=>x.id===focus.id)||sites[0]
 const pinned=pin&&sites.find(x=>x.id===pin.id)
 function jump(site:Site){control.current?.go(sites.indexOf(site))}
 function card(item:Site,fixed=false){
  return <div className="rdCard">
   <button className="rdPhoto" aria-label={'Explore '+item.name} onClick={e=>opt.open(item,e.currentTarget,sites)}><span className="art"><Cover s={item}/></span></button>
   <div className="rdName"><button onClick={e=>opt.open(item,e.currentTarget,sites)}>{item.name} <ArrowUpRight/></button>
   {fixed?<button className="bare" aria-label="Unpin" onClick={()=>hold(null)}><X/></button>:<button className="bare" aria-label="Add or remove from brief" aria-pressed={opt.selected.includes(item.id)} onClick={()=>opt.toggle(item)}>{opt.selected.includes(item.id)?<Check/>:<Plus/>}</button>}</div>
   <div className="rdMethod"><span>{item.method||item.topic}</span><span className="rdSwatches">{item.palette.map((p,i)=><i key={i} title={p} style={{background:p}}/>)}</span></div>
   {!pinned&&<p>{item.why||item.use}</p>}
  </div>
 }
 return <>
  <div className={'stage rdStage'+(pinned?' comparing':'')}>
   <div className="rdWheel">
    <div className="rdDeck" role="img" ref={deck} aria-label="Drag or scroll to browse, click a card to focus it"/>
    <div className="rdStep"><button className="bare" aria-label="Previous site" onClick={()=>control.current?.turn(-1)}><ChevronLeft/></button>
    <span>{number(sites.indexOf(s)+1)} <small>/ {number(sites.length)}</small></span><button className="bare" aria-label="Next site" onClick={()=>control.current?.turn(1)}><ChevronRight/></button></div>
   </div>
   <div className="rdStudy"><div className="rdGrid">{pinned&&card(pinned,true)}{card(s)}</div>
    {sites.length>1&&<div className="rdActions">{pinned?<><button className="solid" disabled={pinned===s} onClick={()=>opt.pair(pinned,s)}><Blend/>Mix pair</button>
    <button className="outlined" onClick={()=>{const list=related(pinned,sites);jump(list[(list.indexOf(s)+1)%list.length])}}>Similar</button></>:<button className="solid" onClick={()=>{hold(s);jump(related(s,sites)[0])}}><Pin/>Pin to compare</button>}
    <button className="rdOther" onClick={()=>{const list=related(pinned||s,sites,true);jump(list[(list.indexOf(s)+1)%list.length])}}><Shuffle/>Contrast</button></div>}
   </div>
  </div>
  <div className="corner leftside rdSort">{['Archive','Hue','Technique'].map(k=><button key={k} aria-pressed={order===k} onClick={()=>sort(k)}>{k}</button>)}</div>
  <div className="corner rdHint">Drag or scroll</div>
 </>
}
