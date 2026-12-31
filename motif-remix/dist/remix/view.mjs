import {resolve,pad,mod,sources,mix} from './score.mjs'
import {icon,monogram} from './icons.mjs'
import {picture} from './art.mjs'
import {silk} from './silk.mjs'
// Coalesce fast input into a one-frame queue. Expensive rib shading never
// blocks the native type layout, source picker or slider on supporting browsers.
function thread(surface,tiny){
 let worker,busy=false,next,cancelled=false,last
 function fallback(){
  worker?.terminate();worker=null
  const args=next||last
  if(args&&!cancelled)silk(surface,args.p,args.n,args.turn,args.time,tiny)
 }
 if(!tiny&&typeof OffscreenCanvas!=='undefined'&&typeof Worker!=='undefined'){
  try{
   worker=new Worker(new URL('./fiber-worker.mjs',import.meta.url),{type:'module'})
   worker.onmessage=({data})=>{
    if(cancelled){data.close();return}
    if(surface.width!==data.width||surface.height!==data.height){surface.width=data.width;surface.height=data.height}
    const ctx=surface.getContext('2d')
    ctx.clearRect(0,0,data.width,data.height);ctx.drawImage(data,0,0);data.close()
    busy=false
    if(next){busy=true;worker.postMessage(next);next=null}
   }
   worker.onerror=fallback
  }catch{fallback()}
 }
 return {paint(p,n,turn,time){
   if(!worker)return silk(surface,p,n,turn,time,tiny)
   last=next={p:{space:p.space,intensity:p.intensity},n,turn,time,dimensions:[surface.clientWidth,surface.clientHeight,devicePixelRatio]}
   if(!busy){busy=true;worker.postMessage(next);next=null}
  },close(){cancelled=true;worker?.terminate()}}
}
const captions={list:'Portfolio',shelf:'Volumes',receipt:'ITEM',keys:'Select',cells:'Index',orbit:'Explore'}
function navigation(pair,n,nav){
 const {mode}=nav
 const inks=['#5b614c','#903926','#204669','#d8a357','#906d63','#383533','#734c5b','#48826f']
 return '<div class="stack"><div class="stackTitle">'+captions[mode]+(mode==='receipt'?'<b>QTY</b>':'')+'</div>'+pair.entries.map((name,i)=>
  '<button data-act="select" data-n="'+i+'" style="--spine:'+inks[i%8]+';--edge:'+(82+i*23%19)+'%" aria-label="Choose '+name+'" aria-pressed="'+(i===n)+'"><small>'+pad(i+1)+'</small><span>'+name+'</span>'+(mode==='receipt'?'<b>'+(i===n?'01':'00')+'</b>':'')+'</button>').join('')+(mode==='receipt'?'<div class="stamp"></div>':'')+'</div>'
}

const measure=document.createElement('canvas').getContext('2d')
const metrics=new Map()
export const fontsReady=Promise.all(['Loom','Weft','Grotesk','Poster','Folio','DM','Mono','Tall'].map(face=>document.fonts.load('100px '+face))).then(()=>metrics.clear())
function widths(text,face){
 const key=face+text
 if(metrics.has(key))return metrics.get(key)
 measure.font='100px '+face
 const width=measure.measureText(text).width/100
 metrics.set(key,width)
 return width
}
const position=(el,x,y,w,h)=>Object.assign(el.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'})
function heading(el,p,W,H,custom){
 const [x,y,w,h]=p.title
 const {row,width,tracking,indent,align,size}=p.style
 const pair=p.pair
 const parts=(custom||pair.title).trim().split(/\s+/)
 const lines=parts.length===1?[parts[0],'']:[parts.shift(),parts.join(' ')]
 const ww=w*W/100,hh=h*H/100
 const k=pair.faces.map((f,i)=>(f==='Weft'?1.04:f==='Loom'?1.02:1)*(lines[1]&&!row?1+(i?1:-1)*(p.t-.5)*.35:1))
 const values=lines.map((line,i)=>{
  const face=pair.faces[i]
  const style=face==='Weft'?-.05:face==='Folio'?-.054:tracking
  const span=Math.min(124,Math.max(70,width+(i?3:-3)))
  const unscaled=widths(line,face)*span/100+style*line.length
  return {line,face,span,style,len:Math.max(0,unscaled)*k[i]}
 })
 const single=row||!lines[1],gap=single?.21:0
 const ratio=single?values[0].len+values[1].len+gap:Math.max(values[0].len,values[1].len/(1-indent))
 const px=Math.min(hh/(single?.94:1.76),ww/(ratio+.03))*(.88+.12*size)
 const origin=ww*align-(ratio*px*align)
 values.forEach(({line,face,span,style,len},i)=>{
  const run=el.children[i]
  if(run.textContent!==line)run.textContent=line
  const tx=single?origin+(i?px*(values[0].len+gap):0):i*indent*ww+align*(ww*(1-indent*i)-len*px)
  const ty=hh/2+(single?0:(i-.5)*px*(.805+.09*p.grid))
  Object.assign(run.style,{left:(x*W/100+tx)+'px',top:(y*H/100+ty-px*k[i]*.51)+'px',fontSize:px*k[i]+'px',fontFamily:face,fontVariationSettings:'"wdth" '+span,letterSpacing:style+'em'})
 })
}
const item=(id,label,ct=label,cls='')=>'<button class="'+cls+'" data-act="'+id+'" aria-label="'+label+'">'+ct+'</button>'
const indexNames={list:'Portfolio',orbit:'Explore',shelf:'Catalogue',keys:'Menu',receipt:'Directory',cells:'Index',pair:'Index'}
const shortState={reader:'Read story',sound:'Play sound',disc:'Play track',maze:'Play',tunnel:'Launch'}
export function mount(root,pair,slot='main',tiny=false){
 const canvas=pair.art==='silk'
 root.innerHTML='<div class="composition"><div class="underlay"></div><div class="visual">'+(canvas?'<canvas></canvas>':'<svg aria-hidden="true" viewBox="'+(pair.route[0].match(/bill|shelf|headline/)?'-625 -258 1250 516':'-500 -375 1000 750')+'"></svg>')+'</div>'+
 '<div class="title" role="heading" aria-level="1"><span></span><span></span></div>'+
 '<div class="pubHead">'+item('about',pair.brand,monogram(pair.art)+'<span>'+pair.brand+'</span>','imprint')+'<div class="pubLinks">'+item('index','Browse collection','Index')+item('about','About this project','About')+item('menu','Open menu',icon('menu'))+'</div></div>'+
 '<div class="pubFoot"><div class="browse">'+item('prev','Previous selection',icon('prev'),'round')+item('next','Next selection',icon('next'),'round')+
 '<span class="readout"></span>'+item('entry','Selected item','', 'selection')+'</div><div class="hint"></div></div>'+
 '<div class="rail"></div></div><div class="directory"></div><div class="edge" hidden></div>'
 root.classList.toggle('tiny',tiny)
 root.dataset.art=pair.art
 const layer=root.querySelector('.visual'),surface=layer.firstElementChild,title=root.querySelector('.title')
 const directory=root.querySelector('.directory'),composition=root.querySelector('.composition'),fiber=canvas?thread(surface,tiny):null
 const edge=root.querySelector('.edge'),rail=root.querySelector('.rail'),hint=root.querySelector('.hint'),index=root.querySelector('[data-act=index]')
 const label=root.querySelector('.selection'),counter=root.querySelector('.readout'),bg=root.querySelector('.underlay')
 let prevNav='',current=null,lastPaint=-100,pan=null,prevImage=''
 function art(state,force=false,now=0){
   const p=current
   if(!p||p.endpoint||state.photo)return
   if(!force&&(!canvas&&now-lastPaint<58||canvas&&now-lastPaint<32))return
   lastPaint=now
   if(canvas)fiber.paint(p,state.n,state.turn,state.time)
   else surface.innerHTML=picture(p,state.n,state.turn,state.time,slot,state.page)
 }
 function draw(state,percent,settings={},forcePortrait=false){
   const W=root.clientWidth,H=root.clientHeight
   if(!W||!H)return
   const compact=forcePortrait||W/H<1.06
   const p=current=resolve(pair,percent,compact,settings)
   const {n,photo,playing}=state
   const {grid,press,play,steps,space,receipt}=p
   const [cx,cy,aw,ah]=p.art
   root.classList.toggle('compact',compact)
   root.classList.toggle('archived',!!p.endpoint)
   const clipping=p.endpoint?1:0
   if(clipping>0){
    const src=sources[p.t<.5?pair.a:pair.b]
    const reveal=edge.hidden||edge.dataset.source!==String(src.id)
    edge.hidden=false
    if(edge.dataset.source!==String(src.id)){
      edge.innerHTML='<img alt="'+src.name+' archived design" src="'+src.cover+'">'
      edge.dataset.source=src.id
    }
    edge.style.backgroundColor=src.id===2?'#221a16':src.paper
    if(reveal&&!tiny&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
     edge.getAnimations().forEach(a=>a.cancel())
     edge.animate([{clipPath:p.t<.5?'inset(0 100% 0 0)':'inset(0 0 0 100%)'},{clipPath:'inset(0 0 0 0)'}],{duration:175,easing:'ease-out'})
    }
   }else edge.hidden=true
   if(p.endpoint){
    root.style.backgroundColor=edge.style.backgroundColor
    return p
   }
   const {axis,mode,strength,inset}=p.navigation
   position(composition,...p.frame)
   directory.hidden=!inset
   directory.className='directory '+axis+' '+mode
   directory.inert=strength<.3
   directory.style.opacity=Math.min(1,strength*2)
   directory.dataset.depth=strength<.35?'tip':strength<.66?'narrow':'full'
   if(inset){
    if(axis==='bottom')position(directory,0,100-inset,100,inset)
    else position(directory,axis==='right'?100-inset:0,0,inset,100)
    const key=mode+n
    if(directory.dataset.key!==key){directory.innerHTML=navigation(pair,n,p.navigation);directory.dataset.key=key}
   }
   root.style.backgroundColor=p.paper
   root.style.color=p.ink
   root.style.setProperty('--lineWeight',grid)
   root.style.setProperty('--pulse',play)
   root.style.setProperty('--book',press)
   root.style.setProperty('--receipt',receipt)
   root.style.setProperty('--space',space)
   root.style.setProperty('--step',steps)
   root.style.setProperty('--pad',compact?'5%':(4+steps*1.6)+'%')
   bg.style.opacity=grid
   position(layer,cx-aw/2,cy-ah/2,aw,ah)
   layer.classList.toggle('photo',!!photo)
   if(photo){
     const url=photo==='local'?state.image:pair.art==='pleat'?'./vision/pairs/zeitler-grids/look-'+n+'.webp':sources[percent<50?pair.a:pair.b].cover
     if(url!==prevImage){
       if(!pan){pan=document.createElement('div');pan.className='bands';layer.append(pan)}
       pan.replaceChildren(...Array.from({length:12},()=>{const e=document.createElement('div');e.style.backgroundImage='url("'+url+'")';return e}))
       prevImage=url
     }
     pan.style.setProperty('--round',space*40+play*9+'%')
     changePhoto(state)
   }
   heading(title,p,W*p.frame[2]/100,H*p.frame[3]/100,state.custom)
   const nav=[n,p.index,photo,playing,state.game].join('/')
   if(nav!==prevNav){
    prevNav=nav
    root.dataset.nav=p.index
    index.textContent=indexNames[p.index]
    index.setAttribute('aria-label',index.textContent)
    label.textContent=pair.entries[n]
    label.setAttribute('aria-label','View '+label.textContent)
    counter.textContent=pad(n+1)+' / '+pad(pair.entries.length)
    rail.innerHTML=pair.entries.map((e,i)=>'<button data-act="select" data-n="'+i+'" aria-label="'+e+'" aria-pressed="'+(n===i)+'"><span>'+pad(i+1)+'</span></button>').join('')
    const action=!photo&&shortState[pair.art]
    const music=pair.art==='sound'||pair.art==='disc'
    const playLabel=music?(playing?'Pause':'Play'):state.game?'Stop':action
    hint.innerHTML=action?item('special',playLabel,(music?icon(playing?'pause':'play'):'')+(pair.art==='reader'?'Read story':playLabel),'special'):item('gesture',photo?'Shift image':pair.gesture,icon('grab')+'<span>'+(photo?'Drag to shift':pair.art==='silk'?'Drag to twist':'Drag to '+pair.gesture.split(' ')[0].toLowerCase())+'</span>','gesture')
   }
   art(state,true,performance.now())
   return p
 }
 function changePhoto(state){
  if(!pan)return
  Array.from(pan.children).forEach((el,i)=>{
   const p=current
   el.style.backgroundPosition=(100*i/11)+'% 50%'
   el.style.top=(7+6*sin(i*(.2+p.t*.5)+state.turn*4))+'%'
   el.style.transform='skewY('+(6+13*p.t)*(i%2?1:-1)+'deg)'
  })
 }
 return {draw,art,changePhoto,layer,destroy(){fiber?.close()},get plan(){return current}}
}
const {sin}=Math
