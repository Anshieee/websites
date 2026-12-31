"use client"
import React,{useState,useLayoutEffect,useRef,useMemo} from 'react'
import {Plot,Trail} from './routes'
import {Aperture,Columns2,Link2,Crosshair,Route,Blend,AudioLines,ChartNetwork,Check,ChevronLeft,ChevronRight,Dices,MoveUpRight,Plus,SlidersHorizontal,Spline,X} from 'lucide-react'
import {Cover,GalleryProps} from './art'
import {topics,ideas,hues,Site} from './model'
import {FocusView} from './focus'
import {views,lenses,pickItem,characteristics,filters,hex,shareable,frameNumber,type View,type Lens} from './atlas-data'
import {byHue,pigment,wrap,related,clamp,matchPalette} from './traits'

type MapProps={w:number,h:number,sites:Site[],current:Site,pick:(s:Site)=>void,peek:(s?:Site)=>void,pointer?:Site,filter:(k:string)=>void,topic:string,idea:string,all:Site[],open:GalleryProps['open'],scope:Site[]}
function Flow({w,h,sites,current,pick,peek,pointer,filter,topic,idea,all}:MapProps){
 const portrait=w<685&&h>Math.min(185,w*.72)
 const W=portrait?h:w,H=portrait?w:h
 const left=portrait?Math.min(53,W*.26):Math.min(W*.32,clamp(W*.14,116,222)),right=W-left
 const total=sites.length
 const cols=Math.min(total,Math.ceil(Math.sqrt(total*(right-left)/H*(portrait?1.62:.68))))
 const rows=Math.ceil(total/cols),sw=(right-left)/(cols+.7),sh=H/(rows+.5)
 const width=Math.min(portrait?sh*.92:sw*.83,portrait?sw*1.2:sh*1.13,Math.min(w*.255,191))
 const pos=(x:number,y:number)=>({left:portrait?y:x,top:portrait?x:y})
 const point=(x:number,y:number)=>portrait?y+' '+x:x+' '+y
 const [lit,light]=useState('')
 const port=(i:number)=>(i+.5)*H/6
 const cards=useMemo(()=>{
  const sorted=sites.slice().sort((a,b)=>topics.indexOf(a.topic)-topics.indexOf(b.topic)||ideas.indexOf(a.idea)-ideas.indexOf(b.idea))
  // Distribute branches across lanes and preserve the terminal ordering.
  return Array.from({length:cols},(_,i)=>{
   const weight=(i+1)/(cols+1)
   const rank=(s:Site)=>topics.indexOf(s.topic)*(1-weight)+ideas.indexOf(s.idea)*weight
   return sorted.filter((_,j)=>j%cols===i).sort((a,b)=>rank(a)-rank(b))
  })
 },[sites,cols])
 const focus=pointer||current
 const wires:React.ReactNode[]=[],nodes:React.ReactNode[]=[]
 cards.forEach((column,i)=>column.forEach((s,j)=>{
  const from=topics.indexOf(s.topic),to=ideas.indexOf(s.idea)
  const x=left+sw*(i+.85)
  const y=H/2+(j-(column.length-1)/2)*sh+(i%2?1:-1)*sh*.15
  const start=port(from),end=port(to),a=left-9,b=right+9
  const path='M'+point(a,start)+' C'+point((x+a)/2,start)+' '+point(x-(x-a)*.42,y)+' '+point(x,y)+' C'+point(x+(b-x)*.42,y)+' '+point((b+x)/2,end)+' '+point(b,end)
  const on=lit?[s.topic,s.idea].includes(lit):focus===s
  const color=hues[from]
  wires.push(<g key={s.id} opacity={on?1:lit||pointer?.095:.32}>
   <path d={path} stroke={color} strokeWidth={on?2.1:1.05} fill="none"/>
   {on&&<circle r="3.3" fill={color}><animateMotion dur="2.8s" path={path} repeatCount="indefinite"/></circle>}
  </g>)
  nodes.push(<button key={s.id} title={s.name+' · '+s.topic+' → '+s.idea} aria-label={'Trace '+s.name} aria-pressed={current===s} onPointerEnter={e=>{if(e.pointerType==='mouse')peek(s)}} onPointerLeave={()=>peek()} onFocus={()=>peek(s)} onBlur={()=>peek()} onClick={()=>pick(s)}
   className={'exNode'+(on?' lit':'')+(pointer===s?' hover':'')} style={{...pos(x,y),width,opacity:lit&&!on?.3:1,'--node':color} as React.CSSProperties}>
    <Cover s={s} compact/>
   </button>)
 }))
 return <div className={'exFlow'+(portrait?' vertical':'')}>
  <svg width={w} height={h} aria-hidden="true">{wires}</svg>
  {[topics,ideas].map((list,k)=>list.map((l,i)=>{
   const field=k?'idea':'topic',other=k?'topic':'idea'
   const count=all.filter(s=>s[field]===l&&(!(k?topic:idea)||s[other]===(k?topic:idea))).length
   const on=l===(k?idea:topic)
   return <button key={l} className={'terminal '+(k?'sink':'origin')+(!lit&&focus[field]===l?' linked':'')} style={{...pos(k?right+9:left-9,port(i)),'--terminal':hues[k?topics.indexOf(focus.topic):i]} as React.CSSProperties}
     onPointerEnter={e=>{if(e.pointerType==='mouse')light(l)}} onPointerLeave={()=>light('')} onClick={()=>{light('');filter(l)}} disabled={!on&&!count} aria-pressed={on}>
    <span>{l}</span><small>{count}</small><i/>
   </button>
  }))}
  {nodes}
 </div>
}
function Spectrum({w,h,sites,current,pick,peek,pointer,open,scope}:MapProps){
 const focus=pointer||current
 const cx=w/2,cy=h/2,R=Math.min(w,h)*.452
 const cell=clamp(2*Math.PI*R*.76/sites.length,4,R*.165)
 const dragging=useRef(false)
 function scrub(e:React.PointerEvent<HTMLDivElement>){
  const box=e.currentTarget.getBoundingClientRect()
  const x=e.clientX-box.left-cx,y=e.clientY-box.top-cy
  if(Math.hypot(x,y)<R*.49)return
  const s=sites[wrap(Math.round(Math.atan2(x,-y)*sites.length/(2*Math.PI)),sites.length)]
  if(s!==current)pick(s)
 }
 return <div className="exWheel" onPointerDown={e=>{
  if(e.button!==0||(e.target as Element).closest('.exCentre'))return
  dragging.current=true;e.currentTarget.setPointerCapture(e.pointerId);scrub(e)
 }} onPointerMove={e=>{if(dragging.current)scrub(e)}} onLostPointerCapture={()=>{dragging.current=false}}>
  <svg width={w} height={h} aria-hidden="true">
   {[.49,.54,.59,1.03].map(a=><circle key={a} cx={cx} cy={cy} r={R*a} stroke="#2222" fill="none" strokeDasharray={a===.54?'2 3':'1 5'}/>)}
   {sites.map((s,i)=>{
    const a=i/sites.length*2*Math.PI
    return <path key={s.id} stroke={pigment(s).hex} opacity={focus===s?1:.31} fill="none" strokeWidth={focus===s?2:1} d={'M'+(cx+Math.sin(a)*R*.67)+' '+(cy-Math.cos(a)*R*.67)+' Q'+(cx+Math.sin(a+.5)*R*.47)+' '+(cy-Math.cos(a+.5)*R*.47)+' '+cx+' '+cy}/>
   })}
  </svg>
  {sites.map((s,i)=>{
   const active=focus===s,angle=i/sites.length*360
   const size=R*(.27+pigment(s).c*.108)
   return <button key={s.id} className="exPetal" aria-pressed={active} aria-label={'Palette of '+s.name} title={s.name} onClick={()=>pick(s)} onPointerEnter={e=>{if(e.pointerType==='mouse')peek(s)}} onPointerLeave={()=>peek()} onFocus={()=>peek(s)} onBlur={()=>peek()}
    style={{width:cell*.94,height:size,transform:'translate(-50%,-100%) rotate('+angle+'deg) translateY('+(-R*(active?.665:.595))+'px)'}}>
     {[pigment(s).hex,...s.palette.filter(x=>x!==pigment(s).hex)].map((x,j)=><i key={j} style={{background:x}}/>)}
   </button>
  })}
  <button className="exCentre" onClick={e=>open(current,e.currentTarget,scope)} style={{width:R*.81}} aria-label={'Open '+current.name}>
   <span className="art"><Cover s={focus}/></span>
   <strong style={{fontSize:clamp(R*.092,16,38)}}>{focus.name}</strong>
  </button>
 </div>
}

const groups=[['Technique',...topics],['Effect',...ideas],...filters]
const icons=[Aperture,Crosshair,Spline,AudioLines,ChartNetwork,Route]
export function Explorer({Clusters,...opt}:GalleryProps&{Clusters:React.ComponentType<GalleryProps>}){
 const [q]=useState(()=>new URLSearchParams(typeof window==='undefined'||opt.atlasSite?'':location.search))
 const [view,set]=useState<View>(()=>pickItem(views,q.get('atlas'),'Focus'))
 const [by,lens]=useState<Lens>(()=>pickItem(lenses,q.get('by'),'Style'))
 const [beside,split]=useState(q.get('compare')==='side')
 const [diagram,study]=useState(q.get('structure')==='1')
 const [focus,choose]=useState(opt.atlasSite||q.get('site')||'r15'),[other,match]=useState(q.get('with')||'')
 const [captures,setFrames]=useState<Record<string,number>>(()=>({
  [q.get('site')||''] : Number(q.get('a')),
  [q.get('with')||''] : Number(q.get('b'))
 }))
 const frame=(s:Site)=>frameNumber(s,captures[s.id])
 const [trail,trace]=useState<string[]>([])
 const [colour,tint]=useState(()=>hex('#'+q.get('colour')))
 const [panel,show]=useState(false)
 const [tags,tag]=useState(()=>groups.map(([k,...values])=>pickItem(values,q.get(k.toLowerCase()),'')))
 const [topic,idea]=tags
 const [pointer,peek]=useState<Site>()
 const [size,resize]=useState({w:0,h:0}),ref=useRef<HTMLDivElement>(null)
 const [opposite,invert]=useState(false),[offset,next]=useState(0)
 const [copied,copy]=useState(false)
 const {w,h}=size
 const candidates=useMemo(()=>opt.sites.map(s=>({s,traits:[s.topic,s.idea,...characteristics(s)]})),[opt.sites])
 const all=useMemo(()=>candidates.filter(c=>tags.every((v,i)=>i<2||!v||c.traits[i]===v)).map(c=>c.s),[tags,candidates])
 const visible=useMemo(()=>{
  const list=all.filter(s=>(!topic||topic===s.topic)&&(!idea||idea===s.idea))
  return colour?matchPalette(list,colour):view==='Spectrum'?list.sort(byHue):list
 },[all,topic,idea,view,colour])
 const current=visible.find(s=>s.id===focus)||visible[0]
 const mate=visible.find(s=>s.id===other&&s!==current)
 const limit=view==='Spectrum'?72:w<550||h<335?24:48
 const pages=Math.max(1,Math.ceil(visible.length/limit))
 const page=Math.max(0,Math.floor(visible.indexOf(current)/limit))
 const sites=useMemo(()=>visible.slice(page*limit,(page+1)*limit),[visible,page,limit])
 const count=Number(!!colour)+tags.filter(Boolean).length
 const history=trail.filter(id=>id!==current?.id&&visible.some(s=>s.id===id))
 const active=pointer&&sites.includes(pointer)?pointer:current
 const list=useMemo(()=>active&&['Flow','Spectrum'].includes(view)?related(active,visible,opposite):[],[active,visible,opposite])
 const pair=list.length?list[offset%list.length]:null
 useLayoutEffect(()=>{
  if(!ref.current)return
  const observer=new ResizeObserver(([e])=>resize({w:e.contentRect.width,h:e.contentRect.height}))
  observer.observe(ref.current);return ()=>observer.disconnect()
 },[view,!!current])
 function pick(s:Site){
  if(current&&current!==s)trace(prev=>[...prev,current.id].slice(-32))
  choose(s.id);match('');next(0);peek(undefined)
 }
 function step(delta:number){if(current)pick(visible[wrap(visible.indexOf(current)+delta,visible.length)])}
 function flip(n:number){pick(visible[n*limit])}
 function compare(a:Site,b:Site){pick(a);match(b.id);set('Focus')}
 function filter(v:string){
  tag(tags.map((t,i)=>groups[i].includes(v)?(v===t?'':v):t))
  peek(undefined);next(0)
 }
 function applyColour(v:string){tint(colour===v?'':v);peek(undefined);match('');if(v!==colour)choose('')}
 function clear(){tint('');tag(groups.map(()=>''));peek(undefined);next(0)}
 function reset(){
  if(!opt.sites.length)opt.clear()
  clear();show(false)
 }
 const params=new URLSearchParams({atlas:view.toLowerCase()})
 if(shareable(current))params.set('site',current.id)
 if(view==='Focus'){
  if(shareable(current)&&mate&&shareable(mate))params.set('with',mate.id)
  if(current&&shareable(current)&&frame(current))params.set('a',String(frame(current)))
  if(mate&&shareable(current)&&shareable(mate)&&frame(mate))params.set('b',String(frame(mate)))
  if(beside&&mate)params.set('compare','side')
  if(by!=='Style')params.set('by',by.toLowerCase())
  if(diagram)params.set('structure','1')
 }
 tags.forEach((t,i)=>{if(t)params.set(groups[i][0].toLowerCase(),t.toLowerCase())})
 if(colour)params.set('colour',colour.slice(1))
 const url='/?'+params
 React.useEffect(()=>{
  if(opt.mixing||new URLSearchParams(location.search).has('mix')||location.pathname+location.search===url)return
  // Avoid flooding browser history when dragging the map or scrubbing a colour.
  const id=setTimeout(()=>window.history.replaceState(window.history.state,'',url),90)
  return ()=>clearTimeout(id)
 },[url,opt.mixing])
 React.useEffect(()=>()=>{if(new URLSearchParams(location.search).has('atlas'))window.history.replaceState(window.history.state,'','/')},[])
 React.useEffect(()=>{
  if(!copied)return
  const id=setTimeout(()=>copy(false),1900)
  return ()=>clearTimeout(id)
 },[copied])
 async function share(){
  const link=location.origin+url
  try{await navigator.clipboard.writeText(link);copy(true)}catch{window.prompt('Copy Atlas link',link)}
 }
 React.useEffect(()=>{
  function key(e:KeyboardEvent){
   if(e.key==='Escape'&&panel){show(false);return}
   if(panel||document.querySelector('[aria-modal=true],.fly,dialog[open]')||/INPUT|SELECT|TEXTAREA/.test((e.target as HTMLElement).tagName)||e.metaKey||e.ctrlKey)return
   if(!['Flow','Spectrum'].includes(view)||!current)return
   if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
   if(e.key==='Escape')clear()
  }
  window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key)
 })
 const scope={...opt,sites:visible}
 return <>
  <div className="atHeading"><strong>Atlas</strong><small>{visible.length} {visible.length===1?'site':'sites'}</small></div>
  <div className="exToolbar">
   <div className="exTabs" role="group" aria-label="Atlas views">{views.map((name,i)=>{
    const Icon=icons[i]
    return <button key={name} aria-pressed={name===view} onClick={()=>{
     if(current)choose(current.id)
     set(name);peek(undefined);next(0);show(false)
    }}><Icon/>{name}</button>
   })}</div>
   <button className="exFilter" aria-label="Atlas filters" aria-expanded={panel} onClick={()=>show(!panel)}><SlidersHorizontal/>{count?<b>{count}</b>:<span>Filters</span>}</button>
   {!!count&&<button className="atClear" onClick={clear} title="Clear filters" aria-label="Clear Atlas filters">{colour&&<i className="exDot" style={{background:colour}}/>}<X/></button>}
   {view==='Focus'&&shareable(current)&&(!mate||shareable(mate))&&<button className="atCopy" title="Copy link to this view" aria-label="Copy Atlas link" onClick={share}>{copied?<Check/>:<Link2/>}{copied&&<span role="status">Copied</span>}</button>}
   {panel&&<><div className="exScrim" onClick={()=>show(false)}/><div className="exPopover" role="region" aria-label="Refine Atlas">
    <div><strong>{visible.length} {visible.length===1?'site':'sites'}</strong><button disabled={!count} onClick={clear}>Clear all</button></div>
    <article className="exChoices"><section className="exColour"><h4>{colour?'Closest to '+colour.toUpperCase():'Find a colour'}</h4>
     <div>{['#eb251b','#fb7230','#f7d640','#4cac66','#2147e6','#864ce2','#fc92c5','#181816','#f6f5ed'].map(t=><button key={t} title={t} aria-label={'Match '+t} aria-pressed={colour===t} style={{background:t}} onClick={()=>applyColour(t)}/>)}
      <label title="Custom colour"><input type="color" aria-label="Custom colour" value={colour||'#eb251b'} onChange={e=>{tint(e.target.value);choose('');match('')}}/></label>
     </div>
    </section>
    {groups.map(([label,...values],i)=>{
     const pool=candidates.filter(c=>tags.every((t,j)=>j===i||!t||c.traits[j]===t))
     return <section key={label}><h4>{label}</h4>{values.map(v=>{
      const n=pool.filter(c=>c.traits[i]===v).length
      return <button key={v} disabled={!n&&tags[i]!==v} aria-pressed={tags[i]===v} onClick={()=>filter(v)}>{v}<small>{colour?Math.min(8,n):n}</small></button>
     })}</section>
    })}
    </article><button className="solid" onClick={()=>show(false)}>Done</button>
   </div></>}
  </div>
  {!current?<div className="blank"><h2>No matches</h2><button className="outlined" onClick={reset}>{opt.sites.length?'Reset filters':'Show all sites'}</button></div>:
  view==='Focus'?<FocusView frame={frame} show={(s,i)=>setFrames(x=>({...x,[s.id]:i}))} opt={scope} anchor={current} mate={mate} by={by} diagram={diagram} beside={beside} split={split} choose={pick} compare={s=>match(s?.id||'')} setLens={lens} setDiagram={study} colour={v=>{applyColour(v);choose(current.id)}} history={history}
    back={()=>{choose(history.at(-1)!);trace(history.slice(0,-1))}} swap={()=>{if(mate)compare(mate,current)}}/>:
  view==='Map'?<Plot {...scope} anchor={current} compare={compare} focus={pick}/>:view==='Trail'?<Trail key={visible.map(s=>s.id).join(',')} {...scope} anchor={current} focus={pick}/>:
  view==='Clusters'?<div className="clusterWrap"><Clusters key={visible.map(s=>s.id).join(',')} {...scope} clear={count?clear:opt.clear}/></div>:<>
   <div className="exMap" ref={ref}>
    {!!w&&!!h&&React.createElement(view==='Spectrum'?Spectrum:Flow,{w,h,sites,current,pick,peek,pointer,topic,idea,filter,all,open:opt.open,scope:visible})}
   </div>
   <div className="exInspect">
    <div className="exCurrent">
     <button className="exLink" aria-label={'Explore '+active.name} onClick={e=>opt.open(active,e.currentTarget,visible)}>
      <span className="art"><Cover s={active} compact/></span>
      <span><strong>{active.name} <MoveUpRight/></strong><small>{view==='Flow'?active.topic+' → '+active.idea:active.palette.join('  ')}</small></span>
     </button>
     <button className="bare" aria-pressed={opt.selected.includes(active.id)} aria-label={'Select '+active.name+' for brief'} onClick={()=>opt.toggle(active)}>{opt.selected.includes(active.id)?<Check/>:<Plus/>}</button>
    </div>
    {pair&&<div className="exMatch">
     <button className="shortcut" title="Switch between similar and contrasting sites" onClick={()=>{invert(!opposite);next(0)}}>{opposite?'Contrasts':'Similar'} <span>⇄</span></button>
     <button className="exAlt" aria-label={'Explore '+pair.name} title={pair.name} onClick={e=>opt.open(pair,e.currentTarget,visible)}><span className="art"><Cover s={pair} compact/></span><span>{pair.name}</span></button>
     <button className="bare" title="Another pairing" aria-label="Another pairing" disabled={list.length<2} onClick={()=>next(offset+1)}><Dices/></button>
     <button className="bare" title="Compare this pair" aria-label="Compare this pair" onClick={()=>compare(active,pair)}><Columns2/></button>
     <button className="solid" title="Open pair in its own brief" onClick={()=>opt.pair(active,pair)}><Blend/>Mix pair</button>
    </div>}
   </div>
   <div className="corner leftside exCount">
    {colour&&<i className="exDot" title={colour} style={{background:colour}}/>}
    {pages>1?<><button aria-label="Previous set" onClick={()=>flip(wrap(page-1,pages))}><ChevronLeft/></button>{page%pages+1} / {pages}<button aria-label="Next set" onClick={()=>flip((page+1)%pages)}><ChevronRight/></button></>:<span className="atSmallCount">{visible.length} sites</span>}
    {count>0&&<button onClick={clear}>Clear <X/></button>}
   </div>
   <div className="magnify exNav"><button aria-label="Previous site" onClick={()=>step(-1)}><ChevronLeft/></button><span>{visible.indexOf(current)+1} / {visible.length}</span><button aria-label="Next site" onClick={()=>step(1)}><ChevronRight/></button></div>
  </>}
 </>
}
