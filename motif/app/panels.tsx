"use client"
import React,{useRef,useState,useEffect,useLayoutEffect} from 'react'
import {Blend,Check,Plus,X,ChevronLeft,ChevronRight,ChevronDown,Layers,Copy,CopyCheck,Download,ImagePlus,Monitor,Trash2,Pencil,FolderOpen,GripVertical,Link2,Eye,Minus,ChevronUp,CloudUpload,Maximize2,Minimize2} from 'lucide-react'
import {inspectPixels} from './analyse'
import {estimate,checkAnalysis,scores} from './score'
import {LayoutMap} from './layout-map'
import {Mark,Cover} from './gallery'
import {Site,Project,Lib,Take,topics,hues,ideas,number,host,newSite,asURL,uid,pack,promptFor,blobOut,example} from './model'
export function Shell({title,children,close,wide=false,foot}:{title:string,children:React.ReactNode,close:()=>void,wide?:boolean,foot?:React.ReactNode}){
 const ref=useRef<HTMLDivElement>(null),latest=useRef(close);latest.current=close
 useEffect(()=>{const last=document.activeElement as HTMLElement;const el=ref.current;el?.querySelector<HTMLElement>('[data-focus],input')?.focus();if(!el?.contains(document.activeElement))el?.focus()
 const k=(e:KeyboardEvent)=>{if(e.key==='Escape')latest.current()
 if(e.key==='Tab'&&el){const all=[...el.querySelectorAll<HTMLElement>('button:not(:disabled),input:not([hidden]),select,textarea,a[href]')].filter(x=>x.offsetParent);const f=all[0],l=all[all.length-1]
 if(e.shiftKey&&(document.activeElement===f||document.activeElement===el)){e.preventDefault();l?.focus()}else if(!e.shiftKey&&document.activeElement===l){e.preventDefault();f?.focus()}}}
 window.addEventListener('keydown',k);return()=>{window.removeEventListener('keydown',k);last?.focus({preventScroll:true})}
 },[title])
 return <div className="veil" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}><div className={'panel '+(wide?'wide':'')} ref={ref} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
 <header><h2>{title}</h2><button className="circle" aria-label="Close panel" onClick={close}><X/></button></header><div className="scroll">{children}</div>{foot&&<footer>{foot}</footer>}</div></div>
}
async function processCover(img:HTMLVideoElement|ImageBitmap){
 const w='videoWidth'in img?img.videoWidth:img.width,h='videoHeight'in img?img.videoHeight:img.height
 if(!w||!h)throw Error('No preview to save.')
 const c=document.createElement('canvas');c.width=Math.round(w*Math.min(1,1400/w,1400/h));c.height=Math.round(h*c.width/w)
 const ctx=c.getContext('2d')!;ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height)
 const cover=c.toDataURL('image/webp',.86)
 c.width=180;c.height=116
 ctx.fillStyle='#fff';ctx.fillRect(0,0,180,116)
 ctx.drawImage(img,0,0,w,Math.min(h,w*.74),0,0,180,116)
 return {cover,...inspectPixels(ctx.getImageData(0,0,180,116).data,180,116)}
}
type EditProps={site?:Site,items:Site[],save:(s:Site)=>void,remove:(s:Site)=>void,close:()=>void,notify:(s:string)=>void}
export function Editor({site,items,save,remove,close,notify}:EditProps){
 const [d,set]=useState<Site>(site||newSite()),[err,error]=useState(''),[busy,processing]=useState(false),file=useRef<HTMLInputElement>(null)
 const patch=(o:Partial<Site>)=>set(prev=>({...prev,...o}))
 const url=asURL(d.url),fallback=(host(url).split('.')[0]||'').replace(/^./,s=>s.toUpperCase())
 const known=!!site&&url===site.url&&Object.hasOwn(scores,site.id)
 const pending=useRef<AbortController|null>(null)
 useEffect(()=>()=>pending.current?.abort("closed"),[])
 async function analyse(){
  if(!url){error('Enter a valid website address.');return}
  processing(true);error('')
  const ctrl=new AbortController()
  pending.current=ctrl
  const timer=window.setTimeout(()=>ctrl.abort(),6000)
  const estimated={analysis:estimate({...d,name:''})}
  let result:Partial<Site>=estimated
  try{
   if(d.cover&&d.analysis?.via!=='Page'){
    const img=await createImageBitmap(await (await fetch(d.cover,{signal:ctrl.signal})).blob())
    const {analysis,palette}=await processCover(img);img.close()
    result={analysis,palette}
   }else{
    const target=new URL(url);target.search='';target.hash=''
    const res=await fetch('/api/analyse',{method:'POST',headers:{'X-Motif':'analyse'},body:target.href,signal:ctrl.signal})
    const {analysis,palette}=await res.json() as {analysis:NonNullable<Site['analysis']>,palette:string[]}
    if(checkAnalysis(analysis))result={analysis,palette:d.palette.map((c,i)=>/^#[0-9a-f]{6}$/i.test(palette?.[i])?palette[i]:c)}
   }
  }catch{}finally{clearTimeout(timer);processing(false)}
  patch(result)
  return result
 }
 const attach=async(img:HTMLVideoElement|ImageBitmap)=>{
 const result=await processCover(img);patch({analysis:result.analysis,cover:result.cover,credit:'Saved preview',palette:d.palette.map((p,i)=>result.palette[i]||p)})
 }
 async function image(f?:File){
 if(!f)return
 processing(true);error('')
 try{if(!['image/png','image/jpeg','image/webp'].includes(f.type))throw Error('Unsupported image')
 const bmp=await createImageBitmap(f);await attach(bmp);bmp.close()}catch{error('Use a PNG, JPEG or WebP screenshot.')}finally{processing(false)}}
 useEffect(()=>{const paste=(e:ClipboardEvent)=>{const f=e.clipboardData?.files[0];if(f){e.preventDefault();image(f)}}
 document.addEventListener('paste',paste);return()=>document.removeEventListener('paste',paste)})
 async function capture(){
 let stream:MediaStream|undefined
 try{processing(true);stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:false});const el=document.createElement('video');el.srcObject=stream;el.muted=true;await el.play();await new Promise(resolve=>requestAnimationFrame(resolve));await attach(el);error('')}
 catch{error('No tab captured. Paste or upload a screenshot instead.')}finally{stream?.getTracks().forEach(t=>t.stop());processing(false)}}
 async function submit(){
 if(busy)return
 if(!url){error('Enter a valid website address.');return}
 if(items.some(s=>s.id!==d.id&&asURL(s.url)===url)){error('That link is already in your library.');return}
 const measured=!d.analysis&&!known?await analyse():undefined
 if(measured&&pending.current?.signal.reason==='closed')return
 const desc=d.why.trim()||d.use.trim()
 save({...d,...measured,name:d.name.trim()||fallback,id:d.id||uid(),url,method:d.method.trim()||d.topic+' study',why:desc||'Saved for the way it uses '+d.topic.toLowerCase()+' to convey '+d.idea.toLowerCase()+'.',use:d.use.trim()||(desc||example[topics.indexOf(d.topic)])})
 }
 return <Shell title={site?'Edit site':'Add a website'} close={close} foot={<>{site&&<button className="warn" onClick={()=>{if(confirm('Remove this site from the library and any briefs that use it?'))remove(site)}}><Trash2/>Remove</button>}<button className="solid" disabled={busy} onClick={submit}>{busy?'Preparing…':site?'Save changes':'Save website'}</button></>}>
 <form onSubmit={e=>{e.preventDefault();submit()}} inert={busy}><label>Website URL<input placeholder="https://example.com" data-focus value={d.url} onChange={e=>{patch({url:e.target.value,analysis:d.cover?d.analysis:undefined});error('')}}/></label>
 <label>Name<input placeholder={fallback||'Website name'} maxLength={90} value={d.name} onChange={e=>patch({name:e.target.value})}/></label>
 <input type="file" hidden accept="image/png,image/jpeg,image/webp" ref={file} onChange={e=>{image(e.target.files?.[0]);e.target.value=''}}/>
 <button type="button" className="drop" onClick={()=>file.current?.click()} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();image(e.dataTransfer.files[0])}}>
 {d.cover?<span className="thumb"><Cover s={d}/></span>:<ImagePlus/>}<span>{d.cover?'Replace preview':'Drop, paste or upload a screenshot'}<small>{d.cover?'Choose another image':'We’ll measure the layout and colours locally.'}</small></span></button>
 <div className="capture">{typeof navigator!=='undefined'&&typeof navigator.mediaDevices?.getDisplayMedia==='function'&&<button type="button" className="textLink" onClick={capture}><Monitor/>Capture a tab</button>}{url&&<a href={url} target="_blank" rel="noreferrer" className="url">Open website</a>}</div>
 {known&&!d.analysis?<div className="layoutMap"><div><strong>Mix layout · {scores[d.id].signature}</strong></div><p>Mapped from the archive. Replace the preview to measure another layout.</p></div>:<LayoutMap busy={busy} a={d.analysis} cover={d.cover} apply={analysis=>patch({analysis})} detect={analyse}/>}
 <div className="pair"><label>Technique<select value={d.topic} onChange={e=>patch({topic:e.target.value,...(d.analysis?.via==='Estimated'?{analysis:estimate({...d,topic:e.target.value,name:''})}:{})})}>{topics.map(t=><option key={t}>{t}</option>)}</select></label>
 <label>Intended effect<select value={d.idea} onChange={e=>patch({idea:e.target.value,...(d.analysis?.via==='Estimated'?{analysis:estimate({...d,idea:e.target.value,name:''})}:{})})}>{ideas.map(t=><option key={t}>{t}</option>)}</select></label></div>
 <label>What caught your eye?<textarea value={d.why} rows={3} placeholder="The large type feels confident, even with so few words." onChange={e=>patch({why:e.target.value})}/></label>
 <label>How would you reuse it?<textarea rows={2} value={d.use} onChange={e=>patch({use:e.target.value})} placeholder={example[topics.indexOf(d.topic)]}/></label>
 <details open={!!site}><summary>Details and colours</summary><label>Technique name<input value={d.method} placeholder="e.g. Kinetic headline" onChange={e=>patch({method:e.target.value})}/></label>
 <label>Related technique<select value={d.also} onChange={e=>patch({also:e.target.value})}><option value="">None</option>{topics.map(t=><option key={t}>{t}</option>)}</select></label><div className="line swatches">{d.palette.map((p,i)=><label key={i}><input type="color" value={p} onChange={e=>patch({palette:d.palette.map((v,j)=>j===i?e.target.value:v)})}/>{p}</label>)}</div></details>
 <button hidden type="submit"/></form>{err&&<p className="err" role="alert">{err}</p>}
 </Shell>
}
type BriefProps={mix:()=>void,project:Project,items:Site[],update:(p:Project)=>void,projects:()=>void,choose:()=>void,close:()=>void,notify:(m:string)=>void}
export function Brief({mix,project:p,items,update,projects,choose,close,notify}:BriefProps){
 const [busy,setBusy]=useState(false),[copied,setCopied]=useState(false)
 const output=useRef<HTMLTextAreaElement>(null)
 const patch=(o:Partial<Project>)=>update({...p,...o}),text=promptFor(p,items)
 function edit(t:Take,o:Partial<Take>){patch({takes:p.takes.map(v=>v===t?{...t,...o}:v)})}
 function move(i:number,d:number){let order=p.takes.slice();order.splice(i+d,0,...order.splice(i,1));patch({takes:order})}
 async function copy(){try{await navigator.clipboard.writeText(text);setCopied(true);notify('Build prompt copied');setTimeout(()=>setCopied(false),2000)}
 catch{const field=output.current!;(field.parentElement as HTMLDetailsElement).open=true;field.focus();field.select();notify('Select Copy to use your prompt')}}
 async function download(){try{setBusy(true);await pack(p,items);notify('Your brief is ready')}catch{notify('Download failed. Check your connection and retry.')}finally{setBusy(false)}}
 const n=p.takes.length
 return <Shell title="Website brief" close={close} wide foot={<><button onClick={download} className="outlined" disabled={!n||busy}><Download/>{busy?'Packing…':'Download ZIP'}</button><button className="solid" disabled={!n} onClick={copy}>{copied?<CopyCheck/>:<Copy/>}{copied?'Copied':'Copy prompt'}</button></>}>
 <div className="part startBrief"><button onClick={projects}><FolderOpen/>All projects<ChevronDown/></button><small>Autosave on</small></div>
 <button className="briefMix" onClick={mix}><Blend/><span>Mix designs<small>{n?'Preview, customise and export design.md':'Study one site or combine several in a live preview'}</small></span><ChevronRight/></button>
 <input className="projectTitle" aria-label="Project name" placeholder="Untitled website" value={p.title} onChange={e=>patch({title:e.target.value})} maxLength={100}/>
 <label>What are you building?<textarea rows={3} placeholder="A portfolio for a film editor. Lead with the work and make booking a call easy." value={p.goal} onChange={e=>patch({goal:e.target.value})}/></label>
 <div className="part refs"><h3>References ({n})</h3><button className="textLink" onClick={choose}><Plus/>Choose sites</button></div>
 {!n?<button className="emptyBrief" onClick={choose}><Mark large/>Select sites with the + button.<small>Give each one a role in your new website.</small></button>:<>
 <p className="hint">Put your main reference first. Describe the part of each design you want to use.</p>
 {p.takes.map((t,i)=>{const s=items.find(v=>v.id===t.id)!
 return <div key={t.id} className="take">
 <div className="takeName"><span className="thumb"><Cover s={s}/></span><strong>{s.name}</strong>
 <button aria-label={'Move '+s.name+' up'} onClick={()=>move(i,-1)} disabled={i===0}><ChevronUp/></button><button aria-label={'Move '+s.name+' down'} onClick={()=>move(i,1)} disabled={i===n-1}><ChevronDown/></button><button aria-label={'Remove '+s.name} onClick={()=>patch({takes:p.takes.filter(x=>x!==t)})}><X/></button></div>
 <div className="takeEd"><select aria-label={s.name+' role'} value={t.role} onChange={e=>edit(t,{role:e.target.value})}>{[...topics,'Layout','Navigation','Storytelling','Art direction'].map(r=><option key={r}>{r}</option>)}</select>
 <textarea aria-label={'Direction for '+s.name} rows={3} value={t.notes} placeholder={s.use} onChange={e=>edit(t,{notes:e.target.value})}/></div></div>})}</>}
 <label>Content and constraints<textarea value={p.requirements} rows={2} placeholder="Pages, brand guidelines, motion, things to avoid…" onChange={e=>patch({requirements:e.target.value})}/></label>
 {!!n&&<><details className="output"><summary>Preview build prompt</summary><textarea ref={output} readOnly value={text} rows={12}/></details>
 <p className="hint next">The ZIP includes BUILD.md, your visual board, design.md with your live mix settings and available previews.</p></>}
 </Shell>
}
type ProjectsProps={lib:Lib,change:(l:Lib)=>void,open:()=>void,close:()=>void}
export function Projects({lib,change,open,close}:ProjectsProps){
 function add(p?:Project){
 const project:Project=p?{...p,title:(p.title||'Untitled website')+' copy',id:uid()}:{id:uid(),title:'',goal:'',requirements:'',takes:[]}
 change({...lib,projects:[project,...lib.projects],active:project.id});open()
 }
 function remove(p:Project){if(!confirm('Delete this brief? Its references will stay in your library.'))return
 const projects=lib.projects.filter(a=>a.id!==p.id)
 change({...lib,projects,active:lib.active===p.id?projects[0].id:lib.active})}
 return <Shell title="Project briefs" close={close} foot={<button className="solid" onClick={()=>add()}><Plus/>New brief</button>}>
 <p className="hint">Choose a brief to collect sites for it. Duplicate one to try a different direction.</p>
 {lib.projects.map(p=><div className="projectRow" key={p.id}><button onClick={()=>{change({...lib,active:p.id});open()}}><strong>{p.title||p.takes.slice(0,2).map(t=>lib.items.find(s=>s.id===t.id)?.name).join(' × ')||'Untitled website'}</strong><small>{p.id===lib.active?'Active · ':''}{p.takes.length} selected</small></button><button aria-label="Duplicate brief" title="Duplicate brief" onClick={()=>add(p)}><Copy/></button><button className="warn" aria-label="Delete brief" onClick={()=>remove(p)} disabled={lib.projects.length===1}><Trash2/></button></div>)}
 </Shell>
}
