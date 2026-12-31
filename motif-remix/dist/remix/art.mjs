import {dye,mod,pad,pointOn,phase} from './score.mjs'
import {books} from '../vision/press/books.mjs'
const {sin,cos,PI,abs,round,max,min,pow}=Math,T=PI*2
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const g=(x,y,r,c,s=1)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+s+')">'+c+'</g>'
const path=(d,f='none',l='none',w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+l+'" stroke-width="'+w+'"/>'
const rect=(x,y,w,h,f,r=0,s='none',d=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" rx="'+r+'" stroke="'+s+'" stroke-width="'+d+'"/>'
const circle=(x,y,r,f,s='none',d=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+d+'"/>'
const text=(x,y,copy,size,color,face='DM',align='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" font-family="'+face+'" font-size="'+size+'" fill="'+color+'">'+copy+'</text>'
const blue='#123be6',black='#171719',yellow='#ffd13c',red='#fb4d26',white='#fff8e8'
const index=['#cf4322','#182f6d','#edb941','#326860','#ed9e9e','#161a25']
const tint=['#ffe18c','#cbe3ff','#443624','#d9f6b3','#670d2d','#ffd7a8']
const grad=(id,colors,radial=false)=>{const tag=radial?'radialGradient':'linearGradient';return '<'+tag+' id="'+id+'" '+(radial?'cx=".32" cy=".18" r=".86"':'x1="0" y1="0" x2="1" y2=".42"')+'>'+many(colors.length,i=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+colors[i]+'"/>')+'</'+tag+'>'}
const common=grad('chrome',['#474554','#fafaff','#b5b3b3','#e5e0da','#636472','#faf8ee','#696770'])+grad('gold',['#c57a0b','#fff4af','#e6a711','#ffcf2e','#c88723'])+grad('page',['#d8cdbb','#fffbe8','#fffdf8','#efe6d6','#ddd2bd'])+grad('cobalt',['#96b8ff','#254afd','#0e23b4','#000632'],true)+grad('vinyl',['#101018','#222128','#42424b','#19191b','#050509','#232226','#49494e','#17161c'])+grad('rubber',['#5b5c68','#2b2c34','#10101b','#03030c'],true)
const chrome='url(#chrome)',gold='url(#gold)',paper='url(#page)',cobalt='url(#cobalt)',vinyl='url(#vinyl)',rubber='url(#rubber)'
const screw=(x,y)=>g(x,y,25,circle(0,0,9,chrome,'#846124',2)+path('M-5 0h10M0 -5v10','none',black,2))
function cross(x,y,size,ink){
 return g(x,y,0,path('M-14 -44H14V-14H44V14H14V44H-14V14H-44V-14H-14Z',ink,'#0003',2),size)
}
function crank(x,y,angle,length){
 return g(x,y,angle,circle(0,0,23,chrome,black,2)+rect(-11,-length,22,length,chrome,9)+screw(0,0)+rect(-24,-length-28,48,64,gold,12)+screw(0,-length))
}
function barcode(x,y,w,h,c){
 let r=''
 for(let i=0;i<w;){const z=1+abs(round(3*sin(i*8)));r+=rect(x+i,y,z,h,c);i+=z+1+i%4}
 return r
}
const inkSet=['#31352a','#303346','#492818','#25252d','#3d202b','#102c36']
function pleat({n,x,t,d}){
 const width=21+9*sin(x*3.5)+t*6,clr=[red,'#263247','#5e98ce','#bf8960','#c8bb19','#862338'][n]
 const body=many(26,i=>{
  const u=i-12.5,w=width*(1-.006*abs(u)),b=u*w,h=274+60*cos(u*.32+x*.4)-1.9*abs(u)
  
  const top=abs(u)*(-7+4*t)-95-t*91
  const p=b*(.19+.81*t),v=w*(.19+.81*t)
  return path('M'+p+' '+top+'l'+v+' 0L'+(b+w)+' '+h+'L'+b+' '+(h-8)+'Z',dye(clr,i%2?'#230f14':'#fff5dd',i%2?.24+.46*(.5+.5*cos(x+i*.58)):.24+.24*sin(x+i*.5)))+
    path('M'+p+' '+top+'L'+b+' '+h,'none','#24161e55',1.2)
 })
 return many(13,i=>path('M'+(i*72-432)+' -302v604','none','#473a3236',1))+
 g(0,-10,(1-t)*-10,body+path('M-105 -250Q-60 -260 -61 -314Q0 -249 61 -314Q60 -260 105 -250L75 -98H-75Z',clr)+many(17,i=>path('M'+(i*12-96)+' -251L'+(i*9-72)+' -94','none','#25060055',3))+rect(-84,-110,168,25,'#29191a')+rect(-14,-110,28,25,chrome))+
 many(6,i=>text(-357+i*142,352,pad(i+1),19,n===i?clr:black,'Mono'))
}
function clock({n,x,t}){
 const gold='#efd7aa',mint='#e6fc99',col=dye(gold,mint,t),offset=[9,0,1,5.5,-5,10][n]
 const minutes=mod((12+offset)*60+round(x*60),1440),hour=minutes/60,minute=minutes%60
 const label=pad(Math.floor(hour))+':'+pad(minute)
 const r=318-54*t
 return circle(0,0,r+19,'#141416',col,1)+circle(0,0,r+5,'none',col)+
 many(120,i=>g(0,0,i*3,rect(-1,-r,i%10?1.25:4,i%10?13:35,col)))+
 many(12,i=>{const [a,b]=pointOn(i*30-90,r-67);return text(a,b+10,pad(i||12),37,gold,'Folio')})+
 g(0,0,hour*30,path('M0 24L-7 -135L0 -175L7 -135Z',gold))+g(0,0,minute*6,path('M0 35V-218','none',gold,5))+
 g(0,0,x*200,rect(-1,-r+18,3,r+72,'#ff6336')+circle(0,0,10,'#ff6336'))+
 g(248,132,9-9*t,rect(-106,-91,212,182,paper)+text(0,-51,'LOCAL TIME',18,black,'Mono')+text(0,8,label,55,black,'Grotesk')+barcode(-74,29,148,30,black),.7+.49*t)
}
function holiday({n,x,t}){
 const sky=['#62b5d9','#899fea','#ef7b4b','#f7b6bf','#233471','#66ab9f'][n]
 const sea=['#036493','#145374','#1c4d69','#77566d','#0e1841','#2d4464'][n]
 const col=dye('#f9f5e3',yellow,t),sun=125*cos(x*.6)
 return g(-38,0,-8+12*t,rect(-349,-276,698,574,'#63381d',40)+rect(-350,-290,700,571,col,40,black,4)+rect(-304,-249,608,410,black,12)+rect(-287,-229,574,370,sky)+
 circle(sun,-96+42*sin(x),72,'#ffed92')+path('M-287 6Q-109 -70 10 20T287 -48V141H-287Z',sea)+
 many(11,i=>path('M-287 '+(56+7*i)+'q70 '+(9*sin(i+x))+' 145 0t144 0t143 0t142 0','none','#fff9dca9',2))+
 path('M-285 126L-225 -44L-85 83L-20 141H-285Z','#0e353c')+
 g(54+65*sin(x),38,3*sin(x),path('M0 -121V0H-64Z M8 -96L52 0H8Z M-63 8H65L49 24H-50Z',white))+
 text(-292,226,'SUMMER  /  '+pad(n+1),28,black,'Mono','start')+many(19,i=>circle(44+i*8,212,2.8,black))+circle(251,213,36,'#783c22')+circle(251,207,34,red)+crank(352,62,35+sin(x)*43,125)+screw(-315,-256)+screw(315,-256))
}
function flower({x,t,n,d}){
 const f=['#be432b','#654a97','#e86857','#da811e','#bd273b','#db7098'][n],count=[21,15,10,18,12,16][n]
 const size=1+.17*sin(x)
 const petals=many(4,l=>many(count,i=>{
  const v=i/count,z=(v+.5*l/count)*360+12*sin(x+.4*l)+x*10
  const r=333-l*58+14*sin(i*5+n)
  const a=(62+38*(1-t))*size,b=1-.44*t
  return g(0,0,z,path('M0 0Q'+(-a*1.2)+' '+(-r*.72)+' '+(-a*b*.48)+' '+(-r*.91)+'Q0 '+(-r*1.14)+' '+(a*b*.65)+' '+(-r*.88)+'Q'+a+' '+(-r*.56)+' 0 0Z',dye(f,'#f8c08c',.16+.52*(.5+.5*cos(v*T+2*l+x))+l*.052),'#5d171959',1.3)+
  many(4,j=>path('M0 -24Q'+((j-1.5)*a*.37)+' '+(-r*.7)+' 0 '+(-r*.92),'none','#8a210948',1)))
 }))
 return g(0,0,-12,rect(-257,-314,515,628,'#0002',3)+rect(-264,-324,515,628,'#41563a',3)+rect(-244,-304,474,584,'none',0,'#dabb73',2)+text(-7,-253,'FLORA  ·  '+pad(n+1),25,'#f9d791','Folio'),.36+.64*t)+
 g(0,0,0,petals+circle(0,0,66,'#572c11')+many(110,i=>{let [a,b]=pointOn(i*137.5,6.1*Math.sqrt(i));return circle(a,b,3.7,'#ffbf3d')}),d*(1.07-.22*t))
}
function flap({t,x,n,pair}){
 const word=pair.entries[n].toUpperCase().padEnd(5,' '),time=pad(mod(round(x*14+15),24))+pad(mod(round(x*60+15),60))
 return g(0,0,0,rect(-495,-159,990,323,black,12)+
 many(9,i=>{const v=i<5?word[i]:time[i-5],b=(7+20*t)*sin(i*.44+x)
 return g(-431+i*106,t*13*sin(x+i),0,rect(-49,-140,98,245,'#292929',6)+rect(-49,-140,98,120,'#393939',6)+text(0,41+b,v,146,i<5?white:'#f75934','Tall')+rect(-49,-22,98,5,black)+rect(-50,-34,5,28,chrome)+rect(45,-34,5,28,chrome)+text(0,137,pad(i+1),18,'#d7d7d7','Mono'))})+
 g(160,162,0,rect(-256,0,510,148,paper)+barcode(-218,24,156,64,black)+text(218,68,'EXTRA   '+pad(n+1),36,black,'Mono','end')+rect(-224,112,442,2,black),.35+.8*t),1.12)
}
function terrain({x,t,n,d}){
 const rows=43,cols=64
 const dune=(i,j)=>{
  const u=(j/cols-.5)*2,v=(i/rows-.5)*2
  const peak=Math.exp(-3.5*(pow(u+.23*cos(x),2)+v*v))
  const h=peak*(285+77*sin(u*7+x+n)*cos(v*6+x)+27*sin(u*16+v*8+n+x))
  return [Math.round((j/cols-.5)*774+v*93),Math.round(84+v*185-h*(.78+.5*t)*d)]
 }
 const section=i=>Array.from({length:cols+1},(_,j)=>dune(i,j))
 return circle(176+130*sin(x*.56),-161,70+65*t,red)+many(rows,i=>{
  const a=section(i),b=section(i+1)
  return path('M'+a.join('L')+'L'+b.slice().reverse().join('L')+'Z',dye('#f8f9ff','#2744ff',min(1,t*.35+i/51)),blue,1.4)+
  path(a.map((a,j)=>j%4?'':'M'+a+'L'+b[j]).join(''),'none','#141891',1.4)
 })+path('M-365 314H465','none',black,2)+many(17,i=>rect(-365+i*51.7,314,2,i%4?9:20,black))
}
function maze({n,x,t}){
 const z=mod(x*7+9,63),r=Math.floor(z/9),j=min(8,z%9),s=58*max(0,z%9-8)
 return g(-10,-8,3*t,rect(-353,-330,718,688,'#743d04',38)+rect(-360,-348,720,687,dye('#f6f5f0',yellow,t),4+60*t,black,6)+rect(-309,-304,618,489,'#c8cfaa',9,black,15)+
 g(-272,-263,0,many(7,a=>many(9,b=>rect(30+b*60,30+a*58,5,5,black)+((b*3+a*9+n)%8===0?cross(30+b*60,30+a*58,.2+.29*(1-t),black):''))+
 (a===6?'':rect(a%2?61:0,(a+1)*58,482,9,black)))+circle(30+(r%2?8-j:j)*60,31+r*58+(r<6?s:0),19,red,black,4))+
 cross(-234,260,1.09,black)+many(2,i=>circle(172+83*i,261-i*23,34,black)+text(172+83*i,270-i*23,i?'A':'B',25,white,'Poster'))+crank(358,48,57+sin(x)*32,94))
}
function city({n,x,t}){
 const vols=[]
 for(let row=0;row<3;row++)for(let i=0;i<9;i++){
  const off=i-4,dep=row-1,xx=off*89-dep*85*(1-t),yy=off*16*(1-t)+dep*56*(1-t)+154
  const h=114+174*(.5+.5*sin(i*2.5+row*5+x*2+n))+66*cos(x-i*.56)
  const c=index[(row+i+n)%6],q=42*(1-t*.87),w=76
  vols.push(g(xx,yy,0,path('M-38 0v-'+h+'h76V0Z',c)+path('M38 0l'+q+' -'+q*.62+'v-'+h+'l-'+q+' '+q*.62+'Z',c)+path('M38 0l'+q+' -'+q*.62+'v-'+h+'l-'+q+' '+q*.62+'Z','#0005')+path('M-38 -'+h+'l'+q+' -'+q*.62+'h76l-'+q+' '+q*.62+'Z',paper)+rect(-32,-h+8,5,max(2,h-12),'#0003')+rect(-29,-h+21,58,2,white)+text(0,-h+51,pad(i+1),24,white,'Folio')+many(Math.max(0,Math.floor((h-90)/29)),a=>many(3,b=>rect(-23+19*b,-h+72+a*29,9,13,'#fff8')))))
 }
 return g(0,36,0,vols.join(''),1.12)
}
function sound({n,x,t,d}){
 return g(0,-8,0,many(5,i=>{
   const h=(i-2)*(185+22*t),l=sin(x*2+i*2+n),r=76+i%2*25+10*l+15*t
   const color=[rubber,cobalt,chrome,cobalt,rubber][i]
   return g(h,(10+56*t)*l,21*l*t,rect(-91,-150,182,300,color,8+75*t)+circle(0,0,r,rubber,'#63687e',4)+many(9,b=>circle(0,0,r-b*5,'none',b%2?'#111425':'#474a53',2.5))+circle(0,0,(r-41)*(.87+.12*l),i%2?chrome:cobalt)+rect(-47,114,94,6,i===n+1?'#edff47':'#797e98',3))
 })+g(-451,26,-10,rect(-105,0,210,136,paper)+text(0,49,['96','84','116'][n]+' BPM',34,black,'Mono')+barcode(-80,65,160,45,black),1.3-t),1.29)
}
function disc({n,x,t}){
 const c=index[n]
 return g(-8,-8,0,rect(-401,-334,802,690,'#6a4d39',48)+rect(-406,-350,812,690,dye('#deddd5',yellow,t),13+64*t,black,4)+
 g(-50-24*t,-5,x*55,circle(0,0,302,vinyl,black,8)+many(55,i=>circle(0,0,113+i*3.3,'none','#ffffff42',i%9?.7:2))+circle(0,0,112,c)+text(0,-43,'SIDE   A',31,white,'Poster')+text(0,70,pad(n+1),22,white,'Mono')+circle(0,0,12,chrome),1.05-.15*t)+
 g(291,-238,15+sin(x)*18,circle(0,0,54,rubber)+circle(0,0,37,chrome)+path('M0 0V238l-76 81','none',chrome,18)+g(-83,316,42,rect(-16,-12,32,81,black,6)+rect(-16,46,32,15,'#ee5939')))+circle(300,246,48,black)+circle(300,240,43,c)+
 screw(-362,-302)+screw(361,285)+crank(399,158,42+sin(x)*47,108))
}
function press({n,x,t,pair}){
 const cover=index[n],h=48*sin(x)
 const edition=(m)=>rect(-208,-298,416,596,paper,2,black,1)+rect(-194,-282,387,564,index[m])+
 text(0,-194,'ISSUE '+pad(m+1),58,tint[m],'Folio')+rect(-159,-169,318,2,tint[m])+
 many(23,i=>g(0,4,i*(5+1.8*sin(x))+x*13,rect(-126,-41,252,82,'none',0,tint[m],3)))+
 barcode(-153,200,116,44,tint[m])+text(154,239,pair.entries[m],29,tint[m],'Grotesk','end')
 return g(-12,0,0,g(-129,13,-21*t-6,edition((n+5)%6))+g(135,16,28*t+4,edition((n+1)%6))+g(0,h,3,edition(n)))+
 g(237,-144,8,rect(-105,-127,210,254,paper)+barcode(-70,-89,140,45,black)+many(6,i=>rect(-70,-25+i*18,137-(i%3)*23,5,black)),1.25-.75*t)
}
function tunnel({n,x,t}){
 const frame=crank(331,95,52+sin(x)*41,110)
 return g(0,0,0,rect(-331,-290,662,580,yellow,58)+rect(-308,-268,616,508,'#0a0e37',43)+screw(0,266)+frame,.58+.65*t)+
 many(26,i=>{
  const u=mod(i/26+x*.05,1),r=22+pow(u,2)*(370-t*140)
  return g(100*cos(x)*(.9-u),124*sin(x*.6+n)*(.9-u),45*u+x*7,rect(-r,-r*.84,2*r,r*1.68,'none',r*.49,dye('#2734ef','#ff6035',u),u*11+1))
 })+g(89*cos(x),76*sin(x),27*cos(x),path('M0 -72L54 52L0 26L-54 52Z',white)+path('M0 -72L0 26L54 52Z',yellow)+path('M-16 44L0 106L16 44Z',red))
}
function eclipse({n,x,t}){
 const c=['#cf7844','#e1ab5e','#3166d3','#ce4522','#cf9c78','#dfc4a7'][n]
 return g(0,0,-10+10*t,rect(-262,-333,524,666,inkSet[n],5)+rect(-242,-312,484,624,'none',0,'#dcb875',1.5)+rect(-219,-329,5,658,'#0005')+text(0,-265,'VOLUME  '+pad(n+1),24,'#f4dfa9','Folio')+text(0,277,'ORBITAL   SYSTEMS',18,'#f4dfa9','Mono'),.6+.43*t)+
 g(0,0,0,grad('planet',['#fffad6',c,dye(c,'#191329',.42),'#070a14'],true)+
 many(19,i=>g(0,0,-27,'<ellipse rx="'+(248+9*i)+'" ry="'+(74+i*2)+'" fill="none" stroke="#fbcb83" opacity=".67"/>'))+
 circle(0,0,217,'url(#planet)','#efdba5',2)+many(3,i=>g(0,0,-27,circle((310+30*i)*cos(x+i*2.1),(93+20*i)*sin(x+i*2.1),39+18*i,i%2?cobalt:chrome)))+
 many(12,i=>g(0,0,-27,path('M-'+(272+i*9)+' 0a'+(272+i*9)+' '+(72+i*3)+' 0 0 0 '+(544+i*18)+' 0','none','#ffdfac',1.5))),1.18-t*.44)
}
function reader({n,x,t,page}){
 const b=books[n]
 return g(-38,0,-6*t,many(7,i=>g(-278+i*84-t*25,-246+28*sin(i+n),0,rect(-40,0,79,522,books[(i+n+1)%8].paper,6)+text(0,55,pad((i+n+1)%8+1),23,books[(i+n+1)%8].ink,'Folio')+g(-6,76,90,text(0,0,books[(i+n+1)%8].title,23,books[(i+n+1)%8].ink,'Folio','start'))+rect(-30,452,60,2,books[(i+n+1)%8].ink)))+
 g(-35+181*t*t,2,0,rect(-255,-327,510,677,'#322d25',30)+rect(-267,-345,528,680,dye(yellow,b.paper,t),35,black,4)+
 rect(-223,-297,440,429,black,20)+rect(-202,-275,398,384,'#eeebcf',8)+text(-3,-193,b.first,40,black,'Folio')+text(-3,-137,b.last,40,black,'Folio')+
 many(20,i=>g(0,-26,9*i+30*x,rect(-69,-36,138,72,'none',0,black,1.7)))+
 text(-3,88,'PAGE   '+pad(page+1)+' / 04',19,black,'Mono')+cross(-146,220,1.36,black)+circle(78,249,36,black)+circle(163,202,36,black)+text(78,258,'B',24,white,'Poster')+text(163,211,'A',24,white,'Poster')+crank(269,51,46+45*sin(x),143)+screw(-232,-312)+screw(224,301),1.04-.29*t))
}
const renderers={pleat,clock,holiday,flower,flap,terrain,maze,city,sound,disc,press,tunnel,eclipse,reader}
export function picture(p,n,turn,time,slot='main',page=0){
 const id=p.pair.art
 const x=phase(p,turn,time)+(id==='clock'||id==='reader'?0:.25*n)
 const d=1+(p.intensity-1)*.6
 const body=renderers[id]({...p,n,x,d,page})
 const scene='<defs>'+common+'</defs>'+g(0,0,0,body,id==='flower'?1:d)
 return scene.replaceAll('id="','id="'+slot+'-').replaceAll('url(#','url(#'+slot+'-')
}
