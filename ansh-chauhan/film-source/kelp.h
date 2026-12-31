// Translucent medusa. Bell and trailing oral arms are sampled as
// sub-pixel filaments so the light passes through each successive layer.
void ocean(Image&I,float t,int shot){
 int W=I.W,H=I.H;
 float T=t*.57;
 vector<float> god(5*W);
 for(int k=0;k<(int)god.size();k++){
    float a=3.f*k/W;
    god[k]=.29+.53*noise(2*a+.7*T)+.37*noise(9*a+T)+.27*noise(a*22-T)+.13*noise(a*80+.3*T)+.08*noise(141*a+.2*T);
 }
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
    float x=(i-.5*W)/H,y=float(j)/H;
    float angle=(x-.32)/(y+.35);
    float b=god[int((2.5+.43*angle)*W)]*expf(-2.8*y-1.3*sq(x-.26+y*.38));
    I.c[j*W+i]=v(.001,.013,.018)+v(.006,.18,.17)*(b*b)+v(.23,.26,.132)*p4(b*.7);
 }
 Rng r;r.seed=82;
 auto animal=[&](v center,float size,float phase,float scale,float tilt,int detail){
   float q=T*1.85+phase;
   float pulse=sinf(q);
   float turn=.07*sinf(q*.6)+tilt;
   float st=sinf(turn),ct=cosf(turn);
   auto project=[&](v P,v L){
      float d=size/(1-P.z*.085);
      float x0=center.x+d*(ct*P.x-st*P.y),y0=center.y+d*(ct*P.y+st*P.x);
      I.splat(.5*W+x0*H,H*y0,L*scale);
   };
   int n=detail*120;
   for(int i=0;i<n;i++){
     const float a=TAU*(i+r())/n, ca=cosf(a),sa=sinf(a);
     float fl=sin(24*a+T+.4*cos(6*a)),edge=sin(16*a);
     float near=sa*.5+.5;
     const float col=.25+.75*sq(sin(8*a+q*.04));
     v base=lerp(v(.08,.74,.58),v(.53,1,.86),powf(near,3));
     const float scatter=.26+.42*r()+.5*p16(sin(8*a+.1))+.42*p8(sin(17*a));
     int M=detail*48;
     for(int j=0;j<M;j++){
       float m=(j+r())/M, u=m*1.85;
       float f=sin(u);
       float rib=.024*sin(16*a+m*.45)+.022*fl*sq(m)+.038*sin(a*5+.65)*m;
       float rad=f*(1+rib+p4(m)*(.08*edge+.06*sin(48*a+T))+.102*pulse*m);
       float yp=-cos(u)*(.85-.069*pulse)+.11*m*m+.065*fl*sq(m)+.055*cos(6*a-.3);
       float z=sa*rad;
       v P(ca*rad,yp+.21*z,z);
       float speck=r(),line=.34*sq(fl)+.28*p16(cos(8*a+.44*m))+.38*p16(sin(u+.5));
       float op=.27+.85*p8(cosf(a*2+.3)*cosf(1.1*u))+.39*line;
       float power=(op+sq(speck)*.2)*(.13+.87*m)*(.34+.6*col)*scatter;
       if(speck>.986)power*=9;
       if(m>.975)power+=.72;
       project(P,base*power+v(.57,.47,.18)*(p8(sin(4*a))*p8(cosf(u-.86))*.45));
     }
   }
   for(int i=0;i<detail*44;i++){
     float a=r()*TAU,ca=cos(a),sa=sin(a);
     float root=.44+.54*r(),len=.75+4.1*r(),color=r(),shine=.091+.88*p4(r());
     int arm=i%(detail*4);
     bool tentacle=i%3==0;
     if(!tentacle){
       a=TAU*(arm%8)/8+.16*r();ca=cosf(a);sa=sinf(a);
       root=.12+.42*r(); len=2.4+1.3*cosf(a)+.6*r();shine*=1.34;
     }
     int M=int(len*detail*41);
     const float q0=r()*TAU;
     for(int j=0;j<M;j++){
       float m=(j+r())/M,u=m*len;
       float sw=sin(u*2.7-q+sa),shift=sin(u*3.7-q*.83+q0);
       float x=root*ca*(1+.12*pulse)*expf(-.24*u)+.11*sw+.17*sin(u*1.68-T)*u-.10*u;
       float y=u+(tentacle?.24:-.46)+.11*sin(u*2.9+q0);
       float z=root*sa+.21*shift;
       if(!tentacle){
        float fold=.059*sin(14*u+4*shift+2*q0)+.05*cos(27*u+3*sw+q0);
        x+=.19*sin(a*4+2*u-T)+fold+.057*shift;
        z+=fold*2; y+=fold+.09*shift;
       }else{x+=.057*shift+.022*sin(12*u+T+a);}
       float op=shine*(.8+.2*shift)*(1-m*m);
       project(v(x,y+.18*z,z),lerp(v(.075,.64,.54),v(.7,.7,.28),color*color)*op);
     }
   }
 };
 float t0=sin(T*1.08);
 if(shot==1){
  animal(v(-.095+.13*t0,.24+.07*t0,0),.59,.7,1.42,.71,15);
 }else{
  animal(v(-.5+.033*T,.72-.07*T,0),.09,2,.06,-.31,3);
  animal(v(.59-.03*T,.56-.03*T,0),.068,1,.061,.49,3);
  animal(v(.009+.05*sin(T-.7),.381+.045*cos(T*1.4)-.008*T,0),.226+.014*T,.08,.414,.41+.08*sin(T),9);
 }
 for(int i=0;i<1420;i++){
    float z=r(),x=2.15*(r()-.5)+.028*T*(z-.5)+.022*sinf(T+r()*TAU);
    float y=fmod(r()+1.9-T*(.02+.08*z),1.);
    float ll=sq(r())*(.2+.6*sq(z)),s=.00045+.00132*sq(z);
    if(i%26==1){s*=6;ll*=.17;}
    I.orb(.5*W+x*H,y*H,H*s,v(.57,.86,.66)*ll);
 }
 I.glow(.23,4);I.glow(.175,16);
}
