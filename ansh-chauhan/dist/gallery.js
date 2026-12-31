'use strict';
function createGallery({projects,select,site,showPrint,motion,suspended}){
  const node=s=>document.querySelector(s),make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const panel=node('#show'),surface=node('#scene'),hit=node('#touch'),hand=node('#pointer'),veil=node('.shutter');
  const context=surface.getContext('2d',{alpha:false}),html=document.documentElement;
  const tabs=node('.project-tabs'),still=node('#still'),instruction=node('#instruction');
  const phone=matchMedia('(max-width:720px) and (orientation:portrait),(max-aspect-ratio:4/5)');
  const clamp=(n,l=0,h=1)=>Math.max(l,Math.min(h,n)),loop=(n,l)=>(n%l+l)%l;
  const symbols=[
    '<svg viewBox="0 0 36 32"><g fill="none" stroke="currentColor" stroke-width="2.8"><circle cx="13" cy="12" r="10"/><circle cx="23" cy="20" r="10"/></g></svg>',
    '<svg viewBox="0 0 36 34"><path fill="currentColor" d="M4 31C8 2 19 12 33 1c0 20-9 30-24 28 7-5 13-12 16-18C18 20 10 21 4 31Z"/></svg>',
    '<svg viewBox="0 0 40 36"><g stroke="currentColor" stroke-width="2.8" fill="none" stroke-linejoin="round"><path d="m3 12 17-9 17 9-17 9zM3 18l17 9 17-9M3 24l17 9 17-9"/></g></svg>'
  ];
  const text=[
    ['Mix two websites, from layout to type, and export the result as design.md.','Drag to shuffle','Shuffle the photographs','Plissé','Obsidian','Sky','Sable','Citron','Danse'],
    ['“Send Maya the approved artwork.” A trip through Slack, Drive and email with an AI assistant.','Move through the shoal','Change the current','Current','Shoal'],
    ['I paired six sites in fifteen ways. Each pair needed its own way to move.','Drag to refold','Refold the paper','Folio','Helix','Concertina','Duet']
  ];
  const pictures=[],artist=new Exhibit(pictures,make);
  const data=projects.map((_,i)=>({t:0,x:0,y:0,px:0,py:0,v:0,goal:0,lift:0,bend:0,dt:0,entry:1,i}));
  const names=['Motif','Kelp','Compose'];
  let index=0,frame=0,last=0,showing=false,frozen=false,start=0,press=null,hover=false,impulse=0;
  let width,height,wantX=0,wantY=0,curX=0,curY=0,exiting;
  const sources=[...Array.from({length:6},(_,n)=>'work/look-'+n+'.webp'),'film/canopy-night.webp'];

  for(const [k,src] of sources.entries()){
    const a=new Image();
    a.onload=()=>{pictures[k]=a;wake()};
    a.src='assets/'+src;
  }
  tabs.innerHTML=projects.map((item,i)=>'<button aria-label="Show '+item.name+'" data-id="'+item.id+'"><span>'+symbols[i]+'</span>'+names[i]+'</button>').join('');
  const controls=[...tabs.children];
  controls.forEach((button,i)=>button.onclick=()=>{if(i!==index)select(i);else interact()});
  function label(i){
    const item=projects[i],line=text[i];
    node('#pieceTitle').textContent=names[i];node('#subject').textContent=i===2?'Motif Compose':item.kind;
    node('.brand-icon').innerHTML=symbols[i];
    node('#tagline').textContent=line[0];node('#pieceTitle').href=node('#story').href='#'+item.id;
    node('#out').href=node('#mobile-out').href=site(item.slug);
    hit.setAttribute('aria-label',line[2]);
    instruction.lastElementChild.textContent=i===1&&phone.matches?'Touch the shoal':line[1];
    controls.forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
    panel.dataset.id=item.id;
    if(showing)html.dataset.art=item.id;
    hand.innerHTML=i===1?'<b></b>':'<svg viewBox="0 0 42 20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="m10 3-7 7 7 7M32 3l7 7-7 7M4 10h34"/></svg>';

  }
  function size(){
    if(!showing)return;
    width=panel.clientWidth;height=panel.clientHeight;
    if(!width||!height)return;
    const density=Math.min(Math.max(1.25,devicePixelRatio),2,Math.sqrt(2850000/(width*height)));
    surface.width=Math.round(width*density);surface.height=Math.round(height*density);
    wake();
  }
  function wake(){
    if(showing&&!suspended()&&!frame)frame=requestAnimationFrame(paint);
  }
  function paint(now){
    frame=0;
    if(!showing||suspended()||!width)return;
    const p=data[index],move=!frozen&&!motion.matches,dt=clamp(now-last,1,45),gain=motion.matches?1:1-Math.exp(-dt*.011);
    last=now;
    p.entry=motion.matches||!start?1:1-Math.pow(1-clamp((now-start)/940),4);
    p.t+=move?dt*.001:0;
    p.small=phone.matches;p.press=!!press;
    p.dt=move||press||impulse>0?dt:0;
    p.over=(hover||!!press)&&!motion.matches;
    const {D,X,Y}=artist.layout(width,height,p);
    p.px=(curX-X)*1000/D;
    p.py=(curY-Y)*1000/D;
    const follow=motion.matches?1:1-Math.exp(-dt*(press ? .023 : .0085));
    p.v+=(p.goal-p.v)*follow;
    p.x+=((move&&hover?wantX:0)-p.x)*gain;
    p.y+=((move&&hover?wantY:0)-p.y)*gain;
    p.lift+=(p.bend-p.lift)*gain;
    if(!press)p.bend*=Math.exp(-dt*.0065);
    impulse=Math.max(0,impulse-dt);
    artist.draw(context,surface.width,surface.height,p);
    if(move||p.entry<1||Math.abs(p.x)+Math.abs(p.y)+Math.abs(p.goal-p.v)+Math.abs(p.bend)+Math.abs(p.lift)>.0009||impulse>0)wake();
  }
  function cursor(e){
    curX=e.clientX;curY=e.clientY;
    const rect=hit.getBoundingClientRect();
    wantX=clamp(2*(curX-rect.left)/rect.width-1,-1,1);
    wantY=clamp(2*(curY-rect.top)/rect.height-1,-1,1);
    hover=e.pointerType==='mouse';
    hand.style.transform='translate3d('+curX+'px,'+curY+'px,0)';
    hit.classList.toggle('inside',hover);
  }
  function interact(){
    const p=data[index];
    p.goal=Math.round(p.goal)+1;
    impulse=motion.matches?0:1100;wake();
  }
  instruction.onclick=interact;
  hit.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    const p=data[index];
    cursor(e);
    press={x:curX,y:curY,prev:p.v,moved:false};
    hit.setPointerCapture(e.pointerId);
    impulse=900;wake();
  };
  hit.onpointermove=e=>{
    if(!e.isPrimary)return;
    cursor(e);
    if(!press){if(!frozen&&!motion.matches)wake();return}
    const p=data[index],dx=curX-press.x,dy=curY-press.y;
    if(Math.hypot(dx,dy)>5)press.moved=true;
    if(!press.moved)return;
    if(index!==1){
      p.goal=press.prev-dx/(Math.min(width,height)*(index===0 ? .33 : .46));
      p.bend=clamp(-dy/(height*.23),-1.2,1.2);
    }
    impulse=1100;wake();
  };
  function stop(e){
    if(!press)return;
    const tap=!press.moved&&e.type==='pointerup';
    if(tap)interact();
    else if(index===0){
      const p=data[index],delta=p.goal-press.prev;
      p.goal=Math.round(p.goal+(Math.abs(delta)>.15?Math.sign(delta)*.32:0));
    }
    press=null;impulse=1100;wake();
  }
  hit.onpointerup=hit.onlostpointercapture=hit.onpointercancel=stop;
  hit.onpointerleave=()=>{hover=false;hit.classList.remove('inside')};
  hit.onclick=e=>{if(e.detail===0)interact()};
  function toggle(){
    frozen=!frozen;
    const label=frozen?'Resume motion':'Pause motion';
    still.setAttribute('aria-label',label);still.title=label;
    still.querySelector('use').setAttribute('href',frozen?'#audioPlay':'#audioPause');
    wake();
  }
  still.onclick=toggle;
  function switchTo(i,animate=true){
    const transition=animate&&showing&&!motion.matches&&index!==i;
    exiting?.cancel();veil.replaceChildren();
    if(transition){
      const prev=make(surface.width,surface.height);
      prev.getContext('2d').drawImage(surface,0,0);
      veil.append(prev);
      const back=i===loop(index-1,3);
      const mid=back?'polygon(37% 0,100% 0,100% 100%,68% 100%)':'polygon(0 0,68% 0,37% 100%,0 100%)';
      const end=back?'polygon(100% 0,100% 0,100% 100%,100% 100%)':'polygon(0 0,0 0,0 100%,0 100%)';
      exiting=veil.animate([{clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)'}, {clipPath:mid}, {clipPath:end}],{easing:'cubic-bezier(.67,0,.13,1)',duration:730});
      exiting.onfinish=()=>prev.remove();
    }
    press=null;impulse=0;
    index=i;label(i);

    if(transition){
      start=performance.now()+70;
      animateLabel(180);
    }
    wake();
  }
  function animateLabel(delay=0){
    if(motion.matches)return;
    [...node('.display').children].forEach((el,n)=>{
      el.getAnimations().forEach(a=>a.cancel());
      el.animate([{opacity:0,transform:'translateY(28px)',clipPath:'inset(0 0 100% 0)'},{opacity:1,transform:'none',clipPath:'inset(-12% -8% -12% -8%)'}],
        {easing:'cubic-bezier(.21,.78,.19,1)',duration:680,delay:delay+n*46,fill:'backwards'});
    });
  }
  function setVisible(on,i,covered){
    const entering=!showing&&on;
    showing=on;panel.hidden=!on;
    if(!on){
      delete html.dataset.art;
      press=null;hover=false;hit.classList.remove('inside');
      if(frame)cancelAnimationFrame(frame);
      frame=0;return;
    }
    if(entering||i!==index){
      switchTo(i,false);
      start=covered?0:performance.now();
      if(!covered)animateLabel();
    }
    if(entering||!width||width!==panel.clientWidth||height!==panel.clientHeight)size();
    wake();
  }
  window.addEventListener('resize',size);
  document.addEventListener('visibilitychange',wake);
  motion.addEventListener('change',wake);
  window.addEventListener('blur',()=>{press=null;hover=false;hit.classList.remove('inside')});
  phone.addEventListener('change',()=>{if(showing)label(index)});


  // Re-render the moment without controls at print scale. Geometry stays live
  // until the shutter closes, including the displacement of each fish.
  function poster(){
    const w=2160,h=2700,paper=make(w,h),g=paper.getContext('2d',{alpha:false});
    const p=data[index],settings={...p,isolated:true,small:false,dt:0,print:true};
    const line=text[index],state=line[3+loop(Math.round(p.v),line.length-3)];
    const ink=['#1d1a16','#f2f5df','#fbf8f0'][index];
    const title=names[index];
    g.fillStyle=['#f4f2eb','#002321','#152ae1'][index];
    g.fillRect(0,0,w,h);
    if(index===1)artist.draw(g,w,h,settings);
    else{
      g.save();g.translate(45,245);
      artist.draw(g,2070,2040,settings);
      g.restore();
    }
    g.fillStyle=ink;g.font='630 49px Tight, sans-serif';g.letterSpacing='-1px';
    g.fillText('Ansh Chauhan',91,131);
    g.textAlign='right';g.font='400 36px Mono, monospace';
    g.fillText('2026   /   '+projects[index].kind.toUpperCase(),w-91,126);
    g.fillRect(91,190,w-182,3);g.fillRect(91,2304,w-182,3);
    g.textAlign='left';g.font='400 281px Editorial, serif';g.letterSpacing='-9px';
    g.fillText(title,85,2584);
    g.font='400 38px Mono, monospace';g.letterSpacing='-1px';g.textAlign='right';
    g.fillText(state.toUpperCase(),w-91,2581);
    g.save();g.translate(w-320,2340);g.scale(1.98,1.98);
    g.lineCap=g.lineJoin='round';g.strokeStyle=ink;
    document.querySelectorAll('#sign path').forEach(el=>{g.lineWidth=+el.getAttribute('stroke-width');g.stroke(new Path2D(el.getAttribute('d')))});
    g.restore();
    showPrint({page:paper,name:'Ansh-Chauhan-'+title+'-'+state+'.png'});
  }
  node('#poster').onclick=poster;
  function expose(ink){
    const veilInk=make(ink.width,ink.height);
    veilInk.getContext('2d').drawImage(ink,0,0);
    veil.replaceChildren(veilInk);
    veilInk.style.mixBlendMode='multiply';
    veilInk.style.transformOrigin=phone.matches?'50% 37%':'66.5% 50%';
    exiting=veilInk.animate([{opacity:1,transform:'rotate(0deg) scale(1)'},{opacity:0,transform:'rotate(40deg) scale(.5)'}],
      {duration:820,easing:'cubic-bezier(.22,.61,.36,1)'});
    exiting.onfinish=()=>veilInk.remove();
  }
  return {select:switchTo,setVisible,wake,expose,get pressed(){return !!press}};
}
