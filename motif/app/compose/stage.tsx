import React,{useEffect,useRef,useState,useLayoutEffect} from 'react'
import {ChevronLeft,ChevronRight,Play,Square,X,Plus} from 'lucide-react'
import {paint} from './art.mjs'
import {sculpt} from './loom.mjs'
import {sandbox} from './lab.mjs'
import {clamp,pad} from './engine.mjs'
import {box,catalogue,typefaces,type Draft} from './state'
type Props={d:Draft,p:any,paused:boolean,change:(i:number)=>void,arrange:boolean,place:(r:number[],narrow:boolean)=>void}
function fit(text:string,p:any,width:number,height:number,wide:boolean,factor:number){
 const face=Object.hasOwn(typefaces,p.face)?typefaces[p.face]:typefaces.Sans
 const ctx=document.createElement('canvas').getContext('2d')!
 const words=text.trim().split(/\s+/)
 const font=face.stack,weight=face.weight,tracking=face.tracking
 const indent=p.traits.step*.18*width
 function measure(line:string,i=0){
  ctx.font=(i&&['Corm','Lora'].includes(font)?'italic':face.style)+' '+weight+' 100px '+font
  return Math.max(.15,ctx.measureText(line).width/100+tracking*(line.length-1)+.075)
 }
 let lines=[words.join(' ')],best=Infinity
 if(!wide)for(let k=1;k<words.length;k++){
  const a=words.slice(0,k).join(' '),b=words.slice(k).join(' '),cost=Math.max(measure(a),measure(b,1)/(1-indent/width))
  if(cost<best){best=cost;lines=[a,b]}
 }
 const size=Math.min(height/(.97*lines.length),...lines.map((l,i)=>(width-(i?indent:0))/measure(l,i)))
 const fs=Math.min(size*1.05,size*.91*factor/100)
 return <div style={{fontSize:fs,fontFamily:font,fontWeight:weight,letterSpacing:tracking+'em',fontStyle:face.style,lineHeight:.92}}>
  {lines.map((line,i)=><div key={i} style={{paddingLeft:i?indent:0,fontStyle:i&&['Corm','Lora'].includes(font)?'italic':face.style}}>{line}</div>)}
 </div>
}
export function Preview({d,p,paused,change,arrange,place}:Props){
 const root=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null),scroller=useRef<HTMLDivElement>(null)
 const [[w,h],size]=useState([0,0]),[,refresh]=useState(0)
 const [detail,open]=useState(false),[sound,listen]=useState(false)
 const f=d.form,chosen=f.selected,mode=p.mode,terrain=mode==='terrain',vinyl=mode==='vinyl'
 const info=useRef({d,p,paused,change,detail,sound,open,listen})
 const audio=useRef<AudioContext|null>(null)
 const narrow=w<620||h/w>1.13,b=box(p,narrow),stock=p.stock
 const main={background:stock.paper,color:stock.ink}
 const title=d.title.trim()||'Untitled'
 useLayoutEffect(()=>{
  const node=root.current!
  const observer=new ResizeObserver(()=>size([node.clientWidth,node.clientHeight]))
  observer.observe(node)
  let active=true
  document.fonts.ready.then(()=>{if(active)refresh(1)})
  const fonts=()=>refresh(n=>n+1)
  document.fonts.addEventListener('loadingdone',fonts)
  return ()=>{active=false;observer.disconnect();document.fonts.removeEventListener('loadingdone',fonts)}
 },[])
 useLayoutEffect(()=>{info.current={d,p,paused,change,detail,sound,open,listen}})
 useEffect(()=>{open(false);listen(false);scroller.current?.scrollTo(0,0)},[f.mode,d.ids])
 useEffect(()=>()=>{audio.current?.close()},[])
 useEffect(()=>{
  if(!sound||!p.audio)return
  const a=audio.current??=new AudioContext()
  a.resume().catch(()=>listen(false))
  const notes:OscillatorNode[]=[],beat=.44-.16*p.traits.pulse-.1*f.shape/100
  const freq=146.83*2**(([0,2,4,7,9,12,14,16][chosen]+f.seed%5)/12)
  for(let i=0;i<12;i++){
   const t=a.currentTime+i*beat,o=a.createOscillator(),gain=a.createGain()
   o.frequency.value=freq*[1,1.5,2,1.25,2,3][(i+f.seed+(i>5?f.seed%3:0))%6]
   if(f.detail>i*9)o.type='triangle'
   gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.073,t+.05);gain.gain.exponentialRampToValueAtTime(.0001,t+1.48)
   o.connect(gain).connect(a.destination);o.start(t);o.stop(t+1.5);notes.push(o)
  }
  const timer=setTimeout(()=>listen(false),beat*11000+1510)
  return ()=>{clearTimeout(timer);notes.forEach(o=>{o.stop();o.disconnect()})}
 },[chosen,sound,p.audio,f.seed,f.shape,f.detail])
 useEffect(()=>{
  const el=canvas.current!,c=el.getContext('2d')!,motion=sandbox()
  const areas:any[]=[]
  let phase=0,dx=0,dy=0,x=0,y=0,stamp=0,id=0,visible=true,prev:any,down:any,lastMode=''
  const ob=new IntersectionObserver(([e])=>{visible=e.isIntersecting})
  ob.observe(el)
  const get=(e:PointerEvent)=>{
   const r=el.getBoundingClientRect(),u=(e.clientX-r.x)/r.width,v=(e.clientY-r.y)/r.height
   return {u,v,angle:Math.atan2((v-.511)*r.height,(u-.5)*r.width)}
  }
  function pick(e:PointerEvent){
   const {u,v}=get(e)
   c.save()
   let target=-1
   for(let i=areas.length-1;i>=0;i--){
    const [shape,n,matrix]=areas[i];c.setTransform(matrix)
    if(c.isPointInPath(shape,u*el.width,v*el.height)){target=n;break}
   }
   c.restore()
   return target
  }
  el.onpointerdown=e=>{
   const pos=get(e)
   down={...pos,i:pick(e),selected:info.current.d.form.selected,travel:0,drag:false}
   el.setPointerCapture(e.pointerId)
  }
  el.onpointerleave=()=>{dx=dy=0}
  el.onpointermove=e=>{
   const {u,v,angle}=get(e)
   dx=clamp(2*u-1,-1,1);dy=clamp(2*v-1,-1,1)
   if(!down)return
   const {p,d,change}=info.current
   if(Math.hypot(u-down.u,v-down.v)>.02)down.drag=true
   if(!down.drag)return
   let i=down.selected
   if(p.mode==='hanging'&&down.i>=0){motion.drag(down.i,u-down.u);i=down.i}
   else if(p.mode==='vinyl'||p.mode==='dial'){
    const delta=angle-down.angle,move=Math.atan2(Math.sin(delta),Math.cos(delta))
    down.angle=angle;down.travel+=move;motion.spin(move)
    i+=Math.round(down.travel*4/Math.PI)
   }else{
    if(p.mode==='sculpt'){phase+=(u-down.u)*5;down.u=u;prev=null;return}
    i+=Math.round((u-down.u)*8)
   }
   prev=null
   if(((i%8)+8)%8!==d.form.selected)change(i)
  }
  el.onpointerup=()=>{
   const {p,d,change,open,sound,listen}=info.current
   if(down&&!down.drag){
    if(down.i===d.form.selected){if(p.mode==='vinyl')listen(!sound);else open(true)}
    else change(down.i<0?d.form.selected+1:down.i)
   }
   down=null;motion.release()
  }
  el.onpointercancel=()=>{down=null;motion.release()}
  function animate(time:number){
   id=requestAnimationFrame(animate)
   const state=info.current,{p,d,paused,sound,detail}=state,f=d.form
   if(!visible||document.hidden||detail)return
   if(!el.clientWidth||!el.clientHeight)return
   if(lastMode!==p.mode){motion.reset();lastMode=p.mode}
   const dt=Math.min(.05,(time-stamp)/1000)
   const stopped=paused||!f.rate
   if(prev===state&&stopped&&!down)return
   stamp=time;prev=state
   if(!stopped){phase+=dt*p.speed;x+=(dx-x)*.09;y+=(dy-y)*.09}
   const ratio=Math.min(1.65,devicePixelRatio,1500/Math.max(el.clientWidth,el.clientHeight))
   const width=Math.round(el.clientWidth*ratio),height=Math.round(el.clientHeight*ratio)
   if(el.width!==width||el.height!==height){el.width=width;el.height=height}
   if(p.mode==='sculpt')sculpt(c,p,f,phase,x,y,areas,d.title)
   else if(p.lab)motion.draw(c,p,f.selected,phase,x,y,areas,root.current!.clientWidth<620||root.current!.clientHeight/root.current!.clientWidth>1.13,sound,[],stopped?0:dt*f.rate/45)
   else paint(c,{...p,names:d.entries.map(e=>e.name)},f.selected,phase,x,y,[],areas)
  }
  id=requestAnimationFrame(animate)
  return ()=>{ob.disconnect();cancelAnimationFrame(id);el.onpointercancel=el.onpointerdown=el.onpointerup=el.onpointermove=el.onpointerleave=null}
 },[])
 function jump(i:number){change(i);open(true);scroller.current!.scrollTop=0}
 function scroll(to:string){scroller.current?.querySelector('.cp'+to)?.scrollIntoView({block:'start',behavior:paused?'instant':'smooth'})}
 const pos=(i:number)=>({left:b[i]+'%',top:b[i+1]+'%',width:b[i+2]+'%',height:b[i+3]+'%'})
 const wide=(b[2]>69&&!terrain)||(narrow&&!terrain)
 const face=Object.hasOwn(typefaces,p.face)?typefaces[p.face]:typefaces.Sans
 const heading=w&&h?fit(title,p,b[2]*w/100,b[3]*h/100,wide,f.scale):null
 const mono=title.split(/\s+/).slice(0,2).map(s=>Array.from(s)[0]).join('/').toUpperCase()
 const flow=f.flow||p.lead.plan.flow
 const drag=useRef<any>(null)
 function grab(e:React.PointerEvent,i:number){
  drag.current={i,a:e.clientX,b:e.clientY,r:[...b],resize:(e.target as HTMLElement).tagName==='I'}
  e.currentTarget.setPointerCapture(e.pointerId)
 }
 function move(e:React.PointerEvent){
  if(!drag.current)return
  const {i,a,b:start,r,resize}=drag.current
  const next=[...r],dx=100*(e.clientX-a)/w,dy=100*(e.clientY-start)/h
  if(resize){
   next[i+2]=clamp(r[i+2]+dx,Math.min(12,100-r[i]),100-r[i])
   next[i+3]=clamp(r[i+3]+dy,Math.min(10,100-r[i+1]),100-r[i+1])
  }else{
   next[i]=clamp(r[i]+dx,0,100-r[i+2]);next[i+1]=clamp(r[i+1]+dy,0,100-r[i+3])
  }
  place(next.map(n=>Math.floor(n*100)/100),narrow)
 }
 const left=p.sources.length===2&&p.reveal<.82?p.a:stock,right=p.sources.length===2&&p.reveal>.15?p.b:stock
 const sideInk=(s:any)=>({background:s.paper,color:s.ink})
 useEffect(()=>{if(arrange||narrow){open(false);scroller.current!.scrollTop=0}},[arrange,narrow])

 const sheets=p.sources.length>2?[stock]:p.reveal>0?[p.a,p.b]:[p.a]
 const indexStyle={'--cols':narrow?1:Math.max(1,Math.min(4,Math.round(p.avg((s:any)=>s.plan.columns))))} as React.CSSProperties
 return <div className="cpScroll" ref={scroller} style={{...main,'--face':face.stack,'--fw':face.weight} as React.CSSProperties}>
  <section className={'cpHero '+(narrow?'cpSmall ':'')+(terrain?'cpTerrain ':'')+'cpNav'+p.lead.plan.nav} ref={root}>
   {sheets.map((s:any,i:number)=><div className="cpSheet" key={i} style={{background:terrain?'transparent':s.paper,color:s.ink,clipPath:i?'inset(0 0 0 '+(100-p.reveal*100)+'%)':sheets.length===2?'inset(0 '+(p.reveal*100)+'% 0 0)':''}}>
    <div className="cpTitle" style={{...pos(0),justifyContent:wide?'center':'flex-start'}}>{heading}</div></div>)}
   <canvas ref={canvas} style={pos(4)} aria-hidden="true" title={catalogue[mode][1]}/>
   <div className="cpNav"><div style={sideInk(left)}><b>{mono}</b><span>{d.label}</span></div><div style={sideInk(right)}><button onClick={()=>scroll('Index')}>Index</button><button onClick={()=>scroll('About')}>About</button></div></div>
   {vinyl&&!narrow&&<div className="cpTracks" style={main}>{d.entries.map((e,i)=><button key={i} style={chosen===i?{color:stock.paper,background:stock.ink}:undefined} onClick={()=>change(i)}>{pad(i+1)}　{e.name}</button>)}</div>}
   <div className="cpPager"><div style={sideInk(left)}><button aria-label="Previous entry" onClick={()=>change(chosen-1)}><ChevronLeft/></button><button aria-label="Next entry" onClick={()=>change(chosen+1)}><ChevronRight/></button><span>{pad(chosen+1)} / 08</span><button className="cpRead" onClick={()=>open(true)}>{d.entries[chosen].name}</button></div>
   <div style={sideInk(right)}>{p.audio&&<button onClick={()=>listen(!sound)}>{sound?<Square/>:<Play/>}{sound?'Stop':'Listen'}</button>}<button onClick={()=>open(true)}>Open<span> essay</span><Plus/></button></div></div>
   {arrange&&[0,4].map(i=><div key={i} className="cpHandle" style={pos(i)} onPointerDown={e=>grab(e,i)} onPointerMove={move} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null}><span>{i?'Artwork':'Headline'}</span><i/></div>)}
   {detail&&<section className="cpReading" style={main}><button onClick={()=>open(false)}><X/> Close</button><h2>{d.entries[chosen].name}</h2><p>{d.entries[chosen].text}</p><button onClick={()=>change(chosen+1)}>Next essay <ChevronRight/></button></section>}
  </section>
  <section className={'cpIndex cp'+flow} style={indexStyle}><h2>Index</h2><div>{d.entries.map((e,i)=><button key={i} onClick={()=>jump(i)}>
    <small>{pad(i+1)}</small><i style={{background:p.color((i+.5)/8,.1)}}/>{e.name}</button>)}</div></section>
  <section className="cpAbout" style={{background:stock.ink,color:stock.paper}}><h2>About</h2><p>{d.about}</p><button onClick={()=>scroll('Hero')}>Back to top</button></section>
 </div>
}
