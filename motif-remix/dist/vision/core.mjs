// Shared, closed data language. Model output is never JavaScript, CSS or markup.
import {freeScene} from './free.mjs'
export const version = 'motif.scene/2'
export const key = ids => [...ids].sort().join('+')
const variables = ['i','t','u','d','open','w0','w1','w2','phone','x','y']
// Three authored poses. Monotone Hermite interpolation keeps the middle pose
// exact, shares velocity at the centre and never overshoots either segment.
export function track(t,a,m,b){
  const l=m-a,h=b-m,s=l*h>0?2*l*h/(l+h):0
  const right=t>.5,z=right?t*2-1:t*2
  const start=right?m:a,end=right?b:m,v=right?s:l,f=right?h:s
  return start+(end-start)*z*z*(3-2*z)+z*(1-z)*((1-z)*v-z*f)
}
const ops = {
  track,
  '+': (...a)=>a.reduce((x,y)=>x+y), '*': (...a)=>a.reduce((x,y)=>x*y),
  '-':(a,b)=>a-b, sin:a=>Math.sin(a*Math.PI/180), cos:a=>Math.cos(a*Math.PI/180),
  abs:Math.abs, min:Math.min, max:Math.max, mod:(a,b)=>((a%b)+b)%b,
  mix:(a,b,t)=>a+(b-a)*t
}
const fields = ['x','y','w','h','r','rotate','sx','sy','alpha','size','sw']
const meta = ['kind','children','text','fill','stroke','path','repeat','font','anchor']
const isText = (v,n=420)=>typeof v==='string'&&v.trim().length>0&&v.length<=n
const check=(ok,msg)=>{if(!ok)throw Error('Invalid composition · '+msg)}
export function validate(r,ids){
  check([version,'motif.scene/1','motif.scene/3'].includes(r?.version) && JSON.stringify(r).length<100000,'version or size')
  check(Array.isArray(r.sources)&&[2,3].includes(r.sources.length)&&new Set(r.sources).size===r.sources.length&&r.sources.every(id=>typeof id==='string'&&/^[a-z][a-z0-9-]{0,35}$/.test(id)),'source IDs')
  check(!ids||key(ids)===key(r.sources),'different source set')
  check(['title','concept','gesture','detail'].every(k=>isText(r[k],k==='title'?48:340)),'copy')
  check(['horizontal','vertical','turn'].includes(r.input),'gesture')
  if(r.pivot)check(Array.isArray(r.pivot)&&r.pivot.length===3&&r.pivot.every(v=>Number.isFinite(v)&&v>=0&&v<=1100),'turn centre')
  check(Number.isInteger(r.steps)&&r.steps>=2&&r.steps<=32,'steps')
  check(Array.isArray(r.roles)&&r.roles.length===r.sources.length&&r.roles.every((s,i)=>s?.id===r.sources[i]&&isText(s.observed)&&isText(s.use)),'source evidence')
  const color=c=>typeof c==='string'&&/^(#[0-9a-fA-F]{6}|none)$/.test(c)
  if(r.accent!==undefined)check(color(r.accent)&&r.accent!=='none','accent')
  check(color(r.paper)&&r.paper!=='none'&&color(r.ink)&&r.ink!=='none','palette')
  const palette=r.palette
  if(palette!=null){
    check(Array.isArray(palette)&&palette.length===r.sources.length,'palette count')
    for(const p of palette)check(['paper','ink','accent'].every(k=>color(p?.[k])&&p[k]!=='none'),'source palette')
  }
  if(r.motion!=null){
    check(Array.isArray(r.motion)&&r.motion.length===r.sources.length,'motion count')
    for(const m of r.motion)check(Number.isFinite(m?.stride)&&m.stride>=.4&&m.stride<=2.6&&Number.isFinite(m?.settle)&&m.settle>=.1&&m.settle<=.6,'motion')
  }
  if(r.version==='motif.scene/3'){
    check(r.sources.length===2&&r.palette&&r.motion,'free composition')
    for(let i=0;i<r.steps;i++)freeScene(r,{u:i,open:i%2},true)
    return r
  }
  let budget=0
  const active=new Set()
  function expr(v,depth=0){
    check(depth<=16,'expression depth')
    if(typeof v==='number')return check(Number.isFinite(v)&&Math.abs(v)<=10000,'number')
    if(typeof v==='string'){check(variables.includes(v),'variable '+v);active.add(v);return}
    check(Array.isArray(v)&&typeof v[0]==='string'&&Object.hasOwn(ops,v[0])&&v.length>1&&v.length<=16&&(!ops[v[0]].length||ops[v[0]].length===v.length-1),'expression')
    v.slice(1).forEach(x=>expr(x,depth+1))
  }
  function walk(nodes,m=1,depth=0){
    check(depth<9&&Array.isArray(nodes)&&nodes.length>0,'node tree')
    for(const n of nodes){
      check(n&&['group','rect','ellipse','path','type'].includes(n.kind),'primitive')
      const count=n.repeat??1
      check(Number.isInteger(count)&&count>0&&count<=64&&(budget+=count*m)<=1400,'node count')
      for(const k of Object.keys(n)){
        if(fields.includes(k))expr(n[k])
        else check(meta.includes(k),'unknown attribute '+k)
      }
      for(const k of ['fill','stroke','text'])if(k in n){
        const values=Array.isArray(n[k])?n[k]:[n[k]]
        check(values.length>0&&values.length<=64&&values.every(c=>k==='text'?isText(c,96):color(c)||(palette&&['paper','ink','accent'].includes(c))),k)
      }
      if(n.kind==='path')check(isText(n.path,1800)&&/^[0-9MmLlHhVvCcSsQqTtAaZz., +\-]+$/.test(n.path),'path')
      if(n.kind==='type')check(n.text&&['serif','sans','mono','book','bold',undefined].includes(n.font)&&[undefined,'middle','start','end'].includes(n.anchor),'type')
      if(n.kind==='group')walk(n.children,m*count,depth+1)
      else check(!n.children,'children')
    }
  }
  if(r.handle){check(Array.isArray(r.handle)&&r.handle.length===3,'handle');r.handle.forEach(x=>expr(x));active.clear()}
  walk(r.nodes)
  check(r.sources.every((_,i)=>active.has('w'+i)),'every source must drive geometry')
  check(active.has('u')||active.has('d'),'selection must move the scene')
  check(active.has('open'),'second state')
  return r
}
export function weights(values){
  const sum=values.reduce((a,b)=>a+b,0)
  if(!sum||!Number.isFinite(sum)||values.some(x=>x<0||!Number.isFinite(x)))return values.map(()=>1/values.length)
  return values.map(x=>x/sum)
}
export function adjust(values,index,amount){
  const rest=weights(values.filter((_,i)=>i!==index))
  return values.map((_,i)=>i===index?amount:rest[i-(i>index)]*(1-amount))
}
function calc(v,s){
  if(typeof v==='number')return v
  if(typeof v==='string')return s[v]
  const result=ops[v[0]](...v.slice(1).map(x=>calc(x,s)))
  if(!Number.isFinite(result)||Math.abs(result)>1e8)throw Error('Expression out of bounds')
  return result
}
const escape=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const fonts={serif:'Display',book:'Book',bold:'Bold',sans:'Sans',mono:'Mono'}
export function appearance(r,{mix=r.sources.map(()=>1),open=0}={}){
  const w=weights(mix),[w0,w1,w2=0]=w
  const weighted=values=>values.reduce((s,v,i)=>s+v*w[i],0)
  function color(k){
    if(!r.palette)return r[k]
    const toRGB=hex=>hex.slice(1).match(/../g).map(x=>parseInt(x,16))
    const cols=r.palette.map(p=>toRGB(p[k]))
    const mid=toRGB(r[k]||r.palette[0][k])
    return '#'+mid.map((c,j)=>{
      const channel=cols.map(x=>x[j])
      const v=w.length===2?track(w1,channel[0],c,channel[1]):weighted(channel)
      return Math.round(v).toString(16).padStart(2,'0')
    }).join('')
  }
  return {paper:color('paper'),ink:color('ink'),accent:color('accent'),
    pivot:r.handle?.map(v=>calc(v,{w0,w1,w2,open,u:0,i:0,t:0,d:0,x:0,y:0,phone:0}))||r.pivot,
    stride:r.motion?weighted(r.motion.map(m=>m.stride)):1,
    settle:r.motion?weighted(r.motion.map(m=>m.settle)):.24}
}
export function scene(r,{mix=weights(r.sources.map(()=>1)),u=0,open=0,phone=0,x=0,y=0,slot='main'}={}){
  if(r.version==='motif.scene/3')return freeScene(r,{mix,open,u,phone,x,y,slot})
  const [w0,w1,w2=0]=weights(mix)
  const colors=appearance(r,{mix,open})
  const resolve=v=>['paper','ink','accent'].includes(v)?colors[v]:v
  function paint(nodes,state){
    let out=''
    for(const n of nodes)for(let index=0;index<(n.repeat??1);index++){
      let s=state
      if(n.repeat){
        const N=n.repeat,offset=index-u*N/r.steps
        s={...state,i:index,t:index/Math.max(1,N-1),d:ops.mod(offset+N/2,N)-N/2}
      }
      const a=(k,def=0)=>n[k]==null?def:+calc(n[k],s).toFixed(4)
      const pick=(k,f)=>Array.isArray(n[k])?n[k][s.i%n[k].length]:n[k]??f
      const w=Math.max(0,a('w')),h=Math.max(0,a('h')),opacity=Math.min(1,Math.max(0,a('alpha',1)))
      if(opacity===0)continue
      const tr='translate('+a('x')+' '+a('y')+') rotate('+a('rotate')+') scale('+a('sx',1)+' '+a('sy',1)+')'
      out+='<g transform="'+tr+'" opacity="'+opacity+'" fill="'+resolve(pick('fill','ink'))+'" stroke="'+resolve(pick('stroke','none'))+'" stroke-width="'+Math.max(0,a('sw',1))+'">'
      if(n.kind==='group')out+=paint(n.children,s)
      if(n.kind==='rect')out+='<rect x="'+(-w/2)+'" y="'+(-h/2)+'" width="'+w+'" height="'+h+'" rx="'+Math.max(0,a('r'))+'"/>'
      if(n.kind==='ellipse')out+='<ellipse rx="'+w/2+'" ry="'+h/2+'"/>'
      if(n.kind==='path')out+='<path d="'+n.path+'"/>'
      if(n.kind==='type')out+='<text text-anchor="'+(n.anchor||'middle')+'" font-family="'+fonts[n.font||'sans']+'" font-size="'+Math.max(1,a('size',24))+'">'+escape(pick('text'))+'</text>'
      out+='</g>'
    }
    return out
  }
  return paint(r.nodes,{w0,w1,w2,u,open,x,y,phone,i:0,t:0,d:0})
}
export function design(r,mix,state={}){
  const look=appearance(r,{mix,...state})
  const percentages=mix.map(v=>Math.round(100*v))
  percentages[mix.indexOf(Math.max(...mix))]+=100-percentages.reduce((a,b)=>a+b)
  const free=r.version==='motif.scene/3'
  const frames=free?[...new Set([...JSON.stringify(r.layers).matchAll(/"([a-z0-9_-]+\.jpg)"/g)].map(m=>m[1]))]:[]
  const media=frames.length?['## Reference media',...frames.map(f=>'- ./evidence/'+f),'Use proportionally cropped imagery. Check rights or substitute cleared assets before production.']:[]
  return ['# '+r.title,r.concept,'## Source decisions',...r.roles.map((v,i)=>'- '+v.id+' ('+percentages[i]+'%) — '+v.observed+' '+v.use),
    '## Active composition',(free?'Canvas base ':'Paper ')+look.paper+(free?' · Nominal ink ':' · Ink ')+look.ink+' · Gesture stride '+look.stride.toFixed(2)+' · Easing '+look.settle.toFixed(2),
    '## Behaviour',r.gesture,r.detail,...media,'## Implementation',...(free?['Use the fill, tracking and font settings in each layer. Scale groups uniformly and let the image frames crop. Include free.mjs, core.mjs and fonts.css. The three values in a track correspond to the first source, the blend and the second source.']:[]),
    'Use a centred 1100 × 640 SVG drawing area. Apply the scene transforms in order, interpolate source weights and preserve the selection. Respect reduced motion. Provide keyboard alternatives to dragging.',
    'The following scene uses '+r.version+'. Its expressions are data. Render with core.mjs from Motif Compose.',
    '```json',JSON.stringify({recipe:r,weights:mix,state},null,2),'```'].join('\n\n')
}
