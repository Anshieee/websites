import {pairs} from './registry.mjs'
const store={id:'press-play',name:'Pocket Press',sources:[{name:'Stripe Press',img:'./evidence/19.jpg'},{name:'Playdate',img:'./evidence/17.jpg'}]}
export function morePairs(id=store.id){
 const rows=[store,...pairs].filter(p=>p.id!==id)
 if(!rows.length)return
 const h=document.createElement('h3')
 h.textContent='Other mixes'
 const el=document.getElementById('inside')
 el.append(h)
 for(const pair of rows){
  const a=document.createElement('a')
  a.className='choice pair'
  a.href='?pair='+encodeURIComponent(pair.id)
  for(const s of pair.sources){
   const img=document.createElement('img')
   img.alt='';img.src=s.img
   a.append(img)
  }
  const label=document.createElement('span')
  label.textContent=pair.sources.map(s=>s.name).join(' × ')
  const sub=document.createElement('small')
  sub.textContent=pair.name
  label.append(sub);a.append(label);el.append(a)
 }
}
