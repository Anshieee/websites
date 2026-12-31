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
