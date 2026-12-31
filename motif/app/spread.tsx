"use client"
import React,{useLayoutEffect,useRef} from 'react'
import {Design,faces} from './design'
import {Rect} from './score'
import {pose} from './lettering'
import {ArtPress} from './press'
import {Vector} from './vectors'
import frames from './frames.json'

type Source=Design['sources'][number]
const box=([left,top,width,height]:Rect)=>({left:left+'%',top:top+'%',width:width+'%',height:height+'%'})
const study=(s:Source,i:number)=>(frames as Record<string,string[]>)[s.site.id]?.[i]||s.site.cover
export function Art({d,paused,proof}:{d:Design,paused:boolean,proof:boolean}){
 return d.medium==='Print'?<ArtPress key={d.art} d={d} paused={paused} proof={proof}/>:<Vector d={d} paused={paused}/>
}
function headingLines(d:Design){
 const a=d.composition
 if(d.isStudy&&a.main.origin==='Archive')return a.main.headline.split('|')
 if(!d.isStudy&&d.title.includes(' × ')&&a.lines>=2)return d.title.split(' × ').map((s,i)=>i?'× '+s:s)
 const words=d.title.split(/\s+/)
 const n=Math.min(words.length,a.lines)
 const lines:string[]=[]
 for(let i=0;i<n;i++){
  const len=words.join(' ').length/(n-i)
  let row=words.shift()!
  while(words.length>n-i-1&&(i===n-1||Math.abs(row.length+1+words[0].length-len)<Math.abs(row.length-len)))row+=' '+words.shift()
  lines.push(row)
 }
 return lines
}
function Headline({d}:{d:Design}){
 const a=d.composition,lines=headingLines(d),vertical=a.align==='Vertical',echo=a.align==='Echo'
 const ref=useRef<SVGSVGElement>(null)
 const rows=echo?[lines.join(' '),lines.join(' ')]:lines
 const stagger=a.align==='Stagger',book=a.align==='Bookends'&&rows.length>1
 const w=vertical?a.title[3]*6.4:a.title[2]*10,h=vertical?a.title[2]*10:a.title[3]*6.4
 const mobileWidth=Math.min(94,Math.max(65,a.title[2]*1.25))
 const mobileHeight=Math.min(78,Math.max(15,a.title[3]*.78))
 const mobile={
  '--m-width':mobileWidth+'%','--m-height':mobileHeight+'%',
  '--m-top':Math.max(13,Math.min(93-mobileHeight,a.title[1]+(a.title[3]-mobileHeight)/2))+'%',
  '--m-left':Math.max(3,Math.min(97-mobileWidth,a.title[0]+(a.title[2]-mobileWidth)/2))+'%'
 }
 const scale=d.scale/(d.adaptive?Math.round(d.sources.reduce((s,x,i)=>s+d.shares[i]*x.profile[4],0)):100)
 const textStyle={fontFamily:d.font.stack,fontStyle:d.font.style,fontWeight:d.font.weight,letterSpacing:d.tracking/1000+'em'}
 // Measure each actual face once, then set the painted size in SVG units.
 // The source boxes, rather than string heuristics, place the baselines.
 useLayoutEffect(()=>{
  const group=ref.current!
  function fit(){
   const nodes=[...group.querySelectorAll('text')]
   for(const el of nodes)el.removeAttribute('textLength')
   const lengths=nodes.map(el=>el.getComputedTextLength())
   // Fit a blend to the actual loaded fonts. Scale the group as a unit so
   // italics, overhangs and very tall display faces stay clear of the caption.
   if(d.fused){
    const parent=group.querySelector('g')!
    parent.removeAttribute('transform')
    nodes.forEach((el,i)=>{
     const len=lengths[i],target=Number(el.dataset.width)
     if(len>0)el.setAttribute('textLength',String(Math.min(len*1.12,target)))
    })
    const r=parent.getBBox()
    if(!r.width||!r.height)return
    const pad=Math.max(d.frame?.masthead?h*.065:0,d.outline*.13)
    const sx=Math.min(1,(w-2*pad)/r.width),sy=Math.min(1,(h-2*pad)/r.height)
    const x=a.align==='Left'?pad:a.align==='Right'?w-r.width*sx-pad:(w-r.width*sx)/2
    const y=(h-r.height*sy)/2
    parent.setAttribute('transform','translate('+x+' '+y+') scale('+sx+' '+sy+') translate('+-r.x+' '+-r.y+')')
    return
   }
   nodes.forEach((el,i)=>{
    const len=lengths[i],target=Number(el.dataset.width)
    if(len>0)el.setAttribute('textLength',String(Math.min(len*1.32,target)))
   })
  }
  fit();document.fonts.addEventListener('loadingdone',fit)
  return ()=>document.fonts.removeEventListener('loadingdone',fit)
 },[d.title,w,h,a.align,d.face,d.secondary,d.bend,d.treatment,d.stretch,d.weight,d.tracking,d.leading,d.scale,rows.length,d.fused,d.curve,d.slant,d.outline,a.scene,d.frame?.masthead])
 return <h1 className={'spTitle'+(vertical?' upright':'')} style={{...box(a.title),...mobile}} aria-label={d.title}>
  <svg ref={ref} width="100%" height="100%" viewBox={'0 0 '+(vertical?h:w)+' '+(vertical?w:h)} preserveAspectRatio={d.fused?'xMidYMid meet':'none'} aria-hidden>
  <g transform={vertical?'translate('+h+' 0) rotate(90)':undefined}>
   {rows.map((text,i)=>{
    const last=i===rows.length-1,italic=stagger&&last&&a.scene==='Diamonds',duet=last&&i>0&&d.treatment==='Duet'&&!echo
    const alt=faces[italic?'Italic':d.secondary]
    const right=a.align==='Right'||((book||stagger)&&i%2===1)
    const left=!right&&(a.align==='Left'||book||stagger)
    const anchor=right?'end':left?'start':'middle'
    const x=right?w:left?italic&&!d.fused?w*.043:0:w/2
    const rowHeight=h/rows.length
    const narrow=book&&h/w<.4
    const max=(d.fused?stagger?.86:1:narrow?.45:stagger?(i===1?.67:.91):book?.66:.98)*w
    const rawSize=Math.max(1,Math.min(rowHeight*1.17,max/Math.max(.9,Array.from(text).length*(d.face==='Bebas'?.34:.48)))*scale)
    const size=d.fused?Math.min(rowHeight*1.08,rawSize*1.09):rawSize
    const y=h/2+(i-(rows.length-1)/2)*rowHeight*d.leading/93+size*.345
    const stroke=d.outline||d.treatment==='Outline'||(echo&&last)
    const letters=Array.from(d.treatment==='Caps'?text.toUpperCase():text)
    const curve=letters.map((_,j)=>pose(d.bend,d.curve,j,letters.length))
    return <text key={i} x={x} y={y} data-width={max*Math.min(1.04,scale)/(d.fused?Math.max(1,d.stretch/100):1)} lengthAdjust="spacingAndGlyphs" textAnchor={anchor} xmlSpace="preserve"
     style={{...textStyle,...(duet||italic?{fontFamily:alt.stack,fontStyle:alt.style,fontWeight:alt.weight}:{})}}
     fontSize={size} fill={stroke?'none':a.scene==='Letter'&&d.isStudy&&d.medium==='Source'?d.accent:'currentColor'} stroke="currentColor" strokeWidth={stroke?size*(d.outline/1000||.018):0}
     transform={'translate('+x+' '+y+') scale('+d.stretch/100+' 1) skewX('+d.slant+') translate('+-x+' '+-y+')'}
     dy={curve.map((c,k)=>(c.y-(curve[k-1]?.y||0))*size).join(' ')} rotate={curve.map(c=>c.r).join(' ')}>{letters.join('')}</text>
   })}
  </g></svg>
 </h1>
}
function Stage({d,paused,proof}:{d:Design,paused:boolean,proof:boolean}){
 const a=d.composition,auto=d.medium==='Source'&&d.solo,scene=a.scene
 const refs=d.sources.map((s,i)=>({...s,share:d.shares[i]})).filter(x=>x.share>0).sort((a,b)=>b.share-a.share)
 const dominant=refs[0],back=auto&&dominant.plan.media!==-1
 const pictures=auto&&['Pinboard','Surround','Scatter','Cards','Books','Tapes','Windows','Index','Bands'].includes(scene)
 const show=(!auto||a.hybrid>.1||(!back&&!pictures&&!['Mark','Menu','Echo','Console','Tape'].includes(scene)))
 const grid=scene==='Diamonds'&&d.solo&&auto
 return <>
  {auto&&refs.slice(0,1).map((s,i)=>s.plan.media!==-1&&<div key={s.site.id} className="spMedia" style={{...box(i===0?a.art:s.plan.art),opacity:s.share*(s.plan.media===-2?.75:.83),borderRadius:d.radius}}>
   <img src={study(s,s.plan.media)} alt="" draggable={false}/>
  </div>)}
  {pictures&&<div className={'spPlates plates'+scene} style={box(a.art)}>
   {Array.from({length:scene==='Index'?10:scene==='Bands'?3:scene==='Windows'?4:scene==='Tapes'?3:scene==='Pinboard'?22:8},(_,i)=>{
    const s=refs[i%refs.length]
    const angle=i*Math.PI/4
    return <div key={i} style={{'--i':i,'--shade':s.site.palette[i%3],left:scene==='Surround'?39+38*Math.cos(angle)+'%':undefined,top:scene==='Surround'?35+33*Math.sin(angle)+'%':undefined} as React.CSSProperties}>
     {scene==='Index'||scene==='Bands'?<span>{i%3===0?s.site.name:i%3===1?s.site.method:s.site.idea}</span>:scene==='Books'?<span>{i%2?s.site.method:s.site.name}</span>:study(s,i%3)?<img src={study(s,i%3)} alt=""/>:s.site.name}
    </div>
   })}
  </div>}
  {auto&&scene==='Letter'&&dominant.site.cover&&<div className="spMarginalia" style={{opacity:dominant.share}}><img alt="" src={dominant.site.cover}/></div>}
  {auto&&scene==='Orbit'&&<div className="spCrosses" aria-hidden>{Array.from({length:4},(_,i)=><i key={i}/>)}</div>}
  {auto&&scene==='Console'&&<div className="spConsole"><div/><i>✚</i><b>● ●</b></div>}
  {auto&&scene==='Tape'&&<div className="spTape"/>}
  {auto&&scene==='Slash'&&<div className="spSlash"/>}
  {auto&&scene==='Aperture'&&<div className="spCircle"/>}
  {show&&<div className={'spVisual'+(grid?' fixedGrid':'')} style={{...box(a.art),opacity:auto&&scene==='Letter'&&d.solo?.18:auto&&back?a.hybrid*.88:auto&&pictures?.68:auto&&scene==='Diamonds'&&!d.solo?.75:1}}>
   <Art d={d} paused={paused} proof={proof}/>
  </div>}
 </>
}
export function Spread({d,paused,proof,work,about,lean}:{d:Design,paused:boolean,proof:boolean,work:()=>void,about:()=>void,lean:(e:React.PointerEvent<HTMLDivElement>)=>void}){
 const a=d.composition
 const nav=a.nav,compact=!d.fused&&a.scene==='Diamonds',darken=a.hybrid>.22||d.medium!=='Source'
 const c=a.caption,t=a.title
 const conflict=c[0]<t[0]+t[2]&&c[0]+c[2]>t[0]&&c[1]<t[1]+t[3]+1&&c[1]+c[3]>t[1]
 const showCaption=d.fused?d.copy.length<=112:(!d.isStudy||a.main.origin!=='Archive')&&!conflict&&nav!=='Dock'&&c[2]>=32&&c[3]>=10&&d.copy.length<120
 return <><div className={'spHero scene'+a.scene+' nav'+nav+(d.fused?' fused typeAt'+d.frame?.side+' align'+a.align+(d.frame?.masthead?' masthead':''):darken?' mixed':'')+(d.medium==='Source'?' original':'')} onPointerMove={lean} onPointerLeave={e=>{e.currentTarget.style.removeProperty('--tx');e.currentTarget.style.removeProperty('--ty')}}>
  <Stage d={d} paused={paused} proof={proof}/>
  <Headline d={d}/>
  {nav!=='Bare'&&<nav className="spNav" style={{marginInline:d.space+'%'}}>
   <strong>{d.fused&&<svg viewBox="0 0 36 36" aria-hidden>{Array.from({length:Math.min(10,d.folds+3)},(_,j)=><ellipse key={j} cx="18" cy="18" rx="7" ry="16.5" fill="none" stroke="currentColor" strokeWidth="1.4" transform={'rotate('+180*j/Math.min(10,d.folds+3)+' 18 18)'}/>)}</svg>}{d.brand}</strong>
   <button onClick={work}>{a.section}</button>
   <span>{compact?'+':'/'}</span>
   <button onClick={about}>{compact?'Websites':'Studio'}</button>
  </nav>}
  {showCaption&&<div className="spCaption" style={box(c)}><p>{d.copy}</p><button onClick={work}>{d.fused?'View '+a.section.toLowerCase():'View work'}</button></div>}
  {nav==='Bare'&&<button className="spOpen" aria-label="View work" onClick={work}/>}
 </div>
 {(!d.isStudy||a.main.origin!=='Archive')&&<p className={'spBelow'+(showCaption?' phoneOnly':'')}>{d.copy}</p>}
 </>
}
