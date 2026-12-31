// A small one-bit printmaker shared by jackets, the reader and the flipbooks.
// The plate is drawn from primitives, so the type and artwork never stretch.
export const W=384,H=232
// Deterministic halftone thresholds with no repeating screen grid at small sizes.
const threshold=new Float32Array(W*H)
let inkSeed=425128
for(let i=0;i<threshold.length;i++){
 inkSeed^=inkSeed<<13;inkSeed^=inkSeed>>>17;inkSeed^=inkSeed<<5
 threshold[i]=(inkSeed>>>0)/4294967296
}
export function plate(book,frame=0){
 const data=new Uint8Array(W*H)
 let seed=127+book*81
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const {round:R,abs,sin,cos,sqrt,PI}=Math
 const a=frame*PI/24
 const dot=(x,y,k=1)=>{
  x=R(x);y=R(y)
  if(x>=0&&y>=0&&x<W&&y<H)data[x+W*y]=+(threshold[x+W*y]<k)
 }
 const line=(x,y,u,v,k=1,w=1)=>{
  const n=Math.max(1,Math.ceil(Math.max(abs(u-x),abs(v-y))))
  for(let i=0;i<=n;i++){
   const X=x+(u-x)*i/n,Y=y+(v-y)*i/n
   for(let j=0;j<w;j++)dot(X+(abs(u-x)<abs(v-y)?j:0),Y+(abs(u-x)>=abs(v-y)?j:0),k)
  }
 }
 const box=(x,y,w,h,k=1)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)dot(x+i,y+j,k)}
 const disk=(x,y,r,k=1,ry=r)=>{
  for(let j=-R(ry);j<=ry;j++){const m=R(r*sqrt(1-j*j/ry/ry));for(let i=-m;i<=m;i++)dot(x+i,y+j,k)}
 }
 function bird(x,y,s,f){
  for(const q of [-1,1])for(let i=0;i<=s;i++)line(x+q*i,y,x+q*i,y-(3+sin(f)*3)*sin(i/s*2.3)*s/9,0,1)
  for(const q of [-1,1])for(let i=0;i<=s;i++)dot(x+q*i,y-(2.6+sin(f)*2)*sin(i/s*2.3)*s/9)
  box(x-1,y-1,3,2)
 }
 function pine(x,y,h,k=1){
  line(x,y,x,y-h,k,Math.ceil(h/50))
  for(let j=3;j<h*.92;j+=1+rnd()*3)for(const d of [-1,1]){
   const l=j*(.06+rnd()*.2)
   line(x,y-h+j,x+l*d,y-h+j+l*.48,k,2)
   line(x,y-h+j,x+l*d*.7,y-h+j+l*.87,k,2)
  }
 }
 function mountain(base,z,shade,offset){
  for(let x=0;x<W;x++){
   const n=x+offset,level=R(base+z*(sin(n*.024)*29+sin(n*.063)*11+sin(n*.179)*4+sin(n*.52)*2+rnd()*2))
   for(let y=level;y<H;y++)dot(x,y,shade+(sin(n*.052+y*.105)*.17)+(rnd()-.5)*.13)
  }
 }
 const night=book===2||book===5||book===7
 const sunX=[110,253,200,257,107,124,93,283][book],sunY=[84,84,87,78,72,72,76,63][book]
 for(let y=0;y<160;y++)for(let x=0;x<W;x++)dot(x,y,night?1-y*.0025:.34-.0028*y)
 if(night)for(let i=0;i<142;i++){const x=rnd()*W,y=rnd()*145;dot(x,y,0);if(i%12===0){line(x-2,y,x+2,y,0);line(x,y-2,x,y+2,0)}}
 for(let i=0;i<14;i++){
  const x=(rnd()*490+frame*(i%3+1)*490/48)%490-55,y=rnd()*95+9
  for(let j=0;j<12;j++)disk(x+rnd()*40-20,y-rnd()*6,rnd()*34+.6,night?.71:0,1+rnd()*2)
 }
 disk(sunX,sunY,book===2?57:37,0)
 if(!night)for(let i=0;i<65;i++){const y=i*2+13;line(0,y,W,y,.1*abs(sin(i/10)))}
 if(book===2){
  disk(200,87,52,.13)
  for(let i=0;i<75;i++){
   let x=rnd()*84-42,y=rnd()*78-39
   if(x*x+y*y<2020)disk(200+x,87+y,1+rnd()*5,.33)
  }
  for(let r=64;r<=108;r+=2)for(let j=0;j<560;j++){
   const t=PI*j/280,x=r*cos(t),y=r*.23*sin(t)
   if((x*x+y*y>57*57||y>0)&&r!==90)dot(200+x,87+y-x*.28,r%10===0?.6:0)
  }
 }
 if(book===0||book===3||book===5){
  const horizon=144
  for(let y=horizon;y<H;y++)for(let x=0;x<W;x++)dot(x,y,.58+.23*sin(y*1.8+x*.09+a)+rnd()*.13)
  for(let i=0;i<660;i++){
   const y=horizon+rnd()*90,x=rnd()*W,s=(y-horizon)/85
   line(x,y,x+1+rnd()*31*s,y,abs(x-sunX)<(19+40*s)*rnd()?0:sin(i+a)>.43?1:.08)
  }
  if(book===0){
   for(let x=0;x<69;x++)line(x,134+sin(x*.08)*2+x*.14,x,144,.75)
   for(let x=145;x<W;x++){
    const y=R(193-52*Math.min(1,(x-145)/102)-Math.max(0,x-255)*.09+sin(x*.12)*3+sin(x*.04)*5-rnd()*5)
    for(let j=y;j<250;j++)dot(x,j,(j-y<25&&sin((j+x*2)*.37)+rnd()>.73)?.62:1)
   }
   for(let i=0;i<70;i++){const x=300+rnd()*87;pine(x,148,14+(x-300)*.54*rnd())}
   box(222,116,76,26);box(224,117,43,18,0)
   for(let i=0;i<12;i++)box(215+i,105-i,80-i*2,2)
   for(let i=0;i<6;i++)box(228+i*10,120,4,7,i%3===0?0:1)
   for(let y=47;y<141;y++){
    const w=9+(y-47)*.065
    line(249-w,y,249+w,y,1)
    line(251-w,y,249+w*.33,y,y>69&&y<87?1:0)
    line(248+w*.29,y,248+w*.62,y,.52)
   }
   for(let i=0;i<3;i++)box(246,56+29*i,3,7)
   box(231,44,36,4);box(237,29,24,15);box(239,31,16,11,0)
   for(let i=0;i<3;i++)box(239+6*i,31,1,11)
   for(let j=0;j<11;j++)box(234+j*1.4,29-j,31-2.8*j,1)
   line(249,13,249,21,1,2);disk(249,14,2)
   for(let i=0;i<7;i++)line(232+5.5*i,38,232+5.5*i,44)
   line(232,38,266,38)
   for(let j=0;j<32;j++)line(175+j*7,194+rnd()*38,186+j*7,192+rnd()*32,.79)
   for(let i=0;i<6;i++)bird(33+i*26+sin(a+i)*8,48+sin(i*4)*19,3+i%5,a*2+i)
  }else if(book===3){
   for(let k=0;k<6;k++){
    const x=(k*69+frame*W/48)%W,y=153+k*9+sin(a*2+k)*3,h=k*11+16
    for(let j=0;j<h;j++)line(x,y-h+j,x-j*.44,y-h+j,j%10===0?.5:0)
    line(x,y-h,x,y,1,2)
    for(let j=0;j<6;j++)line(x-h*.49+j,y+j,x+h*.27-j,y+j)
   }
  }else{
   for(let k=0;k<33;k++){
    const x=k*12,y=153,h=12+rnd()*78
    box(x,y-h,14,h)
    for(let i=2;i<h-3;i+=5)for(let j=2;j<13;j+=4)if(rnd()>.55)box(x+j,y-i,2,3,0)
   }
   line(274,21,274,161,1,6);line(228,88,319,88,1,4);disk(277,84,39,1,10);box(262,76,30,5,0)
   for(let k=0;k<4;k++)line(50*k,190+k*8,50*k+64,194+k*8)
  }
 }else{
  mountain(150,1.26,.36,41+book*54)
  mountain(184,.82,.69,29+book*68)
  mountain(217,.58,1,24+book*91)
  if(book===1||book===7){
   for(let i=0;i<95;i++)pine(rnd()*W,H,15+rnd()*65)
   for(let i=0;i<14;i++)pine(i*30,H,35+105*abs(i-6.5)/6.5*rnd())
   if(book===7){
    box(153,156,74,55);for(let i=0;i<32;i++)box(138+i,157-i,103-i*2,2)
    box(180,167,19,14,0);line(189,167,189,183);line(180,173,201,173)
    box(164,127,9,23)
    for(let j=0;j<8;j++)disk(169+sin(j+a)*6,128-j*6,j*.85+.3,.55)
   }
  }
  if(book===4){
   for(let i=0;i<9;i++){
    const x=i*47,y=151
    box(x,y,46,59)
    disk(x+23,193,16,.27,26)
    line(x+7,193,x+7,221,.25,33)
   }
   box(0,148,W,9)
   for(let i=0;i<9;i++){
    const x=(i*55+frame*495/48)%495-55
    box(x,125,52,22);box(x+2,122,49,4)
    for(let j=0;j<5;j++)box(x+4+j*9,130,6,8,0)
    disk(x+10,148,4);disk(x+44,148,4)
   }
  }
  if(book===6)for(let i=0;i<7;i++){
   const x=47+47*i,y=54+sin(i*3+a)*31,r=7+i*2
   disk(x,y,r,1,r*1.2);disk(x,y,r*.7,0,r*1.18);disk(x,y,r*.28,1,r*1.2)
   box(x-3,y+r*1.3,7,6)
  }
 }
 for(let i=0;i<84;i++){
  const x=(i*91+frame*8)%384,y=207+sin(i*39)*17
  if(night&&book!==5)dot(x,y,0)
 }
 return data
}
