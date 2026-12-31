(()=>{
const canvas=document.getElementById('model'),ctx=canvas.getContext('2d'),motion=document.getElementById('motion'),media=matchMedia('(prefers-reduced-motion: reduce)');
let paused=media.matches||localStorageSafe()==='off',drag=null,yaw=.63,tilt=-.49,time=0,last=0,frame;
function localStorageSafe(){try{return localStorage.getItem('splitMotion')}catch{}}
const colors=['#3959ff','#ff7449','#fffbe9','#ffa62f','#ed4764','#223ddc'];
const rot=([x,y,z],a,b)=>{let u=x*Math.cos(a)+z*Math.sin(a),v=z*Math.cos(a)-x*Math.sin(a);return [u,y*Math.cos(b)-v*Math.sin(b),v*Math.cos(b)+y*Math.sin(b)]};
function draw(){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 const d=Math.min(devicePixelRatio,2);
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 ctx.setTransform(d,0,0,d,w*d/2,h*d/2);ctx.clearRect(-w,-h,w*2,h*2);
 const size=Math.min(w/5.9,h/5.85),t=time*.0005,angle=yaw+.13*Math.sin(t),lift=.29+.11*Math.sin(t*1.4),faces=[];
 for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
 const center=[x,y,z],turn=y===-1?-.46+.19*Math.sin(t*1.3):y===1?.11:0;
 function project(p){let [u,v,k]=rot(rot(p,turn,0),angle,tilt);return [u*size,v*size+3*Math.sin(t*1.2),k]}
 for(let i=0;i<3;i++)for(let sign of [-1,1]){
 let normal=[0,0,0];normal[i]=sign;
 let n=rot(rot(normal,turn,0),angle,tilt);if(n[2]<=.001)continue;
 let corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{let p=[x,y*(1+lift),z];p[i]+=sign*.491;p[(i+1)%3]+=a*.491;p[(i+2)%3]+=b*.491;return project(p)});
 faces.push({corners,depth:corners.reduce((sum,p)=>sum+p[2],0),color:center[i]===sign?colors[2*i+(sign===1?1:0)]:null,n})
 }}
 faces.sort((a,b)=>a.depth-b.depth);
 for(const {corners:p,color,n} of faces){
 const mid=[0,1].map(k=>p.reduce((s,q)=>s+q[k]/4,0));
 function square(scale,fill,stroke,width){
 const pts=p.map(v=>mid.map((m,k)=>m+scale*(v[k]-m)));
 ctx.beginPath();for(let j=0;j<4;j++){
 const a=pts[(j+3)%4],b=pts[j],c=pts[(j+1)%4];
 const edge=q=>q.map((v,k)=>b[k]*.87+v*.13);
 ctx[j?'lineTo':'moveTo'](...edge(a));ctx.quadraticCurveTo(...b,...edge(c))
 }ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()
 }
 square(1,'#101414','#36403d',.7);
 if(color){const g=ctx.createLinearGradient(mid[0]-size*.28,mid[1]-size*.46,mid[0]+size*.2,mid[1]+size*.48);
 const rgb=color.slice(1).match(/../g).map(v=>parseInt(v,16)),l=.83-.17*n[1]-.14*n[0];
 for(let stop of [0,1])g.addColorStop(stop,'rgb('+rgb.map(v=>Math.round(v*(l-.12*stop)+16*(1-stop))).join(',')+')');
 square(.89,g,'#ffffff50',.8)}
 }
}
function loop(ms){if(!paused&&!drag&&last)time+=Math.min(50,ms-last);last=ms;draw();if(!paused&&canvas.clientWidth&&!document.hidden)frame=requestAnimationFrame(loop)}
function restart(){cancelAnimationFrame(frame);last=0;frame=requestAnimationFrame(loop);motion.innerHTML=paused?'&#9654;':'<i></i><i></i>';motion.title=paused?'Play cube motion':'Pause cube motion';motion.setAttribute('aria-label',motion.title)}
motion.onclick=()=>{paused=!paused;try{localStorage.setItem('splitMotion',paused?'off':'on')}catch{}restart()};
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,tilt]};
canvas.onpointermove=e=>{if(!drag)return;yaw=drag[2]+(e.clientX-drag[0])*.012;tilt=Math.max(-1.4,Math.min(1.4,drag[3]-(e.clientY-drag[1])*.01));draw()};
canvas.onlostpointercapture=()=>drag=null;
new ResizeObserver(restart).observe(canvas);document.addEventListener('visibilitychange',restart);restart();
})();
