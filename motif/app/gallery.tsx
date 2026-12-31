"use client"
import React,{useEffect,useState,useRef,useMemo,useLayoutEffect} from 'react'
import {Plus,Minus,ChevronLeft,ChevronRight} from 'lucide-react'
import {Site,topics,ideas,hues,number,host} from './model'
import {Wall} from './wall'
import {Ring} from './ring'
import {Explorer} from './explorer'
import {Mark,Cover,GalleryProps,ItemProps,Pick} from './art'
export {Mark,Cover} from './art'
function Tile({s,index,opt,style,onHover,badge}:ItemProps){
 return <div className={'tile '+(opt.selected.includes(s.id)?'chosen':'')} style={style} onMouseEnter={()=>onHover?.(s)} onMouseLeave={()=>onHover?.(null)}>
 <button className="tileOpen" aria-label={'Explore '+s.name} onFocus={()=>onHover?.(s)} onBlur={()=>onHover?.(null)} onClick={e=>opt.open(s,e.currentTarget)}><span className="art"><Cover s={s} compact/></span><span className="caption"><span>{s.name}</span></span>{badge&&<small className="keytag">{badge}</small>}</button>
 <Pick s={s} opt={opt}/></div>
}
function measure(){
 const area=useRef<HTMLDivElement>(null)
 const [wh,size]=useState([0,0])
 useLayoutEffect(()=>{const a=area.current!;const ro=new ResizeObserver(()=>size([a.clientWidth,a.clientHeight]));ro.observe(a);return()=>ro.disconnect()},[])
 return {area,w:wh[0],h:wh[1]}
}
function Controls({z,zoom,fit}:{z:number,zoom:(d:number)=>void,fit:()=>void}){
 return <div className="magnify"><button aria-label="Zoom out" disabled={z<=.7} onClick={()=>zoom(-1)}><Minus/></button><button aria-label="Fit gallery" onClick={fit} title="Reset zoom and position">{Math.round(z*100)}%</button><button aria-label="Zoom in" disabled={z>=2} onClick={()=>zoom(1)}><Plus/></button></div>
}
const scaled=(v:number)=>Math.round(Math.max(.7,Math.min(2,v))*10)/10
function useDrag(limit?:(x:number,y:number,z:number)=>[number,number]){
 const [off,move]=useState([0,0]),[z,scale]=useState(1)
 const point=useRef<{x:number,y:number,a:number,b:number,el:HTMLElement}|null>(null)
 const dragged=useRef(false)
 const bind={
 onPointerDown:(e:React.PointerEvent<HTMLDivElement>)=>{dragged.current=false;if(e.button!==0)return;point.current={x:e.clientX,y:e.clientY,a:off[0],b:off[1],el:e.currentTarget}},
 onPointerMove:(e:React.PointerEvent<HTMLDivElement>)=>{const p=point.current;if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;if(!dragged.current&&Math.hypot(dx,dy)<5)return;dragged.current=true;p.el.setPointerCapture(e.pointerId);p.el.classList.add('dragging');const x=p.a+dx,y=p.b+dy;move(limit?limit(x,y,z):[x,y])},
 onPointerUp:()=>{point.current?.el.classList.remove('dragging');point.current=null},
 onPointerCancel:()=>{point.current?.el.classList.remove('dragging');point.current=null;dragged.current=false},
 onClickCapture:(e:React.MouseEvent)=>{if(dragged.current&&e.detail){e.preventDefault();e.stopPropagation();dragged.current=false}}}
 function zoom(d:number){scale(a=>{const b=scaled(a+.2*d);return b});if(d<0&&z<=1.2&&limit)move([0,0])}
 function fit(){move([0,0]);scale(1)}
 return {off,move,z,zoom,fit,bind}
}
function Clusters(opt:GalleryProps){
 const {w,h,area}=measure()
 const compact=w<740||h>w*1.04
 const [axis,changeAxis]=useState<'topic'|'idea'>('topic')
 const [branch,choose]=useState(''),[hot,highlight]=useState(''),[page,paginate]=useState(0)
 const labels=axis==='topic'?topics:ideas
 const groups=useMemo(()=>labels.map((name,i)=>({name,color:hues[i],items:opt.sites.filter(s=>s[axis]===name)})).filter(g=>g.items.length),[labels,opt.sites,axis])
 const group=groups.find(g=>g.name===branch) || (groups.length===1?groups[0]:null)
 const batch=compact?6:12
 const pages=group?Math.ceil(group.items.length/batch):1
 const current=page%pages
 const items=group?.items.slice(current*batch,(current+1)*batch)||[]
 const {off,z,zoom,fit,bind}=useDrag((x,y,scale)=>[Math.max(-w*scale*.45,Math.min(x,w*scale*.45)),Math.max(-h*scale*.45,Math.min(y,h*scale*.45))])
 function select(next:string){
  choose(next);highlight('');paginate(0);fit()
 }
 function swap(){
  changeAxis(axis==='topic'?'idea':'topic');select('')
 }
 function turn(d:number){paginate((current+d+pages)%pages);highlight('');fit()}
 function back(){if(groups.length===1)opt.clear();else select('')}
 const swapName=axis==='topic'?'Group by effect':'Group by technique'
 useEffect(()=>{
  const el=area.current!
  function wheel(e:WheelEvent){
   if(e.metaKey||e.ctrlKey)return
   e.preventDefault()
   if(Math.abs(e.deltaY)>1&&Date.now()-stamp>125){stamp=Date.now();zoom(e.deltaY<0?1:-1)}
  }
  let stamp=0
  el.addEventListener('wheel',wheel,{passive:false})
  return ()=>el.removeEventListener('wheel',wheel)
 },[])
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if(e.altKey||e.metaKey||e.ctrlKey||document.querySelector('[aria-modal=true],.fly')||e.target instanceof HTMLInputElement)return
   switch(e.key){
    case 'Escape':if(group)back();break
    case '0':fit();break
    case '-':zoom(-1);break
    case '+':case '=':zoom(1);break
    case 'ArrowLeft':if(pages>1)turn(-1);else return;break
    case 'ArrowRight':if(pages>1)turn(1);else return;break
    default:return
   }
   e.preventDefault()
  }
  window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key)
 })
 // Six branches stay visible at phone widths. The second level fans sites
 // out around the selected technique or effect without obscuring the centre.
 const n=group?items.length:groups.length
 const cx=w/2,cy=h/2
 const side=compact?.171:.131
 function layout(count:number){
  if(count===1)return [[.5,.18]]
  if(count===2)return [[.5,.18],[.5,.82]]
  if(count===3)return [[.5,.18],[.77,.77],[.23,.77]]
  if(count===4)return [[.25,.19],[.75,.19],[.75,.81],[.25,.81]]
  if(count===5)return [[.5,.16],[1-side,.42],[.735,.83],[.265,.83],[side,.42]]
  if(count===6){
   const top=compact?.255:.286
   return [[top,.17],[1-top,.17],[1-side,.5],[1-top,.83],[top,.83],[side,.5]]
  }
  const columns=count>=10?4:3
  const rest=count-2*columns
  const across=Array.from({length:columns},(_,i)=>[.5+(i-(columns-1)/2)*(columns===4?.2:.245),.158])
  const sides=(left:boolean)=>Array.from({length:left?Math.floor(rest/2):Math.ceil(rest/2)},(_,i,)=>[left?.105:.895,(rest>=3&&(!left||rest===4))?.35+i*.3:.5])
  return [...across,...sides(false),...across.slice().reverse().map(p=>[p[0],.842]),...sides(true).reverse()]
 }
 const positions=layout(n).map(([x,y])=>({x:x*w,y:y*h}))
 const unit=group?(compact?Math.min(w*.291,h*.222):Math.min(w*(n>=10?.148:n>6?.161:.195),h*(n>6?.24:.288))):(compact?Math.min(w*.233,h*.213):Math.min(w*.145,h*.228))
 const height=unit*.647+(group?(h>500?28:19):(h>400?38:24))
 const flower=compact?Math.min(w*.199,h*.23):Math.min(w*.126,h*.236)
 const secondary=(s:Site)=>axis==='topic'?s.idea:s.topic
 const slots=group?items.map(s=>({name:s.id,color:hues[(axis==='topic'?ideas:topics).indexOf(secondary(s))]})):groups
 const backName=groups.length===1?'All sites':'All groups'
 return <>
  <div className="atlas stage" ref={area} {...bind}>
   {w>0&&<div className="drawing" style={{transform:'translate('+off[0]+'px,'+off[1]+'px) scale('+z+')'}}>
    <svg className="wires" width={w} height={h} viewBox={'0 0 '+w+' '+h} fill="none" aria-hidden>
     {[.4,.72,1].map((r,i)=><ellipse key={r} cx={cx} cy={cy} rx={w*.37*r} ry={h*.342*r} stroke="#141612" strokeOpacity={i===1?.23:.16} strokeDasharray={i===1?'1 4':'2 6'}/>)}
     {positions.map(({x,y},i)=>{
      const {name,color}=slots[i],on=hot===name
      const near=Math.abs(y-cy)<h*.14
      const d='M'+cx+' '+cy+' C'+(near?cx+(x-cx)*.61:cx)+' '+(near?cy:cy+(y-cy)*.72)+' '+(near?cx+(x-cx)*.39:x)+' '+(near?y:cy+(y-cy)*.31)+' '+x+' '+y
      return <g className="branches" key={name} opacity={hot&&!on?.2:1}>
       <path d={d} stroke={on?color:'#8e8e87'} strokeWidth={on?1.75:1}/>
       <circle r={on?4:2.6} fill={color}><animateMotion dur={on?'1.65s':(5+i*.24)+'s'} begin={-i*.77+'s'} repeatCount="indefinite" path={d}/></circle>
      </g>
     })}
    </svg>
    {group?<div className="atlasFocus" style={{width:compact?(n>4?w*.321:w*.5):w*.435}}>
      <button className="groupReturn" aria-label={backName} onClick={back}><i style={{background:group.color}}/>{backName}</button>
      <strong>{group.name}</strong>
      {pages>1?<div className="groupPages">
       <button aria-label="Previous set" onClick={()=>turn(-1)}><ChevronLeft/></button>
       <span>{current+1} / {pages}</span>
       <button aria-label="Next set" onClick={()=>turn(1)}><ChevronRight/></button>
      </div>:<small>{group.items.length} {group.items.length===1?'site':'sites'}</small>}
    </div>:<button className="heart" onClick={swap} title={swapName} aria-label={swapName} style={{width:flower,left:cx,top:cy}}><Mark large/><span className="swapLabel">{swapName}</span></button>}
    {group?items.map((s,i)=>{
     const {x,y}=positions[i]
     return <Tile key={s.id} s={s} opt={{...opt,open:(s,el)=>opt.open(s,el,group.items)}} index={i} onHover={b=>highlight(b?.id||'')} badge={h>475?secondary(s):undefined}
      style={{position:'absolute',left:x-unit/2,top:y-(height+(h>475?15:0))/2,width:unit,opacity:hot&&hot!==s.id?.57:1,animationDelay:(i*23)+'ms'}}/>
    }):groups.map((g,i)=>{
     const {x,y}=positions[i]
     return <button key={g.name} className="cluster" style={{left:x,top:y,width:unit,animationDelay:i*43+'ms'}} aria-label={'Explore '+g.name+', '+g.items.length+' sites'}
      onMouseEnter={()=>highlight(g.name)} onMouseLeave={()=>highlight('')} onFocus={()=>highlight(g.name)} onBlur={()=>highlight('')} onClick={()=>select(g.name)}>
      <span className="pile">{g.items.slice(0,3).reverse().map(s=><span key={s.id} className="art"><Cover s={s} compact/></span>)}</span>
      <span className="clusterLabel"><i style={{background:g.color}}/>{g.name}<small>{g.items.length}</small></span>
     </button>
    })}
   </div>}
  </div>
  <div className="corner leftside atlasSwitch" role="group" aria-label="Group sites by">
    <button onClick={()=>axis!=='topic'&&swap()} aria-pressed={axis==='topic'}>Technique</button>
    <button onClick={()=>axis!=='idea'&&swap()} aria-pressed={axis==='idea'}>Effect</button>
  </div>
  <Controls z={z} zoom={zoom} fit={fit}/>
 </>
}
function Rows(opt:GalleryProps){
 const [a,set]=useState(opt.sites[0])
 return <div className="stage indexView"><section><div className="tableHead"><span>Website</span><span>Technique</span><span>Effect</span></div>
 {opt.sites.map((s,i)=><div key={s.id} className={'row '+(a===s?'now':'')} onMouseEnter={()=>set(s)} onFocus={()=>set(s)}><button className="rowTitle" onClick={e=>opt.open(s,e.currentTarget)}><span><small>{number(i+1)}</small>{s.name}</span><span>{s.topic}</span><span>{s.idea}</span></button><Pick opt={opt} s={s}/></div>)}</section>
 <aside key={a.id}><button aria-label={'Open '+a.name} onClick={e=>opt.open(a,e.currentTarget)}><span className="art"><Cover s={a}/></span></button><p>{a.method}</p><small>{host(a.url)}</small></aside></div>
}
export function Gallery(opt:GalleryProps){
 if(!opt.sites.length&&opt.mode!=="Atlas")return <div className="blank"><Mark large/><h2>No matching sites</h2><button className="outlined" onClick={opt.clear}>Show all sites</button></div>
 return opt.mode==='Wall'?<Wall {...opt}/>:opt.mode==='Ring'?<Ring {...opt}/>:opt.mode==='Index'?<Rows {...opt}/>:<Explorer {...opt} Clusters={Clusters}/>
}
