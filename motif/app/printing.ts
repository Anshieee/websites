import {Design} from './design'
import {generate,printFX} from './engines'
import frames from './frames.json'

type Source=Design['sources'][number]
export const photo=(s:Source)=>s.site.cover.startsWith('/covers/')?
 (frames as Record<string,string[]>)[s.site.id]?.[s.profile[9]]||s.site.cover:s.site.cover
const {sin,cos,PI}=Math,turn=2*PI
type Surface=CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D
type Picture=HTMLImageElement|ImageBitmap
function cover(c:Surface,img:Picture|undefined,w:number,h:number,s:Source){
 const iw=img&&("naturalWidth" in img?img.naturalWidth:img.width),ih=img&&("naturalHeight" in img?img.naturalHeight:img.height)
 if(img&&iw&&ih){
  const k=Math.max(w/iw,h/ih)
  const a=k*iw,b=k*ih
  c.drawImage(img,(w-a)/2,(h-b)/2,a,b)
 }else{
  const g=c.createLinearGradient(0,0,w,h)
  s.colors.forEach((col,i)=>g.addColorStop(i/2,col))
  c.fillStyle=g;c.fillRect(0,0,w,h)
 }
}
// Generate a single image field, with the area occupied by each reference
// proportional to its influence. Feather each seam through a separate mask.
function field(c:Surface,layer:Surface,images:Map<string,Picture>,d:Design,w:number,h:number){
 c.clearRect(0,0,w,h)
 const sources=d.sources.slice()
 const i=sources.indexOf(d.photoLead)
 if(i>0)sources.unshift(...sources.splice(i,1))
 let x=0
 sources.forEach((s,index)=>{
  const share=d.shares[d.sources.indexOf(s)]
  const photoURL=photo(s),img=images.get(photoURL)
  const width=share*w,feather=Math.min(width*.36,52)
  if(index===0){
   cover(c,img,w,h,s)
  }else{
   layer.clearRect(0,0,w,h)
   cover(layer,img,w,h,s)
   layer.save();layer.globalCompositeOperation='destination-in'
   const mask=layer.createLinearGradient(x-feather,0,x+feather,0)
   mask.addColorStop(0,'transparent');mask.addColorStop(1,'#000')
   layer.fillStyle=mask;layer.fillRect(0,0,w,h);layer.restore()
   c.drawImage(layer.canvas,0,0)
  }
  x+=width
 })
}
// Apply refraction before the print pass.
function refract(c:Surface,layer:Surface,d:Design,w:number,h:number,t:number){
 const amp=(d.warp+.5*d.drive)*w*.00105
 c.clearRect(0,0,w,h)
 if(!amp){c.drawImage(layer.canvas,0,0);return}
 for(let y=0;y<h;y+=3){
  const v=y/h
  const offset=sin(turn*v*(.5+.17*d.folds)+d.phase+t)*.68+cos(v*(4.8+.74*d.frequency)+t)*.32
  c.drawImage(layer.canvas,amp*(1+offset),y,w-2*amp,3,0,y,w,3)
 }
}
function shape(c:Surface,d:Design,w:number,h:number,t:number){
 const {bg,ink,accent,alt,phase,folds,art}=d
 const warp=d.warp*.01
 const k=Math.min(w,h)/520
 c.save()
 c.translate(w/2,h/2);c.scale(k,k)
 c.rotate(sin(phase)*.42+sin(.55*t)*.27)
 const petals=art==='Bloom'
 const n=petals?folds*3+5:w<100?48:w<345?100:216
 const sections=[]
 for(let j=0;j<n;j++){
  const a=turn*j/n
  const wave=a*folds+t+phase+sin(a*d.frequency)*d.drive*.015
  const depth=sin(a+.4+t*.31)*.72+cos(wave)*.28
  if(petals){
   const b=a+t*.09
   const r=92+34*sin(wave)*warp
   sections.push({x:r*cos(b),y:r*sin(b),rx:103+warp*36*cos(wave+.8),ry:17+25*(1+sin(a*3+t))*.5,rotation:b+.35+warp*.81*cos(wave+1),depth,wave})
  }else if(art==='Ribbon'){
   const b=2*a+phase*.21
   const r=121+(29+warp*52)*cos(3*a+t*.56)
   const z=sin(3*a+t*.56)
   sections.push({x:r*cos(b),y:r*sin(b)*.92,rx:70+warp*34*sin(wave),ry:8+13*(1+cos(wave))*.5,rotation:b+.65+warp*1.42*cos(wave)+t*.33,depth:z,wave})
  }else{
   const r=151+warp*48*sin(wave)
   const rx=83+28*warp*cos(wave-.4)+depth*19
   sections.push({x:r*cos(a),y:r*sin(a)*(.69+.13*sin(t))+51*warp*cos(wave),rx,ry:rx*(.54+.24*sin(wave+.9)),rotation:a+.47+.64*warp*sin(wave+t*.22),depth,wave})
  }
 }
 sections.sort((a,b)=>a.depth-b.depth)
 for(const {x,y,rx,ry,rotation,depth,wave} of sections){
  c.save();c.translate(x,y);c.rotate(rotation)
  const g=c.createLinearGradient(-rx,-ry,rx,ry*.6)
  const shine=.43+.21*sin(wave+depth+t*.28)
  g.addColorStop(0,ink);g.addColorStop(.13,accent);g.addColorStop(shine,alt)
  g.addColorStop(shine+.055,'#fff');g.addColorStop(shine+.18,accent)
  g.addColorStop(.9,alt);g.addColorStop(1,bg)
  c.beginPath();c.ellipse(0,0,rx,ry,0,0,turn)
  c.globalAlpha=petals?.8:1;c.fillStyle=g;c.fill()
  c.fillStyle='rgba(9,3,23,'+(.24-.215*depth)+')';c.fill()
  c.strokeStyle='rgba(255,255,255,'+(.49+.3*depth)+')';c.lineWidth=1.04;c.stroke()
  c.restore()
 }
 c.restore()
}
function plates(c:Surface,d:Design,images:Map<string,Picture>,field:HTMLCanvasElement|OffscreenCanvas,w:number,h:number,t:number){
 const {art,phase,photoMix,warp,folds}=d
 const blend=photoMix/100,force=warp/100
 if(art==='Prism'){
  const segments=2*folds+6,da=turn/segments,r=.477*Math.min(w,h)
  c.save();c.translate(w/2,h/2);c.rotate(.1*t+phase*.15)
  for(let k=0;k<segments;k++){
   c.save();c.rotate(k*da)
   const edge=r*(1-force*.15*(1+sin(k*da*3+t)))
   c.beginPath();c.moveTo(-.65,-.5);c.lineTo(edge,-.52)
   c.lineTo(edge*cos(da)-.55*sin(da),edge*sin(da)+.55*cos(da));c.closePath();c.clip()
   if(k%2){c.rotate(da);c.scale(1,-1)}
   const gl=c.createLinearGradient(0,0,r,r*.25)
   gl.addColorStop(0,d.ink);gl.addColorStop(.4,d.accent);gl.addColorStop(1,d.alt)
   c.fillStyle=gl;c.fillRect(-1,-1,r+2,r+2)
   c.globalAlpha=blend;c.drawImage(field,-r*.21*force,-r*(.14+.26*force*(1+cos(phase+t*.53+k*.4))),r*(1.1+.21*force),r*1.6)
   c.fillStyle=k%2?'#06001842':'#fff2';c.globalAlpha=1;c.fillRect(-1,-1,r+2,r+2)
   c.restore()
  }
  c.restore()
 }else if(art==='Weave'){
  const n=folds+3,size=Math.min(w,h)*.91,cell=size/n
  c.save();c.translate((w-size)/2,(h-size)/2)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const odd=(x+y)%2
   const u=x*cell,v=y*cell,shift=force*cell*.3*sin((odd?x:y)+t+phase)
   c.save();c.translate(u+cell*.5,v+cell*.5)
   if(odd)c.rotate(PI/2)
   c.translate(-cell*.5,-cell*.5+shift)
   const band=cell*(.995-force*.23)
   c.beginPath();c.roundRect(-.4,0,cell+.8,band,d.radius*.12);c.clip()
   c.fillStyle=odd?d.accent:d.alt;c.fillRect(-1,0,cell+2,cell)
   c.globalAlpha=blend;c.drawImage(field,(odd?n-y-1:x)*w/n,(odd?x:y)*h/n,w/n,h/n,-.5,0,cell+1,band)
   const shade=c.createLinearGradient(0,0,cell,0)
   shade.addColorStop(0,'#04000a55');shade.addColorStop(.4,'#fff2');shade.addColorStop(1,'#08001644')
   c.globalAlpha=1;c.fillStyle=shade;c.fillRect(-1,0,cell+2,cell);c.restore()
  }
  c.restore()
 }else if(art==='Fusion'){
  c.save()
  c.beginPath();c.roundRect(w*.025,h*.025,w*.95,h*.95,d.radius);c.clip()
  const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,d.accent);g.addColorStop(.5,d.bg);g.addColorStop(1,d.alt)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.globalAlpha=blend;c.drawImage(field,0,0)
  c.restore()
 }else if(art==='Shutters'){
  const n=folds*2+1,sw=w/n
  for(let i=0;i<n;i++){
   const height=h*.78
   const y=h*.11+h*.103*force*sin(i*1.27+phase+t)
   c.save();c.translate(i*sw,y)
   c.beginPath();c.roundRect(0,0,sw+.5,height,d.radius*.25);c.clip()
   c.fillStyle=i%2?d.accent:d.alt;c.fillRect(0,0,sw+.5,height)
   c.globalAlpha=blend;c.drawImage(field,i*sw,i%2?h*.07:0,sw,i%2?h*.86:h,0,0,sw+.5,height)
   c.restore()
  }
 }else if(art==='Collage'){
  const sources=d.sources.filter(s=>s!==d.photoLead).slice(0,5).reverse()
  if(sources.length<2)sources.push(sources[0]||d.photoLead)
  sources.push(d.photoLead)
  sources.forEach((s,i)=>{
   const last=i===sources.length-1,q=last?0:(i/(sources.length-2)-.5)*2
   const share=d.shares[d.sources.indexOf(s)]
   const pw=w*(.34+.3*share),ph=h*(.49+.27*share)
   c.save();c.translate(w*(.5+q*(.15+.082*force)),h*(last?.57:.44)+h*(.02+d.drive*.00135)*sin(t+i+phase))
   c.rotate(q*(.05+folds*.024+.007*d.frequency+d.drive*.0025)+.07*sin(t*1.6+i+.8)*force-.046)
   c.translate(-pw/2,-ph/2);c.beginPath();c.roundRect(0,0,pw,ph,d.radius)
   c.shadowColor='#07030f42';c.shadowBlur=18;c.shadowOffsetY=7
   c.fillStyle=i%2?d.alt:d.accent;c.fill();c.shadowColor='transparent';c.clip()
   c.globalAlpha=blend;cover(c,images.get(photo(s)),pw,ph,s)
   c.restore()
  })
 }else{
  const made=generate(c,d,w,h,w<345)
  if(!made)shape(c,d,w,h,t)
  if(blend){
   c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=blend
   c.drawImage(field,0,0);c.restore()
  }
 }
}

const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
function channels(hex:string){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))}
// Ordered dithering, a dot screen and line screens are calculated from the
// actual luminance after mixing. All pixel work is bounded to the hero.
function develop(c:Surface,d:Design,w:number,h:number){
 if(!(d.dither||d.texture||d.duo))return
 const img=c.getImageData(0,0,w,h),p=img.data
 let dark=channels(d.ink),paper=channels(d.bg)
 const tint=channels(d.alt)
 if(dark[0]+2*dark[1]+dark[2]>paper[0]+2*paper[1]+paper[2])[dark,paper]=[paper,dark]
 const amount=d.dither/100,grain=d.texture*.53,duo=d.duo*.01
 const cell=d.dot,halftone=d.screen==='Halftone',lines=d.screen==='Lines',noise=d.screen==='Grain'
 let rand=d.seed+137
 for(let i=0;i<p.length;i+=4){
  if(!p[i+3])continue
  const x=(i/4)%w,y=Math.floor(i/(4*w))
  const l=(p[i]*.23+p[i+1]*.69+p[i+2]*.08)/255
  rand=(Math.imul(1664525,rand)+1013904223)>>>0
  const random=rand/4294967296
  const dx=x/(cell*2)%1-.5,dy=y/(cell*2)%1-.5
  const block=noise?(Math.imul(Math.floor(x/cell)+d.seed,1597334677)^Math.imul(Math.floor(y/cell)+1,3812015801))>>>0:0
  const threshold=halftone?Math.min(1,(dx*dx+dy*dy)*3.2):lines?(x+y)%(cell*2)/(cell*2):noise?((Math.imul(block^(block>>>15),2246822519)>>>0)/4294967296):
    (bayer[(Math.floor(y/cell)%4)*4+Math.floor(x/cell)%4]+.5)/16
  const adjust=(random-.5)*grain*2
  const ramp=l<.5?l*2:(1-l)*2
  for(let j=0;j<3;j++){
   const mid=(l<.5?dark[j]:paper[j])*(1-ramp)+tint[j]*ramp
   p[i+j]=(p[i+j]*(1-duo)+mid*duo)*(1-amount)+(l>=threshold?paper[j]:dark[j])*amount+adjust
  }
 }
 c.putImageData(img,0,0)
}

export function printer(make:()=>Surface){
 const layer=make(),fieldCtx=make(),original=make()
 let previous=''
 return (c:Surface,d:Design,w:number,h:number,images:Map<string,Picture>,key:string)=>{
  if(original.canvas.width!==w||original.canvas.height!==h){
   for(const {canvas} of [layer,fieldCtx,original]){canvas.width=w;canvas.height=h}
   previous=''
  }
  if(c.canvas.width!==w||c.canvas.height!==h){c.canvas.width=w;c.canvas.height=h}
  c.clearRect(0,0,w,h)
  if(d.art!=='Collage'&&d.photoMix){
   if(!key||key!==previous){field(original,layer,images,d,w,h);previous=key}
   refract(fieldCtx,original,d,w,h,0)
  }
  plates(c,d,images,fieldCtx.canvas,w,h,0)
  printFX(c,layer,d,w,h)
  develop(c,d,w,h)
 }
}
export type PrintJob={d:Design,w:number,h:number,key:string,recipe:string}
