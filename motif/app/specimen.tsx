"use client"
import {Folio} from './folio'
import React,{useLayoutEffect,useRef,useState} from 'react'
import {ArrowDown,ArrowUp,ArrowUpRight} from 'lucide-react'
import {letters} from './lettering'
import {Cover} from './art'
import {Design,faces} from './design'
import {photo} from './press'
import {Spread,Art} from './spread'
import {Vector} from './vectors'
import frames from './frames.json'

type Source=Design['sources'][number]
function Print({source}:{source:Source}){
 return <Cover s={source.site} src={photo(source)}/>
}

// Render studies only while their figure is in view. These are derivatives
// of the user's layers, so the drawing mode never depends on an image file.
function Edition({d,n}:{d:Design,n:number}){
 const ref=useRef<HTMLDivElement>(null)
 const [seen,show]=useState(false)
 useLayoutEffect(()=>{
  const io=new IntersectionObserver(entries=>show(entries[0].isIntersecting))
  io.observe(ref.current!)
  return ()=>io.disconnect()
 },[])
 const paper=n%3===1?d.ink:n%3===2?d.accent:d.alt
 const ink=n%3===1?d.bg:d.ink
 return <div className="msEdition" ref={ref} style={{background:paper}}>
 {seen&&<Vector paused d={{...d,engineFX:'Clean',bg:paper,ink,tilt:17*n,zoom:125,drawings:d.drawings.map(o=>({...o,turn:Math.round(o.turn*Math.cos(n)),wave:o.wave+n*4,rotation:o.rotation+27*n,seed:o.seed+71*n})),alt:d.bg}} layerSet={d.layers.map(layer=>({...layer,offset:(layer.offset+37*n)%360,twist:Math.round(layer.twist*Math.cos(n)),count:Math.min(96,layer.count),speed:0}))}/>}
 </div>
}

export function Specimen({d,paused,mobile,proof=false}:{proof?:boolean,d:Design,paused:boolean,mobile:boolean}){
 const work=useRef<HTMLDivElement>(null),about=useRef<HTMLDivElement>(null),home=useRef<HTMLDivElement>(null)
 const title=useRef<HTMLHeadingElement>(null)
 // Keep a true desktop layout on a small screen. Scale the whole viewport
 // instead of allowing the nested page to cross the mobile breakpoint.
 useLayoutEffect(()=>{
  const page=home.current!,box=page.parentElement!
  function scale(){
   const k=mobile?1:Math.min(1,box.clientWidth/920)
   page.style.setProperty('--fit',String(k||1))
  }
  scale()
  let raf=0
  const ro=new ResizeObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(scale)});ro.observe(box)
  return ()=>{ro.disconnect();cancelAnimationFrame(raf)}
 },[mobile])
 const words=d.title.split(/\s+/)
 const split=words.slice(1).reduce((best,_,i)=>Math.abs(words.slice(0,i+1).join(' ').length-d.title.length*.47)<Math.abs(words.slice(0,best).join(' ').length-d.title.length*.47)?i+1:best,1)
 const lines=['Split','Spread','Jacket'].includes(d.layout)&&words.length>1?[words.slice(0,split).join(' '),words.slice(split).join(' ')]:[d.title]
 useLayoutEffect(()=>{
  if(d.adaptive)return
  const h=title.current!,page=home.current!
  function fit(){
   h.removeAttribute('style')
   const width=h.clientWidth
   if(h.scrollWidth>width&&width){
    const natural=parseFloat(getComputedStyle(h).fontSize)
    // Keep large sizes expressive even when the text has to break into lines.
    h.style.fontSize=Math.max(Math.min(42,width*.09),natural*Math.max(d.scale>112?.78:.58,width/h.scrollWidth*.985))+'px'
   }
  }
  fit()
  let raf=0;const obs=new ResizeObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(fit)});obs.observe(page)
  document.fonts.addEventListener('loadingdone',fit)
  return ()=>{cancelAnimationFrame(raf);obs.disconnect();document.fonts.removeEventListener('loadingdone',fit)}
 },[d.adaptive,d.size,d.title,d.face,d.layout,d.space,d.tracking,d.weight,d.treatment,d.secondary,d.division,d.bend,d.curve,d.stretch,d.slant])
 function jump(el:HTMLElement|null){
  if(!home.current||!el)return
  const scale=home.current.getBoundingClientRect().width/home.current.offsetWidth
  home.current.scrollTo({top:el===home.current?0:(el.getBoundingClientRect().top-home.current.getBoundingClientRect().top)/scale+home.current.scrollTop,behavior:d.motion&&!paused&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'instant'})
 }
 function lean(e:React.PointerEvent<HTMLDivElement>){
  if(paused||!d.motion||e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion:reduce)').matches)return
  const root=e.currentTarget,b=root.getBoundingClientRect()
  root.style.setProperty('--tx',((e.clientX-b.left)/b.width-.5)*d.motion*(d.fused?.011:.065)+'cqw')
  root.style.setProperty('--ty',((e.clientY-b.top)/b.height-.5)*d.motion*(d.fused?.01:.047)+'cqw')
 }
 const alt=faces[d.secondary]
 function line(text:string,i:number){
  if(d.bend!=='Plain')return letters(text,d.bend,d.curve)
  if(i!==lines.length-1||d.treatment!=='Duet')return text
  const cut=text.lastIndexOf(' ')+1
  return <>{text.slice(0,cut)}<em style={{fontFamily:alt.stack,fontStyle:alt.style,fontWeight:alt.weight}}>{text.slice(cut)}</em></>
 }
 const flow=d.flow
 const generated=d.medium==='Vector'||d.medium==='Curves'
 const prints=d.sources.filter((s,i)=>d.shares[i]>0).sort((a,b)=>b.weight-a.weight)
 const collection=prints.flatMap(source=>{
  const set=(frames as Record<string,string[]>)[source.site.id]
  const images=generated?['','','']:set?.length?set:[source.site.cover]
  return images.slice(0,prints.length>4?1:3).map((src,i)=>({src,source,i}))
 })
 const css={...d.tokens,'--display-font':d.font.stack,'--duration':(paused?0:d.duration)+'ms'} as React.CSSProperties
 return <div ref={home} className={'msPage ms'+(d.adaptive?'Adaptive':d.layout)+' type'+d.treatment+' grid'+d.gallery+' flow'+flow+(d.outline?' customStroke':'')+(paused||!d.motion?' stopped':'')} style={css} aria-label="Live website preview" tabIndex={0}>
  {d.direction?<Folio key={d.sources.map(s=>s.site.id).join("/")} d={{...d,direction:d.direction}} paused={paused} proof={proof} jump={jump} top={()=>jump(home.current)}/>:<>
  {d.adaptive?<Spread d={d} paused={paused} proof={proof} lean={lean} work={()=>jump(work.current)} about={()=>jump(about.current)}/>:<div className="msHero" onPointerMove={lean} onPointerLeave={e=>{e.currentTarget.style.removeProperty('--tx');e.currentTarget.style.removeProperty('--ty')}}>
   <div className="msNav"><strong><svg viewBox="0 0 36 36" aria-hidden="true">{Array.from({length:d.folds+2},(_,i)=><ellipse key={i} cx="18" cy="18" rx="6.5" ry="16.5" transform={'rotate('+180*i/(d.folds+2)+' 18 18)'}/>)}</svg>{d.brand}</strong>
    <button onClick={()=>jump(work.current)}>Work</button><button onClick={()=>jump(about.current)}>Studio <ArrowUpRight/></button>
   </div>
   <div className="msBody">
    <div className="msHeading" style={{paddingBlock:d.bend==='Plain'?'0':Math.abs(d.curve)*.045+'cqw'}}><h1 aria-label={d.title} ref={title}>{lines.map((l,i)=><span key={i}>{line(l,i)}</span>)}</h1></div>
    <div className={'msArt is'+d.art} aria-hidden="true"><Art d={d} proof={proof} paused={paused}/>
    {d.layout==='Marquee'&&!generated&&[d.sources[0],d.sources.at(-1)!].map((s,i)=><div className="msInset" key={i}><Print source={s}/></div>)}</div>
    <div className="msIntro"><p>{d.copy}</p><button onClick={()=>jump(work.current)}>View work <ArrowDown/></button></div>
   </div>
  </div>}
  <div ref={work} className="msWork">
   <h2>{d.adaptive?d.composition.section:'Selected work'} <sup>({String(collection.length).padStart(2,'0')})</sup></h2>
   <div className="msGrid">{!proof&&collection.map(({source:s,src,i},j)=><figure style={{'--share':d.shares[d.sources.indexOf(s)]} as React.CSSProperties} key={s.site.id+'-'+i}>{generated?<Edition d={d} n={j+1}/>:<div><Cover s={s.site} src={src} loading="lazy"/></div>}<figcaption>{String(j+1).padStart(2,'0')} / {generated?d.medium==='Curves'?d.drawings[j%d.drawings.length].style+' study':d.layers[j%d.layers.length].path+' study':i===0?s.site.name:i===1?s.site.method:s.site.idea}<span>{s.t.role}</span></figcaption></figure>)}</div>
  </div>
  <div ref={about} className="msAbout"><h2>Studio</h2><p>{d.statement}</p><button onClick={()=>jump(home.current)}>Back to top <ArrowUp/></button></div></>}
 </div>
}
