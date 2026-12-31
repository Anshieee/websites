import type {Design} from './design'
import {engines} from './design'
const {sin,cos,PI}=Math,TAU=PI*2
type C=CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D
export function generate(c:C,d:Design,w:number,h:number,fast:boolean){
 if(!(engines as readonly string[]).includes(d.art))return false
 const {art,phase:P,ink,bg,accent,alt,frequency:n,folds}=d
 const warp=d.warp/100,noise=d.drive/100
 let seed=d.seed+97
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const k=Math.min(w,h)/560
 c.save();c.translate(w/2,h/2);c.scale(k,k)
 const grad=c.createLinearGradient(-202,-140,180,200)
 grad.addColorStop(0,accent);grad.addColorStop(.39,ink);grad.addColorStop(.67,alt);grad.addColorStop(1,accent)
 c.strokeStyle=grad;c.fillStyle=grad;c.lineCap='round';c.lineJoin='round'
 const line=(m:number,fn:(p:number)=>[number,number])=>{
  c.beginPath()
  for(let j=0;j<=m;j++){const [x,y]=fn(j/m);if(j)c.lineTo(x,y);else c.moveTo(x,y)}
  c.stroke()
 }
 if(art==='Filament'){
  c.rotate(P%TAU);c.lineWidth=1.6
  const count=48+n*4
  for(let i=0;i<count;i++){
   const a=i/count*TAU,b=a*folds+P,r=146+warp*37*cos(b)
   c.beginPath()
   c.ellipse(r*cos(a),r*sin(a),83+25*sin(b),12+(1+cos(b))*(15+noise*19),a+.9+sin(b)*warp,0,TAU)
   c.globalAlpha=.085;c.fill();c.globalAlpha=.85;c.stroke()
  }
 }else if(art==='Terrain'){
  c.rotate(.14*sin(P))
  const rows=n*2+13
  for(let i=0;i<=rows;i++){
   const v=i/rows
   c.beginPath()
   for(let j=0;j<=130;j++){
    const u=j/130,x=(u-.5)*443+v*67-32
    const swell=sin(u*folds*3+P+v*7)+cos(15*u-v*6+P)*noise
    const y=-98+v*300+u*38-(1+warp*swell)*sin(u*PI)*(68+45*sin(v*6.28+P))
    c.lineTo(x,y)
   }
   c.lineWidth=2.1;c.stroke()
  }
 }else if(art==='Nebula'){
  for(let layer=0;layer<4;layer++){
   c.fillStyle=[accent,ink,alt,ink][layer];c.globalAlpha=.55+layer*.13;c.beginPath()
   const count=(fast?135:370)+n*(fast?6:30)
   for(let j=0;j<count;j++){
    const radius=Math.sqrt(rand()),a=(j%folds)*TAU/folds+P+radius*(3+warp*7)+(rand()-.5)*noise*1.8
    const r=radius*(190+60*sin(3*a+P))+(rand()-.5)*50*noise
    const x=r*cos(a),y=r*sin(a)*.91+(rand()-.5)*55*noise
    c.moveTo(x+1,y);c.arc(x,y,.7+rand()*(3.4-radius*2),0,TAU)
   }
   c.fill()
  }
 }else if(art==='Chorus'){
  const txt=d.title.toUpperCase().slice(0,18),rows=3+Math.floor(n*.52)
  c.textAlign='center';c.textBaseline='middle';c.font=d.font.style+' '+d.font.weight+' 100px '+d.font.stack
  const sx=420/Math.max(1,c.measureText(txt).width)
  for(let i=0;i<rows;i++){
   const a=i/rows*folds+P
   c.save();c.translate(sin(a)*warp*42,(i-(rows-1)/2)*430/rows)
   c.transform(sx,noise*cos(a)*sx*.36,0,5.3/rows,0,0)
   if(i%3===0){c.lineWidth=1.9;c.strokeText(txt,0,0)}else c.fillText(txt,0,0)
   c.restore()
  }
 }else if(art==='Lattice'){
  const vertex=(u:number,v:number):[number,number]=>{
   const a=u*TAU,r=141+(v-.5)*107+cos(a*folds+P+v*2.7)*warp*54,z=sin(a*folds+v*4+P)*noise*75
   return [r*cos(a),r*sin(a)*.64+(v-.5)*130+z]
  }
  c.lineWidth=1.25
  for(let i=0;i<=n+6;i++)line(fast?80:200,u=>vertex(u,i/(n+6)))
  for(let i=0;i<(n+6)*3;i++)line(20,v=>vertex(i/((n+6)*3),v))
 }else if(art==='Torrent'){
  const count=100+n*(fast?12:32)
  for(let i=0;i<count;i++){
   const a=rand()*TAU,r=Math.sqrt(rand())*205
   let x=r*cos(a),y=r*sin(a)
   c.beginPath();c.moveTo(x,y);c.lineWidth=rand()*2.1+.48
   for(let j=0;j<20;j++){
    const theta=sin(x*.011*folds+P)+cos(y*.016+P)*warp*4+noise*cos(.042*(x-y))
    x+=3*cos(theta);y+=3*sin(theta);c.lineTo(x,y)
   }
   c.stroke()
  }
 }else if(art==='Resonance'){
  c.lineWidth=1.65
  for(let i=0;i<2;i++)for(let j=1;j<=24+n;j++){
   const r=j/(24+n)*198
   line(fast?72:180,u=>{
    const a=u*TAU,rr=r+warp*22*sin(a*folds+P+i+noise*r/26)
    return [rr*cos(a)+41*(i?1:-1),rr*sin(a)*1.04+23*sin(P+i*4)]
   })
  }
 }else{
  const count=n*2+8
  for(let i=0;i<count;i++){
   const a=TAU*i/count,r=143+warp*54*cos(a*folds+P)
   const x=cos(a)*r,y=sin(a)*r*.93+sin(P+3*a)*26
   const radius=15+(1+sin(folds*a+P))*12+rand()*noise*20
   const g=c.createRadialGradient(x-radius*.36,y-radius*.54,0,x,y,radius)
   g.addColorStop(0,'#fff');g.addColorStop(.29,alt);g.addColorStop(.62,accent);g.addColorStop(.93,ink);g.addColorStop(1,bg)
   c.fillStyle=g;c.beginPath();c.arc(x,y,radius,0,TAU);c.fill()
  }
 }
 c.restore();return true
}
// Additional passes use one cached surface. No readback during playback.
export function printFX(c:C,copy:C,d:Design,w:number,h:number){
 const {engineFX:fx,frequency,phase}=d,p=d.effectMix/100
 if(fx==='Clean'||!p)return
 copy.clearRect(0,0,w,h);copy.drawImage(c.canvas,0,0)
 c.save()
 const n=Math.min(22,frequency)
 if(fx==='Slice'||fx==='Mirror'||fx==='Scatter'){
  c.clearRect(0,0,w,h)
  for(let j=0;j<n;j++){
   const a=Math.round(j*h/n),b=Math.round((j+1)*h/n)
   const delta=sin(phase+j*(fx==='Scatter'?33.52:.7))*p*w*(fx==='Scatter'?.21:.13)
   c.save()
   if(fx==='Mirror'&&j%2){c.translate(w,0);c.scale(-1,1)}
   c.drawImage(copy.canvas,0,a,w,b-a,delta,a,w,b-a)
   c.drawImage(copy.canvas,0,a,w,b-a,delta+(delta>0?-w:w),a,w,b-a);c.restore()
  }
 }else if(fx==='Chromatic'){
  for(let j=0;j<2;j++){
   copy.globalCompositeOperation='source-in';copy.fillStyle=j?d.alt:d.accent;copy.fillRect(0,0,w,h)
   c.globalAlpha=.65*p;c.globalCompositeOperation='destination-over'
   c.drawImage(copy.canvas,(j?1:-1)*p*w*.11,0)
  }
  copy.globalCompositeOperation='source-over'
 }else{
  c.translate(w/2,h/2)
  for(let j=1;j<=n;j++){
   c.save();const u=j/n
   if(fx==='Echo'){c.translate(u*p*w*.3,u*p*h*.22);c.globalCompositeOperation='destination-over'}
   else if(fx==='Tunnel'){const k=1-u*.93;c.scale(k,k);c.rotate(u*p*PI*1.2)}
   else{c.rotate(u*p*PI*.65);c.translate(u*w*.09,-u*h*.09)}
   c.globalAlpha=(1-u*.83)*p*.81
   c.drawImage(copy.canvas,-w/2,-h/2);c.restore()
  }
 }
 c.restore()
}
