import {chromium} from '/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
import {readFileSync, createReadStream} from 'node:fs';
import {resolve, extname} from 'node:path';
import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'production-qa/host-reflection-rc');
const expected=JSON.parse(readFileSync(new URL('./host-reflection-rc-manifest.json',import.meta.url),'utf8'));
for(const [filename,info] of Object.entries(expected)){
 const data=readFileSync(resolve(dir,filename));
 assert.equal(data.length,info.bytes,filename);
 assert.equal(createHash('sha256').update(data).digest('hex'),info.sha256,filename);
}
const allowed=new Set(Object.keys(expected).map(p=>'/'+p));
const server=createServer((req,res)=>{
 let p=new URL(req.url,'http://localhost').pathname;
 if(p==='/')p='/index.html';
 if(!allowed.has(p)){res.writeHead(404); res.end(); return}
 res.setHeader('Content-Type',{'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8'}[extname(p)]);
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self' blob:; connect-src 'self' data: blob:");
 createReadStream(dir+p).pipe(res);
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
let browser;
try {
 browser=await chromium.launch({executablePath:'/tmp/chromium',headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--disable-gpu-watchdog','--disable-dev-shm-usage','--mute-audio']});
 const page=await browser.newPage({viewport:{width:480,height:270},deviceScaleFactor:1});
 page.setDefaultTimeout(95000);
 const errors=[], requests=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404'))errors.push(m.text().slice(0,1600));});
 page.on('request',r=>{const u=new URL(r.url());if(/^https?:$/.test(u.protocol))requests.push(u);});
 await page.addInitScript(()=>{
  localStorage.setItem('ah19',JSON.stringify({quality:'Eco',sound:false,lock:false,motion:0}));
  const p=WebGL2RenderingContext.prototype, found=new WeakSet();
  const get=p.getUniformLocation, matrix=p.uniformMatrix4fv;
  const stats=window.__reflectionQA={writes:0,changes:0,last:null,forcedCapture:0,forceCapture:false};
  p.getUniformLocation=function(program,name){
   const loc=get.call(this,program,name);
   if(loc&&name==='floorMirrorMatrix')found.add(loc);
   return loc;
  };
  p.uniformMatrix4fv=function(loc,transpose,values,...rest){
   const isFloor=loc&&found.has(loc);
   if(isFloor){stats.writes++;if(!stats.last||stats.last.some((v,i)=>Math.abs(v-values[i])>1e-7)){stats.changes++;stats.last=Array.from(values)}}
   return matrix.call(this,loc,transpose,values,...rest);
  };
  const capture=Element.prototype.setPointerCapture;
  Element.prototype.setPointerCapture=function(id){
   if(stats.forceCapture&&this.id==='world'){stats.forceCapture=false;stats.forcedCapture++;throw new DOMException('Forced native capture state regression','InvalidStateError')}
   return capture.call(this,id);
  };
 });
 await page.clock.install({time:new Date('2026-06-15T12:00:00Z')});
 await page.clock.pauseAt(new Date('2026-06-15T12:00:01Z'));
 await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded'});
 assert(await page.locator('#raincheckBoot').isVisible());
 assert(await page.locator('#shell').evaluate(x=>x.inert));
 console.log('PASS exact package: initial loading visible, initial menu inert');
 async function until(label, callback, time=150000){
  const end=Date.now()+time;
  let status=0;
  do{
   await page.clock.runFor(22);
   if(await callback())return;
   if(errors.length)throw Error(label+' '+JSON.stringify(errors));
   if(++status%40===0) console.log('Awaiting',label,await page.locator('#raincheckBootStatus').textContent());
   await page.waitForTimeout(70);
  }while(Date.now()<end);
  throw Error(label+' did not complete; '+JSON.stringify(errors));
 }
 await until('first real WebGL ready',()=>page.evaluate(()=>raincheckIsReady===true&&document.querySelector('#raincheckBoot').hidden));
 const gl=await page.locator('#world').evaluate(c=>({w:c.width,active:!c.getContext('webgl2').isContextLost()}));
 assert(gl.active&&gl.w===Math.floor(480*.68));
 assert(!await page.locator('#shell').evaluate(x=>x.inert));
 console.log('PASS first real Eco room, frozen hosted hashes and loader settings',gl);
 const click=async s=>{const box=await page.locator(s).boundingBox();assert(box,s+' not visible');await page.mouse.click(box.x+box.width/2,box.y+box.height/2)};
 await click('#settings');
 assert(await page.locator('#options').isVisible());assert.deepEqual(await page.locator('#options legend').allTextContents(),['Graphics','Controls','Audio']);
 assert.equal(await page.locator('#quality').inputValue(),'Eco');
 await click('#back');await click('#play');assert(await page.locator('#shell').isHidden());
 await click('#place');await click('#go1');
 await until('Night Mart visible',()=>page.evaluate(()=>document.querySelector('#loading').hidden&&document.querySelector('#place').textContent.includes('Night Mart')));
 for(let i=0;i<3;i++)await page.clock.runFor(17);
 const get=()=>page.evaluate(()=>({...window.__reflectionQA}));
 const initial=await get(), steps=[initial];
 assert(initial.writes>0&&initial.changes>0&&initial.last.every(Number.isFinite));
 await page.keyboard.down('KeyW');
 for(let i=0;i<9;i++){await page.clock.runFor(17);steps.push(await get())}
 await page.keyboard.up('KeyW');
 const changes=steps.at(-1).changes-initial.changes;
 assert(changes>=2&&changes<=4,JSON.stringify(steps.map(step=>step.changes)));
 assert(steps.length-1>changes);
 const beforeDrag=await get();
 await page.evaluate(()=>{window.__reflectionQA.forceCapture=true;});
 await page.mouse.move(240,140);await page.mouse.down();await page.mouse.move(279,152,{steps:4});await page.mouse.up();
 for(let i=0;i<4;i++)await page.clock.runFor(17);
 const afterDrag=await get();
 assert.equal(afterDrag.forcedCapture,1);
 assert(afterDrag.changes>beforeDrag.changes);
 assert(await page.locator('#raincheckBoot').isHidden());
 await page.keyboard.press('Escape');
 assert(await page.locator('#shell').isVisible());
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('ahQuietReturn1')));
 assert.equal(saved?.floor,1);
 assert(saved.pose[1]>-7.40,JSON.stringify(saved));
 await page.keyboard.press('Escape');assert(await page.locator('#shell').isHidden());
 assert.deepEqual(errors,[]);
 assert(requests.every(u=>u.hostname==='127.0.0.1'));
 for(const asset of allowed)if(asset!=='/index.html')assert(requests.some(u=>u.pathname===asset),asset);
 console.log('PASS Settings/Play, physical floor menu, real W/drag/capture-errors stay nonfatal, Pause/Resume, no JS/WebGL error.',JSON.stringify({moveFrames:steps.length-1,mirrorUpdates:changes,floor:saved.floor,position:saved.pose.slice(0,2)}));
}finally{
 if(browser)await browser.close();
 server.closeAllConnections();
 server.close();
}
