import React from 'react'
import {plan} from './direction.mjs'
import frames from '../frames.json'
import type {Site} from '../model'

export type Plan=ReturnType<typeof plan>
type Props={p:Plan,n:number,x:number}
const repeat=(n:number,fn:(i:number)=>React.ReactNode)=>Array.from({length:n},(_,i)=><React.Fragment key={i}>{fn(i)}</React.Fragment>)
const {sin,cos,PI,abs}=Math
const tau=PI*2
const polar=(angle:number,r:number)=>[500+r*sin(angle),380+r*cos(angle)]
const label=(v:number)=>String(v).padStart(2,'0')
const film=(s:Site)=> (frames as Record<string,string[]>)[s.id]?.length?(frames as Record<string,string[]>)[s.id]:[s.cover]
const sheet=(s:Site,i:number)=>film(s)[i%film(s).length]||s.cover
const years=['1962','1978','1985','1994','2003','2026']
const city=['#db502c','#58599a','#d19f47','#285645','#f4c1c8','#33313a','#99aecd','#be3737']
function Pilot({p,n,x}:Props){
 const {ink,accent,alt,obj,u,paper,t}=p
 const d=x-.5,rot=360*x+n*60,angle=(u-.5)*26+7*d
 const color=(i:number)=>city[(i+n+t)%8]
 switch(obj){
 case 'terrain':{
  const rows=Array.from({length:53},(_,i)=>Array.from({length:63},(_,j)=>{
   const h=(i-26)/28,z=j/62,y=(z-.5)*2,peak=(.92+sin(i*.19+n)*.14)*Math.exp(-2.9*(h*h+y*y))
   const w=sin(8*h+z*7+3*x+n)*cos(y*5+n)+.55*sin(h*19+y*15+x*7)
   return [110+z*761+105*h,463+h*177-peak*(324+99*u+w*78)+sin(h*6+z*6+x*7)*13]
  }))
  const point=(i:number,j:number)=>rows[i][j]
  const line=(j:number)=>rows[j].join(' ')
  return <g transform={'rotate('+angle+' 500 380)'}>
   <circle cx={720-d*236} cy="171" r={68+u*40} fill={alt?ink:'#ff5429'}/>
   {repeat(52,i=><g><polygon points={line(i)+' '+Array.from({length:63},(_,j)=>point(i+1,62-j).join(',')).join(' ')} fill={alt?'#151a24':u>.5?'#163acd':'#f7f6ee'}/><polyline points={line(i)} fill="none" stroke={alt||u>.5?'#f7f6ee':'#163acd'} strokeWidth={i%5?2:4}/>{alt&&<path d={rows[i].map((a,j)=>j%2?'':'M'+a+'L'+point(i+1,j)).join('')} stroke="#eee" fill="none" opacity=".6"/>}</g>)}
  </g>
 }
 case 'maze':{
  const row=alt?13:9, unit=594/row, slot=Math.round(x*(row*row-1)),a=Math.floor(slot/row),b=a%2?row-1-slot%row:slot%row
  return <g transform={'rotate('+angle+' 500 380)'}>
   <rect x="141" y="26" width="718" height="726" rx="35" fill="#211f1d"/>
   <rect x="141" y="7" width="718" height="720" rx="35" fill={alt?'#26242b':'#ffcf31'} stroke={ink} strokeWidth="4"/>
   <g transform="translate(203 66)" stroke={alt?'#ffcf31':'#201e1e'} strokeWidth={unit*.14} fill="none">
    <rect width="594" height="594"/>{repeat(row-1,i=><path d={'M'+(i%2?unit:0)+' '+(i+1)*unit+'h'+unit*(row-1)}/>)}
    {repeat(row*row,i=><g transform={'translate('+(i%row+.5)*unit+' '+(Math.floor(i/row)+.5)*unit+')'}><circle r="3" fill={alt?'#ffcf31':'#201e1e'} stroke="none"/>{(i*13+5*n)%7===0&&<path d="M-11 0H11M0 -11V11" strokeWidth="5"/>}</g>)}
    <circle cx={(b+.5)*unit} cy={(a+.5)*unit} r={unit*.36} fill="#fa5134" strokeWidth="4"/>
   </g>
  </g>
 }
 case 'city':return <g transform={'translate(500 394) scale('+(alt?.9:1)+') translate(-500 -394)'}>
   {repeat(4,row=>repeat(6,i=>{
    const id=i+row*6,h=alt?125+80*sin(i+5*x+n)+row*20:82+u*112+abs(sin(i*5+row+n+x*4))*226
    const w=86,H=39
    return <g transform={'translate('+(426+(i-row)*w)+' '+(342+(i+row)*H-h)+')'}>
     <path d={'M0 78l86 -39v'+h+'l-86 39z'} fill={color(id)}/>
     <path d={'M0 78l-86 -39v'+h+'l86 39z'} fill={color(id)}/><path d={'M0 78l-86 -39v'+h+'l86 39z'} fill="#000" opacity=".32"/>
     <path d="M-86 39L0 0 86 39 0 78Z" fill="#f5eccd" stroke={color(id)} strokeWidth="6"/>
     {repeat(7,z=><path d={'M'+(-72+z*10)+' '+(41+z*4.5)+'l72 -33'} stroke="#a8997c"/>)}
     <g transform="matrix(1 -.454 0 1 0 7)" fill="#fff8dd"><text transform="translate(31 104) rotate(90)" fontFamily="Instrument" fontSize="32">{label(id+1)}</text>
      {[83,88,h+55].map(y=><rect key={y} x="6" y={y} width="70" height="2"/>)}</g>
    </g>
   }))}
  </g>
 case 'flap':{
  const digits=String(Math.round((x*9899+n*919+t*37)%9999)).padStart(4,'0')
  return <g transform={'rotate('+(alt?-12:angle/2)+' 500 380)'}>{repeat(alt?3:2,j=>repeat(4,i=>
   <g transform={'translate('+(18+i*244)+' '+((alt?51:80)+j*(alt?222:306))+')'}>
    <rect width="230" height={alt?211:294} rx="13" fill={j===1?'#edff47':'#141313'}/>
    <text x="115" y={alt?191:255} fontSize={alt?247:325} textAnchor="middle" fontFamily="LabBebas" fill={j===1?'#141313':'#f9f9ed'}>{j===1?(alt?'STOP':p.entries[n].toUpperCase().padEnd(4,'•'))[i]:digits[(i+j)%4]}</text>
    <path d={'M0 '+(alt?104:147)+'h230'} stroke={paper} strokeWidth="8"/>
    <rect y={alt?106:149} width="230" height={alt?104:143} fill="#525252" opacity=".19"/>
   </g>))}</g>
 }
 case 'tunnel':return <g>
  {repeat(25,i=>{
   const v=(i+1)/25,r=16+318*v*v
   return <g transform={'translate('+(500+330*d*cos(6*v+n)*(1-v)+sin(v*8+n)*70)+' '+(380+sin(6*v+6*x)*80*(1-v))+') rotate('+(v*120+rot)+')'}>
    {alt?<rect x={-r} y={-r} width={2*r} height={2*r} rx={r*.23} fill="none" stroke={i%5?'url(#chrome)':'#f45524'} strokeWidth={4+28*v}/>:<circle r={r} fill="none" stroke={i%5?'url(#chrome)':'#ffcf31'} strokeWidth={7+39*v} strokeDasharray={r*5.63+' '+r*.653}/>}
    <circle r={3+6*v} cx={r} fill={i%3?'#f23512':'#203bd0'}/>
   </g>
  })}<path d="M470 380h60M500 350v60" stroke={ink} strokeWidth="3"/></g>
 case 'eclipse':return <g>
  {repeat(11,i=><ellipse cx="500" cy="380" rx={158+i*29} ry={116+i*19} transform={'rotate('+(angle+i*2)+' 500 380)'} stroke={ink} fill="none" opacity=".45"/>)}
  <circle cx="500" cy="380" r={258-u*85} fill="url(#sun)"/>
  <circle cx={500+d*440} cy={380+sin(n)*40} r={246-u*74} fill="url(#moon)"/>
  {repeat(alt?9:3,i=><g transform={'rotate('+(rot+i*137)+' 500 380)'}><circle cx={500+(i%3)*34+270} cy="380" r={15+(i%4)*11} fill={i%3?'url(#sun)':'url(#chrome)'}/></g>)}
  <path d="M45 380h910M500 40v680" stroke={ink} strokeDasharray="2 6"/>
 </g>
 case 'silk':return <g transform={'rotate('+angle+' 500 380)'}>
  {repeat(alt?96:136,i=>{
    const a=i/(alt?96:136)*tau,r=270+sin(a*3)*61,h=sin(a+n)*r
    const shift=cos(a+6*x)*r,m=cos(a*2+5*x+n)*310
    const path=alt?'M68 '+(380+h)+' Q350 '+(380+m)+' 500 '+(380+shift*.85)+' Q713 '+(380-m)+' 932 '+(380-h):'M500 '+(377+shift)+' C'+(45+h*.23)+' '+(20-m*.6)+' '+(32+h*.3)+' '+(710-70*u)+' 500 '+(366-shift)+' C'+(968-h*.3)+' '+(112-shift*.54+u*35)+' '+(970-h*.24)+' '+(57-m*.42)+' 500 '+(377+shift)
    return <path d={path} fill="none" stroke={i%7===0?accent:'url(#thread)'} opacity=".93" strokeWidth={alt?4:2.9}/>
   })}
 </g>
 case 'disc':return <g transform={'rotate('+angle+' 500 380)'}>
  <rect x="46" y="78" width="606" height="606" fill={alt?'#2434ed':'#edff47'} stroke="#191919" strokeWidth="2"/>
  {repeat(15,i=><path d={'M56 '+(95+i*40)+'h568'} stroke={alt?'#edff47':'#141313'} strokeWidth={4+i*1.8}/>)}
  <g transform={'translate('+(557+d*212)+' 380) rotate('+rot+')'}>
   <circle r="320" fill="url(#groove)"/>{repeat(58,i=><circle r={117+i*3.38} stroke="#eee" strokeWidth={i%13?.5:2} opacity=".31" fill="none"/>)}
   <circle r="108" fill="#ffcf31"/><path d="M-106 0a106 106 0 0 1 212 0" fill="#2434ed"/>
   <text textAnchor="middle" fontFamily="Space" fontSize="64" y="-24" fill="#ffcf31">{label(n+1)}</text>
   <circle r="11" fill="#191919"/>
  </g>
  <path d="M886 75L886 398L764 543" stroke="#171717" fill="none" strokeWidth="24"/><path d="M886 75L886 398L764 543" stroke="url(#chrome)" fill="none" strokeWidth="16"/>
  <circle cx="886" cy="75" r="46" fill="url(#chrome)"/>
 </g>
 case 'holiday':return <g transform={'rotate('+angle+' 500 380)'}>
  {repeat(3,i=><g transform={'translate('+(91+75*i+d*(i-1)*270)+' '+(102+i*28)+') rotate('+((i-2)*11)+' 334 240)'}>
   <rect width="690" height="476" fill={i===2?'#ffcf31':'#fbf9ef'} stroke="#231f1b" strokeWidth="2"/>
   <image x="20" y="20" width="650" height="352" href={['/covers/9.jpg','/covers/10.jpg','/covers/22.jpg','/covers/16.jpg','/covers/25.jpg','/covers/18.jpg'][(i+4+n)%6]} preserveAspectRatio="xMidYMid slice"/>
   <text x="24" y="443" fontSize="70" fontFamily="Instrument" fill="#28170f">{p.entries[n]}</text><text x="632" y="439" textAnchor="end" fontSize="39" fontFamily="Mono" fill="#28170f">{years[n]}</text>
  </g>)}
  {alt&&<g><rect x="87" y="100" width="800" height="37" fill="#1d1d1d"/>{repeat(22,i=><rect x={98+i*36} y="109" width="20" height="18" fill="#fff"/>)}</g>}
 </g>
 case 'press':return <g transform={'rotate('+angle+' 500 380)'}>
  {repeat(alt?4:3,i=><g transform={'translate('+(40+i*(alt?200:243))+' '+(90+abs(sin(i*2+x*5+n))*119)+') rotate('+((i-1)*7)+' 156 241)'}>
   <rect width="365" height="480" fill={i%2?'#edff47':'#f7f2df'} stroke="#151515" strokeWidth="2"/>
   <g fill="#151515"><text x="18" y="100" fontFamily="Instrument" fontSize="92">{p.entries[(n+i)%6]}</text><rect x="17" y="112" width="331" height="5"/>
   {repeat(32,j=><rect x={17+Math.floor(j/16)*171} y={321+j%16*9} width={j%16===15?91:155} height="3"/>)}</g>
   <image x="17" y="131" width="330" height="173" href={sheet(i%2?p.a:p.b,n+i)} preserveAspectRatio="xMidYMid slice"/>
  </g>)}
 </g>
 case 'flower':return <g transform={'rotate('+rot/5+' 500 380)'}>
  {repeat(alt?4:6,i=>{const count=[15,22,9,25,12,18][n]+i,r=(350-i*47)*(.69+.31*x)
   return <g transform={'translate(500 380) rotate('+(i*17+d*36)+')'}>{repeat(count,j=><g transform={'rotate('+(360*j/count)+') scale('+(r/350)+')'}>
    <path d={'M0 0Q-'+(40+60*u)+' -130 -54 -273Q0 -432 54 -273Q83 -171 0 0'} fill={alt?'none':i%2?'url(#petal)':'url(#gold)'} stroke={alt?ink:'#481d09'} strokeWidth="1.9"/>
    {repeat(5,h=><path d={'M0 0Q'+((h-2)*31)+' -192 '+((h-2)*14)+' -312'} fill="none" stroke={alt?ink:'#521713'} opacity=".5" strokeWidth="1.4"/>)}
   </g>)}</g>
  })}
  <circle cx="500" cy="380" r="68" fill="#342914"/>
  {repeat(123,i=>{const [cx,cy]=polar(i*2.4,Math.sqrt(i)*5.6);return <circle cx={cx} cy={cy} r="3.7" fill="#f8ce6d"/>})}
 </g>
 case 'clock':return <g transform={'rotate('+angle+' 500 380)'}>
  <circle cx="500" cy="380" r="352" fill="url(#gold)"/><circle cx="500" cy="380" r="331" fill={alt?'#141313':'#fff3cd'}/>
  {repeat(60,i=><path d={'M500 62v'+(i%5?14:41)} transform={'rotate('+i*6+' 500 380)'} stroke={alt?'#edff47':'#261a10'} strokeWidth={i%5?2:6}/>)}
  {repeat(12,i=><text x={500+sin(i*PI/6)*238} y={406-cos(i*PI/6)*238} fontSize="76" fontFamily={alt?'LabBebas':'Instrument'} fill={alt?'#edff47':'#261a10'} textAnchor="middle">{i||12}</text>)}
  <text x="500" y="281" textAnchor="middle" fontFamily="Mono" fontSize="25" fill={alt?'#edff47':'#261a10'}>{p.entries[n].toUpperCase()}</text>
  {repeat(3,i=><path d={'M500 415V'+[197,103,80][i]} transform={'rotate('+[(x-.5)*360+([9,0,1,5.5,-5,10][n]+10.16)*30,(x-.5)*4320+(n===3?240:60),t*36][i]+' 500 380)'} stroke={['#b98f39','#3251ec','#ed4824'][i]} strokeWidth={[19,10,4][i]}/>)}
  <circle cx="500" cy="380" r="16" fill="url(#gold)"/>
 </g>
 default:return <Archive p={p} n={n} x={x}/>
 }
}

function Archive({p,n,x}:Props){
 const prefix=React.useId().replace(/:/g,'')
 const {paper,accent,ink,base,u,t,seed,obj,second,alt}=p
 const one=n<3?p.a:p.b,two=n<3?p.b:p.a
 // The selected plate stays in focus. Secondary prints follow the actual weighting.
 const source=(i:number)=>i===0?one:i===1?two:((i*7+seed)%10<t?p.b:p.a)
 const photo=(i:number)=>sheet(source(i),n%3+Math.floor(i/2))
 const detail=photo(0),d=x-.5,turn=d*25+(u-.5)*19
 const flip=alt?-1:1
 const contour=second==='orbit'||second==='iris'||second==='record'||second==='loupe'
 const holes=(v:number)=>repeat(15,i=><rect x={12+i*60} y={v} width="29" height="17" rx="3" fill={paper}/>)
 const card=(i:number,width:number,height:number,border=7)=><g>
   <rect x={-width/2} y={-height/2} width={width} height={height} fill={i%2?accent:base[1]} stroke={ink} strokeWidth="1.2"/>
   <image href={photo(i)} x={-width/2+border} y={-height/2+border} width={width-2*border} height={height-2*border} preserveAspectRatio="xMidYMid slice"/>
 </g>
 const ornament=()=>{
   // A second source supplies the underlying geometry. Width and repetition follow its share.
   const density=4+(seed%7)+Math.min(t,10-t)
   if(contour)return repeat(density,i=><ellipse cx="500" cy="380" rx={478-i*11} ry={322-i*14} fill="none" stroke={i%4?ink:accent} strokeWidth={i%4?1:5} opacity={i%4?.35:.95} transform={'rotate('+(i*(1+d*2)+turn)+' 500 380)'}/>)
   if(['strip','horizon','mirror','stack'].includes(second))return repeat(density,i=><path d={'M59 '+(126+i*512/density)+'q215 '+(170*d)+' 440 0t440 0'} fill="none" stroke={i%4?ink:accent} opacity=".57" strokeWidth={i%4?1.5:10}/>)
   return repeat(4,i=><path d={'M'+[47,953,47,953][i]+' '+(i<2?84:676)+'h'+(i%2?-36:36)+'m'+(i%2?18:-18)+' -18v36'} stroke={ink} strokeWidth="2"/>)
 }
 function focus(){
  switch(obj){
   case 'fan':return repeat(5,i=><g transform={'rotate('+((i-2)*(10+12*x)*flip+turn)+' 500 670) translate(500 352)'}>{card((i+2)%6,406,526,16)}</g>)
   case 'window':return repeat(3,i=><g transform={'translate('+(410+i*90+(i-2)*d*205)+' '+(290+i*78)+')'}><rect x="-330" y="-214" width="660" height="440" rx="10" fill={i===2?paper:accent} stroke={ink} strokeWidth="3"/>{repeat(3,j=><circle cx={-309+j*22} cy="-193" r="7" fill={ink}/>)}<g transform="translate(0 24)">{card((i+4)%6,646,391,3)}</g></g>)
   case 'record':return <g transform={'rotate('+turn+' 500 380)'}><g transform="translate(333 380)">{card(1,552,552,20)}</g><g transform={'translate('+(613+d*160)+' 380) rotate('+(360*x+40*n)+')'}><circle r="302" fill="url(#groove)"/>{repeat(45,i=><circle r={150+i*3.3} fill="none" stroke="#fff" opacity=".25"/>)}<circle r="142" fill={accent}/><circle r="127" fill= {'url(#'+prefix+'picture)'}/><circle r="12" fill={paper}/></g></g>
   case 'stack':return repeat(6,i=><g transform={'translate('+(500+d*(i-2)*80)+' '+(111+i*103)+') scale(1 .58) rotate('+(turn+i*3)+') skewX(-32)'}>{card(5-i,572,284,12)}</g>)
   case 'loupe':return <><g transform="translate(500 380)">{card(1,828,517,0)}</g><circle cx={500+d*417} cy="380" r="252" fill= {'url(#'+prefix+'picture)'} stroke={accent} strokeWidth="11"/><circle cx={500+d*417} cy="380" r="269" stroke={ink} strokeWidth="2" fill="none"/></>
   case 'wall':return repeat(9,i=><g transform={'translate('+(198+i%3*302)+' '+(178+Math.floor(i/3)*201)+') rotate('+(sin(i*4+seed)*turn/2)+') scale('+(i===4?1.09:.92)+')'}>{card(i===4?0:i+1,298,199,5)}</g>)
   case 'tiles':return repeat(6,i=><g transform={'translate('+(100+i*134)+' '+(111+d*148*cos(i*1.3)+sin(i*2+t)*27)+')'}><svg width="130" height="532" viewBox="0 0 130 532" overflow="hidden"><image x={-i*134} width="804" height="532" href={detail} preserveAspectRatio="xMidYMid slice"/></svg></g>)
   case 'horizon':case 'mirror':return <g transform={'rotate('+(obj==='mirror'?turn:0)+' 500 380)'}>
    {repeat(3,i=><g transform={'translate('+(500+470*d*(i-1))+' '+(163+217*i)+') scale(1 '+(i===1&&obj==='mirror'?-1:1)+')'}>{card(i===1?0:i+1,805,212,3)}</g>)}
   </g>
   case 'iris':return <g transform={'rotate('+(x*60)+' 500 380)'}>{repeat(12,i=><g transform={'rotate('+i*30+' 500 380)'}><ellipse cx="500" cy="184" rx={62+46*x} ry="170" fill={i%2?accent:'url(#'+prefix+'pictureB)'} stroke={paper} strokeWidth="4"/></g>)}<circle cx="500" cy="380" r="189" fill= {'url(#'+prefix+'picture)'} stroke={paper} strokeWidth="10"/></g>
   case 'strip':return repeat(2,i=><g transform={'translate(50 '+(69+310*i)+') rotate('+(turn*.6*(1-2*i))+' 450 148)'}><rect width="900" height="294" fill={ink}/>{holes(10)}{holes(268)}{repeat(3,j=><g transform={'translate('+(152+j*300)+' 148)'}>{card((i*3+j+5)%6,294,228,2)}</g>)}</g>)
   case 'orbit':return <>{repeat(8,i=>{const [a,b]=polar(tau*(i/8+x),332);return <g transform={'translate('+a+' '+(380+(b-380)*.81)+') rotate('+(i*45+360*x)+')'}>{card(i+1,188,113)}</g>})}<circle cx="500" cy="380" r="203" fill= {'url(#'+prefix+'picture)'} stroke={ink} strokeWidth="1"/></>
   case 'console':return <g transform={'translate(500 370) rotate('+turn+')'}><rect x="-361" y="-291" width="722" height="610" rx="53" fill={ink}/><rect x="-361" y="-310" width="722" height="610" rx="52" fill={accent} stroke={ink} strokeWidth="4"/>
     <g transform="translate(0 -61)">{card(0,644,422,14)}</g><path d="M-283 224h82 M-242 184v80" stroke={ink} strokeWidth="26"/>
     {repeat(17,i=><path d={'M'+(-92+i*11)+' 204v43'} stroke={ink} strokeWidth="6" strokeLinecap="round"/>)}
     {repeat(2,i=><circle cx={192+83*i} cy={244-i*38} r="34" fill={ink} stroke={paper} strokeWidth="3"/>)}
   </g>
   case 'book':return <g transform={'rotate('+turn+' 500 380)'}>{repeat(2,i=><g transform={'translate('+(291+418*i)+' 380) skewY('+((i?1:-1)*(3+x*6))+')'}><rect x="-209" y="-280" width="418" height="569" fill={accent} stroke={ink}/>{card(i,412,546,22)}<rect x={i?-206:172} y="-274" width="34" height="548" fill="#161616" opacity=".21"/></g>)}</g>
   default:return repeat(4,i=><g transform={'translate('+(411+i*57)+' '+(332+i*29)+') rotate('+((i-2)*(6+d*23))+' 0 0)'}>{card(3-i,452,568,18)}</g>)
  }
 }
 return <>
  <defs>{[detail,photo(1)].map((href,i)=><pattern id={prefix+(i?'pictureB':'picture')} key={i} width="1" height="1" patternContentUnits="objectBoundingBox"><image width="1" height="1" href={href} preserveAspectRatio="xMidYMid slice"/></pattern>)}</defs>
  {ornament()}{focus()}
 </>
}
export function Plate(props:Props){
 const {p}=props
 // Reserve space for rotated corners and the outermost point of a drag.
 const padding:Record<string,number>={maze:74,silk:69,terrain:39,disc:64,holiday:89,flap:64,city:38,press:53,tunnel:42,stack:50,fan:68,page:61,book:44,iris:30,strip:33,window:47,record:52,wall:44,console:55}
 const out=padding[p.obj]||0
 const ribbons:Record<string,string[]>={
  chrome:['#192237','#8b9ab8','#fcfdff','#5e677f','#121526','#969fc1','#fafafa','#323954'],
  groove:['#090909','#222','#161616','#595959','#131313','#151515','#505050','#141414','#050505'],
  gold:['#482d13','#c89540','#fff0b0','#bd7531','#fdedab','#845329'],
  petal:['#821c15','#fb6521','#f3b653','#c8331c','#7d1617'],
  thread:['#c98925','#f4d484','#97805c','#fdfbea','#4964e6','#1934b0','#8eb5fb']
 }
 return <svg width="100%" height="100%" viewBox={[-out,-out,1000+2*out,760+2*out].join(" ")} aria-hidden="true" overflow="visible">
  <defs>{Object.entries(ribbons).map(([id,colors])=><linearGradient id={id} key={id} x2="1" y2={id==='thread'?0:1}>{colors.map((c,i)=><stop offset={i/(colors.length-1)} key={i} stopColor={c}/>)}</linearGradient>)}
   <radialGradient id="sun" cx=".33" cy=".28" r=".75"><stop stopColor="#fff8b9"/><stop offset=".58" stopColor="#f3a131"/><stop offset="1" stopColor="#f14410"/></radialGradient>
   <radialGradient id="moon" cx=".29" cy=".33" r=".69"><stop stopColor="#6f88dd"/><stop offset=".48" stopColor="#2136a4"/><stop offset="1" stopColor="#070c23"/></radialGradient>
  </defs>
  {p.tall&&<g opacity=".83">{[0,1].map(i=><g key={i} transform={'translate('+(i?942:-642)+' 114) scale(.7)'}><Pilot p={p} n={(props.n+(i?1:5))%6} x={props.x}/></g>)}</g>}
  <Pilot {...props}/>
 </svg>
}
