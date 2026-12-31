'use strict';
// Print each project as a continuous 8:1 strip. The middle point of the
// first exposure is the seam. One frame is always a full website capture.
const filmFiles=['work/look-0.webp','work/look-1.webp','work/look-2.webp','work/look-3.webp','work/look-4.webp','work/look-5.webp','work/motif-14.jpg','work/kelp-assistant.jpg','work/motif-compose.jpg','film/canopy-night.webp','film/canopy-day.webp','film/desk-objects.webp','film/dark.svg','film/light.svg'];
function layOutFilm(id,pictures,cnv){
  const W=4096,H=512;
  cnv.width=W;cnv.height=H;
  const g=cnv.getContext('2d',{willReadFrequently:true});
  const ivory='#f8f3e5',scarlet='#ff4112',blue='#123ef4',jet='#171513',jade='#00352f',lime='#dafe92';
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const type=(s,x,y,f,c,spacing=0,align='left')=>{
    g.textAlign=align;g.font=f;g.fillStyle=c;g.letterSpacing=spacing+'px';g.fillText(s,x,y);
  };
  const pic=(i,x,y,w,h,ax=.5,ay=.5)=>{
    const im=pictures[i],s=Math.max(w/im.width,h/im.height);
    g.drawImage(im,(im.width-w/s)*ax,(im.height-h/s)*ay,w/s,h/s,x,y,w,h);
  };
  const mini=(s,x,y,c,a='left')=>type(s,x,y,'400 12px Mono',c,.15,a);
  function border(w,c){
    box(0,0,1,H,c);box(w-1,0,1,H,c);
  }
  function motif(w){
    box(0,0,w,H,scarlet);
    const x=w/2;
    g.strokeStyle=jet;g.lineWidth=6.4;
    g.beginPath();g.ellipse(x-26,114,51,51,0,0,Math.PI*2);g.stroke();
    g.beginPath();g.ellipse(x+26,156,51,51,0,0,Math.PI*2);g.stroke();
    type('Motif',x,385,'600 '+Math.round(w*.38)+'px Tight',jet,-.024*w,'center');
    mini('DESIGN ARCHIVE',21,485,jet);mini('© 2026',w-21,485,jet,'right');
  }
  function dress(i,w){
    pic(i,0,0,w,H,.5,0);
    const name=['Plissé','Obsidian','Sky','Sable','Citron','Danse'][i];
    mini('0'+(i+1)+'  /  '+name.toUpperCase(),16,H-17,ivory);
    mini('+',w-16,H-17,ivory,'right');
  }
  function waves(w){
    box(0,0,w,H,'#241712');
    type('Pleat',w/2,354,'400 '+Math.min(296,w*.59)+'px Editorial','#f1d8b6',-10,'center');
    mini('( 1 — 6 )',w/2,53,'#f1d8b6','center');mini('THE PATTERN ROOM',w/2,474,'#f1d8b6','center');
  }
  function screen(w){g.drawImage(pictures[6+id],0,0,w,H)}
  function kelp(w){
    pic(9,0,0,w,H);
    g.drawImage(pictures[12],.17*w,H*.48-.19*w,w*.66,.398*w);
    mini('YOUR PERSONAL AI ASSISTANT',w/2,460,ivory,'center');
  }
  function phone(w){
    box(0,0,w,H,'#ffd69a');
    g.drawImage(pictures[11],0,0,394,365,0,42,w,w*365/394);
    mini('01     MAKE A CALL',18,489,jet);
  }
  function mail(w){
    box(0,0,w,H,'#bddcff');
    g.drawImage(pictures[11],760,380,392,388,0,30,w,w*388/392);
    mini('02     SEND AN EMAIL',18,489,jet);
  }
  function sound(w){
    box(0,0,w,H,jade);
    for(let i=0;i<85;i++){
      const t=i/84,h=5+Math.sin(Math.PI*t)**.7*(.56+.4*Math.sin(16*t+1))*(222+147*Math.sin(t*146)+47*Math.sin(t*87));
      box(10+(w-20)*t,(H-h)/2,2.5,h,lime);
    }
    mini('IN CONVERSATION',24,479,ivory);
  }
  function time(w){
    box(0,0,w,H,lime);
    g.save();g.translate(w/2,H/2);
    for(let i=0;i<60;i++){
      const h=i%5?22:46;
      box(-3,-w*.43,6,h,jade);g.rotate(Math.PI/30);
    }
    g.rotate(-.94);box(-6,-w*.26,12,w*.26,jade);g.rotate(1.74);box(-5,-w*.34,10,w*.35,jade);g.restore();
    mini('IST',w/2,396,jade,'center');
  }
  function arch(w,bg,fg,n){
    box(0,0,w,H,bg);
    g.save();g.translate(w/2,H/2);
    for(let i=0;i<n;i++){
      g.rotate(2*Math.PI/n);
      box(-w*.103,-w*.425,w*.2,w*.28,fg);
      g.strokeStyle=bg;g.lineWidth=1.35;g.strokeRect(-w*.103,-w*.425,w*.2,w*.28);
    }
    g.restore();
    mini('FORM STUDIES',22,487,fg);mini('N° 0'+(n-33),w-22,487,fg,'right');
  }
  function title(w){
    box(0,0,w,H,blue);mini('MOTIF',25,35,ivory);mini('PAIR   /   01',w-24,35,ivory,'right');
    type('Form',20,247,'400 219px Editorial',ivory,-11);
    type('Studies',w-26,432,'400 219px Editorial',ivory,-11,'right');
  }
  function score(w){
    box(0,0,w,H,ivory);
    for(let i=0;i<54;i++){
      const f=i/54;
      box(w*f,0,w/54*.77,108+273*(.5+.5*Math.cos(f*6.28)),jet);
    }
    type('6×15',15,491,'600 121px Tight',jet,-9);
  }
  const plans=[
    [[396,w=>dress(0,w)],[394,w=>dress(1,w)],[428,waves],[394,w=>dress(5,w)],[820,screen],[397,w=>dress(3,w)],[394,w=>dress(4,w)],[394,w=>dress(2,w)],[479,motif]],
    [[680,kelp],[440,phone],[452,sound],[500,w=>pic(10,0,0,w,H,.07)],[820,screen],[414,mail],[412,time],[378,w=>pic(9,0,0,w,H,.98)]],
    [[524,w=>arch(w,blue,ivory,36)],[426,score],[560,title],[470,w=>arch(w,'#181815','#b3cdff',39)],[820,screen],[344,w=>arch(w,ivory,blue,37)],[392,score],[560,title]]
  ];
  const planset=plans[id];
  let offset=0,shot;
  for(const [w,render] of planset){
    g.save();g.translate(offset,0);g.beginPath();g.rect(0,0,w,H);g.clip();
    if(render===screen)shot=(offset+w/2)/W;
    render(w);
    for(const y of [0,505]){box(0,y,w,7,"#fbf5ec");box(5,y+2,17,3,jet);box(w-14,y+2,9,3,jet)}
    box(0,0,2,H,"#fbf5ec");box(w-2,0,2,H,"#fbf5ec");
    border(w,'rgba(20,12,0,.23)');
    g.restore();offset+=w;
  }
  if(offset!==W)throw Error('Incomplete strip '+id+' '+offset);
  box(0,0,W,1,'rgba(255,252,243,.66)');box(0,H-2,W,2,'rgba(22,10,3,.4)');
  const texture=new Uint32Array(g.getImageData(0,0,W,H).data.buffer);
  return {texture,shot,front:planset[0][0]/W*.5};
}

// Box-filtered reductions for software rendering. Thin rulings and lettering
// should lose detail gradually as the paper turns away from the viewer.
function buildLevels(source){
  const levels=[source];
  for(let width=4096;width>512;width>>=1){
    const next=new Uint32Array(source.length/4);
    const mean=(a,b)=>((a&b)+(((a^b)&0xfefefefe)>>>1))>>>0;
    let i=0;
    for(let row=0;row<source.length;row+=2*width){
      for(let p=row;p<row+width;p+=2){
        next[i++]=mean(mean(source[p],source[p+1]),mean(source[p+width],source[p+width+1]));
      }
    }
    levels.push(next);source=next;
  }
  return levels;
}

// Three-dimensional printing surface, with independent centreline, twist
// and width for each edition. Arc length keeps the exposures proportional.
class Reel {
  constructor(){
    this.n=400;this.h=8;
    this.vertices=new Float32Array((this.n+1)*(this.h+1)*8);
    this.tracks=Array.from({length:3},(_,i)=>this.track(i,0));
  }
  track(id,time){
    const {sin,cos,PI,sqrt}=Math,N=this.n;
    const point=(t)=>{
      if(id===0)return [1.34*sin(t)+.19*sin(2*t),.29*cos(t)-.1*sin(t)+.45*sin(2*t-.65),.83*cos(t)+.08*sin(3*t+.3),
        .78*sin(t+.14)-.6*sin(2*t+.3)+.21,.95];
      if(id===1)return [1.30*sin(t),.54*sin(2*t-.62)-.18*sin(t)+.16*cos(3*t),.89*cos(t)+.15*sin(2*t),
        .27-.49*sin(3*t+.3)+.29*cos(2*t),.77];
      const crease=1-Math.abs((t/PI*20%1+1)%1*2-1);
      const r=1+.106*crease;
      return [1.2*sin(t)*r,.64*cos(t)-.09*sin(t)+.14*sin(3*t)+.042*crease,.9*cos(t)*r,
        .68*sin(2*t)-.37+.19*cos(t),.87];
    };
    let sum=0,last=null;
    const q=[];
    for(let j=0;j<=N;j++){
      const t=(j/N-.5)*PI*2;
      const [x,y,z,twist,width]=point(t);
      if(last)sum+=Math.hypot(x-last.x,y-last.y,z-last.z);
      const eps=id===2?PI/20:.0001;const [a,b,c]=point(t+eps),[d,e,f]=point(t-eps);
      const len=Math.hypot(a-d,b-e,c-f);
      const tx=(a-d)/len,ty=(b-e)/len,tz=(c-f)/len;
      const norm=sqrt(tx*tx+tz*tz);
      const Bx=-tz/norm,Bz=tx/norm;
      const ux=(Bx*sin(twist)-tx*ty/norm*cos(twist))*width;
      const uy=norm*cos(twist)*width;
      const uz=(Bz*sin(twist)-tz*ty/norm*cos(twist))*width;
      last={x,y,z,ux,uy,uz,s:sum,t};
      q.push(last);
    }
    const middle=q[N/2].s;
    for(const p of q)p.u=(p.s-middle)/sum;
    // Bake soft contact shading against the other turns of the ribbon.
    // The back of a bend receives less skylight where the paper crosses itself.
    for(let i=0;i<=N;i++){
      const p=q[i];p.ao=[];
      for(let j=0;j<=this.h;j++){
        const k=j/this.h-.5,x=p.x+p.ux*k,y=p.y+p.uy*k,z=p.z+p.uz*k;
        let obscured=0;
        for(let l=0;l<N;l+=6){
          if(Math.abs(i-l)<48||Math.abs(i-l)>N-48)continue;
          const o=q[l];
          for(let b=-.4;b<.45;b+=.2){
            const dx=o.x+o.ux*b-x,dy=o.y+o.uy*b-y,dz=o.z+o.uz*b-z;
            const dd=dx*dx+dy*dy+dz*dz;
            const r=(dx+.27*dz)**2+(dy+.44*dz)**2;
            obscured+=.0025/(.1+dd*dd);
            if(dz>.08)obscured+=.035/((1+r/(.035+.09*dz*dz))**2);
          }
        }
        p.ao.push(Math.max(.26,1.03-obscured*.54));
      }
    }
    return q;
  }
  size(w,h){
    if(this.width===w&&this.height===h)return;
    this.width=w;this.height=h;
    if(this.gpu)return;
    this.color=new Uint32Array(w*h);
    this.depth=new Float32Array(w*h);
  }
  draw(sheet,opts){
    const {width:w,height:h,n,h:rows,vertices:v,color,depth}=this;
    const {sin,cos,sqrt,max,min,pow}=Math;
    const {id=0,yaw=0,pitch=0,time=0,tilt=0,shift=0,flat=0,scale=1,cx=w/2,cy=h/2,site=w*.64,bg=0xfff2f6f7,tension=0,fold=0}=opts;
    const trail=this.tracks[id],columns=rows+1,M=columns*8;
    let x0=5,y0=5,x1=-5,y1=-5;
    const cr=cos(tilt),sr=sin(tilt),cp=cos(pitch),sp=sin(pitch),ca=cos(yaw),sa=sin(yaw);
    const a=1-flat,roll=sheet.front+shift;
    const progress=min(1,flat*1.6);
    this.expose=opts.expose??1;
    this.edge=(this.expose*1.22-.11)*w;
    // In a partly exposed print a wave of silver grains follows the advancing ink.
    this.rowsOfGrain=this.rowsOfGrain||new Float32Array(0);
    if(this.expose<1){
      if(this.rowsOfGrain.length!==h)this.rowsOfGrain=new Float32Array(h);
      for(let y=0;y<h;y++)this.rowsOfGrain[y]=this.edge+w*.049*sin(14*y/h+5*this.expose);
    }
    const seek=opts.seek??sheet.shot-Math.round(sheet.shot-roll);
    const pos=roll+(seek-roll)*progress*progress*(3-2*progress);

    // Keep the front tangent at the centre of the plane while it unfurls.
    for(let i=0,p=0;i<=n;i++){
      const {x,y,z,ux,uy,uz,u,t}=trail[i];
      const breath=.084*sin(2*t+time)+.025*sin(time*2.4-3*t);
      const bend=.097*cos(t*3+time*.94)+tension*.45*sin(t*2);
      const tapeWidth=1+.28*tension*sin(3*t+.8);
      for(let j=0;j<=rows;j++,p+=8){
        const f=j/rows-.5,r=f*tapeWidth;
        const xx=x+ux*r+.035*cos(4*t+time)*r,yy=y+uy*r+breath+.053*r*r+.1*bend,zz=z+(uz+bend)*r+.058*(.25-f*f);
        const X=ca*xx+sa*zz,Z=ca*zz-sa*xx,Y=cp*yy-sp*Z;
        const depth=cp*Z+sp*yy;
        const proj=1/(1-.115*depth);
        const x2=(cr*X-sr*Y)*proj,y2=(cr*Y+sr*X)*proj;
        v[p]=x2;v[p+1]=y2;v[p+2]=depth;
        v[p+3]=4096*(u+pos+4);v[p+4]=j/rows*511.85;
        x0=min(x0,x2);x1=max(x1,x2);y0=min(y0,y2);y1=max(y1,y2);
      }
    }
    const k=min((opts.maxW||scale*3.25)/(x1-x0),(opts.maxH||scale*2.2)/(y1-y0));
    this.boundW=k*(x1-x0);this.boundH=k*(y1-y0);
    for(let i=0,p=0;i<=n;i++){
      const dx=i===0?(n-1)*M:-M,ex=i===n?-(n-1)*M:M;
      for(let j=0;j<=rows;j++,p+=8){
        const s=j===0?0:-8,t=j===rows?0:8;
        const ax=v[p+ex]-v[p+dx],ay=v[p+ex+1]-v[p+dx+1],az=v[p+ex+2]-v[p+dx+2];
        const bx=v[p+t]-v[p+s],by=v[p+t+1]-v[p+s+1],bz=v[p+t+2]-v[p+s+2];
        let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
        const inv=(nz>=0?1:-1)/(sqrt(nx*nx+ny*ny+nz*nz)||1);
        nx*=inv;ny*=inv;nz*=inv;
        const soft=max(0,-nx*.39-ny*.56+nz*.73);
        const shine=pow(max(0,-nx*.43-ny*.19+nz*.883),36)+.55*pow(max(0,nx*.71-ny*.4+nz*.57),42);
        const z=v[p+2],back=inv<0?.8:1;
        v[p+5]=(min(1.09,.83+.24*z)*back*(.46+.52*soft)*trail[i].ao[j]+.093)*a+flat;
        v[p+6]=(shine*49+pow(1-nz,4)*47)*a;
      }
    }
    const ox=(x1+x0)/2,oy=(y1+y0)/2;
    for(let i=0,p=0;i<=n;i++){
      const q=trail[i],u=q.u;
      const twist=fold*1.7*sin(q.t*2+.74);
      const local=1-fold*.78;
      // Leave the website panel planar and curl the remaining frames behind it.
      const outer=max(0,Math.abs(u)-.1)*5;
      const radius=.16*a+.012;
      const turn=outer/radius;
      const rolled=Math.sign(u)*site*(min(Math.abs(u)*5,.5)+radius*sin(turn));
      const recess=outer>0?(.15+radius*(1-cos(turn))+.17*outer):0;
      for(let j=0;j<=rows;j++,p+=8){
        let x=(v[p]-ox)*k,y=(v[p+1]-oy)*k;
        if(fold){
          const xx=(cos(twist)*x-sin(twist)*y)*local;
          y=(sin(twist)*x+cos(twist)*y)*local;x=xx;
        }
        v[p]=cx+x*a+flat*rolled;
        v[p+1]=cy+y*a+flat*(j/rows-.5)*site*.625;
        v[p+2]=v[p+2]*a-flat*recess;
      }
    }
    if(this.gpu){this.gpu.draw(v,sheet,this.expose);return}
    color.fill(bg);depth.fill(-10);
    this.levels=sheet.levels??(sheet.levels=buildLevels(sheet.texture));
    for(let i=0;i<n;i++){

      for(let j=0;j<rows;j++){
        const p=i*M+8*j;
        this.triangle(p,p+M,p+8);
        this.triangle(p+M,p+M+8,p+8);
      }
    }
    return color;
  }
  triangle(A,B,C){
    const {width:w,height:h,vertices:v,color:out,depth,levels}=this;
    const reverse=(v[B]-v[A])*(v[C+1]-v[A+1])<(v[C]-v[A])*(v[B+1]-v[A+1]);
    if(v[A+1]>v[B+1]){let t=A;A=B;B=t}
    if(v[B+1]>v[C+1]){let t=B;B=C;C=t}
    if(v[A+1]>v[B+1]){let t=A;A=B;B=t}
    const x0=v[A],y0=v[A+1],x1=v[B],y1=v[B+1],x2=v[C],y2=v[C+1];
    const yStart=Math.max(0,Math.ceil(y0)),yEnd=Math.min(h,Math.ceil(y2));
    if(yEnd<=yStart)return;
    const area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);
    if(Math.abs(area)<.00001)return;
    const inv=1/area,px=(y2-y0)*inv,py=(x0-x2)*inv,qx=(y0-y1)*inv,qy=(x1-x0)*inv;
    const z=v[A+2],u=v[A+3],t=v[A+4],l=v[A+5],s=v[A+6];
    const za=v[B+2]-z,zb=v[C+2]-z,ua=v[B+3]-u,ub=v[C+3]-u,ta=v[B+4]-t,tb=v[C+4]-t,la=v[B+5]-l,lb=v[C+5]-l,sa=v[B+6]-s,sb=v[C+6]-s;
    const dz=za*px+zb*qx,du=ua*px+ub*qx,dt=ta*px+tb*qx,dl=la*px+lb*qx,ds=sa*px+sb*qx;
    const footprint=Math.abs((ua*tb-ub*ta)*inv);
    const level=footprint<5?0:footprint<21?1:footprint<83?2:3;
    const T=levels[level],bits=12-level,stride=1<<bits,mask=stride-1,limit=(512>>level)-1;
    const step=1/(1<<level),bias=(step-1)*.5;
    const m=(x2-x0)/(y2-y0),m0=(x1-x0)/(y1-y0||1),m1=(x2-x1)/(y2-y1||1);
    for(let y=yStart;y<yEnd;y++){
      const r=x0+m*(y-y0),e=y<y1?x0+m0*(y-y0):x1+m1*(y-y1);
      const x=Math.max(0,Math.ceil(Math.min(r,e))),end=Math.min(w,Math.ceil(Math.max(r,e)));
      if(x>=end)continue;
      const p=(x-x0)*px+(y-y0)*py,q=(x-x0)*qx+(y-y0)*qy;
      let Z=z+za*p+zb*q,U=u+ua*p+ub*q,V=t+ta*p+tb*q,L=l+la*p+lb*q,S=s+sa*p+sb*q;
      for(let ix=y*w+x,last=y*w+end;ix<last;ix++,Z+=dz,U+=du,V+=dt,L+=dl,S+=ds){
        if(Z<depth[ix])continue;
        depth[ix]=Z;
        if(this.expose<1){
          let hsh=Math.imul(ix^(ix>>>16),0x45d9f3b);hsh=Math.imul(hsh^(hsh>>>16),0x45d9f3b);
          if(ix-y*w>this.rowsOfGrain[y]+.1*w*(hsh/4294967296)){out[ix]=0;continue}
        }
        const front=(reverse?32768-U:U)*step+bias,down=Math.max(0,V*step+bias);
        const a=front|0,b=down|0,uv=(b<<bits)+(a&mask),f=front-a,g=down-b;
        const uv2=(b<<bits)+((a+1)&mask),d=b<limit?stride:0;
        const p0=T[uv],p1=T[uv2],p2=T[uv+d],p3=T[uv2+d];
        const l0=(1-f)*(1-g)*L,l1=f*(1-g)*L,l2=(1-f)*g*L,l3=f*g*L;
        const R=(p0&255)*l0+(p1&255)*l1+(p2&255)*l2+(p3&255)*l3+S;
        const G=((p0>>8)&255)*l0+((p1>>8)&255)*l1+((p2>>8)&255)*l2+((p3>>8)&255)*l3+S;
        const B=((p0>>16)&255)*l0+((p1>>16)&255)*l1+((p2>>16)&255)*l2+((p3>>16)&255)*l3+S;
        out[ix]=0xff000000|(Math.min(R,255)|0)|(Math.min(G,255)<<8)|(Math.min(B,255)<<16);
      }
    }
  }
}
if(typeof module!=='undefined')module.exports={Reel,layOutFilm,filmFiles};

// On supported devices the same mesh is drawn with mipmaps and multisampling.
// The CPU path also lets the export work without depending on the browser GPU.
class Projection {
  constructor(target,reel){
    const gl=target.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'});
    if(!gl||gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096)throw Error('Use the software printer');
    const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
    const sampleLimit=aniso?Math.min(4,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):0;
    const program=gl.createProgram();
    for(const [kind,source] of [
      [gl.VERTEX_SHADER,`#version 300 es
        uniform vec2 size;
        layout(location=0) in vec3 vertex;
        layout(location=1) in vec2 coords;
        layout(location=2) in vec2 light;
        out highp vec2 uv;
        out highp vec2 intensity;
        void main(){
          gl_Position=vec4((vertex.xy/size-0.5)*vec2(2.,-2.),-vertex.z*.34,1.);
          uv=coords/vec2(4096.,512.);intensity=light;
        }`],
      [gl.FRAGMENT_SHADER,`#version 300 es
        precision highp float;
        uniform sampler2D paper;
        uniform vec2 size;
        uniform float exposure;
        in highp vec2 uv;
        in highp vec2 intensity;
        out vec4 frag;
        void main(){
          vec2 st=vec2(gl_FrontFacing?-uv.x:uv.x,uv.y);
          vec3 print=texture(paper,st).rgb;
          if(exposure<1.){
            vec2 p=gl_FragCoord.xy/size;
            float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(0.0671,0.005837))))-.5;
            if(p.x>exposure*1.22-.11+.049*sin(14.*(1.-p.y)+5.*exposure)+grain*.1)discard;
          }
          frag=vec4(print*intensity.x+intensity.y/255.,1.);
        }`]
    ]){
      const sh=gl.createShader(kind);gl.shaderSource(sh,source);gl.compileShader(sh);gl.attachShader(program,sh);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Use the software printer');
    gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
    const buf=gl.createBuffer(),index=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,reel.vertices.byteLength,gl.DYNAMIC_DRAW);
    for(const [attr,num,off] of [[0,3,0],[1,2,12],[2,2,20]]){
      gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,num,gl.FLOAT,false,32,off);
    }
    const indices=[];
    for(let i=0;i<reel.n;i++)for(let j=0;j<reel.h;j++){
      const p=i*(reel.h+1)+j,q=p+reel.h+1;indices.push(p,q,p+1,q,q+1,p+1);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
    const resolution=gl.getUniformLocation(program,'size');
    const exposed=gl.getUniformLocation(program,'exposure');
    this.draw=(vertices,sheet,exposure)=>{
      gl.uniform1f(exposed,exposure);
      if(!sheet.handle){
        sheet.handle=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,sheet.handle);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,4096,512,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(sheet.texture.buffer));
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,sampleLimit);
        gl.generateMipmap(gl.TEXTURE_2D);
      }else gl.bindTexture(gl.TEXTURE_2D,sheet.handle);
      gl.viewport(0,0,target.width,target.height);gl.uniform2f(resolution,target.width,target.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,vertices);
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    };
  }
}
