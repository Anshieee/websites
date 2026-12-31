'use strict';
const labels=['Walls','Light sources','Status effects','Overworld biomes','Non-hostile mobs','Axe-mined blocks','Slabs'];
const normal=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g,'');
const scoreFor=(answers,guess)=>answers.find(([name])=>normal(name)===normal(guess));
const topCard=q=>q.answers.find(([,s])=>s===30);
const shuffle=(deck)=>{const copy=[...deck];for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;};
const root=document.getElementById('activity'), topics=document.getElementById('topics');
const storageKey='minellion-training-v1';
let learned=new Set(), best={}, bonusSeen=new Set(), sprintBest=0;
try{const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');learned=new Set((saved.learned||[]).filter(i=>Number.isInteger(i)&&i>=0&&i<DECK.length));best=saved.best||{};bonusSeen=new Set((saved.bonusSeen||[]).filter(i=>Number.isInteger(i)&&i>=0&&i<BONUS.length));sprintBest=Number.isFinite(saved.sprintBest)?saved.sprintBest:0;}catch{}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify({learned:[...learned],best,bonusSeen:[...bonusSeen],sprintBest}));}catch{}}
let index=0, mode='flash', revealed=false, order=DECK.map((_,i)=>i);
function tag(){return 'TOPIC '+String(index+1).padStart(2,'0')+' / '+String(DECK.length).padStart(2,'0');}
function txt(el,str){el.textContent=str;return el;}
function btn(label,fn,cls=''){const b=txt(document.createElement('button'),label);b.type='button';b.className='btn '+cls;b.onclick=fn;return b;}
function select(i){index=i;revealed=false;render();}
function next(){select(order[(order.indexOf(index)+1)%order.length]);}
function renderTopics(){
 document.getElementById('knownCount').textContent=learned.size+' / '+DECK.length;
 topics.replaceChildren(...DECK.map((_,i)=>{
  const option=document.createElement('option');option.value=i;
  option.textContent=labels[i]+(learned.has(i)?' ✓':'');return option;
 }));
 topics.value=String(index);
 topics.onchange=()=>{digEffects.sound('quiet');select(Number(topics.value));};
}
function createCard(kind, sub){
 const d=document.createElement('div');d.className=kind;
 const t=txt(document.createElement('div'),tag());t.className='tag';
 const h=txt(document.createElement('h2'),DECK[index].question); h.id='active-question';
 const p=txt(document.createElement('p'),sub);d.append(t,h,p);return d;
}
function actions(){const node=document.createElement('div');node.className='actions';return node;}
function flash(){
 const q=DECK[index], [answer,score]=topCard(q);
 const d=createCard('flashface'+(revealed?' revealed':''),revealed?'The highest-scoring answer in this dig.':'Try to recall the one answer worth 30 blocks.');
 const a=actions();a.id='flash-actions';
 if(revealed){
  const h=txt(document.createElement('h3'),answer);h.style.margin='14px 0 6px';h.setAttribute('aria-live','polite');
  const s=txt(document.createElement('span'),score+' BLOCKS · ONE IN A MINELLION');s.className='score';d.append(h,s);
  a.append(btn('Still learning',()=>{learned.delete(index);persist();next();document.getElementById('flash-reveal').focus();}),btn(learned.has(index)?'Already learned · Next':'I knew it · Next',()=>{learned.add(index);persist();next();document.getElementById('flash-reveal').focus();},'primary'));
 }else{
  const b=btn('Reveal top answer',()=>{revealed=true;render();digEffects.feedback(root.querySelector('.revealed'),'reveal');root.querySelector('#flash-actions button:last-child').focus();},'primary');b.id='flash-reveal';a.append(b,btn('Next card',()=>{next();document.getElementById('flash-reveal').focus();}),btn('Shuffle deck',()=>{order=shuffle(order);select(order[0]);document.getElementById('flash-reveal').focus();},'ghost'));
 }
 const p=txt(document.createElement('p'),learned.has(index)?'Marked learned. Review it anytime.':'Your learned cards save in this browser.');p.className='helper';root.append(d,a,p);
}
function quiz(){
 const q=DECK[index];const above=createCard('question','Any listed answer counts. Try to beat your best score.');
 const f=document.createElement('form');f.className='field';
 const label=txt(document.createElement('label'),'Your answer');label.htmlFor='guess';
 const input=document.createElement('input');input.id='guess';input.placeholder='Type a Minecraft answer';input.maxLength=120;input.autocomplete='off';input.required=true;
 const check=btn('Check answer',()=>{},'primary');check.type='submit';check.onclick=null;
 const status=document.createElement('div');status.setAttribute('role','status');
 const foot=txt(document.createElement('p'),best[index]?'Your best here: '+best[index]+' blocks.':'No score yet for this topic.');foot.className='helper';
 f.onsubmit=e=>{
  e.preventDefault();const value=input.value.trim();if(!value)return;
  const match=scoreFor(q.answers,value);
  status.className='feedback'+(match?'':' bad');
  if(match){const [answer,points]=match;status.textContent=answer+' · '+points+' blocks'+(points===30?' · One in a Minellion!':'');best[index]=Math.max(points,best[index]||0);if(points===30)learned.add(index);persist();renderTopics();foot.textContent='Your best here: '+best[index]+' blocks.';}
  else status.textContent='Not in the Day 1 answer list. Try another answer or look in the answer bank.';
  digEffects.feedback(status,match?(match[1]===30?'rare':'dig'):'miss');
  input.select();
 };
 const a=actions();a.append(btn('Next question',()=>{next();document.getElementById('guess').focus();}),btn('See accepted answers',()=>{navigate('bank');},'ghost'));
 f.append(label,input,check);root.append(above,f,status,foot,a);
}
function bank(){
 const q=DECK[index];const above=createCard('question compact','Search all '+q.answers.length+' accepted answers for this topic, ranked by blocks.');
 const controls=document.createElement('div');controls.className='bank-controls';
 const label=txt(document.createElement('label'),'Search accepted answers');label.htmlFor='answer-search';
 const input=document.createElement('input');input.id='answer-search';input.type='search';input.placeholder='Filter by answer name';input.autocomplete='off';
 const top=btn('20+ blocks',()=>{high=!high;top.setAttribute('aria-pressed',String(high));top.classList.toggle('primary',high);filter();});top.setAttribute('aria-pressed','false');
 controls.append(label,input,top);
 const stat=document.createElement('p');stat.className='state';stat.setAttribute('aria-live','polite');
 const list=document.createElement('ul');list.className='answer-list';list.tabIndex=0;list.setAttribute('aria-label','Accepted answers');
 let high=false;
 function filter(){
  const term=normal(input.value);const shown=q.answers.filter(([name,score])=>(!high||score>=20)&&normal(name).includes(term));
  stat.textContent=shown.length+' of '+q.answers.length+' answers shown';
  list.replaceChildren(...shown.map(([name,score])=>{const li=document.createElement('li');const s=txt(document.createElement('span'),score+' blocks');s.className='score';li.append(txt(document.createElement('span'),name),s);return li;}));
  if(!shown.length){const empty=txt(document.createElement('li'),'No matching answers. Try a shorter search.');empty.className='empty';list.append(empty);}list.scrollTop=0;
 }
 input.oninput=filter;filter();root.append(above,controls,stat,list);
}
function render(){renderTopics();root.replaceChildren();const work=root.closest('.work');work.classList.toggle('wide-practice',mode==='bonus'||mode==='sprint');work.classList.toggle('sprint-practice',mode==='sprint');renderDepth();({flash,quiz,bank,bonus,sprint})[mode]();}
function changeMode(m){if(m!=='sprint')pauseSprint();mode=m;revealed=false;document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));render();}
let bonusIndex=0, bonusGroup='All topics', bonusOrder=BONUS.map((_,i)=>i), bonusOpen=false, bonusHint=false;
function bonusNext(){
 const options=bonusOrder.filter(i=>bonusGroup==='All topics'||BONUS[i].category===bonusGroup);
 bonusIndex=options[(options.indexOf(bonusIndex)+1)%options.length];
 bonusOpen=false;bonusHint=false;render();root.querySelector('#bonus-guess').focus();
}
function newCard(tagline,title,description){
 const d=document.createElement('div');d.className='question extra-card';
 const tag=txt(document.createElement('div'),tagline);tag.className='tag';
 const h=txt(document.createElement('h2'),title);
 d.append(tag,h,txt(document.createElement('p'),description));return d;
}
function answerForm(id,handler){
 const form=document.createElement('form');form.className='field';form.autocomplete='off';
 const l=txt(document.createElement('label'),'Your answer');l.htmlFor=id;
 const input=document.createElement('input');input.id=id;input.required=true;input.maxLength=120;input.placeholder='Type a Minecraft answer';input.autocapitalize='off';
 const submit=btn('Check answer',()=>{},'primary');submit.type='submit';submit.onclick=null;
 form.onsubmit=e=>{e.preventDefault();const v=input.value.trim();if(v)handler(v,input);};
 form.append(l,input,submit);return form;
}
function bonus(){
 const c=BONUS[bonusIndex],filter=document.createElement('div');filter.className='bonus-filter';
 const label=txt(document.createElement('label'),'Practice topic');label.htmlFor='bonus-category';
 const select=document.createElement('select');select.id='bonus-category';
 for(const category of ['All topics',...new Set(BONUS.map(q=>q.category))]){
  const o=txt(document.createElement('option'),category);o.value=category;select.append(o);
 }
 select.value=bonusGroup;select.onchange=()=>{bonusGroup=select.value;bonusIndex=bonusOrder.find(i=>bonusGroup==='All topics'||BONUS[i].category===bonusGroup);bonusOpen=false;bonusHint=false;render();root.querySelector('#bonus-category').focus();};
 const progress=txt(document.createElement('span'),bonusSeen.size+' / '+BONUS.length+' practiced');progress.className='helper';
 filter.append(label,select,progress);
 const card=newCard('BONUS · '+c.category.toUpperCase(),c.question,'Original practice card. Example answers only; no Minellion rarity score.');
 const feedback=document.createElement('div');feedback.setAttribute('role','status');
 const form=answerForm('bonus-guess',(raw,input)=>{
  const result=checkBonus(c,raw);
  feedback.className='feedback'+(result?'':' bad');
  feedback.textContent=result?'Accepted example: '+result+'.':'Not in this practice card’s list. Other valid answers may exist.';
  if(result){bonusSeen.add(bonusIndex);persist();progress.textContent=bonusSeen.size+' / '+BONUS.length+' practiced';}
  digEffects.feedback(feedback,result?'dig':'miss');
  input.select();
 });
 const buttons=actions();
 const hint=btn(bonusHint?'Hide hint':'Show hint',()=>{bonusHint=!bonusHint;hint.textContent=bonusHint?'Hide hint':'Show hint';hint.setAttribute('aria-expanded',String(bonusHint));hintText.hidden=!bonusHint;});
 hint.setAttribute('aria-expanded',String(bonusHint));hint.setAttribute('aria-controls','bonus-hint');
 const hintText=txt(document.createElement('p'),c.hint);hintText.id='bonus-hint';hintText.className='feedback';hintText.hidden=!bonusHint;
 const examples=btn(bonusOpen?'Hide examples':'Reveal examples',()=>{
  bonusOpen=!bonusOpen;examples.textContent=bonusOpen?'Hide examples':'Reveal examples';examples.setAttribute('aria-expanded',String(bonusOpen));bankList.hidden=!bonusOpen;
 });
 examples.setAttribute('aria-expanded',String(bonusOpen));examples.setAttribute('aria-controls','bonus-examples');
 const bankList=document.createElement('ul');bankList.id='bonus-examples';bankList.className='bonus-examples';bankList.hidden=!bonusOpen;
 bankList.append(...c.answers.map(x=>txt(document.createElement('li'),x)));
 buttons.append(hint,examples,btn('Next card',bonusNext),btn('Shuffle',()=>{bonusOrder=shuffle(bonusOrder);bonusNext();},'ghost'));
 root.append(filter,card,form,feedback,buttons,hintText,bankList);
}
let sprintState=null,sprintClock=0;
function renderDepth(){
 const hud=document.getElementById('depth-hud');
 const scene=document.getElementById('dig-scene');
 hud.hidden=scene.hidden=mode!=='sprint';
 if(hud.hidden)return;
 const results=sprintState?.results||[];
 const blocks=results.reduce((sum,r)=>sum+r.points,0);
 const towardBedrock=Math.min(128,blocks);
 scene.classList.toggle('at-bedrock',blocks>=128);
 scene.style.setProperty('--descent',(towardBedrock/128*100)+'%');
 document.getElementById('layer-name').textContent=blocks===0?'Surface':blocks<32?'Upper mine':blocks<76?'Stone caverns':blocks<128?'Deepslate':'Bedrock';
 document.getElementById('layer-coordinate').textContent='Y: '+(64-towardBedrock);
 document.getElementById('depth-value').textContent=blocks+' blocks';
 document.getElementById('depth-progress').value=towardBedrock;
 document.getElementById('depth-caption').textContent=blocks>=128?'Bedrock reached':(128-blocks)+' to bedrock';
 document.getElementById('round-pips').replaceChildren(...DECK.map((_,i)=>{
  const p=document.createElement('span');
  p.className='pip'+(results[i]?results[i].points>0?' hit':' miss':sprintState?.phase==='play'&&sprintState.i===i?' current':'');
  return p;
 }));
}
function pauseSprint(){clearInterval(sprintClock);sprintClock=0;if(sprintState?.phase==='play'&&sprintState.deadline){sprintState.remaining=Math.max(0,sprintState.deadline-Date.now());sprintState.deadline=0;}}
function advanceSprint(){
 pauseSprint();const s=sprintState;s.i++;
 if(s.i===s.order.length){s.phase='done';const total=s.results.reduce((n,r)=>n+r.points,0);sprintBest=Math.max(sprintBest,total);persist();}
 else {s.phase='play';if(s.timed)s.remaining=20000;}
 render();root.querySelector('#sprint-guess, #sprint-replay')?.focus({preventScroll:true});
}
function recordSprint(guess){
 const s=sprintState;if(s?.phase!=='play')return;
 const q=DECK[s.order[s.i]],expired=s.timed&&s.deadline&&Date.now()>=s.deadline,match=guess&&!expired?scoreFor(q.answers,guess):null;
 s.results.push({question:q.question,guess:match?.[0]||guess||'',points:match?.[1]||0,top:topCard(q)[0],state:match?'Correct':expired?'Time up':guess?'Not in Day 1 list':'Skipped'});
 pauseSprint();s.phase='reveal';render();
 const result=s.results.at(-1);
 const card=root.querySelector('.round-reveal');
 digEffects.feedback(card,result.points===30?'rare':result.points>0?'dig':'miss');
 if(result.points>0)digEffects.descend(card,result.points, s.results.reduce((sum,r)=>sum+r.points,0));
 root.querySelector('#continue-dig')?.focus({preventScroll:true});
}
function prepareSprint(timed){
 sprintState={phase:'play',timed,remaining:timed?20000:0,deadline:0,i:0,order:shuffle(DECK.map((_,i)=>i)),results:[]};
}
function sprint(){
 const s=sprintState;
 if(!s)return;
 if(s.phase==='done'){
  const total=s.results.reduce((n,r)=>n+r.points,0),a=actions(),results=document.createElement('ol');results.className='sprint-results';
  for(const r of s.results){
   const row=document.createElement('li');row.append(txt(document.createElement('strong'),r.question),txt(document.createElement('p'),(r.guess?r.guess+' · ':'')+r.state+' · '+r.points+' blocks'),txt(document.createElement('span'),'30-block answer: '+r.top));results.append(row);
  }
  const again=btn('Dig again',()=>{digEffects.sound('start');prepareSprint(options.timed);render();root.querySelector('#sprint-guess')?.focus();},'primary');again.id='sprint-replay';
  a.append(again);root.append(newCard('DIG COMPLETE',total+' / 210 blocks', (total>=128?'You reached bedrock. ':'')+'Personal best: '+sprintBest+' blocks.'),a,results);return;
 }
 if(s.phase==='reveal'){
  const result=s.results.at(-1);
  const depth=s.results.reduce((n,r)=>n+r.points,0);
  const crossedBedrock=depth>=128&&depth-result.points<128;
  const tier=result.points===30?'One in a Minellion!':result.points>=20?'Deep cut':result.points>0?'Answer accepted':result.state;
  const summary=result.points>0?result.guess+(crossedBedrock?' · Bedrock reached!':''):(result.guess?'Your answer: '+result.guess+'. ':'')+'Top pick: '+result.top+'.';
  const card=newCard('ROUND '+(s.i+1)+' / '+s.order.length+' · '+tier.toUpperCase(),'+'+result.points+' blocks',summary);
  card.classList.add('round-reveal',result.points===30?'rare':result.points>=20?'deep':result.points>0?'hit':'miss');
  if(result.points>0){
   const hit=document.createElement('div');hit.className='ore-hit';hit.setAttribute('aria-hidden','true');
   const icon=document.createElement('img');
   icon.src=result.points===30?'art/relic.png':result.points>=20?'art/crystal.png':'art/ore.png';
   icon.alt='';hit.append(icon);card.prepend(hit);
  }
  const last=s.i===s.order.length-1;
  const button=btn(last?'See dig results':'Next prompt',()=>{digEffects.sound(last?'finish':'quiet');advanceSprint();},'primary');
  button.id='continue-dig';root.append(card,button);return;
 }
 const current=DECK[s.order[s.i]];
 const card=newCard('ROUND '+(s.i+1)+' / '+s.order.length,current.question,s.timed?'One guess before the clock runs out.':'One guess at your own pace.');
 const clock=document.createElement('p');clock.className='sprint-clock';clock.setAttribute('role','timer');
 const controls=actions();controls.append(btn('Skip round',()=>recordSprint(''),'ghost'),btn('End dig',()=>{pauseSprint();sprintState=null;navigate('camp');},'ghost'));

 if(s.timed)card.append(clock);
 root.append(card,answerForm('sprint-guess',recordSprint),controls);
 if(s.timed){
  if(!s.deadline)s.deadline=Date.now()+s.remaining;
  let previous=-1;
  const tick=()=>{
   const ms=s.deadline-Date.now(),seconds=Math.max(0,Math.ceil(ms/1000));
   if(seconds!==previous){clock.textContent=seconds+' seconds left';if(seconds>0&&seconds<=3)digEffects.sound('tick');previous=seconds;}
   if(ms<=0)recordSprint('');
  };
  clearInterval(sprintClock);sprintClock=setInterval(tick,200);tick();
 }
}

document.getElementById('countQ').textContent=DECK.length;
document.getElementById('countA').textContent=DECK.reduce((sum,q)=>sum+q.answers.length,0);
render();
