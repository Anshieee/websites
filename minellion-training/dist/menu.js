'use strict';
const modeTitles={flash:'Flashcards',quiz:'Type an answer',bank:'Answer bank',bonus:'Bonus cards',sprint:'Practice dig'};
const el=id=>document.getElementById(id);
const camp=el('camp'),play=el('play'),motion=matchMedia('(prefers-reduced-motion: reduce)');
let options={filter:'crt',still:false,timed:false};
try{Object.assign(options,JSON.parse(localStorage.getItem('minellion-display')||'{}'));}catch{}
if(!['crt','clean','phosphor'].includes(options.filter))options.filter='crt';
function storeOptions(){try{localStorage.setItem('minellion-display',JSON.stringify(options));}catch{}}
function display(){
  document.documentElement.dataset.filter=options.filter;
  document.documentElement.dataset.still=String(options.still||motion.matches);
  document.querySelector('input[name="filter"][value="'+options.filter+'"]').checked=true;
  el('low-motion').checked=options.still||motion.matches;
  el('low-motion').disabled=motion.matches;
  el('timed').checked=options.timed;
}
motion.addEventListener('change',display);
document.querySelectorAll('[name="filter"]').forEach(input=>input.onchange=()=>{options.filter=input.value;storeOptions();display();digEffects.sound('quiet');});
el('low-motion').onchange=e=>{options.still=e.target.checked;storeOptions();display();};
el('timed').onchange=e=>{options.timed=e.target.checked;storeOptions();};
function audioControls(){
  const on=digEffects.enabled;
  el('sound').setAttribute('aria-pressed',String(on));
  el('sound').setAttribute('aria-label',on?'Mute sound':'Enable sound');
  el('sound').title=on?'Mute sound':'Enable sound';
  el('audio-on').checked=on;el('volume').value=Math.round(digEffects.volume*100);
  el('level').textContent=el('volume').value+'%';el('preview-sound').disabled=!on||!digEffects.volume;
}
function setSound(on){digEffects.setEnabled(on);audioControls();if(on)digEffects.sound('quiet');}
el('sound').onclick=()=>setSound(!digEffects.enabled);
el('audio-on').onchange=e=>setSound(e.target.checked);
el('volume').oninput=e=>{digEffects.setVolume(Number(e.target.value)/100);audioControls();};
el('volume').onchange=()=>digEffects.sound('quiet');
el('preview-sound').onclick=async()=>{
 const output=el('audio-status');output.textContent='Playing…';
 const ok=await digEffects.sound('rare');output.textContent=ok?'Played':'Audio unavailable';
};
function showRoute(focus=true){
  const key=location.hash.slice(1),active=Object.hasOwn(modeTitles,key);
  camp.hidden=active;play.hidden=!active;
  if(active){
    play.dataset.mode=key;
    el('mode-title').textContent=modeTitles[key];
    if(key==='sprint'&&!sprintState)prepareSprint(options.timed);
    changeMode(key);
  }else{pauseSprint();el('begin').querySelector('span').textContent=sprintState&&sprintState.phase!=='done'?'Resume dig':'Begin dig';}
  window.scrollTo(0,0);
  if(focus)(active?el('mode-title'):el('game-title')).focus({preventScroll:true});
}
let changing=false;
function navigate(key){
  if(changing)return;
  const enter=key==='sprint'&&!camp.hidden;
  document.querySelector('dialog[open]')?.close();
  if(key==='sprint'&&sprintState?.phase==='done')sprintState=null;
  if(enter){digEffects.sound('start');digEffects.launch();}else digEffects.sound('quiet');
  const switchScreen=()=>{if(location.hash!=='#'+key)history.pushState(null,'','#'+key);showRoute();};
  if(enter&&document.documentElement.dataset.still!=='true'&&document.startViewTransition){
    changing=true;document.documentElement.classList.add('descending');
    const t=document.startViewTransition(switchScreen);
    t.finished.finally(()=>{changing=false;document.documentElement.classList.remove('descending');});
  }else switchScreen();
}
document.querySelectorAll('[data-open]').forEach(button=>button.onclick=()=>navigate(button.dataset.open));
el('begin').onclick=()=>navigate('sprint');el('return').onclick=()=>navigate('camp');
window.addEventListener('hashchange',()=>showRoute());
document.querySelectorAll('[data-dialog]').forEach(b=>b.onclick=()=>{
  const dialog=el(b.dataset.dialog);
  pauseSprint();digEffects.sound('quiet');el('audio-status').textContent='';dialog.showModal();
});
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.querySelectorAll('dialog').forEach(dialog=>{
  dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
  dialog.addEventListener('close',()=>{if(!play.hidden&&mode==='sprint'&&sprintState?.phase==='play'&&!document.querySelector('dialog[open]'))render();});
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(b&&b.closest('#activity')&&b.type!=='submit'&&!b.matches('#flash-reveal,#continue-dig,#sprint-replay')&&b.textContent!=='Skip round')digEffects.sound('quiet');
},true);
const stars=document.querySelector('.stars');
for(let i=0;i<46;i++){
 const star=document.createElement('i');
 star.style.cssText='left:'+((i*53.7+3)%99)+'%;top:'+((i*17.3+4)%48)+'%;animation-delay:-'+i%11+'s';stars.append(star);
}
const flies=document.querySelector('.fireflies');
for(let i=0;i<23;i++){
 const mote=document.createElement('i');mote.style.left=(5+(i*37)%90)+'%';mote.style.bottom=(4+(i*11)%27)+'%';
 mote.style.setProperty('--period',(3+i%5)+'.4s');mote.style.animationDelay=(-i*.73)+'s';flies.append(mote);
}
display();audioControls();showRoute(false);
