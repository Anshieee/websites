import {pairs} from './registry.mjs'
import {morePairs} from './pair-links.mjs'
import {markdown} from './pair-export.mjs'

const params=new URLSearchParams(location.search)
const entry=pairs.find(p=>p.id===params.get('pair'))
if(entry)await start(entry)
else await import('./press/shop.mjs')

async function start({id,stamp,sources}){
 const $=id=>document.getElementById(id)
 const stage=$('stage'),ref=$('reference'),dialog=$('dialog')
 const root=$('scene')
 root.replaceChildren()
 root.removeAttribute('id')
 root.className="instrument initial"
 stage.removeAttribute('tabindex')
 stage.setAttribute('role','group')
 stage.classList.add('custom')
 const base='./pairs/'+id+'/',version='?v='+stamp.slice(0,10)
 const sheet=document.createElement('link')
 sheet.rel='stylesheet';sheet.href=base+'style.css'+version
 const loaded=new Promise((ok,no)=>{sheet.onload=ok;sheet.onerror=no})
 document.head.append(sheet)
 const [plan,{mount}]=await Promise.all([fetch(base+'plan.json'+version).then(r=>r.json()),import(base+'main.mjs'+version),loaded])
 stage.setAttribute('aria-label',plan.brief)
 document.title=sources.map(s=>s.name).join(' × ')+' · Motif Mix'
 const announce=text=>{$('announce').textContent=text}
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const hero=mount({root,plan,announce})
 let edition=plan.editions.find(e=>e.id===params.get('edition'))??plan.editions[0]
 let step=Math.max(0,Math.min(10,Math.round(+params.get('mix')/10)))
 if(!params.has('mix')||!Number.isFinite(step))step=5
 let swap=false,phone
 function render(){
  const endpoint=step===0||step===10
  if(endpoint){
   const s=sources[step/10]
   ref.href=s.url;ref.querySelector('img').src=s.img
   ref.querySelector('img').alt=s.name+' · open original site'
  }
  ref.inert=!endpoint;root.inert=endpoint
  stage.classList.toggle('source',endpoint)
  stage.classList.toggle('darkEdge',step===0)
  for(let i=0;i<2;i++){
   const n=swap?1-i:i,val=(n?step:10-step)*10
   const s=sources[n],btn=$('src'+i),input=$('s'+i)
   if(btn.dataset.id!==s.id){
    const img=new Image();img.alt='';img.src=s.img
    btn.replaceChildren(img,s.name)
    btn.dataset.id=s.id;btn.ariaLabel=s.name+' · choose source or edition'
    input.ariaLabel=s.name+' influence'
   }
   input.value=val;input.style.setProperty('--fill',val+'%');input.setAttribute('aria-valuetext',val+'%')
   $('val'+i).textContent=val+'%'
  }
  hero.update({step,edition,phone,endpoint,reduced:motion.matches,pose:edition.poses[Math.min(8,Math.max(0,step-1))]})
 }
 function size(){
  const h=document.querySelector('header').offsetHeight
  const gap=innerWidth<=800?18:36
  const avail=innerWidth-gap,height=Math.max(220,innerHeight-gap-h)
  const narrow=avail/height<1.08
  const w=narrow?390:1200,t=narrow?680:630,k=Math.min(avail/w,height/t)
  Object.assign(stage.style,{width:w*k+'px',height:t*k+'px'})
  Object.assign(root.style,{width:w+'px',height:t+'px',transform:'scale('+k+')'})
  hero.setScale?.(k)
  if(narrow!==phone){phone=narrow;render()}
 }
 function choose(slot){
  $('title').textContent='Mix sources'
  const body=$('inside')
  body.replaceChildren()
  for(const [i,s] of sources.entries()){
   const b=document.createElement('button'),img=new Image()
   img.alt='';img.src=s.img;b.className='choice';b.append(img,s.name)
   b.ariaPressed=String((swap?1-slot:slot)===i)
   b.onclick=()=>{swap=i!==slot;render();dialog.close()}
   body.append(b)
  }
  function line(tag,text){
   const t=document.createElement(tag);t.textContent=text
   if(tag==='p')t.className='helptext'
   body.append(t);return t
  }
  line('p','Choose the other source to swap the sliders.')
  line('h3',plan.name+' edition')
  const choices=line('div','');choices.className='styles'
  for(const ed of plan.editions){
   const b=document.createElement('button')
   b.textContent=ed.name;b.ariaPressed=String(ed===edition)
   b.onclick=()=>{edition=ed;render();dialog.close();sync()}
   choices.append(b)
  }
  line('p',edition.idea)
  if(hero.credits){
   const credit=line("a",hero.credits)
   credit.href=base+"credits.txt";credit.className="helptext"
   credit.target="_blank";credit.rel="noopener"
  }
  morePairs(id)
  dialog.showModal()
 }
 function sync(){
  const u=new URL(location.href)
  u.searchParams.set('edition',edition.id)
  u.searchParams.set('mix',step*10)
  history.replaceState(null,'',u)
 }
 for(let i=0;i<2;i++){
  $('src'+i).onclick=()=>choose(i)
  $('s'+i).oninput=e=>{const val=+e.target.value/10;step=(swap?1-i:i)?val:10-val;render()}
  $('s'+i).onchange=sync
 }
 window.editionMarkdown=()=>markdown(plan,edition,step,hero.describe())
 $('export').onclick=()=>{
  const a=document.createElement('a')
  a.download='design.md';a.href=URL.createObjectURL(new Blob([window.editionMarkdown()],{type:'text/markdown;charset=utf-8'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 dialog.querySelector('[data-act=close]').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 addEventListener('resize',size)
 motion.addEventListener('change',render)
 size()
 root.getBoundingClientRect()
 root.classList.remove("initial")
 document.fonts.ready.then(size)
 for(const s of sources)new Image().src=s.img
}
