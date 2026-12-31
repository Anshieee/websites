"use client"
import React,{useLayoutEffect,useRef} from 'react'
import {Mark} from './art'
import {initial} from './model'

const sequence=['r5','r14','r16','r13','r3','r21','r9']
const covers=sequence.map(id=>initial.items.find(x=>x.id===id)!)
export const seenKey='motif:opening'
export function Opening({done}:{done:()=>void}){
 const root=useRef<HTMLDivElement>(null)
 const finish=useRef(done);finish.current=done
 useLayoutEffect(()=>{
  const el=root.current!,badge=el.querySelector<HTMLElement>('.flight')!
  const dest=document.querySelector('.wordmark .mark')!.getBoundingClientRect()
  const box=badge.getBoundingClientRect()
  const move='translate('+(dest.x+dest.width/2-box.x-box.width/2)+'px,'+(dest.y+dest.height/2-box.y-box.height/2)+'px) rotate(180deg) scale('+dest.width/box.width+')'
  const reduced=matchMedia('(prefers-reduced-motion:reduce)')
  const shots:Animation[]=[]
  const number=el.querySelector<HTMLElement>('.introNumber')!
  const button=el.querySelector('button')!
  const start=performance.now()
  let raf=0,timer=0
  function count(){
   const p=Math.min(1,(performance.now()-start)/735)
   number.textContent=String(Math.floor(100*(1-(1-p)**2))).padStart(2,'0')
   if(p<1)raf=requestAnimationFrame(count)
  }
  function end(){finish.current()}
  function keys(e:KeyboardEvent){
   if(e.key==='Tab'){e.preventDefault();button.focus();return}
   if(e.ctrlKey||e.metaKey||e.altKey||e.key==='Shift')return
   e.stopPropagation();e.preventDefault();end()
  }
  function unfold(){
   const tiles=[...document.querySelectorAll<HTMLElement>('.wallImage')]
   const visible=tiles.filter(t=>{
    const b=t.getBoundingClientRect()
    return b.left>-b.width*.25&&b.right<innerWidth+b.width*.25&&b.top>0&&b.bottom<innerHeight
   })
   const cards=[...el.querySelectorAll<HTMLElement>('.fanPrint')]
   const ease='cubic-bezier(.67,0,.16,1)'
   for(const [i,card] of cards.entries()){
    const tile=visible.find(t=>t.dataset.title===covers[i].name)||visible[Math.floor(i*visible.length/cards.length)]
    if(!tile)continue
    const b=tile.getBoundingClientRect()
    const x=b.left+b.width/2-innerWidth/2,y=b.top+b.height/2-innerHeight*.56
    const dst='translate3d('+x+'px,'+y+'px,0) rotate(0deg) scale('+b.width/card.offsetWidth+','+b.height/card.offsetHeight+')'
    const from=getComputedStyle(card).transform
    shots.push(card.animate([{transform:from,opacity:1},{transform:dst,opacity:1,offset:.86},{transform:dst,opacity:0}],{fill:'forwards',duration:880,delay:Math.abs(i-3)*27,easing:ease}))
   }
   el.classList.add('unfold')
  }
  if(reduced.matches){end();return}
  shots.push(badge.animate([{transform:'scale(.25) rotate(-96deg)',opacity:0},{transform:'scale(1.06) rotate(24deg)',opacity:1,offset:.27},{transform:'scale(1) rotate(72deg)',opacity:1,offset:.54},{transform:move,opacity:1}],{duration:1460,fill:'both',easing:'cubic-bezier(.24,.66,.24,1)'}))
  count()
  const unfoldAt=window.setTimeout(unfold,3110)
  timer=window.setTimeout(end,4160)
  window.addEventListener('keydown',keys,true)
  reduced.addEventListener('change',end)
  el.focus({preventScroll:true})
  return ()=>{window.removeEventListener('keydown',keys,true);reduced.removeEventListener('change',end);cancelAnimationFrame(raf);clearTimeout(unfoldAt);clearTimeout(timer);shots.forEach(s=>s.cancel())}
 },[])
 return <div className="opening" ref={root} role="dialog" aria-label="Motif introduction" aria-modal="true" tabIndex={-1} onClick={done}>
  <div className="openingPaper"/>
  <div className="flight" aria-hidden><Mark/></div>
  <div className="introNumber" aria-hidden>00</div>
  <div className="slogan" aria-label="Collect what moves you.">
   <span aria-hidden><b>Collect what</b></span>
   <span aria-hidden><b>(<em><i>moves</i><i>moves</i></em>) you.</b></span>
  </div>
  <div className="fan" aria-hidden>{covers.map((s,i)=><div className="fanPrint" key={s.id} style={{'--i':i-3,'--j':Math.abs(i-3),'--d':(i*68+1070)+'ms'} as React.CSSProperties}><img alt="" src={s.cover} draggable={false}/></div>)}</div>
  <button className="skipOpening" onClick={e=>{e.stopPropagation();done()}}>Skip intro</button>
 </div>
}
