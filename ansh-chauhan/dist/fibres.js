'use strict';
// Three ruled surfaces, printed in translucent ink. Points retain their identities
// as they move from one surface to the next or back to the source image.
class Silk {
  constructor(rows=394,cols=784){
    const n=this.n=rows*cols;
    this.rows=rows;this.cols=cols;
    this.shapes=Array.from({length:3},()=>new Float32Array(n*3));
    this.letters=new Float32Array(n*2);
    this.wind=new Float32Array(n);
    this.wave=new Float32Array(rows*2);
    this.scr=new Float32Array(n*2);
    this.tables=[
      [[247,246,242],[255,202,178],[255,108,54],[250,57,15],[222,20,3],[146,5,2],[62,8,5],[30,7,4]],
      [[247,246,242],[200,229,181],[119,192,119],[34,155,87],[4,113,75],[0,68,54],[0,39,31],[4,18,14]],
      [[247,246,242],[201,216,255],[128,165,255],[58,101,251],[21,54,238],[6,23,161],[5,10,100],[6,6,44]]
    ].map(stops=>{
      const table=new Uint32Array(2048), steps=[0,24,64,115,185,320,575,1050];
      let j=0;
      for(let i=0;i<table.length;i++){
        while(j<6&&i>steps[j+1])j++;
        const a=Math.min(1,(i-steps[j])/(steps[j+1]-steps[j]));
        const tint=k=>Math.round(stops[j][k]*(1-a)+stops[j+1][k]*a);
        table[i]=0xff000000|tint(2)<<16|tint(1)<<8|tint(0);
      }
      return table;
    });
    this.lut=new Uint32Array(2048);
    this.construct();
  }
  construct(){
    const {sin,cos,PI,abs,pow,sqrt}=Math, tau=PI*2;
    let seed=8712361;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
    const [a,b,c]=this.shapes;
    for(let j=0,i=0;j<this.rows;j++){
      const vf=(j+rand()*.92)/this.rows;
      const blade=j%5, k=blade/4;
      const fluff=rand()<.03?.035*rand():0;
      for(let h=0;h<this.cols;h++,i++){
        const p=3*i, u=(h+rand())/this.cols;
        const stray=rand()<.052?pow(rand(),4)*.16:0;
        const fuzz=.0014+fluff+stray;
        const dx=(rand()-.5)*fuzz,dy=(rand()-.5)*fuzz,dz=(rand()-.5)*fuzz;
        const v=2*vf-1+(rand()-.5)*.001, t=tau*u;
        this.wind[i]=.24+rand()*.76;
        this.scr[2*i]=u-.5;this.scr[2*i+1]=(vf-.5)*.625;
        // A crumpled length of organza, turned twice and stitched end to end.
        const s=t+.21*sin(3*t+.21)+.09*cos(5*t);
        const w=2.5*t+.54*sin(3*t)+.36*cos(5*t+.3)+.92*v;
        const edge=v*v;
        const folds=(.052*sin(t*12+3*v+2*cos(5*t))+.03*cos(t*27+v*4)+.012*sin(t*52+sin(6*t)+v*7))*(.31+edge*1.47);
        const billow=.76*v*(1+.21*cos(t*3-1)+.12*sin(5*t))+.07*sin(t*6+v);
        const radial=billow*cos(w)+folds*sin(w);
        const x=(.8+.1*cos(3*t)+radial)*cos(s)+.11*sin(2*t);
        const z=.43*sin(2*t+.1)+billow*sin(w)-folds*cos(w);
        a[p]=x+.12*z+dx;
        a[p+1]=(.46+.072*cos(5*t)+radial*.83)*sin(s)-.21*x+.41*z+dy;
        a[p+2]=z+dz;
        // Five blades of kelp follow different currents from the same root.
        const q=.3+2.3*k;
        const bend=sin(PI*u);
        const twist=6*u+3.2*k+.7*sin(5*u+q);
        const rib=.16+.16*sin(k*6+.5)**2;
        const bladeWidth=pow(bend,.63)*rib*(v+.06*sin(11*v+u*8));
        const drift=.16*sin(12*u+q*3);
        const fold=bladeWidth*cos(twist)+.02*cos(22*v+5*u)*bladeWidth;
        b[p]=(u-.5)*(2.13+.7*cos(3*k-1.2))+.09*sin(6*u+q*3)+bladeWidth*sin(twist)*.7+dx;
        b[p+1]=.45-u*.91+(.5-k)*.84*(u+.68*bend)+.38*cos(7*u+q*2)*bend+drift+fold+dy;
        b[p+2]=.47*sin(5*u+q*2)+bladeWidth*sin(twist)+dz;
        // A pleated fan. Hinges are rigid along each fold and march in a helix.
        const pleats=36;
        const side=u*pleats, m=Math.floor(side), f=side-m;
        const hinge=1-abs(f*2-1), theta=-1.4+tau*.91*(m+f)/pleats;
        const r=.28+vf*(.8+.22*cos(3*theta+.5))+.08*hinge;
        const px=r*cos(theta)+.4*(u-.5);
        const pz=(hinge-.5)*.43+.62*sin(theta*1.5+.3)*vf+.32*cos(theta*2);
        c[p]=1.18*px+.26*pz+dx*.6;
        c[p+1]=r*.65*sin(theta)-pz*.56-px*.18+dy*.6;
        c[p+2]=pz+dz;
      }
    }
  }
  size(w,h){
    this.w=w;this.h=h;
    this.density=new Uint16Array(w*h);
    this.pixels=new Uint32Array(w*h);
  }
  render({ribbon=null,develop=0,from=0,to=from,mix=0,time=0,yaw=0,pitch=0,tilt=0,scale=1,lift=0,hold=0,cardWidth=0,brushX=0,brushY=0,force=0,opening=1,titleSize=0,offset=0,fit=null}={}){
    const {w,h,density,pixels,n,cols,rows,wind,wave,scr,lut}=this;
    const {sin,cos,min,max}=Math;
    const a=this.shapes[from],b=this.shapes[to];
    const inA=1-mix;
    const inkA=this.tables[from],inkB=this.tables[to];
    if(mix===0||from===to)lut.set(inkA);
    else for(let i=0;i<2048;i++){
      const ca=inkA[i],cb=inkB[i];
      lut[i]=0xff000000|((ca&255)*inA+(cb&255)*mix)|0|
        ((((ca>>8)&255)*inA+((cb>>8)&255)*mix)|0)<<8|
        ((((ca>>16)&255)*inA+((cb>>16)&255)*mix)|0)<<16;
    }
    density.fill(0);
    const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(tilt),sr=sin(tilt);
    const spread=mix*inA*4, open=1-opening;
    // Constrain a rotating silhouette without pinning it to one static box.
    // Probe a subset of its threads, letting the loose grains escape the margins.
    if(fit&&opening>0&&hold<1){
      let x0=5,x1=-5,y0=5,y1=-5;
      const m11=cy*cr+sy*sp*sr,m12=-cp*sr,m13=sy*cr-cy*sp*sr;
      const m21=cy*sr-sy*sp*cr,m22=cp*cr,m23=sy*sr+cy*sp*cr;
      for(let i=0;i<n;i+=137){
        const p=i*3;
        const x=a[p]*inA+b[p]*mix,y=a[p+1]*inA+b[p+1]*mix,z=a[p+2]*inA+b[p+2]*mix;
        const X=m11*x+m12*y+m13*z+.045*y*z,Y=m21*x+m22*y+m23*z+.028*x*z;
        x0=min(x0,X);x1=max(x1,X);y0=min(y0,Y);y1=max(y1,Y);
      }
      const left=w*(fit[0]-.5),right=w*(fit[1]-.5),top=h*(fit[2]-.5),bot=h*(fit[3]-.5);
      const correction=(1-spread)*(1-hold)*opening;
      const fitted=max(scale*.55,min(scale,(right-left)/(x1-x0+.11),(bot-top)/(y1-y0+.105)));
      offset+=correction*(max(left-fitted*(x0-.05),min(offset,right-fitted*(x1+.05)))-offset);
      lift+=correction*(max(top-fitted*(y0-.045),min(lift,bot-fitted*(y1+.045)))-lift);
      scale+=correction*(fitted-scale);
    }
    const size=scale*opening*(1-hold);
    const r1=(cy*cr+sy*sp*sr)*size,r2=-cp*sr*size,r3=(sy*cr-cy*sp*sr)*size;
    const r4=(cy*sr-sy*sp*cr)*size,r5=cp*cr*size,r6=(sy*sr+cy*sp*cr)*size;
    const cx=w*.5+offset*opening*(1-hold),mid=h*.5+lift;
    const radius=scale*.46, invR=1/(radius*radius);
    const ink=min(1100,358*scale*scale/n)*(1+.7*spread);
    const screen=cardWidth*hold, letters=this.letters, text=titleSize*open;
    for(let j=0;j<rows;j++){
      const v=j/rows;
      wave[2*j]=sin(time+v*8)*.045+spread*.44*cos(v*10+mix*3)+open*.9*sin(v*5);
      wave[2*j+1]=.034*sin(.78*time+v*6)+spread*.38*sin(v*8+mix*3)+open*.55*cos(v*8);
    }
    const vertices=ribbon?.vertices, steps=ribbon?.n||0, stride=((ribbon?.h||0)+1)*8;
    const zoom=ribbon?ribbon.ratio:1;
    const form=min(1,develop/.68);
    const transmit=develop>.42?min(1,(develop-.42)/.58):0;
    const transit=form*(1-form)*4;
    const dynamic=spread*.57+open*1.5+hold*(1-hold)*.8;
    for(let row=0,i=0;row<rows;row++){
      const ax=wave[2*row],ay=wave[2*row+1];
      const t=(row+.5)/rows*(ribbon?.h||1),fraction=t-(t|0),slot=(t|0)*8;
      for(let end=i+cols;i<end;i++){
        const p=i*3;
        let x=a[p],y=a[p+1],z=a[p+2];
        if(mix){x=x*inA+b[p]*mix;y=y*inA+b[p+1]*mix;z=z*inA+b[p+2]*mix}
        const air=1+dynamic*(wind[i]-.5)*3;
        let X=cx+(r1*x+r2*y+r3*z)+size*(ax+.045*y*z)*air;
        let Y=mid+(r4*x+r5*y+r6*z)+size*(ay+.028*x*z)*air;
        if(open){X+=text*letters[2*i];Y+=text*letters[2*i+1]}
        if(hold){X+=screen*scr[2*i];Y+=screen*scr[2*i+1]}
        if(force){
          const dx=X-brushX,dy=Y-brushY;
          const d=1-(dx*dx+dy*dy)*invR;
          if(d>0){const f=d*d*force*(.45+wind[i]);X+=f*(dy+.44*dx);Y+=f*(.44*dy-dx)}
        }
        if(develop&&vertices){
          const u=steps*(scr[2*i]+.5), index=(u|0)*stride+slot, f=u-(u|0), j=index+stride;
          const a=vertices[index]+fraction*(vertices[index+8]-vertices[index]);
          const b=vertices[j]+fraction*(vertices[j+8]-vertices[j]);
          const c=vertices[index+1]+fraction*(vertices[index+9]-vertices[index+1]);
          const d=vertices[j+1]+fraction*(vertices[j+9]-vertices[j+1]);
          const tx=(a+(b-a)*f)*zoom,ty=(c+(d-c)*f)*zoom;
          const curl=transit*(wind[i]-.53);
          X+=(tx-X)*form+(ty-mid)*curl*.55;
          Y+=(ty-Y)*form-(tx-cx)*curl*.34;
          if(transmit&&X<w*(transmit*1.22-.15+.049*sin(14*Y/h+5*transmit)+.095*(wind[i]-.6)))continue;
        }
        if(X<0||X>=w-1||Y<0||Y>=h-1)continue;
        const ix=X|0,iy=Y|0,index=iy*w+ix;
        const fx=X-ix,fy=Y-iy,bot=fy*ink,top=ink-bot;
        density[index]+=top*(1-fx);
        density[index+1]+=top*fx;
        density[index+w]+=bot*(1-fx);
        density[index+w+1]+=bot*fx;
      }
    }
    const flat=w*h-w-1;pixels.fill(lut[0],0,w+1);pixels.fill(lut[0],flat);
    for(let i=w+1;i<flat;i++){
      const d=density[i], near=density[i-1]+density[i+1]+density[i-w]+density[i+w];
      pixels[i]=lut[min((d*10+near)>>4,2047)];
    }
    return pixels;
  }
}
if(typeof module!=='undefined')module.exports=Silk;
