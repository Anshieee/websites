import { markGroup, reduced } from '../studio/motion.js'
import { icon } from '../studio/dom.js'
const options = [
  ['pressroom','Pressroom','Trace a numbered cut from the printed banner to the finished piece.'],
  ['catalogue','Catalogue','Rotate the finished product and browse the collection beside it.'],
  ['plotter','Plotter','Inspect the cut plan with measurements and a compact parts list.'],
  ['impact','Impact','See how much material gets a second use before exploring the pattern.'],
  ['showcase','Showcase','Walk judges through the transformation from banner to product.'],
]
const current = () => options.findIndex(([key]) => location.hash === '#' + key)
let active = Math.max(0,current())
let first = !location.hash || location.hash === '#compare'
const bar = document.createElement('div')
bar.id = 'directions'
bar.setAttribute('role','navigation')
bar.setAttribute('aria-label','Design previews')
bar.innerHTML = '<button id="compareAll">'+icon('layout',16)+' All five</button>' +
  options.map(([key,title],i)=>`<button data-choice="${i}" aria-label="${i+1}. ${title}"><span>${i+1}</span><b>${title}</b></button>`).join('')
const gallery = document.createElement('dialog')
gallery.id = 'galleryFive'
gallery.setAttribute('aria-labelledby','g5title')
document.body.prepend(bar)
document.body.append(gallery)
const desk = () => document.querySelector('#production:not([hidden]) .v-desk:has(.workbench)')
function setChoice(index, save=true) {
  const view = desk()
  if (!view || !options[index]) return
  active = index
  const [key,title] = options[index]
  if (save && location.hash !== '#'+key) history.pushState(null,'','#'+key)
  document.title = title + ' · Refold'
  view.dataset.look = key
  for(const el of bar.querySelectorAll('[data-choice]')) el.setAttribute('aria-pressed', Number(el.dataset.choice)===index)
  view.querySelectorAll('.v-switch').forEach(markGroup)
  if (gallery.open) gallery.close()
  if(save) {
    window.scrollTo(0,0)
    if(!reduced()) view.querySelector('.workbench').animate?.([{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:230,easing:'cubic-bezier(.2,.78,.22,1)'})
  }
}
// Use the current project for every proof. Isolate duplicate IDs and keep the
// preview inert so it never registers a second editor or touches local storage.
let sheet
function previewCSS(){
  if(sheet) return sheet
  const css = document.querySelector('head style').textContent
  sheet = css.replace(/@font-face\s*\{[^}]*\}/g,'')
    .replace(/\((min|max)-(width|height):\s*([0-9.]+)px\)/g,(_,op,axis,n)=>{
      const size=axis==='width'?1366:860
      return (op==='min'?size>=Number(n):size<=Number(n))?'(min-width:0px)':'(max-width:0px)'
    })
    .replace(/([0-9.]+)d?v([hw])\b/g,(_,n,axis)=>Number(n)*(axis==='h'?8.6:13.66)+'px')
    + ' *{transition:none!important;animation:none!important} #production .v-desk{min-height:0} #production .v-content{padding-bottom:16px} .map-label,.map-snapshot,.map-trace{display:none!important}'
  return sheet
}
function compare(){
  const view=desk()
  if(!view || gallery.open) return
  first=false
  gallery.innerHTML=`<div class="review-wrap">
    <div class="review-head"><h1 id="g5title">Five ways to use Refold</h1><button id="resumeFive">Open ${options[active][1]} ${icon('right',16)}</button></div>
    <p>Choose a layout to try it. Switch designs at the top to keep comparing the same banner.</p>
    <div class="review-list">${options.map(([key,name,note],i)=>`<button class="review-card" data-look-id="${i}">
      <div class="mini" aria-hidden="true" inert></div>
      <div class="review-caption"><span>0${i+1}</span><div><strong>${name}</strong><p>${note}</p></div>${icon('right',20)}</div>
    </button>`).join('')}</div></div>`
  gallery.querySelector('#resumeFive').onclick=()=>setChoice(active)
  gallery.showModal()
  gallery.scrollTop=0
  document.title='Five workshops · Refold'
  const sizes = new ResizeObserver(entries=>{
    for (const e of entries) e.target.style.setProperty('--ratio',e.contentRect.width/1366)
  })
  const pairs = []
  gallery.querySelectorAll('.review-card').forEach((button,i)=>{
    button.onclick=()=>setChoice(i)
    const mini = button.querySelector('.mini')
    const root=mini.attachShadow({mode:'open'})
    const style=document.createElement('style')
    style.textContent=previewCSS()
    const box=document.createElement('div')
    box.id='production'
    box.style.cssText='width:1366px;transform:scale(var(--ratio));transform-origin:top left;pointer-events:none;'
    const clone=view.cloneNode(true)
    clone.dataset.look=options[i][0]
    for (const el of clone.querySelectorAll('.rf-slide')) el.classList.remove('rf-slide')
    for (const el of clone.querySelectorAll('#v-trial,#v-weight')) el.hidden=true
    for (const el of clone.querySelectorAll('.linked')) el.classList.remove('linked')
    box.append(clone)
    root.append(style,box)
    sizes.observe(mini)
    const source = view.querySelectorAll('canvas')
    clone.querySelectorAll('canvas').forEach((canvas,n)=>{
      const orig=source[n]
      const factor = Math.min(1, 800/orig.width)
      canvas.width=Math.round(orig.width*factor)
      canvas.height=Math.round(orig.height*factor)
      pairs.push([orig,canvas])
    })
  })
  function paint(){
    if(!gallery.open)return
    for(const [orig,c] of pairs){
      const ctx=c.getContext('2d')
      ctx.globalCompositeOperation='copy'
      ctx.drawImage(orig,0,0,c.width,c.height)
    }
  }
  paint()
  const tray=view.querySelector("#v-pieces")
  tray.addEventListener("tilesready",paint,{once:true})
  const timer=setTimeout(paint,850)
  gallery.onclose=()=>{
    tray.removeEventListener("tilesready",paint)
    sizes.disconnect()
    clearTimeout(timer)
    gallery.replaceChildren()
    document.title=options[active][1]+' · Refold'
  }
}
bar.querySelector('#compareAll').onclick=compare
bar.querySelectorAll('[data-choice]').forEach((b,i)=>b.onclick=()=>setChoice(i))
window.addEventListener('hashchange',()=>{
  if(current()>=0)setChoice(current(),false)
  else if(!location.hash || location.hash==='#compare')compare()
})
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!desk()||e.target.closest('input,textarea,select,[contenteditable]')||document.querySelector('dialog[open]:not(#galleryFive)'))return
  if(/^[1-5]$/.test(e.key))setChoice(Number(e.key)-1)
})
export function prepareDirections(host,work){
  const panel=host.querySelector('.v-desk')
  if (!panel) return
  if(!work) {delete panel.dataset.look; return}
  setChoice(active,false)
  if(first) requestAnimationFrame(()=>requestAnimationFrame(compare))
}
