"use client"
import React,{useEffect,useRef,useState} from 'react'
import {Download,Minus,Plus,RotateCcw} from 'lucide-react'
import {blobOut} from '../model'
import {faces} from '../design'
import {clamp} from '../traits'

type Glyph={name:string,coords:number[][],ends:number[],on:number[],advance:number[]}
type Atlas={weights:number[],units:number,asc:number,desc:number,glyphs:Record<string,Glyph>}
type Point={x:number,y:number,on:boolean}
const xy=(p:Point)=>p.x.toFixed(2)+' '+p.y.toFixed(2)
const mid=(a:Point,b:Point)=>({on:true,x:(a.x+b.x)/2,y:(a.y+b.y)/2})
// TrueType contours are cyclic. Two consecutive off-curve points imply
// a quadratic on-curve midpoint which has no point number of its own.
function paths(g:Glyph,pts:Point[]){
 let from=0,outline='',skeleton=''
 for(const end of g.ends){
  const ring=pts.slice(from,end+1);from=end+1
  const nodes:Point[]=[]
  ring.forEach((a,i)=>{
   const b=ring[(i+1)%ring.length];nodes.push(a)
   if(!a.on&&!b.on)nodes.push(mid(a,b))
  })
  const pos=nodes.findIndex(p=>p.on)
  const list=[...nodes.slice(pos),...nodes.slice(0,pos+1)]
  outline+='M'+xy(list[0])
  for(let i=1;i<list.length;i++)outline+=list[i].on?'L'+xy(list[i]):'Q'+xy(list[i])+' '+xy(list[++i])
  outline+='Z';skeleton+='M'+ring.map(xy).join('L')+'Z'
 }
 return {outline,skeleton}
}
export function Outline({face,weight,change}:{face:keyof typeof faces,weight:number,change:(v:number)=>void}){
 const [data,load]=useState<Atlas>(),[err,error]=useState(false)
 const [char,pick]=useState('g'),[guide,ghost]=useState(true),[dots,points]=useState(true),[labels,ids]=useState(false),[fill,show]=useState(true)
 const [zoom,scale]=useState(1),[selected,select]=useState<number>(),[edits,edit]=useState<Record<number,Point>>({})
 const [pan,move]=useState([0,0]),svg=useRef<SVGSVGElement>(null),drag=useRef<{i:number,x:number,y:number,ox:number,oy:number}|null>(null)
 function reset(){edit({});select(undefined);move([0,0]);scale(1)}
 useEffect(()=>{
  const ac=new AbortController();load(undefined);error(false);reset()
  fetch('/type/points/'+face+'.json',{signal:ac.signal}).then(r=>r.json()).then(x=>{if(!ac.signal.aborted)load(x as Atlas)}).catch(()=>{if(!ac.signal.aborted)error(true)})
  return ()=>ac.abort()
 },[face])
 if(!data)return <div className="tyEmpty">{err?'Outline unavailable':'Loading outlines…'}</div>
 const chars=Object.keys(data.glyphs),letter=data.glyphs[char]?char:chars[0],g=data.glyphs[letter],weights=data.weights,top=weights.length-1
 const f=clamp((weight-weights[0])/100,0,top),lo=Math.floor(f),hi=Math.ceil(f)
 const mix=(a:number,b:number)=>a+(b-a)*(f-lo)
 const coords=(i:number,j=i)=>g.on.map((on,n)=>({x:mix(g.coords[i][2*n],g.coords[j][2*n]),y:-mix(g.coords[i][2*n+1],g.coords[j][2*n+1]),on:!!on}))
 const pts=coords(lo,hi).map((p,i)=>edits[i]||p),focus=selected===undefined?null:pts[selected],u=data.units
 const {outline,skeleton}=paths(g,pts)
 const adv=mix(g.advance[lo],g.advance[hi])
 const size=Math.max(adv*1.26,u*1.35)/zoom,cx=adv/2+pan[0],cy=-u*.30+pan[1]
 const r=size*.008
 function save(){
  const l=Math.min(0,...pts.map(p=>p.x))-u*.15,t=Math.min(-data!.asc,...pts.map(p=>p.y))-u*.06
  const bounds=[l,t,Math.max(adv,...pts.map(p=>p.x))-l+u*.15,Math.max(-data!.desc,...pts.map(p=>p.y))-t+u*.06]
  const text='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+bounds.join(' ')+'"><path d="'+outline+'"/></svg>'
  blobOut(new Blob([text],{type:'image/svg+xml'}),'motif-'+face+'-'+letter.codePointAt(0)+'.svg')
 }
 return <div className="tyInspect">
  <div className="tyGlyphs" style={{fontFamily:faces[face].stack,fontStyle:faces[face].style,fontWeight:top?weight:400}}>{chars.map(ch=><button key={ch} aria-pressed={letter===ch} onClick={()=>{pick(ch);reset()}}>{ch}</button>)}</div>
  <div className="tyGrid">
   <div className="tyMeta"><strong>/{g.name}</strong><span>{g.on.length} points · {g.ends.length} contours</span>
    <button aria-label="Zoom out" onClick={()=>scale(clamp(zoom/1.25,.6,6))}><Minus/></button>
    <button onClick={()=>{scale(1);move([0,0])}}>{Math.round(zoom*100)}%</button>
    <button aria-label="Zoom in" onClick={()=>scale(clamp(zoom*1.25,.6,6))}><Plus/></button>
   </div>
   <svg ref={svg} className="tyOutline" role="img" aria-label={'Outline for '+letter} viewBox={[cx-size/2,cy-size/2,size,size].join(' ')}
    onWheel={e=>scale(clamp(zoom*Math.exp(-e.deltaY*.001),.6,6))}
    onPointerDown={e=>{
     const idx=(e.target as SVGElement).getAttribute('data-node'),i=idx===null?-1:+idx
     drag.current={i,x:e.clientX,y:e.clientY,ox:i<0?pan[0]:pts[i].x,oy:i<0?pan[1]:pts[i].y}
     select(i<0?undefined:i);e.currentTarget.setPointerCapture(e.pointerId)
    }}
    onPointerMove={e=>{
     const d=drag.current;if(!d)return
     const factor=size/Math.min(e.currentTarget.clientWidth,e.currentTarget.clientHeight)
     const dx=(e.clientX-d.x)*factor,dy=(e.clientY-d.y)*factor
     if(d.i<0)move([d.ox-dx,d.oy-dy])
     else edit({...edits,[d.i]:{x:Math.round(d.ox+dx),y:Math.round(d.oy+dy),on:pts[d.i].on}})
    }} onLostPointerCapture={()=>drag.current=null}>
    <path d={'M-10000 0H10000M0 -10000V10000M'+adv+' -10000V10000'} stroke="#49494a" fill="none" strokeWidth={r*.17} strokeDasharray={r*.76}/>
    {guide&&top>0&&[0,top].map(i=><path key={i} d={paths(g,coords(i)).outline} stroke={i?'#ff7351':'#76b9ff'} strokeWidth={r*.29} opacity=".83" fill="none"/>)}
    <path d={outline} fill={fill?'#f6f4ee33':'none'} stroke="#fff" strokeWidth={r*.28}/>
    {dots&&<><path d={skeleton} fill="none" stroke="#82dec4" opacity=".66" strokeWidth={r*.18}/>
    {pts.map((pt,i)=><g key={i} transform={'translate('+xy(pt)+')'}>
     <circle r={r*1.6} fill="transparent" data-node={i} onPointerEnter={()=>{if(!drag.current)select(i)}}/>
     <circle pointerEvents="none" r={selected===i?r*1.22:r*.74} fill={selected===i?'#ff5528':pt.on?'#76f5d5':'#1c1c1b'} stroke={pt.on?'#151515':'#ff825e'} strokeWidth={r*.28}/>
     {(labels||selected===i)&&<text pointerEvents="none" x={r*1.45} y={-r} fontSize={r*2.45} fill="#fff" stroke="#161615" strokeWidth={r*.6} paintOrder="stroke">{i}</text>}
    </g>)}</>}
   </svg>
   <div className="tyReadout">{focus?'#'+selected+' · '+(focus.on?'Anchor':'Handle')+' · x '+Math.round(focus.x)+'  y '+Math.round(-focus.y):'Drag points to reshape · Scroll to zoom'}</div>
  </div>
  <div className="tyPointFooter">
   <label>Weight <input type="range" aria-label="Outline weight" disabled={!top} min={weights[0]} max={weights[top]} value={clamp(weight,weights[0],weights[top])} onChange={e=>{change(+e.target.value);edit({})}}/>{clamp(weight,weights[0],weights[top])}</label>
   {top>0?<button aria-pressed={guide} onClick={()=>ghost(!guide)}><i/>{weights[0]} <i/>{weights[top]}</button>:<span>Regular master</span>}
   <button aria-pressed={fill} onClick={()=>show(!fill)}>Fill</button>
   <button aria-pressed={dots} onClick={()=>points(!dots)}>Points</button>
   <button aria-pressed={labels} onClick={()=>{points(true);ids(!labels)}}>IDs</button>
   <button onClick={reset} aria-label="Reset outline"><RotateCcw/></button>
   <button onClick={save} title="Export this glyph with edits"><Download/>SVG</button>
  </div>
 </div>
}
