'use strict';
const $ = (s,root=document)=>root.querySelector(s);
const $$ = (s,root=document)=>Array.from(root.querySelectorAll(s));
const root=document.documentElement, list=$('#index');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const paperEase='cubic-bezier(.2,.74,.18,1)';
const num=n=>String(n).padStart(2,'0');
const icon=(id,extra='')=>'<svg class="icon '+extra+'" aria-hidden="true"><use href="#'+id+'"/></svg>';
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const siteUrls={'motif':'https://motif.kl9p0g.workers.dev/','kelp-assistant':'https://kelp-app.vercel.app/','motif-compose':'https://motif-compose.vercel.app/'};
const site=slug=>siteUrls[slug]||'https://ansh-chauhan.vercel.app/';
const projects=[
  {
    id:'motif',name:'Motif',slug:'motif',kind:'Design archive',board:'#ff5027',ink:'#19150f',
    story:'I kept saving websites and forgetting why I liked them. I wanted a place where I could take two references apart and see what might happen if they met.',
    process:'I built an infinite wall for browsing and a mixer for trying out pairs. Move a slider to change the layout, type and imagery together, then take the result with you as a design.md file.',
    slides:[['motif-14.jpg','The Wall, an infinite canvas of references'],['motif-11.jpg','Opening sequence'],['couture','Six looks from the Pleat and Pattern editions']]
  },
  {
    id:'kelp',name:'Kelp',slug:'kelp-assistant',kind:'Product website',board:'#0a3028',ink:'#f5f2df',
    story:'“Send Maya the approved artwork.” It sounds simple until you find three near-identical files and the approval is buried in a chat.',
    process:'I used that little mess to introduce Kelp, a personal AI assistant. You can follow one request through Slack, Drive and email, all the way to the right attachment.',
    slides:[['kelp-assistant.jpg','The opening request'],['kelp-assistant-15.jpg','The clock sequence'],['kelp-assistant-14.jpg','An earlier phone interaction'],['kelp-assistant-12.jpg','Exploring a botanical identity'],['kelp-assistant-8.jpg','An early interface study']]
  },
  {
    id:'compose',name:'Motif Compose',slug:'motif-compose',kind:'Design experiment',board:'#2a42da',ink:'#fffdf5',
    story:'Could you slide between two websites the way you fade between two songs? Compose was my first attempt to make that question playable.',
    process:'I started with six sites and fifteen pairings. For one pair, I turned a stack of paper into a fan you can open. Its shape changes how you read the page. That experiment grew into Motif Mix.',
    slides:[['motif-compose.jpg','Form Studies, the paper fan'],['paper','Drag to unfold the paper']]
  }
];
const byID=id=>projects.find(p=>p.id===id);
// Each leaf folds around a shifting centre so the last page curls under the first.
function paperDrawing(id,fraction=1){
  const g='folio-'+id;
  return '<svg viewBox="-121 -123 242 246" class="fan-art" aria-hidden="true"><defs><linearGradient id="'+g+'" x1="0" y1="1" x2=".74" y2="0"><stop stop-color="#040e55"/><stop offset=".32" stop-color="#102bc1"/><stop offset=".76" stop-color="#294df7"/><stop offset="1" stop-color="#102bd0"/></linearGradient></defs><g stroke="#c6d8ff" stroke-width=".5" stroke-linejoin="round" fill="url(#'+g+')">'+range(41,i=>'<path transform="'+leafTransform(i,fraction)+'" d="M-29-104H31L34 27H-31Z"/>')+'</g></svg>';
}
function leafTransform(i,f){
  const a=i/40;
  return 'rotate('+(-55+f*287*a)+') translate('+(f*(-12+66*a))+' '+(f*18*Math.sin(3.4*a))+') rotate('+(a*49*f)+')';
}
list.innerHTML=projects.map((p,i)=>'<a class="row" href="#'+p.id+'" data-id="'+p.id+'"><span class="number">'+num(i+1)+'</span><img src="assets/work/'+p.slides[0][0]+'" alt=""><span class="row-name">'+p.name+'</span><span class="kind">'+p.kind+'</span><span class="year">2026</span>'+icon('more')+'</a>').join('');
function swipe(el,handler,enabled=()=>true){
  let from,block=false;
  function release(){
    from=null;
  }
  el.addEventListener('pointerdown',e=>{
    if(!enabled()||!e.isPrimary||e.button!==0)return;
    from=[e.clientX,e.clientY];block=false;
  });
  el.addEventListener('pointercancel',release);
  el.addEventListener('lostpointercapture',release);
  el.addEventListener('pointerup',e=>{
    if(!from||!e.isPrimary)return;
    const dx=e.clientX-from[0],dy=e.clientY-from[1];release();
    if(Math.abs(dx)>34&&Math.abs(dx)>1.3*Math.abs(dy)){
      block=true;handler(dx>0?-1:1);
    }
  });
  el.addEventListener('click',e=>{if(block&&e.detail){e.preventDefault();e.stopPropagation();block=false}},true);
}
function play(el,frames,duration=500,delay=0,easing=paperEase){
  if(motion.matches||!el)return;
  return el.animate(frames,{duration,delay,easing,fill:'backwards'});
}
const nowIST=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function tick(){
  const [h,m,s]=nowIST.format(new Date()).split(':').map(Number);
  $('time').textContent=num(h%12||12)+':'+num(m)+' '+(h>=12?'PM':'AM');
  $('#hour').setAttribute('transform','rotate('+(h*30+m/2)+' 16 16)');
  $('#minute').setAttribute('transform','rotate('+(m*6+s/10)+' 16 16)');
  $('#second').setAttribute('transform','rotate('+(s*6)+' 16 16)');
}
tick();setInterval(tick,1000);


// A reader is a spread on desktop and a single flowing page on small screens.
const reader=$('#reader'),spread=$('#spread'),zoom=$('#zoom');
const sample=(p,index)=>p.slides[(index+p.slides.length)%p.slides.length];
let active=null,slide=0,origin=null;
function enter(p){
  const previous=active;
  active=p;slide=0;
  const i=projects.indexOf(p),next=projects[(i+1)%projects.length];
  if(!reader.open){
    origin=mode==='show'?$('#story'):mode==='index'?$('.row[data-id="'+p.id+'"]'):$('.details');reader.showModal();
  }
  reader.style.setProperty('--board',p.board);reader.style.setProperty('--label',p.ink);
  const left='<div class="page"><button class="back">'+icon('cross')+' All work</button>'+
    '<article><p class="classification">'+num(i+1)+' / '+num(projects.length)+' &nbsp; · &nbsp; '+p.kind+'</p><h2 id="projectTitle" tabindex="-1">'+p.name+'</h2>'+
    '<p>'+p.story+'</p><p>'+p.process+'</p><a class="action" href="'+site(p.slug)+'" rel="noopener noreferrer" target="_blank">Visit website '+icon('external')+'</a></article>'+
    '<div class="turn"><button class="last" aria-label="Previous project">'+icon('chevron','reverse')+'</button>'+
    '<a class="advance" href="#'+next.id+'">Next<span>'+next.name+'</span>'+icon('chevron')+'</a></div></div>';
  const plate='<section class="plate" aria-label="Project gallery"><div class="image-space"><div id="media"></div></div>'+
    '<div class="viewer"><button data-slide="-1" aria-label="Previous image">'+icon('chevron','reverse')+'</button><span class="counter"></span><button data-slide="1" aria-label="Next image">'+icon('chevron')+'</button></div>'+
    '<p class="caption" aria-live="polite"></p><button class="expand" aria-label="Expand image">'+icon('expand')+'</button></section>';
  spread.innerHTML=left+plate;
  $('.back').onclick=closeProject;
  $('.last').onclick=()=>turn(-1);
  $('.expand').onclick=expand;
  $('#projectTitle').focus({preventScroll:true});
  reader.scrollTop=0;
  swipe($('.image-space'),step,()=>sample(active,slide)[0]!=='paper');
  paintSlide(0);
  if(!previous){
    const rect=(mode==='work'?preview:mode==='show'?$('#touch'):origin).getBoundingClientRect();
    const cx=rect.left+rect.width/2, cy=rect.top+rect.height/2;
    play(reader,[{clipPath:'inset('+Math.max(0,cy-rect.height/2)+'px '+Math.max(0,innerWidth-cx-rect.width/2)+'px '+Math.max(0,innerHeight-cy-rect.height/2)+'px '+Math.max(0,cx-rect.width/2)+'px round 6px)'},{clipPath:'inset(0px round 0px)'}],630);
    play($('.page'),[{transform:'perspective(1800px) rotateY(65deg)'},{transform:'perspective(1800px) rotateY(0deg)'}],700);
  }
  play($('article'),[{opacity:0,transform:'translateY(28px)'},{opacity:1,transform:'none'}],520,previous?0:165);
  play($('.image-space'),[{opacity:0,transform:'scale(.88) translateY(3%)'},{opacity:1,transform:'scale(1) translateY(0)'}],690,previous?20:90);
}
function turn(dir){if(active)location.hash=projects[(projects.indexOf(active)+dir+projects.length)%projects.length].id}
function step(dir){
  if(!active)return;
  slide=(slide+dir+active.slides.length)%active.slides.length;
  paintSlide(dir);
}
function makePlate(container,large=false){
  const [file,caption]=sample(active,slide);
  if(file==='couture'){
    container.innerHTML='<span class="looks">'+range(6,i=>'<img alt="" src="assets/work/look-'+i+'.webp">')+'</span>';
    return;
  }
  if(file==='paper'){
    container.innerHTML='<div class="demo">'+paperDrawing(large?'large':'interactive',.86)+'<input aria-label="Unfold paper fan" type="range" min="0" max="100" value="86"></div>';
    const paths=$$('path',container),slider=$('input',container);
    function update(value){
      const f=value/100;slider.value=value;
      paths.forEach((path,i)=>path.setAttribute('transform',leafTransform(i,f)));
    }
    slider.oninput=()=>update(slider.value);
    const fan=$('svg',container);
    const drag=e=>{
      const b=fan.getBoundingClientRect();update(Math.max(0,Math.min(100,(e.clientX-b.left)*100/b.width)));
    };
    fan.onpointerdown=e=>{fan.setPointerCapture(e.pointerId);drag(e)};
    fan.onpointermove=e=>{if(fan.hasPointerCapture(e.pointerId))drag(e)};
    return;
  }
  container.innerHTML='<img src="assets/work/'+file+'" alt="'+caption+'">';
}
function paintSlide(direction){
  const [file,caption]=sample(active,slide);
  const position=num(slide+1)+' / '+num(active.slides.length);
  const media=$('#media');
  makePlate(media);
  $('.counter').textContent=position;
  $('.caption',spread).textContent=caption;
  $('.expand').hidden=file==='paper';
  media.classList.toggle('unfold',file==='paper');
  if(file!=='paper'){
    media.innerHTML='<button class="magnify" aria-label="Expand '+caption+'">'+media.innerHTML+'</button>';
    $('.magnify').onclick=expand;
  }
  if(zoom.open)displayLarge();
  if(direction)play(zoom.open?$('#large'):media,[{opacity:.2,transform:'translateX('+direction*16+'px)'},{opacity:1,transform:'none'}],330);
}
function displayLarge(){
  $('#which').textContent=num(slide+1)+' / '+num(active.slides.length);
  makePlate($('#large'),true);
}
function expand(){
  displayLarge();zoom.showModal();
  play($('#large'),[{transform:'scale(.82)',opacity:.3},{transform:'scale(1)',opacity:1}],430);
}
swipe($('#large'),step,()=>sample(active,slide)[0]!=='paper');
$('.close-image').onclick=()=>zoom.close();
zoom.onclick=e=>{if(e.target===zoom||e.target===$('#large')||e.target.tagName==='IMG')zoom.close()};
zoom.addEventListener('close',()=>{$('#large').replaceChildren()});
reader.addEventListener('cancel',e=>{e.preventDefault();closeProject()});
document.addEventListener('click',e=>{
  const arrow=e.target.closest('[data-slide]');
  if(arrow)step(Number(arrow.dataset.slide));
});
// An original screen print, redrawn from its curves on each press.
let printNo=0;
function newPrint(){
  const patterns=[['#ff5229','#191812',4],['#2240d0','#efeccb',3],['#e3d863','#233425',5],['#edb3c8','#a01912',7],['#12392e','#e7d9b0',2]];
  const [paper,ink,symmetry]=patterns[printNo%patterns.length];
  const n=printNo>0?2+Math.floor(Math.random()*7):symmetry;
  const orbit=printNo>0?60+Math.random()*34:85;
  const twist=printNo>0?Math.floor(Math.random()*7)-3:n-1;
  const poster=$('.poster');
  Object.assign(poster.style,{background:paper,color:ink});
  $('#print').innerHTML='<svg viewBox="-200 -200 400 400" fill="none" stroke="currentColor" stroke-width="2.1">'+range(84,i=>{
    const t=i/84*2*Math.PI,r=170-orbit+22*Math.cos(t*n);
    return '<ellipse rx="'+r+'" ry="'+(36+16*Math.cos(t*n))+'" transform="rotate('+(i*360/84)+') translate('+orbit+',0) rotate('+(i*180/84*twist)+')"/>';
  })+'</svg>';
  play($('#print'),[{opacity:0,transform:'rotate(-19deg) scale(.86)'},{opacity:1,transform:'none'}],540);
  printNo++;
}
$('#reprint').onclick=newPrint;

// Gallery. Coordinates stay in CSS pixels until a frame goes to the printer.
const gallery=$('#gallery'),sculpt=$('#sculpt'),canvas=$('#silk'),preview=$('#preview');
const ctx=canvas.getContext("2d",{alpha:true});
const compact=matchMedia('(max-width:740px) and (orientation:portrait),(max-width:650px)');
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(x,max));
const ease=x=>x*x*(3-2*x);
const mixed=(a,b,f)=>a+f*(b-a);
const inks=['#ef3713','#00764b','#123bea'];
const forms=[
  {yaw:.45,pitch:.22,mag:1,dx:-.075,dy:0,mobY:-.085},
  {yaw:.25,pitch:-.15,mag:1.05,dx:0,dy:.105,mobY:0},
  {yaw:-.21,pitch:.43,mag:1.22,dx:-.155,dy:-.05,mobY:.165}
];
const words=['Organza','Undertow','Concertina'];
let mode='work',selected=0,from=0,to=0,mixStart=0,mix=0,silk,pixels,dpr,W,H,art;
let introWide=true,frame=0,last=0,clock=0,paused=false,opening=root.classList.contains('opening'),introStart;
let hold=0,holding=false,press=null,holdTimer=0,over=false,force=0;
let mouseX=0,mouseY=0,bx=0,by=0,driftX=0,driftY=0,yaw=0,pitch=0,rotX=0,rotY=0;
let gestureTime=0,energy=0,swipeAt=-Infinity,spinV=0;
$('#emblem').innerHTML=range(14,i=>'<ellipse rx="26" ry="9" transform="rotate('+(i*180/14)+')"/>');
$('#shots').innerHTML=projects.map((p,i)=>'<button aria-label="Show '+p.name+'" title="'+p.name+'"><img alt="" src="assets/work/'+p.slides[0][0]+'"></button>').join('');
const choices=$$('#shots button');
choices.forEach((el,i)=>el.onclick=()=>select(i));

// The ruler controls one continuous exposure. Every point is also printable.
const reel=new Reel(),films=[],ruler=$('#unroll'),modes=$$(".modes button"),shade=$('#shade');
const profiles=[
  {yaw:-.085,pitch:.052,tilt:-.57,shift:-.008},
  {yaw:.105,pitch:-.095,tilt:.105,shift:.046},
  {yaw:-.23,pitch:.133,tilt:-.36,shift:-.118}
];
let film=$('#film'),paperContext,surface,develop=0,target=1,physical=1,loading=true,failed=false;
let snapshot,controlStart=null,controlTime=0,controlLength=680,openTimer;
const soft=(a,b,x)=>ease(clamp((x-a)/(b-a)));
function cpuSurface(){
  const copy=film.cloneNode(false);
  film.replaceWith(copy);film=copy;reel.gpu=null;
  paperContext=film.getContext('2d',{alpha:true});
  reel.width=0;
  if(W)size();
}
try{
  reel.gpu=new Projection(film,reel);
  film.addEventListener('webglcontextlost',e=>{e.preventDefault();cpuSurface()});
}catch{cpuSurface()}
let loadStarted=false;
function loadReels(){
  if(loadStarted)return;loadStarted=true;
  const ready=filmFiles.map(src=>new Promise((ok,fail)=>{
    const im=new Image();im.onload=()=>ok(im);im.onerror=fail;im.src='assets/'+src;
  }));
  return Promise.all([Promise.all(ready),document.fonts.load('600 56px Tight'),document.fonts.load('400 52px Editorial'),document.fonts.load('400 13px Mono')]).then(([images])=>{
    const paper=document.createElement('canvas');
    for(let i=0;i<3;i++)films.push(layOutFilm(i,images,paper));
    paper.width=paper.height=0;
    loading=false;physical=target;wake();
  }).catch(()=>{
    loading=false;failed=true;physical=target=0;gallery.classList.add('no-film');wake();
  });
}
$('.ticks').innerHTML=range(49,i=>'<b class="'+(i%12===0?'major':i%4===0?'medium':'')+'"></b>');
const shown=['Ink','Paper','Site'];
let lastIndicator=-1;
function indicator(value){
  const v=Math.round(value*100);
  if(v===lastIndicator)return;
  lastIndicator=v;
  ruler.value=v;
  ruler.setAttribute('aria-valuetext',v%100===0?shown[v/100]:v<100?v+'% film':(v-100)+'% site');
  $('#stages').style.setProperty('--level',v/2+'%');
  modes.forEach((b,i)=>b.setAttribute('aria-pressed',i===Math.round(v/100)));
  const text=v<50?'Drag to sculpt':v<190?'Drag to spin':compact.matches?'Tap to explore':'Click to explore';
  $('#gesture').innerHTML=v>=190?text:text+' <span>·</span> Hold to preview';
}
function tune(v,duration=670){
  releasePress();
  target=v;
  controlStart=physical;controlTime=performance.now();controlLength=duration;
  if(motion.matches||duration===0){physical=v;controlStart=null;indicator(v)}
  wake();
}
modes.forEach((b,i)=>b.onclick=()=>tune(i,Math.abs(i-physical)>1.25?1060:650));
ruler.oninput=()=>tune(+ruler.value*.01,0);
ruler.onchange=()=>{
  const snap=Math.round(target);
  if(Math.abs(target-snap)<.055)tune(snap,120);
};
ruler.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();
  const dir=['ArrowRight','ArrowUp'].includes(e.key)?1:-1;
  tune(clamp(target+(e.shiftKey ? .25 : .05)*dir,0,2),0);
};
function resizeFilm(){
  lastIndicator=-1;
  const ratio=Math.min(reel.gpu?Math.max(devicePixelRatio,1.35):Math.max(devicePixelRatio,1.48),2,Math.sqrt((reel.gpu?3550000:1620000)/(W*H)));
  film.width=Math.round(W*ratio);film.height=Math.round(H*ratio);
  reel.size(film.width,film.height);reel.ratio=canvas.width/film.width;
  if(!reel.gpu)surface=new ImageData(new Uint8ClampedArray(reel.color.buffer),film.width,film.height);
  paperContext?.clearRect(0,0,film.width,film.height);
}
function makePose(i,mobile,flat,change){
  const profile=profiles[i],r=film.width/W;
  const softness=motion.matches?0:1;
  const sway=Math.sin(clock*.92+i*.28)*.045;
  const dy=clamp(pitch,-1.15,1.15);
  const angle=mobile?[-.97,-.61,-.84][i]:profile.tilt;
  const fold=change*change;
  const m=W/H;
  const limits=mobile?[Math.max(68,Math.min(H*.10,95))+51,H-(H>710?257:205)]:[Math.max(70,Math.min(H*.12,154)),H-Math.max(116,Math.min(240,H*.177))];
  const y=(limits[1]+limits[0])*.5;
  const x=W*(mobile?.50:.524);
  const maxH=limits[1]-limits[0];
  const cx=mixed(x,W*.5,flat),cy=mixed(y,H*(mobile?.42:.46),flat);
  const boundW=mobile?W*.932:Math.min(W*(m<1.28?.70:.73),maxH*1.77);
  return {
    id:i,flat,shift:profile.shift+Math.sin(clock*.7)*.015-yaw*.12,
    pitch:profile.pitch+driftY*.84+dy*.78+Math.cos(clock*.58)*.049*softness,
    tilt:angle+sway+driftX*.28+dy*.175+fold*.62,
    yaw:profile.yaw+Math.sin(yaw*.8)*.29+driftX*1.32+sway*1.2,
    maxW:boundW*r,maxH:maxH*r,cx:cx*r,cy:cy*r,site:art.cardWidth/dpr*r,
    time:clock*.88+.56,fold,tension:clamp(spinV*81,-.3,.3),bg:0
  };
}
function renderMaterial(now,progress,mobile,holdAmount){
  if(controlStart!==null){
    const fraction=clamp((now-controlTime)/controlLength);
    physical=mixed(controlStart,target,ease(fraction));
    if(fraction>=1){physical=target;controlStart=null}
  }
  const change=Math.sin(Math.PI*mix);
  const i=mix<.5?from:to;
  const intro=opening?soft(0,1,(now-introStart-1800)/1260):1;
  let exposure=mixed(physical,2,holdAmount);
  if(loading)exposure=0;
  if(failed)exposure=holdAmount*2;
  const flat=clamp(exposure-1);
  develop=failed?0:clamp(exposure)*intro*(1-soft(.17,.84,change));
  indicator(physical);
  const unfold=flat*(1-soft(0,.73,change));
  const alpha=develop>.42?1:0,dust=1-soft(.88,1,develop);
  const photo=(failed?holdAmount:soft(.9,1,unfold));
  gallery.classList.toggle('unfolded',flat>.78);
  preview.style.opacity=photo;
  film.style.opacity=alpha*(1-photo);
  canvas.style.opacity=dust*(1-photo);
  shade.style.opacity=soft(.54,.99,develop)*(1-flat)*(1-change)*.78;
  const options=makePose(i,mobile,unfold,change);
  options.expose=clamp((develop-.42)/.58);
  if(films[i]){
    const {shot,front}=films[i];
    options.seek=unfold>0&&snapshot?.options.id===i&&snapshot.options.flat>0
      ?snapshot.options.seek:shot-Math.round(shot-front-options.shift);
  }
  const ratio=film.width/W;
  if(develop>0&&photo<1){
    reel.draw(films[i],options);
    if(!reel.gpu)paperContext.putImageData(surface,0,0);
    const width=options.site/ratio,height=width*.625;
    const clip=soft(.9,1,unfold);
    const dx=options.cx/ratio,dy=options.cy/ratio;
    const margins=[dy-height/2,W-dx-width/2,H-dy-height/2,dx-width/2].map(px=>Math.max(0,px*clip)+'px');
    film.style.clipPath=clip?'inset('+margins.join(' ')+')':'none';
    shade.style.width=reel.boundW/ratio*.8+'px';shade.style.left=dx+'px';shade.style.top=dy+reel.boundH/ratio*.5+'px';
  }
  art.develop=develop;art.ribbon=reel;
  if(dust>0&&photo<1){silk.render(art);ctx.putImageData(pixels,0,0)}
  snapshot={options,alpha,dust,photo,ratio,exposure};
}
let returnExposure=null;
function openStudy(e){
  if(e&&(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.button>0))return;
  e?.preventDefault();
  if(loading||failed||motion.matches||physical>1.93){location.hash=projects[selected].id;return}
  if(openTimer)return;
  const value=target,idx=selected,duration=physical<.55?910:610;
  tune(2,duration);
  openTimer=setTimeout(()=>{
    openTimer=0;
    if(mode==='work'&&!active&&selected===idx&&target===2){
      returnExposure=value;
      location.hash=projects[idx].id;
    }
  },duration+75);
}
$('.details').onclick=$('#titleLink').onclick=openStudy;
indicator(1);


function showLabel(){
  const p=projects[selected],link=$('#titleLink');
  choices.forEach((el,i)=>el.setAttribute('aria-pressed',i===selected));
  root.style.setProperty('--pigment',inks[selected]);
  $('.category').textContent=p.kind;
  $('.folio').classList.toggle('long',selected===2);
  link.textContent=p.name;link.href=$('.details').href='#'+p.id;
  $('#pos').textContent=num(selected+1);
  preview.src='assets/work/'+p.slides[0][0];
  sculpt.setAttribute('aria-label','Open '+p.name);
  play($('.folio h2'),[{opacity:0,transform:'translateY(20px) skewY(-3deg)'},{opacity:1,transform:'none'}],500);
  play($('#pos'),[{opacity:0},{opacity:1}],380);
}
function select(i,skip=false){
  i=(i+projects.length)%projects.length;
  if(mode==='show'){
    if(i!==selected||skip){selected=i;showLabel();from=to=i;mix=0;rotX=rotY=spinV=pitch=yaw=0;exhibition.select(i,!skip)}
    return;
  }
  if(i===selected&&!skip){rotX=rotY=spinV=0;wake();return}
  clearTimeout(openTimer);openTimer=0;selected=i;showLabel();releasePress();
  rotX=rotY=spinV=0;
  if(skip||motion.matches){from=to=i;mix=0;yaw=pitch=0}
  wake();
}
$('#prev').onclick=()=>select(selected-1);
$('#next').onclick=()=>select(selected+1);
function size(){
  W=sculpt.clientWidth;H=sculpt.clientHeight;
  if(!W||!H||!silk)return;
  dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(1480000/(W*H)));
  canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
  silk.size(canvas.width,canvas.height);
  pixels=new ImageData(new Uint8ClampedArray(silk.pixels.buffer),canvas.width,canvas.height);
  resizeFilm();
  const card=compact.matches?Math.min(.91*W,.7*H):Math.min(W*.61,H*.94,1200);
  sculpt.style.setProperty('--preview',card+'px');
  wake();
}
function init(){
  if(!silk)silk=compact.matches?new Silk(320,632):new Silk(450,912);
}
function wake(){
  if(mode==='work'&&!active&&!frame&&silk&&!document.hidden)frame=requestAnimationFrame(draw);
}
function draw(now){
  frame=0;
  if(mode!=='work'||active||edition.open||document.hidden||!W||!H||opening&&!introStart)return;
  const dt=clamp(now-last,1,60);last=now;
  const moving=!motion.matches&&!paused;
  if(moving)clock+=dt*.00053;
  const follow=motion.matches?1:1-Math.exp(-dt*.011);
  if(to===from&&selected!==to){to=selected;mixStart=now}
  if(to!==from){
    mix=motion.matches?1:ease(clamp((now-mixStart)/850));
    if(mix===1){from=to;mix=0}
  }
  const val=key=>mixed(forms[from][key],forms[to][key],mix);
  const progress=opening?ease(clamp(((now-introStart||0)-1030)/1240)):1;
  if(opening&&progress>.05)$('#intro p').style.opacity='0';
  if(opening&&progress>=1){finishIntro(true);return}
  hold=motion.matches?Number(holding):clamp(hold+(holding?dt/535:-dt/465));
  const reveal=ease(hold);

  if(!press){
    rotX+=spinV*dt;
    spinV*=Math.exp(-dt*.0058);
  }
  const hover=over&&moving&&!press&&physical<2?1:0;
  driftX+=(hover*(mouseX/W-.5)*.42-driftX)*follow*.48;
  driftY+=(hover*(mouseY/H-.5)*.35-driftY)*follow*.48;
  bx+=(mouseX-bx)*follow;by+=(mouseY-by)*follow;
  force+=((press?.dragged && moving ? .84 : hover*.37)-force)*follow;
  if(force<.001)force=0;
  yaw+=(rotX-yaw)*follow;pitch+=(rotY-pitch)*follow;
  const mobile=compact.matches;
  const mag=val('mag');
  const scale=mobile?Math.min(W*.42,H*.179)*(1+(mag-1)*.35):
    Math.min(W*.251,H*.309)*mag;
  const offset=mobile?0:scale*val('dx')+W*.022;
  const shift=mobile?scale*val('mobY'):scale*val('dy');
  const mobileBounds=[.044,.956,Math.max(.14,Math.min(.31, (Math.max(68,H*.10)+52)/H)),1-(H>710?265:212)/H];
  const desktopBounds=[.1,.909,Math.max(.105,60/H),Math.min(.84,1-(H>520?118:85)/H)];
  const lift=(mobile?(mobileBounds[2]+mobileBounds[3])*.5-.5:-.045)*H+shift;
  const tilt=(mobile?-1.22:0)+Math.sin(clock*.72)*.047+mix*(1-mix)*1.87;
  art={from,to,mix,fit:mobile?mobileBounds:desktopBounds,scale:scale*dpr,lift:(mixed(lift,(mobile?-.08:-.04)*H,reveal))*dpr*progress,
    offset:offset*dpr,tilt,time:clock,opening:progress,
    titleSize:(introWide?Math.min(W*.78,H*1.44):Math.min(W*.84,H*.72))*dpr,
    pitch:val('pitch')+pitch+driftY+.115*Math.sin(clock*.83),
    yaw:val('yaw')+yaw+driftX+.16*Math.sin(clock*.61)+mix*(1-mix)*2.3,
    brushX:bx*dpr,brushY:by*dpr,force:force*(1-reveal),hold:reveal,
    cardWidth:parseFloat(sculpt.style.getPropertyValue('--preview'))*dpr};
  if(opening){
    film.style.opacity=0;shade.style.opacity=0;preview.style.opacity=0;canvas.style.opacity=1;
    art.from=art.to=0;art.mix=0;
    art.offset=(mobile?0:W*.158)*dpr*progress;
    art.lift=(mobile?-H*.125:0)*dpr*progress;
    art.tilt+=progress*2.1;
    silk.render(art);ctx.putImageData(pixels,0,0);
  }else renderMaterial(now,progress,mobile,reveal);
  const settling=Math.abs(yaw-rotX)+Math.abs(pitch-rotY)+Math.abs(spinV*100)+Math.abs(driftX)+Math.abs(driftY)+force;
  if(hold===1&&holding)return;
  if((moving&&physical<2)||opening||(hold>0&&hold<1)||holding||controlStart!==null||from!==to||to!==selected||settling>.002)wake();
}
function announcePause(){
  const label=paused?'Resume motion':'Pause motion';
  $('#pause').setAttribute('aria-label',label);$('#pause').title=label;
  $('#pause use').setAttribute('href',paused?'#audioPlay':'#audioPause');
}
$('#pause').onclick=()=>{paused=!paused;spinV=0;announcePause();wake()};
function releasePress(){
  clearTimeout(holdTimer);press=null;holding=false;
  root.classList.remove('holding');wake();
}
function point(e){
  mouseX=e.clientX;mouseY=e.clientY;
  if(e.pointerType==='mouse'){
    if(!over){bx=mouseX;by=mouseY}
    over=true;sculpt.classList.add('pointing');
    $('#cursor').style.transform='translate('+mouseX+'px,'+mouseY+'px)';
  }
}
sculpt.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||opening)return;
  point(e);bx=mouseX;by=mouseY;
  spinV=0;
  press={x:mouseX,y:mouseY,rx:rotX,ry:rotY,t:performance.now(),last:mouseX,dragged:false};
  sculpt.setPointerCapture(e.pointerId);
  if(physical>1.93)return;
  holdTimer=setTimeout(()=>{
    if(!press||press.dragged)return;
    holding=true;root.classList.add('holding');wake();
  },315);
  wake();
};
sculpt.onpointermove=e=>{
  if(!e.isPrimary)return;
  point(e);
  if(!press||holding)return;
  if(physical>1.93){if(Math.abs(mouseX-press.x)>8)press.dragged=true;return}
  const dx=mouseX-press.x,dy=mouseY-press.y;
  if(!press.dragged&&Math.hypot(dx,dy)<6)return;
  clearTimeout(holdTimer);press.dragged=true;
  const now=performance.now(),r=4.8/W;
  rotX=press.rx+dx*r;
  rotY=clamp(press.ry-dy*3.2/H,-1.35,1.35);
  spinV=motion.matches||paused?0:clamp((mouseX-press.last)*r/Math.max(now-press.t,8),-.004,.004);
  press.last=mouseX;press.t=now;wake();
};
sculpt.onpointerup=e=>{
  if(!press||!e.isPrimary)return;
  const tap=!holding&&!press.dragged;
  if(performance.now()-press.t>80)spinV=0;
  releasePress();
  if(tap)openStudy();
};
sculpt.onpointercancel=sculpt.onlostpointercapture=()=>{if(press)releasePress()};
sculpt.onpointerleave=()=>{over=false;sculpt.classList.remove('pointing')};
sculpt.oncontextmenu=e=>e.preventDefault();
sculpt.onkeydown=e=>{
  if(e.key!==' '||opening)return;
  e.preventDefault();holding=true;root.classList.add('holding');wake();
};
sculpt.onkeyup=e=>{if(e.key===' '){e.preventDefault();releasePress()}};
sculpt.onblur=releasePress;
sculpt.onclick=e=>{if(e.detail===0)location.hash=projects[selected].id};
window.addEventListener('blur',()=>{over=false;releasePress()});
window.addEventListener('wheel',e=>{
  if(e.ctrlKey||active||edition.open||(mode!=='work'&&mode!=='show')||press||opening||exhibition.pressed)return;
  const delta=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;
  if(!delta)return;
  const now=performance.now();
  if(now-gestureTime>155||Math.sign(energy)!==Math.sign(delta))energy=0;
  gestureTime=now;
  if(now-swipeAt<820)return;
  energy+=delta*(e.deltaMode?22:1);
  if(Math.abs(energy)>34){
    select(selected+Math.sign(energy));swipeAt=now;energy=0;
  }
},{passive:true});
window.addEventListener('resize',()=>{if(mode==='work')size()});
document.addEventListener('visibilitychange',wake);
motion.addEventListener('change',()=>{if(motion.matches){finishIntro();spinV=0}wake()});


// Type is sampled in reading order. Each grain leaves one letter and lands on a fold.
async function startIntro(){
  const wide=!compact.matches||W>H;
  introWide=wide;
  $('#intro').classList.toggle('stacked',!wide);
  await document.fonts.load('400 320px Editorial').catch(()=>{});
  if(!opening)return;
  const mask=document.createElement('canvas');
  mask.width=1640;mask.height=wide?440:1450;
  const ink=mask.getContext('2d',{willReadFrequently:true});
  const fontSize=wide?320:490;
  ink.font='400 '+fontSize+'px Editorial';
  ink.textAlign='center';ink.textBaseline='alphabetic';
  ink.letterSpacing=(-fontSize*.043)+'px';
  const text=wide?['Ansh Chauhan']:['Ansh','Chauhan'];
  const box=ink.measureText(text.at(-1));
  const width=box.width;
  const lh=fontSize*.89;
  const base=(mask.height+box.actualBoundingBoxAscent-box.actualBoundingBoxDescent-lh*(text.length-1))/2;
  text.forEach((line,i)=>ink.fillText(line,mask.width/2,base+i*lh));
  const data=ink.getImageData(0,0,mask.width,mask.height).data;
  const dots=[];
  for(let x=0;x<mask.width;x++)for(let y=0;y<mask.height;y++){
    if(data[(y*mask.width+x)*4+3]>120)dots.push(x,y);
  }
  if(!dots.length){finishIntro();return}
  for(let i=0;i<silk.n;i++){
    const j=Math.floor(i/silk.n*dots.length*.5)*2;
    silk.letters[i*2]=(dots[j]+Math.random()-mask.width*.5)/width;
    silk.letters[i*2+1]=(dots[j+1]+Math.random()-mask.height*.5)/width;
  }
  introStart=performance.now();wake();
}
function finishIntro(blend=false){
  if(!opening)return;
  opening=false;root.classList.remove('opening');
  try{localStorage.setItem('ac-silk-1','1')}catch{}
  $('main').inert=false;$('.top').inert=false;
  if(!location.hash||location.hash==='#work'){
    route();
    if(blend===true&&!motion.matches)exhibition.expose(canvas);
    return;
  }
  wake();
}
$('#intro button').onclick=finishIntro;
function leave(){
  const previous=active;
  if(zoom.open)zoom.close();
  reader.close();active=null;
  if(returnExposure!==null){controlStart=2;physical=2;target=returnExposure;controlTime=performance.now();controlLength=motion.matches?1:680;returnExposure=null}
  if((mode==='show'||mode==='work')&&projects[selected]!==previous)select(projects.indexOf(previous),true);
  if(origin){origin.focus({preventScroll:true});origin=null}
}
function closeProject(){history.replaceState(null,'',mode==='index'?'#index':mode==='work'?'#studio':'#work');route()}
function route(){
  const hash=location.hash.slice(1),p=byID(hash);
  if(hash&&opening)finishIntro();
  if(edition.open)edition.close();
  if(hash==='intro'){
    history.replaceState(null,'','#work');
    if(!motion.matches){opening=true;from=to=selected=0;mix=0;showLabel()}
  }
  if(reader.open&&!p)leave();
  if(!p)mode=hash==='about'?'about':hash==='index'?'index':(hash==='studio'||opening)?'work':'show';
  if(p&&(mode==='about'||mode==='work'&&!loadStarted))mode='show';
  if(mode==='work'&&!opening)loadReels();
  $('#studioLink').href=mode==='work'?'#work':'#studio';
  $('#studioLink span').textContent=mode==='work'?'Playground':'Print studio';
  exhibition.setVisible(mode==='show',selected,!!p);
  const inGallery=mode==='show'||mode==='work';
  gallery.hidden=mode!=='work';$('#catalogue').hidden=mode!=='index';$('.profile').hidden=mode!=='about';
  $('#indexLink span').textContent=inGallery?'Index':'Playground';
  $('#indexLink').href=inGallery?'#index':'#work';
  $('#indexLink use').setAttribute('href',inGallery?'#list':'#again');
  $('#aboutLink').toggleAttribute('aria-current',mode==='about');
  $('#aboutLink').href=mode==='about'?'#work':'#about';
  document.title=(p?p.name+' — ':mode==='about'?'About — ':mode==='index'?'Index — ':mode==='work'&&!opening?'Print studio — ':'')+'Ansh Chauhan'+(!p&&inGallery?' — Designer & developer':'');
  if(p){hold=0;releasePress();enter(p);return}
  window.scrollTo(0,0);
  if(mode==='work'){
    init();size();
    if(opening){
      root.classList.add('opening');introStart=undefined;
      $('main').inert=true;$('.top').inert=true;$('#intro p').style.opacity='1';
      startIntro().catch(finishIntro);
      setTimeout(finishIntro,4200);
    }
  }else{
    releasePress();
    if(mode==='index')$$('.row').forEach((r,i)=>play(r,[{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],460,i*42));
    if(mode==='about'){
      if(!printNo)newPrint();
      $('.bio h2').focus({preventScroll:true});
      play($('.profile'),[{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],520);
    }
  }
}
window.addEventListener('hashchange',route);
document.addEventListener('keydown',e=>{
  if(edition.open||e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='INPUT')return;
  if(opening){if(e.key!=='Tab'){e.preventDefault();finishIntro()}return}
  if(e.key==='Escape'&&!active&&mode!=='show'){location.hash='work';return}
  if(e.repeat)return;
  const dir=['ArrowRight','ArrowDown'].includes(e.key)?1:['ArrowLeft','ArrowUp'].includes(e.key)?-1:0;
  if(!dir)return;
  if(active){
    if(e.key==='ArrowUp'||e.key==='ArrowDown')return;
    e.preventDefault();step(dir);
  }else if(mode==='work'||mode==='show'){
    e.preventDefault();select(selected+dir);
  }
});

// Make a signed digital print using the current pose, independent of display density.
function makePrint(){
  if(!art||!snapshot||opening)return;
  const page=document.createElement('canvas'),i=art.mix>.5?art.to:art.from;
  const w=2160,h=2700;
  page.width=w;page.height=h;
  const g=page.getContext('2d',{alpha:false});
  g.fillStyle='#f7f6f2';g.fillRect(0,0,w,h);
  const pw=2060,ph=1940;
  const temp=Object.create(silk);
  const {options,alpha,dust,photo,ratio,exposure}=snapshot;
  const view=alpha>.5?options:art;
  const printName=exposure<.45?words[i]:exposure>=1.96?projects[i].name:['Pleat','On call','Form studies'][i];
  const sculpture=Object.create(reel);
  sculpture.gpu=null;sculpture.width=0;
  const ox=50,oy=254;
  const layer=document.createElement('canvas');
  layer.width=pw;layer.height=ph;
  const plate=layer.getContext('2d');
  function expose(buffer,opacity){
    plate.putImageData(new ImageData(new Uint8ClampedArray(buffer.buffer),pw,ph),0,0);
    g.globalAlpha=opacity;g.drawImage(layer,ox,oy);g.globalAlpha=1;
  }
  if(art.develop>0&&films[i]){
    sculpture.size(pw,ph);sculpture.ratio=1;
    const magnify=Math.min(pw*.95/options.maxW,ph*.95/options.maxH);
    sculpture.draw(films[i],{...options,cx:pw/2,cy:ph/2,maxW:options.maxW*magnify,maxH:options.maxH*magnify,site:pw*.946});
  }
  if(dust>0){
    const form={...art,fit:null,ribbon:sculpture,hold:0,opening:1,scale:168,lift:0,offset:0,force:0};
    temp.size(680,680);
    temp.render({...form,develop:0});
    let left=680,right=0,top=680,bottom=0;
    for(let p=0;p<temp.density.length;p++){
      if(!temp.density[p])continue;
      const x=p%680,y=p/680|0;
      left=Math.min(left,x);right=Math.max(right,x);
      top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
    const zoom=.92*Math.min(pw/(right-left),ph/(bottom-top));
    temp.size(pw,ph);
    temp.render({...form,scale:168*zoom,offset:(340-(left+right)/2)*zoom,lift:(340-(top+bottom)/2)*zoom});
    expose(temp.pixels,dust);
  }
  if(alpha>0&&photo<1){
    g.save();
    const trim=soft(.9,1,options.flat);
    g.beginPath();g.rect(ox+pw*.027*trim,oy+(ph-pw*.946*.625)*.5*trim,pw*(1-.054*trim),ph-(ph-pw*.946*.625)*trim);g.clip();
    expose(sculpture.color,alpha*(1-photo));
    g.restore();
  }
  if(photo){
    g.globalAlpha=photo;
    g.drawImage(preview,ox+pw*.027,oy+(ph-pw*.946*.625)/2,pw*.946,pw*.946*.625);
    g.globalAlpha=1;
  }

  const hex='#171714';
  g.fillStyle=hex;g.font='600 44px Tight, sans-serif';
  g.fillText('Ansh Chauhan',100,142);
  g.font='400 34px Mono, monospace';g.textAlign='right';
  const deg=rad=>Math.round(rad*180/Math.PI)%360+'°';
  g.fillText(deg(view.yaw)+'  /  '+deg(view.pitch)+'  /  '+deg(view.tilt),w-100,142);
  g.fillRect(100,192,w-200,2);g.fillRect(100,2270,w-200,2);
  g.textAlign='left';g.font='400 205px Editorial, serif';g.letterSpacing='-7px';
  g.fillText(printName,91,2486);
  g.letterSpacing='0px';g.font='400 35px Mono, monospace';g.fillText(num(i+1)+'  /  '+projects[i].name,100,2587);
  for(let j=0;j<6;j++){
    const color=silk.tables[i][[18,46,85,148,280,620][j]];
    g.fillStyle='rgb('+(color&255)+','+(color>>8&255)+','+(color>>16&255)+')';
    g.fillRect(1724+56*j,2541,56,47);
  }
  g.save();g.translate(1845,2328);g.scale(1.92,1.92);g.strokeStyle=hex;g.lineCap=g.lineJoin='round';
  $$('#sign path').forEach(path=>{g.lineWidth=+path.getAttribute('stroke-width');g.stroke(new Path2D(path.getAttribute('d')))});
  g.restore();
  return {page,name:'Ansh-Chauhan-'+printName.replaceAll(' ','-')+'.png'};
}
const edition=$('#edition'),png=$('#png');
let printURL;
$('#save').onclick=()=>showPrint(makePrint());
function showPrint(print){
  if(!print)return;
  $('#sheet').replaceChildren(print.page);
  png.removeAttribute('href');
  png.download=print.name;png.textContent='Preparing print…';
  edition.showModal();
  play($('#sheet'),[{opacity:0,transform:'translateY(25px) rotate(6deg)'},{opacity:1,transform:'rotate(-2deg)'}],480);
  print.page.toBlob(blob=>{
    if(!edition.open||print.page!==$('#sheet canvas'))return;
    printURL=blob?URL.createObjectURL(blob):print.page.toDataURL('image/png');
    png.href=printURL;png.textContent='Download PNG';
  },'image/png');
};
$('#close-edition').onclick=()=>edition.close();
edition.onclick=e=>{if(e.target===edition)edition.close()};
edition.addEventListener('close',()=>{
  if(printURL){const src=printURL;setTimeout(()=>URL.revokeObjectURL(src),30000)}
  $('#sheet').replaceChildren();
  if(mode==='show')exhibition.wake();else wake();
});
const exhibition=createGallery({
  projects,select,site,showPrint,motion,
  suspended:()=>!!active||edition.open||document.hidden||mode!=='show'
});
showLabel();
route();
