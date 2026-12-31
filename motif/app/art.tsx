"use client"
import React from 'react'
import {Plus,Check} from 'lucide-react'
import {Site} from './model'
import mattes from './mattes.json'
export function Mark({large=false}:{large?:boolean}){
 if(!large)return <svg className="mark" viewBox="0 0 48 48" aria-hidden>{Array.from({length:10},(_,i)=><rect key={i} x="21.7" y="1" width="4.6" height="46" transform={'rotate('+i*18+' 24 24)'}/>)}</svg>
 return <svg className="bloom" viewBox="-110 -110 220 220" aria-hidden>
 <g className="spin">{Array.from({length:48},(_,i)=><ellipse key={i} cx="0" cy="-56" rx="23" ry="46" fill="none" stroke="currentColor" strokeWidth=".97" transform={'rotate('+i*7.5+')'}/>)}</g><circle r="12" fill="#fe552e"/></svg>
}
export function Cover({s,loading='eager',compact=false,src=s.cover}:{s:Site,loading?:'eager'|'lazy',compact?:boolean,src?:string}){
 const url=compact&&src.startsWith('/covers/')&&src.endsWith('.jpg')?src.replace('/covers/','/thumbs/'):src
 const full=/^\/covers\/(?:6|12|13|19|20|22)\.jpg$/.test(src)
 return url?<img className={full?'edgeType':undefined} style={full?{backgroundColor:(mattes as Record<string,string>)[src]}:undefined} src={url} alt={s.name+' preview'} draggable="false" loading={loading}/>:<div style={{background:s.palette[0],color:s.palette[1]}} className="placeholder"><span>{s.name}</span><i style={{background:s.palette[2]}}/></div>
}
export type GalleryProps={atlasSite?:string,mixing?:boolean,pair:(a:Site,b:Site,...others:Site[])=>void,sites:Site[],mode:string,selected:string[],toggle:(s:Site)=>void,open:(s:Site,el:HTMLElement,scope?:Site[])=>void,topic:(t:string)=>void,idea:(t:string)=>void,clear:()=>void,scope:string,shake:number}
export type ItemProps={s:Site,index:number,opt:GalleryProps,style?:React.CSSProperties,badge?:string,onHover?:(s:Site|null)=>void}
export function Pick({s,opt}:{s:Site,opt:GalleryProps}){
 const yes=opt.selected.includes(s.id)
 return <button type="button" className={'pick '+(yes?'picked':'')} aria-label={(yes?'Remove ':'Select ')+s.name+(yes?' from brief':' for brief')} title={yes?'Remove from brief':'Select for brief'} aria-pressed={yes} onClick={e=>{e.stopPropagation();opt.toggle(s)}}>{yes?<Check/>:<Plus/>}</button>
}
