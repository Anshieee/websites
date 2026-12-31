import {clamp,contrast} from './engine.mjs'
const tau=2*Math.PI
const jitter=n=>{let k=Math.sin(39.13*n+4.61)*15432.77;return k-Math.floor(k)}
const pow=(a,k)=>Math.sign(a)*Math.pow(Math.abs(a),k)
const tint=(c,k)=>'#'+[1,3,5].map(i=>{
 const n=parseInt(c.slice(i,i+2),16)
 return Math.round(n*(1-Math.abs(k))+(k>0?255*k:0)).toString(16).padStart(2,'0')
}).join('')
export function trace(p,f,t){
 if(f.path.length>1){
  const at=t*(f.path.length-1),a=f.path[Math.floor(at)],b=f.path[Math.ceil(at)]
  return a.map((n,i)=>(n+(b[i]-n)*(at%1)-500)/510)
 }
 const u=t*tau
 let X=0,Y=0,Z=0
 for(let i=0;i<p.sources.length;i++){
  if(!p.shares[i])continue
  const s=p.sources[i],k=p.shares[i],ex=1/s.power,phase=s.phase*tau/100
  X+=k*pow(Math.sin(s.u*u+phase),ex)
  Y+=k*pow(Math.sin(s.v*u),ex)
  Z+=k*Math.cos((s.v-s.u)*u+phase)*s.relief*.01
 }
 const seed=f.seed
 if(seed){
  X=X*.61+.46*Math.sin(u*(1+seed%5)+seed)
  Y=Y*.61+.46*Math.cos(u*(1+Math.floor(seed/8)%6)+seed*.7)
 }
 return [X,Y,Z]
}
// Transform a spine in order, then project its cross-sections by depth.
// The sampled drawing and effect list are editable data, never flattened pixels.
export function mesh(p,f,phase,x,y,chosen){
 const n=f.count,points=[]
 const r=f.angle*Math.PI/180,ca=Math.cos(r),sa=Math.sin(r)
 const h=p.traits,depth=.12+f.depth*.013
 let sizeX=.1,sizeY=.1
 for(let i=0;i<n;i++){
  const t=i/(n-1),u=t*tau,group=Math.min(7,Math.floor(t*8))
  let [a,b,z=0]=trace(p,f,t)
  if(f.target.length>1){
   const k=t*(f.target.length-1),point=f.target[Math.floor(k)],end=f.target[Math.ceil(k)]
   const q=(1-Math.cos(phase*1.7))*.5
   a+=q*((point[0]+(end[0]-point[0])*(k%1)-500)/510-a)
   b+=q*((point[1]+(end[1]-point[1])*(k%1)-500)/510-b)
  }
  let tilt=u*(.21+h.step*.66)+x*.37+phase*.12
  let scale=1
  z+=.47*Math.sin(phase+2*u+h.depth*3)
  a+=.06*Math.sin(u*3+phase)+x*z*.38*depth
  b+=.08*Math.cos(u*2+phase*.73)+y*z*.35*depth
  for(const [op,amt] of f.fx){
   const q=amt/100
   switch(op){
    case 'Twist':tilt+=q*(3.2*u+Math.sin(u*3+phase));break
    case 'Ripple':b+=q*.58*Math.sin(6*u+phase*2+a*3);z+=q*Math.cos(u*3+phase);break
    case 'Pleat':scale*=1+q*.72*Math.cos(u*16+phase);tilt+=q*Math.sin(u*16+phase);break
    case 'Spiral':{const rad=q*(u+phase*.32+z),s=Math.sin(rad),c=Math.cos(rad);[a,b]=[a*c-b*s,b*c+a*s];break}
    case 'Pinch':{const v=1-.8*q*Math.cos(a*3+phase);b*=v;scale*=v;break}
    case 'Scatter':a+=q*(jitter(i+f.seed)-.5);b+=q*(jitter(i*12+f.seed)-.5);tilt+=q*jitter(i)*5;break
    case 'Mirror':a+=(Math.abs(a)*2-1-a)*q;b+=q*.2*Math.cos(a*9+phase);break
    case 'Steps':b+=(Math.round(b*4)/4-b)*q;a+=(Math.round(a*5)/5-a)*q;tilt+=(Math.round(tilt*2)/2-tilt)*q;break
    case 'Bulge':scale*=1+q*Math.sin(u*2+phase)*.85;z+=q*Math.sin(u*4+phase*.5);break
    case 'Orbit':a+=q*Math.cos(phase+u);b+=q*Math.sin(phase+u);break
   }
  }
  const X=a*ca-b*sa,Y=b*ca+a*sa
  sizeX=Math.max(sizeX,Math.abs(X));sizeY=Math.max(sizeY,Math.abs(Y))
  points.push({X,Y,z,tilt:tilt+r,group,scale:clamp(scale,.14,2.3),t,i})
 }
 const extent=Math.max(sizeX,sizeY)
 for(const v of points){
  v.X/=(.35*extent+.65*sizeX);v.Y/=(.35*extent+.65*sizeY)
  v.rad=(.14+f.width*.0067)*v.scale*clamp(1+depth*v.z*.23,.53,1.52)*(v.group===chosen?1.15:1)
 }
 return points
}
export function sculpt(c,p,f,phase,x,y,hit,title){
 const {width:w,height:h}=c.canvas
 c.resetTransform();c.clearRect(0,0,w,h);hit.length=0
 const pts=mesh(p,f,phase,x,y,f.selected)
 const scale=.372*Math.min(w,h)
 const wire=f.material==='Wire',bead=f.material==='Beads',letters=f.material==='Letters',ribbon=f.material==='Ribbon'
 const hue=i=>p.color((i+.5)/f.count,1/f.count)
 const chars=Array.from(title.replace(/\s+/g,'')) 
 if(!ribbon)pts.sort((a,b)=>a.z-b.z)
 const fractions=pts.map(v=>v.rad)
 const margin=Math.min(1.55,Math.max(...fractions)*.83)
 const W=(Math.max(w*.18,w*.49-scale*margin)),H=(Math.max(h*.18,h*.49-scale*margin))
 for(const v of pts){
  const {t,X,Y,z,tilt,group,rad,i}=v
  const color=hue(i)
  const light=contrast(color,p.stock.paper)<1.85?p.stock.ink:tint(color,.74)
  const q=new Path2D()
  c.setTransform(1,0,0,1,w/2+X*W,h/2+Y*H)
  const r=rad*scale*.78
  if(ribbon){
   if(!i)continue
   const prev=pts[i-1],vx=(prev.X-X)*W,vy=(prev.Y-Y)*H
   const x0=Math.cos(prev.tilt)*prev.rad*scale*.78,y0=Math.sin(prev.tilt)*prev.rad*scale*.78
   const x1=Math.cos(tilt)*r,y1=Math.sin(tilt)*r
   q.moveTo(vx-x0,vy-y0);q.lineTo(vx+x0,vy+y0);q.lineTo(x1,y1);q.lineTo(-x1,-y1);q.closePath()
  }else{
   c.rotate(tilt)
   if(bead)q.arc(0,0,r*.48,0,tau)
   else if(letters)q.rect(-r*.6,-r*.67,r*1.2,r*1.34)
   else{
    const a=r*(.17+.22*p.traits.grid+.105*Math.cos(3*tau*t+phase))
    if(p.traits.grid>.56)q.roundRect(-r,-a,r*2,2*a,Math.min(a,r*.12))
    else q.ellipse(0,0,r,a,0,0,tau)
   }
  }
  const hi=.5+.5*Math.sin(tilt+phase*.65+v.z)
  const grad=bead?c.createRadialGradient(-r*.16,-r*.22,0,0,0,r*.5):c.createLinearGradient(-r,-r*.35,r,r*.35)
  grad.addColorStop(0,bead?light:tint(color,-.58))
  grad.addColorStop(.25,color);grad.addColorStop(.42+hi*.37,tint(color,bead?-.42:.17+hi*.39));grad.addColorStop(1,tint(color,-.67))
  if(letters){
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=grad;c.font='650 '+r*1.75+'px InterTight';c.fillText(chars[i%chars.length]||'M',0,0)
  }else{
   c.fillStyle=grad
   if(!wire)c.fill(q)
   c.lineWidth=wire?Math.max(1,scale*.006):Math.max(.6,scale*.0026)
   c.strokeStyle=wire?(i%6?color:light):ribbon?tint(color,-.17):light+'b8'
   c.stroke(q)
  }
  hit.push([q,group,c.getTransform()])
 }
 c.resetTransform()
}
