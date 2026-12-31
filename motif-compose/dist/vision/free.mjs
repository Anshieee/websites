// Vector artwork supplied as data. No object library, pair switch or implicit layout.
// Size is always uniform. A picture may be cropped but never resampled out of ratio.
import {track} from './core.mjs'
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const mod=(a,b)=>((a%b)+b)%b
const fonts=['Bold','Mono','Sans','Tight','Fine','Tall','Italic','Display','Book','Fat','Block','Hand']
const colors=/^(?:#[\da-f]{3}|#[\da-f]{6}|none)$/i
const num=/^-?(?:\d+(?:\.\d+)?|\.\d+)$/
const bin={'+':(x,y)=>x+y,'-':(x,y)=>x-y,'*':(x,y)=>x*y,'/':(x,y)=>x/y,'%':mod,min:Math.min,max:Math.max}
const unary={sin:x=>Math.sin(x*Math.PI/180),cos:x=>Math.cos(x*Math.PI/180),abs:Math.abs,floor:Math.floor}
const check=(p,m)=>{if(!p)throw Error('Vision scene · '+m)}
const ops=new Map()
function compile(v){
 if(typeof v==='number')return ()=>v
 check(typeof v==='string'&&v.length<=220,'bad expression')
 if(ops.has(v))return ops.get(v)
 const stack=[]
 const pop=()=>{check(stack.length,'missing operand '+v);return stack.pop()}
 for(const t of v.split(/ +/)){
  if(num.test(t))stack.push(()=>+t)
  else if(t.split(':').length===3&&t.split(':').every(x=>num.test(x))){
   const [l,m,r]=t.split(':').map(Number)
   stack.push(s=>track(s.b,l,m,r))
  }else if(/^(a|b|q|u|v|i|j|f|d|p|x|y|t|h|time|phone)$/.test(t))stack.push(s=>s[t])
  else if(Object.hasOwn(unary,t)){const x=pop();stack.push(s=>unary[t](x(s)))}
  else if(Object.hasOwn(bin,t)){const y=pop(),x=pop();stack.push(s=>bin[t](x(s),y(s)))}
  else throw Error('Unknown token '+t)
 }
 check(stack.length===1,'ambiguous '+v)
 if(ops.size>4096)ops.clear()
 ops.set(v,stack[0])
 return stack[0]
}
const val=(v,s)=>{
 const value=typeof v==='number'?v:compile(v)(s)
 check(Number.isFinite(value)&&Math.abs(value)<1e6,'range '+v)
 return Math.round(value*1000)/1000
}
const arity={g:4,t:9,b:7,o:6,p:5,f:6,c:7}
export function freeScene(r,{mix=[1,1],open=0,u=0,x=0,y=0,phone=0,time=0,slot='main'}={},inspect=false){
 check(/^[a-zA-Z0-9-]+$/.test(slot),'instance')
 const b=mix[1]/(mix[0]+mix[1]||1),v=mod(Math.round(u),r.steps)
 const root={time,h:0,t:0,a:1-b,b,q:open,u,v,p:u*360/r.steps,x,y,phone,i:0,j:0,d:0,f:1}
 let count=0,samples=0,id=0,defs=''
 const gradient=new Map()
 function paint(fill){
  check(typeof fill==='string','colour')
  if(colors.test(fill))return fill
  if(gradient.has(fill))return gradient.get(fill)
  check(['>','|','*'].includes(fill[0]),'colour '+fill)
  const stops=fill.slice(1).split(' ')
  check(stops.length<=14&&stops.every(c=>colors.test(c)),'gradient')
  const name=slot+'grad'+id++,tag=fill[0]==='*'?'radialGradient':'linearGradient'
  defs+='<'+tag+' id="'+name+'" '+(fill[0]==='|'?'x2="0%" y2="100%"':'')+'>'+stops.map((c,i)=>'<stop offset="'+i/(stops.length-1)+'" stop-color="'+c+'"/>').join('')+'</'+tag+'>'
  const ref='url(#'+name+')'
  gradient.set(fill,ref)
  return ref
 }
 function walk(list,parent,depth){
  check(depth<=10&&Array.isArray(list)&&list.length,'tree')
  let out=''
  for(const node of list){
   const [kind,X,Y,A,B,C,D,E,F]=node,len=arity[kind]
   check(Array.isArray(node)&&typeof len==='number'&&(node.length===len||node.length===len+1),'malformed '+kind+' '+JSON.stringify(node).slice(0,130))
   const opt=node[len]??{},n=opt.n??1
   check(typeof opt==='object'&&Object.keys(opt).every(k=>['n','r','z','a','s','sw','clip','dash','by','lift'].includes(k)),'unsupported layer option')
   check(Number.isInteger(n)&&n>0&&n<=160,'repeat')
   const top=opt.lift?mod(Math.round(u*n/r.steps),n):-1
   for(let k=0;k<n;k++){
    const i=top===-1||k<top?k:k===n-1?top:k+1
    check(++count<=1450,'too many layers')
    const d=mod(i-u*n/r.steps+n/2,n)-n/2
    const s=opt.n?{...parent,i,j:parent.i,d,f:Math.max(0,1-Math.abs(d))}:parent
    const m=t=>val(t,s)
    const pick=t=>Array.isArray(t)?t[mod(opt.by==='u'?v:opt.by==='j'?s.j:s.i,t.length)]:t
    const alpha=Math.max(0,Math.min(1,m(opt.a??1))),z=m(opt.z??1)
    check(z>=0&&z<100,'uniform scale')
    if(!inspect&&(!alpha||!z))continue
    const tr='translate('+m(X)+' '+m(Y)+')'+(opt.r?' rotate('+m(opt.r)+')':'')+(z!==1?' scale('+z+')':'')
    let attrs=' transform="'+tr+'"'+(alpha<1?' opacity="'+alpha+'"':'')
    if(opt.s)attrs+=' stroke="'+paint(pick(opt.s))+'" stroke-width="'+m(opt.sw??1)+'"'
    if(opt.dash){check(/^[0-9 .]+$/.test(opt.dash),'dash');attrs+=' stroke-dasharray="'+opt.dash+'"'}
    if(opt.clip){
     const [cx,cy,w,h,rad=0]=opt.clip.map(m),key=slot+'clip'+id++
     check([cx,cy,w,h].every(Number.isFinite),'clip')
     defs+='<clipPath id="'+key+'"><rect x="'+cx+'" y="'+cy+'" width="'+Math.max(0,w)+'" height="'+Math.max(0,h)+'" rx="'+rad+'"/></clipPath>'
     attrs+=' clip-path="url(#'+key+')"'
    }
    const fill=c=>' fill="'+paint(pick(c))+'"'
    if(kind==='g'){out+='<g'+attrs+'>'+walk(A,s,depth+1)+'</g>';continue}
    if(kind==='c'){
     check(Number.isInteger(A)&&A>=2&&A<=256&&(samples+=A)<=16000,'curve resolution')
     const fx=compile(B),fy=compile(C),point={...s}
     let path=''
     for(let k=0;k<A;k++){
       point.t=k/(A-1);point.h=point.t*360
       const cx=fx(point),cy=fy(point)
       check(Math.abs(cx)<1e5&&Math.abs(cy)<1e5,'curve bounds')
       path+=(k?'L':'M')+Math.round(cx*10)/10+' '+Math.round(cy*10)/10
     }
     out+='<path'+attrs+fill(D)+' d="'+path+'"/>'
    }else if(kind==='t'){
     check(fonts.includes(B)&&['start','middle','end'].includes(F),'typeface')
     const text=pick(A)
     check(typeof text==='string'&&text.length<=140,'copy')
     out+='<text'+attrs+fill(D)+' font-family="'+B+'" font-size="'+Math.max(1,m(C))+'" letter-spacing="'+m(E)+'" text-anchor="'+F+'">'+esc(text)+'</text>'
    }else if(kind==='p'){
     check(typeof A==='string'&&A.length<=4000&&/^[0-9MmLlHhVvCcSsQqTtAaZz., +-]+$/.test(A),'path')
     out+='<path'+attrs+fill(B)+' d="'+A+'"/>'
    }else{
     const w=Math.max(0,m(A)),h=Math.max(0,m(B))
     if(kind==='o')out+='<ellipse'+attrs+fill(C)+' rx="'+w+'" ry="'+h+'"/>'
     else{
      attrs+=' x="'+(-w/2)+'" y="'+(-h/2)+'" width="'+w+'" height="'+h+'"'
      if(kind==='b')out+='<rect'+attrs+fill(C)+' rx="'+m(D)+'"/>'
      if(kind==='f'){
       const image=pick(C)
       check(typeof image==='string'&&/^[a-z0-9_-]{1,36}\.jpg$/.test(image),'reference')
       out+='<image'+attrs+' preserveAspectRatio="xMidYMid slice" href="./evidence/'+image+'"/>'
      }
     }
    }
   }
  }
  return out
 }
 const body=walk(r.layers,root,0)
 return '<defs>'+defs+'</defs>'+body
}
