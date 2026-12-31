"use client"
import React,{useState,useEffect,useMemo} from 'react'
import {mixDesign} from '../app/design'
import {Specimen} from '../app/specimen'
import data from '../app/catalogue.json'
const items=data.slice().sort((a,b)=>Number(a.id.slice(1))-Number(b.id.slice(1)))
const groups=Math.ceil(items.length/8),sheets=Math.ceil(items.length/12)*groups
function design(a:number,b:number){
 const takes=[items[a-1],items[b-1]].map(s=>({id:s.id,role:s.topic,notes:s.use}))
 return mixDesign({id:'test',title:'',goal:'',requirements:'',takes},items)
}
export default function Proofs(){
 const [page,set]=useState(0),[status,info]=useState(''),[detail,choose]=useState(''),[phone,flip]=useState(false)
 useEffect(()=>{set(1)},[])
 const list=useMemo(()=>page?Array.from({length:96},(_,k)=>({a:Math.floor((page-1)/groups)*12+1+Math.floor(k/8),b:((page-1)%groups)*8+1+k%8})).filter(({a,b})=>a!==b&&a<=items.length&&b<=items.length).map(({a,b})=>({a,b,d:design(a,b)})):[],[page])
 useEffect(()=>{
 if(!page)return
 let stop=false
 requestAnimationFrame(()=>document.fonts.ready.then(()=>requestAnimationFrame(()=>{
 if(stop)return
 const problems:string[]=[]
 const cells=[...document.querySelectorAll<HTMLElement>('[data-cell]')]
 for(const el of cells){
 const find=(s:string)=>el.querySelector<HTMLElement>(s)!.getBoundingClientRect()
 const hero=find('.fdStage'),nav=find('.fdNav')
 const errs=new Set<string>()
 const runs=Array.from(el.querySelectorAll('.fdWord text')).map(e=>e.getBoundingClientRect())
 for(const t of runs){
  if(t.left<hero.left-.2||t.right>hero.right+.2||t.top<hero.top-.2||t.bottom>hero.bottom+.2)errs.add('edge')
 }
 if(runs.length!==2||!el.querySelector('.fdStatement')||!el.querySelector('.fdWork'))errs.add('missing')
 if(!nav.width||!nav.height)errs.add('nav')
 const details=el.querySelector<HTMLElement>('.fdLower')!
 details.style.transform='scale(' + Math.min(.405,745/details.offsetHeight) + ')'
 if(errs.size)problems.push(el.dataset.cell+':'+[...errs].join(','))
 }
 info('Ready '+page+' · '+cells.length+' · '+(problems.join(' ')||'clean'))
 })))
 return ()=>{stop=true}
 },[page])
 const step=(i:number)=>{if(i!==page)info('');choose('');set(i)}
 const active=list.find(x=>x.a+'-'+x.b===detail)
 return <div style={{width:1328,background:'#838383'}}>
 <style>{'body,html{overflow:visible!important}.proofs *{transition:none!important}.proofs .fdBook{overflow:visible}.proofs .fdLower{background:var(--p);position:absolute;top:0;left:102%;transform-origin:0 0; width:100%}.proofs .msPage{overflow:visible!important}'}</style>
 <div style={{height:30,display:'flex',alignItems:'center',gap:3,color:'white',background:'#1a1a1a',fontSize:13}}>
 {Array.from({length:sheets},(_,i)=><button key={i} onClick={()=>step(i+1)} style={{width:24,height:26,background:i+1===page?'tomato':'#343434'}}>S{i+1}</button>)}
 <button onClick={()=>choose('')}>Sheet</button><button onClick={()=>flip(!phone)}>{phone?'Desktop':'Phone'}</button>
 <span style={{marginLeft:10,whiteSpace:'nowrap',textOverflow:'ellipsis',overflow:'hidden'}} role="status">{status||'Drawing'}</span></div>
 {active?<div style={{margin:'auto',width:phone?390:1100,height:850}} key={detail+phone}><Specimen d={active.d} mobile={phone} paused proof/></div>:<div className="proofs" style={{display:'grid',gridTemplateColumns:'repeat(8,166px)'}}>
 {list.map(({a,b,d})=><div key={a+'-'+b} data-cell={a+'-'+b} style={{gridColumn:(b-1)%8+1,gridRow:(a-1)%12+1,width:166,height:111,overflow:'hidden',position:'relative'}}>
 <div aria-hidden="true" style={{height:98,width:116,overflow:'visible'}}><Specimen d={d} mobile={false} paused proof/></div>
 <button style={{font:'9px/10px monospace',paddingTop:98,position:'absolute',inset:0,background:'linear-gradient(transparent 98px,#2a2a2a 98px)',color:'#fff'}} onClick={()=>choose(a+'-'+b)}>{a}-{b}</button></div>)}</div>}
 </div>
}
