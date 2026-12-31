"use client"
import React,{useMemo,useRef,useState,useId} from 'react'
import {ChevronDown,Copy,Download,Eye,EyeOff,Maximize2,Minimize2,MousePointer2,Pencil,Plus,Shuffle,Trash2,ArrowDown,ArrowUp,X} from 'lucide-react'
import type {Design,MixOptions} from './design'
import {blends,curveBounds,Drawing,guide,limit,line,mutate,pathsFor,point,Point,randomDrawing,styles} from './curves'
const hue=(d:Design,s:string)=>s==='accent'||s==='ink'||s==='alt'||s==='bg'?d[s]:s
export function Trace({d,l,id,live=false}:{d:Design,l:Drawing,id:string,live?:boolean}){
 const {warp,drive,frequency}=d
 const paths=useMemo(()=>l.hidden?[]:pathsFor(l,warp,drive,frequency),[l,warp,drive,frequency])
 if(l.hidden)return null
 const fill=l.style==='Ribbons',dots=l.style==='Dots',width=l.stroke/10
 const from=hue(d,l.from),to=hue(d,l.to)
 return <g transform="translate(-500 -500)" style={{mixBlendMode:l.blend}} opacity={l.opacity/100}>
  <g>
  {live&&l.spin!==0&&<animateTransform attributeName="transform" type="rotate" from="0 500 500" to={(l.spin>0?360:-360)+' 500 500'} dur={740/Math.abs(l.spin)+'s'} repeatCount="indefinite"/>}
  <defs><linearGradient id={id+'linear'} gradientUnits="userSpaceOnUse" x1="125" y1="100" x2="830" y2="850">
   <stop stopColor={from}/><stop offset=".46" stopColor={to}/><stop offset=".77" stopColor={from}/><stop offset="1" stopColor={to}/>
  </linearGradient></defs>
  <g fill={fill?'url(#'+id+'linear)':'none'} stroke={fill?'none':'url(#'+id+'linear)'} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dots?'.1 '+(width*2.7+2.5):undefined}>
   {paths.map((path,i)=><path key={i} d={path} fillRule="evenodd"/>)}
  </g></g>
 </g>
}
type Setter=(mix:MixOptions,group?:string)=>void
type BoardProps={d:Design,layer:number,change:Setter,expand:()=>void,big?:boolean}
const dist=(p:Point,q:Point)=>Math.hypot(p[0]-q[0],p[1]-q[1])
function simplify(input:Point[]):Point[]{
 const lengths=[0]
 for(let i=1;i<input.length;i++)lengths.push(lengths[i-1]+dist(input[i],input[i-1]))
 const length=lengths.at(-1)!
 if(length<1)return input.slice(0,2)
 const n=limit(length/47,4,48)
 let j=1
 return Array.from({length:n},(_,i)=>{
  const x=i*length/(n-1)
  while(j<input.length-1&&lengths[j]<x)j++
  const a=input[j-1],b=input[j],t=(x-lengths[j-1])/Math.max(.01,lengths[j]-lengths[j-1])
  return point(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
 })
}
function insert(points:Point[],p:Point,closed:boolean){
 let best=Infinity,index=0
 for(let i=0;i<points.length-(closed?0:1);i++){
  const a=points[i],b=points[(i+1)%points.length],gap=dist(p,a)+dist(p,b)-dist(a,b)
  if(gap<best){best=gap;index=i+1}
 }
 return index
}
const fields={count:'Density',stroke:'Weight',turn:'Twist',smooth:'Smooth',wave:'Ripple',pitch:'Waves',bias:'Spacing',shift:'Shear',rotation:'Rotate',radius:'Scale',x:'Horizontal',y:'Vertical',opacity:'Opacity',spin:'Spin',seed:'Seed'}
export function Board({d,layer,change,expand,big=false}:BoardProps){
 const [side,choose]=useState<'a'|'b'>('b'),[pen,draw]=useState(false),[selected,select]=useState(-1)
 const [trace,traceLine]=useState<Point[]>([])
 const id='p'+useId().replace(/[^a-zA-Z0-9]/g,'')
 const drag=useRef<{index:number,group:string,box:DOMRect,path:Point[],moved:boolean}|null>(null)
 const index=Math.min(layer,d.drawings.length-1),l=d.drawings[index],nodes=l[side]
 function commit(next:Point[],group?:string){
  change({medium:'Curves',drawings:d.drawings.map((item,i)=>index===i?{...item,[side]:next,hidden:false}:item)},group)
 }
 const position=(e:React.PointerEvent,box:DOMRect)=>point(1000*(e.clientX-box.left)/box.width,1000*(e.clientY-box.top)/box.height)
 function down(e:React.PointerEvent<SVGSVGElement>){
  if(e.button!==0||drag.current)return
  const box=e.currentTarget.getBoundingClientRect(),p=position(e,box)
  let min=12*1000/box.width,ix=-1
  nodes.forEach((q,j)=>{if(dist(p,q)<min){min=dist(p,q);ix=j}})
  if(pen)ix=-1
  if(!pen&&ix<0){
   if(nodes.length>=48)return
   ix=insert(nodes,p,l.closed)
   const list=nodes.slice();list.splice(ix,0,p);commit(list,'point'+e.timeStamp)
  }
  select(ix);e.currentTarget.setPointerCapture(e.pointerId)
  drag.current={index:ix,box,group:'point'+e.timeStamp,path:[p],moved:false}
  if(pen)traceLine([p])
 }
 function move(e:React.PointerEvent<SVGSVGElement>){
  const active=drag.current
  if(!active||!e.currentTarget.hasPointerCapture(e.pointerId))return
  const p=position(e,active.box)
  if(pen){
   if(dist(p,active.path.at(-1)!)<5)return
   active.path.push(p);traceLine(active.path.slice())
  }else{
   const list=nodes.slice();list[active.index]=p;commit(list,active.group)
  }
  active.moved=true
 }
 function up(){
  const active=drag.current
  if(pen&&active?.moved){
   const list=simplify(active.path)
   if(l.closed&&list.length>3&&dist(list[0],list.at(-1)!)<18)list.pop()
   commit(list);draw(false)
  }
  drag.current=null;traceLine([])
 }
 function remove(i:number){if(i<0||i>=nodes.length||nodes.length<=2)return;commit(nodes.filter((_,j)=>i!==j));select(-1)}
 const other=side==='a'?'b':'a'
 return <div className={'curveBoard'+(big?' bigBoard':'')}>
  <div className="curveBar">
   {(['a','b'] as const).map(s=><button key={s} aria-pressed={side===s} onClick={()=>{choose(s);select(-1)}}>Path {s.toUpperCase()}</button>)}
   <button aria-pressed={!pen} aria-label="Edit points" title="Edit points" onClick={()=>draw(false)}><MousePointer2/></button>
   <button aria-pressed={pen} aria-label="Draw freehand" title="Draw freehand" onClick={()=>draw(true)}><Pencil/></button>
   <button disabled={selected===-1||!nodes[selected]||nodes.length<=2} aria-label="Delete point" title="Delete point" onClick={()=>remove(selected)}><Trash2/></button>
   <button onClick={expand} aria-label={big?'Close drawing board':'Expand drawing board'} title={big?'Close drawing board':'Expand drawing board'}>{big?<Minimize2/>:<Maximize2/>}</button>
  </div>
  <div className="curveField">
   <svg className="curvePad" role="group" aria-label={'Path '+side.toUpperCase()+' editor'} viewBox="0 0 1000 1000" style={{backgroundColor:d.bg,cursor:pen?'crosshair':'copy'}} onPointerDown={down} onPointerMove={move} onPointerUp={up} onLostPointerCapture={up} onPointerCancel={up}>
    <defs><pattern id={id+'dots'} width="50" height="50" patternUnits="userSpaceOnUse"><circle fill={d.ink} opacity=".55" cx="25" cy="25" r="2.2"/></pattern></defs>
    <rect width="1000" height="1000" fill={'url(#'+id+'dots)'}/>
    <g opacity={pen?.26:.54} transform="translate(500 500)"><Trace d={d} l={l} id={id}/></g>
    <path d={guide(l,other)} stroke={d.ink} opacity=".83" strokeDasharray="12 12" fill="none" strokeWidth={big?2:4}/>
    <path d={trace.length?line(trace,false):guide(l,side)} fill="none" stroke="#ff5827" strokeWidth={big?4:7}/>
    {!pen&&nodes.map(([x,y],j)=><circle key={j} cx={x} cy={y} r={big?(j===selected?10:7):(j===selected?21:14)} stroke={j===selected?'#fff':'#ff521b'} fill={j===selected?'#ff521b':'#fff'} strokeWidth={big?3:6} tabIndex={0} role="button" aria-label={'Point '+(j+1)} onFocus={()=>select(j)}
      onKeyDown={e=>{
       if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();remove(j)}
       if(!e.key.startsWith('Arrow'))return
       e.preventDefault();e.stopPropagation()
       const step=e.shiftKey?20:4,copy=nodes.slice()
       copy[j]=point(x+(e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0),y+(e.key==='ArrowUp'?-step:e.key==='ArrowDown'?step:0))
       commit(copy,'key'+j)
      }}/>)}
   </svg>
  </div>
  <p>{pen?'Draw to replace path '+side.toUpperCase()+'. Lift to apply.':'Drag a point to reshape. Tap empty space to add one.'}</p>
 </div>
}
export function CurveTools({d,layer,choose,change,save,big,expand}:{d:Design,layer:number,choose:(n:number)=>void,change:Setter,save:()=>void,big:boolean,expand:()=>void}){
 const {drawings}=d,i=Math.min(layer,drawings.length-1),l=drawings[i]
 const commit=(next:Drawing[],group?:string)=>change({medium:'Curves',drawings:next},group)
 const patch=(o:Partial<Drawing>,group?:string)=>commit(drawings.map((v,j)=>j===i?{...v,...o}:v),group)
 function add(n:Drawing){choose(drawings.length);commit([...drawings,n])}
 function swap(j:number){const copy=drawings.slice();copy[i]=drawings[j];copy[j]=l;choose(j);commit(copy)}
 function range(k:keyof typeof curveBounds){
  const [min,max]=curveBounds[k]
  return <label key={k} className="mxRange"><span>{fields[k]}</span><input type="range" aria-label={fields[k]} min={min} max={max} value={l[k]} style={{'--progress':100*(l[k]-min)/(max-min)+'%'} as React.CSSProperties} onChange={e=>patch({[k]:e.target.valueAsNumber},k+i)}/><output>{l[k]}</output></label>
 }
 return <>
  <section className="genEditor">
   <div className="mxRow"><h3>Layers</h3><button onClick={save}><Download/>SVG</button></div>
   <div className="genTabs">{drawings.map((o,k)=><button key={k} aria-pressed={i===k} onClick={()=>choose(k)}>{o.hidden&&<EyeOff/>}{k+1} · {o.style}</button>)}<button aria-label="Add curve layer" title="Add curve layer" disabled={drawings.length>=8} onClick={()=>add({...randomDrawing(),opacity:75})}><Plus/></button></div>
   <div className="mxRow">
    <button onClick={()=>patch(mutate(l,65))}><Shuffle/>Vary</button>
    <button title="Duplicate layer" aria-label="Duplicate layer" disabled={drawings.length>=8} onClick={()=>add({...l,rotation:(l.rotation+193)%360-180})}><Copy/></button>
    <button title="Move back" aria-label="Move back" disabled={!i} onClick={()=>swap(i-1)}><ArrowDown/></button>
    <button title="Move forward" aria-label="Move forward" disabled={i===drawings.length-1} onClick={()=>swap(i+1)}><ArrowUp/></button>
    <button onClick={()=>patch({hidden:!l.hidden})} aria-label={l.hidden?'Show layer':'Hide layer'}>{l.hidden?<EyeOff/>:<Eye/>}</button>
    <button title="Delete layer" aria-label="Delete layer" disabled={drawings.length===1} onClick={()=>{commit(drawings.filter((_,j)=>j!==i));choose(Math.max(0,i-1))}}><Trash2/></button>
   </div>
   {!big?<Board d={d} key={i} layer={i} change={change} expand={expand}/>:<button className="mxUse" onClick={expand}><X/>Return to preview</button>}
   <div className="curveBar curveActions">
    <button aria-pressed={l.closed} onClick={()=>patch({closed:!l.closed})}>{l.closed?'Closed':'Open'}</button>
    <button onClick={()=>patch({a:l.b,b:l.a})}>Swap A / B</button>
    <button onClick={()=>patch({b:l.a.map(([x,y])=>point(1000-x,y))})}>Mirror A</button>
   </div>
   <label className="mxChoice">Render<span><select aria-label="Render" value={l.style} onChange={e=>patch({style:e.target.value as Drawing['style']})}>{styles.map(o=><option key={o}>{o}</option>)}</select><ChevronDown/></span></label>
   {(['count','stroke','turn','smooth','wave','pitch','bias','shift'] as const).map(range)}
  </section>
  <section className="genEditor">
   <div className="mxRow"><h3>Layer colour</h3><button onClick={()=>patch({from:'ink',to:'accent'})}>Use palette</button></div>
   {(['from','to'] as const).map(k=><div className="curveInk" key={k}><label><input type="color" value={hue(d,l[k])} aria-label={k+' colour'} onChange={e=>patch({[k]:e.target.value},i+k)}/>{k==='from'?'Start':'End'}</label>{(['ink','accent','alt','bg'] as const).map(f=><button key={f} onClick={()=>patch({[k]:f})} style={{background:d[f]}} aria-label={k+' '+f} aria-pressed={l[k]===f}/>)}</div>)}
   <label className="mxChoice">Blend mode<span><select value={l.blend} aria-label="Blend mode" onChange={e=>patch({blend:e.target.value as Drawing['blend']})}>{blends.map(s=><option key={s}>{s}</option>)}</select><ChevronDown/></span></label>
   {range('opacity')}
  </section>
  <section className="genEditor">
   <h3>Position & motion</h3>
   {(['radius','rotation','x','y','spin','seed'] as const).map(range)}
  </section>
 </>
}
