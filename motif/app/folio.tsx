"use client"
import React,{useLayoutEffect,useRef,useState,type CSSProperties} from 'react'
import {contrast,faces,typeSpacing,type Design} from './design'
import {Relief} from './relief'
import {Art} from './spread'
import {pose} from './lettering'
import {studioFirst} from './direction'

type Directed=Design & {direction:NonNullable<Design['direction']>}
type Action=()=>void
const position=([x,y,w,h,deg]:number[]):CSSProperties=>({left:x+'%',top:y+'%',width:w+'%',height:h+'%',transform:'rotate('+deg+'deg)'})
let measure:CanvasRenderingContext2D|null
function measureText(){
 return measure??(measure=document.createElement('canvas').getContext('2d'))
}
// Both runs share a scale budget. The glyphs are only deformed by the
// explicit Width and Slant controls, never to fill the available rectangle.
function Headline({d}:{d:Directed}){
 const r=d.direction,ref=useRef<HTMLHeadingElement>(null)
 const plain=d.bend==='Plain'||d.curve===0
 const outline=d.treatment==='Outline'||!!d.outline
 useLayoutEffect(()=>{
  const head=ref.current!
  function fit(){
   const runs=Array.from(head.querySelectorAll('svg')).map((svg,i)=>{
    const g=svg.querySelector('g')!
    const bounds=g.getBBox()
    const [x,y,width,h]=r.boxes[i]
    const height=h*r.height/100
    // SVG's font box includes leading above the capital and below the
    // baseline. Use the actual glyphs for optical alignment on straight runs.
    if(plain&&!d.slant){
     const ctx=measureText()
     const el=g.querySelector('text')!
     const f=el.style
     if(ctx){
      ctx.font=f.fontStyle+' '+f.fontWeight+' 100px '+f.fontFamily
      const ink=ctx.measureText(el.textContent||'')
      const a=ink.actualBoundingBoxAscent,b=ink.actualBoundingBoxDescent
      if(a+b>0){bounds.y=-a;bounds.height=a+b}
     }
    }
    const pad=Math.max(3.6,d.outline/14)
    const size=Math.min(width/(bounds.width+pad*2),height/(bounds.height+pad*2))
    return {svg,bounds,width,height,size,x,y}
   })
   if(!runs.length||runs.some(v=>!v.bounds.width))return
   const unit=Math.min(...runs.map(v=>v.size))
   const [a,b]=r.boxes
   const distance=Math.abs(a[1]+a[3]/2-b[1]-b[3]/2)
   const parallel=plain&&runs.length===2&&Math.abs(a[4])+Math.abs(b[4])<1
   const across=parallel&&distance<5&&b[0]-a[0]>20
   const paired=parallel&&!across&&Math.abs(a[0]-b[0])<12&&b[1]>a[1]
   const line=across&&r.field!=='plinth'&&a[0]+a[2]+12>b[0]
   const gap=19
   const widthSum=runs.reduce((sum,v)=>sum+v.bounds.width,gap)
   const widthLimit=b[0]+b[2]-a[0]
   const fontSize=Math.min(widthLimit/widthSum,...runs.map(v=>v.height/(v.bounds.height+4)))
   const start=a[0]+(widthLimit-fontSize*widthSum)/2
   const baseline=Math.max(...runs.map(v=>-v.bounds.y))
   const drop=Math.max(...runs.map(v=>v.bounds.height+v.bounds.y))
   runs.forEach(({svg,bounds,width,height,size},i)=>{
    let scale=Math.min(size,unit*(across?1:paired?1.07:1.36))
    if(line)scale=fontSize
    const w=width/scale,h=height/scale
    const x=paired&&a[0]<35?.08:.5
    const y=paired?i?.15:.85:.5
    const left=line?(runs[i].x-start)/scale-(i?runs[0].bounds.width+gap:0): (bounds.width-w)*x
    const top=line?-baseline+(baseline+drop-h)/2+(runs[i].y-a[1])*r.height/100/scale:bounds.y+(bounds.height-h)*y
    svg.setAttribute('viewBox',[bounds.x+left,top,w,h].join(' '))
   })
  }
  fit()
  document.fonts.addEventListener('loadingdone',fit)
  return ()=>document.fonts.removeEventListener('loadingdone',fit)
 },[d])
 return <h1 ref={ref} aria-label={d.title}>{r.words.map((text,i)=>{
  if(!text)return null
  const accent=i&&d.treatment==='Duet',f=accent?faces[d.secondary]:d.font
  const track=accent?typeSpacing(d.secondary,f.weight):d.tracking
  const run=d.treatment==='Caps'?text.toUpperCase():text
  const glyphs=Array.from(run)
  const curve=plain?[]:glyphs.map((_,j)=>pose(d.bend,d.curve,j,glyphs.length))
  return <span className="fdWord" key={i} style={position(r.boxes[i])}>
   <svg width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <g><g transform={'skewX('+d.slant+') scale('+d.stretch/100+' 1)'}>
     <text y="0" x="0" fill={outline?'var(--paper-color)':'currentColor'} stroke={outline?'currentColor':'var(--paper-color)'} strokeWidth={outline?(d.outline/10||1.2):.7}
      paintOrder={outline?'fill stroke':'stroke fill'} strokeLinejoin="round"
      style={{fontFamily:f.stack,fontWeight:f.weight,fontStyle:f.style,letterSpacing:track/1000+'em',fontSize:100,fontKerning:'normal',fontSynthesis:'none'}}
      dy={plain?undefined:curve.map((v,j)=>(v.y-(curve[j-1]?.y||0))*100).join(' ')} rotate={plain?undefined:curve.map(c=>c.r).join(' ')}>{run}</text>
    </g></g>
   </svg>
  </span>
 })}</h1>
}
function Navigation({d,work,about}:{d:Directed,work:Action,about:Action}){
 const r=d.direction
 return <nav className={'fdNav dn-'+r.nav} aria-label={d.brand}>
  <strong title={d.brand}>{d.brand}</strong>
  <button onClick={work}>{d.composition.section}</button><button onClick={about}>Studio</button>
 </nav>
}
function Stage({d,paused,proof,work,about,step,cycle}:{d:Directed,paused:boolean,proof:boolean,work:Action,about:Action,step:number,cycle:React.Dispatch<React.SetStateAction<number>>}){
 const r=d.direction

 const front=r.art,back=r.echo
 const field=r.field
 const active=!paused&&d.pattern!=='Static'&&d.motion>0&&d.drift>0
 const panel=['scope','frame','window','cards','mat','grid','gutter','binding'].includes(field)
 const panorama=['sky','haze','curtain','mirror'].includes(field)
 const layers=[r.a,r.b]
 const tilt=(e:React.PointerEvent<HTMLDivElement>)=>{
  if(!active||e.pointerType!=='mouse')return
  const el=e.currentTarget,rect=el.getBoundingClientRect()
  el.style.setProperty('--lean',((e.clientX-rect.left)/rect.width-.5)*r.motion*d.motion*.041+'cqw')
  el.style.setProperty('--lift',((e.clientY-rect.top)/rect.height-.5)*r.motion*d.motion*.04+'cqw')
 }
 return <header className={'fdCover scene-'+field+' position-'+r.nav}>
  <Navigation d={d} work={work} about={about}/>
  <div className={'fdStage path-'+d.pattern+(active?' fdLive':'')} style={{'--height':r.height+'cqw','--tempo':(1000/(d.motion+20))+'s'} as CSSProperties}
    onPointerMove={tilt} onPointerLeave={e=>{e.currentTarget.style.removeProperty('--lean');e.currentTarget.style.removeProperty('--lift')}}>
   <div className="fdSurface"/>
   {layers.map((at,i)=>{
    const side=i===1,box=side?front:back
    const feature=side&&r.manualArt
    const share=d.shares[at]
    const fade=Math.min(1,share*2)
    const strength=fade*fade*(3-2*fade)
    const backdrop=side?1:1-r.peak*.14
    const opacity=feature?1:strength*backdrop*(field==='echo'?.24:field==='plinth'&&!side?1-.83*r.peak:1)
    return <div key={at} aria-hidden="true" className={'fdPlane '+(side?'fdMain':'fdSecond')+(panel?' fdPanel':'')+(feature?' fdManual':'')+(share>.5?' fdLeader':'')}
     style={{...position(box),opacity,zIndex:r.t<.28&&!side?2:1}}>
     <div className="fdMove">
      {feature?<Art d={d} proof={proof} paused={paused}/>:<div className="fdFigure" style={{transform:'scale('+d.zoom/100+')'}}>
       <Relief d={d} at={at} index={step} stretch={panorama&&side&&['Vista','Curtain','Mirror','Hills'].includes(d.sources[at].plan.scene)}/>
      </div>}
     </div>
    </div>
   })}
   {!r.manualArt&&(d.drive>0||d.engineFX!=='Clean'||['echo','proof','island'].includes(field))&&<div className="fdTrace" style={{opacity:r.peak*(d.drive||d.engineFX!=='Clean'?.65:.08),...position(['orbit','proof','seal','plinth','echo','island'].includes(field)?[28,10,44,82,0]:r.mode==='b'||r.mode==='j'?[69,46,28,46,0]:[6,8,30,48,-12])}}>
    <Art d={d} proof={proof} paused={paused}/>
   </div>}
   {r.extra.map((at,i)=><div className="fdExtra" aria-hidden key={at} style={{opacity:Math.min(1,d.shares[at]*4),...position([65-i*48/r.extra.length,69-i%2*6,10+d.shares[at]*21,22,i%2?14:-14])}}><Relief d={d} at={at} index={step}/></div>)}
   <Headline d={d}/>
   <button type="button" className="fdTurn" style={r.boxes[1][0]+r.boxes[1][2]>86&&r.boxes[1][1]+r.boxes[1][3]>83?{left:'.8cqw',right:'auto'}:undefined} aria-label="Change illustration" title="Change illustration" onClick={()=>cycle(s=>(s+1)%6)}>
    <svg viewBox="0 0 32 32" aria-hidden="true">{Array.from({length:5},(_,j)=><ellipse key={j} cx="16" cy="16" rx="7" ry="14" stroke="currentColor" strokeWidth="1" fill="none" transform={'rotate('+(36*j+step*9)+' 16 16)'}/>)}</svg>
   </button>
  </div>
 </header>
}
function Work({d,selected,select,proof,go}:{d:Directed,selected:number,select:(i:number)=>void,proof:boolean,go:Action}){
 const r=d.direction,kind=r.body,list=r.titles
 const [opened,open]=useState(false)
 const panel=useRef<HTMLDivElement>(null),trigger=useRef<HTMLElement|null>(null)
 const close=()=>{open(false);trigger.current?.focus()}
 const dir=r.t>.62?-1:1
 const source=(i:number)=>{
  if(r.active.length!==2)return r.active[i%r.active.length]
  const lead=dir<0?r.b:r.a,second=dir<0?r.a:r.b
  const amount=Math.max(r.t,1-r.t)
  if(amount>.89||amount>.66&&i!==1)return lead
  return i%2?second:lead
 }
 const art=(i:number,negative=false)=> <div className={'fdPiece tone'+i} aria-hidden="true">
  <Relief d={d} at={source(i)} index={i+1} negative={negative}/>
 </div>
 const next=()=>select((selected+dir+4)%4)
 const item=(i:number)=>{trigger.current=document.activeElement as HTMLElement;select(i);open(true);go()}
 useLayoutEffect(()=>{
  if(opened)panel.current?.querySelector('button')?.focus({preventScroll:true})
 },[opened])
 React.useEffect(()=>open(false),[kind])
 const rail=<div className="fdRail">{list.map((s,i)=><button key={s} aria-pressed={i===selected} onClick={()=>select(i)}>{s}</button>)}</div>
 const title=<h2>{d.composition.section}</h2>
 const focus=<button className="fdFocus" onClick={next} aria-label={'Next piece after '+list[selected]}>{art(selected)}<span>{list[selected]}</span></button>
 const accord=['a','f','m','i','h','k'].includes(kind)
 const browser=['c','l','o','p','g'].includes(kind)
 return <section className={'fdWork series-'+kind} aria-label={d.composition.section}>
  {title}
  {accord?<div className="fdRows">{list.map((label,i)=><button key={label} onClick={()=>select(i)} aria-pressed={selected===i} className="fdItem">
   {kind==='i'&&<time>{2017+i*3}</time>}
   <span>{label}</span>
   {(selected===i||['f','k','a','h'].includes(kind))&&art(i)}
   {kind==='m'&&<b aria-hidden>{i===selected?'−':'+'}</b>}
  </button>)}</div>:
  browser?<div className="fdBrowser">{focus}{kind==='p'&&<button className="fdFocus" onClick={next} aria-label="Compare the next pair">{art((selected+1)%4,true)}<span>{list[(selected+1)%4]}</span></button>}
   {kind==='g'&&<button className="fdNeighbor" aria-label="Next piece" onClick={next}>{art((selected+1)%4)}</button>}
   {rail}
  </div>:<div className="fdPrints" inert={opened&&!proof}>{list.map((label,i)=><button className="fdPrint" key={label} onClick={()=>item(i)}>{art(i)}<span>{label}</span></button>)}</div>}
  {opened&&!proof&&<div ref={panel} className="fdInspect" role="dialog" aria-label={list[selected]} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();close()}}}>
   <button onClick={close}>Close</button>{focus}{rail}
  </div>}
 </section>
}
// Geometry moves on the live elements. A change in type family, page
// polarity or navigation cannot interpolate, so reveal the new cover
// through one short, feathered wipe. Retain at most one outgoing cover.
type Leaf={d:Directed,style:CSSProperties,step:number}
function useCoverChange(leaf:Leaf,disabled:boolean){
 const last=useRef(leaf)
 const [outgoing,set]=useState<Leaf|null>(null)
 const serial=useRef(0)
 useLayoutEffect(()=>{
  const before=last.current,old=before.d,next=leaf.d
  last.current=leaf
  if(disabled||matchMedia('(prefers-reduced-motion: reduce)').matches){
   if(outgoing)set(null)
   return
  }
  if(old===next)return
  const a=old.direction,b=next.direction
  const switchPage=a.nav!==b.nav||a.field!==b.field||a.a!==b.a||a.b!==b.b
  if(switchPage||old.font.stack!==next.font.stack||contrast(old.bg,next.bg)>2.3){
   serial.current++
   set(before)
  }
 })
 React.useEffect(()=>{
  if(!outgoing)return
  const timer=setTimeout(()=>set(null),310)
  return ()=>clearTimeout(timer)
 },[outgoing])
 return outgoing&&<div className="fdPrevious" key={serial.current} inert aria-hidden="true"
   style={{...outgoing.d.tokens,...outgoing.style,'--display-font':outgoing.d.font.stack} as CSSProperties}>
  <Stage d={outgoing.d} paused proof about={()=>{}} work={()=>{}} step={outgoing.step} cycle={()=>{}}/>
 </div>
}
export function Folio({d,paused,proof,jump,top}:{d:Directed,paused:boolean,proof:boolean,jump:(el:HTMLElement|null)=>void,top:Action}){
 const r=d.direction,work=useRef<HTMLDivElement>(null),about=useRef<HTMLElement>(null)
 const [selected,select]=useState(0)
 const go=()=>jump(work.current)
 const shift=r.t,stop=paused||d.motion===0||d.pattern==='Static'
 const css={'--mix':shift,'--pull':(shift-.5)*24+'cqw','--rhythm':(2+shift*6)+'cqw','--breath':(r.span*.04+3)+'cqw',
  '--sourceA':'color-mix(in srgb,'+d.sources[r.a].colors[2]+' '+Math.min(100,200*d.shares[r.a])+'%,var(--accent-color))','--sourceB':'color-mix(in srgb,'+d.sources[r.b].colors[2]+' '+Math.min(100,200*d.shares[r.b])+'%,var(--accent-color))',
  '--tint':(8+shift*27)+'%','--bias':(28+shift*42)+'%','--shade':(12+shift*64)+'%',
  '--duration':(stop?0:d.duration)+'ms'} as CSSProperties
 const [step,cycle]=useState(0)
 const previous=useCoverChange({d,style:css,step},stop||proof)
 const tail=r.ending
 const order=studioFirst(tail)
 const intro=<div className={'fdIntro note-'+r.mode}><p>{d.copy}</p><button onClick={go}>{d.composition.section}</button></div>
 const closing=<section className={'fdStatement end-'+tail} ref={about}>
  <h2>Studio</h2>
  <p>{d.statement}</p>
  <div className="fdStamp"><Relief d={d} at={r.t<.12?r.a:r.t>.88?r.b:r.active[(selected+1)%r.active.length]} index={selected+2}/></div>
 </section>
 return <div className={'fdBook form-'+r.body+' finish-'+tail+(stop?' fdStill':'')} style={css}>
  <div className="fdOpening">
   <Stage d={d} paused={paused} proof={proof} about={()=>jump(about.current)} work={go} step={step} cycle={cycle}/>
   {previous}
  </div>
  <div className="fdLower">
  {intro}
  {order&&closing}
  <div ref={work}><Work d={d} selected={selected} select={select} proof={proof} go={go}/></div>
  {!order&&closing}
  <footer className={'fdFoot end-'+tail}><button onClick={top}>Back to top</button><strong>{d.brand}</strong><button onClick={go}>{d.composition.section}</button></footer></div>
 </div>
}
