"""Experimental ground-reflection stability patch; not the hosted build."""
from pathlib import Path
import argparse
import hashlib

BASE_SHA256='0b04d207387b41f9e322e28066dc44ac8a3de662fe67b4152dd297ee48a539c7'

def apply(s):
    def once(a,b):
        nonlocal s
        if s.count(a)!=1: raise ValueError('Unexpected ground renderer anchor: '+a[:90])
        s=s.replace(a,b,1)

    once('bn=Pt.clone(),ps=new zr,xo=new qt(640,360);',
         'bn=Pt.clone(),ps=new zr,xo=new qt(640,360),floorMirrorMatrix={value:new _e};')
    once('uniform float kind,time,place,reflecting,lights,has,relief;uniform vec2 res;',
         'uniform float kind,time,place,reflecting,lights,has,relief;uniform vec2 res;uniform mat4 floorMirrorMatrix;')
    once('refl:{value:i==5||i==6||i==10?xo.texture:null},res:{value:Ot}',
         'refl:{value:i==5||i==6||i==10?xo.texture:null},floorMirrorMatrix:floorMirrorMatrix,res:{value:Ot}')
    once('_t.setRenderTarget(xo),vo(bn),_t.setRenderTarget(null)',
         '_t.setRenderTarget(xo),vo(bn),floorMirrorMatrix.value.multiplyMatrices(bn.projectionMatrix,bn.matrixWorldInverse),_t.setRenderTarget(null)')
    # No new reflection pass. Remember the camera that generated the current
    # mirror texture. Project the hit point onto its fixed z=0 mirror plane
    # instead of using UVs for the moving main camera.
    once('vec2 q=gl_FragCoord.xy/res;q.y=1.-q.y;\nif(kind==5.){',
         '''vec2 q=gl_FragCoord.xy/res;q.y=1.-q.y;
float mirrorCoverage=1.;
if(reflecting<.5){
  vec4 mirrorClip=floorMirrorMatrix*vec4(P.xy,0.,1.);
  if(mirrorClip.w>.002){
    q=mirrorClip.xy/mirrorClip.w*.5+.5;
    float border=min(min(q.x,q.y),min(1.-q.x,1.-q.y));
    mirrorCoverage=smoothstep(-.008,.041,border);
  }else mirrorCoverage=0.;
}
if(kind==5.){''')
    # c already uses r*r; sqrt converts the linear coverage into that space.
    once('r+=textureLod(refl,center+vec2(.0075*cos(theta),.019*sin(theta)),3.36).rgb*.09375;}',
         'r+=textureLod(refl,center+vec2(.0075*cos(theta),.019*sin(theta)),3.36).rgb*.09375;}\nr*=sqrt(mirrorCoverage);')
    once('r+=textureLod(refl,q+sweep,rough+.52).rgb*.12;}',
         'r+=textureLod(refl,q+sweep,rough+.52).rgb*.12;}\n r*=sqrt(mirrorCoverage);')
    return s

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('input',type=Path);p.add_argument('output',type=Path);a=p.parse_args()
    if a.input.resolve()==a.output.resolve() or a.output.exists():
        raise SystemExit('Experimental output must be a new file')
    data=a.input.read_bytes()
    if hashlib.sha256(data).hexdigest()!=BASE_SHA256: raise SystemExit('Expected the frozen Night Mart r2 source')
    a.output.write_text(apply(data.decode()))
