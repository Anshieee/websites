import {scene,appearance,validate,design,adjust,key,weights} from './core.mjs'
const $=id=>document.getElementById(id)
const get=async url=>{const r=await fetch(url);if(!r.ok)throw Error('Could not load '+url);return r.json()}
function message(e){$('error').hidden=false;$('error').textContent=e.message;setTimeout(()=>$('error').hidden=true,5500)}
const mode=new URLSearchParams(location.search).get('run')||(location.hash?'reference':'02')
const run=mode==='01',free=mode==='02'
const folder=free?'./run02/':run?'./run01/':'./recipes/'
if(run||free){
 document.title='Motif • Vision run '+mode
 $('browse').textContent='All 15 pairs'
 document.querySelector('.crumb').textContent='Vision run '+mode
}
const [catalog,index]=await Promise.all([get('./sources.json'),get(folder+'index.json')])
if(free){
  document.body.classList.add('vision2')
  if(!location.search)history.replaceState(null,'','?run=02')
  const start=index.findIndex(v=>v.id==='play+press')
  if(start>0)index.unshift(...index.splice(start,1))
}
const source=id=>catalog.find(s=>s.id===id)
const names=ids=>ids.map(id=>source(id)?.name??id).join(' × ')
const study=async (id,pos=0)=>{
 const entry=index.find(v=>v.id===id)
 const name=run?entry.directions[pos].name:id
 return validate(await get(folder+name+'.json'),id.split('+'))
}
const el=(tag,text)=>{const a=document.createElement(tag);if(text)a.textContent=text;return a}
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let pointerDriven=false,originPair='play+press'
let comparison=null,r,mix,displayed,gesture,saveFrame,target=0,u=0,opened=0,open=0,pointer=null,frame=0,x=0,y=0,storeKey,serial=0
function save(){
  try{localStorage.setItem(storeKey,JSON.stringify({mix,target:Math.round(target),opened}))}catch{}
}
function paint(){
  frame=0
  if(!r)return
  if(reduce.matches){u=target;open=opened}
  const next=(a,b)=>Math.abs(a-b)<.001?b:a+(b-a)*gesture.settle
  const tween=displayed.some((v,i)=>Math.abs(v-mix[i])>.002)&&!reduce.matches
  displayed=tween?displayed.map((v,i)=>v+(mix[i]-v)*.36):mix
  try{gesture=appearance(r,{mix:displayed,open})}catch(e){message(e);return}
  const current=comparison||r
  $('stage').style.backgroundColor=comparison?appearance(comparison,{mix:displayed}).paper:gesture.paper
  u=next(u,target);open=next(open,opened)
  try{$('art').innerHTML=scene(current,{mix:displayed,u,open,x,y,phone:+($('stage').clientWidth<600)})}catch(e){message(e);return}
  $('count').textContent=String(((Math.round(target)%current.steps+current.steps)%current.steps)+1).padStart(2,'0')+' / '+current.steps
  $('hint').textContent=comparison?'Viewing Run 01':opened?r.detail:r.input==='turn'&&gesture.pivot?.[2]<34?'Drag horizontally to browse.':r.gesture
  $('open').textContent=opened?'Close':'Open'
  if(tween||u!==target||open!==opened)frame=requestAnimationFrame(paint)
}
function queue(){if(!frame)frame=requestAnimationFrame(paint)}
function update(active=-1){
  const p=mix.map(v=>Math.round(v*100))
  const others=mix.map((v,i)=>i===active?-1:v)
  p[others.indexOf(Math.max(...others))]+=100-p.reduce((a,b)=>a+b)
  mix.forEach((v,i)=>{
    const slider=$('weight'+i)
    slider.value=p[i]
    slider.style.setProperty('--weight',v*100+'%')
    $('val'+i).textContent=p[i]+'%'
    $('solo'+i).setAttribute('aria-pressed',v===1)
  })
  clearTimeout(saveFrame);saveFrame=setTimeout(save,130);queue()
}
function mount(recipe,custom=false){
  validate(recipe)
  const even=weights(recipe.sources.map(()=>1))
  scene(recipe,{mix:even})
  if(r)save()
  comparison=null
  r=recipe
  document.body.classList.toggle('artboard',r.version==='motif.scene/3')
  $('compare').hidden=!free||custom
  $('compare').setAttribute('aria-pressed','false')
  $('compare').textContent='Show Run 01'
  $('other').hidden=!free||custom
  pointerDriven=/"[xy]"(?=,|\])/.test(JSON.stringify(r.nodes))
  storeKey=(free?'motif.free.02.':run?'motif.visionrun.01.':'motif.studies.v1.')+key(r.sources)+'.'+r.title
  let cache
  try{cache=JSON.parse(localStorage.getItem(storeKey))}catch{}
  mix=cache?.mix?.length===even.length&&Array.isArray(cache.mix)?weights(cache.mix):even
  displayed=mix;gesture=appearance(r,{mix})
  target=u=Number.isInteger(cache?.target)?cache.target:0
  opened=open=cache?.opened===1?1:0
  $('kind').textContent=custom?'Imported recipe':free?'Vision run 02   /   '+String(index.findIndex(v=>v.id===key(r.sources))+1).padStart(2,'0')+' of 15':run?'Model study · Run 01':index.find(v=>v.id===key(r.sources))?.reviewed?'Model study':'Reference study'
  $('title').textContent=r.title;$('concept').textContent=r.concept
  $('pair').textContent=names(r.sources);$('stage').style.background=r.paper
  $('sources').replaceChildren();$('roles').replaceChildren()
  r.sources.forEach((id,i)=>{
    const s=source(id),label=el('div'),img=el('img'),value=el('output'),range=el('input')
    label.className='source';label.htmlFor=range.id='weight'+i;value.id='val'+i
    if(s){img.src='./evidence/'+s.frames[0].file;img.alt='';label.append(img)}
    const solo=el('button','Solo')
    solo.className='solo';solo.id='solo'+i;solo.setAttribute('aria-label','Solo '+(s?.name||id))
    solo.onclick=()=>{mix=mix[i]===1?even:adjust(mix,i,1);update()}
    label.append(s?.name||id,value,solo);range.type='range';range.min=0;range.max=100;range.setAttribute('aria-label',(s?.name||id)+' influence')
    let ratio
    range.onpointerdown=()=>{ratio=mix}
    range.onpointerup=range.onpointercancel=()=>{ratio=null}
    range.oninput=()=>{mix=adjust(ratio||mix,i,+range.value/100);displayed=mix;update(i)}
    range.onchange=save
    $('sources').append(label,range)
    const p=el('p');p.append(el('b',s?.name||id),r.roles[i].observed+' '+r.roles[i].use);$('roles').append(p)
  })
  const stops=$('stops');stops.replaceChildren()
  const views=even.map((_,i)=>[adjust(even,i,1),source(r.sources[i])?.name||r.sources[i]])
  views.splice(1,0,[even,'Blend'])
  for(const [values,name] of views){
    const b=el('button')
    b.innerHTML='<svg aria-hidden="true" viewBox="0 0 1100 640" style="background:'+appearance(r,{mix:values}).paper+'">'+scene(r,{mix:values,slot:'stop'+stops.childElementCount})+'</svg>'
    b.append(el('span',name))
    b.onclick=()=>{mix=values;update()};b.title='Jump to '+name
    stops.append(b)
  }
  $('run').hidden=!run||custom
  const pairId=key(r.sources)
  $('switch').hidden=custom||(!run&&(!r.sources.every(id=>catalog.slice(0,6).some(s=>s.id===id))||r.sources.length!==2))
  $('switch').textContent=free?'View original study':'Explore vision run 02'
  $('switch').href=(free?'?run=reference':'?run=02')+'#'+pairId
  $("newMix").href="./mix.html#"+pairId
  if(run&&!custom){
    const entries=index.find(it=>it.id===pairId).directions
    const selected=entries.findIndex(a=>a.title===r.title)
    const current=entries[selected]
    $('rating').textContent=current.score+' / 100'
    $('critique').textContent=current.critique
    const list=$('versions')
    list.replaceChildren()
    entries.forEach((entry,i)=>{
      const b=el('button')
      b.setAttribute('aria-pressed',i===selected)
      b.setAttribute('title',entry.title+' · '+entry.score+'/100')
      b.append(el('span',i===0?'Winner':entry.accept?'Passed':'Rejected'))
      list.append(b)
      b.onclick=()=>navigate(pairId+(i?'/'+i:''))
      study(pairId,i).then(q=>{
        const v=el('div')
        v.innerHTML='<svg aria-hidden="true" viewBox="0 0 1100 640" style="background:'+appearance(q).paper+'">'+scene(q)+'</svg>'
        b.prepend(v)
      }).catch(message)
    })
  }
  const rel=$('relation'),trio=index.find(v=>v.sources.length===3&&r.sources.every(id=>v.sources.includes(id)))
  rel.hidden=!trio||custom
  if(trio){
    const pair=r.sources.length===2
    if(pair)originPair=key(r.sources)
    const peer=index.find(item=>item.id===originPair&&item.sources.every(id=>trio.sources.includes(id)))||index.find(item=>item.sources.length===2&&item.sources.every(id=>trio.sources.includes(id)))
    rel.hidden=custom||!peer
    if(peer){
      const extra=trio.sources.find(id=>!peer.sources.includes(id))
      rel.textContent=(pair?'+ Add ':'Remove ')+(source(extra)?.name||extra)
      rel.onclick=()=>navigate(pair?trio.id:peer.id)
    }
  }
  update()
}
async function show(){
  const n=++serial,[id,pos]=location.hash.slice(1).split('/')
  const match=index.find(v=>v.id===id)||index[0]
  try{const recipe=await study(match.id,run&&['1','2'].includes(pos)?+pos:0);if(n===serial)mount(recipe)}catch(e){message(e)}
}
function navigate(id){$('choices').close();if(location.hash==='#'+id)show();else location.hash=id}
window.onhashchange=show
$('other').onclick=()=>navigate(index[(index.findIndex(item=>item.id===key(r.sources))+1)%index.length].id)
$('compare').onclick=async()=>{
  const token=serial,button=$('compare')
  try{
    const id=key(r.sources)
    if(comparison)comparison=null
    else{
      const old=(await get('./run01/index.json')).find(v=>v.id===id)
      const q=validate(await get('./run01/'+old.directions[0].name+'.json'),r.sources)
      if(token!==serial)return
      comparison=q
    }
    button.textContent=comparison?'Back to Run 02':'Show Run 01'
    button.setAttribute('aria-pressed',!!comparison)
    queue()
  }catch(e){message(e)}
}
$('browse').onclick=async()=>{
  $('choices').showModal()
  if($('items').childElementCount)return
  try{
    const recipes=await Promise.all(index.map(item=>study(item.id)))
    recipes.forEach((q,i)=>{
      const btn=el('button')
      btn.innerHTML='<svg aria-hidden="true" viewBox="0 0 1100 640" style="background:'+appearance(q).paper+'">'+scene(q,{slot:'pair'+i})+'</svg>'
      btn.append(el('strong',q.title),el('small',names(q.sources)))
      btn.onclick=()=>navigate(index[i].id)
      $('items').append(btn)
    })
  }catch(e){$('choices').close();message(e)}
}
$('close').onclick=()=>$('choices').close()
$('reset').onclick=()=>{mix=weights(r.sources.map(()=>1));update()}
$('expand').onclick=()=>{document.body.classList.toggle('focus');queue()}
const step=n=>{target=Math.round(target)+n;save();queue()}
const toggle=()=>{opened=1-opened;save();queue()}
$('open').onclick=toggle;$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1)
const stage=$('stage')
window.onkeydown=e=>{
  if($('choices').open)return
  if(e.key==='Escape')document.body.classList.remove('focus')
  if(e.target!==stage)return
  if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key)){e.preventDefault();step(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)}
  if(['Enter',' '].includes(e.key)){e.preventDefault();toggle()}
}
stage.onpointerdown=e=>{
  if(!e.isPrimary)return
  stage.setPointerCapture(e.pointerId)
  const b=stage.getBoundingClientRect(),s=Math.min(b.width/1100,b.height/640)
  const [px,py,radius]=gesture.pivot||[550,320,1100]
  const cx=b.left+b.width/2+(px-550)*s,cy=b.top+b.height/2+(py-320)*s
  const rotary=r.input==='turn'&&radius>=34&&Math.hypot(e.clientX-cx,e.clientY-cy)<radius*s
  pointer={a:e.clientX,b:e.clientY,cx,cy,rotary,start:target,angle:Math.atan2(e.clientY-cy,e.clientX-cx),moved:false}
}
stage.onpointermove=e=>{
  const b=stage.getBoundingClientRect()
  x=(e.clientX-b.left)/b.width*2-1;y=(e.clientY-b.top)/b.height*2-1
  if(pointer&&e.isPrimary){
    const p=pointer,dx=e.clientX-p.a,dy=e.clientY-p.b
    p.moved ||= Math.hypot(dx,dy)>4
    if(p.rotary){
      const a=Math.atan2(e.clientY-p.cy,e.clientX-p.cx),delta=a-p.angle
      target+=Math.atan2(Math.sin(delta),Math.cos(delta))*r.steps/(Math.PI*2)
      p.angle=a
    }else target=p.start-(r.input==='vertical'?dy:dx)/Math.max(25,b.width*gesture.stride/10)
    queue()
  }else if(!reduce.matches&&pointerDriven)queue()
}
stage.onpointercancel=()=>{pointer=null;step(0)}
stage.onpointerup=e=>{if(pointer&&e.isPrimary){if(!pointer.moved)toggle();pointer=null;step(0)}}
let wheel=0
stage.addEventListener('wheel',e=>{
  if(e.ctrlKey||innerWidth<780)return
  e.preventDefault();wheel+=e.deltaY||e.deltaX
  if(Math.abs(wheel)>46*gesture.stride){step(Math.sign(wheel));wheel=0}
},{passive:false})
window.onresize=queue
window.addEventListener('pagehide',()=>{if(r)save()})
function download(name,text){
  const a=el('a');a.download=name;a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
$('export').onclick=()=>download('design.md',design(comparison||r,mix,{u:Math.round(target),open:opened}))
$('json').onclick=()=>download(key(r.sources)+'.recipe.json',JSON.stringify(comparison||r,null,2))
$('load').onclick=()=>$('file').click()
$('file').onchange=async e=>{
  try{
    const f=e.target.files[0];if(!f)return
    if(f.size>200000)throw Error('Recipe is too large')
    const q=validate(JSON.parse(await f.text()))
    for(const id of q.sources)scene(q,{mix:q.sources.map(k=>+(k===id))})
    for(const u of [0,1,q.steps/2])scene(q,{u,open:1})
    ++serial;mount(q,true)
  }catch(err){message(err)}finally{e.target.value=''}
}
await show()
