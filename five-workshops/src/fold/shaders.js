export const vert = `#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec2 coord;
layout(location=2) in vec3 normal;
layout(location=3) in vec3 light;
layout(location=4) in vec3 props;
out vec2 uv;
out vec3 n;
out vec3 ls;
out vec3 v;
uniform highp int shadow;
void main(){
 uv=coord; n=normal;ls=light;v=props;
 float eye=1./max(.06,1.-position.z*.8);
 gl_Position=shadow==1?vec4(light*2.0-1.0,1.):vec4(position,1.)*eye;
}`
export const frag = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
in vec3 n;
in vec3 ls;
in vec3 v;
uniform sampler2D artwork;
uniform sampler2D depthMap;
uniform highp int shadow;
uniform int finish;
uniform vec2 banner;
out vec4 color;
float shade(vec3 L, float bias, bool plane){
 if(min(L.x,L.y)<.001||max(L.x,L.y)>.999)return 0.;
 float blocker=texture(depthMap,L.xy).r;
 float radius=plane?.011+clamp((L.z-blocker)*.17,0.,.028):.0025;
 float hits=0.;float farZ=0.;
 vec2 p=vec2(.86,.49);
 mat2 rotor=mat2(-.7374,.6755,-.6755,-.7374);
 for(int i=0;i<18;i++){
   p=rotor*p;
   float z=texture(depthMap,L.xy+p*sqrt((float(i)+.32)/18.)*radius).r;
   float dist=L.z-z;
   hits+=smoothstep(bias,bias+.00085,dist);
   farZ+=max(0.,dist);
 }
 return hits/18.*(plane?(.105+.24*exp(-farZ*1.5)):.27);
}
void main(){
 int mat=int(v.z+.5);
 if((mat==5||mat==6||mat==7)&&fract(v.y)>.62)discard;
 if(shadow==1){color=vec4(1.);return;}
 if(mat==8){
   float edge=shade(ls,.00005,true);
   if(edge<.001)discard;
   color=vec4(.065,.144,.123,edge);return;
 }
 vec3 N=normalize(n);if(N.z<0.)N=-N;
 vec3 key=normalize(vec3(-.43,-.53,1.0));
 float nd=dot(N,key);
 float diffuse=.56+.43*max(nd,0.)+.12*max(0.,N.x);
 vec3 texel=texture(artwork,uv).rgb;
 vec3 base=gl_FrontFacing?texel:mix(vec3(.97,.955,.903),texel,.19);
 vec2 fibre=uv*banner;
 float spec=(finish==2?.22:.046)*pow(max(0.,dot(N,normalize(vec3(-.25,-.2,1.)))),finish==2?27.:14.);
 if(mat==2){base=vec3(.955,.85,.666);spec*=.22;}
 if(mat==3)base=vec3(.83,.77,.60);
 if(mat==9)base=vec3(1.,.90,.58);
 if(mat==4)base=vec3(.095,.135,.119);
 if(mat==5)base=vec3(1.,.975,.87);
 if(mat==6)base=vec3(.49,.33,.16);
 if(mat==7)base=vec3(.035,.51,.39);
 vec2 f=fibre*vec2(45.,59.);
 float weave=.5*(cos(f.x)*cos(f.y)+.6*cos(f.y*.63));
 float fade=1.-smoothstep(1.,4.,length(fwidth(f)));
 float textureStrength=mat==2?.14:(finish==0?.055:.014);
 float cavity=shade(ls,.00115+max(0.,.78-nd)*.003,false);
 vec3 rim=vec3(.18,.22,.17)*pow(1.-clamp(N.z,0.,1.),3.);
 vec3 rgb=base*(v.x*diffuse+textureStrength*weave*fade)+spec+rim;
 rgb*=1.-cavity;
 color=vec4(rgb,1.);
}`
