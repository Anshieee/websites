"use client"
import React,{useState,useLayoutEffect} from 'react'
import {mixDesign} from '../app/design'
import {Specimen} from '../app/specimen'
import items from '../app/catalogue.json'
const all=items.flatMap(a=>items.filter(b=>a!==b).map(b=>[a,b]))
const issues:string[]=[]
export default function Page(){
 const [start,advance]=useState(0)
 const [phone,set]=useState(false)
 useLayoutEffect(()=>{
 let stop=false
 requestAnimationFrame(()=>document.fonts.ready.then(()=>requestAnimationFrame(()=>{
 if(stop||start>=all.length)return
 const ctx=document.createElement('canvas').getContext('2d')!
 document.querySelectorAll<HTMLElement>('.fdStage').forEach((stage,i)=>{
 const id=all[start+i].map(s=>s.id.slice(1)).join('-')
 const hero=stage.getBoundingClientRect()
 const rects=Array.from(stage.querySelectorAll<SVGTextElement>('.fdWord text')).map(t=>{
 const m=t.getScreenCTM()!,style=getComputedStyle(t)
 ctx.font=style.fontStyle+' '+style.fontWeight+' 100px '+style.fontFamily
 const a=ctx.measureText(t.textContent||'')
 const coords=[0,t.getComputedTextLength()].flatMap(x=>[-a.actualBoundingBoxAscent,a.actualBoundingBoxDescent].map(y=>new DOMPoint(x,y).matrixTransform(m)))
 const xx=coords.map(pt=>pt.x),yy=coords.map(pt=>pt.y)
 const l=Math.min(...xx),r=Math.max(...xx),u=Math.min(...yy),v=Math.max(...yy)
 if(Math.max(hero.left-l,r-hero.right,hero.top-u,v-hero.bottom)>1)issues.push(id+' edge')
 return {l,r,u,v}
 })
 if(rects.length===2){
 const [a,b]=rects
 if(Math.min(a.r,b.r)-Math.max(a.l,b.l)>1&&Math.min(a.v,b.v)-Math.max(a.u,b.u)>1)issues.push(id+' collision')
 }
 })
 advance(i=>i+48)
 })))
 return ()=>{stop=true}
 },[start,phone])
 return <div><div role="status">{Math.min(start,all.length)} · {issues.length} · {issues.slice(0,100).join(' ')}</div>
 <button onClick={()=>{issues.length=0;set(!phone);advance(0)}}>{phone?'Desktop':'Phone'}</button>
 <div style={{display:'grid',gridTemplateColumns:'repeat(8,158px)',gap:1}}>
 {all.slice(start,start+48).map(([a,b])=>{
 const takes=[a,b].map(s=>({id:s.id,role:s.topic,notes:s.use}))
 const d=mixDesign({id:'test',title:'',goal:'',requirements:'',takes},items)
 return <div key={a.id+b.id} style={{height:119,width:phone?390:158,transform:phone?'scale(.4)':'none',transformOrigin:'0 0'}}><Specimen d={d} mobile={phone} paused proof/></div>
 })}
 </div></div>
}
