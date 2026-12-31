'use strict';
const notes=[
 {id:'kelp',name:'Kelp',kind:'Personal AI assistant',role:'Product site & interaction',pics:['kelp-assistant.jpg','kelp-assistant-12.jpg','kelp-assistant-15.jpg','kelp-assistant-8.jpg'],alt:['The three Onda covers','Kelp’s illustrated homepage','The clock and its tools','A phone conversation with Kelp'],text:['I kept trying to explain Kelp with a list of things it could do. The list just kept getting longer.','One small request worked better. Which of three nearly identical files gets sent to Maya? The interesting part happens in the gap between the request and the reply.','I gave that gap its own scene. You can check the same evidence Kelp uses and see the draft before it goes out.']},
 {id:'motif',name:'Motif',kind:'Design archive',role:'Design & development',pics:['motif-14.jpg','motif-11.jpg','look-0.webp','look-2.webp'],alt:['The wall of website references','Motif’s opening composition','Pleat study in vermilion','Pleat study in sky blue'],text:['I collect websites for oddly specific reasons. The way a menu sways, the tension between two letters, the second before a photograph fills the screen.','A bookmark loses all that. I made a wall I could move through by sight and an atlas for when I remembered a colour but forgot the name.','Then I got curious about taking things apart. Mix lets two references share a page. In Pleat, the way a dress folds became the way the pictures open.']},
 {id:'compose',name:'Compose',kind:'Website mixer',role:'Creative coding & prototyping',pics:['motif-compose.jpg'],alt:['Form Studies, the Zeitler and Lusion experiment'],text:['I started with six sites and fifteen pairings. The first slider changed the colours and spacing. At halfway, every page still looked like the same page.','For Form Studies I took the stepped type from Zeitler and the sense of depth from Lusion. The binding between them is a stack of paper you can twist.','This experiment grew into Motif Mix. The question I still come back to is what makes a page feel like itself.']}
];
const contents=$('.contents'),close=$('.close');
function showPanel(title,html){
 panel.setAttribute('aria-label',title);
 contents.innerHTML=html;if(!panel.open)panel.showModal();
 close.focus({preventScroll:true});panel.scrollTop=0
}
panel.onclick=e=>{if(e.target===panel)panel.close()};
close.onclick=()=>panel.close();panel.onclose=wake;
const pager='<div class="pager"><button data-prev>Previous</button><output></output><button data-next>Next</button></div>';
function paginate(len,i,draw){
 const page=delta=>{i=mod(i+delta,len);draw(i);$('.pager output').textContent=(i+1)+' / '+len};
 $('[data-prev]').onclick=()=>page(-1);$('[data-next]').onclick=()=>page(1);
 panel.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();page(e.key==='ArrowLeft'?-1:1)}};page(0)
}
function openArchive(item){
 showPanel('Motif reference','<div class="artNote"><img><h2></h2><p></p><a target="_blank" rel="noopener">Visit original</a>'+pager+'</div>');
 paginate(archiveData.length,archiveData.indexOf(item),i=>{
  const d=archiveData[i];$('.artNote h2').textContent=d.name;$('.artNote img').src='assets/full/'+d.i+'.jpg';$('.artNote img').alt=d.name+' archived homepage';$('.artNote p').textContent=d.why;$('.artNote a').href=d.url;
 });
}
function openPanel(id){
 panel.onkeydown=null;
 if(id==='index'){
  showPanel('Project index','<div class="indexBody"><h2 class="indexTitle">Selected work</h2>'+notes.map(d=>'<a class="indexLine" href="#'+d.id+'"><img alt="" src="assets/'+d.id+'.png"><strong>'+d.name+'</strong><span>'+d.kind+'<small>'+d.role+'</small></span></a>').join('')+'<div class="appendix"><a href="#home">Home</a><a href="#studio">Creative space</a><button data-open="about">About me</button></div></div>');
 }else if(id==='about'){
  showPanel('About Ansh','<div class="entry"><img src="assets/'+worlds[choice].id+'.png" class="aboutArt" alt="'+worlds[choice].desc+'"><article class="text"><h2>Hi, I’m Ansh.</h2><p>I’m a designer and developer based in India. I get distracted by little things on websites. How a card bends when you drag it. How a letter changes shape. Why a slider feels like it’s doing absolutely nothing.</p><p>Sometimes I open a site to save a reference and end up building a tool to take it apart. That’s how I got from Motif to Compose.</p><p>I kept a few of the things I threw out along the way. You’ll find them in the studio, next to a sketchbook you can draw in.</p><div class="links"><a href="#studio">Creative space</a><a href="https://github.com/Anshieee" target="_blank" rel="noopener">GitHub</a><button id="reduce"></button></div></article></div>');
  const b=$('#reduce');function label(){b.textContent=calm?'Enable motion':'Reduce motion'}label();b.onclick=()=>{setCalm(!calm);label()};
 }else{
  const d=notes.find(p=>p.id===id);
  showPanel(d.name+' process','<div class="entry"><figure><img class="picture">'+(d.pics.length>1?pager:'')+'</figure><article class="text"><h2>'+d.name+'</h2>'+d.text.map(t=>'<p>'+t+'</p>').join('')+'<div class="links"><a href="#'+id+'">Try it</a><a target="_blank" rel="noopener" href="'+$('#'+id+' .project-bar a[target]').href+'">Visit '+d.name+'</a><button data-open="index">All work</button></div></article></div>');
  const draw=i=>{$('.picture').src='assets/work/'+d.pics[i];$('.picture').alt=d.alt[i]};
  if(d.pics.length>1)paginate(d.pics.length,0,draw);else draw(0)
 }
}
const desk=$('.studio'),launchers=all('[data-app]'),tidy=$('#tidy');
let windowNumber=6;
function closeWindow(win){
 const b=launchers.find(q=>q.dataset.app===win.dataset.name);
 win.remove();b.classList.remove('open');b.setAttribute('aria-expanded','false');tidy.hidden=!$('.window');b.focus({preventScroll:true});wake()
}
tidy.onclick=()=>all('.window').forEach(closeWindow);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!panel.open&&current===4){
 const top=all('.window').sort((a,b)=>b.style.zIndex-a.style.zIndex)[0];
 if(top)closeWindow(top);else go('home')
 }
});
launchers.forEach(b=>{
 b.setAttribute('aria-expanded','false');
 b.onclick=()=>{
  const key=b.dataset.app,prev=$('.window.'+key);
  if(prev){closeWindow(prev);return}
  if(mobile)tidy.click();
  const win=document.createElement('div');win.className='window '+key;win.dataset.name=key;win.setAttribute('role','region');win.setAttribute('aria-label',b.textContent);
  win.innerHTML='<div class="handle">'+b.textContent+'<button aria-label="Close '+b.textContent+'"><svg class="ico"><use href="#close"/></svg></button></div><main></main>';
  win.style.zIndex=++windowNumber;
  if(!mobile){const n=all('.window').length;win.style.left=[50,32,65,42][n]+'%';win.style.top=[60,55,61,57][n]+'%'}
  desk.append(win);b.setAttribute('aria-expanded','true');b.classList.add('open');tidy.hidden=false;
  win.onpointerdown=()=>{win.style.zIndex=++windowNumber};
  win.querySelector('button').onclick=()=>closeWindow(win);
  const area=win.querySelector('main');
  ({sketch:loadSketch,tapes:music.mount,type:loadType,cuts:loadCuts})[key](area);
  if(mobile)win.style.top='58%';
  const h=win.offsetHeight;
  win.style.top=clamp(parseFloat(win.style.top)*.01,(h/2+header.offsetHeight+Math.min(65,H*.09))/H,1-(h/2+header.offsetHeight)/H)*100+'%';
  drag(win.querySelector('.handle'),win,desk);
  win.querySelector('button').focus({preventScroll:true});wake();
 }
});
// A temporary print can travel from the studio to the light of the coast.
function pinArt(cv){
 const url=cv.toDataURL();
 $('.souvenir')?.remove();
 const print=document.createElement('aside');print.className='souvenir';
 print.innerHTML='<div class="grip"><img alt="Your studio print" draggable="false"></div><div><a download="coast-print.png">Save PNG</a><button aria-label="Remove print">Remove</button></div>';
 print.querySelector('img').src=url;print.querySelector('a').href=url;
 print.querySelector('button').onclick=()=>print.remove();
 $('.daylight').append(print);drag(print.querySelector('.grip'),print,$('.daylight'));
 go('home');
}
const palette=['#0d1013','#1241ee','#fa3619','#ffa502'];
let strokes=[],swatch=0;
function loadSketch(target){
 target.innerHTML='<canvas width="1200" height="728" aria-label="Freehand sketchpad"></canvas><div class="opts">'+palette.map((q,j)=>'<button aria-label="'+['Ink','Cobalt','Vermilion','Amber'][j]+'" class="color" style="--sw:'+q+'"></button>').join('')+'<button id="undo">Undo</button><button id="clear">Clear</button><button id="skyArt">Pin to coast</button><button id="save">Save PNG</button></div>';
 const cv=target.querySelector('canvas'),g=cv.getContext('2d');let stroke=null;
 function redraw(){
  $('#skyArt').disabled=$('#save').disabled=!strokes.length;
  all('.color').forEach((q,j)=>q.classList.toggle('active',swatch===j));
  g.fillStyle='#fffdf6';g.fillRect(0,0,1200,728);g.lineCap=g.lineJoin='round';
  if(!strokes.length){g.fillStyle='#888582';g.font='italic 70px Ink';g.textAlign='center';g.fillText('Draw here',600,375)}
  for(let [tone,points] of strokes){
   g.strokeStyle=tone;g.lineWidth=7;g.beginPath();let [a,b]=points[0];g.moveTo(a-.2,b);
   for(const [x,y] of points)g.lineTo(x,y);g.stroke();
  }
 }
 function point(e){const r=cv.getBoundingClientRect();stroke.push([1200*(e.clientX-r.left)/r.width,728*(e.clientY-r.top)/r.height]);redraw()}
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);stroke=[];strokes.push([palette[swatch],stroke]);point(e)};
 cv.onpointermove=e=>{if(stroke)point(e)};cv.onlostpointercapture=()=>stroke=null;
 all('.color').forEach((q,i)=>q.onclick=()=>{swatch=i;redraw()});
 $('#skyArt').onclick=()=>pinArt(cv);$('#undo').onclick=()=>{strokes.pop();redraw()};$('#clear').onclick=()=>{strokes=[];redraw()};$('#save').onclick=()=>{let a=document.createElement('a');a.href=cv.toDataURL();a.download='coast-sketch.png';a.click()};
 redraw()
}
let typeText='Drift',typeStyle=0,typ=.5,tyy=.5;
function loadType(target){
 target.innerHTML='<canvas class="typecanvas" width="1100" height="667" aria-label="Move over the letters to bend the type"></canvas><div class="opts"><input id="word" aria-label="Type your text" maxlength="14" spellcheck="false"><button id="mode"></button><button id="typArt">Pin to coast</button><button id="freeze">Save PNG</button></div>';
 const cv=$('.typecanvas'),g=cv.getContext('2d'),word=$('#word');word.value=typeText;
 word.oninput=()=>{typeText=word.value;wake()};
 function label(){$('#mode').textContent=['Ripple','Echo','Scatter'][typeStyle]}label();
 $('#mode').onclick=()=>{typeStyle=(typeStyle+1)%3;label();wake()};
 $('#typArt').onclick=()=>pinArt(cv);$('#freeze').onclick=()=>{let a=document.createElement('a');a.href=cv.toDataURL();a.download='letter-study.png';a.click()};
 cv.onpointermove=e=>{const r=cv.getBoundingClientRect();typ=clamp((e.clientX-r.left)/r.width);tyy=clamp((e.clientY-r.top)/r.height);wake()};
 const tmp=document.createElement('canvas');tmp.width=1100;tmp.height=667;const ink=tmp.getContext('2d');
 cv.draw=t=>{
  let text=typeText||' ',osc=sin(t*1.7)*.12+typ;
  g.fillStyle=['#142ac2','#141414','#fb3d20'][typeStyle];g.fillRect(0,0,1100,667);
  ink.clearRect(0,0,1100,667);ink.textAlign='center';ink.font='400px Ink';const size=min(490,390000/max(ink.measureText(text).width,1));ink.font=size+'px Ink';ink.fillStyle='#fff9eb';ink.fillText(text,550,322+size*.32);
  if(typeStyle===0)for(let i=0;i<1100;i+=3){
   const offset=sin(i*.006+osc*7+t)*145*tyy+sin(i*.019-t*1.4)*40*osc;
   g.drawImage(tmp,i,0,3,667,i,round(offset),3,667)
  }
  if(typeStyle===1)for(let j=20;j>=0;j--){g.globalAlpha=1-j*.042;g.drawImage(tmp,(osc-.5)*(j-7)*28,(tyy-.5)*(j-7)*35)}
  if(typeStyle===2)for(let i=0;i<667;i+=13){g.drawImage(tmp,0,i,1100,13,round(sin(t+i*1.4)*20+cos(t+i*.02)*110*osc),i,1100,13)}
  g.globalAlpha=1
 };
}
let cut=0,previewArt,cutTurn=0;
function loadCuts(target){
 target.innerHTML='<canvas id="reel" width="960" height="534" aria-label="Click for another variation"></canvas><div class="opts"><button>Prints</button><button>Shoal</button><button>Paper</button><a href="playground.html#work" target="_blank" rel="noopener">Original study</a></div><p></p>';
 const cv=$('#reel'),g=cv.getContext('2d');
 if(!previewArt){
  let imgs=[];previewArt=new Exhibit(imgs,(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}));
  for(let i=0;i<7;i++){let im=new Image();im.onload=()=>{imgs[i]=im;wake()};im.src='assets/'+(i<6?'work/look-'+i+'.webp':'film/canopy-night.webp')}
 }
 const copy=['I liked shuffling the prints. But you could spend a minute with this version and never realise Motif was an archive.','These fish used to introduce Kelp. They were fun to chase and told you almost nothing about what an assistant could do.','I kept this one. The sheets of paper made more sense once they responded to the same slider as the typography.'];
 function select(i){cut=i;target.querySelector('p').textContent=copy[i];all('.cuts .opts button').forEach((q,j)=>q.classList.toggle('active',j===i));wake()}
 all('.cuts .opts button').forEach((q,i)=>q.onclick=()=>select(i));select(cut);
 cv.onclick=()=>{cutTurn+=1;wake()};
 cv.draw=t=>{if(!cut&&previewArt.images.filter(Boolean).length<7)return;previewArt.draw(g,960,534,{i:cut,t,x,y,dt:16,isolated:true,v:cutTurn+.1*sin(t*.8),lift:0})};
}
window.renderStudio=t=>{for(const cv of all('.studio canvas'))cv.draw?.(t)};
