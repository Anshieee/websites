struct P{
 v pos,col;
 P(){}
 P(v p,v c={}):pos(p),col(c){}
};
inline void tri(Image&M,const P &a,const P &b,const P &c){
 v A=a.pos,B=b.pos,C=c.pos;if(A.y>B.y){tri(M,b,a,c);return;}
 if(C.y<A.y){tri(M,c,a,b);return;}
 if(C.y<B.y){tri(M,a,c,b);return;}
 int start=max(0,int(ceilf(A.y))),end=min(M.H,int(ceilf(C.y)));
 if(end<=start)return;
 v t=B-A,s=C-A;
 float area=t.x*s.y-s.x*t.y;if(abs(area)<1e-7)return;
 float uy=-s.x/area,ux=s.y/area,vy=t.x/area,vx=-t.y/area;
 float dz=t.z*ux+s.z*vx;
 v col1=b.col-a.col,col2=c.col-a.col,dc=col1*ux+col2*vx;
 float k=s.x/s.y,m=t.y?t.x/t.y:0,n=(s.y!=t.y)?(s.x-t.x)/(s.y-t.y):0;
 for(int y=start;y<end;y++){
   float l=A.x+k*(y-A.y),r=y<B.y?A.x+m*(y-A.y):B.x+n*(y-B.y);
   int x0=max(0,int(ceilf(min(l,r)))),x1=min(M.W,int(ceilf(max(l,r))));
   float u=ux*(x0-A.x)+uy*(y-A.y),w=vx*(x0-A.x)+vy*(y-A.y),z=A.z+u*t.z+w*s.z;
   v color=a.col+col1*u+col2*w;
   for(int ix=y*M.W+x0,e=y*M.W+x1;ix<e;ix++,z+=dz,color+=dc){
      if(z>=M.z[ix]){M.z[ix]=z;M.c[ix]=color;}
   }
 }
}
inline void quad(Image&I,P a,P b,P c,P d){tri(I,a,b,c);tri(I,c,d,a);}
void bokeh(Image&I,float focal,float falloff){
 vector<v>blur=I.c;I.blur(blur,I.W,I.H,int(3.f*I.H/900));I.blur(blur,I.W,I.H,2);
 for(int k=0;k<int(blur.size());k++)I.c[k]=lerp(I.c[k],blur[k],smooth(.18,.18+falloff,abs(I.z[k]-focal)));
}
void cloth(Image&I,float t,int shot){
 const int W=I.W,H=I.H;
 float ph=t*.37;
 const int N=1760,K=143;
 vector<P> mesh((N+1)*(K+1));
 auto get=[&](int i,int j)->P&{return mesh[i*(K+1)+j];};
 for(int i=0;i<=N;i++){
   float a=TAU*float(i)/N;
   const float base=cosf(a*5+ph)*.19+.08*sinf(9*a-ph*1.05);
   for(int j=0;j<=K;j++){
     float m=float(j)/K;
     float fold=.078*sinf(a*14+ph+sin(4*a+3*m))+.045*cosf(a*26-ph+.44*sinf(6*a+m*2));
     float micro=.008*sinf(135*a+.8*sin(9*a-m*2)+ph);
     float s=1.08+1.05*m+(.24+m)*(base+fold+micro)+.17*sin(3*a+1.5*ph+2.3*m);
     float ht=.68*sinf(3*a+ph+1.7*m)+.37*cosf(4*a-ph*1.11)+.34*sinf(7*a+ph+2*m);
     float angle=a-.72*m+.14*sin(3*a+ph)+.29*ph;
     float rad=s*(.31+.69*m);
     float y=-.99+1.64*m+.22*sin(m*4+ph)+(.49+.67*m)*ht+(.46+m)*(fold+.84*micro);
     v pos=v(rad*cos(angle),y,rad*sin(angle)).ry(.52+.31*ph).rx(-.87+.26*cos(ph*.9)).rz(-.51-.14*sin(ph));
     if(shot==1)pos=pos.ry(-.32).rz(-1.83);
     get(i,j).pos=pos;
   }
 }
 for(int i=0;i<=N;i++){
   float a=TAU*float(i)/N;
   float thread=(.79+.21*shash(i*100))*(.89+.11*cos(380*a));
   for(int j=0;j<=K;j++){
     float m=float(j)/K;
     P& p=get(i,j);
     v tangent=unit(get(i,j<K?j+1:j).pos-get(i,j?j-1:j).pos);
     v norm=unit(cross(tangent,get(i<N?i+1:1,j).pos-get(i?i-1:N-1,j).pos));
     if(norm.z<0)norm=norm*(-1);
     v L=unit(v(.72,-.74,.39)),R=unit(v(-.83,-.46,.28));
     float lighting=dot(norm,L),rim=dot(norm,R);
     float visibility=.13+.87*smooth(-1.27,1.23,p.pos.z+.37*cos(a*3+ph)-.37*p.pos.y);
     float diffuse=.005+1.12*sq(sat(lighting))+.67*sq(sat(rim));
     v halfV=unit(L+v(0,0,1));
     float gloss=p16(sat(dot(norm,halfV)))*.43+p32(sat(dot(norm,unit(R+v(0,0,1)))))*.23;
     float silk=powf(1-sq(dot(halfV,tangent)),9);
     float line=.3*p4(1-norm.z)+.035*silk;
     float light=visibility*thread*(1-.12*sq(cosf(143*a+m)));
     v red=v(1.35,.039,.015)*diffuse+v(.27,.004,.002)*(.4+silk);
     p.col=(red+v(1.5,.22,.075)*(line+gloss*(.51+silk))) * light;
     p.col+=v(.54,.014,.0055)*(.18+.67*m)*(.5+.5*rim)*smooth(.95,1,m);
   }
 }
 float zoom=shot==0?.224+.022*t:.58+.072*t;
 for(auto&p:mesh){
   float k=H*zoom/(1.04-.114*p.pos.z);
   p.pos.x=.5*W+(p.pos.x+(shot==0?.03f:.37f))*k;
   p.pos.y=.49*H+(p.pos.y+(shot==0?-.08f:-.36f))*k;
 }
 for(int i=0;i<N;i++)for(int j=0;j<K;j++)quad(I,get(i,j),get(i+1,j),get(i+1,j+1),get(i,j+1));
 bokeh(I,1.13,2.4);
 I.glow(.16,6);I.glow(.08,24);
}
