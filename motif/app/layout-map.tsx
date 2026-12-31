import React,{useRef,useState} from 'react'
import {alignments,headers,flows,Analysis,Rect} from './score'
import {ScanLine} from 'lucide-react'
const zones=['title','art','caption'] as const
const names=['Headline','Artwork','Intro']
const colors=['#ff5938','#2673ff','#bed432']
export function LayoutMap({a,cover,apply,detect,busy}:{a?:Analysis,cover:string,apply:(a:Analysis)=>void,detect:()=>void,busy:boolean}){
 const [index,select]=useState(0)
 const drag=useRef<{x:number,y:number,rect:Rect}|null>(null)
 const zone=zones[index]
 const edit=(patch:Partial<Analysis>)=>a&&apply({...a,...patch,via:'Manual'})
 return <div className="layoutMap">
 <div><strong>Mix layout</strong><button type="button" onClick={detect} disabled={busy}><ScanLine/>{busy?'Reading…':a?'Analyse again':'Analyse layout'}</button></div>
 {!a?<p>We’ll read the public page on save. A screenshot gives more precise placement.</p>:<>
 <p>{a.via==='Estimated'?'Couldn’t read the page. This estimate uses your technique. Add a screenshot for better results.':a.via==='Page'?'Estimated from page structure and styles.':a.via==='Screenshot'?'Measured from the opening screen.':'Custom layout.'} Drag the boxes or use the sliders.</p>
 <details><summary>{a.via} · {a.align} · {a.flow}</summary>
 <div className="mapArt" style={{backgroundImage:cover?'url("'+cover+'")':undefined}}>
 {zones.map((k,i)=>{const [x,y,w,h]=a[k];return <button type="button" key={k} aria-label={'Position '+names[i]} onClick={()=>select(i)}
 onPointerDown={e=>{
  e.currentTarget.setPointerCapture(e.pointerId);select(i)
  drag.current={x:e.clientX,y:e.clientY,rect:a[k]}
 }}
 onPointerMove={e=>{
  const start=drag.current
  if(!start||!e.currentTarget.hasPointerCapture(e.pointerId))return
  const area=e.currentTarget.parentElement!.getBoundingClientRect()
  const left=Math.max(0,Math.min(100-w,Math.round(start.rect[0]+100*(e.clientX-start.x)/area.width)))
  const top=Math.max(0,Math.min(100-h,Math.round(start.rect[1]+100*(e.clientY-start.y)/area.height)))
  if(left!==x||top!==y)edit({[k]:[left,top,w,h]})
 }}
 onLostPointerCapture={()=>drag.current=null}
 style={{left:x+'%',top:y+'%',width:w+'%',height:h+'%',color:colors[i],zIndex:i===index?2:1}} aria-pressed={index===i}><span>{names[i]}</span></button>})}</div>
 <div className="mapTabs">{zones.map((k,i)=><button key={k} type="button" aria-pressed={i===index} onClick={()=>select(i)}>{names[i]}</button>)}</div>
 <div className="mapSliders">{['Left','Top','Width','Height'].map((name,i)=><label key={name}>{name}<input type="range" min={i>1?6:0} max={100-a[zone][(i+2)%4]} value={a[zone][i]} onChange={e=>{const rect:Rect=[...a[zone]];rect[i]=e.target.valueAsNumber;edit({[zone]:rect})}}/>{a[zone][i]}%</label>)}</div>
 <label>Display text<input maxLength={96} placeholder="Website name" value={a.headline} onChange={e=>edit({headline:e.target.value})}/></label>
 <div className="pair">{([['align','Alignment',alignments],['nav','Navigation',headers],['flow','Work layout',flows],['lines','Lines',[1,2,3,4]],['columns','Columns',[1,2,3,4,5,6]],['serif','Typeface',['Sans','Serif']]] as const).map(([k,name,opts])=><label key={k}>{name}<select value={k==='serif'?a.serif?'Serif':'Sans':a[k]} onChange={e=>edit({[k]:k==='serif'?e.target.value==='Serif':k==='columns'||k==='lines'?Number(e.target.value):e.target.value})}>{opts.map(v=><option key={v}>{v}</option>)}</select></label>)}</div>
 <div className="mapSliders">{(['weight','energy'] as const).map(k=><label key={k}>{k}<input type="range" min={k==='weight'?100:0} max={k==='weight'?900:100} value={a[k]} onChange={e=>edit({[k]:e.target.valueAsNumber})}/>{a[k]}</label>)}</div>
 </details></>}
 </div>
}
