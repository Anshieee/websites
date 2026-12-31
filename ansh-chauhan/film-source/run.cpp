#include "base.h"
#include "kelp.h"
#include "surface.h"
#include "ice.h"
int main(int argc,char**argv){
 int mode=atoi(argv[1]),shot=atoi(argv[2]),w=atoi(argv[3]),h=atoi(argv[4]),N=atoi(argv[5]);float offset=atof(argv[6]),fps=atof(argv[7]);
 const int stride=w*h*3,par=7;
 vector<unsigned char>pixels(stride*par);
 for(int x=0;x<N;x+=par){
 int cnt=min(par,N-x);
 #pragma omp parallel for num_threads(7)
 for(int i=0;i<cnt;i++){
   Image im(w,h);int n=x+i;float t=offset+n/fps;
   v grade(1,1,1);
   if(mode==0)ocean(im,t,shot);
   if(mode==1)cloth(im,t,shot);
   if(mode==2)ice(im,t,shot);
   im.exportRGB(pixels.data()+stride*i,grade,t);
 }
 fwrite(pixels.data(),stride,cnt,stdout);
 }
}
