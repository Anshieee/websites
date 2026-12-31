import {morePairs} from '../pair-links.mjs'
import {books,pad} from './books.mjs'
import {plans,sources,directions,design} from './plans.mjs'
import {plate,W,H} from './plates.mjs'

const $=id=>document.getElementById(id)
const stage=$('stage'),scene=$('scene'),dialog=$('dialog'),binding=$('binding')
const params=new URLSearchParams(location.search)
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const mod=(n,m)=>(n%m+m)%m
let step=Math.min(10,Math.max(0,Math.round(Number(params.get('play')??50)/10)||0)),alt=+(params.get('edition')==='flip')
let book=books[Number(params.get('study'))]||books[0],swap=false,narrow=false,width,height,scale=1,plan,spin=0,sourceSlot,modal='',playing=false,drag
const pages=books.map(()=>0),frames=books.map(()=>0)
const page=()=>pages[book.id],frame=()=>frames[book.id]
const brand=()=>alt?'Flip Press':'Pocket Press'
const mark='<svg viewBox="0 0 42 32" fill="currentColor" aria-hidden="true"><path d="M2 4C8 3 14 6 19 11V30C15 26 9 23 2 23ZM40 4C34 3 28 6 23 11V30C27 26 33 23 40 23Z"/><path d="M6 0Q15 0 21 8Q27 0 36 0V2Q26 4 21 14Q16 4 6 2Z"/></svg>'
const imprint=()=>'<span class="imprint">'+mark+brand()+'</span>'
const previous='<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M14 3 6 11l8 8" stroke="currentColor" stroke-width="2" fill="none"/></svg>'
const next=previous.replace('viewBox','style="transform:rotate(180deg)" viewBox')
const vars=b=>'--board:'+b.paper+';--foil:'+b.ink
const glyph=(foil)=>'<svg class="deviceMark" width="116" height="80" viewBox="0 0 180 130" fill="none" stroke="'+foil+'" aria-hidden="true">'+
 Array.from({length:25},(_,i)=>'<path stroke-width="1.4" d="M'+(12+i*1.12)+' '+(110-i*1.85)+' Q51 '+(80-i*3.7)+' 91 '+(110-i*1.85)+' T'+(168-i*.33)+' '+(107-i*1.85)+'"/>').join('')+
 '<circle cx="108" cy="33" r="15" fill="currentColor"/><path d="M32 32q6 -4 13 3 4-9 13-8m-6-8q4-3 9 2 3-6 9-6" stroke-width="2"/></svg>'

function print(b,ink='#171b14',paper='#d2d1ad',live=false){
 return '<canvas width="384" height="232" data-book="'+b.id+'" data-paper="'+paper+'" data-ink="'+ink+'" '+(live?'data-live':'')+' aria-hidden="true"></canvas>'
}
const pixels=new Map()
function renderPrints(el,liveOnly=false){
 const canvases=el.querySelectorAll(liveOnly?'canvas[data-live]':'canvas[data-book]')
 for(const c of canvases){
  const n=+c.dataset.book,at=c.hasAttribute('data-live')?(alt?frames[n]:pages[n]*7):0
  const code=n+':'+at
  if(c.dataset.painted===code)continue
  if(!pixels.has(code)){
   if(pixels.size>60)pixels.delete(pixels.keys().next().value)
   pixels.set(code,plate(n,at))
  }
  const ctx=c.getContext('2d'),data=ctx.createImageData(W,H),p=pixels.get(code)
  const cols=[c.dataset.paper,c.dataset.ink].map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)))
  for(let i=0;i<p.length;i++){
   const rgb=cols[p[i]],j=i*4
   data.data[j]=rgb[0];data.data[j+1]=rgb[1];data.data[j+2]=rgb[2];data.data[j+3]=255
  }
  ctx.putImageData(data,0,0)
  c.dataset.painted=code
 }
}
function update(id,html){
 const node=$(id)
 if(node._html!==html){node.innerHTML=html;node._html=html}
}
function setSources(){
 for(let i=0;i<2;i++){
  const n=swap?1-i:i,s=sources[n],input=$('s'+i),val=(n?step:10-step)*10
  update('src'+i,'<img alt="" src="'+s.img+'">'+s.name)
  $('src'+i).setAttribute('aria-label',s.name+' · choose source or edition')
  input.setAttribute('aria-label',s.name+' influence')
  input.value=val
  input.setAttribute('aria-valuetext',val+'%')
  input.style.setProperty('--fill',val+'%')
  $('val'+i).textContent=val+'%'
 }
}
function showWall(quick){
 const wall=document.createElement('div')
 wall.className='wall '+plan.layout
 wall.style.setProperty('--bg',plan.wall)
 const prev=$('ground').lastChild
 if(prev&&!quick&&!motion.matches){
  wall.style.opacity='0'
  $('ground').replaceChildren(prev,wall)
  void wall.offsetWidth;wall.style.opacity='1'
  wall.ontransitionend=()=>{if(wall===$('ground').lastChild)prev.remove()}
 }else $('ground').replaceChildren(wall)
}
// Keep the same volume, binding and crank nodes while changing compositions.
// Coordinates for a new layout are applied together. CSS retargets interrupted moves.
const mounted=new Map()
function arrange(quick){
 const old=new Set(mounted.keys()),layout=plan.layout

 const others=Array.from({length:7},(_,i)=>books[(book.id+1+i)%8])
 function place(id,x,y,z,r,html,layer=1){
  let node=mounted.get(id)
  if(!node){
   node=document.createElement('div');node.className='thing'
   node.style.transform='translate('+x+'px,'+(y+20)+'px) rotate('+r+'deg) scale('+z+')'
   if(!quick)node.classList.add('enter')
   $('extras').append(node);mounted.set(id,node)
  }
  old.delete(id)
  if(node._html!==html){node.innerHTML=html;node._html=html}
  node.style.zIndex=layer
  node.style.transform='translate('+x+'px,'+y+'px) rotate('+r+'deg) scale('+z+')'
 }
 const jacket=b=>'<button data-id="'+b.id+'" class="hardback" style="'+vars(b)+'"><strong>'+b.first+'<br>'+b.last+'</strong>'+print(b,b.ink,b.paper)+'<small>'+b.author+'</small></button>'
 const spine=(b,w,h)=>'<button data-id="'+b.id+'" style="'+vars(b)+';width:'+w+'px;height:'+h+'px" class="spine s'+b.id+'"><div><em>'+b.author+'</em><span>'+b.title+'</span>'+mark+'</div></button>'
 const cart=(b,big)=>'<button data-id="'+b.id+'" aria-label="Load '+b.title+'" title="'+b.title+'" class="cassette '+(big?'big':'')+'" style="'+vars(b)+'">'+print(b,b.paper,b.ink)+'<span>'+(big?b.first+'<br>'+b.last:pad(b.id+1))+'</span></button>'
 const headline=()=>'<div class="headline '+layout+'">'+(narrow?'':'<div class="category">'+(alt?'Moving editions':'Short stories')+' &nbsp;/&nbsp; '+pad(book.id+1)+'</div>')+'<h1>'+book.first+(narrow?' ':'<br>')+book.last+'</h1><p>'+book.author+'</p>'+(narrow||layout==='cart'?'':'<button data-act="open" class="opening">'+(alt?'Watch flipbook':'Read the story')+'</button>')+'</div>'
 if(['shelf','rack'].includes(layout)){
  const rack=layout==='rack'
  const left=narrow?172:rack?374:417,right=narrow?500:rack?832:815
  const bottom=narrow?744:rack?548:578
  others.forEach((b,i)=>{
   const w=narrow?87:i<4?(left-18)/4:(1182-right)/3
   const x=i<4?left-(3.5-i)*w:right+(i-3.5)*w
   const h=(narrow?480:rack?335:380)+[20,0,51,18,35,6,45][i]
   place('vol'+b.id,x,bottom-h/2,1,0,spine(b,w-2,h))
  })
 }else if(layout==='fan'){
  const X=narrow?345:834,Y=narrow?365:318
  for(let i=0;i<4;i++){
   const b=others[[0,6,1,5][i]],side=i%2?1:-1
   place('vol'+b.id,X+side*(i<2?108:65),Y+(i<2?11:0),narrow?.81:.93,side*(i<2?19:9),jacket(b),1+(i>>1))
  }
  place('headline',narrow?330:314,narrow?688:317,1,0,headline())
 }else if(layout==='list'){
  const shown=narrow?Array.from({length:5},(_,i)=>books[mod(book.id+i-2,8)]):books
  place('contents',narrow?330:871,narrow?620:318,1,0,'<div class="contents">'+(narrow?'':'<label>Contents</label>')+shown.map(b=>'<button data-id="'+b.id+'" class="'+(b===book?'picked':'')+'"><small>'+pad(b.id+1)+'</small>'+b.title+'<span>'+b.author+'</span></button>').join('')+'</div>')
 }else if(layout==='cart'){
  place('headline',narrow?330:327,narrow?685:247,1,0,headline())
  others.forEach((b,i)=>place('vol'+b.id,(narrow?94:98)+i*(narrow?78:67),narrow?563:488,narrow?.79:.88,(i-3)*2,cart(b,false),i+1))
  place('insert',narrow?332:831,narrow?131:110,narrow?.85:1.15,narrow?4:6,cart(book,false))
 }else if(layout==='stack'){
  others.forEach((b,i)=>{
   const dx=[-372,-302,-195,197,305,374,14][i],dy=[90,-40,-102,-117,-53,67,-152][i]
   const m=narrow?.64:1
   place('vol'+b.id,width/2+dx*m,(narrow?441:321)+dy*(narrow?1.71:1.02),narrow?.69:1,dx/9,cart(b,true),7-i)
  })
 }else if(layout==='poster'||layout==='marquee'){
  if(layout==='marquee')place('bigprint',narrow?330:310,narrow?345:311,narrow?1.06:1,0,'<div class="bigprint">'+print(book,'#170f2a','#995274',true)+'</div>')
  place('headline',narrow?330:layout==='poster'?906:315,narrow?685:319,1,0,headline())
 }else if(layout==='proof'||layout==='film'){
  const roll=layout==='film'
  if(roll)others.slice(0,4).forEach((b,i)=>place('vol'+b.id,width/2+(i<2?1:-1)*(321+i%2*263),narrow?431:315,narrow?.82:1,0,'<button class="stripprint roll" data-id="'+b.id+'" aria-label="Load '+b.title+'">'+print(b,'#201c19','#eddcb6')+'</button>'))
  else books.forEach((b,i)=>place('vol'+b.id,narrow?126+136*(i%4):179+189*(i%2),narrow?609+93*Math.floor(i/4):131+124*Math.floor(i/2),narrow?.73:.84,(i%3-1)*2,'<button data-id="'+b.id+'" aria-label="Load '+b.title+'" class="stripprint '+(b===book?'selected':'')+'">'+print(b,'#182424','#cbcdbf')+'<span>'+b.title+'</span></button>'))
 }
 for(const id of old){
  const el=mounted.get(id)
  mounted.delete(id);el.inert=true;el.classList.add('leave')
  if(quick||motion.matches)el.remove()
  else setTimeout(()=>el.remove(),240)
 }
 const entries=$('extras').querySelectorAll('.enter')
 if(entries.length){void scene.offsetWidth;for(const el of entries)el.classList.remove('enter')}
}
// While travelling, the paper is the reverse face of a real hinged cover.
// When stationary use the same leaf laid flat, so type is rasterised at screen resolution.
let restTimer
function settle(){
 clearTimeout(restTimer)
 if(plan.fold!==-360)binding.classList.add('rest')
}
function prepareFold(){
 if(!binding.classList.contains('rest'))return
 binding.classList.add('unfold')
 binding.classList.remove('rest')
 void binding.offsetWidth
 binding.classList.remove('unfold')
 void binding.offsetWidth
}
function cover(){
 const onJacket=$('cover').dataset.finish
 $('cover').dataset.finish=plan.jacket
 const title='<strong>'+book.first+'<br>'+book.last+'</strong>'
 const by='<div class="author">'+book.author+'</div>'
 const number='<small>'+(alt?'Flipbook':'Vol.')+' '+pad(book.id+1)+'</small>'
 const {jacket,layout}=plan
 let front
 if(jacket==='foil')front=title+glyph('currentColor')+by+imprint()
 else if(jacket==='window')front=number+title+'<div class="insetplate">'+print(book,'#222019','#d4d3b0',true)+'</div><div class="edge">'+imprint()+'<span>'+book.author+'</span></div>'
 else front=number+by+print(book,jacket==='round'?'#122938':book.ink,jacket==='round'?'#ffe8ad':book.paper)+title
 binding.style.setProperty('--board',book.paper)
 binding.style.setProperty('--foil',book.ink)
 update('cover','<button data-act="open" class="'+jacket+' '+layout+'" aria-label="Open '+book.title+'">'+front+'</button>')
 if(onJacket!==plan.jacket&&onJacket&&plan.fold===0&&!motion.matches){
  $('cover').firstChild.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],{duration:305,easing:'ease-out'})
 }
 const spread=plan.fold===-180
 $('machine').inert=plan.fold===0
 $('cover').inert=plan.fold!==0
 $('page').inert=!spread
 $('crank').inert=!plan.arm
 $('flap').style.transform='rotateY('+plan.fold+'deg)'
 binding.dataset.fold=spread?'open':plan.fold?'back':'closed'
 binding.querySelector('.label').textContent=brand().toLowerCase()
 $('crank').style.transform='scale('+Math.min(plan.arm,narrow?.67:1.02)+')'
 $('handle').setAttribute('aria-label',hint())
 $('screen').setAttribute('aria-label',(alt?'Animate ':'Read ')+book.title)
 $('screen').dataset.act=alt?'play':'open'
 $('machine').querySelector('.keyA').dataset.act=alt?'play':'open'
 $('machine').querySelector('.keyA').setAttribute('aria-label',alt?'Animate flipbook':'Open selected book')
}
function hint(){
 if(step===1)return 'Choose a spine'
 if(plan.layout==='proof')return 'Select a print'
 if(plan.layout==='fan'&&step===2)return 'Pick a jacket'
 if(alt&&step>=4)return 'Turn the crank to animate'
 if(step<=4)return 'Turn the crank to browse'
 return 'Turn the crank to read'
}
function rotateArm(){
 // Trace a turn about the side of the device. The end of the crank stays clear of the LCD.
 const angle=plan.angle+spin
 const pitch=Math.asin(Math.sin(angle*Math.PI/180)*.95)*180/Math.PI
 binding.style.setProperty('--pitch',pitch+'deg')
 binding.style.setProperty('--frame',(frame()*7.5)+'deg')
}
function redraw(){
 const n=page(),k=frame()
 binding.style.setProperty('--leaves',alt?4:6-n)

 const title='<strong>'+book.first+'<br>'+book.last+'</strong>'
 let left
 if(alt)left=title+print(book,'#692713','#f7edce',true)+'<small>Plate <span data-frame>'+pad(k+1)+'</span> / 48</small>'
 else if(!n)left=title+glyph('currentColor')+'<div class="author">'+book.author+'</div>'+imprint()
 else left='<small>'+book.title+'</small><p>'+book.pages[n-1]+'</p><span class="imprint">'+pad(n)+' / 04</span>'
 const previousPage=$('page').dataset.index
 $('page').dataset.index=String(n)
 update('page','<button class="paper '+(alt?'project':'')+'" data-act="advance" aria-label="Next '+(alt?'frame':'page')+'">'+left+'</button>')
 const status='<div class="status"><span>'+book.title+'</span><span>'+(alt?'<span data-frame>'+pad(k+1)+'</span> / 48':n?pad(n)+' / 04':'A · Read')+'</span></div>'
 if(!alt&&step===5&&previousPage!==undefined&&previousPage!==String(n)&&!motion.matches){
  $('page').firstChild.animate([{transform:'perspective(900px) rotateY(19deg)',filter:'brightness(.86)'},{transform:'none',filter:'brightness(1)'}],{duration:280,easing:'ease-out'})
 }
 if(alt&&[5,6,7].includes(step)){
  update('screen','<div class="reel"></div><div class="lens">'+print(book,'#29150e','#ffca67',true)+'</div><div class="framecount" data-frame>'+pad(k+1)+'</div>')
 }else{
 const excerpt=!alt&&n&&step!==5
 update('screen',(excerpt?'<div class="excerpt">'+book.pages[n-1]+'</div>':print(book,'#191c17','#d2d1ad',true))+status)
 }
 rotateArm()
 renderPrints(scene)
 if(modal==='read')drawReader()
}
function navigation(){
 const openText=alt?'View flipbook':'Read story'
 update('folio','<div class="mast">'+imprint()+'<nav><button data-act="library">Library (8)</button><button data-act="about">About</button></nav></div><div class="lower"><div><button class="step" data-act="prev" aria-label="Previous title">'+previous+'</button><output>'+pad(book.id+1)+' / 08</output><button class="step" data-act="next" aria-label="Next title">'+next+'</button></div><span class="help">'+hint()+'</span><button class="text" data-act="open">'+openText+'</button></div>')
}
function render(quick=false){
 const previousPlan=plan
 plan=plans[alt][step]
 const folding=previousPlan?.fold!==plan.fold
 if(folding){
  clearTimeout(restTimer)
  prepareFold()
 }
 setSources()
 const endpoint=step===0||step===10
 if(endpoint){
  const src=sources[step/10],link=$('reference')
  link.href=src.url;link.firstChild.src=src.img;link.firstChild.alt=src.name+' archived hero · Visit original website'
 }
 scene.inert=endpoint
 $('reference').inert=!endpoint
 stage.classList.toggle('source',endpoint)
 scene.dataset.layout=plan.layout
 scene.classList.toggle('cinema',!!alt)
 stage.classList.toggle('portrait',narrow)
 stage.classList.toggle('playEnd',step===10)
 stage.classList.toggle('pressEnd',step===0)
 scene.style.setProperty('--color',plan.ink);scene.style.setProperty('--bg',plan.wall)
 const [x,y,z,angle]=narrow?plan.small:plan.wide
 binding.style.transform='translate('+x+'px,'+(y-222)+'px) rotate('+angle+'deg) scale('+z+')'
 if(previousPlan!==plan||quick)showWall(quick)
 arrange(quick);cover();navigation();redraw()
 if(quick||motion.matches)settle()
 else if(folding)restTimer=setTimeout(settle,570)
 $('announce').textContent=(100-step*10)+'% Stripe Press, '+(step*10)+'% Playdate'+(endpoint?'':', '+book.title+'. '+hint())
}
function resize(){
 scene.classList.add("direct")
 const inset=innerWidth<=800?18:36
 const available=innerHeight-document.querySelector('header').offsetHeight-inset
 narrow=innerWidth<740&&innerHeight>innerWidth
 width=narrow?660:1200;height=narrow?920:630
 scene.classList.toggle('narrow',narrow)
 scene.style.width=width+'px';scene.style.height=height+'px'
 scale=Math.min((innerWidth-inset)/width,Math.max(narrow?415:268,available)/height)
 stage.style.width=width*scale+'px';stage.style.height=height*scale+'px'
 scene.style.transform='scale('+scale+')'
 render(true)
 void scene.offsetWidth;scene.classList.remove("direct")
}

function select(n){
 stop();book=books[mod(n,books.length)]
 window.dispatchEvent(new CustomEvent('study',{detail:book.id}))
 render()
}
function advance(direction=1){
 if(alt){
  frames[book.id]=mod(frame()+direction,48)
  redraw()
 }else{
  pages[book.id]=mod(page()+direction,book.pages.length+1)
  redraw()
 }
}
let tick=0
function stop(){
 playing=false;cancelAnimationFrame(tick)
}
function run(){
 if(playing){stop();return}
 playing=true
 let last=0
 function loop(now){
  if(!playing)return
  if(now-last>80){
   frames[book.id]=mod(frame()+1,48)
   rotateArm();renderPrints(document,true)
   for(const t of document.querySelectorAll('[data-frame]'))t.textContent=pad(frame()+1)
   last=now
  }
  tick=requestAnimationFrame(loop)
 }
 tick=requestAnimationFrame(loop)
}
function crank(direction){
 stop()
 const browse=step<4||step===4&&!alt
 if(!drag)spin+=direction*(alt&&!browse?18:45)
 if(browse)select(book.id+direction)
 else advance(direction)
}
function close(){
 stop();modal=''
 if(dialog.open)dialog.close()
}
function panel(title,html){
 $('title').textContent=title
 $('inside').innerHTML=html
 if(!dialog.open)dialog.showModal()
 renderPrints(dialog)
}
function choose(slot){
 stop();sourceSlot=slot;modal='source'
 panel('Mix sources','<div class="choices">'+sources.map((s,i)=>'<button class="choice" data-source="'+i+'" aria-pressed="'+(i===(swap?1-slot:slot))+'"><img alt="" src="'+s.img+'">'+s.name+'</button>').join('')+'</div><p class="helptext">Choose the other source to swap the sliders.</p><h3>Bookstore edition</h3><div class="styles">'+directions.map((d,i)=>'<button data-mode="'+i+'" aria-pressed="'+(alt===i)+'">'+d+'</button>').join('')+'</div><p class="helptext">'+(alt?'Turn the crank to animate eight illustrated flipbooks.':'Read eight short stories on paper or on the pocket reader.')+'</p>')
 morePairs()
}
function library(){
 stop();modal='library'
 panel(brand()+' library','<div class="library">'+books.map(b=>'<button data-id="'+b.id+'" aria-pressed="'+(b===book)+'">'+print(b,b.ink,b.paper)+'<span>'+b.title+'<small>'+b.author+'</small></span></button>').join('')+'</div>')
}
function about(){
 stop();modal='about'
 panel('About '+brand(),'<p>'+(alt?'A collection of eight moving prints. Turn the crank or use the arrow keys to move frame by frame. Press A to start or pause the animation.':'Eight original stories, each told in four pages. Choose a title from the library. The crank browses closed books and turns the pages of an open reader.')+'</p><p>Use the two halves of the D-pad to change books. You can also use the keyboard or a scroll wheel over the hero.</p><p>A Motif study inspired by <a target="_blank" rel="noopener" href="https://stripe.press/">Stripe Press</a> and <a target="_blank" rel="noopener" href="https://play.date/">Playdate</a>.</p>')
}
function drawReader(){
 const n=page()
 panel(book.title,'<div class="story"><div>'+book.author+' · '+(alt?'Flipbook':'Pocket Press')+'</div>'+(alt||!n?print(book,'#27241d','#f3e9d4',true):'<p>'+book.pages[n-1]+'</p>')+'</div><div class="readnav"><button data-act="back" aria-label="Previous">'+previous+'</button>'+(alt?'<button data-act="play"><span data-frame>'+pad(frame()+1)+'</span> / 48 · '+(playing?'Pause':'Play')+'</button>':'<span>'+(n?pad(n)+' / 04':'Frontispiece')+'</span>')+'<button data-act="advance" aria-label="Next">'+next+'</button></div>')
}
function openBook(){stop();modal='read';if(!alt&&!page())advance();else drawReader()}
const actions={library,about,close,open:openBook,prev:()=>select(book.id-1),next:()=>select(book.id+1),advance:()=>{stop();advance()},back:()=>{stop();advance(-1)},play:()=>{run();if(modal==='read')drawReader()}}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button')
 if(!btn)return
 const d=btn.dataset
 if(d.id!==undefined){
  if(modal)close()
  if(+d.id===book.id)openBook();else select(+d.id)
 }else if(d.act)actions[d.act]()
 else if(d.source!==undefined){
  swap=(+d.source!==sourceSlot)
  setSources();close()
 }else if(d.mode!==undefined){
  alt=+d.mode;close();render()
 }
})
dialog.addEventListener('cancel',()=>{stop();modal=''})
dialog.addEventListener('click',e=>{
 if(e.target===dialog){
  const box=dialog.getBoundingClientRect()
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)close()
 }
})
for(let i=0;i<2;i++){
 $('src'+i).onclick=()=>choose(i)
 $('s'+i).oninput=e=>{
  stop();drag=null
  const raw=Math.round(+e.target.value/10)
  step=(swap?1-i:i)?raw:10-raw
  render()
 }
}
window.editionMarkdown=()=>design({plan,book,page:page(),frame:alt?frame():page()*7,alt})
$('export').onclick=()=>{
 const url=URL.createObjectURL(new Blob([window.editionMarkdown()],{type:'text/markdown;charset=utf-8'}))
 const link=document.createElement('a')
 link.download='design.md';link.href=url;link.click()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}
const handle=$('handle')
handle.onpointerdown=e=>{
 if(e.button!==0||!e.isPrimary)return
 e.preventDefault();stop()
 const rect=handle.querySelector('.pivot').getBoundingClientRect()
 const x=rect.left+rect.width/2,y=rect.top+rect.height/2
 drag={x,y,id:e.pointerId,ang:Math.atan2(e.clientY-y,e.clientX-x),dist:0,turn:0}
 handle.setPointerCapture(e.pointerId)
}
handle.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return
 const a=Math.atan2(e.clientY-drag.y,e.clientX-drag.x)
 const delta=Math.atan2(Math.sin(a-drag.ang),Math.cos(a-drag.ang))*180/Math.PI
 drag.ang=a;drag.dist+=Math.abs(delta);drag.turn+=delta;spin+=delta
 rotateArm()
 const interval=alt&&step>=4?7.5:48
 if(Math.abs(drag.turn)>=interval){
  const n=Math.trunc(drag.turn/interval)
  drag.turn-=n*interval;crank(n)
 }
}
handle.onpointerup=()=>{const tapped=drag&&drag.dist<6;drag=null;if(tapped)crank(1)}
handle.onpointercancel=()=>{drag=null}
handle.onclick=e=>{if(e.detail===0&&!drag)crank(1)}
let wheel=0,reset
stage.addEventListener('wheel',e=>{
 if(e.ctrlKey||step===0||step===10||innerWidth<740)return
 e.preventDefault()
 wheel+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode?21:1)
 if(Math.abs(wheel)>=(alt?28:88)){crank(Math.sign(wheel));wheel=0}
 clearTimeout(reset);reset=setTimeout(()=>wheel=0,135)
},{passive:false})
document.addEventListener('keydown',e=>{
 if(e.target.matches('input')||e.altKey||e.ctrlKey||e.metaKey)return
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
  const n=e.key==='ArrowLeft'?-1:1
  if(modal==='read'){stop();advance(n)}
  else if(!modal&&step>0&&step<10)crank(n)
  else return
  e.preventDefault()
 }
})
window.addEventListener('resize',resize)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
resize()

