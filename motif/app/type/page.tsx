"use client"
import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Blend,Check,Copy,FolderOpen,Pause,Play,RotateCcw,Shuffle} from 'lucide-react'
import {Mark} from '../art'
import {bends,faces} from '../design'
import {pose,letterPose} from '../lettering'
import {Outline} from './outline'
import './type.css'

const familyKeys=['Grotesk','Serif','Italic','Sans','Bodoni','Bebas','Space','Fraunces','Condensed','MonoDM','Caveat','Eczar','Jost','Oswald'] as const
type Key=typeof familyKeys[number]
const families:Record<Key,string>={Grotesk:'Inter Tight',Sans:'DM Sans',Italic:'Newsreader Italic',Serif:'Instrument Serif',Bodoni:'Bodoni Moda',Bebas:'Bebas Neue',Space:'Space Grotesk',Fraunces:'Fraunces',Condensed:'Barlow Condensed',MonoDM:'DM Mono',Caveat:'Caveat',Eczar:'Eczar',Jost:'Jost',Oswald:'Oswald'}
const variable=['Grotesk','Sans','Italic']
const defaults={weight:650,tracking:-64,stretch:100,slant:0,outline:0,curve:58,scale:100}
const controls=[
 ['weight','Weight',100,900,''],['tracking','Tracking',-100,120,'‰'],['stretch','Width',55,165,'%'],['slant','Slant',-36,36,'°'],['outline','Outline',0,65,'‰'],['curve','Bend',-100,100,'%'],['scale','Size',45,165,'%']
] as const
const schemes=[['#f9f9f6','#191917'],['#161615','#fcf9eb'],['#ff5b2b','#161615'],['#2536eb','#edff86'],['#d4f4bd','#20311d']]
const modes=['Play','Compare','Outlines']
function Word({face,text,bend,vars,animate,local}:{face:Key,text:string,bend:string,vars:typeof defaults,animate:boolean,local:string}){
 const svg=useRef<SVGSVGElement>(null),group=useRef<SVGGElement>(null)
 const {weight,tracking,stretch,slant,outline,curve,scale}=vars
 const chars=Array.from(text)
 // The viewBox is independent of Width. A wider word uses the reserved
 // space at its sides instead of triggering an equal and opposite fit.
 useLayoutEffect(()=>{
  const layer=group.current!,box=svg.current!
  const nodes=Array.from(layer.children) as SVGGElement[]
  const place=()=>{
   const widths=nodes.map(node=>(node.firstElementChild as SVGTextElement).getComputedTextLength())
   const sum=widths.reduce((a,b)=>a+b,0)+(nodes.length-1)*tracking/10
   let x=-sum/2
   nodes.forEach((node,i)=>{
    node.setAttribute('transform','translate('+(x+widths[i]/2)+' 0)')
    x+=widths[i]+tracking/10
   })
   box.setAttribute('viewBox',[-(sum+16)*.86,-111,(sum+16)*1.72,222].join(' '))
  }
  place()
  document.fonts.addEventListener('loadingdone',place)
  return ()=>document.fonts.removeEventListener('loadingdone',place)
 },[text,tracking,weight,face,local])
 useLayoutEffect(()=>{
  const parts=Array.from(group.current!.querySelectorAll('text'))
  let frame=0
  function draw(ms:number){
   const t=ms*.0017
   parts.forEach((part,i)=>{
    const {y,r,s}=pose(bend,curve,i,parts.length)
    const offset=animate?Math.sin(t-i*.77)*14:0
    part.setAttribute('transform','translate(0 '+(100*y+offset)+') rotate('+(r+(animate?Math.cos(t-i*.77)*6:0))+') scale(1 '+s+')')
   })
   if(animate)frame=requestAnimationFrame(draw)
  }
  draw(performance.now())
  return ()=>cancelAnimationFrame(frame)
 },[text,bend,curve,animate])
 return <div className="tyWord">
  <svg ref={svg} role="img" aria-label={text} width="100%" height="100%" style={{fontFamily:local||faces[face].stack,fontStyle:local?'normal':faces[face].style,fontWeight:weight,fontSize:100}}>
   <g ref={group} transform={'scale('+scale/100+') scale('+stretch/100+' 1) skewX('+slant+')'} textAnchor="middle" fill={outline?'none':'currentColor'} stroke={outline?'currentColor':'none'} strokeWidth={outline/10} strokeLinejoin="round">
    {chars.map((c,i)=><g key={i}><text y="33" xmlSpace="preserve">{c===' '?'\u00a0':c}</text></g>)}
   </g>
  </svg>
 </div>
}
export default function TypePage(){
 const [face,pick]=useState<Key>('Grotesk'),[alt,second]=useState<Key>('Serif')
 const [text,write]=useState('Elastic'),[vars,change]=useState(defaults),[bend,path]=useState<string>('Wave')
 const [mode,tab]=useState(0),[playing,play]=useState(false),[pair,target]=useState(false)
 const [bg,paper]=useState('#f9f9f6'),[fg,ink]=useState('#191917'),[local,upload]=useState(''),[notice,notify]=useState('')
 const file=useRef<HTMLInputElement>(null),timer=useRef(0)
 const sample=text||'Elastic'
 useEffect(()=>{
  try{const name=new URL(location.href).searchParams.get('face') as Key;if(familyKeys.includes(name))pick(name)}catch{}
  return ()=>clearTimeout(timer.current)
 },[])
 function say(t:string){notify(t);clearTimeout(timer.current);timer.current=window.setTimeout(()=>notify(''),3200)}
 function choose(k:Key){
  if(mode===1&&pair){second(k);return}
  upload('');pick(k)
  if(mode!==2)change({...vars,weight:faces[k].weight,tracking:Math.round(faces[k].tracking*1000)})
 }
 function shuffle(){
  const any=<T,>(arr:readonly T[])=>arr[Math.floor(Math.random()*arr.length)]
  const range=(a:number,b:number)=>Math.round(a+Math.random()*(b-a))
  const k=any(familyKeys.filter(x=>x!==face)),[a,b]=any(schemes)
  upload('');pick(k);path(any(bends.filter(b=>b!==bend)));paper(a);ink(b)
  change({...defaults,weight:range(200,850),tracking:range(-85,30),stretch:range(77,143),slant:range(-23,24),outline:Math.random()<.23?range(6,19):0,curve:range(36,98)})
 }
 async function load(f?:File){
  if(!f)return
  try{
   const family='Personal'+Date.now()
   const ff=await new FontFace(family,await f.arrayBuffer()).load()
   document.fonts.add(ff);upload(family);target(false);tab(0)
   say(f.name+' · Local preview only')
  }catch{say('Could not read that font. Try a TTF, OTF, WOFF or WOFF2 file.')}
 }
 function toMix(){
  try{
   sessionStorage.setItem('motif-type-bridge',JSON.stringify({...vars,weight:Math.min(900,vars.weight),face,secondary:alt,title:sample,bend,treatment:mode===1&&bend==='Plain'?'Duet':'Solid',bg,ink:fg}))
   location.assign('/?mix=type')
  }catch{say('Allow browser storage to send this style to Mix.')}
 }
 async function css(){
  const name=local?'YourFont':families[face].replace(' Italic','')
  const rules=['.motif-title {','  font-family: "'+name+'", sans-serif;','  font-weight: '+vars.weight+';','  font-style: '+(local?'normal':faces[face].style)+';','  font-size: '+vars.scale/100+'em;','  letter-spacing: '+vars.tracking/1000+'em;','  background: '+bg+';','  color: '+(vars.outline?'transparent':fg)+';','  -webkit-text-stroke: '+vars.outline/1000+'em '+fg+';','  transform: scaleX('+vars.stretch/100+') skewX('+vars.slant+'deg);','}']
  if(bend!=='Plain')rules.push('/* Wrap each character in a span. Use non-breaking spaces. */','.motif-title > span { display: inline-block; }',...Array.from(sample).map((_,i,a)=>'.motif-title > span:nth-child('+(i+1)+') { transform: '+letterPose(bend,vars.curve,i,a.length)+'; }'))
  try{await navigator.clipboard.writeText(rules.join('\n'));say('CSS copied')}catch{say('Allow clipboard access to copy CSS.')}
 }
 const family=(k:Key)=>local&&k===face?'Local font':families[k]
 return <main className="typeLab" style={{'--tc':fg,'--tp':bg} as React.CSSProperties} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();load(e.dataTransfer.files[0])}}>
  <header><a href="/" aria-label="Motif home"><Mark/>Motif</a><strong>Type</strong>
   <nav>{modes.map((m,i)=><button key={m} aria-pressed={mode===i} onClick={()=>{tab(i);target(false);if(i===2)upload('')}}>{m}</button>)}</nav>
   {mode!==2&&<button className="tyCss" onClick={css} aria-label="Copy CSS"><Copy/><span>Copy CSS</span></button>}
   <button className="solid" onClick={toMix} disabled={!!local} title={local?'Custom fonts stay on this page':mode===2?'Use the original typeface and weight. Export edited outlines as SVG.':'Send type and colours to your mix'}><Blend/>{mode===2?'Mix font':'Use in Mix'}</button>
  </header>
  <aside>
   <div><span>Typefaces <small>{familyKeys.length}</small></span><button aria-label="Load local font" title="Preview a local font" onClick={()=>file.current?.click()}><FolderOpen/></button></div>
   <input hidden ref={file} type="file" accept=".ttf,.otf,.woff,.woff2" onChange={e=>{load(e.target.files?.[0]);e.target.value=''}}/>
   <div className="tyList">{familyKeys.map(k=><button key={k} onClick={()=>choose(k)} aria-pressed={k===(mode===1&&pair?alt:face)&&!local} style={{fontFamily:faces[k].stack,fontStyle:faces[k].style}}>{families[k]}{variable.includes(k)&&<i title="Variable weight"/>}</button>)}</div>
  </aside>
  <section className="tyWork">
   {mode===2?<Outline key={face} face={face} weight={vars.weight} change={weight=>change({...vars,weight})}/>:<>
    <div className="tyDesk">
     <div className="tyLine">
      <input aria-label="Specimen text" maxLength={48} placeholder="Type something…" value={text} onChange={e=>write(e.target.value)}/>
      <button onClick={()=>play(!playing)} aria-label={playing?'Pause type':'Animate type'}>{playing?<Pause/>:<Play/>}</button>
      <button onClick={shuffle}><Shuffle/>Shuffle</button>
      <button onClick={()=>{change(defaults);path('Plain');paper(schemes[0][0]);ink(schemes[0][1]);play(false)}} aria-label="Reset type"><RotateCcw/></button>
     </div>
     <div className={'tyPage'+(mode===1?' compare':'')}>
      {(mode===1?[face,alt]:[face]).map((k,i)=><div key={i} className="tySpec">
       <Word face={k} text={sample} vars={vars} bend={bend} animate={playing} local={!i?local:''}/>
       <button className="tyName" disabled={!mode} aria-pressed={mode===1&&pair===!!i} onClick={()=>target(!!i)}>{mode===1&&(i?'B · ':'A · ')}{i?families[alt]:family(face)}{mode===1&&pair===!!i&&<Check/>}</button>
      </div>)}
     </div>
     <div className="tyLine tyBottom">
      {schemes.map(([a,b])=><button aria-label={'Paper '+a} key={a} className="tySwatch" style={{background:a,color:b}} onClick={()=>{paper(a);ink(b)}}>a</button>)}
      <label>Ink<input aria-label="Text colour" type="color" value={fg} onChange={e=>ink(e.target.value)}/></label>
      <label>Paper<input aria-label="Background colour" type="color" value={bg} onChange={e=>paper(e.target.value)}/></label>
     </div>
    </div>
    <div className="tyControls">
     <div className="tyPaths">{bends.map(b=><button key={b} aria-pressed={bend===b} onClick={()=>path(b)}>{b}</button>)}</div>
     <div>{controls.map(([k,n,min,max,unit])=><label key={k}>{n}<output>{vars[k]}{unit}</output>
      <input type="range" aria-label={n} min={min} max={max} value={vars[k]} onChange={e=>{if(k==='curve'&&bend==='Plain')path('Wave');change({...vars,[k]:+e.target.value})}}/></label>)}</div>
    </div>
   </>}
  </section>
  {notice&&<div role="status" className="tyToast">{notice}</div>}
 </main>
}
