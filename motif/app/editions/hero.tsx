import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowRight} from 'lucide-react'
import {Plate,type Plan} from './plates'
import type {Site} from '../model'
import {caption} from './captions'
import {pilots,layouts} from './direction.mjs'
const motion='520ms cubic-bezier(.22,.78,.2,1)'
const place=(box:number[])=>({left:box[0],top:box[1],width:box[2],height:box[3]})
const two=(v:number)=>String(v).padStart(2,'0')
const fonts:Record<string,string>={Tight:'Inter Tight',Instrument:'Instrument Serif',LabBebas:'Bebas Neue',Space:'Space Grotesk',Mono:'DM Mono',Corm:'Cormorant Garamond',LabCondensed:'Barlow Condensed',Lora:'Lora'}
function type(p:Plan){
 const bold=['Space','LabCondensed','Tight'].includes(p.face)
 return {fontFamily:p.face+', sans-serif',fontWeight:bold?700:400,letterSpacing:p.face==='Mono'?'-.065em':bold?'-.036em':'-.039em',lineHeight:['LabBebas','LabCondensed'].includes(p.face)?.91:1.01}
}
function Title({p,box,phone}:{p:Plan,box:number[],phone:boolean}){
 const ref=useRef<HTMLHeadingElement>(null),single=box[2]/box[3]>3.2,display=p.face==='LabCondensed'||p.face==='LabBebas'
 const parts=single?[p.title]:p.title.split(' ')
 const face=type(p)
 useLayoutEffect(()=>{
  const el=ref.current!
  let active=true
  const resize=()=>{
   if(!active)return
   const sample=document.createElement('canvas').getContext('2d')!
   sample.font=face.fontWeight+' 100px '+face.fontFamily
   const a=Math.max(...parts.map((s:string)=>sample.measureText(display?s.toUpperCase():s).width+parseFloat(face.letterSpacing)*100*(s.length-1)))
   const size=Math.min(box[3]/(face.lineHeight*parts.length+.16),box[2]*96/a)
   el.style.fontSize=size+'px'
  }
  resize()
  document.fonts.load(face.fontWeight+' 100px '+p.face,p.title).then(resize).catch(()=>{})
  return ()=>{active=false}
 },[p.title,p.face,box[2],box[3]])
 return <h1 ref={ref} style={{...place(box),...face,textTransform:display?'uppercase':'none',alignItems:phone||single?'center':'flex-start'}}>{parts.map((v:string,i:number)=><span key={i}>{v}</span>)}</h1>
}
export function description(p:Plan,n:number,x:number,source?:Site){
 if(source)return ['# '+source.name,'','Use the original archived hero at full influence. Preserve its framing, typography and reading order.',source.url,source.cover.startsWith('/covers/')?source.cover:'Use the provided reference.','',source.why,source.use,source.palette.join(' · ')].join('\n')
 const {a,b,t}=p,face=type(p),info=caption(p,n)
 return ['# '+p.title,'','## Direction','Build an interactive single-screen hero. The current subject is '+p.entries[n]+'.',
 ...[a,b].map((s,i)=>'\n- '+s.name+' ('+(i?t*10:100-t*10)+'%) — '+s.url+'\n  '+s.method+'. '+s.why+' '+s.use),
 '', '## Composition',p.boxes[0]+' — '+p.obj+' with '+(pilots[p.key]?'six studies':p.second+' geometry')+'.',
 'All positions below use x, y, width, height in design pixels. Scale uniformly and centre. Keep text separate from the artwork.',
 '- 1200 × 630. Object '+p.boxes[1].join(', ')+'. Title '+p.boxes[2].join(', ')+'.',
 '- 390 × 680. Object '+p.portrait[0].join(', ')+'. Title '+p.portrait[1].join(', ')+'.',
 '- Running head — '+info.first+' / '+info.last+'. Use '+info.index+' for the navigation.',
 '- Background '+p.paper+', text '+p.ink+', detail '+p.accent+'. Source swatches '+[...p.base,...p.guest].join(' ')+'.',
 '- Display in '+fonts[p.face]+' at '+face.fontWeight+', '+face.letterSpacing+' tracking and '+face.lineHeight+' leading. Fit to the measured width without horizontal scaling. Labels in DM Mono.',
 '', '## Behaviour',info.construction,info.action+'. Start at '+Math.round(100*x)+'%. Click for the next study. Allow arrow-key navigation and direct selection. Keep selection when changing the composition.',
 'Sequence — '+p.entries.join(' / ')+'.',
 'Place the running head above the artwork, interaction hint and index below it. Transition the object and heading over '+motion+'. Honour reduced motion.',
 '', '## Neighbouring states',
 ...[t-1,t+1].map(i=>'- '+(100-i*10)+' / '+i*10+' — '+(i===0?a.name:i===10?b.name:layouts[parseInt(p.score[i-1],16)][0])+'.'),
 'On the first and last stops use the original source capture. Let the active study return when leaving either extreme.',
 '','## Source images',a.url+' — '+(a.cover.startsWith('/covers/')?a.cover:'Provided reference A'),b.url+' — '+(b.cover.startsWith('/covers/')?b.cover:'Provided reference B'),'Use licensed artwork for production.'].join('\n')
}
export function Hero({p,n,x,focus,wind,source}:{p:Plan,n:number,x:number,focus:(n:number)=>void,wind:(x:number)=>void,source?:Site}){
 const outer=useRef<HTMLDivElement>(null)
 const [view,setView]=useState({scale:1,phone:false})
 const frame=useRef(0)
 useEffect(()=>()=>cancelAnimationFrame(frame.current),[p])
 const drag=useRef<{left:number,x:number,moving:boolean}|null>(null)
 useLayoutEffect(()=>{
  const size=new ResizeObserver(([entry])=>{
   const {width:w,height:h}=entry.contentRect
   const phone=w/h<1.05
   setView({phone,scale:Math.min(w/(phone?390:1200),h/(phone?680:630))})
  })
  size.observe(outer.current!)
  return ()=>size.disconnect()
 },[])
 const {scale,phone}=view
 const [art,head]=phone?p.portrait:p.boxes.slice(1) as number[][]
 const step=(j:number)=>focus((j+6)%6)
 const [reference,setReference]=useState(source)
 useEffect(()=>{if(source)setReference(source)},[source])
 const info=caption(p,n)
 const list=[7,10,11].includes(p.layout)&&!phone
 return <div className="edViewer"><div className="edMeasure" ref={outer}>
  <section data-art={p.obj} data-index={info.index} data-split={p.layout} aria-label={p.title} className={'edArt'+(phone?' isPhone':'')} style={{'--ed-page':p.paper,'--ed-text':p.ink,color:p.ink,backgroundColor:p.paper,transform:'translate(-50%,-50%) scale('+scale+')',width:phone?390:1200,height:phone?680:630} as React.CSSProperties}>
   <div inert={!!source} className="edInk">
    <div className="edRunning"><span>{info.first}</span>
     <i>{phone?p.entries[n]:<>{p.alt?'II':'I'} &nbsp; / &nbsp; {two(n+1)}</>}</i><span>{info.last}</span>
    </div>
    <button className="edObject" style={place(art)} aria-label={info.action+' or tap for next study'}
     onPointerDown={e=>{if(!e.isPrimary)return;e.currentTarget.setPointerCapture(e.pointerId);drag.current={left:e.clientX,x,moving:false}}}
     onPointerMove={e=>{
      const hold=drag.current
      if(!hold||!e.isPrimary||!e.buttons)return
      const shift=e.clientX-hold.left
      if(Math.abs(shift)>4)hold.moving=true
      if(hold.moving){
       const value=Math.max(0,Math.min(1,hold.x+shift/(art[2]*scale*.81)))
       if(frame.current)cancelAnimationFrame(frame.current)
       frame.current=requestAnimationFrame(()=>wind(value))
      }
     }} onPointerCancel={()=>drag.current=null}
     onClick={e=>{if(!e.detail||!drag.current?.moving)step(n+1);drag.current=null}}
     onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft')step(n+(e.key==='ArrowRight'?1:-1))}}>
     <Plate p={p} n={n} x={x}/>
    </button>
    <Title p={p} box={head} phone={phone}/>
    {list&&<div className="edContents" style={{left:head[0],width:head[2],top:p.layout===10?70:head[1]+head[3]+14}}>{p.entries.map((s:string,i:number)=><button key={i} aria-pressed={n===i} onClick={()=>step(i)}>{two(i+1)} &nbsp;{s}</button>)}</div>}
    <div className="edFooter"><span aria-live="polite">{p.entries[n]}</span>
     <div className="edMarks">{p.entries.map((v:string,i:number)=><button key={i} title={v} aria-label={'Select '+v} aria-pressed={n===i} onClick={()=>step(i)}><i/>{['chapters','stamps','keys'].includes(info.index)&&<b>{info.labels[i]}</b>}</button>)}</div>
     <span>{info.action}</span><button aria-label="Previous study" onClick={()=>step(n-1)}><ArrowLeft/></button><button aria-label="Next study" onClick={()=>step(n+1)}><ArrowRight/></button>
    </div>
   </div>
   <a className={'edOriginal'+(source?' active':'')} href={reference?.url} tabIndex={source?0:-1} aria-hidden={!source} target="_blank" rel="noopener noreferrer">{reference?.cover?<img src={reference.cover} alt={'Open '+reference.name}/>:reference?.name}</a>
  </section>
 </div></div>
}
