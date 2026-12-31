'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const {sin,cos,PI,min,max,round,abs,floor,hypot}=Math;
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),tau=2*PI,mod=(v,n)=>(v%n+n)%n;
const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let calm=reduced.matches;
const scenes=all('.screen'),stops=all('main section'),body=document.body,header=$('header'),panel=$('#panel');
let W,H,D,mobile,pos=0,current=-1,dirty=true,mx=0,my=0,x=0,y=0,elapsed=0,raf=0,last=0;
const jumps=['home','kelp','motif','compose','studio'];
function tickClock(){
 $('time').textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'}).format(new Date());
}
tickClock();setInterval(tickClock,10000);
function updateStage(){
 pos=clamp(scrollY/H,0,4);
 const base=floor(pos),p=pos-base,s=calm?(p<.5?0:1):ease(p);
 const active=round(pos);
 if(active!==current){
  current=active;
  // Keep About and the return journey in the same world even after a scroll or deep link.
  const place=worlds.findIndex(w=>w.id===jumps[active]);
  if(place!==-1&&place!==choice){
   clearTimeout(hovTimer);change=null;shown=place;labelWorld(place);redraw=true;
  }
  body.classList.toggle('dark',active!==2);
  $('#projects').classList.toggle('selected',active>=1&&active<=3);
  $('nav a').classList.toggle('selected',active===4);
  stops.forEach((el,i)=>{el.inert=i!==active});
 }
 scenes.forEach((el,i)=>{
  const prev=i===base,coming=i===base+1&&s>0;
  if(!prev&&!coming){el.style.visibility='hidden';return}
  el.style.visibility='visible';el.style.pointerEvents=i===active?'auto':'none';
  const reveal=coming?s:1;
  let clip='none';
  if(coming){
   if(i===1)clip='circle('+(reveal*80)+'vmax at 50% 52%)';
   if(i===2)clip='inset('+(1-reveal)*50+'% '+(1-reveal)*50+'% round '+(1-reveal)*34+'%)';
   if(i===3)clip='polygon(0 '+((1-reveal)*130)+'%, 100% '+(100-reveal*135)+'%,100% 100%,0 100%)';
   if(i===4)clip='inset(0 '+((1-reveal)*50)+'% 0 '+((1-reveal)*50)+'%)';
  }
  el.style.clipPath=clip;
  el.style.transform=calm||(!coming&&!s)?'none':'scale('+(coming?1.15-.15*s:1+.13*s)+')';
 });
 dirty=false;
}
let passage=[];
function crossShore(i){
 // Keep the previous scene underneath the aperture until the new one covers it.
 const old=current,leaving=old===0,target=leaving?i:old;
 const n=worlds.findIndex(w=>w.id===jumps[target]);
 if(n!==-1&&choice!==n)labelWorld(n);
 // Freeze the actual visible frame under a direct click, even mid-stroke.
 // On return, centre the aperture on the project that was just open.
 change=null;shown=choice;redraw=true;pointerOn=false;daytime.classList.remove('inspect');
 if(!leaving)drawSky(performance.now(),elapsed);
 const {dx,dy,k}=drawing;
 const [a,b]=[[453,384],[436,411],[169,429]][choice];
 const cx=target===4?W*.5:dx+a*k,cy=target===4?H*.5:dy+b*k;
 const focal=cx+'px '+cy+'px';
 const behind=scenes[0],front=scenes[target];
 const fully=hypot(max(W-cx,cx),max(H-cy,cy))+5;
 let iris=['circle(0px at '+focal+')','circle('+fully+'px at '+focal+')'];
 if(target===3||target===1){
  const q=target===1?16:0;
  iris=['inset('+cy+'px '+(W-cx)+'px '+(H-cy)+'px '+cx+'px round '+q+'px)','inset(0px 0px 0px 0px round 0px)'];
 }
 rest=i;window.scrollTo({top:stops[i].offsetTop,behavior:'instant'});updateStage();
 const timing={duration:760,easing:'cubic-bezier(.68,.01,.19,1)',direction:leaving?'normal':'reverse'};
 passage=[
  behind.animate([{visibility:'visible',transformOrigin:focal,transform:'scale(1)'},{visibility:'visible',transformOrigin:focal,transform:'scale(1.48)'}],timing),
  front.animate([{visibility:'visible',clipPath:iris[0]},{visibility:'visible',clipPath:iris[1]}],timing)
 ];
 wake()
}
function recordSection(id,push){
 if(location.hash==='#'+id)return;
 try{history[push?'pushState':'replaceState'](null,'','#'+id)}
 catch(err){if(err.name!=='SecurityError')throw err} // Restricted file viewers can disable history.
}
function go(id){
 const i=jumps.indexOf(id);if(i<0)return;clearTimeout(scrollEnd);
 if(panel.open)panel.close();
 recordSection(id,true);
 passage.forEach(a=>a.cancel());passage=[];
 const len=abs(i-pos);
 const primary=worlds.find(w=>w.id===jumps[i||current]);
 if(!calm&&(primary||worlds[choice]).ready&&current!==i&&(current===0||i===0)&&abs(pos-current)<.03){
  crossShore(i);return
 }
 window.scrollTo({top:stops[i].offsetTop,behavior:calm||len>1.4?'instant':'smooth'});
 if(!calm&&len>1.4)scenes[i].animate([{clipPath:'inset(45% 46% 45% 46% round 10px)',opacity:.45},{clipPath:'inset(0 0 0 0 round 0px)',opacity:1}],{duration:660,easing:'cubic-bezier(.22,.82,.23,1)'});
}
document.addEventListener('click',e=>{
 let a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();go(a.hash.slice(1));return}
 let b=e.target.closest('[data-open]');if(b)openPanel(b.dataset.open);
});
document.addEventListener('keydown',e=>{
 if(panel.open||e.target.closest('input,textarea,select,[contenteditable],.window'))return;
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();go(jumps[clamp(current+(e.key==='ArrowUp'?-1:1),0,4)])}
 if(e.key==='Escape'&&current>0&&current!==4)go('home');
});
addEventListener('scroll',()=>{dirty=true;wake()},{passive:true});
let scrollEnd,rest=0,touching=false;
function settle(){
 clearTimeout(scrollEnd);
 scrollEnd=setTimeout(()=>{
   if(touching||panel.open)return;
   const d=clamp(scrollY/H,0,stops.length-1),nearest=round(d);
   if(abs(nearest-d)*H<=1){
    rest=nearest;
    if(location.hash||rest!==0)recordSection(jumps[rest],false);
    return;
   }
   const distance=d-rest;
   const target=abs(distance)>.075&&abs(distance)<.5?clamp(rest+Math.sign(distance),0,4):nearest;
   rest=target;window.scrollTo({top:stops[target].offsetTop,behavior:calm?'instant':'smooth'});
 },165);
}
addEventListener('touchstart',()=>{touching=true},{passive:true});
for(const a of ['touchend','touchcancel'])addEventListener(a,()=>{touching=false;settle()},{passive:true});
addEventListener('scroll',settle,{passive:true});
function drag(el,target=el,bounds=el.parentElement){
 let tx=0,ty=0,did=false;
 el.addEventListener('dragstart',e=>e.preventDefault());
 el.addEventListener('click',e=>{if(did&&e.detail){e.stopPropagation();e.preventDefault();did=false}},true);
 el.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('button,input'))return;
  did=false;const x=e.clientX,y=e.clientY,ox=tx,oy=ty,r=target.getBoundingClientRect();
  const b=bounds.getBoundingClientRect();el.setPointerCapture(e.pointerId);
  el.onpointermove=f=>{
   let dx=f.clientX-x,dy=f.clientY-y;
   if(!did&&hypot(dx,dy)<5)return;
   target.classList.add('held');did=true;
   tx=ox+clamp(dx,b.left-r.left+4,b.right-r.right-4);
   ty=oy+clamp(dy,b.top-r.top+4,b.bottom-r.bottom-4);
   target.style.translate=tx+'px '+ty+'px';
  };
  el.onlostpointercapture=()=>{target.classList.remove('held');el.onpointermove=null};
 });
 target.resetPlace=()=>{tx=ty=0;target.style.translate=''};
}

function fit(canvas,w,h,d=D){
 canvas.width=round(w*d);canvas.height=round(h*d);
 const c=canvas.getContext('2d');c.setTransform(d,0,0,d,0,0);return c
}
// A painting in three layers. The horizon stays registered as one layer is cut away.
const daytime=$('.daylight'),panorama=$('#panorama'),enter=$('#entrance'),note=$('.pointerNote');
const links=all('.portals a'),loop=$('.portals svg'),outline=loop.querySelector('path');
const worlds=[
 {id:'motif',name:'Motif',desc:'A floating archive drips into the cobalt sea',tone:'#0002b9'},
 {id:'kelp',name:'Kelp',desc:'A telephone booth suspended from a tangle of wire',tone:'#003222'},
 {id:'compose',name:'Compose',desc:'A paper plane flies between two open doors on a folded staircase',tone:'#e32206'}
];
let g,shore,scale,choice=0,shown=0,change=null,pen=null,skipPress=false,redraw=true,waterTick=0,hovTimer;
let glints=[];
function placeLoop(animate){
 const a=links[choice],pad=round(a.offsetHeight*.37);
 loop.style.left=(a.offsetLeft-pad)+'px';loop.style.width=(a.offsetWidth+pad*2)+'px';
 if(animate&&!calm)outline.animate([{strokeDashoffset:340},{strokeDashoffset:0}],{duration:465,easing:'ease-out'});
}
function labelWorld(n){
 choice=n;const data=worlds[n];
 links.forEach((a,i)=>{if(i===n)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
 enter.href='#'+data.id;enter.setAttribute('aria-label','Open '+data.name);
 note.querySelector('span').textContent='Open '+data.name;
 $('#sceneDesc').textContent=data.desc;
 $('meta[name=theme-color]').content=data.tone;
 placeLoop(current===0);document.dispatchEvent(new Event("landscape"))
}
function resizeWorld(){
 scale=min(D,Math.sqrt(3600000/(W*H)));
 g=fit(panorama,W,H,scale);
 shore=round(H*.835);
 worlds.forEach(d=>d.plate=null);redraw=true;placeLoop(false);
 pen=null;change=null;shown=choice;
 daytime.classList.remove('painting','inspect');pointerOn=false;
 glints=[];
}
document.fonts.ready.then(()=>placeLoop(false));
function plate(i){
 const world=worlds[i];
 if(world.plate)return world.plate;
 const im=world.im;
 if(!world.ready)return null;
 const canvas=document.createElement('canvas');
 const ctx=fit(canvas,W,H,scale);
 ctx.imageSmoothingQuality='high';
 const tall=W<=H;
 // Reserve a band of empty sky after the surname on every wide layout.
 const w=round(tall?(W/H<.65?min(W*1.685,H*.89):min(W*1.465,H*1.04)):min(W*.902,H*1.465));
 // Expand only the unprinted sky, preserving the geometry and linework of the subject.
 const left=W-w+(tall?0:round(w*.019)),hi=round(w*815/1672),top=shore-hi;
 drawing={dx:left+712*w/1672,dy:top,k:w/1672};
 ctx.fillStyle=world.tone;ctx.fillRect(0,0,W,H);
 ctx.save();
 ctx.translate(left,top+1);ctx.scale(1,-1);
 ctx.drawImage(im,0,0,1672,9,0,0,w,top+2);ctx.restore();
 if(left>0)ctx.drawImage(im,0,0,120,9,0,0,left+1,top+2);
 const blank=round(w*540/1672),edge=left+blank;
 if(edge>0)ctx.drawImage(im,0,0,540,815,0,top,edge+2,hi);
 ctx.drawImage(im,540,0,1132,815,edge,top,w-blank,hi);
 const seaStart=shore-1;
 if(edge>0)ctx.drawImage(im,0,814,540,127,0,seaStart,edge+2,H-seaStart);
 ctx.drawImage(im,540,814,1132,127,edge,seaStart,w-blank,H-seaStart);
 const shade=ctx.createLinearGradient(0,shore,0,H);
 shade.addColorStop(0,'rgba(0,2,31,0)');shade.addColorStop(.44,tall?'rgba(0,2,31,.52)':'rgba(0,2,31,.36)');shade.addColorStop(.68,tall?'rgba(0,2,31,.45)':'rgba(0,2,31,.25)');shade.addColorStop(1,'rgba(0,2,31,.10)');
 ctx.fillStyle=shade;ctx.fillRect(0,shore,W,H-shore);
 return world.plate=canvas
}
function layer(i){
 const img=plate(i);if(img)g.drawImage(img,0,0,W,H);
 else{g.fillStyle=worlds[i].tone;g.fillRect(0,0,W,H)}
}
// Concentric ink edges spread out of a moving stroke or the chosen link.
function skyMask(c,t){
 const pts=c.pts,F=pts[pts.length-1];
 const [a,b]=F;
 const r=clamp(min(W,H)*.11,40,140),far=hypot(max(W-a,a),max(H-b,b));
 const R=c.drawn?r+t*far:far*t;
 const p=new Path2D();
 if(c.drawn){
  for(let i=0;i<pts.length-1;i+=1+floor(t*5)){
   const [u,v]=pts[i],size=(.25+.75*((i+1)/pts.length)**.48)*r+t*far;
   p.moveTo(u+size,v);p.arc(u,v,size,0,tau)
  }
 }
 // The outer circle is deliberately uneven, like the edge of the printed sun.
 for(let j=0;j<208;j++){
  const k=tau*j/208,d=R*(1+.012*sin(k*7+t*3)+.006*sin(k*17+t*4)+.003*sin(k*39));
  const u=a+cos(k)*d,v=b+sin(k)*d;
  if(!j)p.moveTo(u,v);else p.lineTo(u,v)
 }
 p.closePath();
 return p
}
function captureSky(){
 const copy=document.createElement('canvas');
 copy.width=panorama.width;copy.height=panorama.height;
 copy.getContext('2d').drawImage(panorama,0,0);
 return copy
}
function changeTo(n,point,pts){
 n=mod(n,3);if(choice===n&&!pts)return;
 clearTimeout(hovTimer);
 const old=change;labelWorld(n);
 if(calm||(!old&&n===shown)){shown=n;change=null;redraw=true;wake();return}
 // A second selection can interrupt a wash. Continue from the visible ink.
 const under=old?.drag ? old.under : old ? captureSky() : null;
 change={to:n,pts:pts||[point||[W*.74,H*.42]],drawn:!!pts,started:0,under};
 redraw=true;wake()
}
function reveal(c,now){
 if(c.first){g.fillStyle=worlds[c.to].tone;g.fillRect(0,0,W,H)}
 else if(c.under)g.drawImage(c.under,0,0,W,H);
 else layer(shown);
 if(!worlds[c.to].ready&&!worlds[c.to].failed)return;
 if(!c.started)c.started=now;
 const duration=c.first ? 920 : c.drawn ? 540 : 730;
 const t=c.drag ? 0 : clamp((now-c.started)/duration);
 if(t>=1||calm){
  shown=c.to;layer(shown);redraw=false;change=null;return
 }
 const amount=1-(1-t)**2.65;
 g.save();
 g.clip(skyMask(c,amount));layer(c.to);
 g.restore()
}
function water(now,t){
 const h=H-shore;
 if(!change){
  const cv=plate(shown);
  if(cv){
   // Independent bands of reflected light run out from the horizon.
   // Restore the still horizon as well, so passing drops cannot stain it.
   const line=round(shore*scale),y0=round((shore+3)*scale),dy=max(1,round(h*scale/26));
   g.save();g.resetTransform();
   g.drawImage(cv,0,line,cv.width,y0-line,0,line,cv.width,y0-line);
   g.restore();
   for(let row=0;row<26;row++){
    const off=y0+row*dy;if(off>=cv.height)break;
    const k=row/26,j=round(2.2*scale*k*(sin(row*.44+t*1.46)+sin(row*1.53+t*1.16)+1.5*sin(t*.64+row*.79)));
    const height=row===25?cv.height-off:min(dy,cv.height-off);
    g.drawImage(cv,0,off,cv.width,height,(j-12)/scale,off/scale,(cv.width+24)/scale,height/scale)
   }
  }
 }
 for(let j=0;j<124;j++){
  const k=mod(.61803399*j,1),s=mod(.137117*j+.006*sin(.51*t+j),1);
  const light=max(0,sin(t*1.83+j*3.129))**6;
  if(light<.04)continue;
  g.fillStyle='rgba(255,255,241,'+light*(k>.3&&k<.72 ? .25 : .78)+')';
  g.fillRect(W*s,shore+h*(.045+.91*k),light*(3+18*k),.7+1.55*k)
 }
 glints=glints.filter(q=>now-q.start<1500);
 for(const q of glints){
  const u=(now-q.start)/1500;
  g.strokeStyle='rgba(255,255,242,'+(.9*(1-u))+')';g.lineWidth=1;
  g.beginPath();g.ellipse(q.x,q.y,5+u*98,1+u*9,0,0,tau);g.stroke()
 }
}
// Small events follow the perspective of the drawing. Coordinates below are
// relative to the 960 x 815 right-hand plate of each print.
let drawing={dx:0,dy:0,k:1},pointerOn=false;
function lights(t,px,py){
 // Dusk passes along rows of windows. The near panes respond to the pointer.
 const rows=[
 [173,356,219,333,20,3],[247,320,343,274,23,6],[363,264,486,204,27,6],
 [130,475,215,437,21,6],[236,429,336,386,28,6],[361,376,483,323,24,6],
 [114,581,205,546,26,6],[225,535,331,495,28,6],[354,488,484,440,33,6],
 [724,282,796,333,24,7],[730,394,808,442,24,8],[737,526,815,567,26,8]
 ];
 let count=0;
 for(const [x1,y1,x2,y2,height,num] of rows){
  const slope=(y2-y1)/(x2-x1);
  for(let k=0;k<num;k++){
   const step=(x2-x1)/num,l=x1+k*step+1,r=l+step-3,b=y1+slope*(l-x1)+3,a=b+slope*(r-l);
   const d=hypot(px-l,py-b);
   const lamp=pointerOn?.76*ease((144-d)/100):0;
   const amp=max(lamp,.64*max(0,sin(t*1.28+count*9.771))**11*(count%4===1));count++;
   if(amp<.012)continue;
   g.fillStyle='rgba(255,191,41,'+amp+')';g.beginPath();g.moveTo(l,b);g.lineTo(r,a);g.lineTo(r,a+height-5);g.lineTo(l,b+height-5);g.fill()
  }
 }
}
function runoff(t,px,py){
 lights(t,px,py);
 for(let j=0;j<3;j++){
  const ax=[493,444,111][j],ay=[711,763,724][j];
  const phase=mod(t*[.69,.39,.52][j]+.29*j,1);
  const drift=5*sin(t*1.4+j)+x*10;
  g.fillStyle='#fffada';
  if(phase<.54){
   const v=phase/.54;
   const r=1.5+min(.95,.32/drawing.k);
   g.beginPath();g.ellipse(ax+drift*v,ay+(834-ay)*v*v,r,r+4*v,0,0,tau);g.fill()
  }else{
   const v=(phase-.54)/.46;
   g.strokeStyle='rgba(255,255,238,'+(.94-.94*v)+')';g.lineWidth=1.5;
   g.beginPath();g.ellipse(ax+drift,834,3+v*47,1+4*v,0,0,tau);g.stroke()
  }
 }
}
function currentPulse(t){
 const p=mod(t,6.6);
 const s=.29+.065*sin(t*4)+.61*(Math.exp(-((p-.45)**2)/.023)+Math.exp(-((p-1)**2)/.032));
 const lamp=g.createRadialGradient(436,282,4,436,282,pointerOn?126:80);
 lamp.addColorStop(0,'rgba(255,255,211,'+s+')');lamp.addColorStop(.4,'rgba(255,185,28,'+s*.5+')');lamp.addColorStop(1,'rgba(255,165,14,0)');
 g.fillStyle=lamp;g.fillRect(308,150,267,270);
 const wires=[[554,39,643,135,819,146,960,63],[638,289,723,381,858,380,960,279],[638,289,715,395,850,478,960,419],[526,66,628,253,839,252,960,130]];
 for(let i=0;i<wires.length;i++){
  const v=mod(.21*t+i*.276,1);
  if(v>.52)continue;
  const [a,b,c,d,e,f,h,j]=wires[i],u=v/.52,z=1-u;
  const sx=a*z**3+3*c*z*z*u+3*e*z*u*u+h*u**3,sy=b*z**3+3*d*z*z*u+3*f*z*u*u+j*u**3;
  const glow=g.createRadialGradient(sx,sy,0,sx,sy,13);
  glow.addColorStop(0,'#fffef4');glow.addColorStop(.2,'#ffff86');glow.addColorStop(1,'#ffb00000');
  g.fillStyle=glow;g.fillRect(sx-14,sy-14,28,28);
  if(pointerOn){g.strokeStyle='#fffbaa';g.globalAlpha=.48;g.lineWidth=1.45;g.setLineDash([2,13]);g.lineDashOffset=-t*40;g.beginPath();g.moveTo(a,b);g.bezierCurveTo(c,d,e,f,h,j);g.stroke();g.setLineDash([]);g.globalAlpha=1}
 }
}
function origami(t){
 // A sheet leaves the lower door, banks around the steps and returns above.
 const v=mod(t+.62,7.3)/5.5;if(v>=1)return;
 const u=v*.55+ease(v)*.45,theta=tau*u;
 // Tangent-matched curves carry the plane down under the landing,
 // across the foot of the stairs and back into the top doorway.
 const route=[[169,432,41,447,42,668,236,696],
              [236,696,430,724,728,608,795,406],
              [795,406,862,204,813,146,699,99]];
 const point=q=>{
  const i=min(2,floor(q*3)),v=q*3-i,z=1-v,r=route[i];
  return [0,1].map(j=>r[j]*z**3+3*r[j+2]*z*z*v+3*r[j+4]*z*v*v+r[j+6]*v**3)
 };
 const [a,b]=point(u),[c,d]=point(u+.002);
 const size=(.23+sin(u*PI)**1.2)*ease(v*14)*ease((1-v)*14);
 const roll=.83*sin(theta*1.5-.9);
 // Project the folded facets with a roll around the nose-to-tail axis.
 const verts=[[50,0,0],[-42,-28,1],[-24,-3,0],[-22,0,11],[-24,3,0],[-42,28,1]].map(([xx,yy,zz])=>[xx,yy*cos(roll)+zz*sin(roll+.7)]);
 g.save();g.translate(a,b);g.rotate(Math.atan2(d-b,c-a));g.scale(size,size);
 g.lineWidth=max(1.7,1.2/drawing.k);g.strokeStyle='#181825';g.lineJoin='round';
 for(const [i,color] of [[3,'#121420'],[2,'#121420'],[1,'#fffef2'],[4,'#efd6a5']]){
  g.beginPath();g.moveTo(...verts[0]);g.lineTo(...verts[i]);g.lineTo(...verts[i+1]);g.closePath();g.fillStyle=color;g.fill();g.stroke()
 }
 g.restore()
}
function livingPrint(t){
 if(!worlds[shown].plate)return;
 const {dx,dy,k}=drawing;
 const px=((x+1)*W/2-dx)/k,py=((y+1)*H/2-dy)/k;
 // Restore the animated portion from the cached print.
 const ax=round(clamp(dx-4,0,W)*scale),ay=round(max(0,dy)*scale),bw=panorama.width-ax,bh=round(shore*scale)-ay;
 g.save();g.resetTransform();g.drawImage(worlds[shown].plate,ax,ay,bw,bh,ax,ay,bw,bh);g.restore();
 g.save();g.translate(dx,dy);g.scale(k,k);
 if(shown===0)runoff(t,px,py);
 if(shown===1)currentPulse(t);
 if(shown===2)origami(t);
 g.restore()
}

function drawSky(now,t){
 if(!g)return;
 if(redraw||change){
  if(change)reveal(change,now);
  else{layer(shown);redraw=false}
 }
 if(!calm&&(change||now-waterTick>=32)){
  water(now,t);waterTick=now;
  if(!change){livingPrint(t)}
 }
}
worlds.forEach((world,i)=>{
 const pic=world.im=new Image();
 pic.decoding='async';pic.fetchPriority=i?'low':'high';
 pic.onload=()=>{
  world.ready=true;redraw=true;
  // The same ink edge introduces the first landscape. Navigation stays live.
  if(i===0&&!calm&&current===0&&!choice&&!pen&&!change&&!location.hash){
   plate(i);
   const {dx,dy,k}=drawing;
   change={to:i,pts:[[dx+413*k,dy+331*k]],first:true,started:0};
  }
  wake()
 };
 pic.onerror=()=>{world.failed=true;redraw=true;wake()};
 pic.src='assets/'+world.id+'.png'
});
links.forEach((a,n)=>{
 function focus(){if(!pen&&!panel.open&&current===0){
  const box=a.getBoundingClientRect();changeTo(n,[box.left+box.width/2,box.top+box.height/2])
 }}
 a.addEventListener('pointerenter',e=>{
  if(e.pointerType!=='touch'){clearTimeout(hovTimer);hovTimer=setTimeout(focus,62)}
 });
 a.addEventListener('pointerleave',()=>clearTimeout(hovTimer));
 a.addEventListener('focus',()=>{if(a.matches(':focus-visible'))focus()});
 a.addEventListener('click',focus)
});
all('[data-dir]').forEach(el=>el.onclick=()=>changeTo(choice+Number(el.dataset.dir)));
document.addEventListener('keydown',e=>{
 if(current||pen||panel.open||e.target.closest('input,select,textarea,[contenteditable]'))return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();const n=mod(choice+(e.key==='ArrowRight'?1:-1),3);changeTo(n);
  if(links.includes(document.activeElement))links[n].focus({preventScroll:true})
 }
});
daytime.addEventListener('click',e=>{
 if(skipPress&&e.detail){e.preventDefault();e.stopPropagation();skipPress=false}
},true);
daytime.addEventListener('pointerdown',e=>{
 if(!e.isPrimary)return;
 skipPress=false;
 if(e.button||e.target.closest('button,.portals,.atSea,.souvenir'))return;
 clearTimeout(hovTimer);
 pen={id:e.pointerId,x:e.clientX,y:e.clientY,pts:[[e.clientX,e.clientY]],target:e.target};
 pen.target.setPointerCapture(e.pointerId)
});
daytime.addEventListener('pointermove',e=>{
 const a=e.clientX,b=e.clientY;
 if(!calm&&b>shore+10&&(!glints.length||performance.now()-glints.at(-1).start>105))glints.push({x:a,y:b,start:performance.now()});
 const inspect=!pen&&e.target===enter&&e.pointerType!=='touch';
 pointerOn=inspect;daytime.classList.toggle('inspect',inspect);
 if(inspect)note.style.transform='translate('+min(a+18,W-168)+'px,'+min(b+18,H-55)+'px)';
 if(!pen||pen.id!==e.pointerId)return;
 const q=pen.pts.at(-1);
 if(hypot(a-q[0],b-q[1])<7)return;
 if(!pen.live){
  const dx=a-pen.x,dy=b-pen.y;
  if(e.pointerType==='touch'&&abs(dy)>abs(dx))return;
  if(hypot(dx,dy)<11)return;
  pen.live=true;skipPress=true;pen.dest=mod(choice+(dx>0?-1:1),3);
  const under=change?captureSky():null;
  if(change)shown=choice;
  change=null;daytime.classList.add('painting');
  if(!calm)change={to:pen.dest,pts:pen.pts,drawn:true,drag:true,started:0,under}
 }
 const len=hypot(a-q[0],b-q[1]),step=max(1,Math.ceil(len/18));
 for(let j=1;j<=step;j++)pen.pts.push([q[0]+(a-q[0])*j/step,q[1]+(b-q[1])*j/step]);
 if(pen.pts.length>126)pen.pts=pen.pts.filter((_,k)=>k%2===0||k===pen.pts.length-1);
 if(change?.drag)change.pts=pen.pts;
 wake()
});
daytime.addEventListener('pointerleave',()=>{pointerOn=false;daytime.classList.remove('inspect')});
function finishPaint(e){
 if(!pen||pen.id!==e.pointerId)return;
 if(pen.live){
  if(e.type==='pointerup')changeTo(pen.dest,null,pen.pts);
  else{change=null;redraw=true;wake()}
 }
 pen=null;daytime.classList.remove('painting')
}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])daytime.addEventListener(ev,finishPaint);
addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||calm)return;
 mx=2*e.clientX/W-1;my=2*e.clientY/H-1;wake()
});
// Kelp — printed versions and approval trail
const proofs=$('.proofs'),result=$('#result'),run=$('#run');
function print(k){
 let lines='';
 for(let j=0;j<24;j++){
  const u=j/23,p=110*u;
  lines+='<path d="M'+p+' 0 Q'+(p+48-k*18)+' 24 '+(p+12)+' 46 T'+(p+19)+' 101" stroke="#111" stroke-width="'+(2+1.8*sin(u*PI))+'" fill="none"/>';
 }
 return '<strong>Onda</strong><svg viewBox="0 0 120 100"><defs><clipPath id="shape'+k+'"><circle cx="60" cy="50" r="49"/></clipPath></defs><g clip-path="url(#shape'+k+')"><g transform="rotate('+(k-1)*42+' 60 50) translate(-7 0)">'+lines+'</g><path fill="#101010" d="M0 '+(70-10*k)+' Q36 '+(4+17*k)+' 60 52 T126 60V110H0Z"/></g></svg><small>Onda / Vol. 04 &nbsp; &nbsp; v'+(4+k)+'</small>'
}
let timers=[];
function stopRequest(){
 timers.forEach(clearTimeout);timers=[];proofs.classList.remove('confirmed');run.textContent='Follow the request';run.disabled=false;
}
function selectProof(i,msg){
 all('.proof').forEach((b,k)=>b.classList.toggle('active',i===k));result.classList.toggle('good',i===2);result.textContent=msg||['v4 was the first draft.','v5 was superseded by the cream cover.','The team approved v6 in Slack.'][i]
}
for(let i=0;i<3;i++){
 const card=document.createElement('button');card.className='proof';card.setAttribute('aria-label','Inspect artwork version '+(4+i));card.innerHTML=print(i);proofs.append(card);
 card.onclick=()=>{stopRequest();selectProof(i)};
}
run.onclick=()=>{
 if(timers.length){stopRequest();selectProof(-1,'Three covers. Which one did the team approve?');return}
 const steps=['Drive has three files called Onda.','I found the team’s approval in Slack.','It says to use the cream cover, v6.','Draft ready for Maya with Onda_v6.pdf attached.'];
 run.textContent='Reset';
 steps.forEach((msg,i)=>timers.push(setTimeout(()=>{
  selectProof(min(i,2),msg);
  if(i===3){proofs.classList.add('confirmed');run.textContent='Start over'}
 },i*(calm?950:1350))))
};
// Motif — a continuous shelf can be unrolled to browse by sight.
const wall=$('#carousel'),layout=$('#layout');
for(let i=0;i<14;i++)$('#rosette').innerHTML+='<rect x="28.8" y="1" width="4.4" height="60" rx="1" transform="rotate('+i*180/14+' 31 31)"/>';
let spin=0,flat=0,spread=false,velocity=0,grab=null,ignore=false,hover=false,tiles=[],startIndex=0;
const tileNum=24;
function assign(q,k){
 const data=archiveData[mod(k,archiveData.length)];
 if(q.data===data)return;
 q.data=data;q.firstChild.src='assets/archive/'+data.i+'.jpg';q.setAttribute('aria-label','Inspect '+data.name);q.title=data.name;
}
for(let j=0;j<tileNum;j++){
 const tile=document.createElement('button');tile.className='tile';tile.innerHTML='<img alt="" draggable="false">';
 wall.append(tile);tiles.push(tile);assign(tile,j);
 tile.onclick=e=>{if(ignore&&e.detail){ignore=false;return}openArchive(tile.data)};
}
function wallFrame(dt){
 let diff=(spread?1:0)-flat;if(abs(diff)<.0005)flat=spread?1:0;else flat+=diff*(calm?1:1-Math.exp(-dt*.008));
 if(!grab){spin+=velocity*dt;velocity*=Math.exp(-dt*.005);if(!calm&&!hover&&flat<.01)spin+=dt*.00018}
 let cols=mobile?4:6,rows=tileNum/cols,sw=wall.clientWidth,sh=wall.clientHeight;
 const tw=tiles[0].offsetWidth;
 const a=flat*flat*(3-2*flat);
 const gap=min((sw-18)/cols,(sh-95)*1.6/rows);
 for(let j=0;j<tileNum;j++){
  const q=tiles[j],r=floor(j/cols),col=j%cols;
  const wheel=mod(j+spin,tileNum);
  const an=wheel*tau/tileNum;
  const px=(mobile?.494:.43)*sw,py=(mobile?.391:.406)*sh;
  const ox=cos(an)*px,oy=sin(an)*py;
  const xx=(col-cols/2+.5)*gap,yy=(r-rows/2+.5)*gap/1.6-28;
  const scalar=mobile?.68+.1*sin(3*an):.69+.1*sin(3*an);
  const size=scalar*(1-a)+a*gap*.94/tw;
  const degrees=cos(an)*-14+sin(an*4)*7;
  const X=ox*(1-a)+xx*a,Y=oy*(1-a)+yy*a;
  const skew=-cos(an)*33*(1-a);
  q.style.transform='translate(-50%,-50%) translate3d('+X+'px,'+Y+'px,0) perspective(700px) rotateY('+skew+'deg) rotate('+degrees*(1-a)+'deg) scale('+size+')';
  q.style.zIndex=10+round(9*cos(an*2))+'';
 }
}
layout.onclick=()=>{spread=!spread;layout.textContent=spread?'Gather':'Spread out';$('.archive').classList.toggle('flat',spread);velocity=0;wake()};
wall.onpointerdown=e=>{
 if(e.button!==0)return;
 ignore=false;grab={x:e.clientX,start:e.clientX,y:e.clientY,n:performance.now(),t:e.target.closest('button')||wall};
 velocity=0;
};
wall.onpointermove=e=>{
 if(!grab)return;
 if(!ignore&&abs(e.clientX-grab.start)<5)return;
 ignore=true;grab.t.setPointerCapture(e.pointerId);wall.style.cursor='grabbing';
 let dx=(e.clientX-grab.x)/(mobile?49:80),now=performance.now();
 velocity=clamp(dx/max(now-grab.n,12),-.012,.012);
 if(spread){if(abs(e.clientX-grab.start)>55){changeSet(Math.sign(-dx)*4);grab.start=e.clientX}}
 else spin+=dx*(grab.y>H/2?-1:1);
 grab.x=e.clientX;grab.n=now;wake();
};
function release(){
 if(!grab)return;
 if(!ignore||spread||performance.now()-grab.n>80)velocity=0;
 else velocity*=grab.y>H/2?-1:1;
 grab=null;wall.style.cursor='grab';wake()
}
wall.onpointerleave=()=>{hover=false;if(!ignore)release()};wall.onpointerover=e=>hover=!!e.target.closest('button');
addEventListener('pointerup',release);addEventListener('pointercancel',release);
function changeSet(by){startIndex+=by;tiles.forEach((q,i)=>assign(q,i+startIndex))}
wall.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){const d=e.key==='ArrowRight'?1:-1;if(spread)changeSet(d);else spin+=d;wake()}};
// Compose — one balance controls the page and the printed object
const ratio=$('#ratio'),sample=$('.sample'),book=$('#book'),art=new Exhibit([],()=>{});
let val=.5,bw,bh,bc,br;
function changeRatio(v){
 ratio.value=round(clamp(v,0,100));const u=+ratio.value;
 $('#amount').textContent=(100-u)+' / '+u;
 ratio.setAttribute('aria-valuetext',(100-u)+' percent Zeitler, '+u+' percent Lusion');
 const i=round(u/25);sample.dataset.step=i;
 $('.blend').style.background=['#21150e','#532917','#27160f','#131831','#0a0d14'][i];
 $('.blend').style.color=['#efcb94','#ffead5','#ffebbb','#e0e8ff','#f6faff'][i];
 wake()
}
ratio.oninput=()=>changeRatio(+ratio.value);
all('[data-value]').forEach(b=>b.onclick=()=>changeRatio(+b.dataset.value));
book.onpointerdown=e=>{
 book.setPointerCapture(e.pointerId);let a=e.clientX,r=+ratio.value;
 book.onpointermove=f=>changeRatio(r+180*(f.clientX-a)/W);
 book.onlostpointercapture=()=>book.onpointermove=null
};
function drawBook(t,dt){
 val+=(ratio.value/100-val)*(calm?1:1-Math.exp(-dt*.012));
 const w=book.clientWidth,h=book.clientHeight;
 if(w!==bw||h!==bh){bw=w;bh=h;br=min(2,D);bc=fit(book,w,h,br)}
 if(!w||!h)return;
 bc.clearRect(0,0,w,h);bc.save();
 bc.translate(w/2,h/2);bc.scale(min(w,h)*.00105,min(w,h)*.00105);
 art.book(bc,{v:val*4.5-1.4,lift:val,x:x*.8,y:y*.7,t:t*.63,indigo:val>.28,entry:.65+.35*val});
 bc.restore()
}
function resize(){
 const keepStage=H&&current>=0&&abs(pos-current)<.035&&H!==stops[0].offsetHeight;
 W=innerWidth;H=stops[0].offsetHeight;D=min(devicePixelRatio||1,2);mobile=W<=740||W/H<.92;
 if(keepStage){clearTimeout(scrollEnd);rest=current;window.scrollTo({top:stops[current].offsetTop,behavior:'instant'})}
 resizeWorld();
 all('.souvenir,.window').forEach(el=>el.resetPlace?.());dirty=true;wake()
}
function wake(){if(!raf&&!document.hidden)raf=requestAnimationFrame(frame)}
function frame(now){
 raf=0;
 const dt=clamp(now-last,1,50);last=now;
 if(dirty)updateStage();
 if(!calm)elapsed+=dt/1000;
 x+=(mx-x)*dt*.004;y+=(my-y)*dt*.004;
 if(pos<1)drawSky(now,elapsed);
 if(pos>1&&pos<3)wallFrame(dt);
 if(pos>2&&pos<4)drawBook(elapsed,dt);
 if(pos>3&&window.renderStudio)window.renderStudio(elapsed);
 if(!panel.open&&!calm&&
 (pos<1||pos>1&&pos<4||pos>3&&document.querySelector('.typecanvas,#reel')))wake()
}
function setCalm(value){
 calm=value;redraw=true;document.dispatchEvent(new Event("motionchange"));
 if(value){passage.forEach(a=>a.cancel());change=null;shown=choice;glints=[]}
 body.classList.toggle('quiet',value);x=y=mx=my=0;dirty=true;wake();
}
reduced.addEventListener('change',e=>setCalm(e.matches));
document.addEventListener('visibilitychange',wake);addEventListener('resize',resize);
setCalm(calm);resize();updateStage();
