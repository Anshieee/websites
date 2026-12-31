import React,{useState,useMemo,useRef,useLayoutEffect} from 'react'
import {Search,ChevronLeft,ChevronRight} from 'lucide-react'
import type {Site} from '../model'
import {study,typefaces} from './state'
import {direction,geometry,resolve} from './weave.mjs'
import {sculpt} from './loom.mjs'

type Source=ReturnType<typeof study>
function Mini({a,b,onPick}:{a:Source,b:Source,onPick:()=>void}){
 const ref=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{
  const c=ref.current!.getContext('2d')!,f=direction(a,b)
  const p=resolve([a,b],[50,50],f)
  const [x,y,w,h,u,v,r,s]=geometry(p,false).map((n:number,i:number)=>n*(i%2?3.45:5.6))
  const face=typefaces[p.face]||typefaces.Sans
  const split=560*(1-p.reveal)
  for(const [src,left,right] of [[a,0,split],[b,split,560]] as const){
   c.save();c.beginPath();c.rect(left,0,right-left,345);c.clip()
   c.fillStyle=src.paper;c.fillRect(0,0,560,345)
   c.fillStyle=src.ink;c.font='14px DM';c.fillText('F/S',25,28);c.fillText('Index     About',445,28)
   c.font='12px DM';c.fillText('01   /   08',25,322);c.fillText('Open essay',468,322)
   const lines=w>387?['Form Studies']:['Form','Studies']
   c.font=face.weight+' 100px '+face.stack
   const px=Math.min(h/lines.length*.94,w*.96/Math.max(...lines.map(l=>c.measureText(l).width))*100)
   c.font=face.weight+' '+px+'px '+face.stack;c.textBaseline='middle'
   if(lines.length===1)c.textAlign='center'
   lines.forEach((l,i)=>c.fillText(l,lines.length===1?x+w/2:x+i*w*.08,y+h/2+(i-(lines.length-1)/2)*px*.92,w*.92))
   c.restore()
  }
  const mini=document.createElement('canvas')
  mini.width=r;mini.height=s
  sculpt(mini.getContext('2d')!,p,f,.25,0,0,[],'Form Studies')
  c.drawImage(mini,u,v)
 },[a,b])
 return <button onClick={onPick}><canvas ref={ref} width="560" height="345"/><span>{a.site.name} × {b.site.name}</span></button>
}
export function Pairs({items,pick}:{items:Site[],pick:(ids:string[])=>void}){
 const [page,show]=useState(0),[search,filter]=useState('')
 const all=useMemo(()=>items.map(study),[items])
 // Interleave the diagonal bands so a page shows many different lead sources.
 const pairs=useMemo(()=>{
  const result:[Source,Source][]=[]
  for(let gap=1;gap<=all.length/2;gap++)for(let i=0;i<(2*gap===all.length?gap:all.length);i++)result.push([all[i],all[(i+gap)%all.length]])
  return result
 },[all])
 const terms=search.trim().toLowerCase().split(/\s+/)
 const found=search?pairs.filter(pair=>{const text=pair.map(s=>[s.site.name,s.site.method,s.site.topic].join(' ')).join(' ').toLowerCase();return terms.every(t=>text.includes(t))}):pairs
 const pages=Math.ceil(found.length/12)
 const grid=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{grid.current!.scrollTop=0},[page,search])
 return <><div className="cpPairHead"><label className="cpSearch"><Search/><input autoFocus placeholder="Search one or both sites" value={search} onChange={e=>{filter(e.target.value);show(0)}}/></label>
 <small>{found.length.toLocaleString('en-US')} {found.length===1?'pair':'pairs'}</small>
 <button className="bare" disabled={!page} aria-label="Previous pairs" onClick={()=>show(page-1)}><ChevronLeft/></button>
 {pages?page+1:0} / {pages}<button className="bare" disabled={page+1>=pages} aria-label="Next pairs" onClick={()=>show(page+1)}><ChevronRight/></button></div>
 <div className="cpPairGrid" ref={grid}>{found.slice(page*12,page*12+12).map(([a,b])=><Mini key={a.site.id+'-'+b.site.id} a={a} b={b} onPick={()=>pick([a.site.id,b.site.id])}/>)}{!found.length&&<p>No matching pairs.</p>}</div></>
}
