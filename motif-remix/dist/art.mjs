import {contrast,pad,clamp} from './engine.mjs'
export const names=['Vellum','Tension','Pigment','Relief','Offcut','Grain','Imprint','Drift']
const tau=2*Math.PI
const col=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')
export function paint(c,p,chosen,phase,x,y,rect,areas,small=false){
 const {traits:h,a,b,t}=p
 const {width:w,height:g}=c.canvas
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,g);areas.length=0
 const s=Math.min(w/1000,g/780)
 const dx=(w-s*1000)/2,dy=(g-s*780)/2
 c.setTransform(s,0,0,s,dx,dy)
 const light='#ffffff',dark='#08090b'
 const ink=paper=>contrast(paper,dark)>contrast(paper,light)?dark:light
 const shade=(color,k)=>col(color,k>0?light:dark,Math.abs(k))
 const palette=(i,n=8)=>{
  let u=(i*5%n+.5)/n
  return col(a.pigment,b.pigment,clamp((t-u)*n+.5))
 }
 const surface=p.reveal>.35?b:a
 const accent=palette(0),edge=surface.ink
 const now=Math.sin(phase)*.035
 function shape(path,fill,stroke='',weight=1){
  c.fillStyle=fill;c.fill(path)
  if(stroke){c.strokeStyle=stroke;c.lineWidth=weight;c.stroke(path)}
 }
 function area(path,i){if(!small)areas.push([path,i,c.getTransform()])}
 function poly(points){
  let q=new Path2D();points.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();return q
 }
 function box(x,y,w,h,r=0){let q=new Path2D();q.roundRect(x,y,w,h,r);return q}
 function oval(x,y,w,h=w,r=0){let q=new Path2D();q.ellipse(x,y,w,h,r,0,tau);return q}
 function text(str,x,y,size,color,font='DM',align='left',max=950){
  c.fillStyle=color;c.font=size+'px '+font;c.textAlign=align;c.fillText(str,x,y,max)
 }
 function gloss(fill,x,y,X,Y,shine=.16){
  const gr=c.createLinearGradient(x,y,X,Y)
  gr.addColorStop(0,shade(fill,-.54));gr.addColorStop(.42,fill);gr.addColorStop(.81,shade(fill,shine));gr.addColorStop(1,fill);return gr
 }
 function fold(){
  const angle=-2.13-.31*h.depth-.12*h.step+now+x*.1
  const spread=2.15+h.depth*2.6+h.bind*.8+.09*y
  const cx=494+x*14,cy=413+y*14
  // Eight selectable signatures, each made of five individually shaded leaves.
  for(let n=0;n<40;n++){
   const i=Math.floor(n/5),j=n/39,u=angle+spread*j
   const lift=i===chosen?38:0
   const len=410+lift+32*Math.sin(j*5.8+phase*.7)+25*h.bind*Math.cos(i*5)
   const thick=108+57*h.depth+35*Math.sin(4*j+phase*.4)
   c.save();c.translate(cx,cy);c.rotate(u);c.transform(1,0,-.16+.15*Math.cos(j*6),1,0,0)
   const paper=box(-45,-thick,len+45,thick*2,3)
   const hue=n%5===4&&i===chosen?palette(3):accent
   const base=shade(hue,n%5===0?-.28:-.023*(n%5))
   shape(paper,gloss(base,-35,-thick,len,thick,i===chosen?.27:.06),'#ffffffbc',1.25)
   if(n%5===4){
    c.save();c.translate(len-17,-thick+14);c.rotate(Math.PI/2);text(pad(i+1),0,0,17,ink(base),'Mono');c.restore()
   }
   area(paper,i);c.restore()
  }
 }
 function orbit(){
  for(let k=7;k>=0;k--){
   let i=(k+chosen)%8,u=k/8*tau+phase*.2
   let cx=500+315*Math.cos(u)+x*30,cy=365+243*Math.sin(u)+y*29
   if(k===0){cx=490+35*x;cy=390+y*45}
   let R=k===0?211:92+38*Math.sin(u*3.2)
   c.save();c.translate(cx,cy);c.rotate(u*.7+x*.3);c.scale(1,.72+.19*Math.sin(u))
   for(let m=12;m>=0;m--){
    const ring=new Path2D();ring.arc(0,m*5,R,0,tau);ring.moveTo(R*.45,m*5);ring.arc(0,m*5,R*.45,0,tau,true)
    const f=k===0?accent:[palette(i),surface.ink,surface.paper][k%3]
    shape(ring,gloss(shade(f,m?-.38:0),-R,-R,R,R,.45),m?'':'#ffffff88');if(!m)area(ring,i)
   }
   c.restore()
  }
 }
 function slices(){
  const N=small?52:103
  for(let j=0;j<N;j++){
   const v=j/(N-1),i=Math.min(7,Math.floor(v*8)),shift=v*5.6+phase*.49
   const z=Math.sin(shift),theta=Math.cos(shift+.4)*.47+x*.18
   const R=(i===chosen?310:252)+45*Math.sin(v*7+y)+30*h.bind
   const slice=oval(501+z*96,224+v*332,R,80+38*h.depth,theta)
   const colour=palette(i)
   shape(slice,gloss(colour,180,540,800,240,.18),'#ffffffd0',1.6);area(slice,i)
  }
 }
 function broad(){
  // Widen the shelving grid on desktop without stretching glyphs.
  return clamp(w/(s*1000),1,1.88)
 }
 function shelf(accordion=false){
  const scale=accordion?1:broad()
  c.save();c.translate(500*(1-scale),0);c.scale(scale,1)
  const gap=accordion?2:6
  let left=10
  for(let i=0;i<8;i++){
   const active=i===chosen,wd=(active?365:(980-365-gap*7)/7)
   const ht=active?634:610-(80+100*h.bind)*(.5+.5*Math.sin(i*4+1))+Math.sin(phase+i)*8
   const top=710-ht
   const tone=active?accent:shade(palette(i),[0,.08,-.19,.17][i%4]),fg=ink(tone)
   if(accordion){
    const v=i%2?1:-1
    c.save();c.translate(left,top+14);c.transform(1,-v*(active?.048:.24),0,1,0,0)
   }else{c.save();c.translate(left,top)}
   const spine=box(0,0,wd,ht,accordion?0:5)
   shape(spine,tone,shade(tone,-.25))
   const shadow=c.createLinearGradient(0,0,wd,0)
   for(const [q,v] of [[0,'#0005'],[.035,'#fff3'],[.09,'#0001'],[.48,'#fff0'],[1,'#0003']])shadow.addColorStop(q,v)
   shape(spine,shadow);area(spine,i)
   if(active){
    c.save();c.scale(1/scale,1);text(pad(i+1)+'   /   08',24*scale,50,22,fg,'Mono')
    text(names[i],20*scale,160,70+22*(scale-1),fg,h.bind>.25?'Lora':'Tight','left',320*scale);c.restore()
    for(let k=0;k<76;k++){
     const ht=(14+Math.abs(115*Math.sin(k*.23+phase)*Math.sin(k*.11+1)))
     shape(box(28+k*4.1,361-ht,2.5,2*ht),fg)
    }
    c.save();c.scale(1/scale,1);text('FORM    '+pad(i+1),26*scale,ht-36,20,fg,'Mono');c.restore()
   }else{
    c.save();c.translate(wd*.66,21);c.scale(1/scale,1);c.rotate(Math.PI/2);text(names[i],0,0,40,fg,h.bind>.25?'Lora':'DM');c.restore()
    c.save();c.scale(1/scale,1);text(pad(i+1),wd*scale/2,ht-29,21,fg,'Mono','center');c.restore()
   }
   c.restore();left+=wd+gap
  }
  c.restore()
 }
 function dial(){
  const base=accent,fg=ink(base)
  c.save();c.translate(500,385);c.rotate(.04*x)
  shape(box(-310,-305,640,646,65),shade(base,-.42),'#0003',4)
  shape(box(-320,-322,640,640,65),gloss(base,-700,300,270,-250),fg,2)
  shape(box(-280,-284,560,115,21),fg)
  text(pad(chosen+1)+'  '+names[chosen],-248,-210,48,base,'Mono')
  for(let i=0;i<8;i++){
   const v=i/8*tau-Math.PI/2
   let q=oval(Math.cos(v)*221,66+Math.sin(v)*212,31)
   shape(q,i===chosen?fg:base,fg,2);area(q,i)
   text(pad(i+1),Math.cos(v)*221,74+Math.sin(v)*212,21,i===chosen?base:fg,'Mono','center')
  }
  shape(oval(0,78,157),shade(base,-.4));shape(oval(0,66,157),gloss(base,-180,88,164,0),fg,3)
  const u=chosen/8*tau-Math.PI/2
  shape(oval(110*Math.cos(u),66+110*Math.sin(u),28),fg);c.restore()
 }
 function wave(){
  const scale=broad();c.translate(500*(1-scale),0);c.scale(scale,1)
  for(let i=0;i<8;i++){
   const body=box(18+i*121,93,115,593,8)
   const color=palette(i)
   if(i===chosen)shape(body,color,edge,2)
   const fg=i===chosen?ink(color):contrast(surface.paper,color)>3?color:edge
   for(let j=0;j<13;j++){
    const k=i*13+j
    const hh=8+Math.abs(Math.sin(k*.21+phase)*Math.cos(k*.045+chosen))*212
    shape(box(24+i*121+j*8,390-hh,5,hh*2,2),fg)
   }
   c.save();c.scale(1/scale,1);text(pad(i+1),(75+i*121)*scale,659,25,fg,'Mono','center');c.restore();area(body,i)
  }
 }
 function receipt(){
  for(let j=0;j<8;j++){
   const i=(j+chosen+5)%8,top=30+j*90
   const color=palette(i),sel=i===chosen,bg=sel?accent:surface.ink
   const bar=box(110,top,780,90)
   shape(bar,sel?bg:surface.paper,edge,1)
   area(bar,i)
   const fg=sel?ink(bg):edge
   text(pad(i+1),125,top+55,23,fg,'Mono')
   text(names[i].toUpperCase(),248+j*12*h.step,top+70,70,fg,'DM')
   for(let k=0;k<24;k++)if((k*3+i)%7<4)shape(box(724+6*k,top+22,2+k%3,49),sel?fg:contrast(color,surface.paper)>3?color:fg)
  }
 }
 function grid(){
  for(let i=0;i<8;i++){
   const width=broad()*236;let x=500-2*width+(i%4)*width,y=85+Math.floor(i/4)*304
   let color=i===chosen?accent:palette(i),fg=ink(color)
   const tile=box(x,y,width-5,298);shape(tile,color,edge);area(tile,i)
   text((i===chosen?'●  ':'')+pad(i+1),x+14,y+33,19,fg,'Mono')
   for(let k=0;k<7;k++){
    const pct=.5+.5*Math.sin((i+2)*k+phase*.7)
    shape(box(x+14+k*(width-30)/7,y+140-pct*74,(width-30)/7+1,24+pct*131,0),fg)
   }
   text(names[i],x+13,y+277,29,fg,'Tight')
  }
 }
 function prints(){
  for(let j=7;j>=0;j--){
   const i=(j+chosen)%8,hue=palette(i),fg=ink(hue)
   c.save();c.translate(470+21*j+x*8,421-j*10);c.rotate((j-2)*(.065+.055*h.step)+now)
   const plate=box(-218,-279,436,558,2)
   shape(plate,hue,fg,1.4);area(plate,i)
   text(pad(i+1),-197,-224,28,fg,'Mono')
   for(let k=0;k<16;k++){
    const angle=k*(.12+i*.011)+phase*.13
    shape(oval(0,-15,181,43,angle),hue,fg,2)
   }
   text(names[i],0,242,67,fg,'Corm','center',390)
   c.restore()
  }
 }
 const render={fold,orbit,slices,shelf,dial,wave,receipt,grid,print:prints,press:()=>shelf(true)}
 // Reveal one new structure per transition. No ghosted words on the outgoing cover.
 let start=0
 for(const [id,v] of Object.entries(p.layers)){
  c.save()
  if(v<1){
   // Two independent objects share the width during a change in topology.
   const pos=start+v*.5
   c.translate(500+(pos-.5)*Math.min(w/s,1360),390+Math.sin(pos*Math.PI*2)*105)
   c.scale(v,v)
   c.translate(-500,-390)
   start+=v
  }

  if(id==='fold'){c.translate(500,390);c.scale(.87,.87);c.translate(-500,-390)}
  render[id]();c.restore()
 }
}

