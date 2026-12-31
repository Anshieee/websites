"use client"
import React,{useId,useState,useMemo} from 'react'
import {ChevronDown,Shuffle,Plus,Trash2,Download,Copy,ArrowUp,ArrowDown} from 'lucide-react'
import {bounds,paths,marks,inks,Layer,randomLayer} from './recipe'
import type {Design,MixOptions} from './design'
import {Trace} from './curve-editor'
import {blobOut} from './model'
const {sin,cos,PI}=Math,turn=PI*2
const round=(n:number)=>+n.toFixed(3)
function Geometry({l,d,id}:{l:Layer,d:Design,id:string}){
 const {mark,count:n,cycles,f0=0}= {...l,f0:l.offset*turn/360}
 const {accent,alt,ink,bg}=d
 const glyph=(d.title.replace(/\s/g,'')||'M').slice(0,1)
 const shape=mark==='Letter'?<text fontSize="130" y="42" textAnchor="middle" fontFamily={d.font.stack} fontWeight={d.weight}>{glyph}</text>:
 mark==='Tube'?<g stroke="none">
  <rect x="-52" y="-16" width="104" height="32" rx="5"/>
  <rect x="-52" y="-16" width="104" height="32" rx="5" fill={'url(#'+id+'roll)'}/>
  <rect x="-17" y="-52" width="34" height="104" rx="6"/>
  <rect x="-17" y="-52" width="34" height="104" rx="6" fill={'url(#'+id+'cross)'}/>
  <ellipse cx="0" cy="48" rx="17" ry="10"/>
  <ellipse cx="0" cy="48" rx="17" ry="10" fill="#000" opacity=".19"/>
  <ellipse cx="0" cy="48" rx="6" ry="3.7" fill="#000" opacity=".69"/>
  <ellipse cx="49" cy="0" rx="8" ry="16"/>
  <ellipse cx="49" cy="0" rx="8" ry="16" fill="#fff" opacity=".11"/>
  <ellipse cx="49" cy="0" rx="3.7" ry="6" fill="#000" opacity=".65"/>
 </g>:
 mark==='Star'?<polygon points={Array.from({length:12},(_,i)=>[cos(i*PI/6)*(i%2?19:51),sin(i*PI/6)*(i%2?19:51)].join(',')).join(' ')}/>:
 mark==='Blade'?<path d="M-56 -8Q-27 -66 56 0Q-23 60 -56 -8Z"/>:
 mark==='Arc'?<path d="M-50 20Q-25 -86 44 -34L51 -10Q-2 -43 -48 48Z"/>:
 mark==='Petal'?<path d="M0 -50C89 -4 16 4 0 50C-35 15 -76 -24 0 -50Z"/>:
 mark==='Diamond'?<path d="M0 -50L50 0L0 50L-50 0Z"/>:
 mark==='Box'?<rect x="-50" y="-50" width="100" height="100" rx={d.radius*.48}/>:
 mark==='Line'?<path d="M-50 0Q0 -35 50 0" fill="none"/>:
 mark==='Loop'?<path fillRule="evenodd" d="M-50 0a50 50 0 1 0 100 0a50 50 0 1 0 -100 0M-37 0a37 37 0 1 0 74 0a37 37 0 1 0 -74 0"/>:<circle r="50"/>
 let seed=l.seed+17
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)-.5
 const diamond=l.path==='Grid'&&l.mark==='Diamond'
 const r=l.radius*3.4,j=l.noise*2+d.drive*(diamond?0:.34),warp=(d.warp-50)/100
 const items=[]
 for(let i=0;i<n;i++){
  const u=i/n,v=(i+.5)/n-.5,a=u*turn+f0,osc=sin(cycles*a+f0),q=(i%cycles+.5)/cycles-.5,b=(Math.floor(i/cycles)+.5)/Math.ceil(n/cycles)-.5
  let x=0,y=0,z=cos(a),tilt=0
  switch(l.path){
   case 'Orbit':x=r*cos(a);y=r*sin(a)*(.82+.4*warp);tilt=u*360;break
   case 'Grid':x=q*r*2.5;y=b*r*(diamond?2.5:2.1);z=sin(a);break
   case 'Knot':{
    const rr=r*(.75+.31*cos(cycles*a+f0)+.22*warp*osc)
    x=rr*cos(2*a);y=rr*sin(2*a);z=osc;tilt=u*720+osc*35;break
   }
   case 'Wave':x=v*r*2.45;y=r*(.65*osc+.18*cos(d.folds*a));tilt=32*cos(cycles*a);break
   case 'Spiral':x=r*Math.sqrt(u)*cos(cycles*a);y=r*Math.sqrt(u)*sin(cycles*a);tilt=360*u*cycles;z=v*2;break
   case 'Stack':x=sin(f0)*v*r*.55;y=r*v*2;z=v*2;break
   case 'Field':{
    if(mark==='Tube'){
     const cols=Math.max(1,Math.ceil(Math.sqrt(n*1.6))),rows=Math.ceil(n/cols)
     x=((i%cols+.5)/cols-.5+rand()*.13)*r*3.5
     y=((Math.floor(i/cols)+.5)/rows-.5+rand()*.21)*r*2.1
    }else{x=rand()*2.38*r;y=rand()*2.38*r}
    z=rand()*2;tilt=sin(x*.013+f0)*cos(y*.01)*126;break
   }
   case 'Shell':{
    const h=Math.sqrt(1-4*v*v)
    x=r*h*cos(i*2.39996+f0);y=r*2*v;z=h*sin(i*2.39996+f0);tilt=110*z;break
   }
  }
  const base=diamond?l.size/100*2.56:l.size/32
  const k=base*(1+l.depth/135*z)
  const color=l.ink==='Trio'?[accent,bg,ink,bg,ink,accent,ink][i%7]:l.ink==='Ink'?ink:l.ink==='Paper'?bg:l.ink==='Accent'?accent:l.ink==='Duo'?i%2?accent:ink:l.ink==='Solid'?alt:'url(#'+id+(l.ink==='Chrome'?'chrome':'wash')+')'
  const spacing=diamond?0:warp*70*sin(a*d.frequency+f0)
  x+=rand()*j;y+=rand()*j+spacing
  const rot=tilt+l.offset+v*l.twist+(diamond?0:warp*54*cos(a*d.folds))
  items.push({z,el:<use key={i} href={'#'+id+'mark'} transform={'translate('+round(x)+' '+round(y)+') rotate('+round(rot)+') scale('+round(k)+' '+round(k*l.ratio/100)+')'} fill={l.ink==='Wire'?'none':color} stroke={mark==='Line'||l.ink==='Wire'?color:(i%3?ink:bg)} strokeWidth={Math.max(mark==='Line'||l.ink==='Wire'?.55:0,l.stroke*.16)}/>})
 }
 return <g opacity={l.opacity/100} transform={'translate('+l.x*5+' '+l.y*5+')'}>
  <defs>
   {mark==='Tube'&&['roll','cross'].map((axis,k)=><linearGradient key={k} id={id+axis} x2={k} y2={1-k}>
    <stop stopColor="#000" stopOpacity=".31"/><stop offset=".26" stopColor="#fff" stopOpacity=".21"/>
    <stop offset=".5" stopColor="#fff" stopOpacity=".02"/><stop offset=".89" stopColor="#000" stopOpacity=".44"/><stop offset="1" stopColor="#131313" stopOpacity=".22"/>
   </linearGradient>)}
   <g id={id+'mark'}>{shape}</g>
   <linearGradient id={id+'wash'} x2=".9" y2=".6"><stop stopColor={ink}/><stop offset=".31" stopColor={accent}/><stop offset=".6" stopColor={alt}/><stop offset="1" stopColor={ink}/></linearGradient>
   <radialGradient id={id+'chrome'} cx=".29" cy=".18" r=".87"><stop stopColor="white"/><stop offset=".18" stopColor={alt}/><stop offset=".5" stopColor={accent}/><stop offset=".86" stopColor={ink}/><stop offset="1" stopColor={bg}/></radialGradient>
  </defs>
  <g className="vMarks">{items.sort((a,b)=>a.z-b.z).map(x=>x.el)}</g>
 </g>
}
export function Vector({d,paused,layerSet=d.layers}:{d:Design,paused:boolean,layerSet?:Layer[]}){
 const id='v'+useId().replace(/[^a-zA-Z0-9]/g,'')
 const {engineFX:fx,frequency,effectMix,drift,motion,pattern}=d
 const strength=effectMix/100
 const n=Math.min(d.medium==="Curves"?4:12,frequency,Math.max(3,Math.floor(1600/layerSet.reduce((s,x)=>s+x.count,0)))),copies=Array.from({length:n},(_,i)=>i)
 const live=!paused&&(typeof window==="undefined"||!window.matchMedia("(prefers-reduced-motion: reduce)").matches)&&motion>0&&drift>0&&pattern!=='Static'
 const dur=(1550/(20+motion))+'s',m=drift*.01
 const grid=d.composition.scene==='Diamonds'&&d.medium==='Source'&&d.solo
 const geo=useMemo(()=>d.medium==='Curves'?d.drawings.map((l,i)=><Trace d={d} l={l} id={id+i} key={i} live={live}/>):layerSet.map((l,i)=><g key={i}>
  {live&&!!l.speed&&<animateTransform attributeName="transform" type="rotate" from="0" to={l.speed>0?'360':'-360'} dur={1000/Math.abs(l.speed)+'s'} repeatCount="indefinite"/>}
  <Geometry l={l} id={id+i} d={d}/>
 </g>),[layerSet,d,live,id])
 const main='#'+id+'main'
 const slice=['Slice','Scatter','Mirror'].includes(fx)
 const zoom=grid?1:d.zoom/100
 return <svg className="vArt" data-art="vector" viewBox={[-500*d.aspect,-500,1000*d.aspect,1000].join(' ')} preserveAspectRatio={grid?'none':'xMidYMid meet'} xmlns="http://www.w3.org/2000/svg" aria-hidden>
  <defs>
   <g id={id+'main'}>{geo}</g>
   {slice&&copies.map(i=><clipPath id={id+'cut'+i} key={i}><rect x="-800" y={-500+1000*i/n} width="1600" height={1000/n+.7}/></clipPath>)}
  </defs>
  <g transform={'scale('+d.aspect+' 1) rotate('+d.tilt+') scale('+zoom+')'}>
   <g>
    {live&&!grid&&(pattern==='Revolve'?<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur={24/m+'s'} repeatCount="indefinite"/>:
    pattern==='Breathe'?<animateTransform attributeName="transform" type="scale" values={'1;'+(1+m*.3)+';1;'+(1-m*.3)+';1'} dur={dur} repeatCount="indefinite"/>:
    pattern==='Float'?<animateTransform attributeName="transform" type="translate" values={'0 0;'+m*40+' '+m*-68+';0 0;'+m*-40+' '+m*68+';0 0'} dur={dur} repeatCount="indefinite"/>:
    <animateTransform attributeName="transform" type={pattern==='Tumble'?'skewX':'rotate'} values={'0;'+m*51+';0;'+m*-51+';0'} dur={dur} repeatCount="indefinite"/>)}
    {slice&&strength>0?copies.map(i=><g key={i} clipPath={'url(#'+id+'cut'+i+')'}><use href={main} transform={'translate('+sin(i*(fx==='Scatter'?23.9:.7)+d.phase)*170*strength+' 0) scale('+(fx==='Mirror'&&i%2?-1:1)+' 1)'}/></g>):<>
     {fx!=='Clean'&&strength>0&&copies.slice(1).map(i=>{
      const a=i/n,b=a*strength
      return <use key={i} href={main} opacity={strength*(1-a)*.65} style={fx==='Chromatic'?{filter:'hue-rotate('+i*39+'deg)'}:undefined} transform={fx==='Echo'?'translate('+b*255+' '+b*173+')':fx==='Tunnel'?'rotate('+b*240+') scale('+(1-a*.9)+')':fx==='Chromatic'?'translate('+(i%2?-1:1)*b*140+' 0)':'rotate('+b*166+')'}/>
     })}
     <use href={main}/>
    </>}
   </g>
  </g>
 </svg>
}
const fields={count:'Copies',cycles:'Turns / columns',radius:'Spread',size:'Size',ratio:'Aspect',twist:'Twist',offset:'Phase',noise:'Jitter',depth:'Depth',stroke:'Stroke',opacity:'Opacity',x:'Horizontal',y:'Vertical',speed:'Spin',seed:'Seed'}
export function Builder({d,set,save}:{d:Design,set:(o:MixOptions)=>void,save:()=>void}){
 const [idx,select]=useState(0),layers=d.layers,i=Math.min(idx,layers.length-1),a=layers[i]
 const commit=(layers:Layer[])=>set({medium:'Vector',layers})
 const edit=(patch:Partial<Layer>)=>commit(layers.map((x,k)=>k===i?{...x,...patch}:x))
 function add(l:Layer){if(layers.length<4){select(layers.length);commit([...layers,l])}}
 function swap(j:number){const list=layers.slice();list[i]=list[j];list[j]=a;commit(list);select(j)}
 return <section className="genEditor">
  <div className="mxRow"><h3>Generator</h3><button onClick={save}><Download/>SVG</button></div>
  <div className="genTabs">{layers.map((o,k)=><button key={k} aria-pressed={i===k} onClick={()=>select(k)}>{k+1} · {o.mark}</button>)}<button title="Add layer" aria-label="Add layer" disabled={layers.length>=4} onClick={()=>add(randomLayer())}><Plus/></button></div>
  <div className="mxRow"><button onClick={()=>edit(randomLayer())}><Shuffle/>New shape</button>
   <button title="Duplicate layer" aria-label="Duplicate layer" disabled={layers.length>=4} onClick={()=>add({...a,offset:(a.offset+34)%360})}><Copy/></button>
   <button title="Move back" aria-label="Move back" disabled={!i} onClick={()=>swap(i-1)}><ArrowDown/></button>
   <button title="Move forward" aria-label="Move forward" disabled={i===layers.length-1} onClick={()=>swap(i+1)}><ArrowUp/></button>
   <button title="Delete layer" aria-label="Delete layer" disabled={layers.length===1} onClick={()=>{commit(layers.filter((_,k)=>k!==i));select(Math.max(0,i-1))}}><Trash2/></button>
  </div>
  {([['path','Path',paths],['mark','Shape',marks],['ink','Material',inks]] as const).map(([k,name,options])=><label className="mxChoice" key={k}>{name}<span><select aria-label={name} value={a[k]} onChange={e=>edit({[k]:e.target.value})}>{options.map(x=><option key={x}>{x}</option>)}</select><ChevronDown/></span></label>)}
  {(Object.keys(fields) as (keyof typeof fields)[]).map(k=><label key={k} className="mxRange"><span>{fields[k]}</span><input aria-label={fields[k]} type="range" min={bounds[k][0]} max={bounds[k][1]} value={a[k]} onChange={e=>edit({[k]:e.target.valueAsNumber})}/><output>{a[k]}</output></label>)}
 </section>
}
export function svgExport(root:HTMLElement|null,d:Design){
 const svg=root?.querySelector('.mxSourceSVG svg[data-art],.mxWindow .mxCanvas svg[data-art]')
 if(!svg)return false
 const copy=svg.cloneNode(true) as SVGSVGElement
 copy.setAttribute('width',String(Math.round(1200*d.aspect)));copy.setAttribute('height','1200')
 copy.removeAttribute('class')
 blobOut(new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml'}),'motif-'+(d.medium==='Curves'?d.drawings[0].style:d.layers[0].path).toLowerCase()+'.svg')
 return true
}
