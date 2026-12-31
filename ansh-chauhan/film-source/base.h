#include <bits/stdc++.h>
using namespace std;
const float PI=M_PI,TAU=PI*2;
inline float sq(float x){return x*x;}
inline float sat(float x){return min(1.f,max(0.f,x));}
inline float lerp(float a,float b,float k){return a+(b-a)*k;}
inline float smooth(float a,float b,float x){x=sat((x-a)/(b-a));return x*x*(3-2*x);}
inline float p4(float a){return a*a*a*a;}
inline float p8(float a){return p4(a)*p4(a);}
inline float p16(float a){return p8(a)*p8(a);}
inline float p32(float a){return p16(a)*p16(a);}
struct v {
 float x,y,z;
 v(float a=0,float b=0,float c=0):x(a),y(b),z(c){}
 inline v operator+(v b)const{return v(x+b.x,y+b.y,z+b.z);}
 inline v operator-(v b)const{return v(x-b.x,y-b.y,z-b.z);}
 inline v operator*(float s)const{return v(x*s,y*s,z*s);}
 inline v operator/(float s)const{return *this*(1.f/s);}
 inline v operator*(v b)const{return v(x*b.x,y*b.y,z*b.z);}
 inline v& operator+=(v b){x+=b.x;y+=b.y;z+=b.z;return *this;}
 inline v rz(float a)const{float s=sinf(a),c=cosf(a);return v(x*c-y*s,y*c+x*s,z);}
 inline v rx(float a)const{float s=sinf(a),c=cosf(a);return v(x,y*c-z*s,z*c+y*s);}
 inline v ry(float a)const{float s=sinf(a),c=cosf(a);return v(x*c+z*s,y,z*c-x*s);}
};
inline v lerp(v a,v b,float k){return a+(b-a)*k;}
inline float dot(v a,v b){return a.x*b.x+a.y*b.y+a.z*b.z;}
inline v cross(v a,v b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
inline v unit(v a){return a*(1.f/sqrtf(1e-12f+dot(a,a)));}
struct Rng{
 unsigned seed=1;
 float operator()(){seed=1664525*seed+1013904223;return (seed>>8)*(1.f/16777216.f);}
};
inline float shash(int x){unsigned k=x;k^=k>>16;k*=0x7feb352du;k^=k>>15;k*=0x846ca68bu;k^=k>>16;return (k>>8)*(1.f/16777216.f);}
inline float noise(float x){
 int i=floorf(x);x-=i;return lerp(shash(i),shash(i+1),x*x*(3-2*x));
}
struct Image{
 int W,H;
 vector<v> c;
 vector<float> z;
 Rng rand;
 Image(int w,int h):W(w),H(h),c(w*h),z(w*h,-1000){}
 inline void splat(float X,float Y,v l){
   if(X<0||X>=W-1||Y<0||Y>=H-1)return;
   int ix=X,iy=Y,k=iy*W+ix;float a=X-ix,b=Y-iy;
   c[k]+=l*((1-a)*(1-b));c[k+1]+=l*(a*(1-b));c[k+W]+=l*((1-a)*b);c[k+W+1]+=l*(a*b);
 }
 void orb(float X,float Y,float r,v l){
   if(r<1.1){splat(X,Y,l*(r*r));return;}
   int minx=max(0,int(X-r)),maxx=min(W-1,int(X+r)),miny=max(0,int(Y-r)),maxy=min(H-1,int(Y+r));
   for(int i=miny;i<=maxy;i++)for(int j=minx;j<=maxx;j++){
     float a=1-(sq(j-X)+sq(i-Y))/(r*r); if(a>0)c[i*W+j]+=l*a*a;
   }
 }
 void blur(vector<v>&a,int w,int h,int rad){
   vector<v> tmp(w*h);
   for(int i=0;i<h;i++){
     v sum;for(int j=-rad;j<w;j++){
      int k=i*w;sum+=a[k+min(w-1,j+rad)]-a[k+max(0,j-rad-1)]*(j>-rad?1.f:0.f);
      if(j==-rad)sum=a[k]*(2*rad+1.f);
      if(j>=0)tmp[k+j]=sum/(2*rad+1.f);
     }
   }
   for(int j=0;j<w;j++){
     v sum=tmp[j]*(2*rad+1.f);
     for(int i=1-rad;i<h;i++){
      sum+=tmp[min(h-1,i+rad)*w+j]-tmp[max(0,i-rad-1)*w+j];if(i>=0)a[i*w+j]=sum/(2*rad+1.f);
     }
   }
 }
 void glow(float k,int radius){
   int w=W/4,h=H/4;vector<v>b(w*h);
   for(int i=0;i<h*4;i++)for(int j=0;j<w*4;j++)b[i/4*w+j/4]+=c[i*W+j]*(1.f/16);
   blur(b,w,h,radius);blur(b,w,h,radius);
   for(int i=0;i<H;i++)for(int j=0;j<W;j++){
     int a=min(h-1,i/4),d=min(w-1,j/4),x=min(w-1,d+1),y=min(h-1,a+1);
     float sx=.25*(j%4),sy=.25*(i%4);
     c[i*W+j]+=lerp(lerp(b[a*w+d],b[a*w+x],sx),lerp(b[y*w+d],b[y*w+x],sx),sy)*k;
   }
 }
 void exportRGB(unsigned char*out,v grade,float t,float grain=1.3){
   rand.seed=3126+(int)(t*2111);
   static float lookup[65536];static once_flag f;
   call_once(f,[]{for(int i=0;i<65536;i++)lookup[i]=255*powf(1-expf(-i*.00035),.71);});
   for(int i=0;i<H;i++)for(int j=0;j<W;j++){
      const int n=i*W+j;
      v pix=c[n]*grade*(1-.28f*(sq(2.f*j/W-1)+sq(2.f*i/H-1)));
      float grainy=(rand()+rand()+rand()-1.5)*grain+1.2;
      auto get=[&](float a){return (unsigned char)min(255.f,max(0.f,lookup[int(min(65535.f,max(0.f,a*2857.f)))]+grainy));};
      out[3*n]=get(pix.x);out[3*n+1]=get(pix.y);out[3*n+2]=get(pix.z);
   }
 }
};
