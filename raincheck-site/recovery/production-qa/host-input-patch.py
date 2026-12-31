"""Private, guarded hosted input/runtime fix. No game payload changes."""
from pathlib import Path
import argparse
import shutil

ERROR_HANDLER=r'''
(function () {
  "use strict";
  let ready=false, reported=false;
  globalThis.raincheckIsReady=false;
  globalThis.signalRaincheckReady=function () {
    if(ready || reported)return;
    ready=true;
    globalThis.raincheckIsReady=true;
    globalThis.dispatchEvent(new CustomEvent("raincheck:ready"));
  };

  function report(reason, kind) {
    const raw=typeof reason==="string"?reason:String(reason?.message||"");
    // Some browser hosts end/disown a pointer between down and capture.
    // Such input failures must not turn into an unsupported graphics screen.
    if(/(?:set|release)PointerCapture|invalidpointerid/i.test(raw))return;
    const loading=document.getElementById("loading"), status=document.getElementById("status");
    if(ready && (!loading||loading.hidden))return;
    if(!kind){
      kind=/WebGL\s*2.*(?:unsupported|unavailable|disabled)|(?:creat(?:e|ing)|lost|not support(?:ed)?|cannot get).*WebGL.*context|WebGL context.*(?:lost|unavailable|failed)/i.test(raw)
        ?"webgl":/DecompressionStream|gzip|compressed game/i.test(raw)?"data":"runtime";
    }
    let message;
    if(kind==="webgl")message="Couldn’t start 3D graphics. Check that WebGL 2 is available, then reload.";
    else if(kind==="asset")message="A required game file didn’t load. Reload to try again.";
    else if(kind==="data")message="The game data couldn’t be unpacked. Reload or try an updated browser.";
    else message=ready?"This room couldn’t finish opening. Reload to try again.":"After Hours couldn’t finish starting. Reload to try again.";
    if(loading)loading.hidden=false;
    if(status)status.textContent=message;
    if(!ready&&!reported){
      reported=true;
      globalThis.dispatchEvent(new CustomEvent("raincheck:boot-error",{detail:{kind,message}}));
    }
  }
  globalThis.fail=report;
  globalThis.addEventListener("error",function(event) {
    if(event.target?.tagName==="SCRIPT"&&event.target?.src){report("script load","asset");return}
    if(event.error||event.message)report(event.error||event.message);
  },true);
  globalThis.addEventListener("unhandledrejection",event=>report(event.reason));
})();
'''.lstrip()

def patch_runtime(s):
    def swap(a,b):
        nonlocal s
        if s.count(a)!=1:
            raise ValueError(f"Unexpected input anchor ({s.count(a)}): {a[:100]}")
        s=s.replace(a,b,1)

    swap('''var Xf={};
function y1(i){if(Xf[i.pointerId]?.joy){Mi=[0,0];be("knob").style.transform=""}delete Xf[i.pointerId]}
onpointerup=onpointercancel=y1;
document.addEventListener("lostpointercapture",y1,true);
window.addEventListener("blur",()=>{Xf={};Mi=[0,0];be("knob").style.transform=""});''',
         '''var Xf={},sprintPointerId=null;
function raincheckPointerCapture(target,id){
 if(!target?.isConnected||typeof target.setPointerCapture!=="function"||!Number.isInteger(id))return false;
 try{target.setPointerCapture(id);return true}catch{return false}
}
function resetRaincheckPointers(){
 Xf={};Mi=[0,0];Kf=!1;sprintPointerId=null;be("knob").style.transform="";
}
function y1(i){
 const id=i.pointerId;
 if(Xf[id]?.joy){Mi=[0,0];be("knob").style.transform=""}
 delete Xf[id];
 if(sprintPointerId===id){sprintPointerId=null;Kf=!1}
}
onpointerup=onpointercancel=y1;
document.addEventListener("lostpointercapture",y1,true);
document.addEventListener("pointerout",i=>{
 if(i.relatedTarget===null&&i.pointerType==="mouse"&&(!Xf[i.pointerId]?.captured||sprintPointerId===i.pointerId))y1(i);
},true);
window.addEventListener("blur",resetRaincheckPointers);
document.addEventListener("visibilitychange",()=>{if(document.hidden)resetRaincheckPointers()});''')
    swap('onpointerdown=i=>{if(Ut)return;if(i.target===Ni&&i.pointerType==="mouse"',
         'onpointerdown=i=>{if(Ut||!Hi||(i.pointerType==="mouse"&&i.button!==0))return;if(i.target===Ni&&i.pointerType==="mouse"')
    swap('i.target!=Ni&&!e||(Xf[i.pointerId]={joy:e,x:i.clientX,y:i.clientY},i.target.setPointerCapture(i.pointerId),be("hint").hidden=!0)',
         '''i.target!=Ni&&!e||(Xf[i.pointerId]={joy:e,x:i.clientX,y:i.clientY,captured:raincheckPointerCapture(e?be("stick"):Ni,i.pointerId)},be("hint").hidden=!0)''')
    swap('let e=Xf[i.pointerId];if(!e)return;let t=i.clientX-e.x',
         'let e=Xf[i.pointerId];if(!e)return;if(i.pointerType==="mouse"&&(i.buttons&1)===0){y1(i);return}let t=i.clientX-e.x')
    swap('be("sprint").onpointerdown=i=>{Kf=!0,i.target.setPointerCapture(i.pointerId)};be("sprint").onlostpointercapture=()=>Kf=!1;',
         '''be("sprint").onpointerdown=i=>{
 if(Ut||!Hi||(i.pointerType==="mouse"&&i.button!==0))return;
 sprintPointerId=i.pointerId;Kf=!0;raincheckPointerCapture(i.currentTarget,i.pointerId);
};
be("sprint").onlostpointercapture=y1;''')
    swap('for(let e in dr)dr[e]=0;Mi=[0,0],Kf=!1,ds=us=0,document.body.classList.add("inMenu")',
         'for(let e in dr)dr[e]=0;resetRaincheckPointers();ds=us=0,document.body.classList.add("inMenu")')
    swap('function v1(){po=ds=us=ln=Bi=wi=bo=zc=si=0,bt=null;for(let i in dr)dr[i]=0;Mi=[0,0]}',
         'function v1(){po=ds=us=ln=Bi=wi=bo=zc=si=0,bt=null;for(let i in dr)dr[i]=0;resetRaincheckPointers()}')
    swap('Zc();ur(0).then(()=>requestAnimationFrame(Ih));',
         'Zc();ur(0).then(()=>requestAnimationFrame(i=>{Ih(i);if(Hi)globalThis.signalRaincheckReady?.()}));')
    if s.count(".setPointerCapture(")!=1:
        raise ValueError("More than the guarded pointer capture remains")
    return s

def stage(source,output):
    runtime=patch_runtime((source/"assets/raincheck-runtime.js").read_text(encoding="utf-8"))
    shutil.copytree(source,output)
    (output/"assets/raincheck-runtime.js").write_text(runtime,encoding="utf-8")
    (output/"assets/00-error-handler.js").write_text(ERROR_HANDLER,encoding="utf-8")

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("source",type=Path)
    p.add_argument("output",type=Path)
    a=p.parse_args()
    if a.source.resolve()==a.output.resolve():
        raise SystemExit("Choose a new dist directory; the current dist is left unchanged.")
    stage(a.source,a.output)

