"use client"
import React,{useState,useEffect,useMemo,useRef,useLayoutEffect} from 'react'
import {Blend,Aperture,Plus,X,Layers,Search,SlidersHorizontal,ChevronDown,ChevronLeft,ChevronRight,Check,Orbit,LayoutGrid,GalleryThumbnails,List,Bookmark,FolderOpen,MoreHorizontal,Download,Upload,Settings2,CloudOff,CloudCheck,LoaderCircle} from 'lucide-react'
import {Gallery,Mark,Cover} from './gallery'
import {validateMix} from './design'
import {MixWorkspace,canResumeSolo} from './compose/mix'
import {Opening,seenKey} from './opening'
import {Detail} from './detail'
import {Editor,Brief,Projects,Shell} from './panels'
import {Site,Lib,Take,Project,initial,withEdition,topics,ideas,groups,hues,modes,clean,uid,blobOut,number} from './model'
const icons=[Orbit,LayoutGrid,GalleryThumbnails,List]
const offlineKey='motif-library-v1'
async function localDB(data?:Lib):Promise<Lib|undefined>{
 return new Promise((ok,no)=>{let db=indexedDB.open('motif',1)
 db.onupgradeneeded=()=>db.result.createObjectStore('library')
 db.onerror=()=>no(db.error);db.onsuccess=()=>{const t=db.result.transaction('library',data?'readwrite':'readonly'),st=t.objectStore('library'),req=data?st.put(data,offlineKey):st.get(offlineKey)
 t.oncomplete=()=>{db.result.close();ok(data||req.result)};t.onabort=()=>no(t.error)}})
}
// Keep the underlying gallery mounted with its camera and trail intact.
// Slider changes do not require reconciling hundreds of hidden wall tiles.
const GalleryLayer=React.memo(function GalleryLayer({children}:{children:React.ReactNode,covered:boolean}){
 return <div className="viewport">{children}</div>
},(a,b)=>a.covered&&b.covered)
export default function Home(){
 const [lib,setLib]=useState<Lib>(initial),[state,status]=useState('Opening'),[mode,view]=useState('Wall'),[group,setGroup]=useState('Websites')
 const [drawer,panel]=useState(''),[menu,pop]=useState(''),[query,search]=useState(''),[filter,filterBy]=useState(''),[mood,effect]=useState(''),[selOnly,selectedOnly]=useState(false)
 const [id,focusId]=useState(''),[toast,flash]=useState(''),[ready,enable]=useState(false)
 const [classic,showClassic]=useState(false)
 const [atlasEntry,enter]=useState({site:'',iteration:0})
 function openAtlas(s:Site){
  clear('Websites')
  enter(prev=>({site:s.id,iteration:prev.iteration+1}))
  view('Atlas')
 }
 const [home,setHome]=useState(0)
 const [intro,setIntro]=useState(false)
 useLayoutEffect(()=>{
  try{
   if(new URLSearchParams(location.search).has('atlas')&&!location.search.includes('mix=')){view('Atlas');return}
   if(!location.search.includes('mix=')&&!localStorage.getItem(seenKey)&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    localStorage.setItem(seenKey,'1')
    setIntro(true)
   }
  }catch{}
 },[])
 function replay(){dismiss();view('Wall');setIntro(true)}
 const subset=useRef<Site[]|null>(null),source=useRef<HTMLElement|null>(null),timer=useRef<any>(null),file=useRef<HTMLInputElement>(null)
 const uploads=useRef(new Map<string,string>()),delay=useRef<any>(null)
 async function upload(lib:Lib){
 let items:Site[]=[]
 for(const s of lib.items){
 if(!s.cover.startsWith('data:')){items.push(s);continue}
 let cover=uploads.current.get(s.cover)
 if(!cover){
 const res=await fetch('/api/image',{method:'POST',headers:{'x-motif':'save'},body:await (await fetch(s.cover)).blob()})
 if(!res.ok)throw Error('Preview upload failed. Open settings to retry.')
 cover=(await res.json() as {cover:string}).cover
 uploads.current.set(s.cover,cover)
 }
 items.push({...s,cover})
 }
 return {...lib,items}
 }
 const sync=useRef({revision:'',device:false,saving:false,blocked:false,queued:null as Lib|null})
 const active=lib.projects.find(p=>p.id===lib.active)!,ids=active.takes.map(t=>t.id),site=lib.items.find(s=>s.id===id)
 function notify(t:string){clearTimeout(timer.current);flash(t);timer.current=setTimeout(()=>flash(''),2900)}
 useEffect(()=>{
 let alive=true
 async function load(){
 try{
 const resp=await fetch('/api/library',{cache:'no-store'});if(!resp.ok)throw Error()
 const body=await resp.json() as {device?:boolean,data?:Lib,revision?:string},data=body.device?await localDB():body.data
 if(!alive)return
 if(data)setLib(withEdition(clean(data)))
 sync.current.revision=body.revision||'';sync.current.device=!!body.device
 status(body.device?'On this device':'Synced');enable(true)
 }catch{if(alive){status('Could not load');notify('Library unavailable. Reload before editing.')}}}
 load();let check=(e:BeforeUnloadEvent)=>{if(sync.current.queued||sync.current.saving){e.preventDefault();e.returnValue=true}};window.addEventListener('beforeunload',check)
 return()=>{alive=false;window.removeEventListener('beforeunload',check)}
 },[])
 async function send(){
 const st=sync.current;if(st.saving||st.blocked)return
 st.saving=true;status('Saving')
 try{while(st.queued){
 const data:Lib=st.queued;st.queued=null
 try{if(st.device)await localDB(data)
 else{const stored=await upload(data);const r=await fetch('/api/library',{method:'PUT',headers:{'Content-Type':'application/json','x-motif':'save'},body:JSON.stringify({data:stored,revision:st.revision})})
 if(r.status===409){st.blocked=true;throw Error('Another tab saved changes. Back up your edits, then reload.')}
 if(!r.ok)throw Error(r.status===413?'Backup too large. Remove an image.':'Could not save. Open settings to retry.')
 const result=await r.json() as {revision:string};st.revision=result.revision}
 }catch(e){st.queued=st.queued||data;throw e}}
 status(st.device?'On this device':'Synced')
 }catch(e:any){status('Not saved');notify(e.message)}finally{st.saving=false}
 }
 function change(next:Lib,typing=false){if(!ready){notify('Wait for the library to connect.');return}setLib(next);sync.current.queued=next;clearTimeout(delay.current);if(typing){status("Saving");delay.current=setTimeout(send,390)}else send()}
 function update(next:Project){
 if(next.edition&&next.edition!==active.edition&&active.takes.length&&
   (active.takes.length!==next.takes.length||active.takes.some((t,i)=>t.id!==next.takes[i].id))){
  const created={...next,id:uid(),title:next.takes.map(t=>lib.items.find(s=>s.id===t.id)?.name).join(' × '),goal:'',requirements:'',composition:undefined,mix:{weights:next.mix?.weights}}
  change({...lib,projects:[created,...lib.projects],active:created.id});return
 }
 change({...lib,projects:lib.projects.map(p=>p.id===next.id?next:p)},active.takes.length===next.takes.length)}
 function inGroup(s:Site,g:string){return g==='Websites'||s.group===g||(g==='Awwwards'&&!!s.source?.includes('awwwards.com/sites/'))}
 const filtered=useMemo(()=>{
 const key=query.trim().toLowerCase()
 return lib.items.filter(s=>(selOnly?ids.includes(s.id):inGroup(s,group))&&(!filter||[s.topic,s.also].includes(filter))&&(!mood||s.idea===mood)&&(!key||[s.name,s.url,s.why,s.use,s.topic,s.method,s.idea,s.also].join(' ').toLowerCase().includes(key)))
 },[query,lib.items,selOnly,group,filter,mood,selOnly?ids.join('.'):''])
 function toggle(s:Site){
 let has=ids.includes(s.id)
 update({...active,takes:has?active.takes.filter(t=>t.id!==s.id):[...active.takes,{id:s.id,role:s.topic,notes:s.use}]})
 }
 useEffect(()=>{
  if(!ready)return
  const route=new URLSearchParams(location.search).get('mix')
  if(route==='compose'||route==='pair'){overlay('mix');return}
  if(route!=='type')return
  try{
   const saved=sessionStorage.getItem('motif-type-bridge')
   if(saved){
    const style=JSON.parse(saved)
    validateMix(style)
    update({...active,mix:{...active.mix,...style}})
    sessionStorage.removeItem('motif-type-bridge')
    overlay('mix');showClassic(true)
   }
   history.replaceState(history.state,'','/')
  }catch{notify('Could not load the type sample')}
 },[ready])
 function openPairs(){
  history.replaceState(history.state,'','/?mix=pair')
  overlay('mix')
 }
 function pair(a:Site,b?:Site,...others:Site[]){
  if(!ready){notify('Wait for the library to connect.');return}
  if(a.id===b?.id)return
  const picked=b?[a,b,...others]:[a]
  const prev=lib.projects.find(p=>p.takes.length===picked.length&&p.takes.every((t,i)=>t.id===picked[i].id)&&(b||canResumeSolo(p,a.id)))
  const project=prev||{id:uid(),title:'',goal:'',requirements:'',takes:picked.map(s=>({id:s.id,role:s.topic,notes:s.use}))}
  if(project!==active)change({...lib,projects:prev?lib.projects:[project,...lib.projects],active:project.id})
  if(!b){
   history.replaceState(history.state,'','/?mix=compose')
   overlay('mix')
  }else if(others.length)overlay('mix')
  else openPairs()
  if(!prev)notify(picked.length===2?'Pair saved in a new brief':'Selection saved in a new brief')
 }
 function show(s:Site,el?:HTMLElement,scope?:Site[]){
  if(drawer!=='detail'||el)subset.current=scope||null
  source.current=el||null;focusId(s.id);panel('detail')
 }
 function releaseMix(){
  showClassic(false)
  if(['pair','compose'].includes(new URLSearchParams(location.search).get('mix')||''))history.replaceState(history.state,'','/')
 }
 function dismiss(){if(drawer==='mix')releaseMix();panel('');pop('')}
 function clear(g:string){filterBy('');effect('');search('');selectedOnly(false);setGroup(g);dismiss()}
 function overlay(s:string){if(drawer==='mix'&&s!=='mix')releaseMix();pop('');panel(s)}
 function toggleMenu(s:string){pop(s===menu?'':s)}
 async function backup(){
 try{
 const items=[]
 for(const s of lib.items){
 if(!s.cover.startsWith('/api/image?')){items.push(s);continue}
 const res=await fetch(s.cover)
 if(!res.ok)throw Error()
 const b=await res.blob()
 const cover=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(reader.error);reader.readAsDataURL(b)})
 items.push({...s,cover})
 }
 blobOut(new Blob([JSON.stringify({...lib,items})],{type:'application/json'}),'Motif-backup.json')
 }catch{notify('Could not download every image. Retry the backup.')}
 }
 async function restore(f?:File){
 if(!f)return
 try{if(f.size>220e6)throw Error('This file is too large.');let data=clean(JSON.parse(await f.text()))
 if(confirm('Replace the current library and project briefs with this backup?')){change(withEdition(data,true));clear('Websites');notify('Library restored.')}}
 catch{notify('Choose a valid Motif backup file.')}
 }
 function storeSite(s:Site){const exists=lib.items.some(o=>o.id===s.id)
 const items=exists?lib.items.map(o=>o.id===s.id?s:o):[s,...lib.items]
 change({...lib,items});clear(s.group);show(s);notify(s.analysis?.via==='Estimated'?'Saved with an estimated layout. Add a screenshot to refine it.':exists?'Reference updated':'Saved in Added')}
 function remove(s:Site){change({...lib,items:lib.items.filter(o=>o.id!==s.id),projects:lib.projects.map(p=>({...p,takes:p.takes.filter(t=>t.id!==s.id)}))});dismiss();notify('Reference removed')}
 useEffect(()=>{
 function key(e:KeyboardEvent){
 if(document.querySelector("dialog[open]"))return
 if(e.key==='Escape'){pop('');if(menu==='search')search('');return}
 if(drawer||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName))return
 if(e.key==='/'){e.preventDefault();pop('search')}
 if(e.key==='m')openPairs()
 if(e.key==='b')overlay('brief')
 if(e.key==='a'){focusId('');overlay('edit')}
 if(['1','2','3','4'].includes(e.key)){view(modes[Number(e.key)-1]);pop('')}
 }
 document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key)
 },[drawer,menu])
 const goMode=(s:string)=>{view(s);pop('')}
 const got=filter||mood||query||selOnly
 const prefs=<><div className="part"><span>Saved on</span><strong>{state==='On this device'?'This browser':state==='Synced'?'Personal cloud':state}</strong></div>
 {(state==='Not saved'||state==='Could not load')&&<button className="outlined" onClick={()=>state==='Could not load'||sync.current.blocked?location.reload():send()}>{sync.current.blocked?'Reload library':'Retry'}</button>}
 <div className="stackLinks"><button onClick={backup}><Download/>Download backup</button><button onClick={()=>file.current?.click()}><Upload/>Restore backup</button></div>
 <button className="entry replay" onClick={replay}><Orbit/>Replay intro</button>
 <h3>Keyboard shortcuts</h3>{[['Change view','1 – 4'],['Pan the Wall','Arrows'],['Zoom the Wall','+ / −'],['Bird’s-eye view','O'],['Reset the Wall','0'],['Search','/'],['Add site','A'],['Design mix','M'],['Open brief','B'],['Close panel','Esc']].map(([s,v])=><div className="part" key={s}>{s}<kbd>{v}</kbd></div>)}
 <div className="about">Motif is a personal web design library. Start with a site in Atlas, explore similar and contrasting designs, then compare two references or take them into Mix. Pick elements from different sites, then write a brief for your next project.<br/><br/>Map inspired by <a target="_blank" rel="noreferrer" href="https://www.instagram.com/reel/Dee4c-QgT1g/">Modern Art Direction</a>. Visuals link back to their creators.</div></>
 return <main className={'app '+mode.toLowerCase()+'Mode'}>
 <header className="topbar">
 <button className="wordmark" aria-label="Motif home" onClick={()=>{clear('Websites');goMode('Wall');setHome(k=>k+1)}}><Mark/>Motif</button>
 <div className="topMid">
 <button className="smallAction" onClick={()=>toggleMenu('group')}>{group}<ChevronDown size={16}/></button>
 <a className="typeLink" href="/type">Type</a>
 <i className="vr"/>
 <button className="bare" title="Search (/)" aria-label="Search websites" onClick={()=>toggleMenu('search')}><Search/></button>
 {(mode!=='Atlas'||filter||mood)&&<button className={'bare '+(filter||mood?'has':'')} title="Filters" aria-label="Filter websites" onClick={()=>toggleMenu('filter')}><SlidersHorizontal/></button>}</div>
 <div className="topRight">
 <button className="outlined addBtn" aria-label="Add site" onClick={()=>{focusId('');overlay('edit')}}><Plus/><span>Add site</span></button>
 <button className={'outlined mixBtn'+(ids.length>=2?' ready':'')} aria-label="Mix designs" title="Mix designs (M)" onClick={openPairs}><Blend/><span>Mix</span></button>
 <button className="solid" aria-label={'Open brief, '+ids.length+' selected'} onClick={()=>overlay('brief')}><span>Brief</span><b className={ids.length?'alive':''}>{ids.length}</b></button>
 <button className="bare options" aria-label="Library menu" onClick={()=>toggleMenu('more')}><MoreHorizontal/>{state==='Not saved'||state==='Could not load'?<i/>:null}</button></div>
 </header>
 {menu&&<><div className="stopMenu" onClick={()=>pop('')}/><div className={'fly '+menu}>
 {menu==='group'&&<><h4>Collection</h4>{groups.map(g=><button key={g} className="entry" onClick={()=>clear(g)}><span>{g}</span>{group===g&&<Check/>}<small>{lib.items.filter(s=>inGroup(s,g)).length}</small></button>)}<hr/><button className="entry" onClick={()=>overlay('projects')}><FolderOpen/>Project briefs</button></>}
 {menu==='more'&&<><button className="entry" onClick={()=>overlay('projects')}><FolderOpen/>Project briefs</button><button className="entry" onClick={replay}><Orbit/>Replay intro</button><button className="entry" onClick={()=>overlay('settings')}><Settings2/>Library settings</button><hr/><div className="saveStatus">{state==='Synced'?<CloudCheck/>:state==='Saving'?<LoaderCircle/>:<CloudOff/>}{state}</div></>}
 {menu==='search'&&<><div className="searchbar"><Search/><input autoFocus placeholder={'Search '+group.toLowerCase()} value={query} onChange={e=>search(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')pop('')}}/><button onClick={()=>{search('');pop('')}}><X/></button></div>
 <div className="matches">{filtered.slice(0,6).map(s=><button className="entry" key={s.id} onClick={()=>{pop('');show(s)}}><span className="thumb"><Cover s={s}/></span>{s.name}<small>{s.topic}</small></button>)}{!filtered.length&&<button className="entry" onClick={()=>{setGroup('Websites');filterBy('');effect('');selectedOnly(false)}}>Search all collections</button>}</div></>}
 {menu==='filter'&&<><h4>Technique</h4><div className="tokens">{topics.map((t,i)=><button className={filter===t?'checked':''} onClick={()=>filterBy(filter===t?'':t)} key={t}><i style={{background:hues[i]}}/>{t}</button>)}</div><h4>What should it convey?</h4><div className="tokens">{ideas.map(t=><button key={t} className={mood===t?'checked':''} onClick={()=>effect(mood===t?'':t)}>{t}</button>)}</div><hr/>
 <label className="line"><input type="checkbox" checked={selOnly} onChange={e=>selectedOnly(e.target.checked)}/>Selected for this brief</label>
 <div className="part"><button onClick={()=>clear(group)}>Clear filters</button><button className="solid" onClick={()=>pop('')}>Show {filtered.length} {filtered.length===1?'site':'sites'}</button></div></>}
 </div></>}
 {got&&<div className="filterline"><button onClick={()=>clear(group)}>{[filter,mood,query,selOnly?'Selected':''].filter(Boolean).join(' · ')} <X/></button></div>}
 <GalleryLayer covered={drawer==='mix'}><Gallery pair={pair} atlasSite={atlasEntry.site} mixing={drawer==='mix'} key={mode==='Atlas'?mode+atlasEntry.iteration:[home,mode,group,query,filter,mood,selOnly].join('/')} sites={filtered} mode={mode} selected={ids} toggle={toggle} open={show} idea={t=>effect(mood===t?'':t)} topic={t=>filterBy(filter===t?'':t)} clear={()=>clear('Websites')} scope={group} shake={0}/></GalleryLayer>
 <footer className="footbar">
 {mode==='Index'&&<div className="viewCount">{filtered.length} {filtered.length===1?'site':'sites'}</div>}
 <nav aria-label="Gallery views">{modes.map((name,i)=>{const Icon=icons[i];return <button key={name} aria-pressed={mode===name} title={name+' ('+(i+1)+')'} onClick={()=>goMode(name)}><Icon/>{name}</button>})}</nav>
 {mode==='Index'&&<button className="textLink" onClick={()=>overlay('projects')}>Project briefs</button>}</footer>
 {drawer==='detail'&&site&&<Detail mix={pair} atlas={openAtlas} mode={mode} s={site} lib={lib} list={subset.current||filtered} select={toggle} close={dismiss} show={show} edit={()=>overlay('edit')} included={ids.includes(id)} filter={(topic,idea)=>{clear('Websites');filterBy(topic);effect(idea)}} source={source.current} brief={()=>overlay('brief')}/>}
 {drawer==='edit'&&<Editor site={site} items={lib.items} save={storeSite} remove={remove} close={()=>site?overlay('detail'):dismiss()} notify={notify}/>}
 {drawer==='mix'&&<MixWorkspace classic={classic} key={active.id} project={active} items={lib.items} update={update} close={dismiss} brief={()=>overlay('brief')} notify={notify}/>}
 {drawer==='brief'&&<Brief mix={()=>overlay('mix')} project={active} items={lib.items} update={update} close={dismiss} projects={()=>overlay('projects')} choose={()=>{dismiss();clear('Websites');view('Wall')}} notify={notify}/>}
 {drawer==='projects'&&<Projects lib={lib} change={change} close={dismiss} open={()=>overlay('brief')}/>}
 {drawer==='settings'&&<Shell title="Library settings" close={dismiss}>{prefs}</Shell>}
 <input ref={file} hidden type="file" accept=".json" onChange={e=>{restore(e.target.files?.[0]);e.target.value=''}}/>
 <div className="notices" role="status">{toast&&<span>{toast}</span>}{!ready&&state!=='Opening'&&<button onClick={()=>location.reload()}>Reconnect library</button>}</div>
 {intro&&<Opening done={()=>setIntro(false)}/>}
 </main>
}
