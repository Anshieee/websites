"use client"
import React,{useLayoutEffect,useMemo,useRef,useState} from 'react'
import {Columns2,Blend,ChevronDown,RotateCcw,Shuffle,Undo2} from 'lucide-react'
import {Cover,GalleryProps} from './art'
import {score} from './score'
import {profile} from './design'
import {Site} from './model'
import {clamp,hsl,pigment,related,matchPalette} from './traits'
const axes=['Movement','Lightness','Colour','Type size','Corners','Space','Type weight','Image area']
const poles=[['Still','Kinetic'],['Dark','Light'],['Muted','Vivid'],['Quiet type','Loud type'],['Sharp','Round'],['Dense','Airy'],['Thin','Heavy'],['Type led','Image led']]
function value(s:Site,axis:number){
 const a=profile(s),d=score(s)
 return clamp([(a[7]-18)/78,hsl(s.palette[+a[3][0]]).l,pigment(s).c,(a[4]-82)/38,a[6]/30,(a[5]-3)/5,(d.weight-100)/800,d.art[2]*d.art[3]/10000][axis])
}
function Send({opt,picks}:{opt:GalleryProps,picks:Site[]}){
 return <button className="solid" disabled={picks.length<2} onClick={()=>opt.pair(picks[0],picks[1],...picks.slice(2))}><Blend/>Mix {picks.length} sites</button>
}
type RouteProps=GalleryProps&{anchor:Site,focus:(s:Site)=>void}
export function Plot(opt:RouteProps&{compare:(a:Site,b:Site)=>void}){
 const [pinned,pin]=useState(true)
 const [x,X]=useState(0),[y,Y]=useState(1),[aim,move]=useState([.68,.32])
 const [sz,size]=useState([0,0]),[hot,peek]=useState(''),ref=useRef<HTMLDivElement>(null)
 const [w,h]=sz,phone=w<640
 useLayoutEffect(()=>{
  const ro=new ResizeObserver(([r])=>size([r.contentRect.width,r.contentRect.height]))
  ro.observe(ref.current!);return ()=>ro.disconnect()
 },[])
 const count=opt.sites.length
 const width=Math.min(phone?63:144,Math.max(23,Math.sqrt(w*h/count)*.64))
 const inset=width*.73
 const plot=useMemo(()=>{
  const raw=opt.sites.map(s=>({site:s,u:value(s,x),v:1-value(s,y)}))
  const pts=raw.map(({u,v,site})=>({site,x:inset+u*(w-2*inset),y:inset*.75+v*(h-1.5*inset)}))
  // Relax collisions in screen space without changing the underlying scores.
  for(let pass=0;pass<30;pass++)for(let i=0;i<pts.length;i++){
   const a=pts[i]
   for(let j=0;j<i;j++){
    const b=pts[j],dx=a.x-b.x,dy=a.y-b.y
    const ox=width*1.12-Math.abs(dx),oy=width*.78-Math.abs(dy)
    if(ox<=0||oy<=0)continue
    if(ox<oy){const k=(dx>=0?1:-1)*ox*.5;a.x+=k;b.x-=k}
    else{const k=(dy>=0?1:-1)*oy*.5;a.y+=k;b.y-=k}
   }
   a.x=clamp(a.x,width*.51,w-width*.51);a.y=clamp(a.y,width*.35,h-width*.35)
  }
  return pts
 },[w,h,x,y,opt.sites,width])
 const point=pinned?plot.find(p=>p.site===opt.anchor):undefined
 const ax=point?.x??aim[0]*w,ay=point?.y??aim[1]*h
 const near=useMemo(()=>plot.slice().sort((a,b)=>Math.hypot(a.x-ax,a.y-ay)-Math.hypot(b.x-ax,b.y-ay)).slice(0,3),[plot,ax,ay])
 const picks=near.map(v=>v.site)
 React.useEffect(()=>{
  if(!pinned&&w&&h&&picks[0]!==opt.anchor)opt.focus(picks[0])
 },[pinned,picks[0],w,h])
 function pointAt(coords:number[]){pin(false);move(coords)}
 function pointer(e:React.PointerEvent<HTMLDivElement>){
  const box=e.currentTarget.getBoundingClientRect()
  pointAt([clamp((e.clientX-box.left)/w),clamp((e.clientY-box.top)/h)])
 }
 function axis(n:number,f:(v:number)=>void,label:string){
  return <label>{axes[n]}<ChevronDown/><select aria-label={label} value={n} onChange={e=>f(+e.target.value)}>{axes.map((a,i)=><option key={a} value={i} disabled={i===(label==='Horizontal axis'?y:x)}>{a}</option>)}</select></label>
 }
 return <div className="plRoot">
  <div className="plTools">{axis(x,X,'Horizontal axis')}<span>×</span>{axis(y,Y,'Vertical axis')}
   <button onClick={()=>pointAt([Math.random()*.88+.06,Math.random()*.88+.06])} title="Jump to a new point" aria-label="Random position"><Shuffle/></button>
  </div>
  <div className="plField" ref={ref} onPointerDown={e=>{if(e.button===0){e.currentTarget.setPointerCapture(e.pointerId);pointer(e)}}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))pointer(e)}}>
   <div className="plPoles"><span>{poles[x][0]}</span><span>{poles[x][1]}</span><span>{poles[y][0]}</span><span>{poles[y][1]}</span></div>
   <svg width={w} height={h}>
    <path d={'M0 '+ay+'H'+w+' M'+ax+' 0V'+h} stroke="#fc512c" strokeDasharray="3 5" opacity=".7"/>
    {near.map((a,i)=><line key={i} x1={ax} y1={ay} x2={a.x} y2={a.y} stroke="#fb552a" strokeWidth="1.6"/>)}
    {[.9,1.45,2].map(k=><circle key={k} cx={ax} cy={ay} r={width*k} stroke="#fc552e" opacity={.35/k} fill="none"/>)}
   </svg>
   {!!w&&plot.map(({site:s,x,y})=><button key={s.id} style={{left:x,top:y,width}} className={'plTile'+(hot===s.id?' hot':'')} title={s.name} aria-pressed={picks.includes(s)} aria-label={'Centre on '+s.name}
     onPointerEnter={e=>{if(e.pointerType==='mouse')peek(s.id)}} onPointerLeave={()=>peek('')}
     onClick={e=>{if(e.detail===0)pointAt([x/w,y/h])}}><Cover s={s} compact/></button>)}
   <button className="plAim" aria-label="Move target with arrow keys" style={{left:ax,top:ay}} onKeyDown={e=>{
    const i=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].indexOf(e.key)
    if(i>=0){e.preventDefault();pointAt([clamp(ax/w+[-.05,0,.05,0][i]),clamp(ay/h+[0,-.05,0,.05][i])])}
   }}/>
  </div>
  <div className="plTray"><span>Drag to find neighbours</span>
   {picks.map(s=><button key={s.id} className="plItem" title={s.name} aria-label={'Explore '+s.name} onClick={e=>opt.open(s,e.currentTarget,opt.sites)} onMouseEnter={()=>peek(s.id)} onMouseLeave={()=>peek('')}><span className="art"><Cover s={s} compact/></span><b>{s.name}<small>{s.method||s.topic}</small></b></button>)}
   {picks.length>1&&<button className="bare atCompare" title={'Compare '+picks[0].name+' with '+picks[1].name} aria-label="Compare nearest pair" onClick={()=>opt.compare(picks[0],picks[1])}><Columns2/></button>}
   <Send picks={picks} opt={opt}/>
  </div>
 </div>
}
export function Trail(opt:RouteProps){
 const [road,travel]=useState<Site[]>([opt.anchor]),[index,reroute]=useState(0)
 const start=road.at(-1)!,remaining=opt.sites.filter(s=>!road.includes(s))
 React.useEffect(()=>{if(start!==opt.anchor)opt.focus(start)},[start])
 const used=new Set<string>()
 const recommendations=[
  ['Colour',matchPalette(remaining,pigment(start).hex)],
  ['Technique',related(start,remaining).sort((a,b)=>Number(b.topic===start.topic)-Number(a.topic===start.topic))],
  ['Contrast',related(start,remaining,true)]
 ] as const
 const next=recommendations.map(([label,options])=>{
  const list=options.filter(s=>!used.has(s.id)),s=list[index%list.length]
  if(!s)return null
  used.add(s.id);return {label,s}
 })
 return <div className="trRoot">
  <div className="trHistory">
   <button title="Start somewhere else" aria-label="New trail" onClick={()=>{travel([opt.sites[(opt.sites.indexOf(start)+Math.max(1,Math.floor(Math.random()*opt.sites.length)))%opt.sites.length]]);reroute(0)}}><RotateCcw/></button>
   {road.map((s,i)=><button key={s.id} className="art" aria-label={'Return to '+s.name} aria-pressed={i===road.length-1} onClick={()=>{travel(road.slice(0,i+1));reroute(0)}}><Cover s={s} compact/></button>)}
   <button aria-label="Back one step" disabled={road.length<2} onClick={()=>travel(road.slice(0,-1))}><Undo2/></button>
  </div>
  <div className="trBody">
   <div className="trFeature">
    <button className="art" aria-label={'Explore '+start.name} onClick={e=>opt.open(start,e.currentTarget,opt.sites)}><Cover s={start}/></button>
    <strong>{start.name}</strong>
    <div>{start.method||start.topic} · {start.idea}</div>
    <p>{start.use}</p>
   </div>
   <div className="trBranches">
    {road.length>=6||!remaining.length?<div><h2>Trail complete</h2><p>Mix these references or step back to try a different direction.</p></div>:<>
     <div><strong>Follow a connection</strong><button title="Other connections" aria-label="Other connections" disabled={remaining.length<2} onClick={()=>reroute(index+1)}><Shuffle/></button></div>
     {next.map(item=>item&&<button key={item.s.id} className="trStep" onClick={()=>{travel([...road,item.s]);reroute(0)}}>
      <span className="art"><Cover s={item.s} compact/></span>
      <span><small>{item.label}</small><strong>{item.s.name}</strong><span>{item.s.method||item.s.topic}</span></span>
      <span className="trColours">{item.s.palette.map((k,i)=><i style={{background:k}} key={i}/>)}</span>
     </button>)}
    </>}
   </div>
  </div>
  <div className="trFoot"><span>{road.length} / 6</span>{road.length>1?<Send picks={road} opt={opt}/>:<span>Choose the next site to start a mix</span>}</div>
 </div>
}
