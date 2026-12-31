import {collection,pairs,sources,order,keyOf,pad,mod,resolve,canonicalValue} from './score.mjs'
import {icon} from './icons.mjs'
import {mount,fontsReady} from './view.mjs'
import {books} from '../vision/press/books.mjs'
const $=id=>document.getElementById(id)
const stage=$('stage'),modal=$('modal'),body=$('body'),range=$('weight')
document.querySelectorAll('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i))

document.querySelector('.ticks').innerHTML='<span></span>'.repeat(41)
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const states=new Map(),params=new URLSearchParams(location.search)
const number=(k,lo,hi,fallback)=>params.has(k)&&Number.isFinite(+params.get(k))?Math.max(lo,Math.min(hi,+params.get(k))):fallback
let a=+params.get('a'),b=+params.get('b')
if(!pairs[keyOf(a,b)]){a=2;b=15}
let value=Math.round(number('mix',0,100,50)),pos=value,view,pair,state,drag,phone=false,paused=reduced.matches,toastTimer,frame,then=0,shown=false,dialogName,pageIndex=0
const settings={width:number('width',-30,30,0),intensity:number('volume',.7,1.25,1),speed:number('speed',.2,2.5,1)}
const canonical=v=>canonicalValue(pair,a,v)
const entry=()=>pair.entries[state.n]
const defaults=()=>({n:0,turn:0,time:0,photo:'',image:'',playing:false,custom:'',game:false,page:0})
const esc=s=>String(s).replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]))
const chip=id=>'<img src="'+sources[id].thumb+'" alt=""><span>'+sources[id].name+'</span>'+icon('down')
const notify=msg=>{clearTimeout(toastTimer);$('toast').textContent=msg;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,2400)}
let voices=[]
function quiet(){
 for(const track of voices){track.pause();track.removeAttribute('src');track.load()}
 voices=[]
 if(state)state.playing=false
}
async function listen(){
 if(state.playing){quiet();paint();return}
 const song=['signal','rain','bus'][state.n%3]
 const bank=voices=['keys','bass','beat','air'].map(name=>{let a=new Audio('./vision/pairs/formant/'+song+'-'+name+'.mp3');a.loop=true;a.volume=.5;return a})
 state.playing=true;paint()
 try{await Promise.all(bank.map(a=>a.play()));if(voices===bank)bank.forEach(a=>a.currentTime=0)}
 catch{if(voices===bank){quiet();paint();notify('Audio could not start. Try again.')}}
}
function setPair(left,right,w=50,initial=false){
 if(!pairs[keyOf(left,right)])return
 if(state)state.game=false
 quiet()
 a=left;b=right;value=pos=w
 pair=pairs[keyOf(a,b)]
 if(!states.has(pair.key))states.set(pair.key,defaults())
 state=states.get(pair.key)
 if(initial){
  state.n=Math.round(number('item',0,pair.entries.length-1,0))
  state.turn=number('turn',-1e3,1e3,0)
  state.page=Math.round(number('page',0,3,0))
  state.custom=(params.get('title')||'').trim().slice(0,32)
  if(params.get('image')==='archive')state.photo='archive'
 }
 view?.destroy()
 view=mount(stage,pair)
 $('a').innerHTML=chip(a);$('b').innerHTML=chip(b)
 $('a').setAttribute('aria-label','First source, '+sources[a].name)
 $('b').setAttribute('aria-label','Second source, '+sources[b].name)
 const tint=id=>({2:'#aa805e',15:'#254de0',17:'#ffc526',8:'#171717',12:'#878789',19:'#4d654e'}[id]||sources[id].pigment)
 $('range').style.setProperty('--left',tint(a));$('range').style.setProperty('--right',tint(b))
 document.title='Motif — '+pair.title
 update();paint();wake()
}
function update(){
 range.value=value
 $('wa').textContent=(100-value)+'%';$('wb').textContent=value+'%'
 range.setAttribute('aria-valuetext',sources[a].name+' '+(100-value)+'%, '+sources[b].name+' '+value+'%')
 $('range').style.setProperty('--value',value/100)
}
function blend(v){
 value=Math.min(100,Math.max(0,v))
 if(value===0||value===100){quiet();state.game=false}
 update()
 if(reduced.matches){pos=value;paint()}
 wake()
}
function paint(){
 view.draw(state,canonical(pos),settings,phone)
}
function wake(){
 if(!frame)frame=requestAnimationFrame(tick)
}
function tick(now){
 frame=0
 const delta=Math.min(48,now-then)
 then=now
 if(document.hidden||shown)return
 const moving=pos!==value
 const animate=(!paused||state.game)&&!modal.open&&value>0&&value<100&&!state.photo
 if(animate){
  state.time+=delta*.001*(view.plan?.pace||.5)
  if(state.game)state.turn+=delta*.00048
 }
 if(moving){
  pos=Math.abs(pos-value)<.06?value:pos+(value-pos)*(1-Math.exp(-delta/49))
  paint()
 }else if(animate)view.art(state,false,now)
 if(pos!==value||animate)wake()
}
function pick(n){
 const play=state.playing
 quiet();state.n=mod(n,pair.entries.length);state.page=0;if(pair.art==='reader')state.turn=0
 if(play)listen()
 paint();wake()
}
function steer(amount){
 state.turn+=amount
 if(pair.art==='reader')state.page=mod(Math.floor(state.turn*4),4)
 if(state.photo)view.changePhoto(state)
 else view.art(state,true)
 if(voices.length){
  const focus=mod(state.turn*3,4)
  voices.forEach((v,i)=>v.volume=.16+.62*Math.max(0,1-Math.min(Math.abs(i-focus),4-Math.abs(i-focus))))
 }
}
stage.addEventListener('pointerdown',e=>{
 if(e.button!==0||e.target.closest('button')||!view.plan||view.plan.endpoint)return
 drag={x:e.clientX,y:e.clientY,d:0,id:e.pointerId}
 stage.setPointerCapture(e.pointerId)
})
stage.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y
 drag.x=e.clientX;drag.y=e.clientY;drag.d+=Math.abs(dx)+Math.abs(dy)
 steer((dx-dy*.48)/Math.max(260,stage.clientWidth*.54))
})
stage.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 if(drag.d<4){if(pair.art==='reader')readStory();else pick(state.n+1)}
 drag=null
}
stage.onlostpointercapture=()=>drag=null
function special(){
 switch(pair.art){
  case 'reader':readStory();break
  case 'sound':case 'disc':listen();break
  default:state.game=!state.game;paint();wake()
 }
}
stage.onclick=e=>{
 const button=e.target.closest('[data-act]')
 if(!button)return
 const action=button.dataset.act
 if(action==='next'||action==='prev')pick(state.n+(action==='next'?1:-1))
 if(action==='select')pick(+button.dataset.n)
 if(action==='index')listItems()
 if(action==='menu')projectMenu()
 if(action==='about')about()
 if(action==='entry')pair.art==='reader'?readStory():listItems()
 if(action==='gesture')steer(.24)
 if(action==='special')special()
}
function open(name,html){
 dialogName=name;$('modalTitle').textContent=name;body.innerHTML=html
 if(!modal.open)modal.showModal()
}
function close(){modal.close()}
$('close').onclick=close
modal.onclose=()=>{wake();dialogName=''}
modal.onclick=e=>{if(e.target===modal&&(e.clientX<modal.getBoundingClientRect().left||e.clientX>modal.getBoundingClientRect().right||e.clientY<modal.getBoundingClientRect().top||e.clientY>modal.getBoundingClientRect().bottom))close()}
function about(){
 const alt={'2-8':'zeitler-grids','12-15':'formant','17-19':'press-play'}[pair.key]
 open(state.custom||pair.title,'<p>'+pair.info+'</p>'+[a,b].map(id=>'<h3><a href="'+sources[id].url+'" target="_blank" rel="noopener">'+sources[id].name+'</a> · '+(id===a?100-value:value)+'%</h3><p>'+sources[id].why+'</p>').join('')+
 '<small>At either end the original Motif archive capture is shown in full. Drag across the artwork to interact. Use the left and right keys to browse.</small>'+
 (alt?'<p><a href="./vision/mix.html?pair='+alt+'">Open the earlier interactive edition</a></p>':'')+
 (['sound','disc'].includes(pair.art)?'<a href="./vision/pairs/formant/credits.txt" target="_blank">Music credits</a>':''))
}
function projectMenu(){
 open(pair.brand,'<p>'+pair.info+'</p><button class="dialogRow" id="chooseEntry">'+icon('grid')+'Browse '+pair.entries.length+' entries</button><label class="dialogLine" for="gesture">'+pair.gesture+'</label><input id="gesture" type="range" min="-100" max="100" step="1" value="0"><div class="dialogFoot"><button id="moreInfo">Source notes</button><button class="primary" id="apply">Done</button></div>')
 const origin=state.turn
 $('gesture').oninput=e=>steer(origin+Number(e.target.value)/100-state.turn)
 $('apply').onclick=close
 $('chooseEntry').onclick=listItems
 $('moreInfo').onclick=about
}
function listItems(){
 open(pair.brand,pair.entries.map((name,i)=>'<button data-id="'+i+'" class="dialogRow '+(i===state.n?'active':'')+'"><small>'+pad(i+1)+'</small>'+name+(i===state.n?icon('check'):'')+'</button>').join(''))
 body.querySelectorAll('[data-id]').forEach(row=>row.onclick=()=>{pick(+row.dataset.id);close()})
}
function readStory(){
 const book=books[state.n],pages=book.pages
 open(book.title,'<small>'+book.author+' · Page '+(state.page+1)+' of '+pages.length+'</small><p class="story">'+pages[state.page]+'</p><div class="dialogFoot"><button id="pback">Previous page</button><button class="primary" id="pfwd">'+(state.page===pages.length-1?'Next story':'Next page')+'</button></div>')
 $('pback').onclick=()=>{if(!state.page){pick(state.n-1);state.page=3}else state.page--;state.turn=state.page/4;paint();readStory()}
 $('pfwd').onclick=()=>{if(state.page===3)pick(state.n+1);else state.page++;state.turn=state.page/4;paint();readStory()}
}
function choose(side){
 const which=side===0?a:b
 open(side===0?'First source':'Second source',order.filter(id=>id===a||id===b||pairs[keyOf(id,side?a:b)]).map(id=>'<button data-id="'+id+'" class="sourcePick '+(which===id?'active':'')+'"><img alt="" src="'+sources[id].thumb+'"><span>'+sources[id].name+'<small>'+sources[id].method+'</small></span>'+(which===id?icon('check'):id===a||id===b?icon('swap'):'')+'</button>').join('')+'<div class="dialogFoot"><button id="original">View original</button><a href="'+sources[which].url+'" target="_blank" rel="noopener">Visit site</a></div>')
 body.querySelectorAll('[data-id]').forEach(row=>row.onclick=()=>{
  const id=+row.dataset.id
  if(id!==which){
   if(id===a||id===b)setPair(b,a,100-value)
   else setPair(side?a:id,side?id:b,value===100||value===0?50:value)
  }
  close()
 })
 $('original').onclick=()=>{blend(side?100:0);close()}
}
function tune(){
 const sliders=[['width','Type width',-30,30,1],['intensity','Object size',.7,1.25,.01],['speed','Motion speed',.2,2.5,.05]]
 open('Adjust mix','<label class="dialogLine" for="titleInput">Title</label><input id="titleInput" type="text" maxlength="32" placeholder="'+pair.title+'" value="'+esc(state.custom)+'">'+
 sliders.map(([key,label,min,max,step])=>'<label class="dialogLine" for="'+key+'">'+label+'<output id="v'+key+'"></output></label><input type="range" id="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+settings[key]+'">').join('')+
 '<label class="dialogLine" for="generator">Artwork</label><select id="generator"><option value="">Procedural · '+pair.title+'</option><option value="archive">Image folds · Motif archive</option><option value="local">Image folds · Local file</option></select><input type="file" id="upload" accept="image/jpeg,image/png,image/webp" hidden><small id="imageNote"></small>'+
 '<div class="dialogFoot"><button id="reset">'+icon('reset')+'Reset</button><button id="done" class="primary">Done</button></div><div class="dialogFoot"><a href="./compose.html">Original Studio & Lab</a><button id="detail">About this mix</button></div>')
 $('titleInput').oninput=e=>{state.custom=e.target.value.trim();paint()}
 const print=(key)=>$('v'+key).textContent=key==='width'?(settings[key]>0?'+':'')+settings[key]+'%':key==='speed'?settings[key].toFixed(2)+'×':Math.round(settings[key]*100)+'%'
 for(const [key] of sliders){
  print(key)
  $(key).oninput=e=>{settings[key]=+e.target.value;print(key);paint()}
 }
 const gen=$('generator')
 gen.value=state.photo
 function imageMode(){
   $('upload').hidden=gen.value!=='local'
   $('imageNote').textContent=gen.value==='local'?'This image stays on your device and is omitted from links.':value===0||value===100?'The original is locked at the endpoint. Move the slider to see your changes.':''
   state.photo=gen.value==='local'&&!state.image?'':gen.value
   if(state.photo)quiet()
   paint()
 }
 gen.onchange=imageMode;imageMode()
 $('upload').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  const url=URL.createObjectURL(file),img=new Image()
  img.src=url
  try{await img.decode();if(state.image)URL.revokeObjectURL(state.image);state.image=url;imageMode()}
  catch{URL.revokeObjectURL(url);$('imageNote').textContent='Choose a valid JPG, PNG or WebP image.'}
 }
 $('reset').onclick=()=>{Object.assign(settings,{width:0,intensity:1,speed:1});state.custom=state.photo='';state.turn=state.page=state.time=0;paint();tune()}
 $('done').onclick=close
 $('detail').onclick=about
}
function device(m){
 phone=m
 $('backdrop').classList.toggle('phone',m)
 $('desktop').setAttribute('aria-pressed',!m);$('phone').setAttribute('aria-pressed',m)
 paint()
}
function toggleFocus(){
 const on=document.body.classList.toggle('focus')
 $('focus').innerHTML=icon(on?'close':'expand')
 $('focus').title=on?'Exit expanded view':'Expand preview'
 $('focus').setAttribute('aria-label',$('focus').title);paint()
}
function pause(on){
 paused=on;if(on)state.game=false
 $('pause').innerHTML=icon(on?'play':'pause')
 $('pause').title=on?'Resume motion':'Pause motion'
 $('pause').setAttribute('aria-label',$('pause').title)
 paint();wake()
}
$('a').onclick=()=>choose(0);$('b').onclick=()=>choose(1)
$('desktop').onclick=()=>device(false);$('phone').onclick=()=>device(true)
$('swap').onclick=()=>setPair(b,a,100-value)
$('shuffle').onclick=()=>{const other=collection.filter(c=>c!==pair),p=other[Math.floor(Math.random()*other.length)];setPair(p.a,p.b)}
$('pause').onclick=()=>pause(!paused);$('focus').onclick=toggleFocus
$('tune').onclick=tune
range.oninput=()=>blend(+range.value)
range.ondblclick=()=>blend(50)
reduced.onchange=e=>pause(e.matches)
document.addEventListener('visibilitychange',wake)
window.addEventListener('keydown',e=>{
 if(modal.open||e.target.matches('input,select,textarea'))return
 if(e.key==='Escape'){
  if(shown)gallery(false)
  else if(document.body.classList.contains('focus'))toggleFocus()
 }
 if(shown||view.plan?.endpoint)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();pick(state.n+(e.key==='ArrowRight'?1:-1))}
})
function shareURL(){
 const u=new URL('./',location.href),q=u.searchParams
 for(const [k,v] of Object.entries({a,b,mix:value,item:state.n,page:state.page,turn:+state.turn.toFixed(4),width:settings.width,volume:settings.intensity,speed:settings.speed,title:state.custom,image:state.photo==='archive'?'archive':''}))if(v!=='')q.set(k,v)
 return u.href
}
async function copy(){
 const url=shareURL()
 try{await navigator.clipboard.writeText(url);notify(state.photo==='local'?'Copied without the local image':'Private link copied')}
 catch{open('Private link','<input type="text" id="url" readonly value="'+esc(url)+'"><p>Only people with access to this site can open the link.</p>');$('url').select()}
}
$('copy').onclick=copy
function save(format){
 const p=resolve(pair,canonical(value),false,settings),mob=resolve(pair,canonical(value),true,settings)
 const name=state.custom||pair.title
 const rect=arr=>arr.map(v=>+v.toFixed(2)).join(', ')
 const source=[a,b].map((id,i)=>({name:sources[id].name,url:sources[id].url,influence:i?value:100-value,role:sources[id].use}))
 const info=p.endpoint?['# '+p.endpoint.name,'','Show the complete archived source image at its original aspect ratio.','',p.endpoint.url,p.endpoint.why]:
 ['# '+name,'',pair.info,'','## Source contributions',...source.map(s=>'- '+s.name+' ('+s.influence+'%) — '+s.role+' '+s.url),
 '','## Composition','The title box uses left, top, width and height as viewport percentages. The object uses centre x, centre y, width and height. Preserve the object aspect ratio.',
 '- Position the inner canvas at ['+rect(p.frame)+'] as left, top, width and height in percent. Reserve the '+p.navigation.axis+' for the '+p.navigation.mode+' selector ('+p.navigation.inset.toFixed(1)+'%). All boxes below are relative to that inner canvas.',
 '- Wide title ['+rect(p.title)+'] and object ['+rect(p.art)+'].',
 '- Portrait title ['+rect(mob.title)+'] and object ['+rect(mob.art)+']. Stack at an aspect ratio below 1.06.',
 '- Background '+p.paper+', ink '+p.ink+'. Source palette '+[a,b].flatMap(id=>sources[id].palette).join(', ')+'.',
 '- Set the display lines in '+pair.faces.join(' and ')+'. Use width '+p.style.width.toFixed(2)+' with tracking '+p.style.tracking.toFixed(3)+'em. Use DM Sans and DM Mono for navigation. Render type directly at layout size.',
 '','## Behaviour','Use the '+p.index+' navigation. '+pair.gesture+'. '+(state.photo?'Fold an opt-in '+state.photo+' image into strips.':'Draw the '+pair.art+' geometry procedurally.')+' Object scale '+Math.round(settings.intensity*100)+'%. Motion rate '+p.pace.toFixed(3)+'. Disable automatic motion when reduced motion is preferred.',
 'Current selection — '+entry()+'. Drag offset '+state.turn.toFixed(3)+'. Preserve it while mixing.',
 'Index — '+pair.entries.join(' / ')]
 const data=format==='md'?[...info,'','[Open the private mix]('+shareURL()+')'].join('\n'):JSON.stringify({version:1,name,source,plan:p,portrait:mob,settings,item:entry(),page:state.page,turn:state.turn,generator:state.photo||'procedural',url:shareURL()},null,2)
 const link=document.createElement('a')
 link.download=format==='md'?'design.md':'mix.json'
 link.href=URL.createObjectURL(new Blob([data],{type:format==='md'?'text/markdown':'application/json'}))
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),15000);close()
}
$('export').onclick=()=>{
 open('Export mix','<p>'+sources[a].name+' '+(100-value)+'% × '+sources[b].name+' '+value+'%</p><button class="dialogRow" id="md"><span>design.md<small>Layout, type, colour and interaction notes</small></span>'+icon('save')+'</button><button class="dialogRow" id="json"><span>mix.json<small>Source weights, geometry and settings</small></span>'+icon('save')+'</button>'+(state.photo==='local'?'<p>Local photos are excluded from exports.</p>':''))
 $('md').onclick=()=>save('md');$('json').onclick=()=>save('json')
}
const gallerySize=15
let previews=[]
function turnPage(step){
 pageIndex=mod(pageIndex+step,Math.ceil(collection.length/gallerySize))
 previews.forEach(p=>p.destroy())
 previews=[]
 $('gallery').replaceChildren()
 gallery(true)
}
function gallery(on){
 shown=on
 $('remix').setAttribute('aria-pressed',!on);$('all').setAttribute('aria-pressed',on)
 $('gallery').hidden=!on;$('workspace').hidden=on
 document.querySelector('.actions').style.visibility=on?'hidden':''
 if(on){
  quiet()
  if(!previews.length){
   if(collection.length>gallerySize){
    const pager=document.createElement('div')
    pager.className='pagination'
    pager.innerHTML='<button id="prevGroup">Previous</button><span>'+(pageIndex+1)+' / '+Math.ceil(collection.length/gallerySize)+'</span><button id="nextGroup">Next</button>'
    $('gallery').append(pager)
    $('prevGroup').onclick=()=>turnPage(-1)
    $('nextGroup').onclick=()=>turnPage(1)
   }
   for(const [i,c] of collection.slice(pageIndex*gallerySize,(pageIndex+1)*gallerySize).entries()){
    const btn=document.createElement('button')
    btn.className='card';btn.innerHTML='<div class="mini stage" aria-hidden="true" inert></div><strong>'+c.title+'</strong><small>'+sources[c.a].name+' × '+sources[c.b].name+'</small>'
    btn.onclick=()=>{gallery(false);setPair(c.a,c.b)}
    $('gallery').append(btn)
    previews.push(mount(btn.firstChild,c,'p'+i,true))
   }
  }
  previews.forEach(v=>v.draw(defaults(),50))
 }else{paint();wake()}
 window.scrollTo(0,0)
}
$('all').onclick=()=>gallery(true);$('remix').onclick=()=>gallery(false)
$('total').textContent=collection.length
new ResizeObserver(()=>{if(view&&!shown)paint()}).observe(stage)
window.addEventListener('resize',()=>{if(shown)previews.forEach(v=>v.draw(defaults(),50))})
setPair(a,b,value,true)
pause(paused)
fontsReady.then(()=>{paint();if(shown)gallery(true)})
