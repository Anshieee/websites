import React,{useId} from 'react'
import type {Design} from './design'
import {identity} from './direction'

const repeat=(n:number,fn:(i:number,t:number)=>React.ReactNode)=>Array.from({length:n},(_,i)=><React.Fragment key={i}>{fn(i,i/(n-1))}</React.Fragment>)
const {sin,cos,PI}=Math
// A separate drawing for each reference. Every plate is constructed at
// render time, including in the work browser. Variation moves the geometry.
export function Relief({d,at,index=0,negative=false,stretch=false}:{d:Design,at:number,index?:number,negative?:boolean,stretch?:boolean}){
 const id=useId().replace(/[^a-zA-Z0-9]/g,'')+'r'
 const src=d.sources[at],n=identity(src),ink=negative?d.bg:d.ink,paper=negative?d.ink:d.bg
 const accent=negative?d.alt:d.accent,alt=negative?d.accent:d.alt
 const x=d.shares[at],k=x+index*.17+(d.warp-50)/92,u=k*4,h=d.folds+4
 const grad='url(#'+id+'a)',metal='url(#'+id+'m)',ball='url(#'+id+'b)'
 const palette=[ink,accent,alt,paper,grad,metal],pick=(i:number)=>palette[(i+index)%6]
 const rot=(angle:number)=>'rotate('+angle+' 50 50)'
 const line=(points:string,color=ink,width=.4)=><path fill="none" stroke={color} strokeWidth={width} d={points}/>
 const arc=(i:number,t:number)=><ellipse cx={50} cy={50} rx={46-t*12} ry={12+sin(i+u)*6} transform={rot(180*t+u*12)} fill="none" stroke={i%3?ink:accent} strokeWidth={.45}/>
 function draw(){
 switch(n){
 case 1:return repeat(19,(i,t)=><rect x={36+10*cos(i+u)} y={3} width="28" height="43" rx="1" fill={i%2?grad:pick(i)} stroke={ink} strokeWidth=".25" transform={rot(t*337+u*19)}/>)
 case 2:return <>{repeat(6,(i,t)=><path fill={i%2?grad:ink} transform={'translate('+i*8+' '+i*(6+sin(u))+')'} d="M0 28 27 9 59 23 33 42Z"/>)}<path fill={paper} d="M40 58 68 40 99 54 72 74Z"/>{line("M5 56 32 36 95 65 68 87Z",accent,.65)}</>
 case 3:return <>{repeat(12,(i,t)=><ellipse fill="none" stroke={metal} strokeWidth={6} transform={rot(32+u*6)} cx="50" cy={17+t*66} rx={21+5*sin(i*.52+u)} ry={11}/>)}</>
 case 4:return repeat(6,(i,t)=><g transform={'translate(0 '+(68-t*(41+k*18))+')'}><path fill={i===4?accent:grad} d="M6 14 48 0 94 14 52 30Z"/><path fill={i%2?ink:alt} d="M6 14 52 30 94 14V18L52 34 6 18Z"/>{line("M22 14 48 5 77 14 52 24Z",paper,.45)}</g>)
 case 5:return <><circle fill={accent} cx={62+sin(u)*12} cy={23} r={11}/>{repeat(16,(i,t)=>line('M-2 '+(53+37*t)+' Q18 '+(10+i*4)+' 39 '+(55+14*t)+' T71 '+(54+i*2.4)+' T102 '+(64+i*2),i%3?ink:accent,.43))}{repeat(6,(i,t)=>line('M'+(18+t*26)+' 68v-'+(19+8*sin(u+i))+'m-4 4 4 3 7-6'))}</>
 case 6:return <>{repeat(9,(i,t)=><rect fill="none" stroke={i===0?accent:ink} x={6+t*27} y={7+t*29} width={88-56*t} height={86-54*t} strokeWidth={1.9-t*1.5} transform={rot(u*8*t)}/>)}<circle fill={ball} cx={54} cy={50} r={15}/></>
 case 7:return repeat(16,(i,t)=><g transform={'translate('+(i%4*22+6+4*sin(u+i))+' '+(Math.floor(i/4)*23+7+5*cos(i*3+u))+') rotate('+(11*cos(i*2+u))+')'}><rect width="16" height="20" fill={pick(i)} stroke={ink} strokeWidth=".25"/><circle r={4+sin(i)} cx="8" cy="9" fill={i%2?paper:ink}/>{line('M2 17h11',i%2?paper:ink)}</g>)
 case 8:return repeat(11,(i,t)=><g><rect x="1" y={i*9} width="98" height=".5"/>{repeat(6,j=><rect x={j*16+2} y={i*9+1.3} width={14} height="6.5" fill={sin(i*.83+j*2+u)>0?ink:j%3?paper:accent}/>)}</g>)
 case 9:return <><rect width="100" height="100" fill={grad}/><circle cx={61+sin(u)*20} cy="36" r="14" fill={paper}/>{repeat(5,(i,t)=><path d={'M0 '+(40+11*i)+' 17 '+(17+15*i)+' 36 '+(48+10*i)+' 70 '+(29+15*i)+' 100 '+(42+i*8)+'V101H0Z'} fill={i%2?alt:ink} opacity={.29+t*.55}/>)}{repeat(12,(i,t)=><rect x={8*i} y={70+sin(i+u)*6} width="6" height="11" fill={paper} opacity=".68"/>)}</>
 case 10:return <>{repeat(37,(i,t)=><ellipse transform={rot(i*137.5)} cx="50" cy={50-t*34} rx={13+sin(i+u)*7} ry="13" fill={i%3?grad:alt} opacity={.18+.21*t}/>)}{line("M51 96 Q47 61 52 32 M50 69 31 46 M50 55 72 35 M50 80 70 64",ink,1.1)}</>
 case 11:return <path stroke={paper} strokeWidth=".65" fill={grad} d="M3 31 48 8 97 29V70L51 95 3 72Z M3 31 51 53 97 29 M51 53V95 M48 9V49L4 72 M48 49 97 70 M22 62V30L48 42V79 M65 86V55L83 45V78 M38 42V71"/>
 case 12:return repeat(9,(i,t)=><text style={{fontFamily:'InterTight',fontWeight:900,fontSize:54,letterSpacing:'-.055em'}} fill={i===4?ink:'none'} stroke={i%2?ink:accent} strokeWidth=".36" textAnchor="middle" x={50+sin(t*4+u)*4} y={40+t*60}>{d.brand.slice(0,2).toUpperCase()}</text>)
 case 13:return <>{repeat(19,(i,t)=><path d={'M'+i*5.3+' 0q'+(sin(u+i)*9)+' 40 0 100h5.5V0Z'} fill={i%2?grad:metal} opacity={.42+sin(i*3+u)*.21}/>)}<text style={{font:'italic 100px News,serif'}} fill={ink} x="49" y="84" textAnchor="middle">æ</text></>
 case 14:return <path fill={ink} transform={rot(u*8)} fillRule="evenodd" d="M50 0 62 35H100L69 57 81 95 50 72 19 95 31 57 0 35H38ZM50 37 64 49 59 65H41L36 49Z"/>
 case 15:return <FoldedLoop d={d} at={at} index={index}/>
 case 16:return <>{repeat(2,i=><g transform={i?'translate(0 100) scale(1 -1)':''} opacity={i?.53:1}><path d="M9 48 33 10 72 5 91 34 70 49Z" fill={metal}/><path d="M9 48 49 21 72 5 70 49Z" fill={grad}/></g>)}{repeat(14,(i,t)=>line('M0 '+(51+i*3.6)+'q19 '+(sin(u+i)*7)+' 49 0T100 '+(51+i*3.6),paper,.3+t))}</>
 case 17:return <g transform={rot(10*sin(u))}><rect x="18" y="5" width="64" height="90" rx="7" fill={accent} stroke={ink} strokeWidth="1.5"/><rect x="24" y="12" width="52" height="47" rx="4" fill={ink}/><circle cx={49+sin(u)*9} cy="35" r="12" fill={paper}/><path d="M28 74h19m-10-10v20" stroke={paper} strokeWidth="6"/><circle fill={ink} cx="59" cy="79" r="5"/><circle fill={ink} cx="72" cy="72" r="5"/>{line("M82 50h10V31h5",ink,2)}</g>
 case 18:return repeat(4,(i,t)=><g transform={'translate('+(3+i*9)+' '+(4+i*15)+')'}><rect width="68" height="46" fill={pick(i+2)} stroke={ink} strokeWidth="1"/><rect x="2" y="2" width="64" height="8" fill={paper}/><circle fill={ink} cx="61" cy="6" r="2"/>{repeat(14,(j,s)=><rect x={j*4.4+3} y={29-12*sin(j*.52+u)} width="3" height={13+12*sin(j*.52+u)} fill={i%2?paper:ink}/>)}</g>)
 case 19:return repeat(8,(i,t)=><g transform={'translate('+(i*12+2)+' 0)'}><rect y={9+sin(i+u)*6} width="11.7" height={86-sin(i+u)*6} rx="1" stroke={ink} strokeWidth=".2" fill={pick(i+2)}/><text transform="translate(4 88) rotate(-90)" fontSize="6" fill={i%2?ink:paper}>{d.brand.slice(0,14)}</text>{line('M1 24h10m-10 2h10',i%2?ink:paper)}</g>)
 case 20:return repeat(9,(i,t)=><rect x="37" y="2" width="27" height="20" fill={pick(i+1)} transform={rot(i*40+u*12)} stroke={ink} strokeWidth=".3"/>)
 case 21:return <><text x="50" y="82" textAnchor="middle" fill={accent} style={{font:'italic 91px News,serif'}}>{['&','ß','Œ','æ','ƒ','§'][index%6]}</text>{line('M10 14H90M12 85H90M28 4V93M73 4V93',accent,.5)}{repeat(4,i=><circle r="2.8" fill={accent} cx={i%2?28:73} cy={i<2?14:85}/>)}</>
 case 22:return <>{repeat(13,(i,t)=><path d={'M'+(i*9-7)+' 25 50 57 '+(103-i*9)+' 98'} stroke={ink} fill="none" strokeWidth=".5"/>)}{repeat(8,(i,t)=><path transform={'translate('+(i%4*22)+' '+(i<4?3:40)+')'} fill={i%2?grad:alt} d="M2 18 12 12 23 17V42L12 48 2 43Z M2 18 12 23 23 17 M12 23V48" stroke={ink} strokeWidth=".35"/>)}</>
 case 23:return <>{repeat(8,(i,t)=><path d={'M-10 100V'+(59+i*5)+' L'+(25+20*sin(i+u))+' '+(8+i*10)+' 50 '+(43+i*7)+' 72 '+(12+i*10)+' 110 '+(59+i*4)+'V100Z'} fill={i%2?grad:ink} opacity={.18+t*.69}/>)}<circle cx="52" cy="51" r="23" fill={ball}/></>
 case 24:return <g transform={rot(-19+u*6)}><rect x="5" y="19" width="90" height="62" rx="3" fill={metal}/><circle cx="35" cy="50" r="25" fill={paper}/><circle cx="35" cy="50" r="20" fill={metal}/><circle cx="35" cy="50" r="6" fill={ink}/>{repeat(5,i=><g><rect x="65" y={29+9*i} width="24" height="5" fill={ink}/><rect x={74+8*sin(i*2+u)} y={27+9*i} width="6" height="9" rx="1" fill={accent}/></g>)}</g>
 case 25:return <>{repeat(12,(i,t)=><path d={'M'+(t*46)+' '+(t*40)+'h'+(100-t*92)+'v'+(100-t*80)+'H'+(t*46)+'Z'} stroke={i%2?grad:ink} strokeWidth="1" fill="none"/>)}<path fill={grad} d="M0 100 46 54H54L100 100Z"/>{repeat(11,(i,t)=>line('M0 '+(56+t*t*42)+'h100',paper,.16+t*.55))}</>
 case 26:return repeat(7,(i,t)=><path d={'M'+(i*15-20)+' 85  '+(i*15+9)+' 2H'+(i*15+21)+'L'+(i*15-9)+' 98Z'} fill={i===3?alt:i%2?ink:accent} transform={rot(sin(u)*11)}/>)
 case 27:return <g transform={rot(30*sin(u))}><path fill={grad} d="M9 49V70C9 106 91 106 91 70V49Z"/><ellipse fill={accent} rx="41" ry="29" cx="50" cy="46"/><ellipse fill={ink} rx="23" ry="16" cx="50" cy="46"/><ellipse fill={paper} rx="21" ry="11" cx="50" cy="50"/><path fill={ink} d="M9 54 91 91 98 72 48 60Z"/></g>
 case 28:return repeat(7,(i,t)=><g transform={'translate('+(13+i*11)+' '+(34+12*sin(i*4+u))+') rotate('+(20*sin(i+u))+')'}><rect x="-11" y="-12" width="22" height="48" stroke={ink} strokeWidth=".3" fill={pick(i)}/><circle fill={ball} r="9" cy="10"/><circle fill={ink} stroke={paper} r="1.7" cy="-10"/></g>)
 case 29:return <><path d="M10 94V39A40 36 0 0 1 90 39V94Z" fill={grad}/>{repeat(8,i=>line('M'+(24+i*8)+' 22V94',paper,.55))}<circle fill={ink} cx={50+sin(u)*17} cy="63" r="14"/><path d="M0 94H100V98H0Z" fill={accent}/></>
 case 30:return repeat(3,(i,t)=><g transform={'translate('+(5+i*10)+' '+(5+i*24)+') rotate('+(8*cos(i+u))+' 35 22)'}><rect width="69" height="42" rx="3" fill={i===2?accent:grad} stroke={ink} strokeWidth="1"/><rect x="5" y="6" width="59" height="25" rx="3" fill={paper}/><rect x="15" y="12" width="39" height="14" rx="7" fill={ink}/><circle fill={paper} cx="22" cy="19" r="4"/><circle fill={paper} cx="47" cy="19" r="4"/></g>)
 case 31:return repeat(78,(i,t)=><circle cx={50+Math.sqrt(t)*43*sin(i*2.4+u)} cy={50+Math.sqrt(t)*41*cos(i*2.4+u)} r={1.5+(1-t)*5+sin(u+i)*1.2} fill={ball}/>)
 case 32:return repeat(8,(i,t)=><path d={'M0 '+(i*12)+'q30 '+(30*sin(i+u))+' 52 0T100 '+(i*12)+'v20H0Z'} fill={pick(i+1)}/>)
 case 33:return <><path fill={grad} d="M7 16 90 2V84L7 98Z"/>{repeat(7,i=><path fill={i%2?ink:paper} opacity=".76" d={'M'+(10+i*11)+' '+(18-i*1.9)+'l7-1v70l-7 1Z'}/>)}{repeat(5,i=>line('M7 '+(31+i*15)+'l83 -14',accent,2.7))}</>
 case 34:return <>{repeat(16,(i,t)=><path transform={rot(i*22.5+u*8)} d="M50 46Q30 20 50 0L63 5Q46 12 50 46Z" fill={i%2?accent:ink}/>)}<circle cx="50" cy="50" r="26" fill={paper}/><text x="50" y="61" textAnchor="middle" style={{font:'32px LabBebas'}}>’{91+index}</text></>
 case 35:return <>{repeat(3,i=><path d={'M4 '+(32+i*7)+'C4 2 82 3 67 36S9 88 31 47 112 22 88 66 54 88 50 70 68 66 69 91'} fill="none" stroke={i===2?ink:i===0?grad:paper} strokeWidth={10-i*4} strokeLinecap="round" transform={rot(4*i+u*5)}/>)}</>
 case 36:return <>{line("M7 16C28 83 61 38 96 91M45 8Q85 51 14 88",ink,1)}{repeat(8,(i,t)=><path d="M50 50Q14 39 21 10Q55 11 50 50Z" fill={i%2?ink:grad} transform={rot(45*i+u*13)+' translate('+3*sin(i)+' 0)'}/>)}</>
 case 37:return <><circle fill={metal} cx="50" cy="50" r="49"/><circle fill={paper} cx="50" cy="50" r="45"/>{repeat(60,i=><path d={i%5?'M50 7V11':'M50 7V17'} stroke={ink} strokeWidth={i%5?.5:1.8} transform={rot(i*6)}/>)}<circle fill={grad} cx="50" cy="50" r="24"/><path d="M50 12 52 50 50 60 48 50Z" transform={rot(40+u*25)} fill={ink}/><path d="M50 22 53 50 50 57 47 50Z" transform={rot(290+u*8)} fill={ink}/>{line("M17 76 61 42",accent,1.1)}</>
 case 38:return <><rect width="100" height="100" fill={grad}/><circle fill={accent} cx={59+cos(u)*19} cy="42" r="21"/>{repeat(18,(i,t)=><path fill={i%3?ink:paper} opacity={i%3?.88:.29} d={'M'+(i*6)+' 100v-'+(32+42*Math.abs(t-.5)+sin(i*4+u)*22)+'l6 -3V100Z'}/>)}</>
 case 39:return <>{repeat(14,(i,t)=><circle cx="50" cy="50" r={46-t*22} fill="none" stroke={i%2?grad:ink} strokeWidth=".68"/>)}{repeat(6,(i,t)=><circle fill={ball} cx={50+sin(i*1.05+u)*19} cy={50+cos(i*1.05+u)*19} r="12"/>)}</>
 case 40:return repeat(4,(i,t)=><g transform={'translate('+i*22+' '+(28-14*cos(i+u))+')'}><path fill={i%2?grad:ink} d="M6 0 28 14V72L6 58Z"/><path fill={accent} d="M6 0 28 14V72Z"/></g>)
 case 41:return <g transform={rot(11*sin(u))}><path fill={metal} d="M39 52H63L69 86H84V91H16V86H33Z"/><rect x="4" y="10" width="92" height="63" rx="6" fill={metal}/><rect x="9" y="15" width="82" height="51" rx="2" fill={paper}/>{repeat(13,(i,t)=>line('M13 '+(23+3*t*10)+' Q32 '+(13+i*4)+' 50 '+(36+9*sin(i+u))+' T87 '+(27+i*2),ink,.58))}</g>
 case 42:return <><ellipse fill={grad} rx="37" ry="45" cx="50" cy="50"/><path fill={ink} d="M10 97Q11 73 39 73L40 65Q25 44 40 30C41 12 65 20 64 31L71 45 65 47Q66 62 57 61V72Q83 74 92 97Z"/>{line("M2 84Q53 19 36 65T73 49L42 82Q79 51 99 55",paper,1.25)}</>
 case 43:return <g transform={rot(9*sin(u))}><rect y="16" width="100" height="68" fill={ink}/>{repeat(12,i=><path d={'M'+(i*8+3)+' 19h5v4h-5Zm0 57h5v4h-5Z'} fill={paper}/>)}<rect x="10" y="26" width="80" height="47" fill={grad}/><circle fill={ball} r="21" cx={50+sin(u)*11} cy="50"/></g>
 case 44:return <>{repeat(5,(i,t)=><path d="M7 50Q31 13 50 27 70 13 93 50 63 87 50 77 38 87 7 50Z" transform={rot(i*36+u*7)} fill={i%2?accent:grad}/>) }<circle fill={ink} cx="50" cy="50" r="10"/></>
 case 45:return repeat(10,(i,t)=><path fill={i%2?grad:ink} d={'M'+i*10+' '+(24+15*sin(i+u))+'l9-9V'+(80+13*sin(i+u))+'l-9 9Z'}/>)
 case 46:return <>{repeat(4,(i,t)=><path fill={i%2?grad:ink} d={'M'+i*25+' 4h23v92h-23Z'}/>)}<path fill={paper} d="M0 25H100V48H0Z M0 55H100V74H0Z"/>{line('M0 16H100M0 87H100',accent,2)}</>
 case 47:return <>{repeat(5,(i,t)=><g transform={'translate('+i*6+' '+(35-i*6)+') skewY('+sin(u+i)*7+')'}><rect width="73" height="50" rx="3" fill={ink} stroke={alt} strokeWidth=".5"/><rect x="3" y="3" width="67" height="44" fill={grad}/></g>)}</>
 case 48:return repeat(6,(i,t)=><g transform={rot((i-2.5)*(9+3*sin(u)))}><rect x="21" y="12" width="58" height="75" rx="2" fill={i%2?paper:ink} stroke={ink} strokeWidth=".55"/><rect x="25" y="16" width="50" height="57" fill={grad}/><path d="M32 66 51 28 69 66Z" fill={ink}/><circle cx="42" cy="30" r="7" fill={paper}/></g>)
 default:return repeat(Math.min(50,h+src.plan.columns*4),arc)
 }
 }
 return <svg viewBox="0 0 100 100" aria-hidden="true" fill={ink} preserveAspectRatio={stretch?'none':'xMidYMid meet'} width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
 <defs>
  <linearGradient id={id+'a'} x1="0" y1="0" x2={.55+.4*sin(u)} y2="1">
   <stop stopColor={ink}/><stop offset={.29+.16*cos(u)} stopColor={accent}/><stop offset=".72" stopColor={alt}/><stop offset="1" stopColor={ink}/>
  </linearGradient>
  <linearGradient id={id+'m'} x2="1" y2=".12">
   {[ink,'#404045','#f5f5ef',alt,'#1a1919','#55565d','#fff',accent,'#18191c'].map((c,i)=><stop offset={i/8} key={i} stopColor={c}/>)}
  </linearGradient>
  <radialGradient id={id+'b'} cx=".29" cy=".23" r=".83"><stop stopColor="#fff"/><stop offset=".34" stopColor={accent}/><stop offset=".76" stopColor={alt}/><stop offset="1" stopColor="#111018"/></radialGradient>
 </defs>
 <g transform={rot(index*13+(d.tilt||0))}>{draw()}</g>
 </svg>
}
// A closed band of cut sheets. Sweep cross-sections along a tilted trefoil,
// then sort in depth so the inner and outer loops weave through one another.
function FoldedLoop({d,at,index}:{d:Design,at:number,index:number}){
 const key=useId().replace(/[^a-zA-Z0-9]/g,'')+'foil'
 const u=d.shares[at],spin=.92*u+index*.72+d.tilt*PI/180
 const rounded=d.sources.some(s=>s.site.id==='r2')?u:1
 const count=112
 const project=(t:number)=>{
  const a=t+spin,b=2*t-spin
  const x=sin(a)+1.89*sin(b),y=cos(a)-1.89*cos(b),z=-sin(3*t)
  const dip=.3+.32*sin(spin)
  return [x*13.6,(y*cos(dip)-z*sin(dip))*13.6,y*sin(dip)+z*cos(dip)]
 }
 const slices=Array.from({length:count},(_,i)=>{
  const t=i/count*2*PI
  const [x,y,z]=project(t),[xx,yy]=project(t+.012)
  const rot=Math.atan2(yy-y,xx-x)*180/PI
  const tilt=sin(t*3+spin*4+d.warp/110)
  return {x:x+50,y:y+50,z,i,rot,tilt}
 }).sort((a,b)=>a.z-b.z)
 return <g>
  <defs><linearGradient id={key} x2=".18" y2="1">
   <stop stopColor={d.ink}/><stop offset=".15" stopColor={d.accent}/><stop offset=".42" stopColor={d.alt}/><stop offset=".64" stopColor={d.bg}/><stop offset=".84" stopColor={d.accent}/><stop offset="1" stopColor={d.ink}/>
  </linearGradient></defs>
  {slices.map(({x,y,z,i,rot,tilt})=><g key={i} transform={'translate('+x+' '+y+') rotate('+rot+') skewX('+(tilt*24)+')'}>
   <rect x="-4.6" y="-11" width="9.2" height={22+tilt*3} rx={.3+rounded*4.3} fill={'url(#'+key+')'} stroke={d.ink} strokeOpacity={.34+z*.12} strokeWidth=".22"/>
   <path d="M3 -9L3 7" stroke={d.bg} strokeOpacity={.21-.14*tilt} strokeWidth=".48"/>
  </g>)}
 </g>
}
