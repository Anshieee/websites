const fs=require('fs'),{spawn}=require('child_process'),{once}=require('events');
const {createCanvas,loadImage,GlobalFonts,ImageData}=require('@napi-rs/canvas');
const {Exhibit}=require(process.cwd()+'/dist/pieces.js');
for(let [name,f] of [['Tight','inter-tight'],['Editorial','instrument-serif'],['Mono','dm-mono']])GlobalFonts.registerFromPath('dist/assets/type/'+f+'.woff2',name);
const cut=+process.argv[2],check=process.argv[3],tempo=[84,96,116][cut],W=1600,H=900;
const portrait=process.env.CUT==='portrait';
const cv=portrait?createCanvas(720,1080):createCanvas(W,H),g=cv.getContext('2d'),bg='#070809',ink='#101113',cream='#f7f6ef';
const {sin,cos,PI,exp}=Math,cl=v=>Math.min(1,Math.max(v,0)),smooth=x=>cl(x)**2*(3-2*cl(x)),out=x=>1-(1-cl(x))**4;
let screens,logo,thumbs,covers,artist,looks;
const plate=(a,b)=>{g.fillStyle=b;g.fillRect(0,0,W,portrait?1080:H);g.fillStyle=a};
function txt(str,x,y,px,fill=cream,font='Tight',space=-.053,weight=400,align='center'){
 g.fillStyle=fill;g.font=weight+' '+px+'px '+font;g.textAlign=align;g.letterSpacing=space*px+'px';g.fillText(str,x,y)
}
function rect(x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function mono(str,x,y,px=22,color=cream){txt(str,x,y,px,color,'Mono',.04)}
function scope(x,y,scale,rot,f){g.save();g.translate(x,y);g.rotate(rot);g.scale(scale,scale);f();g.restore()}
function veil(v){g.fillStyle='rgba(0,0,0,'+cl(v)+')';g.fillRect(0,0,W,portrait?1080:H)}
function screen(img,r,col,base=.98){
 plate(ink,col);
 const zoom=base+.07*r+.32*(1-out(r*3));
 scope(800,450,zoom,-.025*(1-r),()=>{
 g.shadowColor='#0004';g.shadowBlur=32;g.shadowOffsetY=19;rect(-600,-375,1200,750,12,col);g.shadowColor='transparent';g.clip();g.drawImage(img,-600,-375,1200,750);
 });
}
function cover(i,t){
 const c=['#97a9ff','#ff5226','#f7f3e9'][i];
 rect(-190,-260,380,520,2,c);
 txt('Onda',-176,-158,113,ink,'Tight',-.093,700,'left');mono('0'+(4+i),143,-208,23,ink);
 g.save();g.beginPath();g.arc(0,23,147,0,2*PI);g.clip();
 if(i==1){
 g.translate(0,22);g.rotate(t*.35);
 for(let d=0;d<60;d++){g.rotate(2*PI/60);g.fillStyle=ink;g.fillRect(65,-4,120,8)}
 }else{
 g.rotate(i===0?-t*.45:t*.4);
 for(let k=-190;k<190;k+=11){g.fillStyle=ink;g.fillRect(k,-190,5,380)}
 g.fillStyle=ink;g.beginPath();g.arc(75*sin(t),198,189,0,2*PI);g.fill();
 }
 g.restore();rect(-167,203,334,1,0,ink);mono('STUDIO / PRINT',-96,234,15,ink);mono('V. 0'+(i+4),141,234,15,ink);
}
function kelp(b){
 if(b<11.75)return screen(screens[0],(b-8)/3.75,'#000000',1.075);
 if(b>=20.15)return screen(screens[1],(b-20.15)/3.85,'#001714',1);
 const q=b-11.75;
 plate(cream,'#060908');
 let close=smooth((q-2.6)/1.16),send=smooth((q-5.12)/1.16);
 for(let i=0;i<3;i++){
   const e=out(q*1.42-.5*i);
   let x=800+(i-1)*478+(i==2?-215:-1440)*close-627*send;
   let y=450+(1-e)*847-20*sin(q+.7*i)-28*close;
   scope(x,y,(1+.38*(1-e))*(1+.16*close-.61*send),(.11*i-.11)*cos(q)+.4*(1-e)-.034*close+.17*send,()=>cover(i,q));
 }
 if(close>0){
   g.globalAlpha=close*(1-send);mono('SLACK',374,344,24,'#83dcb9');
   txt('Approved.',374,470,106);txt('Send v6 to print.',374,551,52,'#bfd4bf');
   g.globalAlpha=1;
 }
 if(send>0){
   g.globalAlpha=send;mono('MAIL   /   SENT',989,328,25,'#94efbe');txt('To Maya Chen',989,477,110);txt('Onda_v6.pdf',989,567,47,'#bdd8c9','Mono',-.05);
   g.globalAlpha=1;
 }
}
function motif(b){
 if(b<13){
   const t=(b-8)/5;
   plate(ink,'#f6f4ef');
   let zoom=4.15-3.18*out(t*.91),x=-1640*smooth(t),y=625*smooth(t);
   scope(800,450,zoom,.18*cos(PI*t),()=>{
    for(let j=-6;j<=6;j++)for(let i=-5;i<=11;i++){
      let X=i*324+x-156+((j&1)?72:-72)*sin(t*PI),Y=j*186+y-88;
      if(Math.abs(X+156)>1000/zoom+200||Math.abs(Y+88)>630/zoom+200)continue;
      g.drawImage(thumbs[(235+i+j*11+19)%47],X,Y,312,175);
    }
   });return;
 }
 if(b<16.75)return screen(screens[2],(b-13)/3.75,'#e8e8e3',1.04);
 if(b<20){
   let t=b-16.75;const idx=Math.min(5,Math.floor(t*2));
   plate(cream,'#141211');let img=looks[idx],w=img.width*(900/img.height),k=t*.054;
   for(let n=-2;n<=2;n++){
     let photo=looks[(idx+n+6)%6];
     scope(800+(w+14)*n,450,1,0,()=>{
      rect(-w/2,-450,w,900,0,ink);g.clip();
      g.drawImage(photo,-w/2-k*w/2,-450-450*k,w*(1+k),900*(1+k))
     });
   }
   txt('Mix',800,531,302,cream,'Editorial');return;
 }
 let d=b-20;plate(ink,"#f4f2eb");const f=1+1.23*exp(-d*1.95)+.71*smooth((d-3.25)/.9);
 scope(800,450,f,-.16*d,()=>{g.translate(-800,-450);g.fillStyle='#f4f2eb';g.fillRect(-2000,-2000,6000,6000);artist.draw(g,W,H,{i:0,isolated:true,t:d,v:1.88*d/4+4,x:sin(d),entry:.38+.62*out(d/1.48)})});
}
function compose(b){
 if(b<12){
   plate(cream,'#0d0c13');const t=(b-8)/4;
   let mid=800+220*sin(PI*2*t);
   for(let i=0;i<2;i++){
     g.save();rect(i?mid:0,0,i?1600-mid:mid,900,0,ink);g.clip();
     const p=covers[i],w=1040*(p.width/p.height);
     scope(i?mid/2+800:mid/2,450,1.01+.14*t,0,()=>g.drawImage(p,-w*.5,-520,w,1040));
     veil(.39);rect(-100,675,1800,225,0,"#0f1013");
     txt(i?'Lusion':'Zeitler',i?mid/2+800:mid/2,823,119,cream,i?'Tight':'Editorial');g.restore()
   }
   rect(mid-1,0,2,900,0,cream);rect(mid-42,408,84,84,45,cream);txt('×',mid,470,64,ink);return;
 }
 if(b<16.25)return screen(screens[3],(b-12)/4.25,'#ebeae3',.985);
 const q=(b-16.25)/7.75,sw=smooth(q*3),pull=smooth((q-.7)/.32);
 const col=q>.49?'#0a189e':'#2438ff';
 plate(cream,col);
 const x=800+310*sw-310*pull;
 scope(x,450,1.5-.55*sw+1.35*pull,.46*pull,()=>{
   g.scale(.86,.86);
   artist.book(g,{v:3*q,t:q*8,entry:out(2*q),lift:sin(PI*q),y:.6*cos(PI*q)})
 });
 g.globalAlpha=sw*(1-pull);
 txt('Form',342,413,235,cream,'Editorial');
 g.save();g.translate(415,601);g.transform(1,0,-.23,1,0,0);txt('Studies',0,0,196,cream,'Editorial');g.restore();
 const r=.5+.41*sin(q*10);rect(159,725,454,3,0,'#ffffff6e');rect(159,725,454*r,3,0,cream);rect(145+454*r,712,28,28,14,cream);
 mono(Math.round(100*r)+'%',100,734,20);mono(100-Math.round(100*r)+'%',674,734,20);
 g.globalAlpha=1;
}
function typeset(b){
 if(b<8){
   const t=b-1.72,a=out(t/2.4)*(1-smooth((b-6.72)/1.24));
   veil(.34*a);g.globalAlpha=a;
   if(!cut){
     let w=544+12*t;g.drawImage(logo,800-w/2,452-w*.30,w,w*158/262);
   }else if(cut===1){
     const e=out(t/2.6);
     for(let i=-3;i<=3;i++){
       g.globalAlpha=i?(1-smooth((t-1.31)/1.12))*a*.38:a;
       txt('Motif',800,536+i*(320*e),268+4*t,cream,'Tight',-.075,700);
     }
   }else{
     g.save();g.translate(800,516);g.transform(1,0,-.16,1,0,0);
     txt('Compose',0,0,248,cream,'Editorial',-.045+.42*(1-out(t/2.2)));g.restore()
   }
   g.globalAlpha=1;
   veil(.97*(1-smooth(b/.94)));
 }else{
   const u=b-24, alpha=smooth((u-.63)/1.16)*(1-smooth((u-5.5)/1.29));
   veil(.64*alpha);
   const offset=31*(1-out((u-.63)/1.92));
   g.globalAlpha=alpha;
   if(cut==0){
     txt('Maya has the artwork.',800,458+offset,148,cream,'Editorial',-.038);
     mono('KELP    /    PERSONAL AI ASSISTANT',800,560+offset,24);
   }
   if(cut==1){
     txt('Collect what',501,487+offset,112,cream,'Tight',-.058,400);
     txt('(moves)',974,487+offset,134,cream,'Editorial');
     txt('you.',1274,487+offset,112,cream,'Tight',-.058,400);
   }
   if(cut==2){
     txt('Six sites.',800,420+offset,136,cream,'Tight',-.06,400);
     txt('Fifteen pairings.',800,562+offset,161,cream,'Editorial');
   }
   g.globalAlpha=1;veil(smooth((u-6)/1.95));
 }
}
async function* stream(name,frames){
 const decoder=spawn('ffmpeg',['-loglevel','error','-i',process.env.RUSHES+'/'+name+'.mp4','-frames:v',String(frames),'-pix_fmt','rgba','-f','rawvideo','pipe:1'],{stdio:['ignore','pipe','inherit']});
 let p=0;const data=new Uint8ClampedArray(W*H*4);
 for await(const chunk of decoder.stdout){
   let at=0;while(at<chunk.length){
    let len=Math.min(data.length-p,chunk.length-at);
    data.set(chunk.subarray(at,at+len),p);p+=len;at+=len;
    if(p==data.length){p=0;yield new ImageData(data,W,H)}
   }
 }
}
const bgcanvas=createCanvas(1600,900),bc=bgcanvas.getContext('2d');
function phone(b,img){
 if(img){
   bc.putImageData(img,0,0);g.drawImage(bgcanvas,500,0,600,900,0,0,720,1080);
   const t=b-1.6;
   if(b<8){
     const a=out(t/2.5)*(1-smooth((b-6.72)/1.24));
     veil(.36*a);g.globalAlpha=a;
     if(cut==0){let w=307+10*t;g.drawImage(logo,360-w/2,550-w*.32,w,w*158/262)}
     if(cut==1){
       const e=out(t/2.6);
       for(let i=-4;i<=4;i++){
         g.globalAlpha=i?(1-smooth((t-1.31)/1.12))*a*.48:a;
         txt('Motif',360,609+i*(246*e),201+4*t,cream,'Tight',-.075,700);
       }
     }
     if(cut==2){
       g.save();g.translate(360,593);g.transform(1,0,-.16,1,0,0);
       txt('Compose',0,0,173,cream,'Editorial',-.045+.38*(1-out(t/2.2)));g.restore()
     }
     g.globalAlpha=1;veil(1-smooth(b/.94));return;
   }
   const u=b-24, alpha=smooth((u-.63)/1.16)*(1-smooth((u-5.5)/1.29));
   veil(.58*alpha);
   g.globalAlpha=alpha;g.translate(0,28*(1-out((u-.63)/1.92)));
   if(cut==0){
     txt('Maya has',360,480,143,cream,'Editorial');
     txt('the artwork.',360,611,140,cream,'Editorial');
     mono('KELP   /   PERSONAL AI ASSISTANT',360,713,21);
   }
   if(cut==1){
     txt('Collect',360,387,154);txt('what',360,527,154);
     txt('(moves)',360,676,177,cream,'Editorial');
     txt('you.',360,809,154);
   }
   if(cut==2){
     txt('Six sites.',360,466,131,cream,'Tight');
     txt('Fifteen',360,597,146,cream,'Editorial');
     txt('pairings.',360,714,138,cream,'Editorial');
   }
   g.globalAlpha=1;g.resetTransform();veil(smooth((u-6)/1.95));return;
 }
 if(cut==0){
   plate(cream,'#050809');
   const q=b-8;
   if(b<11.75){
     txt('“Send Maya',360,237,97);txt('the approved',360,327,97);txt('artwork.”',360,417,97);
     for(let i=0;i<3;i++){
       let d=i-1;let e=out(q*.75-.18*i);
       scope(360+d*133*e,735+510*(1-e)+d*d*35,.88,d*e*.27,()=>cover(i,q));
     }
   }else if(b<20.15){
     let t=b-11.75,a=out(t/1.7),close=smooth((t-2.6)/1.16),send=smooth((t-5.12)/1.16);
     for(let i=0;i<3;i++){
        let x=360+(i-1)*221+(-10-211*i/2)*close+(i==2?0:-680)*close;
        let y=534+42*(i-1)**2-14*sin(q+i)+(-134)*close-12*send;
        scope(x,y,(.56+.25*(1-a))+.46*close-.25*send,(i-1)*.19*(1-close)-.15*(1-a)+.12*send,()=>cover(i,t));
     }
     if(close>0){
       g.globalAlpha=close*(1-smooth(send/.42));mono('SLACK',360,776,24,'#83dcb9');
       txt('Approved.',360,888,110);txt('Send v6 to print.',360,971,59,'#bfd4bf');
       g.globalAlpha=1;
     }else mono('THREE VERSIONS',360,924,24);
     if(send>0){
       g.globalAlpha=smooth((send-.56)/.44);mono('MAIL   /   SENT',360,703,25,'#94efbe');txt('To Maya Chen',360,829,97);txt('Onda_v6.pdf',360,911,39,'#bdd8c9','Mono',-.05);
       g.globalAlpha=1;
     }
   }else{
     const a=out((b-20.15)/3.85);
     g.drawImage(looks[6],-110,-40,920,1190);veil(.32);
     g.drawImage(logo,264,112,192,116);
     scope(360,525,.54+.035*a,-.07+.09*a,()=>g.drawImage(screens[1],-600,-375,1200,750));
     txt('An AI assistant',360,894,95,cream,'Editorial');
     txt('of your own.',360,981,95,cream,'Editorial');
   }
 }else if(cut==1){
   if(b<13){g.translate(-600,0);g.scale(1.2,1.2);return motif(b)}
   if(b<16.75){
     const r=(b-13)/3.75;
     plate(ink,'#f7f7f3');
     txt('The Wall',360,196,121,ink,'Editorial');
     let w=1330+r*124;
     g.save();rect(0,286,720,666,0,ink);g.clip();
     g.drawImage(screens[2],-100-575*smooth(r),205,w,.625*w);g.restore();
     return;
   }
   if(b<20){g.translate(-600,0);g.scale(1.2,1.2);return motif(b)}
   plate(ink,'#f4f2eb');
   const t=b-20;
   scope(360,533,.77+.42*exp(-t),-.13*t,()=>artist.fan(g,{v:.84*t+4,x:sin(t),t,entry:.38+.62*out(t/1.7)}));
 }else{
   if(b<12){
     let h=540+147*sin(PI*(b-8)/2);
     for(let i=0;i<2;i++){
       g.save();rect(0,i?h:0,720,i?1080-h:h,0,ink);g.clip();
       const p=covers[i],w=778*p.width/p.height;
       scope(360,i?h*.5+540:h*.5,1+(b-8)*.035,0,()=>g.drawImage(p,-w*.5,-389,w,778));veil(.47);
       if(i===0)txt('Zeitler',360,h*.5+48,132,cream,'Editorial');g.restore();
     }
     rect(0,h-1,720,2,0,cream);rect(321,h-39,78,78,41,cream);txt('×',360,h+18,62,ink);
     return;
   }
   if(b<16.25){
     plate(ink,'#e8e8e5');let r=(b-12)/4.25;
     txt('Two sites.',360,220,111,ink);
     scope(360,540,.528+.067*out(r*1.5),-.06+.105*r,()=>g.drawImage(screens[3],-600,-375,1200,750));
     txt('One slider.',360,951,142,ink,'Editorial');return;
   }
   const q=(b-16.25)/7.75,pull=smooth((q-.7)/.32);
   plate(cream,q>.49?'#0a189e':'#2438ff');
   scope(360,551,.63+.83*pull,.46*pull,()=>{
     artist.book(g,{v:3*q,t:q*8,entry:out(2*q),lift:sin(PI*q),y:.6*cos(PI*q)})
   });
   g.globalAlpha=1-smooth(pull*2);txt('Form Studies',360,162,119,cream,'Editorial');
   const r=.5+.41*sin(q*10);rect(139,954,442,3,0,'#ffffff6e');rect(139,954,442*r,3,0,cream);rect(125+442*r,941,28,28,14,cream);
   mono(Math.round(100*r)+'%',81,961,23);mono(100-Math.round(100*r)+'%',639,961,23);
   g.globalAlpha=1;
 }
}

(async()=>{
 const work='dist/assets/work/',src=process.env.MATERIAL+'/';
 screens=await Promise.all(['kelp-assistant','kelp-assistant-12','motif-14','motif-compose'].map(id=>loadImage(work+id+'.jpg')));
 logo=await loadImage(Buffer.from(fs.readFileSync('dist/assets/film/dark.svg','utf8').replace('width="262" height="158"','width="1048" height="632"')));
 if(cut==1)thumbs=await Promise.all(Array.from({length:48},(_,i)=>i+1).filter(i=>i!=4).map(i=>loadImage(src+'thumbs/'+i+'.jpg')));
 if(cut==2)covers=await Promise.all([2,15].map(i=>loadImage(src+'covers/'+i+'.jpg')));
 looks=await Promise.all(Array.from({length:6},(_,i)=>loadImage(work+'look-'+i+'.webp')));
 if(portrait)looks.push(await loadImage('dist/assets/film/canopy-night.webp'));
 artist=new Exhibit(looks,createCanvas);
 let f=0;
 const count=b=>Math.round(b*1440/tempo),a=count(8),z=count(24),n=count(32);
 const test=check&&check.split(',').map(q=>count(+q));
 const draw=async(img)=>{
   const b=f*tempo/1440;
   if(!test||test.includes(f)){
     g.save();g.imageSmoothingQuality='medium';
     if(portrait)phone(b,img);
     else if(img){g.putImageData(img,0,0);typeset(b)}
     else [kelp,motif,compose][cut](b);
     g.restore();
     if(test)fs.writeFileSync(process.env.RUSHES+'/view'+cut+'-'+String(f).padStart(3,'0')+'.jpg',cv.toBuffer('image/jpeg',86));
     else if(!process.stdout.write(cv.data()))await once(process.stdout,'drain');
   }
   f++;
 };
 for await(const img of stream(['sea','silk','blue'][cut],a))await draw(img);
 if(f!==a)throw Error('Truncated opening');
 while(f<z)await draw(null);
 for await(const img of stream(['close','folds','pleat'][cut],n-z))await draw(img);
 if(f!==n)throw Error('Truncated outro');
})().catch(e=>{console.error(e);process.exitCode=1})
