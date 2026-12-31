void ice(Image &I,float t,int shot){
 const int N=100,K=56;
 float ph=.29f*t;
 for(int i=0;i<N;i++){
   float a=TAU*i/N+.41*ph;
   float curl=.87*sin(2*a-.61*ph)+.38*sin(a+ph)+a*.5;
   float ht=.25*sin(3*a-1.18*ph);
   float r=1.36-.14*cos(3*a+.43*ph);
   auto project=[&](float m,float h,float l){
     float x=m-.5,y=h-.5;
     float d=x*1.68*cos(curl)-y*1.12*sin(curl);
     float f=x*1.68*sin(curl)+y*1.12*cos(curl);
     float an=a+.39*d-.24*f+.024*l;
     v p=v((r+d)*cos(an),(r+d)*sin(an),ht+f+.15*sin(2*a+3*d+ph));
     p=p.ry(.27+.27*sin(ph*1.41)).rx(-.59+.36*cos(ph+.5)).rz(-.96-.58*ph);
     if(shot)p=p.rx(-.35).rz(.89);
     float k=I.H*(shot?.62+.047*t:.255-.021*sin(ph*1.8))/(1.01-.128*p.z);
     return v(I.W*.5f+k*(p.x-(shot?.92:0)),I.H*.5f+k*(p.y-(shot?-.62:0)),p.z);
   };
   for(int j=0;j<4;j++){
     P last[9];
     for(int b=0;b<=K;b++){
       const float step=float(b)/K;
       float m=j%2?float(j==1):step,h=j%2?step:float(j==2);
       float edge=min(step,1-step);
       float q=a*5+2.43*ph+.67*sin(11*a-2*ph)+2.1*m-.92*h;
       float wave=.5+.5*sin(q);
       float narrow=p16(.5+.5*sin(4*q+3*m-1.3*ph));
       float lamp=p8(.5+.5*cos(2*a+.95*ph+3.42*m-2.8*h));
       float fall=.15+.85*smooth(-1.45,.75,project(m,h,0).z);
       float gleam=.34+1.38*p4(wave)+.27*lamp;
       v lit=(v(.075,.24,.71)*(.16+wave*.6)+v(.51,.78,1.1)*(lamp+.3*narrow))*(.38+shash(i)*.32);
       P l;
       for(int n=0;n<=8;n++){
         float g=float(n)/8;
         v cl=lit*(.15+.9*sq(g)) + v(.017,.05,.19)*(.5+lamp*.5);
         cl+=v(.58,.86,1.48)*(.022+1.3*gleam)*(p8(g)+.43*p8(1-g));
         cl+=v(.56,.89,1.27)*(1.52*gleam*(1-smooth(0,.032,edge))*(.29+g));
         cl+=v(1.3,1.43,1.51)*(p4(wave)*lamp*2.6*sq(g)+narrow*.13);
         P p(project(m,h,g),cl*fall);
         if(n&&b)quad(I,last[n-1],last[n],p,l);
         if(n)last[n-1]=l;
         l=p;
       }
       last[8]=l;
     }
   }
 }
 bokeh(I,.54,2.1);I.glow(.13,4);I.glow(.18,18);
}
