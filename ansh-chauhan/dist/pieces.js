'use strict';
// Three drawings, in units relative to the width of a plate.
const Exhibit=(()=>{
const {PI,sin,cos,pow,min,max,abs,atan2,sqrt,floor}=Math;
const tau=PI*2;
const clamp=x=>min(1,max(0,x));
const mix=(a,b,t)=>a+(b-a)*t;
const mod=(a,n)=>((a%n)+n)%n;
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const bg=['#f4f2eb','#002321','#152ae1'];
function seeded(seed){
  return ()=>{seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296};
}
return class Exhibit {
  constructor(images,create){
    this.images=images;this.create=create;
    this.cards=[];this.leavesOfPaper=[];
    this.school=[];
  }
  layout(w,h,{isolated,small,i}){
    if(isolated)return {D:min(w,h)*(i===1 ? .85 : .96),X:w/2,Y:h/2};
    if(small)return {D:min(h*.453,w*.96),X:w/2,Y:h*.365};
    return {D:min(h*.805,w*.602),X:w*.672,Y:h*.495};
  }
  draw(g,w,h,p){
    const {i=0}=p;
    const {D,X,Y}=this.layout(w,h,p);
    g.save();
    g.fillStyle=bg[i];g.fillRect(0,0,w,h);
    if(i===1)this.sea(g,w,h,X,Y,D,p);
    g.translate(X,Y);
    g.scale(D/1e3,D/1e3);
    if(i===0)this.fan(g,p);
    if(i===1)this.shoal(g,p);
    if(i===2)this.book(g,p);
    g.restore();
  }
  card(j){
    const i=mod(j,6);
    if(this.cards[i])return this.cards[i];
    const a=this.images[i];
    if(!a)return;
    const page=this.create(570,744),c=page.getContext('2d');
    c.fillStyle='#fcf8ea';c.fillRect(0,0,570,744);
    c.drawImage(a,4,4,562,736);
    const edge=c.createLinearGradient(0,0,570,35);
    for(const [p,v] of [[0,.17],[.02,.05],[.4,0],[.89,0],[1,.13]])edge.addColorStop(p,'rgba(38,18,10,'+v+')');
    c.fillStyle=edge;c.fillRect(0,0,570,744);
    c.strokeStyle='rgba(41,36,29,.46)';c.lineWidth=1.6;c.strokeRect(0,0,570,744);
    this.cards[i]=page;
    return page;
  }
  // Each photograph has its own hand of prints. New emulsion travels along
  // the spiral, while the positions and rotations interpolate independently.
  fan(g,p){
    const {v=0,lift=0,x=0,y=0,t=0,entry=1}=p;
    const i=floor(v),f=v-i,b=smooth(f);
    const count=38, spin=sin(t*.42)*.047;
    const keys=[
      [5.57,.05,245,58,0,.62,.67,-64,126],
      [6.13,-.48,259,9,1,.73,.44,81,34],
      [5.15,.54,237,43,1.5,.55,.76,-155,101],
      [4.89,-.22,231,24,2,.46,.91,79,155],
      [5.92,-.60,241,44,4,.89,.18,150,138],
      [5.62,.24,237,26,5,.52,.8,-24,105]];
    const a=keys[mod(i,6)],z=keys[mod(i+1,6)];
    const [arc,top,r,warp,phase,lo,hi,ax,ay]=a.map((n,j)=>mix(n,z[j],b));
    const wave=sin(f*PI);
    const sweep=(arc+lift*.9+.17*y-.82*wave)*entry;
    const phi=top+spin+.095*x+.08*lift;
    const W=318,H=416;
    const shade=g.createLinearGradient(0,0,W*.7,12);
    for(const [at,val] of [[0,.01],[.088,.23],[.21,.44],[.48,.6],[1,.44]])shade.addColorStop(at,'rgba(15,4,1,'+val+')');
    const old=this.card(i),next=this.card(i+1);
    function makeLeaf(artist,index,card){
      if(!card)return;
      const key=mod(index,6);
      if(!artist.leavesOfPaper[key]){
        const c=artist.create(435,570),q=c.getContext('2d');
        q.drawImage(card,0,0,435,570);
        q.scale(435/W,570/H);q.fillStyle=shade;q.fillRect(0,0,W,H);
        artist.leavesOfPaper[key]=c;
      }
      return artist.leavesOfPaper[key];
    }
    const lower=makeLeaf(this,i,old),upper=makeLeaf(this,i+1,next);
    if(!old)return;
    const planes=this.planes??=new Float32Array(count*7);
    let minX=1e3,maxX=-1e3,minY=1e3,maxY=-1e3;
    const slant=.028+y*.05,lean=.023+x*.06;
    for(let k=0,n=0;k<count;k++,n+=7){
      const m=k/(count-1),u=phi-sweep*(1-m);
      const turn=smooth((f*1.13-m)/.13);
      const ridge=sin(turn*PI);
      const radius=(r+warp*sin(u*2+phase+sin(t*.41)*.48))*entry+(ridge*42-26*wave);
      const a=radius*sin(u)+(2*m-1)*25+ax*m**3, d=-radius*cos(u)+ay*m**3;
      const thick=.042*sin(u*3+.4+t*.5)+.078*cos(u*2+t*.45);
      const size=lo+hi*m*m;
      const theta=u+thick+(.28*lift+sin(t*.57)*.058)*cos(2*u)+.205*cos(2*u+1+t*.32)+.18*ridge;
      const co=cos(theta)*size,si=sin(theta)*size;
      const sh=.018+sin(u*2+t*.63)*.10+.075*x,sk=.12*cos(u*3+t*.42);
      const ax1=co*(1-.17*ridge)*(1+thick)-si*sh,ay1=si*(1-.17*ridge)*(1+thick)+co*sh;
      const ax2=co*(1-.17*ridge)*sk-si*(1+thick*.68),ay2=si*(1-.17*ridge)*sk+co*(1+thick*.68);
      const a1=.987*ax1+lean*ay1,b1=slant*ax1+.955*ay1,a2=.987*ax2+lean*ay2,b2=slant*ax2+.955*ay2;
      const x0=mix(-30*(1-m),a,entry),y0=mix(20*(1-m),d,entry);
      const X=.987*x0+lean*y0,Y=slant*x0+.955*y0;
      const wide=(abs(a1)*W+abs(a2)*H)/2,tall=(abs(b1)*W+abs(b2)*H)/2;
      minX=min(minX,X-wide);maxX=max(maxX,X+wide);
      minY=min(minY,Y-tall);maxY=max(maxY,Y+tall);
      planes[n]=a1;planes[n+1]=b1;planes[n+2]=a2;planes[n+3]=b2;
      planes[n+4]=X;planes[n+5]=Y;planes[n+6]=turn;
    }
    const zoom=min(1.045,942/max(maxX-minX,maxY-minY));
    g.scale(zoom,zoom);
    const shadow=g.createRadialGradient(0,0,15,0,0,500);
    shadow.addColorStop(0,'rgba(48,30,17,.58)');shadow.addColorStop(.65,'rgba(48,30,17,.27)');shadow.addColorStop(1,'rgba(48,30,17,0)');
    g.save();g.translate(7,30);g.scale((maxX-minX)*.00109,(maxY-minY)*.00103);
    g.fillStyle=shadow;g.fillRect(-510,-510,1020,1020);g.restore();
    g.translate(-(minX+maxX)/2,-(minY+maxY)/2);
    for(let k=0,n=0;k<count;k++,n+=7){
      const turn=planes[n+6];
      g.save();
      g.transform(planes[n],planes[n+1],planes[n+2],planes[n+3],planes[n+4],planes[n+5]);
      g.translate(-W*.5,-H*.5);

      if(turn<1||!next)g.drawImage(k===count-1?old:lower,0,0,W,H);
      if(turn>0&&next){g.globalAlpha=turn;g.drawImage(k===count-1?next:upper,0,0,W,H);g.globalAlpha=1}

      g.restore();
    }
  }
  // Surface, caustic shafts, and three depths of suspended silt.
  sea(g,w,h,X,Y,D,p){
    const {x=0,y=0,t=0}=p;
    const photo=this.images[6];
    if(photo){
      const k=max(w/photo.width,h/photo.height)*1.08;
      g.drawImage(photo,(w-photo.width*k)*.5-x*w*.03,(h-photo.height*k)*.45-y*h*.03,photo.width*k,photo.height*k);
    }
    const fall=g.createLinearGradient(0,0,0,h);
    fall.addColorStop(0,'#041f2044');fall.addColorStop(.56,'#00252989');fall.addColorStop(1,'#000f13dd');
    g.fillStyle=fall;g.fillRect(0,0,w,h);
    const shaft=g.createRadialGradient(X,Y-D*.4,0,X,Y,D*.83);
    shaft.addColorStop(0,'#4bffb941');shaft.addColorStop(.56,'#00b69523');shaft.addColorStop(1,'#03161200');
    g.fillStyle=shaft;g.fillRect(0,0,w,h);
    const seed=seeded(104);
    g.save();g.globalCompositeOperation='screen';
    const sunlight=g.createLinearGradient(0,0,0,h);
    sunlight.addColorStop(0,'#e9ffbf2b');sunlight.addColorStop(1,'#fff80000');
    g.fillStyle=sunlight;
    for(let j=0;j<18;j++){
      const a=X+(seed()-.18)*D*.55,b=a+(sin(j+t*.17)*.07-.6)*D;
      const r=(seed()**3)*.044+.002;
      g.globalAlpha=.06+.105*(.5+.5*cos(j+t*.7));
      g.beginPath();g.moveTo(a,-6);g.lineTo(a+r*D,-6);g.lineTo(b+1.8*r*D,h);g.lineTo(b,h);g.fill();
    }
    g.fillStyle='#ffeeba';
    for(let j=0;j<370;j++){
      const d=seed(),a=seed()*w,b=mod(seed()-t*(.003+.012*d),1)*h;
      g.globalAlpha=.12+.48*d**3*(.5+.5*sin(t+j));
      const l=D*(.0005+.0015*d*d);
      g.fillRect(a+D*.02*sin(t*.5+j),b,l,l);
    }
    g.restore();
  }
  initFish(){
    const random=seeded(201);
    this.fish=[];
    for(const palette of [
      ['#fffccb','#d8a64d','#946339'],['#ffffee','#fff1b9','#dba56a'],['#cbfff4','#66c9b0','#247670'],
      ['#ffce80','#fe7537','#a8421a'],['#6cc5b4','#2e8872','#054641'],['#c7fffb','#acefd9','#5c9994']]){
      const c=this.create(108,50),g=c.getContext('2d');
      g.translate(2,26);
      g.fillStyle=palette[2];
      g.beginPath();g.moveTo(0,-21);g.quadraticCurveTo(14,-10,33,0);g.lineTo(0,18);g.quadraticCurveTo(14,0,0,-21);g.fill();
      const a=g.createLinearGradient(0,-13,6,15);
      palette.forEach((color,k)=>a.addColorStop(k/2,color));
      g.fillStyle=a;
      g.beginPath();g.moveTo(18,1);g.bezierCurveTo(41,-3,72,-29,103,-2);g.bezierCurveTo(77,20,58,12,18,1);g.fill();
      g.fillStyle=palette[0];g.beginPath();g.moveTo(32,-3);g.quadraticCurveTo(75,-29,94,-7);g.quadraticCurveTo(76,-16,32,-3);g.fill();
      g.fillStyle='#1c352d';g.beginPath();g.arc(90,-4,2.3,0,tau);g.fill();
      this.fish.push(c);
    }
    for(let k=0;k<1650;k++){
      const z=random(),distance=sqrt(random()),u=random()*tau;
      this.school.push({
        a:random()*tau,rad:cos(u)*distance,d:sin(u)*distance,z,pace:random(),size:random(),
        dx:0,dy:0,vx:0,vy:0,flank:random(),s:random()*15
      });
    }
    this.school.sort((a,b)=>a.z-b.z);
  }
  shoal(g,p){
    if(!this.fish)this.initFish();
    const {v=0,t=0,entry=1,x=0,y=0,px=0,py=0,dt=0,over=false,press=false,print=false}=p;
    const spiral=sin(v*PI*.5)**2,swim=sin(v*PI)**2;
    const angle=.32+x*.29;
    const ca=cos(angle),sa=sin(angle);
    const dd=min(2.4,dt*.06);
    for(let k=0;k<this.school.length;k++){
      const b=this.school[k],z=b.z,noise=b.s;
      const a=b.a+t*(.19+.13*b.pace)+.86*v+.1*b.rad;
      const density=1+.45*sin(a+.5*t);
      const r=288+(b.rad*88+(z-.5)*102)*density+48*sin(a*2+.18*t)+21*sin(3*a-t*.3)+7*sin(noise+2*t);
      let X=cos(a)*r;
      let Y=sin(a)*r*(.94-.22*y)+b.d*51;
      let A=a+PI*.5-.31*cos(2*a+t*.18);
      if(spiral){
        X=mix(X,360*sin(a)+96*b.rad,spiral);
        Y=mix(Y,206*sin(2*a)+b.d*96+22*cos(t+noise),spiral);
        A+=atan2(sin(atan2(412*cos(2*a),360*cos(a))-A),cos(atan2(412*cos(2*a),360*cos(a))-A))*spiral;
      }
      const bx=(X*ca-Y*sa)*(1+swim*.135)+(z-.5)*x*71;
      const by=(X*sa+Y*ca)*(1+swim*.13)+(z-.5)*y*80;
      const m=1+(1-entry)*(1+b.pace*1.2);
      X=m*bx;Y=m*by;
      if(!print&&dd){
        const dx=X+b.dx-px,dy=Y+b.dy-py;
        const d2=dx*dx+dy*dy;
        const influence=over?max(0,1-d2/(press?168000:53100)):0;
        const magnitude=(press?9:5)*influence*influence/(sqrt(d2)+2);
        b.vx=(b.vx+(magnitude*(dx-.44*dy)-.021*b.dx)*dd)*pow(.82,dd);
        b.vy=(b.vy+(magnitude*(dy+.44*dx)-.021*b.dy)*dd)*pow(.82,dd);
        b.dx+=b.vx*dd;b.dy+=b.vy*dd;
      }
      A+=angle+.16*sin(5*a+t)+.09*sin(6*t+noise);
      if(abs(b.vx)+abs(b.vy)>.18)A+=atan2(b.vy*cos(A)-b.vx*sin(A),3+b.vx*cos(A)+b.vy*sin(A))*.68;
      const side=b.flank;
      const light=sin(a*2+z*2-.31*t);
      const tint=z<.32?4:side>.965?3:light+side*.8>1?1:light+.78*side>.35?0:side>.69?5:2;
      const length=(14+z*z*(17+b.size*23)+max(0,b.size-.94)*620*z*z)*(.84+.33*b.pace);
      const depth=.39+.56*abs(sin(t*1.8+noise));
      g.save();g.globalAlpha=(p.opacity??1)*(.32+.68*z)*(.94+.06*sin(t*3.1+noise));
      g.translate(X+b.dx,Y+b.dy);g.rotate(A);
      g.drawImage(this.fish[tint],-.55*length,-length*depth*.22,length,length*depth*.44);
      g.restore();
    }
  }
  // A stack of individually projected sheets. All corners sit on the same
  // plane so hinges, nested cutouts and printed edges stay in register.
  book(g,p){
    const {v=0,t=0,lift=0,x=0,y=0,entry=1}=p;
    const phase=(v+2.37)*PI/2;
    const indigo=p.indigo||false;
    const num=82,depth=.41+.074*sin(t*.42)+.16*y;
    const azimuth=-.29+.25*x+.19*cos(t*.37)+.65*sin(phase);
    const c=cos(azimuth),s=sin(azimuth);
    const leaves=this.leaves??=new Float32Array(num*9);
    let l=1e3,r=-1e3,up=l,bottom=r;
    for(let k=0,n=0;k<num;k++){
      const u=k/(num-1),h=u-.5;
      const a=h*(3.92+1.84*sin(phase)+lift*2.8)+.35*sin(t*.53)+(v+2.37)*.7+v*.23;
      const tx=135*sin(h*6.2+phase)*entry,ty=-h*650*entry;
      const side=247-87*cos(h*tau+.3)+25*sin(4*a);
      const w=side*(.934+.28*cos(phase+h*2));
      const d=side*(.67+.13*sin(2*u+t*.32));
      const drift=1+depth*h*.21;
      const X=tx*c-ty*s,Y=tx*s+ty*c;
      const cx=cos(a)*drift,cy=sin(a)*drift;
      const A=c*cx-s*cy*depth,B=s*cx+c*cy*depth,C=-c*cy-s*cx*depth,E=-s*cy+c*cx*depth;
      const dw=abs(A*w)+abs(C*d),dh=abs(B*w)+abs(E*d);
      l=min(l,X-dw);r=max(r,X+dw);up=min(up,Y-dh);bottom=max(bottom,Y+dh);
      leaves[n++]=A;leaves[n++]=B;leaves[n++]=C;leaves[n++]=E;leaves[n++]=X;leaves[n++]=Y;
      leaves[n++]=w;leaves[n++]=d;leaves[n++]=a;
    }
    const zoom=920/max(r-l,bottom-up)*(.76+.24*entry);
    g.scale(zoom,zoom);g.translate(-(l+r)/2,-(up+bottom)/2);
    const aperture=.46+.28*sin(phase+t*.42);
    for(let k=0,n=0;k<num;k++,n+=9){
      const w=leaves[n+6],d=leaves[n+7],a=leaves[n+8];
      g.save();
      g.transform(leaves[n],leaves[n+1],leaves[n+2],leaves[n+3],leaves[n+4],leaves[n+5]);
      const gradient=g.createLinearGradient(-w,-d,w,d);
      gradient.addColorStop(0,(indigo?'#bbcfff':'#fffefa'));
      gradient.addColorStop(.24,(indigo?'#4358fc':'#e3e5ff'));
      gradient.addColorStop(.59,(indigo?'#162fdd':'#a3b3fb'));
      gradient.addColorStop(.81,(indigo?'#061795':'#6b7bc8'));
      gradient.addColorStop(1,(indigo?'#576dff':'#fffef4'));
      g.fillStyle=gradient;
      g.strokeStyle=(indigo?'#b5cdff':'#101e82');g.lineWidth=2.2;
      g.beginPath();
      g.rect(-w,-d,2*w,2*d);
      const hole=min(d,w)*aperture;
      g.moveTo(hole,0);g.arc(0,0,hole,0,tau);
      g.fill('evenodd');
      if(k!==num-1){
        const att=.43*(.5+.5*cos(2*a+.8))**2;
        g.fillStyle='rgba(9,13,89,'+att+')';g.fill('evenodd');
      }
      g.stroke();
      g.restore();
    }
  }
}
})();
if(typeof module!=='undefined')module.exports={Exhibit};
