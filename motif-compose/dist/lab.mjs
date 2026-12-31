import {clamp,contrast,pad,smooth} from './engine.mjs'
export const scenes={
 terrain:['Terrain','Select a ridge, then tap it again to open the essay. Drag across the landscape to travel through the collection.','mountains',['Elevation','Contours']],
 vinyl:['Vinyl','Drag the record to select a track. Listen plays a short, locally synthesised score.','disc',['Grooves','Label']],
 hanging:['Kinetic','Pull a suspended shape and release it. Each piece is an essay.','balance',['Reach','Weight']]
}
export const defaults={scene:'terrain',seed:27,shape:58,detail:52}
export function validLab(v){
 return v&&typeof v.scene==='string'&&Object.hasOwn(scenes,v.scene)&&
  [v.shape,v.detail,v.seed].every((n,i)=>Number.isInteger(n)&&n>=0&&n<=(i===2?99999:100))
}
export function experiment(p,v){
 const q={...p,mode:v.scene,choice:{mode:v.scene},layers:{[v.scene]:1},audio:v.scene==='vinyl',lab:{...v}}
 q.choices=Object.keys(scenes).map(mode=>({mode,link:scenes[mode][3]}))
 const h=p.traits
 q.reveal=smooth((p.t-.57)/.29)
 q.speed=.22+h.depth*.51+.4*h.pulse
 // Palette area is allocated per element. The midpoint always contains both sources.
 const signature=(s,bg)=>contrast(s.pigment,bg)>1.32?s.pigment:contrast(s.ink,bg)>1.8?s.ink:s.paper
 function surface(source,other,influence){
  const {paper,ink}=source,low=signature(source,paper)
  const high=mixHex(low,signature(other,paper),smooth(influence/.28))
  return {paper,ink,low,high}
 }
 q.surfaces=[surface(p.a,p.b,p.t),surface(p.b,p.a,1-p.t)]
 q.stock=q.surfaces[+(q.reveal>.5)]
 return q
}
export function frame(p,narrow){
 const {step,grid,pulse,depth,bind}=p.traits
 if(narrow)return p.mode==='terrain'?[6,13,88,24,0,0,100,100]:[6,11,88,20,0,31,100,55]
 if(p.mode==='terrain')return [4.3+grid*4,13+step*4,53-10*depth,40-8*grid,0,0,100,100]
 if(p.mode==='vinyl')return [5,14,36+bind*3,23+3*pulse,42,0,59,100]
 return [5,27-6*step,34+grid*4,41+step*5,40,0,59,90]
}
const tau=2*Math.PI
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
function mixHex(a,b,t){
 const end=rgb(b)
 return '#'+rgb(a).map((v,i)=>Math.round(v+(end[i]-v)*t).toString(16).padStart(2,'0')).join('')
}
const tint=(a,b,t)=>{
 let [r,g,k]=rgb(a),[x,y,z]=rgb(b)
 return 'rgb('+Math.round(r+(x-r)*t)+','+Math.round(g+(y-g)*t)+','+Math.round(k+(z-k)*t)+')'
}
const hash=(i)=>{const v=Math.sin(i*137.19+19.2)*17192.847;return v-Math.floor(v)}
export function sandbox(){
 let grooveKey='',disc,skies=[{},{}]
 let pull=null,vel=Array(8).fill(0),pos=vel.slice()
 let scratch=0,angle=0
 const drag=(id,delta)=>{pull=[id,clamp(delta*3,-.85,.85)]}
 const release=()=>{pull=null}
 const spin=r=>scratch+=r
 const reset=()=>{pull=null;pos.fill(0);vel.fill(0);scratch=0;angle=0}
 function draw(c,p,id,phase,x,y,areas,narrow,listening,names,dt){
  const {seed,shape,detail}=p.lab,h=p.traits
  const A=shape/100,B=detail/100
  const {paper,ink,high,low}=p.stock
  const w=c.canvas.width,g=c.canvas.height
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,g);areas.length=0
  function path(q,fill,stroke,width=1){
   if(fill){c.fillStyle=fill;c.fill(q)}
   if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(q)}
  }
  function hit(q,i){areas.push([q,i,c.getTransform()])}
  function ellipse(x,y,u,v=u,r=0){const q=new Path2D();q.ellipse(x,y,u,v,r,0,tau);return q}
  function line(x,y,u,v,col,size){let q=new Path2D();q.moveTo(x,y);q.lineTo(u,v);path(q,null,col,size)}
  function gradient(x,y,end,z,colors){
   const gr=c.createLinearGradient(x,y,end,z)
   colors.forEach((h,i)=>gr.addColorStop(i/(colors.length-1),h));return gr
  }
  function color(i,bg=paper){
   const source=((i*5+seed)%8+.5)/8<p.t?p.b:p.a
   return contrast(source.pigment,bg)>1.26?source.pigment:contrast(source.ink,bg)>1.5?source.ink:source.paper
  }
  function terrain({paper,ink,low,high},cache){
   // Draw the sky once per projection. The eight moving ridge envelopes are also hit targets.
   const stamp=[w,g,paper,ink,high,seed,Math.round(B*100),Math.round(h.depth*100),narrow].join()
   if(stamp!==cache.key){
    cache.key=stamp;const sky=cache.canvas=document.createElement('canvas');sky.width=w;sky.height=g
    const s=sky.getContext('2d')
    const radius=Math.min(w*.24,g*(narrow?.12:.177))*(.85+hash(seed)*.32),cx=w*(narrow?.69:.737+.06*hash(seed+10)),cy=g*(narrow?.49:.389)
    const sun=contrast(ink,paper)>4.5?ink:low
    s.fillStyle=paper;s.fillRect(0,0,w,g)
    s.fillStyle=sun
    for(let k=0;k<Math.round(w*g/1900);k++){
     s.globalAlpha=hash(k+seed)*.42;s.beginPath()
     s.arc(hash(k*7)*w,hash(23*k+seed)*g,(.2+hash(k)*.9)*w/1250,0,tau);s.fill()
    }
    s.globalAlpha=1
    s.save();s.beginPath();s.arc(cx,cy,radius,0,tau);s.clip()
    const haze=s.createLinearGradient(cx,cy-radius,cx,cy+radius)
    haze.addColorStop(0,sun);haze.addColorStop(.55,sun);haze.addColorStop(1,high)
    s.fillStyle=haze;s.fillRect(0,0,w,g)
    const pitch=radius/(22+B*24)
    s.fillStyle=paper
    for(let i=0;i<radius*1.35;i+=pitch)s.fillRect(cx-radius,cy-.34*radius+i,radius*2,pitch*.75*i/radius)
    s.restore()
    s.strokeStyle=ink;s.lineWidth=g/1300;s.globalAlpha=.34
    for(let k=0;k<3;k++){s.beginPath();s.ellipse(cx,cy,radius*(1.5+.42*k),radius*(.3+.1*k),-.55,0,tau);s.stroke()}
   }
   c.drawImage(cache.canvas,0,0)
   const n=Math.ceil(Math.min(300,w/3)),step=w/n
   const field=(narrow?.42:.44),amp=(narrow?.048:.092)*(.48+1.14*A)
   const lines=5+Math.round(B*15+h.echo*6),bands=Array.from({length:8},()=>new Float32Array(n+1))
   for(let j=0;j<8;j++){
    const arr=bands[j]
    for(let k=0;k<=n;k++){
     const u=k/n,drift=phase*.46+x*(.3+h.depth)*.48
     const f=u*(4+h.grid*5+h.bind)+j*.81+seed*.85+drift
     const wave=Math.sin(f)*.8+Math.cos(f*2.31+seed+j*.11)*.26+Math.sin(f*4.1+seed*.43)*.095+Math.cos(f*7.4)*.033
     let z=field+.065*j+amp*wave+Math.cos(j*.8+u*3.9+phase*.2)*.024
     if(!narrow)z+=.162*(1-smooth(u/.68))*(1-j/8)
     else z+=.06*(1-u)
     z+=(y*.025)*(j/7)-.025*(j===id)
     const floor=narrow?.395:.558-.233*smooth((u-.48)/.24)
     z=clamp(z,floor+.021*j,.724+j*.028)
     if(j)z=Math.max(bands[j-1][k]/g+.02,z)
     const snap=22+23*h.grid
     arr[k]=g*(z*(1-h.grid*.48)+Math.floor(z*snap)/snap*h.grid*.48)
    }
   }
   for(let j=0;j<8;j++){
    const arr=bands[j],next=bands[j+1],hue=color(j,paper)
    const q=new Path2D();q.moveTo(0,g)
    for(let k=0;k<=n;k++)q.lineTo(k*step,arr[k])
    q.lineTo(w,g);q.closePath()
    const base=j===id?high:hue
    path(q,gradient(0,g*(field+j*.065),0,g*(field+j*.065+.16),[tint(base,paper,j===id?0:.12+j*.068),paper]))
    hit(q,j)
    c.beginPath()
    for(let l=1;l<lines;l++){
     const a=l/lines
     for(let k=0;k<=n;k++){
      let z=arr[k]*(1-a)+(next?next[k]:g*1.05)*a
      if(k)c.lineTo(k*step,z);else c.moveTo(0,z)
     }
    }
    c.lineWidth=Math.max(.6,g*.001);c.strokeStyle=j===id?ink:paper;c.globalAlpha=j===id?.53:.68;c.stroke()
    c.globalAlpha=1;path(q,null,j===id?ink:tint(base,ink,.29),g*.0016)
   }
   c.fillStyle=gradient(0,g*.77,0,g,[paper+'00',paper+'ea',paper]);c.fillRect(0,.77*g,w,.23*g)
  }
  function vinyl(){
   const r=Math.min(w*.446,g*.402),cx=w*.5,cy=g*.511
   const key=[Math.round(r),low,high,A,seed,h.pulse,h.bind].join()
   if(grooveKey!==key){
    grooveKey=key;disc=document.createElement('canvas')
    const size=Math.min(1540,Math.ceil(r*2)+4);disc.width=size;disc.height=size
    const s=disc.getContext('2d');s.translate(size/2,size/2);s.scale((size-4)/1000,(size-4)/1000)
    s.beginPath();s.arc(0,0,497,0,tau)
    let gr=s.createConicGradient(hash(seed)*tau,0,0)
    const colors=['#080910','#16151d','#32333c',tint('#868892',high,.36),'#24232b','#111119','#0d0c12','#16141d','#0b0b11','#191822','#191925','#0b0b11']
    for(let i=0;i<=48;i++)gr.addColorStop(i/48,colors[i%12])
    s.fillStyle=gr;s.fill();s.lineWidth=3;s.strokeStyle='#888888';s.stroke()
    for(let i=0;i<8;i++){
     const r=204+i*36
     for(let k=0;k<6+Math.round(12*A);k++){
      s.strokeStyle=k%2?'#ffffff32':'#000000b0';s.lineWidth=.85
      s.beginPath();s.arc(0,0,r+k*32/(6+Math.round(12*A)),0,tau);s.stroke()
     }
     s.beginPath();s.arc(0,0,r,0,tau);s.lineWidth=3;s.strokeStyle='#000b';s.stroke()
    }
   }
   c.translate(cx,cy);c.scale(r/500,r/500)
   angle+=(listening?1.45:.064)*dt
   c.save();c.rotate(x*.14+Math.sin(phase*.3)*.1+scratch*.14)
   c.drawImage(disc,-502,-502,1004,1004);c.restore()
   for(let i=0;i<8;i++){
    const ring=new Path2D();ring.arc(0,0,491-i*36,0,tau);ring.moveTo(455-i*36,0);ring.arc(0,0,455-i*36,0,tau,true)
    hit(ring,i)
    if(i===id)path(ring,color(i)+'66',ink,1.1)
   }
   c.save();c.rotate(scratch+angle)
   const label=ellipse(0,0,181)
   path(label,high);hit(label,id)
   const fg=contrast(high,'#101010')>4.5?'#101010':'#ffffff'
   c.save();c.clip(label)
   const rays=8+Math.round(B*34)+id
   for(let i=0;i<rays;i++){
    c.rotate(tau/rays)
    const q=new Path2D();q.moveTo(24,0);q.quadraticCurveTo(120,90+80*hash(seed),210,0)
    q.quadraticCurveTo(140,135+87*B,24,0);path(q,fg)
   }
   c.restore()
   path(ellipse(0,0,50),high);path(ellipse(0,0,11),'#08090a',fg,2)
   c.font='20px Mono';c.textAlign='center';c.fillStyle=fg
   c.fillText(pad(id+1),0,-20)
   c.restore()
   // The pickup follows the actual active groove.
   const radius=472-36*id
   const tx=radius*.92,ty=-radius*.392
   line(467,-333,tx,ty,'#111111',20)
   line(465,-335,tx,ty,'#deddd9',9)
   path(ellipse(465,-335,33),'#18191d','#999',3);path(ellipse(465,-335,16),'#bbb')
   c.save();c.translate(tx,ty);c.rotate(-.5);c.fillStyle=ink;c.fillRect(-24,-17,56,34);c.fillStyle=paper;c.fillRect(-13,-8,27,16);c.restore()
  }
  function hanging(){
   c.scale(w/1000,g/800)
   const reach=40+A*18
   const joint=(x1,y1,x2,y2)=>line(x1,y1,x2,y2,ink,1.65)
   const next=[]
   function arm(cx,cy,j,level){
    const swing=.045*Math.sin(phase*1.1+j+seed)+x*.04
    const width=reach*(2**(2-level))
    const rise=width*swing+10*Math.sin(seed+j)+y*9
    const ax=cx-width,bx=cx+width,ay=cy+rise,by=cy-rise
    joint(ax,ay,bx,by);path(ellipse(cx,cy,4),ink)
    for(let k=0;k<2;k++){
     const px=k?bx:ax,py=k?by:ay,idx=j*2+k
     if(level<2){
      const target=py+(level===0?105:109)+hash(idx+seed)*51
      joint(px,py,px,target);arm(px,target,idx,level+1)
     }else{
      const len=56+hash(seed+idx)*102+26*h.bind+31*h.step*(idx%2)
      const t=pos[idx]
      const force=-t*(17+6*hash(idx+seed))-2.1*vel[idx]+1.35*Math.sin(phase*2+idx*3)+x*2.1
      vel[idx]+=force*dt
      pos[idx]=clamp(t+vel[idx]*dt,-.85,.85)
      if(pull&&pull[0]===idx){pos[idx]=pull[1];vel[idx]=0}
      const a=pos[idx],u=clamp(px+len*Math.sin(a),74,926),v=Math.min(599,py+len*Math.cos(a))
      joint(px,py,u,v);next.push([u,v,idx,a]);path(ellipse(px,py,3),ink)
     }
    }
   }
   joint(500,0,500,108);arm(500,108,0,0)
   for(const [u,v,i,tilt] of next){
    c.save();c.translate(u,v);c.rotate(-tilt+.55*Math.sin(seed+i+phase*.51))
    const radius=(32+hash(seed+i*9)*24)*(i===id?1.17:1)*(.76+B*.52)
    const hue=color(i),type=(seed+i*7)%4
    let q
    if(type===0){q=new Path2D();q.moveTo(0,0);q.bezierCurveTo(-radius*2,radius,-radius,2*radius,0,2.45*radius);q.bezierCurveTo(1.3*radius,1.5*radius,radius,radius,0,0)}
    else if(type===1){q=ellipse(0,radius,radius);q.moveTo(radius*.5,radius);q.arc(0,radius,radius*.5,0,tau,true)}
    else if(type===2){q=new Path2D();q.moveTo(0,0);q.lineTo(radius,radius*1.87);q.lineTo(-radius,radius*1.87);q.closePath()}
    else{q=new Path2D();q.roundRect(-radius*.62,0,1.24*radius,2*radius,radius*.62)}
    const fill=gradient(-radius,0,radius,radius,[tint(hue,'#000000',.45),hue,tint(hue,'#ffffff',.38),hue])
    path(q,fill,i===id?ink:paper,i===id?3.4:1.1);hit(q,i)
    if(i===id){path(ellipse(0,-6,7),ink)}
    c.restore()
   }
  }
  c.save()
  if(p.mode==='terrain'){
   // The paper boundary tracks the CSS title mask. Clip both inks at the same pixel.
   const cut=Math.round(w*(1-p.reveal))
   for(let i=0;i<2;i++){
    const width=i?w-cut:cut
    if(!width)continue
    c.save();c.beginPath();c.rect(i?cut:0,0,width,g);c.clip()
    areas.length=0
    terrain(p.surfaces[i],skies[i])
    c.restore()
   }
  }
  else if(p.mode==='vinyl')vinyl()
  else hanging()
  c.restore()
 }
 return {draw,drag,release,reset,spin}
}
