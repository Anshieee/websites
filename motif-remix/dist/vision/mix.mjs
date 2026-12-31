import {stops,active,captions,brief,render,checkScore} from './score.mjs'
const $=id=>document.getElementById(id)
const get=async f=>{const res=await fetch('./'+f+'.json');if(!res.ok)throw Error('Could not load '+f);return res.json()}
const scores=new Map()
function load(id){
 if(!scores.has(id))scores.set(id,get('run03/'+id+'.score').then(checkScore))
 return scores.get(id)
}
const clamp=n=>Math.min(1,Math.max(0,n))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const error=e=>{$('error').hidden=false;$('error').textContent=e.message;console.error(e)}
const svg=(r,b,id)=>'<svg viewBox="0 0 1100 640" aria-hidden="true">'+render(r,b,{},id)+'</svg>'
let index,names,current,score,labels,moving,ticket=0
let b=.5,target=.5,playing=false,clock=0,scheduled=0,last=0,drag,part
let state={},views=[],opened=false,position=0
const stage=$('stage'),gallery=$('gallery')
function request(){if(!scheduled)scheduled=requestAnimationFrame(paint)}
function play(on,resume=false){
 playing=on
 $('play').textContent=on?'Pause':'Play mix'
 $('play').setAttribute('aria-pressed',on)
 if(on){if(!resume){clock=0;target=b=0}request()}
}
function go(value,fast=false){
 play(false);clock=0
 target=clamp(value)
 if(fast||reduced.matches)b=target
 request()
}
function approach(a,z,k){return Math.abs(a-z)<.0005||reduced.matches?z:a+(z-a)*k}
function paint(now){
 scheduled=0
 if(!score||gallery.open)return
 const dt=Math.min(now-last,48)
 last=now
 const k=1-Math.exp(-dt/72)
 if(playing){
  clock+=dt
  const section=Math.floor(clock/3500),t=clamp((clock%3500-1200)/2300)
  target=b=clamp((section+t*t*(3-2*t))/4)
  if(b===1)play(false)
 }else b=approach(b,target,k)
 const selected=active(b)
 if(part!==selected){
   if(part!==null){state.goal=position;state.expanded=opened}
   part=selected
   state=views[part];position=state.goal;opened=state.expanded;drag=null
 }
 const r=score.parts[part]
 state.open=approach(state.open,+opened,k)
 state.u=approach(state.u,position,k)
 state.phone=+(stage.clientWidth<600)
 const motion=!reduced.matches&&moving[part]&&!document.hidden
 if(motion)state.time=(state.time+dt*.018)%3600
 try{$('art').innerHTML=render(score,b,{views})}catch(e){error(e);return}
 const at=Math.round(b*4)
 $('name').textContent=labels[at]
 $('hint').textContent=opened?r.detail:r.gesture
 $('detail').setAttribute('aria-pressed',opened)
 $('detail').textContent=opened?'Back':'Detail'
 $('page').textContent=(1+((Math.round(position)%r.steps)+r.steps)%r.steps)+' / '+r.steps
 const pct=Math.round(b*100)
 $('left').lastChild.textContent=(100-pct)+'%'
 $('right').lastChild.textContent=pct+'%'
 $('weight').value=Math.round(b*1000)
 $('weight').setAttribute('aria-valuetext',names[score.sources[0]]+' '+(100-pct)+'%, '+names[score.sources[1]]+' '+pct+'%')
 $('line').style.setProperty('--v',b*100+'%')
 for(let i=0;i<5;i++)$('strip').children[i].setAttribute('aria-current',i===at)
 if(playing||b!==target||state.u!==position||state.open!==+opened||motion)request()
}
async function show(){
 const token=++ticket
 const id=location.hash.slice(1).split('/')[0]
 const item=index.find(a=>a.id===id)||index.find(a=>a.id==='play+press')
 const s=await load(item.id)
 if(ticket!==token)return
 $('error').hidden=true
 current=index.indexOf(item)
 score=s;labels=captions(score);part=null
 views=s.parts.map(()=>({u:0,x:0,y:0,open:0,time:0,goal:0,expanded:false}))
 moving=s.parts.map(r=>JSON.stringify(r.layers).includes('time'))
 document.title=item.title+' · Motif Mix'
 for(const [i,node] of [$('left'),$('right')].entries())node.replaceChildren(names[item.sources[i]],document.createElement('span'))
 $('strip').replaceChildren(...stops.map((stop,i)=>{
   const tile=document.createElement('button')
   tile.className='tile'
   tile.innerHTML=svg(s,stop,'tile'+i)+'<span></span>'
   tile.lastChild.textContent=labels[i]
   tile.title=labels[i]+' · '+Math.round(100*stop)+'%'
   tile.onclick=()=>go(stop)
   return tile
 }))
 $('download').disabled=false
 go(.5,true)
}
function change(id){
 gallery.close()
 if(location.hash==='#'+id)show().catch(error)
 else location.hash=id
}
function jump(delta){change(index[(current+delta+index.length)%index.length].id)}
$('browse').onclick=async()=>{
 if(!score)return
 go(b,true)
 gallery.showModal()
 if($('rows').childElementCount)return
 for(const [i,item] of index.entries()){
   const btn=document.createElement('button')
   const thumb=document.createElement('div')
   thumb.className='mini'
   btn.append(thumb,item.sources.map(k=>names[k]).join(' × '))
   btn.onclick=()=>change(item.id)
   $('rows').append(btn)
   load(item.id).then(s=>{thumb.innerHTML=[1,2,3].map(n=>svg(s,n/4,'mini'+i+'x'+n)).join('')}).catch(error)
 }
}
gallery.onclose=request
$('close').onclick=()=>gallery.close()
$('next').onclick=()=>jump(1)
$('back').onclick=()=>jump(-1)
$('weight').oninput=e=>go(+e.target.value/1000,true)
$('left').onclick=()=>go(0)
$('right').onclick=()=>go(1)
$('play').onclick=()=>{
 if(playing){play(false);return}
 play(true,clock>0&&clock<14000)
}
function explore(delta){
 if(!score)return
 go(b,true)
 position=Math.round(position)+delta
}
function toggle(){if(score){go(b,true);opened=!opened}}
$('prev').onclick=()=>explore(-1)
$('forward').onclick=()=>explore(1)
$('detail').onclick=toggle
$('focus').onclick=()=>{document.body.classList.toggle('focus');request()}
$('download').onclick=()=>{
 const link=document.createElement('a')
 link.download='design.md'
 link.href=URL.createObjectURL(new Blob([brief(score,b,{views})],{type:'text/markdown'}))
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
stage.onpointerdown=e=>{
 if(!score||!e.isPrimary||e.button!==0)return
 go(b,true)
 stage.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,dx:0}
}
stage.onpointermove=e=>{
 if(!score||!e.isPrimary||playing)return
 const box=stage.getBoundingClientRect()
 const sx=box.width/1100,sy=box.height/640
 const x=(e.clientX-box.left)/sx,y=(e.clientY-box.top)/sy
 state.x=2*clamp(x/1100)-1;state.y=2*clamp(y/640)-1
 if(drag){
  const r=score.parts[part],dx=e.clientX-drag.x,dy=e.clientY-drag.y
  const [cx,cy]=r.pivot||[550,320]
  let step=r.input==='vertical'?-dy/sy:dx/sx
  if(r.input==='turn'&&Math.hypot(x-cx,y-cy)>60){
   const angle=Math.atan2(y-cy,x-cx)-Math.atan2(y-cy-dy/sy,x-cx-dx/sx)
   position+=Math.atan2(Math.sin(angle),Math.cos(angle))*r.steps/(2*Math.PI)
  }else position+=step/140
  drag.x=e.clientX;drag.y=e.clientY;drag.dx+=Math.hypot(dx,dy)
 }
 request()
}
stage.onpointerup=()=>{
 if(!drag)return
 if(drag.dx<5)toggle()
 position=Math.round(position);drag=null;request()
}
stage.onpointercancel=()=>{drag=null;position=Math.round(position);request()}
let timer
stage.addEventListener('wheel',e=>{
 if(!score||e.ctrlKey||innerWidth<740)return
 e.preventDefault();go(b,true)
 position+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode?1/3:1/110)
 clearTimeout(timer);timer=setTimeout(()=>{position=Math.round(position);request()},120)
},{passive:false})
stage.onkeydown=e=>{
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();explore(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)}
 if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}
}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!gallery.open){document.body.classList.remove('focus');request()}})
addEventListener('resize',request)
document.addEventListener('visibilitychange',request)
try{
 const [items,src]=await Promise.all([get('run03/index'),get('sources')])
 index=items;names=Object.fromEntries(src.map(x=>[x.id,x.name]))
 addEventListener('hashchange',()=>show().catch(error))
 await show()
}catch(e){error(e)}
