"use client"
import React,{useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {Blend,Check,ChevronDown,Columns2,Contrast,GalleryHorizontal,Layers2,Plus,RefreshCw,Scan,Search,Shuffle,Undo2,X} from 'lucide-react'
import {Cover,type GalleryProps} from './art'
import type {Site} from './model'
import {score} from './score'
import {lenses,groupsFor,rankFrom,labels,traits,atlasFrames,type Lens,type Match} from './atlas-data'
import mattes from './mattes.json'
import {wrap} from './traits'

const matte=mattes as Record<string,string>
const curve='cubic-bezier(.18,.8,.18,1)'
const style=(rules:Record<string,number|string>)=>rules as React.CSSProperties
const attr=(n:number)=>Number(n.toFixed(1))
function Diagram({s}:{s:Site}){
 const a=score(s),p=traits(s).p
 const [paper,ink,accent]=[...p[3]].map(k=>s.palette[+k])
 const [x,y,w,h]=a.title,[ax,ay,aw,ah]=a.art,[cx,cy,cw,ch]=a.caption
 return <svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-label={'Layout study of '+s.name} role="img">
  <rect width="100" height="60" fill={paper}/>
  <rect x={ax} y={.6*ay} width={aw} height={.6*ah} fill={accent} opacity=".69"/>
  <path d={'M'+ax+' '+(.6*ay)+'l'+aw+' '+(.6*ah)+' M'+ax+' '+(.6*(ay+ah))+'l'+aw+' -'+(.6*ah)} stroke={ink} opacity=".38" strokeWidth=".27" fill="none"/>
  {Array.from({length:a.lines},(_,i)=><rect key={i} x={x} y={(y+h*i/a.lines)*.6} width={i&&i===a.lines-1?w*.73:w} height={.49*h/a.lines} fill={ink}/>)}
  {[0,1,2].map(i=><rect key={i} x={cx} y={(cy+ch*i/3)*.6} width={cw*(i===2?.63:1)} height={Math.min(.86,ch*.13)} fill={ink} opacity=".84"/>)}
  {a.nav!=='Bare'&&<path d={'M4 3h10M72 3h6M81 3h6M90 3h6'} fill="none" stroke={ink} strokeWidth=".9"/>}
 </svg>
}
function ImagePlate({s,diagram=false,src=atlasFrames(s)[0],small=false}:{s:Site,diagram?:boolean,src?:string,small?:boolean}){
 return <span className="afPlate" style={{background:matte[src]||(src==='/covers/2.svg'?'#2b170f':src==='/covers/12.svg'?'#2434ed':s.palette[0])}}>
  {diagram?<Diagram s={s}/>:<Cover s={s} src={src} compact={small}/>}
 </span>
}
function Palettes({site,colour}:{site:Site,colour?:(hex:string)=>void}){
 return <span className="afChips">{site.palette.map((hex,i)=>colour?<button key={i} style={{background:hex}} title={'Find sites near '+hex} aria-label={'Filter by '+hex} onClick={()=>colour(hex)}/>:<i key={i} style={{background:hex}}/>)}</span>
}
type Wing={match:Match,side:number,y:number,x:number,order:number}
function wings(rank:Match[],page:number,spread:boolean){
 return groupsFor(rank,page).flatMap((group,side)=>group.map((match,i)=>{
  const f=i-(group.length-1)/2,y=48+f*22.3,x=spread?9.9+f*f*1.32:10.8+f*f*3.95
  return {match,side,y,x:side?100-x:x,order:i}
 }))
}
function Filaments({links,hot,anchor}:{links:Wing[],hot:string,anchor:Site}){
 return <svg className="afFilaments" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden>
  {links.map(({match:{s,meta},x,y,side,order},idx)=>{
   const sign=side?1:-1,ex=x*10,ey=y*6,sx=500+sign*130,sy=255+(y-48)*1.4
   const end=ex-sign*21,select=hot===s.id
   return <g key={s.id} opacity={hot&&!select?.18:select?1:.75}>
    <defs><linearGradient id={'ac'+idx} x1={side?0:1} x2={side?1:0}>
     <stop stopColor={anchor.palette[order%3]}/><stop offset="1" stopColor={meta.swatch}/>
    </linearGradient></defs>
    {[-2,-1,0,1,2].map(k=>{
     const d='M'+sx+' '+(sy+k*2)+' C'+(sx+sign*(95+k*14))+' '+(sy+k*1.8)+' '+(end-sign*(98-k*11))+' '+(ey+k*6)+' '+end+' '+ey
     if(k===0&&select)return <g key={k}><path d={d} fill="none" stroke={'url(#ac'+idx+')'} strokeWidth="1.8" vectorEffect="non-scaling-stroke"/>
      <circle className="afSignal" r="3.4" fill={meta.swatch} stroke="white" strokeWidth=".7"><animateMotion path={d} dur="1.8s" repeatCount="indefinite"/></circle>
     </g>
     return <path key={k} d={d} fill="none" vectorEffect="non-scaling-stroke" opacity={k===0?1:.43} stroke={'url(#ac'+idx+')'} strokeWidth={select?1.8:k===0?1.35:.85}/>
    })}
   </g>
  })}
 </svg>
}
export function MatchChooser({sites,start,choose,close,solo}:{sites:Site[],start:Site,choose:(s:Site)=>void,close:()=>void,solo?:()=>void}){
 const [q,write]=useState(''),box=useRef<HTMLDialogElement>(null)
 const result=sites.filter(s=>s.id!==start.id&&[s.name,s.method,s.topic,s.idea].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
 useLayoutEffect(()=>{const el=box.current!;el.showModal();if(!solo||matchMedia('(pointer:fine)').matches)el.querySelector('input')?.focus();return ()=>el.close()},[])
 return <dialog ref={box} aria-label={solo?'Add to Mix':'Choose comparison'} className="afDialog" onKeyDown={e=>e.stopPropagation()} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===box.current)close()}}>
  <section><div><h2>{solo?'Mix':'Compare with'} {start.name}</h2><button aria-label="Close choices" className="bare" onClick={close}><X/></button></div>
   {solo&&<button className="wallSolo" onClick={solo}>
    <ImagePlate s={start} small/><span>Use this site alone<small>Open in Compose at 100%</small></span><Blend/>
   </button>}
   <label><Search/><input type="search" placeholder={solo?'Choose a second site':'Site, technique or effect'} aria-label={solo?'Choose a second site':'Find a comparison'} value={q} onChange={e=>write(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing&&result.length){e.preventDefault();choose(result[0])}}}/></label>
   <article>{result.map(s=><button key={s.id} onClick={()=>choose(s)}><ImagePlate s={s} small/><span>{s.name}<small>{s.method}</small></span><Palettes site={s}/></button>)}
    {!result.length&&<p>No match in these results.</p>}
   </article></section>
 </dialog>
}
type Captures={frame:(s:Site)=>number,show:(s:Site,n:number)=>void}
function Film({s,frame,show,side}:{s:Site,side?:'left'|'right'}&Captures){
 const images=atlasFrames(s)
 if(images.length<2)return null
 return <div className={'afFilm '+(side||'')} role="group" aria-label={s.name+' views'}>
  {images.map((src,i)=>{
   const detail=src.match(/-(\d+)\.jpg$/)
   const description=src.endsWith('.svg')?'Illustrated study':detail?'Detail '+(Number(detail[1])+1):'Archive cover'
   return <button key={i} title={description} aria-label={s.name+' · '+description} aria-pressed={frame(s)===i} onClick={()=>show(s,i)}><i/></button>
  })}
 </div>
}
function Compare({a,b,diagram,image}:{a:Site,b:Site,diagram:boolean,image:(s:Site)=>string}){
 const [pct,move]=useState(50)
 return <div className="afReveal" style={style({'--wipe':pct+'%'})}>
  <ImagePlate s={b} src={image(b)} diagram={diagram}/><span className="afClip"><ImagePlate s={a} src={image(a)} diagram={diagram}/></span>
  <span className="afHandle"><i><Columns2/></i></span>
  <input type="range" min="0" max="100" value={pct} aria-label="Reveal comparison" aria-valuetext={pct+'% '+a.name+', '+(100-pct)+'% '+b.name} onChange={e=>move(e.target.valueAsNumber)}/>
 </div>
}
type FocusProps=Captures&{opt:GalleryProps,beside:boolean,split:(v:boolean)=>void,anchor:Site,mate?:Site,by:Lens,diagram:boolean,choose:(s:Site)=>void,compare:(s?:Site)=>void,setLens:(l:Lens)=>void,setDiagram:(d:boolean)=>void,colour:(v:string)=>void,history:string[],back:()=>void,swap:()=>void}
export function FocusView({opt,frame,show,anchor,mate,by,diagram,beside,split,choose,compare,setLens,setDiagram,colour,history,back,swap}:FocusProps){
 const {sites}=opt
 const [hot,hover]=useState(''),[page,turn]=useState(0),[picker,search]=useState(false)
 const rank=useMemo(()=>rankFrom(anchor,sites,by),[anchor,sites,by])
 const pages=Math.ceil(rank.length/8),links=wings(rank,page,!!mate&&beside)
 const field=useRef<HTMLDivElement>(null),startRect=useRef<DOMRect|null>(null)
 useLayoutEffect(()=>{
  const root=field.current
  if(!root)return
  root.scrollTop=0
  root.querySelectorAll('.afStrip').forEach(el=>{el.scrollLeft=0})
 },[anchor.id,by,page])
 const selected=opt.selected.includes(anchor.id)
 const images=atlasFrames(anchor)
 const image=(s:Site)=>atlasFrames(s)[frame(s)]
 const change=(s:Site,el?:HTMLElement)=>{
  if(!mate&&el)startRect.current=el.querySelector('.afPlate')?.getBoundingClientRect()||null
  hover('')
  if(mate){compare(s);if(field.current)field.current.scrollTop=0}
  else choose(s)
 }
 useLayoutEffect(()=>{
  const el=field.current?.querySelector<HTMLElement>('.afMain')
  const rect=startRect.current
  startRect.current=null
  turn(0);hover('')
  if(!el||!rect||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const to=el.getBoundingClientRect(),dx=rect.left+rect.width/2-to.left-to.width/2,dy=rect.top+rect.height/2-to.top-to.height/2
  el.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+rect.width/to.width+')'},{transform:'none'}],{duration:490,easing:curve})
 },[anchor.id])
 useEffect(()=>{turn(0);hover('')},[by,sites])
 function random(){
  if(!rank.length)return
  const list=rank.filter(m=>m.s.id!==mate?.id)
  if(list.length)change(list[Math.floor(Math.random()*list.length)].s)
 }
 useEffect(()=>{
  function keys(e:KeyboardEvent){
   if(e.ctrlKey||e.metaKey||e.altKey||document.querySelector('[aria-modal=true],dialog[open],.fly,.exPopover'))return
   if(e.key==='Escape'&&mate)compare()
   if(/INPUT|SELECT|TEXTAREA/.test((e.target as HTMLElement).tagName))return
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault()
    const dir=e.key==='ArrowLeft'?-1:1
    if(mate&&rank.length)compare(rank[wrap(rank.findIndex(m=>m.s.id===mate.id)+dir,rank.length)].s)
    else if(images.length>1&&!diagram)show(anchor,wrap(frame(anchor)+dir,images.length))
    else if(rank.length)choose(sites[wrap(sites.indexOf(anchor)+dir,sites.length)])
   }
  }
  window.addEventListener('keydown',keys)
  return ()=>window.removeEventListener('keydown',keys)
 })
 const neighbour=rank.find(m=>m.s.id===hot)?.s
 const title=anchor.name
 const detail=diagram?'Layout study · '+score(anchor).signature:labels(anchor,by)
 const label=(s:Site)=>labels(s,by)
 const open=(s:Site,el:HTMLElement)=>opt.open(s,el,sites)
 return <section className={'afStage'+(mate?' afComparing':'')} ref={field} aria-label="Explore related sites">
  <Filaments links={links} hot={hot||mate?.id||''} anchor={anchor}/>
  {rank.length>0&&<div className="afMatch">
   <div className="afLenses" role="group" aria-label="Match by">
    <span>Match by</span>{lenses.map(l=><button key={l} aria-pressed={by===l} onClick={()=>setLens(l)}>{l}</button>)}
   </div>
   <label>Match by <b>{by}</b><ChevronDown/><select aria-label="Match by" value={by} onChange={e=>setLens(e.target.value as Lens)}>{lenses.map(l=><option key={l}>{l}</option>)}</select></label>
   {pages>1&&<button onClick={()=>{turn((page+1)%pages);hover('')}} aria-label="More connections" title={'More connections · '+(page+1)+' of '+pages}><RefreshCw/></button>}
  </div>}
  <div className={'afCenter'+(mate&&beside?' afTogether':'')}>
   <div className="afMain" key={anchor.id}>
    {mate&&beside?<div className="afSpread">{[anchor,mate].map(s=><button key={s.id} data-preview={diagram?undefined:image(s)} title={'Explore '+s.name} aria-label={'Explore '+s.name} onClick={e=>open(s,e.currentTarget)}><ImagePlate s={s} src={image(s)} diagram={diagram}/></button>)}</div>:mate?<Compare image={image} a={anchor} b={mate} diagram={diagram}/>:<button className="afHero" data-preview={diagram?undefined:image(anchor)} aria-label={'Explore '+title} onClick={e=>open(anchor,e.currentTarget)}>
     <ImagePlate key={image(anchor)||'cover'} s={anchor} src={image(anchor)} diagram={diagram}/>
    </button>}
    {!diagram&&<Film s={anchor} frame={frame} show={show} side={mate?'left':undefined}/>}
    {!diagram&&mate&&<Film s={mate} frame={frame} show={show} side="right"/>}
   </div>
   {mate?<div className="afPairInfo">
    <div>{[anchor,mate].map((s,i)=><React.Fragment key={s.id}>{i===1&&<button className="afSwap" onClick={swap} title="Swap references" aria-label="Swap references"><RefreshCw/></button>}
     <button className="afSide" data-preview={diagram?undefined:image(s)} title={s.name} onClick={e=>open(s,e.currentTarget)}>
      <strong>{s.name}</strong><small>{label(s)}</small><Palettes site={s}/>
     </button>
    </React.Fragment>)}</div>
    <div className="afActions">
     <button className="outlined" onClick={()=>compare()}>Done</button>
     <button className="outlined" aria-label="Choose comparison" onClick={()=>search(true)}><Search/>Change</button>
     <button className="solid" onClick={()=>opt.pair(anchor,mate)}><Blend/>Mix pair</button>
    </div>
   </div>:<div className="afInfo">
    <button className={'afTitle'+(title.length>22?' long':'')} onClick={e=>open(anchor,e.currentTarget)} title={title}>{title}</button>
    <div className="afNote" aria-live="polite">{neighbour?<><b>{neighbour.name}</b><span> · {label(neighbour)}</span></>:<><span>{detail}</span><Palettes site={anchor} colour={colour}/></>}</div>
    <div className="afActions">
     <button className="outlined" aria-pressed={selected} onClick={()=>opt.toggle(anchor)}>{selected?<Check/>:<Plus/>}{selected?'In brief':'Add to brief'}</button>
     {rank.length>0&&<button className="solid" onClick={()=>compare(rank[0].s)}><Columns2/>Compare</button>}
    </div>
   </div>}
  </div>
  {[0,1].map(side=>{
   const matches=links.filter(m=>m.side===side)
   if(!matches.length)return null
   const Icon=side?Contrast:Layers2
   return <section key={side} className={'afWing '+(side?'far':'near')} aria-label={side?'Contrasting designs':'Similar designs'}>
    <h3><Icon/>{rank.length===1?'Other result':side?'Contrasting':'Similar'}</h3>
    <div className="afStrip">{matches.map(({match:{s,meta},x,y,order})=>{
     const emphasis=mate===s||hot===s.id
     return <article key={s.id} className={'afNode'+(emphasis?' target':'')} style={style({left:x+'%',top:y+'%','--node-delay':order*33+'ms','--incline':attr((y-48)*(side?-1:1)*.147)+'deg','--pigment':meta.swatch})}
      onPointerEnter={e=>{if(e.pointerType==='mouse')hover(s.id)}} onPointerLeave={()=>hover('')}
      onFocus={()=>hover(s.id)} onBlur={()=>hover('')}>
      <button className="afGo" title={s.name+' · '+label(s)} aria-label={(mate?'Compare with ':'Focus on ')+s.name} aria-pressed={mate?mate===s:undefined} onClick={e=>change(s,e.currentTarget)}>
       <ImagePlate s={s} src={image(s)} diagram={diagram} small/>
       <span>{s.name}</span>
      </button>
      {!mate&&<button className="afQuick" title={'Compare with '+s.name} aria-label={'Compare with '+s.name} onClick={()=>{hover('');compare(s)}}><Columns2/></button>}
     </article>
    })}</div>
   </section>
  })}
  <div className="afUtility">
   <button aria-pressed={diagram} aria-label="Show layout studies" title="Toggle layout studies" onClick={()=>setDiagram(!diagram)}><Scan/><span>Structure</span></button>
   {mate&&<button className="afMode" aria-label="Side by side" title="View both covers side by side" aria-pressed={beside} onClick={()=>split(!beside)}><GalleryHorizontal/><span>Side by side</span></button>}
   <button aria-label={mate?'Random comparison':'Random reference'} title="Surprise me" disabled={rank.length<(mate?2:1)} onClick={random}><Shuffle/></button>
   {!!history.length&&!mate&&<button aria-label="Previous reference" title="Previous reference" onClick={back}><Undo2/></button>}
  </div>
  {picker&&<MatchChooser start={anchor} sites={sites} choose={s=>{compare(s);search(false)}} close={()=>search(false)}/>}
 </section>
}
