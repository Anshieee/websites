'use strict';
// One 32-bar score in three arrangements, recorded at 90 bpm. Incoming
// parts start at the same beat as the outgoing part, including after a pause.
const music=(()=>{
 const tracks=[
  ['high-water','High Water','Motif'],
  ['open-line','Open Line','Kelp'],
  ['paper-wings','Paper Wings','Compose']
 ];
 const period=32*4*60/90;
 const sound=$('#sound'),bars=all('.wave i'),fallback=$('#tape');
 const sources=new Map(),pending=new Map();
 let ctx,master,meter,bins,epoch=null,pausedAt=0,playing=false,follow=true;
 let active=-1,wanted=choice,level=.53,failure=false,waiting=false,native=false;
 let ticket=0,hoverTimer,anim=0,stopTimer,prev=0;
 const url=i=>'assets/audio/'+tracks[i][0]+'.mp3';
 function ui(){
  const status=failure?'retry':!playing?'off':waiting&&active<0?'…':'on';
  const label=tracks[wanted][1];
  sound.setAttribute('aria-pressed',String(playing));
  sound.title=failure?'Retry music':(playing?'Pause ':'Play ')+label;
  sound.querySelector('b').textContent=status;
  body.classList.toggle('playing',playing&&active!==-1);
  $('#trackStatus').textContent=failure?'Music unavailable. Tap Sound to retry.':playing?(waiting?'Loading ':'Playing ')+label:'Sound off';
  all('.tapeRow').forEach((r,i)=>{
   r.classList.toggle('selected',wanted===i);
   r.querySelector('small').textContent=wanted===i&&playing?'Pause':'Play';
  });
  if($('#followSky'))$('#followSky').checked=follow;
  if($('.record'))$('.record').style.setProperty('--label',['#253ddf','#006344','#ee3618'][wanted]);
  if(!playing||calm||native){bars.forEach(b=>b.style.removeProperty('height'))}
  if(playing&&meter&&!calm&&!native&&!anim)anim=requestAnimationFrame(pulse)
 }
 function pulse(ms){
  anim=0;if(!playing||calm||native){bars.forEach(b=>b.style.removeProperty('height'));return}
  if(ms-prev>40){
   prev=ms;meter.getByteFrequencyData(bins);
   const edges=[1,3,5,9,16,31,60,115];
   bars.forEach((b,i)=>{
    let peak=0;for(let k=edges[i];k<edges[i+1];k++)peak=Math.max(peak,bins[k]);
    b.style.height=(3+20*(peak/255)**2)+'px'
   });
  }
  anim=requestAnimationFrame(pulse)
 }
 function init(){
  if(ctx||native)return;
  try{
   const Context=window.AudioContext||window.webkitAudioContext;
   ctx=new Context();master=ctx.createGain();master.gain.value=0;
   meter=ctx.createAnalyser();meter.fftSize=1024;meter.smoothingTimeConstant=.68;
   meter.minDecibels=-83;meter.maxDecibels=-15;bins=new Uint8Array(meter.frequencyBinCount);
   master.connect(meter);meter.connect(ctx.destination)
  }catch{native=true}
 }
 function ramp(param,value,tau){
  param.cancelScheduledValues(ctx.currentTime);
  param.setTargetAtTime(value,ctx.currentTime,tau)
 }
 function load(i){
  if(!pending.has(i)){
   const task=fetch(url(i)).then(r=>{if(!r.ok)throw Error('Audio unavailable');return r.arrayBuffer()})
     .then(data=>ctx.decodeAudioData(data)).finally(()=>pending.delete(i));
   pending.set(i,task)
  }
  return pending.get(i)
 }
 function voice(i,buffer){
  const src=ctx.createBufferSource(),gain=ctx.createGain();
  src.buffer=buffer;src.loop=true;
  // Some decoders include the encoder's priming and final frame padding.
  const skip=buffer.duration>period+.025?1105/44100:0;
  src.loopStart=skip;src.loopEnd=Math.min(skip+period,buffer.duration);
  gain.gain.value=0;src.connect(gain);gain.connect(master);
  const start=ctx.currentTime+.018;
  if(epoch===null)epoch=start-pausedAt;
  src.start(start,skip+mod(start-epoch,period));
  sources.set(i,{src,gain})
 }
 function dispose(i){
  const v=sources.get(i);if(!v)return;
  clearTimeout(v.timer);v.src.stop();v.src.disconnect();v.gain.disconnect();sources.delete(i)
 }
 function mix(i){
  for(const [j,v] of sources){
   clearTimeout(v.timer);ramp(v.gain.gain,i===j?1:0,active===-1?.06:.24);
   if(j!==i)v.timer=setTimeout(()=>dispose(j),2150)
  }
  ramp(master.gain,level,.055);
  active=i;waiting=false;ui()
 }
 async function play(i){
  clearTimeout(stopTimer);clearTimeout(hoverTimer);
  const id=++ticket;wanted=i;playing=true;failure=false;waiting=true;
  init();ui();
  try{
   if(!native){
    const resumed=ctx.resume();
    const [,buffer]=await Promise.all([resumed,sources.has(i)?null:load(i)]);
    if(id!==ticket)return;
    if(!sources.has(i))voice(i,buffer);
    mix(i);return
   }
   if(active!==i){
    const pos=fallback.currentTime||pausedAt;
    fallback.src=url(i);fallback.currentTime=pos%period;
   }
   fallback.volume=level;await fallback.play();
   if(id===ticket){active=i;waiting=false;ui()}
  }catch{
   if(id!==ticket)return;
   if(!native&&active===-1){native=true;play(i);return}
   if(!native&&active!==-1){wanted=active;waiting=false;ui();return}
   playing=false;waiting=false;failure=true;ui()
  }
 }
 function pause(){
  ++ticket;clearTimeout(hoverTimer);playing=false;waiting=false;ui();
  if(native){fallback.pause();return}
  ramp(master.gain,0,.025);
  stopTimer=setTimeout(()=>{
   if(playing)return;
   if(epoch!==null)pausedAt=mod(ctx.currentTime-epoch,period);
   epoch=null;for(const j of sources.keys())dispose(j);
   active=-1;ctx.suspend().catch(()=>{})
  },160)
 }
 function scene(){
  clearTimeout(hoverTimer);if(!follow)return;
  if(!playing){wanted=choice;ui();return}
  if(wanted!==choice)hoverTimer=setTimeout(()=>{if(playing&&follow)play(choice)},115)
 }
 sound.onclick=()=>playing?pause():play(follow?choice:wanted);
 document.addEventListener('landscape',scene);
 document.addEventListener('motionchange',ui);
 function mount(target){
  target.innerHTML='<div class="tapeDesk"><div class="record" aria-hidden="true"></div><div class="tracklist">'+
   tracks.map(d=>'<button class="tapeRow"><span>'+d[1]+'<em>'+d[2]+'</em></span><small>Play</small></button>').join('')+
   '<label class="sync"><input type="checkbox" id="followSky">Follow scenes</label>'+
   '<label class="loudness">Volume<input type="range" min="0" max="100" id="loudness" value="'+Math.round(level*100)+'"></label>'+
   '<a target="_blank" rel="noopener" href="assets/audio/credits.txt">Music credits</a></div></div>';
  all('.tapeRow').forEach((r,i)=>r.onclick=()=>{
   if(playing&&wanted===i){pause();return}
   follow=false;play(i)
  });
  $('#followSky').onchange=e=>{follow=e.target.checked;scene()};
  $('#loudness').oninput=e=>{
   level=Number(e.target.value)/100;
   if(native)fallback.volume=level;
   else if(master&&playing)ramp(master.gain,level,.018)
  };
  ui()
 }
 ui();return {mount}
})();
