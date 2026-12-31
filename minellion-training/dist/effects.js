'use strict';
const digEffects=(()=>{
  const clips={
    quiet:['click_001',.65], tick:['click_002',.8], reveal:['confirmation_001',.8],
    start:['impactPlate_medium_000',.85], rumble:['explosionCrunch_000',.65],
    dig:['impactMining_000',1], rare:['jingles_NES12',.88],
    miss:['drop_002',.85], finish:['jingles_HIT09',.9]
  };
  const sounds=new Map();
  let enabled=true, volume=.75, revision=0;
  try{
    enabled=localStorage.getItem('minellion-sounds')!=='off';
    const saved=localStorage.getItem('minellion-volume');
    if(saved!==null&&Number.isFinite(Number(saved)))volume=Math.max(0,Math.min(1,Number(saved)));
  }catch{}
  function save(key,value){try{localStorage.setItem(key,value);}catch{}}
  function getSound(kind){
    if(!sounds.has(kind)){
      const [name,gain]=clips[kind];
      sounds.set(kind,new Howl({src:['audio/kenney/'+name+'.mp3'],volume:gain,preload:true}));
    }
    return sounds.get(kind);
  }
  if(window.Howler){Howler.volume(volume);Howler.mute(!enabled);}
  function warm(){
    if(enabled&&window.Howl)Object.keys(clips).forEach(getSound);
  }
  window.addEventListener('pointerdown',warm,{once:true,capture:true});
  window.addEventListener('keydown',warm,{once:true,capture:true});
  function sound(kind){
    if(!enabled||!volume||document.hidden||!clips[kind]||!window.Howl)return Promise.resolve(false);
    const sample=getSound(kind),version=revision;
    return new Promise(resolve=>{
      let id,timeout;
      function finish(ok){
        clearTimeout(timeout);
        sample.off('end',ended,id);sample.off('stop',failed,id);
        sample.off('loaderror',failed);sample.off('playerror',failed,id);
        resolve(ok&&version===revision);
      }
      const ended=()=>finish(true),failed=()=>finish(false);
      id=sample.play();
      sample.once('end',ended,id);sample.once('stop',failed,id);
      sample.once('loaderror',failed);sample.once('playerror',failed,id);
      timeout=setTimeout(()=>{failed();sample.stop(id);},10000);
    });
  }
  function afterSound(kind,delay){
    const version=revision;
    setTimeout(()=>{if(version===revision)sound(kind);},delay);
  }
  function setEnabled(on){
    revision++;enabled=on;save('minellion-sounds',on?'on':'off');
    if(window.Howler){if(!on)Howler.stop();Howler.mute(!on);}
  }
  function setVolume(value){
    volume=Math.min(1,Math.max(0,value));save('minellion-volume',String(volume));
    if(window.Howler)Howler.volume(volume);
  }
  const still=()=>document.documentElement.dataset.still==='true';
  function transient(node,frames,settings){
    const animation=node.animate(frames,settings);
    animation.onfinish=animation.oncancel=()=>node.remove();return animation;
  }
  function burst(target,rare){
    const host=document.createElement('div');host.className='impact-particles';
    host.setAttribute('aria-hidden','true');target.append(host);
    const count=rare?34:18;
    for(let i=0;i<count;i++){
      const chip=document.createElement('i');host.append(chip);
      const angle=2*Math.PI*i/count+(Math.random()-.5)*.18;
      const r=(rare?115:78)*(.54+Math.random()*.58);
      const x=Math.cos(angle)*r,y=Math.sin(angle)*r;
      chip.style.background=['#ffe1ac','#a9ded7',rare?'#eca9fa':'#e8b788','#fff3d7'][i%4];
      chip.className=i%5===0?'star-chip':'';
      transient(chip,[{opacity:0,transform:'translate(0,0) scale(.7)'},{opacity:1,offset:.13},{opacity:.9,transform:'translate('+x*.77+'px,'+(y*.76-10)+'px)',offset:.57},{opacity:0,transform:'translate('+x+'px,'+(y+18)+'px) rotate(55deg)'}],{duration:520+Math.random()*340,delay:80,fill:'both',easing:'ease-out'});
    }
    setTimeout(()=>host.remove(),1100);
  }
  function feedback(target,kind){
    sound(kind);
    if(!target||still())return;
    const hit=target.querySelector('.ore-hit');
    if(hit){burst(hit,kind==='rare');return;}
    const frames=kind==='miss'?[{transform:'translateX(-4px)'},{transform:'translateX(3px)'},{transform:'none'}]:[{opacity:.45,transform:'translateY(8px)'},{opacity:1,transform:'none'}];
    target.animate(frames,{duration:220,easing:'cubic-bezier(.23,1,.32,1)'});
    if(kind==='rare'||kind==='dig')burst(target,kind==='rare');
  }
  function streaks(scene,count){
    const group=scene.querySelector('.shaft-trails');
    for(let i=0;i<count;i++){
      const line=document.createElement('i');group.append(line);
      const side=i%2===0?-1:1,distance=side*(10+Math.random()*38);
      line.style.left=(50+distance)+'%';
      line.style.height=(9+Math.random()*28)+'px';
      transient(line,[{opacity:0,transform:'translateY(110px)'},{opacity:.78,offset:.25},{opacity:0,transform:'translateY(-140px)'}],{duration:380+Math.random()*240,delay:Math.random()*280,fill:'both'});
    }
  }
  function bumpLift(scene){
    const cab=scene.querySelector('.suspended');
    cab.animate([{transform:'translateY(0)'},{transform:'translateY(18px)',offset:.28},{transform:'translateY(-5px)',offset:.67},{transform:'translateY(3px)',offset:.83},{transform:'translateY(0)'}],{duration:850,easing:'ease-in-out'});
  }
  function descend(card,points,total){
    const scene=document.getElementById('dig-scene');
    if(total>=128&&total-points<128){scene.classList.add('at-bedrock');afterSound('finish',550);}
    if(still())return;
    bumpLift(scene);streaks(scene,points>=20?32:20);
    const readout=card.querySelector('h2');
    if(!readout)return;
    const finalText=readout.textContent;
    readout.setAttribute('aria-label',finalText);
    const number=document.createElement('span');number.setAttribute('aria-hidden','true');
    readout.replaceChildren(number);
    const start=performance.now();
    function frame(now){
      if(!number.isConnected)return;
      const t=Math.min(1,(now-start)/520);
      number.textContent='+'+Math.round(points*(1-(1-t)**3))+' blocks';
      if(t<1&&!still())requestAnimationFrame(frame);else readout.textContent=finalText;
    }
    frame(start);
  }
  function launch(){
    afterSound('rumble',145);
    if(still())return;
    const scene=document.getElementById('dig-scene');
    setTimeout(()=>{if(!scene.hidden&&scene.offsetWidth){bumpLift(scene);streaks(scene,32);}},360);
  }
  return {sound,feedback,descend,launch,setEnabled,setVolume,get enabled(){return enabled;},get volume(){return volume;}};
})();
