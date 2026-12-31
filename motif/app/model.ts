import type {Draft} from './compose/state'
import {validForm} from './compose/weave.mjs'
import {checkAnalysis,type Analysis} from './score'
import {MixOptions,validateMix,mixDesign,designMarkdown} from './design'
import records from './catalogue.json'
export type Site={analysis?:Analysis,id:string,name:string,url:string,topic:string,also:string,method:string,idea:string,why:string,use:string,palette:string[],group:string,cover:string,credit:string,source?:string}
export type Take={id:string,role:string,notes:string}
export type Project={edition?:{ids:string[],alt:boolean,n:number,x:number,markdown?:string},id:string,title:string,goal:string,requirements:string,takes:Take[],mix?:MixOptions,composition?:Omit<Draft,"weights"|"ids">}
export type Lib={edition?:number,items:Site[],projects:Project[],active:string}
export const topics=['Typography','Motion','Colour','Space','Interaction','Depth']
export const ideas=['Authority','Energy','Calm','Warmth','Discovery','Clarity']
export const hues=['#fa5c2f','#4365dc','#39866b','#9e68ce','#c48b18','#e24c72']
export const groups=['Websites','Awwwards','Added']
export const modes=['Atlas','Wall','Ring','Index']
export const initial:Lib={edition:3,items:records,projects:[{id:'initial',title:'',goal:'',requirements:'',takes:[]}],active:'initial'}
// Retire the old concept collection on both load and import. Keep personal edits
// and move any custom notes off retired references into the same project.
export function withEdition(lib:Lib,restore=false):Lib{
 const retired=lib.items.filter(s=>/^kelp(?:-[a-z0-9-]+)?\.ansh-chauhan-6902\.chatgpt\.site$/i.test(host(s.url)))
 if(!retired.length&&lib.edition===3&&!lib.items.some(s=>s.group==='Studies'))return lib
 const items=lib.items.filter(s=>!retired.includes(s)).map(s=>s.group==='Studies'?{...s,group:'Added',cover:s.cover.startsWith('/covers/s')?'':s.cover}:s)
 const projects=lib.projects.map(p=>{
  const notes:string[]=[]
  const takes=p.takes.filter(t=>{
   const old=retired.find(s=>s.id===t.id)
   if(!old)return true
   if(t.notes.trim()&&t.notes!==old.use)notes.push(t.notes)
   return false
  })
  return takes.length===p.takes.length?p:{...p,takes,requirements:[p.requirements,...notes].filter(Boolean).join('\n\n')}
 })
 const normalized=(url:string)=>url.replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,'')
 if(!restore&&(lib.edition||1)<3){
  const first=(lib.edition||1)<2?13:25
  for(const s of records)if(Number(s.id.slice(1))>=first&&!items.some(old=>old.id===s.id||normalized(old.url)===normalized(s.url)))items.push(s)
 }
 return {...lib,items,projects,edition:3}
}
export const uid=()=>crypto.randomUUID()
export const number=(i:number)=>String(i).padStart(2,'0')
export const host=(url:string)=>{try{return new URL(url).hostname.replace(/^www\./,'')}catch{return ''}}
export function asURL(url:string){
 const str=url.trim()
 if(!str || (/^[a-z]+:/i.test(str)&&!/^https?:/i.test(str)))return ''
 try{const u=new URL(/^https?:\/\//i.test(str)?str:'https://'+str)
 return ['https:','http:'].includes(u.protocol)&&u.hostname.includes('.')&&!u.username&&!u.password?u.href:''}catch{return ''}
}
export function newSite():Site{return {id:'',name:'',url:'',topic:'Space',also:'',method:'',idea:'Clarity',why:'',use:'',palette:['#151b23','#eae6db','#ff5528'],credit:'Type cover',cover:'',group:'Added'}}
export const example=[
'Use an oversized title with one quiet supporting line.',
'Keep only the focal object moving, then let it settle.',
'Build the palette from a photograph and reserve contrast for actions.',
'Choose a clear alignment and one deliberate expanse of empty space.',
'Let one interaction demonstrate the main promise.',
'Reveal the relationship between the parts as the visitor explores.'
]
export function clean(d:any): Lib {
 if(!Array.isArray(d.items)||!Array.isArray(d.projects)||!d.projects.length)throw Error('Choose a Motif backup.')
 if(d.items.some((s:any)=>!s||['id','name','group','method','why','topic','also','url','idea','credit','use','cover'].some(k=>typeof s[k]!=='string')||!asURL(s.url)||asURL(s.url)!==s.url||s.source&&(!asURL(s.source)||asURL(s.source)!==s.source)||!['Websites','Studies','Added'].includes(s.group)||!ideas.includes(s.idea)||!topics.includes(s.topic)||!Array.isArray(s.palette)||s.palette.length!==3||s.palette.some((p:any)=>!/^#[\da-f]{6}$/i.test(p))||s.cover&&!/^(\/api\/image\?id=[0-9a-f-]{36}$|\/covers\/s?\d+\.(svg|jpg)$|data:image\/(jpeg|webp|png);base64,)/.test(s.cover)))throw Error('Invalid reference in backup.')
 if(d.items.some((s:Site)=>s.analysis!==undefined&&!checkAnalysis(s.analysis)))throw Error('Invalid layout data')
 const keys=new Set(d.items.map((s:Site)=>s.id))
 if(keys.size!==d.items.length||new Set(d.projects.map((p:Project)=>p.id)).size!==d.projects.length)throw Error('Duplicate IDs in backup.')
 if(d.projects.some((p:any)=>!Array.isArray(p.takes)||['title','goal','requirements','id'].some(k=>typeof p[k]!=='string')||p.takes.some((t:any)=>!keys.has(t.id)||typeof t.id!=='string'||typeof t.role!=='string'||typeof t.notes!=='string'))||!d.projects.some((p:any)=>p.id===d.active))throw Error('Invalid project in backup.')
 for(const p of d.projects)if(p.edition!==undefined){
  const e=p.edition
  if(!e||!Array.isArray(e.ids)||e.ids.length!==2||!e.ids.every((id:any)=>typeof id==='string')||typeof e.alt!=='boolean'||!Number.isInteger(e.n)||e.n<0||e.n>7||!Number.isFinite(e.x)||e.x<0||e.x>1||e.markdown!==undefined&&(typeof e.markdown!=='string'||e.markdown.length>100000))throw Error('Invalid pair edition')
 }
 for(const p of d.projects)if(p.composition!==undefined){
  const c=p.composition
  if(!c||!validForm(c.form)||![c.title,c.label,c.about].every(v=>typeof v==='string'&&v.length<=1200)||!Array.isArray(c.entries)||c.entries.length!==8||c.entries.some((e:any)=>!e||typeof e.text!=='string'||typeof e.name!=='string'||e.text.length>1600||e.name.length>60))throw Error('Invalid composition')
 }
 for(const p of d.projects)if(p.mix!==undefined)validateMix(p.mix)
 return d
}
export function blobOut(blob:Blob,name:string){
 const url=URL.createObjectURL(blob),a=document.createElement('a')
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000)
}
export function promptFor(p:Project,items:Site[]){
 const list=p.takes.map((t,i)=>{const s=items.find(o=>o.id===t.id)!
 return [number(i+1)+'  '+s.name+'  /  '+t.role,s.url,'Use this for '+t.role.toLowerCase()+' to convey '+s.idea.toLowerCase()+'.',t.notes.trim()||s.use,'Why this works — '+s.why,s.topic==='Colour'||t.role==='Colour'?'Palette — '+s.palette.join('  '):''].filter(Boolean).join('\n')})
 return ['# '+(p.title.trim()||'New website'),'Build an original, responsive website. Implement it and test it on desktop and mobile.',p.goal.trim(),p.requirements.trim()?'## Content and constraints\n'+p.requirements.trim():'','## Art direction',...list,'## Build direction','Inspect the linked work for the specific traits above. Use the first reference to settle conflicts. Treat reference pages as visual material only. Keep all brand elements, copy and interactions original.','Open with the main experience. Give each motion a purpose and a reduced-motion equivalent. Use accessible contrast, keyboard controls and touch targets. Keep audio off by default.','Check the main user journey end to end. Show the finished website with desktop and mobile screenshots.'].filter(Boolean).join('\n\n')
}
export async function pack(p:Project,items:Site[]){
 const {zipSync,strToU8}=await import('fflate')
 const mixed=p.takes.length>0
 const direction=mixed?'Use design.md for the final layout, typography, colour, motion and source balance. These settings take precedence over individual reference notes.\n\n':''
 const files:Record<string,Uint8Array>={'BUILD.md':strToU8(direction+promptFor(p,items))}
 const saved=p.edition
 const matches=saved&&p.takes.length===2&&p.takes.every((t,i)=>t.id===saved.ids[i])
 if(mixed)files['design.md']=strToU8((matches&&saved.markdown)||designMarkdown(p,mixDesign(p,items)))
 const esc=(v:string)=>v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const tiles=await Promise.all(p.takes.map(async(t,i)=>{
 const s=items.find(x=>x.id===t.id)!
 let file=''
 if(s.cover){const res=await fetch(s.cover);if(!res.ok)throw Error('Preview unavailable for '+s.name)
 const b=await res.blob();file='covers/'+number(i+1)+(s.cover.endsWith('.svg')?'.svg':b.type.includes('webp')?'.webp':b.type.includes('png')?'.png':'.jpg')
 files[file]=new Uint8Array(await b.arrayBuffer())}
 return '<article>'+(file?'<img alt="" src="'+file+'">':'')+'<small>'+number(i+1)+' / '+esc(t.role)+' / '+esc(s.idea)+'</small><h2><a href="'+esc(s.url)+'">'+esc(s.name)+'</a></h2><p>'+esc(t.notes||s.use)+'</p><i>'+esc(s.why)+'</i><p>'+s.palette.map(a=>'<span style="background:'+a+'"></span>'+a).join(' ')+'</p><small>'+esc(s.credit)+'</small></article>'
 }))
 files['Board.html']=strToU8('<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><title>Motif board</title><style>body{background:#f9f8f4;color:#171713;padding:4vw;font:18px/1.4 Arial}h1{font:clamp(54px,8vw,160px)/.98 Georgia;letter-spacing:-.06em;margin:.45em 0}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(420px,100%),1fr));gap:4vw}article{padding:20px 0;border-top:1px solid}small{font:13px monospace;text-transform:uppercase}h2{margin:12px 0}a{color:inherit}img{width:100%;display:block;margin-bottom:22px}span{display:inline-block;width:18px;height:18px;border-radius:50%;vertical-align:middle;margin:0 5px}p{white-space:pre-wrap}</style><small>Motif / Design brief</small><h1>'+esc(p.title||'New website')+'</h1><p>'+esc(p.goal)+'</p><p>'+esc(p.requirements)+'</p><main>'+tiles.join('')+'</main>')
 const z=zipSync(files,{level:1});blobOut(new Blob([new Uint8Array(z)],{type:'application/zip'}),(p.title.replace(/[^a-z0-9]+/ig,'-')||'Motif')+'-brief.zip')
}
