'use strict';
(()=>{
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const {sin,cos,PI,min,max,abs,round,floor,exp}=Math;
const limit=(v,a=0,b=1)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t,wrap=(v,n)=>(v%n+n)%n;
const ease=v=>{v=limit(v);return v*v*(3-2*v)};
const span=(n,a,b)=>ease((n-a)/(b-a));
const stage=$('#stage'),surface=$('#objects'),g=surface.getContext('2d');
const stops=all('#journey i'),copy=all('#narrative section'),links=all('nav a'),spots=all('#shelf a');
const previews=all('#proofs button'),review=$('#review'),modal=$('#viewer'),slider=$('#balance');
const hints=['Scroll to explore','Scroll to continue','Scroll to continue','Explore Motif','Scroll to continue','Explore Compose','Scroll to continue','About me','Back to top'];
const lookNames=['Plissé','Obsidian','Sky','Sable','Citron','Danse'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-aspect-ratio:1/1), (max-width:700px) and (orientation:portrait)');
let W,H,R,unit,small,x,y,D,frame=0,t=0,last=0,position=0,step=-1,still=reduced.matches,driftX=0,driftY=0,dx=0,dy=0;
let hover=-1,raised=[0,0,0],proof=-1,checked=-1,lifts=[0,0,0],pick=0,look=0,turn=0,roll=0,bend=.5,balance=.5,fold=0,crease=0,whirl=0;
let wallX=0,wallY=0,speedX=0,speedY=0,cell=1,tiles=[],dragging=false;
const ramp=(a,b)=>span(position,a,b);
function visible(el,on){el.inert=!on;el.style.visibility=on?'visible':'hidden'}
function box(el,X,Y,w,h){Object.assign(el.style,{left:X+'px',top:Y+'px',width:w+'px',height:h+'px'})}
function move(X,Y,scale,angle,fn){
 g.save();g.translate(X,Y);g.rotate(angle);g.scale(scale,scale);fn();g.restore();
}
function paint(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
function ink(str,x,y,size,c,font='Tight',weight=470,spacing=-.036,align='center'){
 g.fillStyle=c;g.font=weight+' '+size+'px '+font;g.letterSpacing=spacing*size+'px';g.textAlign=align;g.fillText(str,x,y)
}
function shade(X,Y,w,h,d=.3){
 move(X,Y,1,0,()=>{
   g.scale(w,h);let a=g.createRadialGradient(0,0,0,0,0,1);
   a.addColorStop(0,'rgba(26,17,2,'+d+')');a.addColorStop(.56,'rgba(32,17,1,'+d*.35+')');a.addColorStop(1,'#1e120000');
   paint(a,-1,-1,2,2);
 });
}
function create(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function image(src,done){
 const pic=new Image();pic.decoding='async';
 pic.onload=()=>{if(done)done(pic);wake()};pic.src='assets/'+src;return pic;
}
const portraits=[],artist=new Exhibit(portraits,create);
const phone=image('film/desk-objects.webp');
lookNames.forEach((name,i)=>{
 const b=document.createElement('button');b.setAttribute('aria-label',name);
 const img=image('work/look-'+i+'.webp',a=>{portraits[i]=a});
 img.alt='';img.draggable=false;b.append(img);b.onclick=()=>setLook(i-round(pick)-6*round((i-round(pick))/6));
 $('#palette').append(b)
});
const websites=Array.from({length:48},(_,j)=>j+1).filter(n=>n!==4);
const archive=[],sources=[];let loaded=false;
function material(){
 if(loaded)return;
 loaded=true;
 websites.forEach(n=>archive.push(image('archive/'+n+'.jpg')));
 for(const src of ['zeitler','lusion'])sources.push(image('archive/'+src+'.jpg'));
}
const palette=all('#palette button');
function setLook(d){
 pick+=d;
 palette.forEach((b,j)=>b.setAttribute('aria-pressed',wrap(round(pick),6)===j));
 $('#prints').setAttribute('aria-label','Change look. Showing '+lookNames[wrap(round(pick),6)]);
 wake();
}
setLook(0);
function onPage(){
 const key=location.hash.slice(1).replace(/^film\//,'');
 if(['playground','index','studio'].includes(key)){location.replace('playground.html#'+key);return}
 const page=stops.findIndex(a=>a.id===key);
 if(page>=0)window.scrollTo(0,round(page*unit));
 wake()
}
let reveal;
function jump(n){
 const to=round(n*unit),from=scrollY;
 if(location.hash!=='#'+stops[n].id)history.pushState(null,'','#'+stops[n].id);
 const leap=abs(to-from)>unit*1.65;
 rest=-1;
 clearTimeout(restTimer);
 window.scrollTo({top:to,behavior:leap||reduced.matches?'instant':'smooth'});
 if(leap||reduced.matches){position=n;render(0)}
 if(leap&&!still&&stage.animate){
   reveal?.cancel();
   reveal=stage.animate([{opacity:.65},{opacity:1}],{duration:315,easing:'ease-out'});
 }
 wake()
}
all('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 const n=stops.findIndex(el=>el.id===a.hash.slice(1));
 if(n>=0){e.preventDefault();jump(n)}
}));
function clock(){
 $('time').textContent=new Intl.DateTimeFormat('en-IN',{hour:'numeric',minute:'2-digit',hour12:true,timeZone:'Asia/Kolkata'}).format(new Date()).toLowerCase();
}
clock();setInterval(clock,30000);
function motion(){
 document.body.classList.toggle('hold',still);
 const text=still?'Resume motion':'Pause motion';
 $('#still').textContent=text;$('#still').setAttribute('aria-label',text);$('#still').title=text;
 $('#still').setAttribute('aria-pressed',still);wake()
}
$('#still').onclick=()=>{still=!still;motion()};
reduced.onchange=()=>{still=reduced.matches;motion()};
function resize(){
 W=stage.clientWidth;H=stage.clientHeight;unit=stops[1].offsetTop;small=mobile.matches;
 R=min(2,devicePixelRatio||1,Math.sqrt(2750000/(W*H)));
 surface.width=round(W*R);surface.height=round(H*R);
 x=W*(small?.5:.692);y=H*(small?.294:.482);
 D=small?min(W*.87,H*.392):min(W*.544,H*.735);
 rest=-1;position=limit(scrollY/unit,0,8);
 layout();styleType(balance);render(0);wake()
}
let home=[];
function layout(){
 const d=small?min(H*.212,W*.46):min(W*.251,H*(H<505?.325:.378));
 home=spots.map((a,i)=>{
   const centerX=small?.266*W:W*(.208+.292*i),centerY=small?H*(.382+i*.201):H*.566;
   const v={x:centerX,y:centerY,d};
   if(small)box(a,0,centerY-H*.095,W,H*.19);
   else box(a,centerX,centerY-d*.50,W*.26,d*.5+H*.296);
   return v;
 });
 box($('#answer'),x-D*.36,y-D*.4,D*.72,D*.8);
 for(const id of ['#prints','#turn','#fold']){
   const base=y+D*.535;
   box($(id),x-D*.5,y-D*.47,D,base-(y-D*.47)+min(.025*H,24));
 }
 $('#review').style.left=x+'px';$('#review').style.top=y+D*.486+'px';
 $('#fader').style.left=x+'px';$('#fader').style.top=(small?.445: .828)*H+'px'
}
function state(n){
 if(n===step)return;
 step=n;
 const dark=(n>=1&&n<=3)||n===6||n===7;
 document.body.classList.toggle('dark',dark);
 document.body.dataset.section=stops[n].id;
 $('meta[name="theme-color"]').content=dark?(n===6||n===7?'#162ec7':'#062420'):'#f8f7f2';
 $('#byline').textContent=n?'Ansh Chauhan':'Designer & developer';
 $('#advance').href='#'+stops[(n+1)%9].id;
 $('#advanceText').textContent=hints[n];
 const project=n===0||n===8?-1:n<4?0:n<6?1:2;
 links.forEach((a,i)=>{if(project===i)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
 if(n>0)hover=-1;
 if(n!==2){proof=checked=-1;review.textContent='Pick a proof to check it'}
 if(n!==4){speedX=speedY=0}
}
const controls=['#shelf','#answer','#proofs',null,'#archive','#prints','#turn','#fader','#fold'].map(s=>s?$(s):null);
let lastPosition=-1;
function words(){
 if(lastPosition===position)return;
 lastPosition=position;
 const p=position,n=round(p);
 state(n);
 const title=$('#opening'),op=1-ramp(.026,.54);
 title.style.opacity=op;
 title.style.transform='translateY('+(-50-(1-op)*125)+'%) scale('+(1+.21*(1-op))+')';
 title.style.visibility=op?'visible':'hidden';
 $('#shelf').style.opacity=1-ramp(.01,.39);
 $('#tide').style.opacity=ramp(.19,.81)*(1-ramp(3.18,3.82));
 $('#cobalt').style.opacity=ramp(5.18,5.82)*(1-ramp(7.18,7.82));
 const near=abs(p-n);
 controls.forEach((el,i)=>{
  if(!el)return;
  visible(el,i===n&&near<.499);
  if(i>0)el.style.opacity=1-span(near,.30,.48)
 });
 copy.forEach((section,i)=>{
   const delta=p-i-1;
   const o=1-span(abs(delta),.31,.52);
   visible(section,o>.002);
   if(o<=.002)return;
   section.inert=i+1!==n;
   section.style.opacity=o;
   const offset=(reduced.matches?0:-Math.sign(delta)*(1-o)*21);
   section.style.transform='translateY('+(-50+offset)+'%)';
 });
}
function phoneObject(X,Y,d,angle,open){
 if(!phone.naturalWidth)return;
 shade(X,Y+d*.319,d*.44,d*.081,.22*(1-open));
 move(X,Y,d/390,angle,()=>{g.drawImage(phone,0,0,394,365,-197,-198,394,365)});
}
function fishClock(a){
 if(a<=0)return;
 g.save();g.globalAlpha=a;
 move(x,y,D/1000,0,()=>{
  g.strokeStyle='#f9f1c3aa';g.lineWidth=1.25;
  for(let k=0;k<60;k++){
   g.save();g.rotate(k*PI/30+sin(t*.15)*.035);g.beginPath();g.moveTo(0,-444);g.lineTo(0,k%5?-436:-419);g.stroke();g.restore()
  }
  for(let i=0;i<12;i++){
    const angle=i*PI/6;
    ink(String(i||12),sin(angle)*390,-cos(angle)*390+12,35,'#f7ebc2','Editorial')
  }
 });
 g.restore()
}
function homeToKelp(dt){
 const open=ramp(.016,.94),out=ramp(1.1,1.87),hero=1-ramp(.03,.74);
 const q=home[0];
 const X=mix(q.x,x,open),Y=mix(q.y,y,open)-H*.122*sin(open*PI)-out*D*.68;
 if(open>.003){
  const a=span(open,.08,.98)*(1-out);
  if(a>.001){
    const scatter=out+1-open;
    move(x,y,D/1000,0,()=>{
      g.globalAlpha=a;artist.shoal(g,{opacity:a,t:t*.78,x:dx,y:dy,dt:still?0:dt,px:(cursorX-x)/D*1000,py:(cursorY-y)/D*1000,over:pointer,entry:1-scatter*.67});
    });
    fishClock(a);
  }
 }
 g.save();g.globalAlpha=1-out;
 phoneObject(X+dx*7,Y+dy*6+(still?0:sin(t*1.4)*3)-raised[0]*11,mix(q.d*.96,D*.535,open)*(1+.115*raised[0])*(1-out*.65),.14-open*.31-.085*dx-.6*out+sin(t*4)*raised[0]*.042,open);
 g.restore();
 if(hero>.001){
   const m=home[1],c=home[2];
   g.save();g.globalAlpha=hero;
   move(m.x+dx*10+(1-hero)*W*.15,m.y+dy*4-(1-hero)*H*.74-9*raised[1],m.d*(1+raised[1]*.125)/1000,-.085+(1-hero)*.52,()=>{
     artist.fan(g,{t,v:0,x:dx,y:dy,entry:1,lift:.54*raised[1]})
   });
   shade(c.x,c.y+c.d*.402,c.d*.39,c.d*.07,.2*hero);
   move(c.x+6*dx+W*.24*(1-hero),c.y+dy*7-H*.42*(1-hero)-13*raised[2],c.d*.97*(1+raised[2]*.1)/1000,-.13+.38*(1-hero),()=>{
     artist.book(g,{t,v:.12+raised[2]*.74,x:dx,y:dy,indigo:true})
   });
   g.restore()
 }
}

const papers=[];
function makeProof(i){
 const sheet=create(760,1040),c=sheet.getContext('2d'),black='#171613';
 c.scale(2,2);c.fillStyle=['#9caef4','#ff5127','#f9f5e9'][i];c.fillRect(0,0,380,520);
 c.fillStyle=black;c.font='710 111px Tight';c.letterSpacing='-9.5px';c.fillText('Onda',14,110);
 c.font='500 23px Tight';c.letterSpacing='-1px';c.fillText('0'+(4+i),333,44);
 c.fillRect(20,458,340,1);c.font='400 15px Mono';c.letterSpacing='-.4px';c.fillText('STUDIO / PRINT',20,490);c.fillText('V. 0'+(i+4),309,490);
 c.translate(190,280);
 if(i===1){
   c.rotate(-Math.PI/4);c.beginPath();c.roundRect(-129,-129,258,258,[128,1,128,1]);
   c.moveTo(64,0);c.arc(0,0,64,0,PI*2);c.fill('evenodd')
 }else{
   c.beginPath();c.arc(0,0,148,0,PI*2);c.clip();
   if(i===0){
     c.lineWidth=5;
     for(let j=0;j<23;j++){c.beginPath();c.arc(94,-5,10+j*11,0,PI*2);c.stroke()}
   }else{
     c.save();c.rotate(.32);for(let j=-18;j<18;j++)c.fillRect(j*11,-180,5,380);c.restore()
   }
   c.beginPath();c.arc(-53,180,185,0,PI*2);c.fill()
 }
 return sheet
}
function polygon(color,...a){
 g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();g.fillStyle=color;g.fill()
}
function stamp(X,Y,rot){
 move(X,Y,1,rot,()=>{
  g.lineWidth=3;g.strokeStyle='#b43221';g.beginPath();g.arc(0,0,68,0,PI*2);g.stroke();
  g.beginPath();g.arc(0,0,61,0,PI*2);g.stroke();
  paint('#b43221',-77,-21,154,42);ink('APPROVED',0,9,24,'#fff2d6','Mono',400,-.008);
  ink('ONDA',0,-32,17,'#b43221','Mono');ink('V.06',0,45,17,'#b43221','Mono');
 })
}
function envelope(a,close,front){
 const top=-110;
 if(!front){
   paint('#7f9ab6',-345,top,690,418);
   if(close<.5)polygon('#8ca5c3',-345,top,0,top-236*(1-2*close),345,top)
 }else{
   polygon('#d7e7f6',-345,top,-345,307,0,98);
   polygon('#aec8df',345,top,345,307,0,88);
   polygon('#809bb7',-345,307,0,26,345,307);
   polygon('#c9dbed',-345,307,0,29,345,307);
   for(let j=0;j<16;j++)polygon(j%2?'#e95e3d':'#16438d',-345+j*43,306,-327+j*43,306,-313+j*43,287,-331+j*43,287);
   const flap=top+236*(close*2-1);
   if(close>.5)polygon('#e5eef4',-345,top,0,flap,345,top);
   if(close>.76){
     g.globalAlpha=span(close,.76,1);
     ink('Maya Chen',0,192,77,'#28384d','Editorial',400,-.035);
     ink('Onda_v6.pdf',0,239,24,'#28384d','Mono');
     stamp(232,-18,-.2);
   }
 }
}
function proofs(){
 const a=ramp(1.14,1.92),fly=ramp(2.32,2.94),out=ramp(3.17,3.88),seal=ramp(2.74,2.99);
 const scale=D/1000;
 const mid=y+.026*D;
 const envY=mid+1.15*D*(1-fly)-D*(.09+.045*seal)*fly-H*.7*out;
 const envX=x+.69*D*out;
 if(fly>.002)move(envX,envY,scale*(1-.59*out),-.06+.68*out,()=>envelope(fly,seal,false));
 const chosen=proof>=0?proof:checked;
 const order=[0,1,2].sort((u,v)=>lifts[u]-lifts[v]);
 for(let i of order){
  const k=i-1,show=span(a,i*.11,.84+i*.08);
  if(!show)continue;
  const leave=i===2?0:span(fly,i*.09,.72);
  if(leave>=1)continue;
  const factor=1+.103*lifts[i];
  const XX=x+scale*(243*k*(1-fly)-leave*(260-200*k))+.69*D*out;
  const YY=mid+scale*(51*abs(k)*(1-fly)-lifts[i]*90+1240*(1-show)+17*sin(t*.85+i))+(i===2?-.34*D*sin(fly*PI)+fly*D*.013-H*.7*out:-.74*D*leave);
  const size=scale*factor*(1-.28*fly)*(1-.59*out);
  const r=.246*k*(1-fly)+.056*cos(t*.62+i)+.32*(1-show)+.3*leave-.06*fly+.68*out;
  // Stable hit areas keep the proof under the pointer as the artwork lifts.
  const zone=(i===1?242:350)*scale;
  box(previews[i],x+(i-1)*296*scale-zone/2,mid-266*scale,zone,570*scale);
  if(i===2&&seal>=1)continue;
  move(XX,YY,size,r,()=>{
    g.globalAlpha=(1-leave)*(i===2?1-seal:1);
    if(!papers[i])papers[i]=makeProof(i);
    g.shadowColor='#0007';g.shadowOffsetY=12*R;g.shadowBlur=min(22*R,42);
    g.drawImage(papers[i],-190,-260,380,520);g.shadowColor='transparent';
    if(i===2&&chosen===2&&fly<.2)stamp(72,134,-.31)
  });
 }
 if(fly>.002)move(envX,envY,scale*(1-.59*out),-.06+.68*out,()=>envelope(fly,seal,true))
}
function wall(){
 const enter=ramp(3.22,3.96),exit=ramp(4.14,4.92);
 const stride=small?min(W*.46,H*.225):min(H*.30,W*.164),h=stride*.584;
 cell=stride;
 const X=x,Y=y,rows=small?4:5,cols=small?4:5;
 const sx=wallX-stride*round(wallX/stride),sy=wallY-h*round(wallY/h);
 const col=round(wallX/stride),row=round(wallY/h);
 const clips=[];
 for(let n=-rows;n<=rows;n++)for(let k=-cols;k<=cols;k++){
   const i=wrap(k-col+(n-row)*7+14,archive.length);
   const depth=span(enter,abs(k+n)*.048,.82+abs(n)*.029);
   const z=span(exit,.08+wrap((k+n)*.037,.29),1);
   if(!depth||z>.999)continue;
   const wx=k*stride+sx,wy=n*h+sy;
   const tilt=(wx/W)*.49+(wy/H)*.19;
   const rise=wy+wx*.135-34*sin(wx/W*PI*2)+.14*wx*wx/W;
   const dist=Math.hypot(wx*.81,rise);
   const multiplier=1.09-.39*limit(dist/(small?W*.78:D))+.03*sin(t+i);
   const a=depth*(1-z)*(1-span(abs(wx),small?W*.59:D*.56,small?W*.88:D*.82))*(1-span(abs(rise),small?H*.141:H*.37,small?H*.244:H*.55));
   if(a<.001)continue;
   const px=X+wx*depth*(1-z),py=Y+rise*depth*(1-z)+(.85*D)*(1-depth)+D*z*.12;
   const rot=(-.135+tilt*.64)*depth-1.72*z;
   const w=stride*.95*multiplier*(1-.57*z);
   clips.push({i,a,px,py,w,h:w*.56,rot,dist})
 }
 tiles=clips.sort((l,r)=>r.dist-l.dist);
 g.save();
 const mask=small?[0,H*.077,W,H*.422]:[W*.414,H*.077,W*.586,H*.828];
 g.beginPath();g.rect(...mask);g.clip();
 for(let {i,a,px,py,w,h,rot} of tiles){
   let im=archive[i];
   if(!im?.naturalWidth)continue;
   move(px,py,1,rot,()=>{
     g.globalAlpha=a;
     paint('#12090421',-w*.5+1,-h*.5+4,w,h);
     paint('#fffdf8',-w*.5-2,-h*.5-2,w+4,h+4);
     g.drawImage(im,-w*.5,-h*.5,w,h)
   })
 }
 // Let the archive disappear into the page edge.
 for(let [X1,Y1,X2,Y2] of [[0,mask[1],0,mask[1]+D*.121],[0,mask[1]+mask[3],0,mask[1]+mask[3]-D*.121],...(small?[]:[[mask[0],0,mask[0]+W*.075,0]])]){
   const m=g.createLinearGradient(X1,Y1,X2,Y2);m.addColorStop(0,'#f8f7f2');m.addColorStop(1,'#f8f7f200');g.globalAlpha=enter*(1-exit);
   paint(m,min(X1,X2),min(Y1,Y2),abs(X2-X1)||W,abs(Y2-Y1)||H)
 }
 g.restore()
}
function fan(){
 const open=ramp(4.32,4.94),shut=ramp(5.18,5.83),a=open*(1-shut);
 if(!a)return;
 const dd=D*(.74+.245*open-.23*shut);
 move(x+dx*D*.02,y+dy*D*.015,dd/1000,-.11-.7*(1-open)+.62*shut,()=>{
  g.globalAlpha=span(a,0,.42);
  artist.fan(g,{t,v:look,entry:a,x:dx,y:dy,lift:whirl});
 })
}
function volume(){
 const arrive=ramp(5.22,5.93),blend=ramp(6.14,6.88),finish=ramp(7.14,7.95);
 const a=limit(arrive);
 if(!a)return;
 const amt=balance;
 const open=sin(amt*PI);
 const s=blend*(1-finish);
 const k=1-(1-open)*s;
 const midY=y-s*D*(small?.105:.088);
 const scale=(.82+.16*a-.14*s)*(1-.46*(1-k));
 const page=a*(1-s*.18);
 const xNow=x+s*(amt-.5)*D*.239+dx*.022*D;
 const shift=1-ramp(7.32,7.8);
 if(s>0){
  for(let j=0;j<2;j++){
    const factor=j?amt:1-amt,amount=span(factor,.55,1)*s;
    const im=sources[j];if(amount<=0||!im?.naturalWidth)continue;
    const w=D*(j?.95:.46),h=w*im.height/im.width;
    move(x+(1-amount)*(j?1:-1)*D*.33,midY,amount*.55+.45,.12*(1-amount)*(j?1:-1),()=>{
      g.globalAlpha=amount;g.drawImage(im,-w/2,-h/2,w,h)
    })
  }
 }
 if(finish>0)shade(x,y+D*.422,D*.44,D*.081,.26*finish);
 const alpha=span(arrive,0,.6)*span(k,0,.46);
 const f=roll+mix(.23,(amt-.5)*3.42+.46,s)+finish*(.5+crease*1.45);
 move(xNow,midY,D*.001*scale,.13*sin(t*.31)-.11-1.3*(1-arrive)+.24*s*(amt-.5),()=>{
   g.globalAlpha=alpha;
   artist.book(g,{t,v:f,x:dx*.62,y:dy*.78,entry:page*(1-finish*.64*crease),lift:1.24*s*cos(amt*PI)-finish*.74*crease,indigo:shift<.5});
 });
}
function render(dt){
 g.setTransform(R,0,0,R,0,0);
 g.clearRect(0,0,W,H);
 words();
 if(position<1.95)homeToKelp(dt);
 if(position>1.13&&position<3.92)proofs();
 if(position>2.88)material();
 if(position>3.2&&position<4.94)wall();
 if(position>4.32&&position<5.88)fan();
 if(position>5.2)volume()
}


// Leave wheel and touch scrolling native. Settle artwork on a readable pose
// if a gesture ends inside a transition, without moving the scrollbar.
let rest=-1,restTimer;
function rawPosition(){return limit(scrollY/unit,0,8)}
function targetPosition(){
 const p=rawPosition();
 if(reduced.matches)return round(p);
 if(rest<0)return p;
 const delta=p-rest,offset=round(rest)-rest;
 if(abs(delta)>.54){rest=-1;return p}
 if(abs(delta)<.0002)return round(rest);
 if(delta*offset<0&&abs(delta)<abs(offset))return round(rest);
 const to=delta>0?floor(rest)+1:Math.ceil(rest)-1;
 if(abs(to-round(rest))<.001)return round(rest);
 const distance=abs(to-rest);
 return limit(p+offset*max(0,1-abs(delta)/distance),0,8)
}
function scrolled(){
 wake();
 clearTimeout(restTimer);
 restTimer=setTimeout(()=>{rest=rawPosition();wake()},228)
}
let cursorX=0,cursorY=0,pointer=false;
function wake(){if(!frame&&!document.hidden&&!modal.open)frame=requestAnimationFrame(draw)}
function draw(now){
 frame=0;
 if(modal.open||document.hidden)return;
 const dt=min(40,max(1,now-last));last=now;
 const target=targetPosition();
 const moveBy=reduced.matches?1:1-exp(-dt*.014);
 let shifting=false;
 const glide=(value,end,epsilon=.001)=>{
   if(abs(value-end)<epsilon||reduced.matches)return end;
   shifting=true;return mix(value,end,moveBy)
 };
 position=glide(position,target,.00036);
 if(!still)t+=dt*.001;
 for(let i=0;i<3;i++){
   raised[i]=glide(raised[i],i===hover?1:0);
   lifts[i]=glide(lifts[i],(proof<0?checked:proof)===i?1:0)
 }
 look=glide(look,pick);roll=glide(roll,turn);whirl=glide(whirl,0);
 const oldBalance=balance;
 balance=glide(balance,bend);crease=glide(crease,fold);
 if(oldBalance!==balance)styleType(balance);
 dx=glide(dx,still?0:driftX);dy=glide(dy,still?0:driftY);
 if(!dragging&&!still&&step===4){
   wallX+=speedX*dt;wallY+=speedY*dt;
   const friction=exp(-dt*.006);
   speedX*=friction;speedY*=friction
 }
 render(dt);
 if(!still||shifting)wake()
}
spots.forEach((a,i)=>{
 a.onpointerenter=a.onfocus=()=>{hover=i;wake()};
 a.onblur=a.onpointerleave=()=>{hover=-1;wake()}
});
window.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return;
 pointer=true;cursorX=e.clientX;cursorY=e.clientY;
 driftX=(e.clientX/W-.5)*2;driftY=(e.clientY/H-.5)*2;wake()
},{passive:true});
document.addEventListener('pointerleave',()=>{driftX=driftY=0;pointer=false;wake()});
previews.forEach((b,i)=>{
 b.onpointerenter=b.onfocus=()=>{proof=i;wake()};
 b.onpointerleave=b.onblur=()=>{proof=-1;wake()};
 b.onclick=()=>{
   checked=i;
   review.textContent=['Version 4 · Early draft','Version 5 · Replaced by version 6','Version 6 · Approved in Slack'][i];
   wake()
 }
});
function drag(el,move,release){
 let origin=null;
 el.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   el.setPointerCapture(e.pointerId);
   dragging=true;
   origin={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,at:e.timeStamp,id:e.pointerId,moved:false}
 };
 el.onpointermove=e=>{
   if(!origin||e.pointerId!==origin.id)return;
   const x=e.clientX,y=e.clientY;
   origin.moved=origin.moved||Math.hypot(x-origin.x,y-origin.y)>6;
   if(origin.moved)move(x-origin.lastX,y-origin.lastY,max(8,e.timeStamp-origin.at));
   origin.lastX=x;origin.lastY=y;origin.at=e.timeStamp;wake()
 };
 el.onpointerup=e=>{
   if(!origin)return;
   release(origin.moved,e);origin=null;dragging=false;wake()
 };
 el.onlostpointercapture=el.onpointercancel=()=>{origin=null;dragging=false;wake()}
}
const hand=$('#prints'),book=$('#turn'),foldButton=$('#fold');
drag(hand,(dx)=>{pick+=dx/(D*.39);whirl=limit(dx*.028,-.42,.42)},moved=>setLook(moved?Math.round(pick)-pick:1));
drag(book,(dx)=>{turn+=dx/(D*.4)},moved=>{if(!moved)turn+=1});
drag(foldButton,(dx)=>{fold=limit(fold+dx/(D*.45))},moved=>{fold=moved?round(fold):Number(fold<.5);foldButton.textContent=fold?'Open the paper':'Fold the paper';foldButton.setAttribute('aria-label',foldButton.textContent)});
hand.onclick=e=>{if(e.detail===0)setLook(1)};
book.onclick=e=>{if(e.detail===0){turn+=1;wake()}};
foldButton.onclick=e=>{if(e.detail===0){fold=1-fold;foldButton.textContent=fold?'Open the paper':'Fold the paper';foldButton.setAttribute('aria-label',foldButton.textContent);wake()}};
function setBalance(n){
 bend=n*.01;slider.value=n;
 $('#ratio').value=(100-n)+' / '+n;
 slider.setAttribute('aria-valuetext',(100-n)+'% Zeitler, '+n+'% Lusion');
 wake()
}
const formTitle=$('#form-title');
function styleType(ratio){
 const progress=span(ratio,.06,.94);
 formTitle.children[0].classList.toggle('turned',ratio>.38);
 formTitle.children[1].classList.toggle('turned',ratio>.72);
 formTitle.style.letterSpacing=(-.04-.02*ratio)+'em';
 formTitle.style.transform='translateX('+(progress*.22)+'em) scale('+(1-.11*progress)+')';
 formTitle.children[0].style.marginLeft=small?'0':(.66*(1-progress))+'em'
}
slider.oninput=()=>setBalance(+slider.value);
$('#z-end').onclick=()=>setBalance(0);$('#l-end').onclick=()=>setBalance(100);
setBalance(50);
const wallHandle=$('#archive');
drag(wallHandle,(a,b,dt)=>{
 speedX=limit(a/dt,-2.2,2.2);speedY=limit(b/dt,-2,2);
 wallX+=a;wallY+=b
},(moved,e)=>{
 if(moved)return;
 speedX=speedY=0;
 const hit=tiles.slice().reverse().find(({px,py,w,h,rot,a})=>{
  const x=e.clientX-px,y=e.clientY-py;
  return a>.22&&abs(x*cos(rot)+y*sin(rot))<w*.5&&abs(y*cos(rot)-x*sin(rot))<h*.5
 });
 if(hit)show('wall',hit.i)
});
wallHandle.onkeydown=e=>{
 if(e.key==='Enter'||e.key===' '){e.preventDefault();show('wall',tiles.at(-1)?.i||0);return}
 const move={ArrowRight:[-1,0],ArrowLeft:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
 if(move){e.preventDefault();wallX+=move[0]*cell;wallY+=move[1]*cell*.584;wake()}
};
const work={
 kelp:[['kelp-assistant.jpg','Kelp’s opening request'],['kelp-assistant-15.jpg','The clock study'],['kelp-assistant-12.jpg','The assistant homepage'],['kelp-assistant-8.jpg','An earlier phone interaction']],
 motif:[['motif-14.jpg','Motif’s infinite wall'],['motif-11.jpg','Collect what moves you'],...lookNames.map((name,i)=>['look-'+i+'.webp',name])],
 compose:[['motif-compose.jpg','Form Studies'],['../archive/zeitler.jpg','Zeitler Design'],['../archive/lusion.jpg','Lusion']],
 wall:websites.map(n=>['../archive/'+n+'.jpg','From the Motif archive'])
};
let group,index;
function show(id,i=0){
 group=id;index=wrap(i,work[id].length);
 let [file,title]=work[id][index];
 $('#caption').textContent=title;
 $('#page').textContent=(index+1)+' / '+work[id].length;
 $('#picture img').src='assets/work/'+file;$('#picture img').alt=title;
 if(!modal.open)modal.showModal()
}
all('[data-site]').forEach(b=>b.onclick=()=>show(b.dataset.site));
$('#close').onclick=()=>modal.close();$('#prev').onclick=()=>show(group,index-1);$('#next').onclick=()=>show(group,index+1);
modal.onclick=e=>{if(e.target.id==='picture')modal.close()};
modal.onclose=()=>wake();
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.target===slider||e.target===wallHandle&&!modal.open)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  const d=e.key==='ArrowLeft'?-1:1;
  e.preventDefault();
  if(modal.open)show(group,index+d);
  else if(e.target===hand)setLook(d);
  else if(e.target===book){turn+=d;wake()}
  else jump(limit(step+d,0,8))
 }
});
window.addEventListener('resize',resize);
window.addEventListener('scroll',scrolled,{passive:true});
window.addEventListener('pageshow',wake);
window.addEventListener('hashchange',onPage);
document.addEventListener('visibilitychange',wake);
document.fonts.ready.then(()=>{papers.length=0;wake()});
resize();motion();
if(location.hash)onPage();
})();
