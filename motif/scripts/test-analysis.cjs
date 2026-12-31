const path=process.cwd()
const {Miniflare}=require(path+'/node_modules/miniflare')
const ts=require(path+'/node_modules/typescript')
const fs=require('fs'),assert=require('assert/strict')
const mod=(name,source)=>({type:'ESModule',path:name,contents:ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText})
;(async()=>{
 const hits=[]
 const mf=new Miniflare({compatibilityDate:'2026-01-12',modules:[
  mod('index.js',"import {POST} from './page.js';export default {fetch:POST}"),
  mod('page.js',fs.readFileSync('app/api/analyse/route.ts','utf8').replace('../../analyse','./analysis.js')),
  mod('analysis.js',fs.readFileSync('app/analyse.ts','utf8'))
 ],outboundService:async req=>{
   hits.push(req.url)
   if(req.url.endsWith('.css'))return new Response('body{background:#eee;color:#141414} h1{text-align:center; font-family:Georgia; font-weight:700} header{border-bottom: 1px solid black}',{headers:{'Content-Type':'text/css'}})
   return new Response('<html><head><link rel="stylesheet" href="/site.css"></head><body><header><nav><a>Work</a></nav></header><h1 hidden>Old</h1><h1>Hello<br>fresh world Hello fresh world</h1><h1>Mobile copy</h1><section><img src="hello"><video></video></section></body></html>',{headers:{'Content-Type':'text/html'}})
 }})
 try{
 const call=async body=>(await mf.dispatchFetch('https://motif.site/api/analyse',{method:'POST',headers:{'x-motif':'analyse'},body})).json()
 const data=await call('https://requested.site/?param=secret#fragment')
 console.log(data,hits)
 assert.equal(data.analysis.headline,'Hello fresh world')
 assert.equal(data.analysis.nav,'Rule')
 assert.equal(data.analysis.flow,'Reel')
 assert.equal(data.analysis.align,'Centre')
 assert.equal(data.analysis.lines,2)
 assert.deepEqual(data.palette,['#eeeeee','#141414',''])
 assert.equal(hits[0],'https://requested.site/')
 for(const url of ['http://insecure.site','https://127.0.0.1','https://localhost','https://user:pass@requested.site'])assert.equal((await call(url)).analysis,null)
 assert.equal(hits.length,2)
 }finally{await mf.dispose()}
})()
