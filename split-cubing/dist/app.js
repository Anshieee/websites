
'use strict';const $=id=>document.getElementById(id), $$=s=>[...document.querySelectorAll(s)], STORE='split-cubing-v1';let saved=[],goal=20,trend=5,page=0,tab='overview',timerRunning=false,timerStart=0,raf=0,lastTimerId=null,importText='',timerScramble='';const COLORS=['#95acff','#77aaff','#ffb971','#be9bff','#ef86a9'];
function uid(){return globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)}

function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

function dt(v){if(v===undefined||v===null||v==='')return null;let n=typeof v==='number'?v:typeof v==='string'&&/^\d+(\.\d+)?$/.test(v.trim())?Number(v):NaN;let d=Number.isFinite(n)?new Date(n<1e11?n*1000:n):new Date(v);return Number.isFinite(+d)&&+d>0?d.toISOString():null}

function normalizeEvent(v){let e=String(v||'3x3').trim();return String(({__proto__:null,'333':'3x3','222':'2x2','444':'4x4','555':'5x5','666':'6x6','777':'7x7','333oh':'OH','333bf':'3BLD','pyram':'Pyraminx','pyra':'Pyraminx','skb':'Skewb','mgm':'Megaminx','sq1':'Square-1','clock':'Clock','333oh':'OH','3x3x3':'3x3','2x2x2':'2x2','4x4x4':'4x4','5x5x5':'5x5','6x6x6':'6x6','7x7x7':'7x7'})[e.toLowerCase()]||e)}

function timeParse(v,unit='s'){if(typeof v==='number')return unit==='ms'?v/1000:v;let s=String(v??'').trim().replace(/,/g,'.').replace(/\s*(seconds?|secs?|s)$/i,'');if(/^\d+:\d+(\.\d+)?$/.test(s)){let [m,t]=s.split(':').map(Number);return t>=60?NaN:m*60+t}if(/^\d+(\.\d+)?$/.test(s))return Number(s)/(unit==='ms'?1000:1);return NaN}

function parsePenalty(v){if(v===true||/^(dnf|dns|-1)$/i.test(String(v)))return -1;if(/^(\+?2(\.0+)?|2000|plus2|plus_two)$/i.test(String(v)))return 2;return 0}

function makeSolve(raw,ctx){let p=parsePenalty(raw.penalty),t=raw.rawTime??raw.time;let s=String(t??'').trim();if(/^(DNF|DNS)(?:\s*\([^)]+\))?$/i.test(s)){p=-1;let m=s.match(/\(([^)]+)\)/);t=m?m[1]:null}else if(/\+$/.test(s)){p=2;t=s.slice(0,-1);let n=timeParse(t,ctx.unit);if(Number.isFinite(n))t=ctx.unit==='ms'?(n-2)*1000:n-2}let val=t===null||t===undefined||t===''?NaN:timeParse(t,ctx.unit);if(p===-1&&(!Number.isFinite(val)||val<=0))val=null;else if(!Number.isFinite(val)||val<=0||val>86400)return null;return {id:uid(),rawTime:val,penalty:p,event:normalizeEvent(raw.event||ctx.event).slice(0,80),session:String(raw.session||ctx.session).trim().slice(0,100)||'Imported',date:dt(raw.date),scramble:String(raw.scramble??'').slice(0,1000),comment:String(raw.comment??'').slice(0,1000)}}

function actual(s){return s.penalty===-1?Infinity:s.rawTime+s.penalty}

function fmt(t){if(!Number.isFinite(t))return t===Infinity?'DNF':'—';let n=Math.round((t+Number.EPSILON*Math.max(t,1))*100);return n>=6000?Math.floor(n/6000)+':'+((n%6000)/100).toFixed(2).padStart(5,'0'):(n/100).toFixed(2)}

function mean(a){return a.length?a.reduce((x,y)=>x+y,0)/a.length:null}

function validTimes(a){return a.map(actual).filter(Number.isFinite)}

function standard(a){let m=mean(a);return a.length?Math.sqrt(mean(a.map(x=>(x-m)**2))):null}

function quant(a,p){if(!a.length)return null;let b=[...a].sort((a,b)=>a-b),i=(b.length-1)*p,l=Math.floor(i);return b[l]+(b[Math.ceil(i)]-b[l])*(i-l)}

function avgWindow(a){let n=a.length;if(n<5)return null;let trim=Math.ceil(n*.05),b=a.map(actual).sort((a,b)=>a-b).slice(trim,n-trim);return mean(b)}

function rolling(a,n){let out=Array(a.length).fill(null);for(let i=n-1;i<a.length;i++)out[i]=avgWindow(a.slice(i-n+1,i+1));return out}

function bestAvg(a,n){let b=rolling(a,n).filter(x=>x!==null);return b.length?b.reduce((m,x)=>Math.min(m,x),Infinity):null}

function bestTime(a){let v=validTimes(a);return v.length?v.reduce((m,x)=>Math.min(m,x),Infinity):null}

function chron(a){return a.map((s,i)=>({s,i})).sort((a,b)=>{if(a.s.date&&b.s.date)return Date.parse(a.s.date)-Date.parse(b.s.date)||a.i-b.i;if(a.s.date&&!b.s.date)return -1;if(!a.s.date&&b.s.date)return 1;return a.i-b.i}).map(x=>x.s)}

function persist(){
    try{localStorage.setItem(STORE,JSON.stringify({rows:saved.map(s=>[s.id,s.rawTime,s.penalty,s.event,s.session,s.date,s.scramble,s.comment]),goal}));
$('storeWarn').hidden=true}
    catch{$('storeWarn').hidden=false}
    document.querySelector('.privacy').innerHTML=$('storeWarn').hidden?'<i class="dot"></i> Saved locally':'Unsaved changes';
}try{let p=JSON.parse(localStorage.getItem(STORE)||'null');if(p){saved=Array.isArray(p.rows)?p.rows.map(([id,rawTime,penalty,event,session,date,scramble,comment])=>({id,rawTime,penalty,event,session,date,scramble,comment})):Array.isArray(p.saved)?p.saved:[];goal=Number(p.goal)||20}}catch{}$('goalInput').value=goal;
function source(){return saved}

function events(){return [...new Set(source().map(s=>s.event))].sort()}

function opt(values,first){return (first?`<option value="all">${esc(first)}</option>`:'')+values.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('')}

function syncFilters(reset=false){let old=$('eventFilter').value,os=$('sessionFilter').value;let ev=events();
$('eventFilter').innerHTML=opt(ev,'All puzzles');
$('eventFilter').value=!reset&&ev.includes(old)?old:ev.includes('3x3')?'3x3':ev[0]||'all';if(!reset&&old==='all')$('eventFilter').value='all';let ss=[...new Set(source().filter(s=>$('eventFilter').value==='all'||s.event===$('eventFilter').value).map(s=>s.session))].sort();
$('sessionFilter').innerHTML=opt(ss,'All sessions');
$('sessionFilter').value=!reset&&ss.includes(os)?os:'all';let compareA=$('compareA').value,compareB=$('compareB').value;
$('compareA').innerHTML=opt(ss);
$('compareB').innerHTML=opt(ss);
$('compareA').value=ss.includes(compareA)?compareA:ss[0]||'';
$('compareB').value=ss.includes(compareB)&&compareB!==$('compareA').value?compareB:(ss.find(x=>x!==$('compareA').value)||ss[0]||'')}
function dateScope(){let d=$('dateFilter').value;return source().filter(s=>($('eventFilter').value==='all'||s.event===$('eventFilter').value)&&(d==='all'||s.date&&Date.parse(s.date)>=Date.now()-Number(d)*86400000))}

function filtered(){return chron(dateScope().filter(s=>$('sessionFilter').value==='all'||s.session===$('sessionFilter').value))}

function notify(s){$('toast').textContent=s;
$('toast').style.display='block';clearTimeout(notify.t);notify.t=setTimeout(()=>$('toast').style.display='none',3500)}let previousFocus;
function openModal(id){
    previousFocus=document.activeElement;
    $(id).classList.add('open');
    document.querySelector('main').inert=true;document.querySelector('header').inert=true;
    document.body.style.overflow='hidden';
    $(id).querySelector('.close').focus()
}
function closeModal(){
    if(!document.querySelector('.modal.open'))return;
    $$('.modal.open').forEach(x=>x.classList.remove('open'));
    document.querySelector('main').inert=false;document.querySelector('header').inert=false;
    document.body.style.overflow='';previousFocus?.focus({preventScroll:true})
}

function empty(t='No solves match your filters.'){return `<div class="empty"><div><strong>${esc(t)}</strong>Import your own times or change the filters.</div></div>`}

function showTab(name){if(timerRunning&&name!=='timer'){notify('Stop the timer before changing tabs.');return}if(!['overview','solves','sessions','timer'].includes(name))name='home';
tab=name;
const home=name==='home';
document.body.classList.toggle('landing',home);
$('workspace').hidden=home;$('welcome').hidden=!home;
$('resume').hidden=!home||!saved.length;
(home?$('art'):document.querySelector('.hero')).append(document.querySelector('.sculpture'));
if(home){history.replaceState(null,'',location.pathname+location.search);window.scrollTo(0,0);return}
$$('.tab').forEach(x=>x.classList.toggle('active',x.id==='view-'+name));$$('[data-tab]').forEach(x=>x.classList.toggle('active',x.dataset.tab===name));
$('pageTitle').textContent={overview:'Overview',solves:'Solves',sessions:'Sessions',timer:'Timer'}[name];
$('filters').style.display=name==='timer'?'none':'';
$('sessionFilter').hidden=name==='sessions';
   history.replaceState(null,'','#'+name);render();window.scrollTo(0,0);
   if(name==='timer') $('timerStart').focus({preventScroll:true})}
function render(){let a=filtered();

   $('pageSub').innerHTML=tab==='timer'?'New solves are saved on this device.':!saved.length?'Start with a file or record a solve in the timer.':tab==='sessions'?'Compare practice sessions across the selected date range.':(a.length.toLocaleString()+' of '+saved.length.toLocaleString()+(saved.length===1?' saved attempt':' saved attempts'));
   $('exportBtn').title='Export all your saved solves as JSON';
   $('clearData').hidden=!saved.length;

if(tab==='overview')renderOverview(a);if(tab==='solves')renderTable(a);if(tab==='sessions')renderSessions();if(tab==='timer')renderTimerLast()}
function renderOverview(a){let v=validTimes(a),m=mean(v),latest5=a.length>=5?avgWindow(a.slice(-5)):null,latest12=a.length>=12?avgWindow(a.slice(-12)):null;let metric=[['Personal best',fmt(bestTime(a)),a.length.toLocaleString()+' attempts'],['Mean time',fmt(m),v.length+(v.length===1?' valid solve':' valid solves')],['Average of 5',fmt(latest5),'Latest 5'],['Average of 12',fmt(latest12),'Latest 12'],['Std. deviation',fmt(standard(v)),'Consistency'],['Total solves',a.length.toLocaleString(),a.filter(s=>s.penalty===-1).length+' DNF · '+a.filter(s=>s.penalty===2).length+' +2']];
$('metrics').innerHTML=metric.map(([l,val,n])=>`<div class="metric"><div class="label">${l}</div><div class="value ${String(val).length>=7?'compact':''}">${val}</div><small>${n}</small></div>`).join('');const best=bestTime(a),fastest=a.find(s=>actual(s)===best);
const info=document.querySelector('.metric small');
info.textContent=fastest ? fastest.session+(fastest.date?'\n'+new Date(fastest.date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):''):'No completed solves';
document.querySelector('.metric .value').classList.toggle('long',fmt(best).length>5);
renderTrend(a);renderHist(v);
$('records').innerHTML=[['Single',bestTime(a)],['ao5',bestAvg(a,5)],['ao12',bestAvg(a,12)],['ao50',bestAvg(a,50)],['ao100',bestAvg(a,100)]].map(([l,t])=>`<div class="record"><span>${l}</span><span class="n">${fmt(t)}</span></div>`).join('');let under=a.filter(s=>actual(s)<goal).length,pct=a.length?100*under/a.length:0;
$('goalStats').innerHTML=`<div class="statbig" style="color:var(--green)">${pct.toFixed(1)}%</div><p >${under} of ${a.length} attempts under ${goal} seconds</p><div class="progress"><span style="width:${pct}%"></span></div>`;let targets=[goal*.75,goal,goal*1.25,goal*1.5];
$('goalBars').innerHTML=targets.map(t=>{let p=a.length?100*a.filter(s=>actual(s)<t).length/a.length:0;return `<div class="barrow"><span>Sub ${Number(t.toFixed(2))}</span><div class="rail"><i style="width:${p}%"></i></div><span>${Math.round(p)}%</span></div>`}).join('');renderHeat(a);let qs=[['Fastest',0],['25th percentile',.25],['Median',.5],['75th percentile',.75],['90th percentile',.9],['Slowest',1]];let max=quant(v,1)||1;
$('percentiles').innerHTML=v.length?`<div class="record">Standard deviation <strong>${fmt(standard(v))}s</strong></div>`+`<div class="bars">${qs.map(([l,p])=>{let n=quant(v,p);return `<div class="barrow" style="grid-template-columns:120px 1fr 60px"><span>${l}</span><div class="rail"><i style="width:${100*n/max}%;background:${p<.5?'var(--green)':p>.75?'var(--orange)':'var(--blue)'}"></i></div><span style="text-align:right">${fmt(n)}</span></div>`}).join('')}</div>`:empty();
$('latest').innerHTML=a.length?a.slice(-5).reverse().map(s=>`<div class="record"><div><span class="n">${fmt(actual(s))}</span> ${s.penalty===2?'<span class="pill">+2</span>':''}<br><small>${esc(s.session)}</small></div><small>${s.date?new Date(s.date).toLocaleDateString():'Undated'}</small></div>`).join(''):empty()}
const svgGrid=(x,y,end,v)=>`<path d="M${x} ${y}H${end}" stroke="#2c302f" stroke-dasharray="3 4"/><text x="${x-9}" y="${y+4}" text-anchor="end">${v}</text>`;
const extent=v=>v.reduce(([l,h],n)=>[Math.min(l,n),Math.max(h,n)],[Infinity,0]);
const axisStep=n=>{let p=10**Math.floor(Math.log10(n));return [1,2,2.5,5,10].find(x=>x*p>=n)*p};
function renderTrend(a){
  const el=$('trendChart'),v=validTimes(a);
  $('trendLegend').textContent='Rolling ao'+trend;
  $$('#trendToggle button').forEach(btn=>btn.setAttribute('aria-pressed',Number(btn.dataset.trend)===trend));
  if(!v.length){el.innerHTML=empty(a.length?'No completed solves yet.':'No solves match your filters.');return}
  const w=Math.max(el.clientWidth,240),h=w<450?217:267,l=v.some(n=>n>=1000)?60:41,r=15,t=16,b=32,ww=w-l-r,hh=h-t-b;
  const [min,max]=extent(v), step=axisStep(Math.max(1,max-min)/5);
  let lo=Math.max(0,Math.floor((min-.05*step)/step)*step),hi=Math.ceil((max+.05*step)/step)*step;
  if(hi-lo<step*2)hi=lo+2*step;
  const x=i=>l+(a.length===1 ? ww/2 : ww*i/(a.length-1)),y=n=>t+hh*(hi-n)/(hi-lo);
  const avg=rolling(a,trend),skip=Math.max(1,Math.ceil(a.length/1600));
  let grid='',dots='',pb='',line='',best=Infinity,prev=false,last=null;
  for(let i=0;i<=Math.round((hi-lo)/step);i++){
    const n=lo+step*i;grid+=svgGrid(l,y(n),w-r,Number(n.toFixed(2))+'s');
  }
  const ticks=Math.min(w<450?4:6,a.length);
  for(let i=0;i<ticks;i++){
    const j=Math.round(i*(a.length-1)/Math.max(1,ticks-1));
    grid+=`<text x="${x(j)}" y="${h-5}" text-anchor="${ticks===1?'middle':!i?'start':i===ticks-1?'end':'middle'}">#${j+1}</text>`;
  }
  for(let i=0;i<a.length;i++){
    const n=actual(a[i]),ax=x(i).toFixed(2),pt=avg[i];
    if(n<best){best=n;pb+=pb?`H${ax}V${y(best)}`:`M${ax} ${y(best)}`}
    if(!Number.isFinite(pt)){prev=false}
    if(i%skip && i!==a.length-1)continue;
    if(Number.isFinite(n))dots+=`<circle cx="${ax}" cy="${y(n)}" r="${a.length<50?3.6:2.05}" fill="#9cb4c0" opacity=".63"/>`;
    if(Number.isFinite(pt)){
      line+=(prev?'L':'M')+ax+' '+y(pt).toFixed(2);
      last=[ax,y(pt)];prev=true;
    }
  }
  const tipId='trendTip';
  el.innerHTML=`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Single solves, rolling average of ${trend} and personal best in seconds">
    ${grid}${dots}<path d="${pb+'H'+x(a.length-1)}" fill="none" stroke="#f9b277" stroke-width="1.55" stroke-dasharray="5 4"/>
    <path d="${line}" fill="none" stroke="var(--green)" stroke-width="${w<450?1.75:2.35}" stroke-linejoin="round" stroke-linecap="round"/>
    ${last?`<circle cx="${last[0]}" cy="${last[1]}" r="3.8" fill="var(--green)" stroke="#131719" stroke-width="1.2"/>`:''}
    <line class="hoverline" id="cross" y1="${t}" y2="${h-b}" visibility="hidden"/><circle id="cursorDot" r="4" fill="white" visibility="hidden"/>
    <rect x="${l-6}" y="0" width="${ww+12}" height="${h-b+5}" fill="transparent" id="hoverArea" style="cursor:crosshair"/>
  </svg><div class="tip" id="${tipId}"></div>`;
  if(!last) $('trendLegend').textContent+=a.length<trend?' ('+(trend-a.length)+' more needed)':' (DNF)';
  const svg=el.querySelector('svg'),tip=$(tipId);
  function hover(e){
    const rect=svg.getBoundingClientRect(),i=Math.max(0,Math.min(a.length-1,Math.round(((e.clientX-rect.left)/rect.width*w-l)/ww*(a.length-1))));
    const s=a[i],val=actual(s);
    for(let key of ['x1','x2']) $('cross').setAttribute(key,x(i));
    $('cross').setAttribute('visibility','visible');
$('cursorDot').setAttribute('cx',x(i));
$('cursorDot').setAttribute('cy',Number.isFinite(val)?y(val):t);
    $('cursorDot').setAttribute('visibility',Number.isFinite(val)?'visible':'hidden');
    tip.innerHTML=`<strong>#${i+1} · ${fmt(val)}${s.penalty===2?' (+2)':''}</strong><br>ao${trend} &nbsp; ${fmt(avg[i])}<br><span class="muted">${esc(s.session)} · ${s.date?new Date(s.date).toLocaleDateString():'Undated'}</span>`;
    tip.style.display='block';tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth-2,x(i)+(x(i)>w/2?-tip.offsetWidth-10:10)))+'px';tip.style.top='5px';
  }
  $('hoverArea').onpointermove=hover;
$('hoverArea').onpointerdown=hover;
  $('hoverArea').onpointerleave=e=>{if(e.pointerType!=='touch'){tip.style.display='none';
$('cross').setAttribute('visibility','hidden');
$('cursorDot').setAttribute('visibility','hidden')}};
}
function renderHist(v){
  const el=$('histChart'),foot=$('histFoot');
  if(!v.length){el.innerHTML=empty('No completed solves yet.');foot.textContent='';return}
  let [mn,mx]=extent(v);
  const w=Math.max(240,el.clientWidth),h=w<450&&$('trendChart').clientWidth<450?217:267,l=31,r=12,t=16,b=32,hh=h-t-b,ww=w-l-r;
  const n=mx===mn?1:Math.min(16,Math.max(3,Math.ceil(Math.sqrt(v.length)))),step=(mx-mn)/n||1,bins=Array(n).fill(0);
  v.forEach(n=>bins[Math.min(bins.length-1,Math.max(0,Math.floor((n-mn)/step)))]++);
  let peak=Math.max(...bins),stride=Math.max(1,Math.ceil(peak/5)),top=Math.ceil(peak/stride)*stride,g='';
  for(let i=0;i<=top;i+=stride)g+=svgGrid(l,t+hh-hh*i/top,w-r,i);
  const summary='Median '+fmt(quant(v,.5))+' · '+v.length.toLocaleString()+' valid '+(v.length===1?'solve':'solves');
  const label=i=>n===1?fmt(mn)+'s':fmt(mn+i*step)+'–'+fmt(mn+(i+1)*step)+'s';
  const bars=bins.map((c,i)=>{
    const bw=Math.max(1,Math.min(ww/n-4,65)),cx=l+ww/n*(i+.5);
    return `<g class="bin" data-bin="${i}" tabindex="0" role="button" aria-label="${label(i)}, ${c} ${c===1?'solve':'solves'}"><rect x="${cx-bw/2}" y="${t+hh-hh*c/top}" width="${bw}" height="${hh*c/top}" rx="3" fill="${c===peak?'#95acff':'#778fea'}"/><rect x="${l+i*ww/n}" y="${t}" width="${ww/n}" height="${hh}" fill="transparent"/></g>`;
  }).join('');
  const ticks=n===1?1:Math.min(n+1,w>350?5:4);
  for(let i=0;i<ticks;i++){
    const fraction=ticks===1?.5:i/(ticks-1);
    g+=`<text x="${l+ww*fraction}" y="${h-5}" text-anchor="${n===1?'middle':!i?'start':i===ticks-1?'end':'middle'}">${Number((mn+(mx-mn)*fraction).toFixed(mx-mn<1?2:1))}s</text>`;
  }
  el.innerHTML=`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="group" aria-label="Histogram of valid solve times">${g}${bars}</svg>`;
  foot.textContent=summary;
  for(const bin of el.querySelectorAll('.bin')){
    const i=Number(bin.dataset.bin),c=bins[i];
    const explain=()=>{foot.textContent=label(i)+' · '+c+' '+(c===1?'solve':'solves')+' ('+(c*100/v.length).toFixed(1)+'%)'};
    bin.onpointerenter=bin.onfocus=bin.onclick=explain;
    bin.onpointerleave=bin.onblur=e=>{if(e.pointerType!=='touch')foot.textContent=summary};
    bin.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();explain()}};
  }
}
let resizeTimer;
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(tab==='overview'){const a=filtered();renderTrend(a);renderHist(validTimes(a))}},110)});

function dayKey(d){let n=new Date(d);return `${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')}`}

function renderHeat(a){let map={};a.forEach(s=>{if(s.date){let k=dayKey(s.date);map[k]=(map[k]||0)+1}});let end=new Date();end.setHours(0,0,0,0);let start=new Date(end);start.setDate(start.getDate()-55);let max=1;for(let k=0;k<56;k++){let d=new Date(start);d.setDate(d.getDate()+k);max=Math.max(max,map[dayKey(d)]||0)}let out='';for(let i=0;i<7;i++){let d=new Date(start);d.setDate(d.getDate()+i);out+=`<div class="dayhead">${d.toLocaleDateString('en',{weekday:'short'}).slice(0,2)}</div>`}let active=0,total=0;for(let i=0;i<56;i++){let d=new Date(start);d.setDate(d.getDate()+i);let k=dayKey(d),n=map[k]||0;if(n){active++;total+=n}let color=n===0?'#25292b':n/max<.25?'#303963':n/max<.5?'#465eb9':n/max<.75?'#627de1':'#95acff';out+=`<div title="${k}: ${n} solves" aria-label="${k}: ${n} solves" style="background:${color}"></div>`}$('heatmap').innerHTML=out;
$('rhythmStats').textContent=`${active} active days · ${total} attempts in the last 56 days`}
function renderTable(a){let q=$('searchSolves').value.toLowerCase();a=a.filter(s=>[s.event,s.session,s.scramble,s.comment,fmt(actual(s))].join(' ').toLowerCase().includes(q));let sort=$('sortSolves').value;if(sort==='recent')a.reverse();if(sort==='fastest')a.sort((x,y)=>actual(x)-actual(y));if(sort==='slowest')a.sort((x,y)=>actual(y)-actual(x));let pages=Math.max(1,Math.ceil(a.length/25));page=Math.max(0,Math.min(page,pages-1));
$('solveCount').textContent=a.length.toLocaleString()+(a.length===1?' matching solve':' matching solves');
$('solveTable').innerHTML=a.length?a.slice(page*25,page*25+25).map((s,i)=>`<tr><td>${page*25+i+1}</td><td class="time">${fmt(actual(s))}</td><td><span class="pill ${s.penalty===-1?'bad':s.penalty===0?'good':''}">${s.penalty===-1?'DNF':s.penalty===2?'+2':'OK'}</span></td><td>${esc(s.event)}</td><td>${esc(s.session)}</td><td>${s.date?new Date(s.date).toLocaleDateString():'—'}</td><td class="comment" title="${esc(s.scramble+' '+s.comment)}">${esc([s.scramble,s.comment].filter(Boolean).join(' / ')||'—')}</td><td>${`<button class="smallbutton danger" data-delete="${esc(s.id)}" aria-label="Delete solve">Delete</button>`}</td></tr>`).join(''):`<tr><td colspan="8">${empty()}</td></tr>`;
$('pageInfo').textContent=`Page ${page+1} of ${pages} · ${a.length} solves`;
$('prevPage').disabled=page===0;
$('nextPage').disabled=page>=pages-1}
function renderSessions(){let a=dateScope(),groups=Object.create(null);a.forEach(s=>(groups[s.session]??=[]).push(s));let entries=Object.entries(groups).sort((x,y)=>y[1].length-x[1].length);
$('sessionCards').innerHTML=entries.length?entries.map(([name,rows],i)=>`<article class="panel sessioncard"><h2><span class="swatch" style="background:${COLORS[i%COLORS.length]}"></span>${esc(name)}</h2><div class="statbig">${fmt(mean(validTimes(rows)))}</div><p >Mean · ${rows.length} ${rows.length===1?'attempt':'attempts'}</p><div class="record"><small>Best single</small><span class="n">${fmt(bestTime(rows))}</span></div><div class="record"><small>Best ao5</small><span class="n">${fmt(bestAvg(chron(rows),5))}</span></div><div class="record"><small>Std. deviation</small><span class="n">${fmt(standard(validTimes(rows)))}</span></div><button class="smallbutton" data-session="${esc(name)}" style="margin-top:12px">Explore session</button></article>`).join(''):empty();let data=entries.map(([name,rows])=>({name,m:mean(validTimes(rows))})).filter(x=>x.m!==null);let mx=Math.max(1,...data.map(x=>x.m));
$('sessionChart').innerHTML=data.length?`<div class="bars">${data.map((d,i)=>`<div style="margin:9px 0"><div class="flex" style="justify-content:space-between;margin-bottom:7px"><span>${esc(d.name)}</span><strong>${fmt(d.m)}s</strong></div><div class="progress" style="height:14px;margin:0"><span style="width:${d.m/mx*100}%;background:${COLORS[i%COLORS.length]}"></span></div></div>`).join('')}</div>`:empty();const names=entries.map(([key])=>key);
let a1=$('compareA').value,b1=$('compareB').value;
if(!names.includes(a1))a1=names[0]??'';
if(!names.includes(b1)||a1===b1)b1=names.find(n=>n!==a1)??a1;
$('compareA').innerHTML=opt(names);$('compareB').innerHTML=opt(names);
$('compareA').value=a1;$('compareB').value=b1;
for(const select of [$('compareA'),$('compareB')])select.disabled=names.length<2;
if(names.length<2){$('compareStats').innerHTML='<p>Record solves in two sessions to compare them.</p>';return}let aa=groups[a1]||[],bb=groups[b1]||[],ma=mean(validTimes(aa)),mb=mean(validTimes(bb));function cb(rows,name){return `<div class="comparebox"><small>${esc(name||'No session')}</small><strong>${fmt(mean(validTimes(rows)))}</strong><small>Best single</small><strong>${fmt(bestTime(rows))}</strong><small>Attempts · ${rows.length}</small></div>`}$('compareStats').innerHTML=`<div class="comparegrid">${cb(aa,a1)}${cb(bb,b1)}</div><p style="margin-top:12px">${ma!==null&&mb!==null?Math.abs(ma-mb)<.00001?'Identical mean times.':`<strong style="color:var(--green)">${esc(ma<mb?a1:b1)}</strong> is ${Math.abs(ma-mb).toFixed(2)}s faster on average.`:'Choose sessions with valid solves.'}</p>`}
function parseCSV(text,delim){let rows=[],row=[],cell='',quoted=false;for(let i=0;i<text.length;i++){let c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++}else quoted=!quoted}else if(!quoted&&c===delim){row.push(cell);cell=''}else if(!quoted&&(c==='\n'||c==='\r')){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(x=>x.trim()))rows.push(row);row=[];cell=''}else cell+=c}row.push(cell);if(row.some(x=>x.trim()))rows.push(row);return rows}
const keyNorm=k=>String(k).toLowerCase().replace(/[^a-z0-9]/g,'');function objectRaw(o,ctx){let a=Object.fromEntries(Object.entries(o).map(([k,v])=>[keyNorm(k),v]));let ms=a.timemilliseconds??a.milliseconds??a.timems??a.rawtimems??a.durationms??a.elapsedms;let t=ms??a.rawtime??a.time??a.solvetime??a.duration??a.seconds??a.times??a.timeseconds??a.result??a.elapsed??a.value;if(t===undefined&&a.dnf)return makeSolve({time:null,penalty:-1,event:a.event,session:a.session,date:a.date},ctx);let p=a.penalty??a.status??(a.dnf?-1:a.plus2?2:0);return makeSolve({rawTime:t,penalty:p,event:a.event??a.eventid??a.puzzle??a.cubetype??a.type,session:a.session??a.sessionname??a.group,date:a.date??a.timestamp??a.createdat??a.datetime??a.solvetimeat??a.timecreated,scramble:a.scramble,comment:a.comment??a.note??a.notes},{...ctx,unit:ctx.unit==='auto'?(ms!==undefined?'ms':'s'):ctx.unit})}
function parseImport(text,ctx){text=text.trim().replace(/^\uFEFF/,'');let result=[],skipped=0;function push(s){if(s)result.push(s);else skipped++}let raw;try{raw=JSON.parse(text)}catch{}if(raw!==undefined&&typeof raw==='object'&&raw!==null){function handle(item,c){if(Array.isArray(item)&&Array.isArray(item[0])&&item[0].length>=2&&typeof item[0][0]==='number'){let [p,t]=item[0];push(makeSolve({rawTime:t,penalty:p,event:c.event,session:c.session,scramble:item[1],comment:item[2],date:item[3]},{...c,unit:'ms'}))}else if(typeof item==='number'||typeof item==='string')push(makeSolve({time:item},{...c,unit:c.unit==='auto'?'s':c.unit}));else if(item&&typeof item==='object'&&!Array.isArray(item)){const row=objectRaw(item,c);if(row&&raw.format==='split-v1'&&typeof item.id==='string'&&/^[a-z0-9-]{1,80}$/i.test(item.id))row.id=item.id;push(row)}else skipped++}if(Array.isArray(raw))raw.forEach(x=>handle(x,ctx));else if(Object.keys(raw).some(k=>/^session\d+$/i.test(k))){let sd=raw.properties?.sessionData;try{if(typeof sd==='string')sd=JSON.parse(sd)}catch{sd={}}for(let [key,value] of Object.entries(raw)){if(!/^session\d+$/i.test(key))continue;if(typeof value==='string'){try{value=JSON.parse(value)}catch{skipped++;continue}}if(!Array.isArray(value))continue;let n=key.replace(/\D/g,''),info=sd?.[n]||{},st=info.opt?.scrType||info.scrType;let event=st?normalizeEvent(st):ctx.event; if(/^333/i.test(st||'')&&!['333oh','333bf'].includes(st))event='3x3';if(/^222/i.test(st||''))event='2x2';if(/^444/i.test(st||''))event='4x4';if(/^(555|666|777)/.test(st||''))event=normalizeEvent(st.slice(0,3));if(/^pyr/i.test(st||''))event='Pyraminx';if(/^skb/i.test(st||''))event='Skewb';if(/^mgm/i.test(st||''))event='Megaminx';if(/^sq1/i.test(st||''))event='Square-1';if(/^clock/i.test(st||''))event='Clock';value.forEach(x=>handle(x,{...ctx,session:info.name||`Session ${n}`,event}))}}else if(Array.isArray(raw.solves)||Array.isArray(raw.times)||Array.isArray(raw.results)||Array.isArray(raw.saved)){(raw.solves||raw.times||raw.results||raw.saved).forEach(x=>handle(x,ctx))}else if(Array.isArray(raw.sessions)){raw.sessions.forEach(s=>{(s.solves||s.times||s.results||[]).forEach(x=>handle(x,{...ctx,session:s.name||s.session||ctx.session,event:s.event||ctx.event}))})}else handle(raw,ctx)}else{let first=text.split(/\r?\n/)[0]||'';let delim=first.includes('\t')?'\t':first.includes(';')?';':first.includes(',')?',':null;let rows=delim?parseCSV(text,delim):[];let head=rows[0]?.map(keyNorm)||[];let hasHead=head.some(x=>['time','times','timeseconds','timemilliseconds','milliseconds','rawtime','timems','rawtimems','duration','durationms','seconds','solvetime','result','elapsed','elapsedms','value'].includes(x));if(!delim&&['time','seconds','timems','rawtime','timeseconds','times'].includes(keyNorm(first))){text.split(/\r?\n/).slice(1).filter(x=>x.trim()).forEach(x=>push(objectRaw({[first]:x.trim()},ctx)))}else if(hasHead){rows.slice(1).forEach(row=>push(objectRaw(Object.fromEntries(head.map((k,i)=>[k,row[i]??''])),ctx)))}else if(delim&&rows.length&&rows.every(r=>r.length===1||r.every(x=>/^\s*(?:\d+(?:\.\d+)?(?:\+)?|\d+:\d+(?:\.\d+)?|DNF)\s*$/i.test(x)))){rows.flat().forEach(x=>push(makeSolve({time:x},{...ctx,unit:ctx.unit==='auto'?'s':ctx.unit})))}else{text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean).forEach(x=>{let cleaned=x.replace(/^\d+[.)]\s+/,'');push(makeSolve({time:cleaned},{...ctx,unit:ctx.unit==='auto'?'s':ctx.unit}))})}}return {result,skipped}}
let byFile=true,readVersion=0,delay;
function updatePreview(){
 clearTimeout(delay);
 const data=byFile?importText:$('paste').value.trim(),msg=$('importMessage');
 $('commitImport').disabled=true;msg.classList.remove('error');msg.textContent='';
 if(!data)return;
 try{
 const {result,skipped}=parseImport(data,{unit:$('importUnit').value,event:$('importEvent').value,session:$('importSession').value});
 if(!result.length)throw Error();
 msg.textContent=result.length.toLocaleString()+' valid '+(result.length===1?'attempt':'attempts')+(skipped?' · '+skipped+' skipped':'')+($('importMode').value==='replace'&&saved.length?' · Replaces all saved solves':'');
 $('commitImport').disabled=false;
 }catch{msg.classList.add('error');msg.textContent='No valid solves found. Check the format and try again.'}
}
function chooseMode(file){
 byFile=file;$('viaFile').setAttribute('aria-pressed',file);$('viaPaste').setAttribute('aria-pressed',!file);
 $('drop').hidden=!file;$('pastePane').hidden=file;updatePreview();
 if(!file)$('paste').focus()
}
function importOpen(mode){
 if(timerRunning){notify('Stop the timer before importing.');return}
 readVersion++;importText='';$('paste').value='';$('fileInput').value='';$('importMode').value='append';$('importUnit').value='auto';$('advanced').open=false;
 $('fileName').textContent='Choose a file or drop it here';
 openModal('importModal');document.querySelector('.scrollPane').scrollTop=0;chooseMode(mode!=='paste')
}
$('viaFile').onclick=()=>chooseMode(true);$('viaPaste').onclick=()=>chooseMode(false);
$('paste').oninput=()=>{clearTimeout(delay);$('commitImport').disabled=true;delay=setTimeout(updatePreview,120)};
$('importUnit').onchange=$('importMode').onchange=updatePreview;
async function readFile(file){
 if(!file)return;
 const ticket=++readVersion;importText='';chooseMode(true);$('fileInput').value='';$('fileName').textContent=file.name;
 try{
 if(file.size>30*1024*1024)throw Error('Choose a file under 30 MB.');
 const content=await file.text();if(ticket!==readVersion)return;
 if(!content.trim())throw Error('This file is empty.');
 importText=content;if(byFile)updatePreview()
 }catch(e){if(ticket===readVersion&&byFile){$('importMessage').classList.add('error');$('importMessage').textContent=e.message}}
}
function commitImport(){let t=typeof byFile==='undefined'||!byFile?$('paste').value.trim():importText;if(!t){$('importMessage').textContent='Choose a file or paste your times.';
$('importMessage').classList.add('error');return}let parsed;try{parsed=parseImport(t,{event:$('importEvent').value,session:$('importSession').value.trim()||'Imported',unit:$('importUnit').value})}catch(e){$('importMessage').textContent='This file has an unsupported structure. Check the format or paste your times.';
$('importMessage').classList.add('error');return}let {result,skipped}=parsed;if(!result.length){$('importMessage').textContent='No valid times found. Use a supported export or one time per line.';
$('importMessage').classList.add('error');return}if($('importMode').value==='replace'&&saved.length&&!confirm('Replace all '+saved.length+' saved solves?'))return;let old=$('importMode').value==='replace'?[]:saved;let ids=new Set(old.map(s=>s.id)),fingerprints=new Set(old.filter(s=>s.date).map(s=>JSON.stringify([s.date,s.event,s.session,s.rawTime,s.penalty,s.scramble,s.comment]))),dupes=0;for(let s of result){let key=JSON.stringify([s.date,s.event,s.session,s.rawTime,s.penalty,s.scramble,s.comment]);if(ids.has(s.id)||s.date&&fingerprints.has(key)){dupes++;continue}ids.add(s.id);old.push(s);if(s.date)fingerprints.add(key)}saved=old;persist();syncFilters(true);if(new Set(result.map(s=>s.event)).size===1){$('eventFilter').value=result[0].event;syncFilters()}$('searchSolves').value='';
$('dateFilter').value='all';page=0;closeModal();showTab('overview');notify(`Imported ${result.length-dupes} solves${dupes?`, skipped ${dupes} duplicates`:''}${skipped?`, ${skipped} invalid rows`:''}.`)}
function manualOpen(){if(timerRunning){notify('Stop the timer before adding a solve.');return} $('manualTime').value='';
$('manualPenalty').value='0';
$('manualEvent').value=tab==='timer'||$('eventFilter').value==='all'?$('timerEvent').value:$('eventFilter').value;
$('manualSession').value=tab==='timer'||$('sessionFilter').value==='all'?$('timerSession').value:$('sessionFilter').value;
$('manualNote').value='';
$('manualMessage').textContent='';openModal('manualModal');
$('manualTime').focus()}

function addSolve(s){
    let reset=!saved.length;saved.push(s);persist();
    syncFilters(reset);
$('eventFilter').value=s.event;syncFilters();
    if($('sessionFilter').value!=='all')$('sessionFilter').value=s.session;
    if(reset)$('dateFilter').value='all';
    $('searchSolves').value='';page=0;render()
}

function commitManual(){let s=makeSolve({time:$('manualTime').value,penalty:$('manualPenalty').value,event:$('manualEvent').value,session:$('manualSession').value,date:new Date().toISOString(),comment:$('manualNote').value},{unit:'s',event:'3x3',session:'Practice'});if(!s){$('manualMessage').textContent='Enter a valid positive time (or select DNF).';
$('manualMessage').classList.add('error');return}addSolve(s);closeModal();notify('Solve saved.')}

function exportData(){const exportRows=source();if(!exportRows.length){notify('Import or record a solve first.');return}let blob=new Blob([JSON.stringify({format:'split-v1',unit:'seconds',solves:exportRows},null,2)],{type:'application/json'});let url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='split-solves-'+dayKey(new Date())+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Exported '+exportRows.length+' solves.')}
function newScramble(){let e=$('timerEvent').value,moves=e==='2x2'?['R','U','F']:['R','L','U','D','F','B'],n=e==='2x2'?11:e==='4x4'?40:e==='5x5'?55:21;let out=[],last='';for(let i=0;i<n;i++){let choices=moves.filter(x=>x!==last),m=choices[Math.floor(Math.random()*choices.length)];last=m;if((e==='4x4'||e==='5x5')&&Math.random()<.3)m+='w';out.push(m+['','2',"'"][Math.floor(Math.random()*3)])}timerScramble=out.join(' ');
$('scramble').textContent=timerScramble}

function tick(){if(!timerRunning)return;
$('timerFace').textContent=fmt((performance.now()-timerStart)/1000);raf=requestAnimationFrame(tick)}

function toggleTimer(){if(!timerRunning){timerRunning=true;
$('timerLast').inert=true;timerStart=performance.now();
$('timerStart').textContent='Stop & save';
$('timerState').textContent='Solving…';
$('timerEvent').disabled=true;
$('timerSession').disabled=true;
$('newScramble').disabled=true;tick()}else{timerRunning=false;$('timerLast').inert=false;cancelAnimationFrame(raf);let n=Math.max(.01,Math.round((performance.now()-timerStart)/10)/100);
$('timerFace').textContent=fmt(n);
$('timerStart').textContent='Start timer';
$('timerState').textContent='Saved. Ready for the next solve.';
$('timerEvent').disabled=false;
$('timerSession').disabled=false;
$('newScramble').disabled=false;let s=makeSolve({time:n,event:$('timerEvent').value,session:$('timerSession').value,date:new Date().toISOString(),scramble:timerScramble},{unit:'s',event:'3x3',session:'Practice'});if(!s){$('timerState').textContent='Time exceeds the 24 hour limit.';return}lastTimerId=s.id;addSolve(s);newScramble();notify('Recorded '+fmt(n)+'s');
$('timerStart').focus({preventScroll:true})}}

function renderTimerLast(){let s=saved.find(s=>s.id===lastTimerId);if(!s){$('timerLast').className='empty';
$('timerLast').textContent='Start a solve to see your time.';return}$('timerLast').className='';
$('timerLast').innerHTML=`<div class="statbig" style="margin:18px 0;color:var(--green)">${fmt(actual(s))}</div><p>${esc(s.session)} · ${esc(s.event)}</p><div class="flex" style="margin-top:12px"><button data-penalty="0" class="${s.penalty===0?'primary':''}">OK</button><button data-penalty="2" class="${s.penalty===2?'primary':''}">+2</button><button data-penalty="-1" class="${s.penalty===-1?'primary':''}">DNF</button><button class="danger" data-undo="1">Delete</button></div>`}
$$('[data-tab]').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.tab)));document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.import)importOpen();if(b.dataset.go)showTab(b.dataset.go);if(b.dataset.session){$('sessionFilter').value=b.dataset.session;showTab('overview')}if(b.dataset.delete&&confirm('Delete this solve?')){saved=saved.filter(s=>s.id!==b.dataset.delete);persist();syncFilters();render()}if(b.dataset.penalty!==undefined){let s=saved.find(s=>s.id===lastTimerId);if(s){s.penalty=Number(b.dataset.penalty);persist();render();
$('timerFace').textContent=fmt(actual(s));
$('timerStart').focus({preventScroll:true})}}if(b.dataset.undo&&confirm('Delete the last solve?')){saved=saved.filter(s=>s.id!==lastTimerId);lastTimerId=null;
$('timerFace').textContent='0.00';
$('timerState').textContent='Ready to solve';persist();syncFilters();render()}if(b.classList.contains('close'))closeModal()});
$('eventFilter').addEventListener('change',()=>{syncFilters();page=0;render()});['sessionFilter','dateFilter','sortSolves'].forEach(id=>$(id).addEventListener('change',()=>{page=0;render()}));
$('searchSolves').addEventListener('input',()=>{page=0;render()});
$('prevPage').onclick=()=>{page--;render()};
$('nextPage').onclick=()=>{page++;render()};$$('#trendToggle button').forEach(b=>b.onclick=()=>{trend=Number(b.dataset.trend);$$('#trendToggle button').forEach(x=>x.classList.toggle('active',x===b));renderTrend(filtered())});
$('goalInput').addEventListener('input',()=>{let v=Number($('goalInput').value);if(v>0&&v<=3600){goal=v;persist();renderOverview(filtered())}});['compareA','compareB'].forEach(id=>$(id).onchange=()=>{
 const other=$(id==='compareA'?'compareB':'compareA');
 if(other.value===$(id).value)other.value=[...other.options].find(x=>x.value!==$(id).value)?.value||other.value;
 renderSessions()
});
$('importBtn').onclick=importOpen;

$('fileInput').onchange=e=>readFile(e.target.files[0]);
$('drop').onclick=()=>$('fileInput').click();
$('drop').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();
$('fileInput').click()}};
$('drop').ondragover=e=>{e.preventDefault();
$('drop').classList.add('over')};
$('drop').ondragleave=()=>$('drop').classList.remove('over');
$('drop').ondrop=e=>{e.preventDefault();
$('drop').classList.remove('over');readFile(e.dataTransfer.files[0])};
$('commitImport').onclick=commitImport;
$('exportBtn').onclick=exportData;
$('addManual').onclick=manualOpen;
$('timerManual').onclick=manualOpen;
$('commitManual').onclick=commitManual;


$('clearData').onclick=()=>{if(confirm('Permanently clear all '+saved.length+' saved solves from this browser? Export a backup first.')){saved=[];persist();syncFilters(true);showTab('home');notify('Saved data cleared.')}};
$('timerEvent').onchange=newScramble;
$('newScramble').onclick=newScramble;
$('timerStart').onclick=toggleTimer;document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();if(e.code==='Space'&&tab==='timer'&&!e.repeat&&(!e.target.closest('input,select,textarea,button')||e.target.closest('#timerStart,[data-tab=timer]'))&&!document.querySelector('.modal.open')){e.preventDefault();toggleTimer()}});$$('.modal').forEach(el=>el.addEventListener('click',e=>{if(e.target===el)closeModal()}));history.scrollRestoration='manual';window.addEventListener('hashchange',()=>showTab(location.hash.slice(1)));syncFilters(true);newScramble();showTab(location.hash.slice(1)||'home');
$('pick').onclick=()=>{importOpen()};
$('typeTimes').onclick=()=>{importOpen('paste')};
$('welcome').ondragover=e=>{e.preventDefault();$('welcome').classList.add('dragging')};
$('welcome').ondragleave=e=>{if(!$('welcome').contains(e.relatedTarget))$('welcome').classList.remove('dragging')};
$('welcome').ondrop=e=>{e.preventDefault();$('welcome').classList.remove('dragging');importOpen();readFile(e.dataTransfer.files[0])};

function landingTheme(light){
 document.body.classList.toggle('lightHome',light);
 const label=light?'Use dark landing page':'Use light landing page';
 $('theme').title=label;$('theme').setAttribute('aria-label',label);
 $('theme').innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">'+(light?'<path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z"/>':'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>')+'</svg>';
}
let light=false;try{light=localStorage.getItem('splitHome')==='light'}catch{}
landingTheme(light);$('theme').onclick=()=>{light=!light;landingTheme(light);try{localStorage.setItem('splitHome',light?'light':'dark')}catch{}};
