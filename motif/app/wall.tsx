"use client"
import React,{useLayoutEffect,useRef,useState} from 'react'
import {Minus,Plus,Scan,MousePointer2,Grid3X3} from 'lucide-react'
import {Cover,Pick,GalleryProps} from './art'
import {Site,initial} from './model'
import frames from './frames.json'

type Point={x:number,y:number}
type Camera=Point & {q:number}
const clamp=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,n))
const mod=(n:number,d:number)=>(n%d+d)%d
const gapRatio=.068
const preferredRatio=.665
const order=[36,45,33,43,37,29,39,34, 48,38,2,15,9,26,10,22, 30,31,21,5,16,1,27,6, 14,40,3,13,19,23,12,17, 47,28,18,11,8,24,7,4, 46,20,42,25,32,41,35,44]
export function wallOrder(sites:Site[]){
 const pos=(s:Site)=>order.indexOf(Number(s.id.slice(1)))
 return [...sites].sort((a,b)=>(a.id.match(/^r\d+$/)?pos(a):-1)-(b.id.match(/^r\d+$/)?pos(b):-1))
}

type Cell={r:number,c:number,index:number,shot:number}
type Control={zoom:(step:number)=>void,reset:()=>void,level:(q:number)=>void,inspect:(c:number,r:number)=>boolean}
export function Wall(opt:GalleryProps){
 const area=useRef<HTMLDivElement>(null),hint=useRef<HTMLDivElement>(null)
 const plane=useRef<HTMLDivElement>(null),control=useRef<Control|null>(null)
 const [selecting,chooseMany]=useState(false)
 const [cells,setCells]=useState<Cell[]>([]), [level,setLevel]=useState(0)
 const o=useRef(opt);o.current=opt
 const sites=React.useMemo(()=>wallOrder(opt.sites),[opt.sites])
 const albums=React.useMemo(()=>sites.map(s=>{
  const seed=initial.items.find(x=>x.id===s.id&&x.url===s.url&&x.cover===s.cover)
  const extras=seed?(frames as Record<string,string[]>)[s.id]||[]:[]
  return [s.cover,...extras]
 }),[sites])
 const redraw=useRef(()=>{})
 const drag=useRef(false)
 useLayoutEffect(()=>{
  const el=area.current!,world=plane.current!,tag=hint.current!
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const pts=new Map<number,Point>()
  let w=0,h=0,cols=5,rows=4,ratio=preferredRatio,base=0,step=1,wide=1,lastWindow='',lastLevel=0
  let raf=0,then=0,prev=0,grip=false,locked=false
  let cam:Camera={x:0,y:0,q:0},goal={...cam}
  let motion={x:0,y:0},velocity={x:0,y:0}
  let cursor:Point|null=null,hover={x:0,y:0},start={x:0,y:0}
  let mouse=false
  const pitch=(q:number)=>base*Math.pow(q<0?wide:step,q)
  // A fixed address for each tile keeps the same site under a pinch.
  // Offset the order of alternate blocks without repeating a diagonal.
  function indexAt(c:number,r:number){
   const n=sites.length
   const stride=Math.min(n,w<590?6:8)
   const width=stride,depth=Math.ceil(n/stride)
   const across=c+Math.floor(width/2),down=r+Math.floor(depth/2)
   const section=Math.floor(across/width),band=Math.floor(down/depth)
   const cell=mod(down,depth)*stride+mod(across,width)
   if(!section&&!band)return {index:cell%n,shot:0}
   const shot=mod(section,2)+2*mod(band,2)
   const start=section*13+band*17
   const scale=[1,5,7,11][shot]
   const stride2=(n%scale===0||scale===1)?1:scale
   return {index:mod(start+cell*stride2,n),shot}
  }
  // Positions are in cells, independent of zoom. Only draw the window around the camera.
  function layout(){
   if(!w||!h)return
   const cw=pitch(cam.q),ch=cw*ratio
   const x0=Math.floor(cam.x-w*.52/cw-.65), x1=Math.ceil(cam.x+w*.52/cw+.65)
   const y0=Math.floor(cam.y-h*.54/ch-.7), y1=Math.ceil(cam.y+h*.54/ch+.7)
   const windowKey=[x0,x1,y0,y1,cols].join('/')
   if(lastWindow!==windowKey){
    lastWindow=windowKey
    const list:Cell[]=[]

    for(let r=y0;r<=y1;r++)for(let c=x0;c<=x1;c++){
     list.push({c,r,...indexAt(c,r)})
    }
    setCells(list)
   }
   const gap=gapRatio+clamp(cam.q,-2,0)*.021
   const size=cw*(1-gap),height=cw*(ratio-gap)
   const aspect=String(size/height)
   if(world.style.getPropertyValue('--aspect')!==aspect)world.style.setProperty('--aspect',aspect)
   world.classList.toggle('overview',cam.q<-.75)
   if(world.style.getPropertyValue('--size')!==size+'px')world.style.setProperty('--size',size+'px')
   const bend=reduce.matches?0:Math.max(0,1-Math.abs(cam.q)*.51)
   // Tilt each plane towards the viewer, flattening the arc at reading distance.
   for(const node of world.children as HTMLCollectionOf<HTMLElement>){
    const x=(Number(node.dataset.c)-cam.x)*cw,y=(Number(node.dataset.r)-cam.y)*ch
    const u=clamp(x*2/w,-1.4,1.4),v=clamp(y*2/h,-1.4,1.4)
    const dx=x*(1-bend*.003*v*v),dy=y*(1-bend*.007*v*v)
    const rx=bend*(-v*v*v*6+motion.y*6.5),ry=bend*(u*u*u*3-motion.x*6)
    const transform='translate3d('+(w/2+dx-size/2)+'px,'+(h/2+dy-height/2)+'px,0)'+(bend?' perspective('+Math.max(850,size*5)+'px) rotateX('+rx+'deg) rotateY('+ry+'deg)':'')
    node.style.transform=transform
    const visible=Math.abs(x)<w/2+size*.52&&Math.abs(y)<h/2+height*.52
    if(node.inert===visible)node.inert=!visible
   }
   const rounded=Math.round(cam.q*100)/100
   if(lastLevel!==rounded){lastLevel=rounded;setLevel(rounded)}
  }
  redraw.current=layout
  function wake(){if(!raf)raf=requestAnimationFrame(frame)}
  function frame(t:number){
   raf=0
   const dt=then?clamp(t-then,1,45):16.67;then=t
   const m=reduce.matches
   const lerp=m||grip?1:1-Math.exp(-dt/92)
   const old={...cam}
   for(const key of ['x','y','q'] as const){
    cam[key]+=(goal[key]-cam[key])*lerp
    if(Math.abs(cam[key]-goal[key])<.00018)cam[key]=goal[key]
   }
   let changing=false
   for(const k of ['x','y'] as const){
    const speed=m?0:clamp((cam[k]-old[k])*pitch(cam.q)/dt,-2,2)
    motion[k]+=(speed-motion[k])*(1-Math.exp(-dt/90))
    if(Math.abs(motion[k])<.002)motion[k]=0
    if(cam[k]!==goal[k]||motion[k])changing=true
   }
   if(changing||old.q!==cam.q||cam.x!==old.x||cam.y!==old.y)layout()
   let trailing=false
   if(cursor&&mouse&&!grip){
    for(const k of ['x','y'] as const){
     hover[k]+=(cursor[k]-hover[k])*(m?1:1-Math.exp(-dt/64))
     if(Math.abs(cursor[k]-hover[k])>.1)trailing=true
    }
    const pointed=document.elementFromPoint(cursor.x,cursor.y)?.closest<HTMLElement>('.wallImage')
    if(pointed&&world.contains(pointed)){
     const name=pointed.dataset.title!
     if(tag.textContent!==name)tag.textContent=name
     const px=clamp(hover.x+15,6,w-tag.offsetWidth-8),py=clamp(hover.y-el.getBoundingClientRect().top+17,5,h-40)
     tag.style.transform='translate3d('+px+'px,'+py+'px,0) rotate('+clamp((cursor.x-hover.x)*.028,-5,5)+'deg)'
     tag.style.opacity='1'
    }else tag.style.opacity='0'
   }else tag.style.opacity='0'
   if(changing||cam.q!==goal.q||trailing)wake()
   else then=0
  }
  function resize(){
   w=el.clientWidth;h=el.clientHeight
   if(!w||!h)return
   const atHome=!lastWindow||(cam.q===0&&cam.x===(cols%2?0:-.5)&&cam.y===(rows%2?0:-.5))
   cols=w<590?3:w<925?4:clamp(Math.round(w/h*2.65),5,7)
   base=w/cols
   rows=clamp(Math.round(h/(base*preferredRatio)),2,12)
   ratio=clamp(h/(rows*base),.56,.78)
   world.style.setProperty('--aspect',String((1-gapRatio)/(ratio-gapRatio)))
   step=Math.pow(cols/(w<590?1.24:2.04),.5)
   wide=Math.sqrt((w<590?9:w<925?12:cols===5?15:cols===6?18:19)/cols)
   if(atHome){cam.x=goal.x=cols%2?0:-.5;cam.y=goal.y=rows%2?0:-.5}
   lastWindow=''
   layout()
  }
  const center=()=>({x:w/2,y:h/2})
  function focus(p:Point){
   if(locked||!w)return
   const cw=pitch(cam.q)
   const c=Math.round(cam.x+(p.x-w/2)/cw),r=Math.round(cam.y+(p.y-h/2)/(cw*ratio))
   const tile=world.querySelector<HTMLElement>('[data-r="'+r+'"][data-c="'+c+'"]')
   if(tile){
    const button=tile.querySelector<HTMLElement>('.wallImage')!
    goal={...cam};locked=true;tag.style.opacity='0';mouse=false
    o.current.open(sites[Number(tile.dataset.index)],button)
   }
  }
  function zoom(q:number,p=center(),from=p){
   if(q>=2.66){focus(p);return}
   const prevPitch=pitch(goal.q)
   goal.q=clamp(q,-2,2.65)
   const next=pitch(goal.q)
   goal.x+=(from.x-w/2)/prevPitch-(p.x-w/2)/next
   goal.y+=((from.y-h/2)/prevPitch-(p.y-h/2)/next)/ratio
   wake()
  }
  function selectLevel(q:number){
   if(q>goal.q&&q>0&&q<2.66){
    const snap=clamp(q-goal.q,0,1)
    goal.x+=(Math.round(goal.x)-goal.x)*snap
    goal.y+=(Math.round(goal.y)-goal.y)*snap
   }
   zoom(q)
  }
  function preset(dir:number){
   const q=goal.q
   selectLevel(dir<0?Math.ceil(q-.015)-1:Math.floor(q+.015)+1)
  }
  function reset(){goal={x:cols%2?0:-.5,y:rows%2?0:-.5,q:0};wake()}
  control.current={zoom:preset,reset,level:selectLevel,inspect:(c,r)=>{
   if(cam.q>-.75)return false
   goal={x:c,y:r,q:0};mouse=false;wake();return true
  }}
  function local(e:{clientX:number,clientY:number}){
   const b=el.getBoundingClientRect()
   return {x:e.clientX-b.left,y:e.clientY-b.top}
  }
  function wheel(e:WheelEvent){
   e.preventDefault()
   if(locked||grip)return
   const unit=e.deltaMode===1?18:e.deltaMode===2?h:1
   const dx=e.deltaX*unit,dy=e.deltaY*unit
   if(e.ctrlKey||e.metaKey||e.altKey){
    zoom(goal.q-clamp(dy*(Math.abs(dy)<45?.035:.0055),-.62,.62),local(e))
   }else{
    const cw=pitch(goal.q)
    goal.x+=(e.shiftKey&&!dx?dy:dx)/cw
    goal.y+=(e.shiftKey&&!dx?0:dy)/(cw*ratio)
    wake()
   }
  }
  function pair(){
   const [a,b]=[...pts.values()]
   return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(8,Math.hypot(a.x-b.x,a.y-b.y))}
  }
  function down(e:PointerEvent){
   if(locked||e.button!==0||pts.size>=2)return
   const p=local(e)
   if(!pts.size){
    drag.current=false;start=p
    goal={...cam};velocity={x:0,y:0}
   }
   prev=e.timeStamp;pts.set(e.pointerId,p)
   if(pts.size===2){
    drag.current=grip=true
    for(const id of pts.keys())el.setPointerCapture(id)
   }
  }
  function move(e:PointerEvent){
   if(locked)return
   if(e.pointerType==='mouse'){
    cursor={x:e.clientX,y:e.clientY}
    if(!mouse)hover={...cursor}
    mouse=true;wake()
   }
   const was=pts.get(e.pointerId);if(!was)return
   const p=local(e)
   if(pts.size===2){
    const a=pair();pts.set(e.pointerId,p);const b=pair()
    velocity={x:0,y:0}
    zoom(goal.q+Math.log(b.d/a.d)/Math.log(goal.q<0?wide:step),b,a)
    return
   }
   if(!drag.current&&Math.hypot(p.x-start.x,p.y-start.y)<5)return
   if(!grip){el.setPointerCapture(e.pointerId);el.classList.add('dragging')}
   grip=drag.current=true
   pts.set(e.pointerId,p)
   const dt=clamp(e.timeStamp-prev,8,90);prev=e.timeStamp
   const sx=(was.x-p.x),sy=(was.y-p.y)
   const cw=pitch(goal.q)
   goal.x+=sx/cw;goal.y+=sy/(cw*ratio)
   velocity.x=.48*velocity.x+.52*sx/dt;velocity.y=.48*velocity.y+.52*sy/dt
   wake()
  }
  function up(e:PointerEvent){
   if(!pts.delete(e.pointerId))return
   if(pts.size){prev=e.timeStamp;return}
   if(grip&&!locked&&!reduce.matches&&e.type==='pointerup'&&e.timeStamp-prev<75){
    const cw=pitch(goal.q)
    goal.x+=clamp(velocity.x,-2.8,2.8)*165/cw
    goal.y+=clamp(velocity.y,-2.8,2.8)*165/(cw*ratio)
   }
   grip=false;el.classList.remove('dragging');wake()
  }
  function leave(){mouse=false;tag.style.opacity='0'}
  function key(e:KeyboardEvent){
   if(e.ctrlKey||e.metaKey||e.altKey||document.querySelector('[aria-modal=true],.fly')||e.target instanceof HTMLInputElement)return
   switch(e.key){
    case 'ArrowUp':goal.y--;break
    case 'ArrowDown':goal.y++;break
    case 'ArrowLeft':goal.x--;break
    case 'ArrowRight':goal.x++;break
    case '+':case '=':preset(1);break
    case '-':case '_':preset(-1);break
    case '0':reset();break
    case 'o':selectLevel(goal.q<=-1.99?0:-2);break
    default:return
   }
   e.preventDefault();wake()
  }
  const observer=new ResizeObserver(resize);observer.observe(el);resize()
  const abort=new AbortController(),signal=abort.signal
  el.addEventListener('wheel',wheel,{passive:false,signal})
  el.addEventListener('pointerdown',down,{signal})
  el.addEventListener('pointermove',move,{signal})
  el.addEventListener('pointerup',up,{signal})
  el.addEventListener('pointercancel',up,{signal})
  el.addEventListener('lostpointercapture',up,{signal})
  el.addEventListener('pointerleave',leave,{signal})
  window.addEventListener('keydown',key,{signal})
  // Safari trackpads emit gesture events instead of Ctrl-wheel events.
  let startScale=0
  function gesture(e:Event){
   e.preventDefault()
   if(pts.size>1||locked)return
   const g=e as Event & {scale:number,clientX:number,clientY:number}
   if(e.type==='gesturestart')startScale=goal.q
   if(e.type==='gesturechange'&&g.scale>0)zoom(startScale+Math.log(g.scale)/Math.log(step),Number.isFinite(g.clientX)?local(g):center())
  }
  for(const name of ['gesturestart','gesturechange','gestureend'])el.addEventListener(name,gesture,{passive:false,signal})
  const modal=new MutationObserver(()=>{
   locked=!!document.querySelector('[aria-modal=true]')
   if(locked){leave();pts.clear();grip=false;el.classList.remove('dragging');goal={...cam}}
  })
  modal.observe(el.closest('main')!,{childList:true})
  return ()=>{abort.abort();observer.disconnect();modal.disconnect();cancelAnimationFrame(raf)}
 },[sites])
 useLayoutEffect(()=>{redraw.current()},[cells])
 // The camera updates the transforms directly. Don't reconcile hundreds of
 // unchanged thumbnails every frame while the zoom slider is moving.
 const compact=level<.65
 const tiles=React.useMemo(()=>cells.map(({r,c,index,shot})=>{
     const s=sites[index]
     if(!s)return null
     const album=albums[index],src=album[shot%album.length]
     return <div className={'wallCell'+(opt.selected.includes(s.id)?' chosen':'')} key={r+','+c} data-c={c} data-r={r} data-index={index}>
      <button className="wallImage" data-title={s.name} data-preview={src.startsWith('/covers/')?src:undefined} aria-label={(selecting?'Select ':'Explore ')+s.name} aria-pressed={selecting?opt.selected.includes(s.id):undefined} onClick={e=>{if(selecting)opt.toggle(s);else if(!control.current?.inspect(c,r))opt.open(s,e.currentTarget)}}>
       <span className="art"><Cover s={s} src={src} compact={compact}/></span>
      </button>
      <Pick s={s} opt={opt}/>
     </div>
    }),[cells,compact,selecting,sites,albums,opt])
 return <>
  <div className={'stage wall'+(selecting?' multi':'')} ref={area} onClickCapture={e=>{if(drag.current&&e.detail){e.stopPropagation();e.preventDefault();drag.current=false}}}>
   <div className="wallPlane" ref={plane}>
    {tiles}
   </div>
   <div className="pointName" ref={hint} aria-hidden="true"/>
  </div>
  <div className="corner leftside wallHint"><MousePointer2 className="desktopHint"/><span className="desktopHint">Drag to pan<span> · Ctrl + scroll to zoom</span></span><button className="touchHint selectMany" onClick={()=>chooseMany(!selecting)} aria-pressed={selecting}>{selecting?'Done':'Select'}</button></div>
  <div className="magnify wallZoom">
   <button className="overviewButton" aria-pressed={level<=-1.99} aria-label="Bird’s-eye view" title="Bird’s-eye view (O)" onClick={()=>control.current?.level(level<=-1.99?0:-2)}><Grid3X3/></button>
   <button aria-label="Zoom out" title="Zoom out (−)" disabled={level<=-1.99} onClick={()=>control.current?.zoom(-1)}><Minus/></button>
   <input type="range" min="-2" max="3" step=".01" aria-label="Wall zoom" aria-valuetext={level<-1.55?'Bird’s-eye view':level<-.5?'Overview':level<.4?'Small previews':level<1.5?'Medium previews':level<2.6?'Large previews':'Single view'} value={level} onChange={e=>control.current?.level(+e.target.value)}/>
   <button aria-label={level>=1.99?'Open centred site':'Zoom in'} title="Zoom in (+)" onClick={()=>control.current?.zoom(1)}><Plus/></button>
   <button aria-label="Reset wall" title="Reset wall (0)" onClick={()=>control.current?.reset()}><Scan/></button>
  </div>
 </>
}
