import {profiles,pairs,clamp,plan,modes,pad} from './engine.mjs'
import {paint,names} from './art.mjs'
import {scenes,defaults,validLab,experiment,sandbox} from './lab.mjs'
import {frame as labFrame} from './lab.mjs'
Object.assign(modes,scenes)
let lab=false,settings={...defaults},previous=[],motion=sandbox()
const $=id=>document.getElementById(id)
const icons={
 mountains:'M2 20l7-15 6 15zm10-9 4-6 6 15h-7M7 10l3 2 2-1',
 disc:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0M5 12a7 7 0 0 1 7-7',
 balance:'M12 2v5M4 7h16M5 7v7m14-7v4M2 17a3 3 0 1 0 6 0 3 3 0 1 0-6 0M19 11l-3 8h6z',
 dice:'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3M7.5 7.5h.2M12 12h.2M16.5 16.5h.2M7.5 16.5h.2M16.5 7.5h.2',
 undo:'M8 5 3 10l5 5M4 10h11c7 0 7 10 0 10h-4',
 link:'M9 15l6-6M7 11 4 14a4.25 4.25 0 0 0 6 6l3-3M17 13l3-3a4.25 4.25 0 0 0-6-6l-3 3',
 edit:'M4 16 16 4q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4',
 save:'M12 3v12M7 10l5 5 5-5M4 15v5h16v-5',swap:'M4 8h16l-4-4M20 16H4l4 4',
 desktop:'M2 4h20v13H2zM9 21h6M12 17v4',mobile:'M6 2h12v20H6zM11 19h2',
 pause:'M7 5h3v14H7zM14 5h3v14h-3z',play:'M6 4l13 8-13 8z',expand:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
 exit:'M3 9h6V3M15 3v6h6M21 15h-6v6M9 21v-6H3',
 sliders:'M3 6h6m4 0h8M3 18h10m4 0h4M9 3h4v6H9zM13 15h4v6h-4z',
 left:'M14 6l-6 6 6 6',right:'M10 6l6 6-6 6',down:'M6 9l6 6 6-6',x:'M5 5l14 14M5 19 19 5',
 layers:'M3 18 2 7l5-1m0 11L6 4l6-1m-1 17V4l9 1v16z',rows:'M3 5h18M3 10h14M3 15h18M3 20h14',books:'M3 4h5v16H3zM12 4v16M16 4l5 16',
 orbit:'M3 12a9 9 0 1 1 18 0 9 9 0 0 1-18 0M6 12a6 3 0 1 1 12 0 6 3 0 0 1-12 0',
 dial:'M3 12a9 9 0 1 1 18 0 9 9 0 0 1-18 0M12 12l5-5',wave:'M2 10v4M6 6v12M10 3v18M14 8v8M18 6v12M22 10v4',ticket:'M5 3h14v18l-4-2-3 2-3-2-4 2zM9 8h6M9 12h6',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'}
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[id]+'"/></svg>'
$('mark').innerHTML=Array.from({length:24},(_,i)=>'<path transform="rotate('+i*15+')" d="M0 0V15" stroke="currentColor" stroke-width="2.65"/>').join('')
for(const el of document.querySelectorAll('[data-icon]'))el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon))
const ctx=$('art').getContext('2d'),measure=document.createElement('canvas').getContext('2d')
const original={title:'Form Studies',tag:'Independent editions',about:'A journal of material experiments. Eight short observations on the lives of objects, from translucent paper to the slow drift of a printing plate.'}
let data={...original},ai=0,bi=1,d=0,t=50,pin=null,selected=0,p,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
let clock=0,last=0,x=0,y=0,mx=0,my=0,areas=[],dirty=true,view='',audio=null,voices=[],timer
const fonts={'Cormorant Garamond':['Corm',400,-.035],'DM Sans':['DM',540,-.05],Lora:['Lora',400,-.035],'Space Grotesk':['Space',700,-.035],'DM Sans Light':['DM',300,-.045],'Inter Tight':['Tight',850,-.04]}
const essays=[
 'Hold a sheet of vellum against the window. The trees disappear, but their movement stays. A surface thin enough to misplace has turned a precise image into a weather report.',
 'Pull a single thread across two pins. Slowly bring them closer. The first sign of slack is a tiny shadow, a second line that curves before the first one seems to move.',
 'Cobalt looks almost black in the jar. Brushed over a warm ground it separates into grains, each carrying a small piece of light. The last streak on the brush is the brightest.',
 'Run a thumb over the back of a letterpress proof. Before there is a sentence there is a shallow hill. Every impression gives the sheet a second, quieter surface.',
 'The narrow piece left beside the blade carries a history of the cut. Stack a day’s trimmings together and the small errors become a drawing of the hand that made them.',
 'Tear the paper once in each direction. One edge stays close to the ruler. The other wanders. Even the smoothest stock remembers the direction of the water that carried its fibres.',
 'Two pages rest together overnight. In the morning a little ink has changed sides. A reversed line sits in the margin, barely legible and impossible to put back.',
 'A print shifts by less than a millimetre with each pass. At first the image looks soft. By the eighth sheet, blue has left the edge of the shape and begun another one.'
]
function bind(id,fn){$(id).onclick=fn}
function modeName(id){return modes[id][0]}
function headingLines(str,rows,f,weight,track){
 const words=str.trim().split(/\s+/)
 measure.font=weight+' 100px '+f
 const length=s=>measure.measureText(s).width+s.length*track*100
 let best=[words.join(' ')],score=Infinity
 if(rows===1||words.length===1)return best
 for(let i=1;i<words.length;i++){
  const a=words.slice(0,i).join(' '),b=words.slice(i).join(' ')
  const cost=Math.max(length(a),length(b))+(a.match(/\b(of|the|and|a)$/i)?90:0)
  if(cost<score){best=[a,b];score=cost}
 }
 return best
}
function heading(el,source,face,box,scale,step,single){
 const [f,w,tr]=fonts[face]
 const title=['Tight'].includes(f)||face==='DM Sans Light'?data.title.toUpperCase():data.title
 const words=headingLines(title,single?1:2,f,w,tr)
 const hash=JSON.stringify([words,f,w])
 if(el.dataset.hash!==hash){
  const change=!!el.dataset.hash
  el.replaceChildren();el.dataset.hash=hash
  const h=document.createElement('div');h.className='title'
  words.forEach((s,i)=>{let part=document.createElement('span');part.textContent=s;h.append(part)})
  el.append(h)
  if(change&&!paused)h.animate([{opacity:.45,translate:'0 .025em'},{opacity:1,translate:'0 0'}],{duration:225,easing:'ease-out'})
 }
 const node=el.firstChild
 el.style.setProperty('--fg',source.ink);el.style.setProperty('--bg',source.paper)
 const indent=step*box[2]*.22
 let size=box[3]/(.99*words.length)
 for(const [i,s] of words.entries()){
  const italic=i&&['Corm','Lora'].includes(f)
  measure.font=(italic?'italic ':'')+w+' 100px '+f
  size=Math.min(size,(box[2]-(i?indent:0))/(measure.measureText(s).width/100+tr*s.length+.055))
  node.children[i].style.cssText='margin-left:'+(i?indent:0)+'px;font-style:'+(italic?'italic':'normal')
 }
 node.style.cssText='left:'+box[0]+'px;top:'+(box[1]+(box[3]-size*.9*words.length)/2)+'px;font-family:'+f+',serif;font-size:'+size+'px;font-weight:'+w+';letter-spacing:'+tr+'em'
}
// Relative areas for the reading band and the interactive collection.
// Blending layouts moves the areas as well as changing the structure inside them.
const regions={
 fold:[5,18,43,60,44,-7,59,113],orbit:[5,29,38,41,40,9,60,79],slices:[5,13,41,21,46,9,52,83],
 print:[5,15,50,57,49,10,49,79],dial:[5,21,41,54,45,10,53,79],shelf:[5,14,90,16,4,26,92,63],
 receipt:[5,31,41,40,46,14,51,72],grid:[5,16,90,20,3,32,94,55],wave:[5,15,90,25,3,34,94,54],press:[5,16,37,63,42,11,57,78]
}
const stage=$('stage'),art=$('art')
let W=0,H=0
function resize(){
 W=stage.clientWidth;H=stage.clientHeight
 if(W&&p)layout()
}
let currentArea
function layout(){
 if(!W||!H)return
 const narrow=W<620||H/W>1.1
 const dims=lab?labFrame(p,narrow):Array(8).fill(0)
 if(!lab){
 for(const [mode,v] of Object.entries(p.layers))regions[mode].forEach((n,i)=>dims[i]+=n*v)
 if(narrow){
  const depth=p.traits.depth
  dims.splice(0,8,6,12,88,28-4*depth,1,38-3*depth,98,49+4*depth)
 }
 // Keep two-dimensional envelopes disjoint through side-to-top reflow.
 if(!narrow){
  const stacked=['grid','shelf','wave'].reduce((n,k)=>n+(p.layers[k]||0),0)
  if(stacked>0&&stacked<1){
    // First lift the title, then let the art travel across the page.
    const v=clamp(stacked*2)
    const u=clamp(stacked*2-1)
    const wide=[0,0,0,0,0,0,0,0],side=wide.slice()
    for(const [key,amount] of Object.entries(p.layers)){
     const horizontal=['grid','shelf','wave'].includes(key)
     const target=horizontal?wide:side
     regions[key].forEach((n,i)=>target[i]+=n*amount/(horizontal?stacked:1-stacked))
    }
    for(let i=0;i<8;i++){
     const k=[1,3,5,7].includes(i)?v:u
     dims[i]=side[i]*(1-k)+wide[i]*k
    }
  }
 }
 }
 const box=dims.map((v,i)=>v*(i%2?H:W)/100)
 const [left,top,w,h]=box.slice(4)
 const dpi=Math.min(lab?1.6:2,devicePixelRatio),pw=Math.round(w*dpi),ph=Math.round(h*dpi)
 art.style.cssText='left:'+left+'px;top:'+top+'px;width:'+w+'px;height:'+h+'px'
 if(art.width!==pw||art.height!==ph){art.width=pw;art.height=ph}
 currentArea=[w,h]
 const oneLine=(!narrow&&box[2]/W>.69)||(lab&&narrow&&p.mode!=='terrain')
 const rows=$('rows'),opacity=p.mode==='vinyl'?1:clamp(((p.layers.slices||0)-.88)/.12)
 rows.hidden=opacity===0||narrow
 rows.style.opacity=opacity
 rows.inert=!!view||opacity<.5
 const indent=p.traits.step*1.52
 // Both paper layers use the same glyph positions wherever the wipe crosses the title.
 const current=p.faces[+(lab?p.t>.61:p.reveal>.04)]
 heading($('base'),p.a,current,box,1,indent,oneLine)
 heading($('over'),p.b,current,box,1,indent,oneLine)
 $('over').hidden=false
 $('base').style.clipPath=lab?'inset(0 '+p.reveal*100+'% 0 0)':''
 $('over').style.clipPath='inset(0 0 0 '+(100-p.reveal*100)+'%)'
 const main=lab?p.stock:p.reveal>.5?p.b:p.a,[font,weight]=fonts[current]
 stage.style.cssText='--paper:'+main.paper+';--ink:'+main.ink+';--font:'+font+';--weight:'+weight
 for(const group of document.querySelectorAll('.inside>div,.inside nav')){
  let lead=group.matches('.pub,.caption')?p.reveal>.92:p.reveal>.08
  const src=lead?p.b:p.a
  group.style.color=src.ink
  group.style.background=p.reveal===0||p.reveal===1?'':src.paper
 }
 dirty=true
}
function update(rebuild=true){
 p=plan(ai,bi,d,t,pin)
 if(lab){
  p=experiment(p,settings)
  stage.dataset.scene=p.mode
  $('shapeLabel').textContent=scenes[p.mode][3][0];$('detailLabel').textContent=scenes[p.mode][3][1]
  $('shape').value=settings.shape;$('density').value=settings.detail
  $('shapeValue').textContent=settings.shape;$('densityValue').textContent=settings.detail
  $('undo').disabled=!previous.length
 }else delete stage.dataset.scene
 $('tuning').hidden=!lab
 if(rebuild){
  for(const [id,s] of [['one',p.a],['two',p.b]]){
   $(id).innerHTML='<img src="./ref/'+s.ref+'.jpg" alt="">'+s.name+icon('down')
  }
  $('choices').innerHTML=p.choices.map(({mode},i)=>'<button data-i="'+i+'" aria-pressed="'+(lab?mode===p.mode:d===i)+'" class="'+((lab?mode===p.mode:d===i)?'active':'')+'">'+icon(modes[mode][2])+modeName(mode)+'</button>').join('')
  $('choices').querySelectorAll('button').forEach((el,i)=>el.onclick=()=>{if(lab){settings.scene=p.choices[i].mode;previous=[];motion.reset()}else d=i;closeDetail();update();$('choices').children[i].focus({preventScroll:true})})
  $('mono').textContent=data.title.split(/\s+/).map(s=>s[0]).slice(0,2).join('/').toUpperCase()
  $('tag').textContent=data.tag
 }
 $('wa').textContent=100-t+'%';$('wb').textContent=t+'%'
 $('balance').value=t;$('balance').style.cssText='--a:'+p.a.pigment+';--b:'+p.b.pigment+';--t:'+t+'%'
 $('balance').setAttribute('aria-valuetext',(100-t)+'% '+p.a.name+', '+t+'% '+p.b.name)
 if(!p.audio&&voices.length)stopAudio()
 $('sound').hidden=!p.audio&&!voices.length
 $('open').innerHTML=(p.mode==='shelf'?'Open book':'Open essay')+' <span>+</span>'
 art.title=modes[p.mode][1]
 layout()
}
function loop(tm){
 if(!last)last=tm
 const dt=Math.min(.065,(tm-last)/1000);last=tm
 if(!paused&&!view&&!$('dialog').open&&$('gallery').hidden&&!(p.mode==='receipt'&&Object.keys(p.layers).length===1)){
  clock+=dt*p.speed;x+=(mx-x)*.085;y+=(my-y)*.085;dirty=true
 }
 if(dirty&&W&&$('gallery').hidden){
  if(lab)motion.draw(ctx,p,selected,clock,x,y,areas,W<620||H/W>1.1,voices.length,names,paused?0:dt)
  else paint(ctx,p,selected,clock,x,y,currentArea,areas)
  dirty=false
 }
 requestAnimationFrame(loop)
}
names.forEach((name,i)=>{
 const row=document.createElement('button')
 row.innerHTML='<small>'+pad(i+1)+'</small>'+name
 row.onfocus=row.onpointerenter=()=>{if(!view&&i!==selected)change(i)}
 row.onclick=()=>{change(i);detail('essay')}
 $('rows').append(row)
})
function change(i){
 selected=(i%8+8)%8;dirty=true
 Array.from($('rows').children).forEach((el,j)=>el.classList.toggle('chosen',j===selected))
 $('counter').textContent=pad(selected+1)+' / 08';$('read').textContent=names[selected]
 if(voices.length){stopAudio();if(p.audio)playAudio()}
}
function closeDetail(){
 view='';$('detail').hidden=true;document.querySelector('.inside').inert=false;$('rows').inert=false
}
function detail(v){
 view=v
 const panel=$('detail');panel.hidden=false;panel.scrollTop=0
 document.querySelector('.inside').inert=true;$('rows').inert=true
 panel.innerHTML='<div class="dialogHead"><button id="return">Close '+icon('x')+'</button><span></span></div><h2></h2>'
 panel.querySelector('.dialogHead span').textContent=data.title
 panel.querySelector('h2').textContent=v==='index'?'Index':v==='about'?'About':names[selected]
 bind('return',()=>{closeDetail();$('open').focus()})
 $('return').focus({preventScroll:true})
 if(v==='index'){
  names.forEach((s,i)=>{
   let b=document.createElement('button');b.className='entry'
   b.innerHTML='<span>'+pad(i+1)+'</span>'+s;b.onclick=()=>{change(i);detail('essay')};panel.append(b)
  })
 }else{
  let body=document.createElement('p');body.textContent=v==='about'?data.about:essays[selected];panel.append(body)
  let next=document.createElement('button');next.textContent=v==='about'?'Browse index':'Next essay   /   '+names[(selected+1)%8]
  next.onclick=()=>{if(v==='about')detail('index');else{change(selected+1);detail('essay')}};panel.append(next)
 }
}
bind('about',()=>detail('about'));bind('index',()=>detail('index'));bind('read',()=>detail('essay'));bind('open',()=>detail('essay'))
bind('prev',()=>change(selected-1));bind('next',()=>change(selected+1))
$('balance').oninput=e=>{t=+e.target.value;update(false)}
$('balance').ondblclick=()=>{t=50;update(false)}
bind('swap',()=>{[ai,bi]=[bi,ai];t=100-t;update()})
let down=null
function pick(e){
 const r=art.getBoundingClientRect()
 const px=(e.clientX-r.left)*art.width/r.width,py=(e.clientY-r.top)*art.height/r.height
 ctx.save()
 let found=-1
 for(let i=areas.length-1;i>=0;i--){
  const [path,id,m]=areas[i];ctx.setTransform(m)
  if(ctx.isPointInPath(path,px,py)){found=id;break}
 }
 ctx.restore();return found
}
stage.onpointermove=e=>{
 const r=stage.getBoundingClientRect()
 mx=((e.clientX-r.left)/W-.5)*2;my=((e.clientY-r.top)/H-.5)*2
}
stage.onpointerleave=()=>{mx=0;my=0}
function discAngle(e,r){
 return Math.atan2(e.clientY-r.top-r.height*.511,e.clientX-r.left-r.width*.5)
}
art.onpointerdown=e=>{
 const r=art.getBoundingClientRect()
 down=[e.clientX,e.clientY,selected,false,pick(e),discAngle(e,r),0]
 art.setPointerCapture(e.pointerId)
}
art.onpointercancel=()=>{motion.release();down=null}
art.onpointermove=e=>{
 if(down){
  if(Math.hypot(e.clientX-down[0],e.clientY-down[1])>8)down[3]=true
  if(down[3]){
   const r=art.getBoundingClientRect()
   if(p.mode==='hanging'&&down[4]>=0){
    if(selected!==down[4])change(down[4])
    motion.drag(down[4],(e.clientX-down[0])/r.width);dirty=true;return
   }
   if(p.mode==='vinyl'){
    const angle=discAngle(e,r),diff=angle-down[5],move=Math.atan2(Math.sin(diff),Math.cos(diff))
    down[5]=angle;down[6]+=move;motion.spin(move);dirty=true
    const song=(down[2]+Math.round(down[6]*4/Math.PI)+8000)%8
    if(song!==selected)change(song)
    return
   }
   const i=p.mode==='dial'?Math.round(Math.atan2(e.clientY-r.top-r.height*.56,e.clientX-r.left-r.width*.5)*4/Math.PI)+2:down[2]+Math.round((e.clientX-down[0])/r.width*8)
   if((i+8)%8!==selected)change(i)
  }
 }else if(p.mode==='slices'&&e.pointerType==='mouse'){
  let i=pick(e);if(i>=0&&i!==selected)change(i)
 }
}
art.onpointerup=e=>{
 motion.release()
 if(down&&!down[3]){
  const i=pick(e)
  if(p.mode==='vinyl'&&i===selected){if(voices.length)stopAudio();else playAudio()}
  else if(i===selected)detail('essay')
  else if(i>=0)change(i)
  else change(selected+1)
 }
 down=null
}
function stopAudio(){
 for(const v of voices){v.stop();v.disconnect()}voices=[];clearTimeout(timer)
 $('sound').innerHTML=icon('play')+'Listen';$('sound').hidden=!p.audio
}
async function playAudio(){
 audio??=new AudioContext();await audio.resume()
 if(!p.audio||voices.length)return
 const when=audio.currentTime,seed=p.lab?.seed??0
 const root=146.832*2**(([0,2,4,7,9,12,14,16][selected]+seed%5)/12)
 const beat=lab ? .45-.15*p.traits.pulse-.12*settings.shape/100 : .38
 const scale=[1,1.5,2,1.25,2,3]
 for(let i=0;i<12;i++){
  const start=when+i*beat,o=audio.createOscillator(),gain=audio.createGain()
  o.frequency.value=root*scale[(i+seed+(i>5?seed%3:0))%6]
  if(lab&&settings.detail>i*9)o.type='triangle'
  gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(.08,start+.055);gain.gain.exponentialRampToValueAtTime(.0001,start+1.6)
  o.connect(gain).connect(audio.destination);o.start(start);o.stop(start+1.65);voices.push(o)
 }
 $('sound').innerHTML=icon('pause')+'Stop';timer=setTimeout(stopAudio,11*beat*1000+1670)
}
bind('sound',()=>voices.length?stopAudio():playAudio())

const dialog=$('dialog'),body=$('contents')
function show(title,content){
 dialog.querySelector('h2').textContent=title;body.innerHTML=content;dialog.showModal()
}
bind('close',()=>dialog.close())
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)dialog.close()}}
function choose(side){
 show('Choose a source',profiles.map((s,i)=>'<button class="pick" '+(i===(side?ai:bi)?'disabled':'')+'><img alt="" src="./ref/'+s.ref+'.jpg">'+s.name+'<span>'+(i===(side?bi:ai)?'Selected':i===(side?ai:bi)?'In use':'')+'</span></button>').join(''))
 body.querySelectorAll('button').forEach((el,i)=>el.onclick=()=>{if(side)bi=i;else ai=i;dialog.close();resetPair()})
}
function resetPair(){closeDetail();stopAudio();d=0;t=50;update()}
bind('one',()=>choose(0));bind('two',()=>choose(1))
bind('brief',()=>{
 show('Edit brief','<form id="form"><label>Title<input id="title" maxlength="45" required></label><label>Publication label<input id="label" maxlength="34" required></label><label>About<textarea id="description" rows="4" maxlength="700" required></textarea></label><label>Display type<select id="type"><option value="">Follow sources</option>'+Object.keys(fonts).map(f=>'<option>'+f+'</option>').join('')+'</select></label><div class="dialogHead"><button type="button" id="reset">Reset brief</button><button class="dark">Apply changes</button></div></form><label>Restore mix.json<input id="restore" type="file" accept="application/json,.json"></label><p id="warning" role="alert"></p>')
 $('restore').onchange=async e=>{
  try{
   const file=e.target.files[0]
   if(!file)return
   if(file.size>100000)throw Error()
   const state=JSON.parse(await file.text())
   const {version,brief,sourceA:a,sourceB:b,secondShare:balance,direction:choice,selection:index,displayOverride:face}=state
   const valid=(i,n)=>Number.isInteger(i)&&i>=0&&i<n
   if(version!==1||!valid(a,6)||!valid(b,6)||a===b||!valid(balance,101)||!valid(choice,3)||!valid(index,8)||!(face===null||typeof face==='string'&&Object.hasOwn(fonts,face)))throw Error()
   if(!Object.entries({title:45,tag:34,about:700}).every(([k,n])=>typeof brief[k]==='string'&&brief[k].trim()&&brief[k].length<=n))throw Error()
   if(state.lab!=null&&!validLab(state.lab))throw Error()
   previous=[];data={title:brief.title,tag:brief.tag,about:brief.about}
   stopAudio();closeDetail();ai=a;bi=b;d=choice;t=balance;pin=face;change(index);settings=validLab(state.lab)?{...state.lab}:{...defaults};setLab(Boolean(validLab(state.lab)));dialog.close()
  }catch{$('warning').textContent='Choose a mix.json exported from this six-source study.'}
 }
 function fill(v,f){$('title').value=v.title;$('label').value=v.tag;$('description').value=v.about;$('type').value=f||''}
 fill(data,pin);bind('reset',()=>fill(original,null))
 $('form').onsubmit=e=>{
  e.preventDefault()
  for(let id of ['title','label','description'])if(!$(id).value.trim()){$(id).focus();return}
  data={title:$('title').value.trim(),tag:$('label').value.trim(),about:$('description').value.trim()};pin=$('type').value||null
  dialog.close();update();if(view)detail(view)
 }
})
bind('why',()=>{
 show('Inside the mix','<h3>'+modeName(p.mode)+'</h3><p>'+modes[p.mode][1]+'</p>'+[p.a,p.b].map((s,i)=>'<h3><a href="'+s.href+'" target="_blank" rel="noopener">'+s.name+'</a> · '+(i?t:100-t)+'%</h3><p>'+s.principle+' '+s.behaviour+'</p><div>'+[s.paper,s.ink,s.pigment].map(v=>'<span title="'+v+'" class="swatch" style="background:'+v+'"></span>').join(' ')+' &nbsp; '+p.faces[i]+'</div>').join('')+'<h3>Selection rules</h3><p>'+p.choices.map(k=>modeName(k.mode)+' · '+k.link.join(' + ')).join('<br>')+'</p><p>Six hand-curated profiles, 24 composition rules. Typefaces are open substitutes. The slider controls geometry, colour coverage, motion and browsing. Double-click it to centre.</p>')
})
function download(name,content){
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([content],{type:'text/plain'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
bind('save',()=>{
 show('Export study','<p>Save this direction with your brief, source colours and type choices.</p><button id="markdown" class="pick">'+icon('save')+' Download design.md</button><button id="raw" class="pick">'+icon('save')+' Download mix.json</button>')
 const exported={version:1,lab:lab?settings:null,brief:data,sourceA:ai,sourceB:bi,secondShare:t,direction:d,displayOverride:pin,selection:selected,plan:p,entries:names.map((title,i)=>({title,text:essays[i]}))}
 bind('raw',()=>download('mix.json',JSON.stringify(exported,null,2)))
 const active=[p.a,p.b].filter((_,i)=>i?t>0:t<100)
 const content=['---','name: '+JSON.stringify(data.title),'colors:',...active.flatMap(s=>['paper','ink','pigment'].map(key=>'  '+s.ref+'-'+key+': "'+s[key]+'"')),'---','# '+data.title,data.tag,data.about,'## Composition',modeName(p.mode)+' — '+modes[p.mode][1],'Collection components by weight: '+Object.entries(p.layers).map(([k,v])=>modeName(k)+' '+(100*v).toFixed(1)+'%').join(', '),...active.map(s=>'### '+s.name+' · '+(s===p.a?100-t:t)+'%\n'+s.href+'\n\n'+s.principle+' '+s.behaviour+' Set display in '+(pin||s.face)+'. Paper '+s.paper+', ink '+s.ink+', accent '+s.pigment+'.'),...(lab?['## Lab settings','[Open this mix]('+shareLink()+')','Reproduce '+modeName(p.mode)+' with seed '+settings.seed+', '+scenes[p.mode][3][0]+' '+settings.shape+'%, '+scenes[p.mode][3][1]+' '+settings.detail+'%. Canvas '+p.stock.paper+', foreground '+p.stock.ink+', featured pigment '+p.stock.high+'.','Desktop title and art bounds in percent (left, top, width, height) '+labFrame(p,false).map(n=>+n.toFixed(2)).join(', ')+'. Mobile bounds '+labFrame(p,true).join(', ')+'.']:[]),'## Layout','Keep a wordmark and index above the reading area. Use DM Sans for navigation. Set the display at natural proportions. Place the collection below the title on phones. Keep previous, next and open accessible from the keyboard. Suppress autonomous movement with reduced motion.','## Entries',...exported.entries.map(e=>'### '+e.title+'\n'+e.text)]
 const lastToken=4+3*active.length
 bind('markdown',()=>download('design.md',content.slice(0,lastToken).join('\n')+'\n\n'+content.slice(lastToken).join('\n\n')))
})
function screen(phone){
 stage.classList.toggle('phone',phone);$('phone').classList.toggle('active',phone);$('desktop').classList.toggle('active',!phone);resize()
}
bind('phone',()=>screen(true));bind('desktop',()=>screen(false))
function playButton(){$('pause').innerHTML=icon(paused?'play':'pause');$('pause').setAttribute('aria-label',paused?'Play motion':'Pause motion')}
bind('pause',()=>{paused=!paused;playButton()})
bind('expand',()=>{const full=document.body.classList.toggle('full');$('expand').innerHTML=icon(full?'exit':'expand');$('expand').setAttribute('aria-label',full?'Exit full preview':'Full preview');resize()})
function gallery(show){
 $('gallery').hidden=!show;document.querySelector('main').hidden=show
 $('browse').classList.toggle('active',show);$('studio').classList.toggle('active',!show&&!lab);$('lab').classList.toggle('active',!show&&lab)
 document.querySelector('.actions').style.visibility=show?'hidden':'';if(show){stopAudio();drawCards()}else if(lab===!!p.lab)resize()
 window.scrollTo(0,0)
}
function drawCards(filter=document.querySelector('[data-filter].active').dataset.filter){
 $('cards').replaceChildren()
 const solo=filter==='solo'
 document.querySelector('.galleryTitle h1').textContent=solo?'Source studies':'All pairs'
 for(let [a,b] of solo?profiles.map((_,i)=>[i,i%2===0?i+1:i-1]):pairs){
  const pilot=b===a+1&&!(a%2)
  if(!solo&&filter!=='all'&&(filter==='study')!==pilot)continue
  let q=plan(a,b,0,solo?0:50,pin),el=document.createElement('button')
  el.className='pair'
  el.innerHTML='<canvas width="760" height="452"></canvas><div class="pairLabel">'+q.a.name+(solo?'':' × '+q.b.name)+' <small>'+modeName(q.mode)+'</small></div>'
  $('cards').append(el)
  const cc=el.firstChild.getContext('2d'),bg=q.reveal>.5?q.b:q.a
  cc.fillStyle=bg.paper;cc.fillRect(0,0,760,452);cc.fillStyle=bg.ink
  const [f,w]=fonts[pin||bg.face]
  const [x,y,ww,hh,l,top,aw,ah]=regions[q.mode]
  const wide=ww>60
  const words=headingLines((pin||bg.face)==='DM Sans Light'||f==='Tight'?data.title.toUpperCase():data.title,wide?1:2,f,w,0)
  cc.font=w+' 100px '+f
  const size=Math.min(hh*4.1/words.length,...words.map(w=>ww*710/cc.measureText(w).width))
  cc.font=w+' '+size+'px '+f
  words.forEach((s,i)=>cc.fillText(s,x*7.6+q.traits.step*22*i,y*4.52+hh*2.26+(i+.5-words.length*.5)*size*.91+size*.31))
  if(q.mode==='slices'){
   cc.font='20px DM'
   names.forEach((title,i)=>cc.fillText(title,38+158*Math.floor(i/4),202+i%4*40))
  }
  cc.font='17px DM';cc.fillText('Index     About',620,38);cc.fillText('01    /    Vellum',34,424)
  let mini=document.createElement('canvas');mini.width=aw*7.6;mini.height=ah*4.52
  paint(mini.getContext('2d'),q,0,0,0,0,[],[],true);cc.drawImage(mini,l*7.6,top*4.52)
  el.onclick=()=>{ai=a;bi=b;lab=false;gallery(false);resetPair();resize();if(solo){t=0;update(false)}}
 }
}
document.querySelectorAll('[data-filter]').forEach(el=>el.onclick=()=>{
 document.querySelector('[data-filter].active').classList.remove('active');el.classList.add('active');drawCards(el.dataset.filter)
})
function setLab(yes){
 lab=yes;motion.reset();stopAudio();closeDetail();gallery(false);update();resize()
}
bind('browse',()=>gallery(true));bind('studio',()=>setLab(false));bind('lab',()=>setLab(true))
for(const [id,k] of [['shape','shape'],['density','detail']]){
 $(id).oninput=e=>{settings[k]=+e.target.value;update(false)}
}
bind('roll',()=>{
 previous.push({...settings});if(previous.length>32)previous.shift()
 settings={scene:p.mode,seed:Math.floor(Math.random()*100000),shape:Math.floor(Math.random()*101),detail:Math.floor(Math.random()*101)}
 update(false);if(voices.length)change(selected)
})
bind('undo',()=>{if(previous.length){settings=previous.pop();update();if(voices.length)change(selected)}})
bind('resetLab',()=>{previous.push({...settings});settings={...defaults,scene:p.mode};motion.reset();update(false);if(voices.length)change(selected)})
function shareLink(){
 const control=lab?[settings.scene,settings.seed,settings.shape,settings.detail].join('.'):'studio'
 const share=[ai,bi,d,t,selected,Object.keys(fonts).indexOf(pin),control].join('.')
 return location.origin+location.pathname+'#mix='+share
}
function fromLink(){
 if(!location.hash.startsWith('#mix='))return false
 const values=location.hash.slice(5).split('.')
 const [a,b,choice,balance,index,font]=values.slice(0,6).map(Number)
 if(values.length!==(values[6]==='studio'?7:10)||values.includes(''))return false
 if(![a,b,choice,balance,index,font].every((v,i)=>Number.isInteger(v)&&v>=(i===5?-1:0)&&v<=[5,5,2,100,7,5][i])||a===b)return false
 const experimentState={scene:values[6],seed:+values[7],shape:+values[8],detail:+values[9]}
 if(experimentState.scene!=='studio'&&!validLab(experimentState))return false
 ai=a;bi=b;d=choice;t=balance;pin=Object.keys(fonts)[font]||null
 lab=experimentState.scene!=='studio'
 if(lab)settings=experimentState
 previous=[];stopAudio();change(index);setLab(lab);return true
}
bind('share',()=>{
 show('Share mix','<p>Anyone with this link can play with your sources, balance, type and artwork. Your brief stays on this device.</p><input id="shareURL" readonly aria-label="Public mix link"><button class="dark" id="copy">Copy link</button>')
 $('shareURL').value=shareLink()
 bind('copy',async()=>{
  try{await navigator.clipboard.writeText($('shareURL').value);$('copy').textContent='Copied'}
  catch{$('shareURL').select();$('copy').textContent='Link selected'}
 })
})
window.addEventListener('hashchange',fromLink)
document.onkeydown=e=>{
 if(dialog.open)return
 if(e.key==='Escape'){
  if(view)closeDetail()
  else if(document.body.classList.contains('full'))$('expand').click()
  else if(!$('gallery').hidden)gallery(false)
 }
 if(e.target.tagName==='INPUT'||!$('gallery').hidden||view)return
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();change(selected+(e.key==='ArrowLeft'?-1:1))}
}
new ResizeObserver(resize).observe(stage)
update();change(0);fromLink();resize();playButton()
Promise.all(['Corm','DM','Space','Lora','Tight','Mono'].map(f=>document.fonts.load('48px '+f))).then(()=>{resize();if(!$('gallery').hidden)drawCards()})
requestAnimationFrame(loop)

