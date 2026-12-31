"use client"
import PrintWorker from './print.worker?worker'
import React,{useLayoutEffect,useRef} from 'react'
import type {Design} from './design'
import {printer,photo,type PrintJob} from './printing'
export {photo} from './printing'
const {sin,cos}=Math
export function ArtPress({d,paused,miniature=false,proof=false}:{proof?:boolean,d:Design,paused:boolean,miniature?:boolean}){
 const ref=useRef<HTMLCanvasElement>(null),state=useRef({d,paused})
 const update=useRef<()=>void>(()=>{})
 useLayoutEffect(()=>{state.current={d,paused};update.current()})
 useLayoutEffect(()=>{
  const canvas=ref.current!,c=canvas.getContext('2d',{willReadFrequently:true})!
  const make=()=>document.createElement('canvas').getContext('2d',{willReadFrequently:true})!
  const print=printer(make),images=new Map<string,HTMLImageElement>()
  const mq=matchMedia('(prefers-reduced-motion:reduce)')
  let raf=0,animation:Animation|undefined,motionKey='',visible=true,alive=true,revision=0,raster='',lastBake=0
  let dirty=true,refine=0,final=false
  function loaded(){revision++;raster='';redraw()}
  function wake(){if(!raf&&visible&&alive&&!document.hidden)raf=requestAnimationFrame(draw)}
  function redraw(){dirty=true;if(document.hidden)animation?.pause();else wake()}
  let worker:Worker|undefined,busy=false,next:PrintJob|undefined
  function stop(){
   worker?.terminate();worker=undefined;busy=false;next=undefined
   if(alive)loaded()
  }
  function dispatch(job:PrintJob){
   if(busy){next=job;return}
   busy=true
   try{worker!.postMessage(job)}catch{stop()}
  }
  // Text plates use document fonts. Small swatches and browsers without
  // worker canvases use exactly the same painter on the page.
  if(!miniature&&!proof&&d.art!=='Chorus'&&typeof OffscreenCanvas!=='undefined'&&typeof Worker!=='undefined'){
   try{
    worker=new PrintWorker()
    worker.onerror=stop
    worker.onmessage=({data})=>{
     if(data.failed){stop();return}
     const img:ImageBitmap=data.bitmap
     if(alive){
      if(canvas.width!==img.width||canvas.height!==img.height){canvas.width=img.width;canvas.height=img.height}
      c.clearRect(0,0,img.width,img.height);c.drawImage(img,0,0)
      if(data.recipe===raster&&!refine)canvas.removeAttribute('aria-busy')
     }
     img.close();busy=false
     if(next){const latest=next;next=undefined;dispatch(latest)}
    }
   }catch{worker=undefined}
  }
  // Build the print on changes only. Draft at a smaller resolution while
  // adjusting sliders, then settle at the final pixel density.
  function bake(d:Design,now:number){
   const cw=canvas.clientWidth,ch=canvas.clientHeight
   if(!cw||!ch)return
   const moving=!proof&&!miniature&&!final&&now-lastBake<145
   final=false
   const ratio=Math.min(1.65,devicePixelRatio,(miniature?88:proof?412:moving?320:880)/Math.max(cw,ch))
   const w=Math.max(1,Math.round(cw*ratio)),h=Math.max(1,Math.round(ch*ratio))
   const key=[w,h,d.photoLead.site.id,...d.sources.map(s=>s.site.id),...d.shares].join('|')
   const recipe=[key,d.art,d.phase,d.folds,d.warp,d.photoMix,d.bg,d.ink,d.accent,d.alt,d.radius,d.seed,d.dither,d.texture,d.duo,d.screen,d.dot,d.frequency,d.drive,d.engineFX,d.effectMix,d.art==='Chorus'?d.face+d.font.weight+d.title:''].join(',')
   if(raster===recipe){if(!busy&&!refine)canvas.removeAttribute('aria-busy');return}
   raster=recipe;lastBake=now
   clearTimeout(refine);refine=0
   if(moving)refine=window.setTimeout(()=>{refine=0;final=true;redraw()},165)
   if(worker){
    canvas.setAttribute('aria-busy','true')
    dispatch({d,w,h,key,recipe});return
   }
   const needed=d.photoMix>0
   if(needed)for(const s of d.sources){
    const src=photo(s)
    if(!src||images.has(src))continue
    const img=new Image();img.decoding='async';img.onload=loaded
    img.src=miniature&&src.startsWith('/covers/')&&src.endsWith('.jpg')?src.replace('/covers/','/thumbs/'):src
    images.set(src,img)
   }
   print(c,d,w,h,images,key+'|'+revision)
   canvas.removeAttribute('aria-busy')
  }
  // Set up the loop once, then let the compositor interpolate the frames.
  // Preserve playback position when a slider changes the travel or tempo.
  function animate(d:Design,paused:boolean){
   const key=[d.pattern,d.drift,d.motion,d.zoom,d.tilt,mq.matches].join('/')
   if(key!==motionKey){
    motionKey=key
    const progress=Number(animation?.effect?.getComputedTiming().progress)||0
    animation?.cancel();animation=undefined
    if(d.pattern!=='Static'&&d.drift&&d.motion&&!mq.matches){
     const q=d.drift/100,spin=d.pattern==='Revolve'||d.pattern==='Tumble'
     const duration=(spin?22000:12600)/(.32+d.motion*.017)
     const poses=Array.from({length:49},(_,i)=>{
      const a=2*Math.PI*i/48,osc=sin(a)
      let x=0,y=0,r=0,k=1,sw=0,tilt=0
      if(d.pattern==='Revolve'){r=i*7.5;k+=.18*q*osc}
      else if(d.pattern==='Breathe'){k+=.36*q*osc;r=sin(2*a)*q*9;sw=cos(a)*q*9}
      else if(d.pattern==='Tumble'){r=i*7.5;tilt=sin(a*2)*q*69;sw=cos(a)*q*18}
      else if(d.pattern==='Pendulum'){r=osc*q*42;x=osc*q*14;y=(1-cos(a*2))*q*6}
      else{x=sin(a*2)*q*6;y=osc*q*6;r=osc*q*19;sw=sin(a)*q*7;k+=.1*q*cos(a)}
      return {transform:'perspective(1250px) translate3d('+x+'%,'+y+'%,0) rotate('+(d.tilt+r)+'deg) rotateY('+tilt+'deg) skewX('+sw+'deg) scale('+k*d.zoom/100+')'}
     })
     animation=canvas.animate(poses,{duration:spin?duration/q:duration,iterations:Infinity})
     animation.currentTime=progress*(spin?duration/q:duration)
    }
   }
   if(!animation)return
   if(paused||!visible||document.hidden)animation.pause()
   else if(animation.playState!=='running')animation.play()
  }
  function draw(now:number){
   raf=0
   if(!alive||!visible||document.hidden)return
   const {d,paused}=state.current
   if(dirty){dirty=false;bake(d,now);if(!miniature)animate(d,paused)}
  }
  update.current=redraw
  const ro=new ResizeObserver(redraw);ro.observe(canvas)
  const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)redraw();else animation?.pause()},{rootMargin:"140px"});io.observe(canvas.parentElement!)
  mq.addEventListener('change',redraw);document.addEventListener('visibilitychange',redraw)
  if(d.art==='Chorus')document.fonts.addEventListener('loadingdone',loaded)
  redraw()
  return ()=>{alive=false;animation?.cancel();stop();clearTimeout(refine);ro.disconnect();io.disconnect();cancelAnimationFrame(raf);mq.removeEventListener('change',redraw);document.removeEventListener('visibilitychange',redraw);document.fonts.removeEventListener('loadingdone',loaded);images.forEach(i=>i.onload=null)}
 },[])
 return <canvas ref={ref}/>
}
