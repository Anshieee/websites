// File exchange for an interactive multimodal session. No sample recipe imports.
// Run "node framework/session.mjs ../run01" with sharp installed.
import fs from 'node:fs'
import {join,resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {generate,root} from './pipeline.mjs'
import {sensitivity} from './footprint.mjs'
import {appearance,scene,key} from '../dist/vision/core.mjs'
const sharp=createRequire(import.meta.url)('sharp')
const out=resolve(process.argv[2]||'.motif-session'), cache=join(out,'cache')
const load=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const save=(f,v)=>fs.writeFileSync(f,JSON.stringify(v,null,2))
const sha=x=>createHash('sha256').update(x).digest('hex')
const catalog=load(join(root,'sources.json')).slice(0,6)
const pairs=catalog.flatMap((a,i)=>catalog.slice(i+1).map(b=>[a.id,b.id].sort()))
const file=f=>join(out,f)
fs.mkdirSync(out,{recursive:true})
const input=new Map()
const pending=Symbol('awaiting response')
async function run(ids){
 const id=key(ids),dir=file(id)
 fs.mkdirSync(dir,{recursive:true})
 const get=f=>join(dir,f)
 let order=0
 const receipts=[]
 async function ask(prompt,images){
   const generation=prompt.includes('Return {"candidates"')
   const ref=images.map(({label,url})=>({label,sha256:sha(Buffer.from(url.split(',')[1],'base64'))}))
   if(generation){
     for(let i=0;i<images.length;i++)input.set(ref[i].sha256,images[i])
     save(get('request.json'),{prompt,images:ref})
     if(!fs.existsSync(get('reply.json')))throw pending
     const reply=load(get('reply.json'))
     const {expand}=await import('./notation.mjs')
     const candidates=expand(ids,reply,load(file('observations.json')))
     save(get('candidates.json'),{candidates})
     return {candidates}
   }
   const name=JSON.parse(prompt.split('rendered images for ')[1].split('. Reject designs')[0]).title
   const tag=sha(name+JSON.stringify(ref.slice(-8))).slice(0,16)
   const imgs=images.slice(-8).map(({url})=>Buffer.from(url.split(',')[1],'base64'))
   const png=await contact(imgs,4,275,161)
   fs.writeFileSync(get(tag+'.png'),png)
   save(get(tag+'.json'),{prompt,images:ref})
   const record={name,tag,position:order++}
   receipts.push(record)
   save(get('reviews.json'),receipts)
   if(!fs.existsSync(get(tag+'.answer.json')))throw pending
   return load(get(tag+'.answer.json'))
 }
 async function render(recipe,states){
   return Promise.all(states.map(async state=>{
     const w=state.phone?390:825,h=state.phone?360:480
     const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 1100 640"><rect x="-1000" y="-1000" width="3200" height="3000" fill="'+appearance(recipe,state).paper+'"/>'+scene(recipe,state)+'</svg>'
     const png=await sharp(Buffer.from(svg)).png().toBuffer()
     return {label:'Rendered state '+JSON.stringify(state),url:'data:image/png;base64,'+png.toString('base64')}
   }))
 }
 try{
   const v=await generate(ids,{cache,ask,measure:async r=>{
     const m=await sensitivity(r,sharp)
     save(get('metrics-'+sha(r.title).slice(0,10)+'.json'),{title:r.title,m})
     return m
   },render,model:'ChatGPT · in-session vision',rounds:1})
   save(get('result.json'),{digest:v.digest,title:v.recipe.title,history:v.history})
   console.log(id,'OK',v.recipe.title)
 }catch(e){if(e===pending)console.log(id,receipts.at(-1)?.name||'awaiting generation');else console.error(id,e.message)}
}
async function contact(imgs,cols,w,h){
 const parts=await Promise.all(imgs.map(async (img,i)=>({input:await sharp(img).resize(w,h,{fit:'contain',background:'#dddddd'}).png().toBuffer(),left:(i%cols)*(w+3),top:Math.floor(i/cols)*(h+4)})))
 return sharp({create:{width:cols*(w+3),height:Math.ceil(imgs.length/cols)*(h+4),channels:3,background:'#777777'}}).composite(parts).png().toBuffer()
}
for(const pair of pairs)await run(pair)
if(process.argv.includes('--inputs')){
 for(const {id} of catalog){
   const frames=[...input.values()].filter(f=>f.label.startsWith(id+' —')).map(f=>Buffer.from(f.url.split(',')[1],'base64'))
   if(frames.length)fs.writeFileSync(file(id+'.png'),await contact(frames,Math.min(frames.length,2),610,382))
 }
}
