import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,rm,cp,appendFile,readdir} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {key,adjust,weights,validate,scene,design} from '../dist/vision/core.mjs'
import {root,evidence,generate,provider,sampleStates,signature} from './pipeline.mjs'
const read=async name=>JSON.parse(await readFile(join(root,name),'utf8'))
const recipes=await Promise.all((await read('recipes/index.json')).map(({id})=>read('recipes/'+id+'.json')))
const pair=recipes.find(r=>key(r.sources)==="play+press"),trio=recipes.find(r=>r.sources.length===3)
function temp(t){return mkdtemp(join(tmpdir(),'motif-')).then(path=>{t.after(()=>rm(path,{recursive:true,force:true}));return path})}
test('All 15 original pairs, two additional pairs and one triple are unique',async()=>{
  const base=(await read('sources.json')).slice(0,6)
  const ids=new Set(recipes.map(r=>key(r.sources)))
  assert.equal(ids.size,18)
  assert.equal(new Set(recipes.map(signature)).size,18)
  for(const a of base)for(const b of base)if(a!==b)assert(ids.has(key([a.id,b.id])))
})
test('Render and exercise each state, motion and source influence',()=>{
  for(const r of recipes){
    validate(r)
    const normal=scene(r)
    assert.notEqual(normal,scene(r,{u:1}),r.title+' step')
    assert.notEqual(normal,scene(r,{open:1}),r.title+' open')
    const equal=weights(r.sources.map(()=>1))
    for(let i=0;i<r.sources.length;i++){
      const mixes=new Set()
      for(let j=0;j<=100;j++){
        const mix=adjust(equal,i,j/100)
        assert(Math.abs(mix.reduce((a,b)=>a+b)-1)<1e-6)
        const result=scene(r,{mix})
        assert(!/NaN|Infinity|undefined/.test(result));mixes.add(result)
      }
      assert(mixes.size>80,r.title+' '+r.sources[i]+' ineffective')
    }
    for(const s of sampleStates(r.sources.length))assert(scene(r,s).length>0)
    assert(design(r,equal).includes(r.concept))
  }
})
test('Reject unsafe nodes, oversized scenes, non-numeric expressions and unknown sources',()=>{
  for(const node of [{kind:'script'},{kind:'path',path:'M0 "onclick" '},{kind:'rect',fill:'url(file)'},{kind:'rect',x:['eval','u']},{kind:'rect',repeat:10000},{kind:'type',text:'text',font:'" onload="'}]){
    assert.throws(()=>validate({...pair,nodes:[...pair.nodes,node]}))
  }
  const escaped=scene(validate({...pair,nodes:[{kind:'type',text:'</text><script>alert(1)</script>'},...pair.nodes]}))
  assert(!escaped.includes('<script>'))
  assert.throws(()=>validate(pair,trio.sources))
})
test('Fingerprint is order invariant and changes after a capture edit',async t=>{
  const dir=await temp(t)
  await cp(join(root,'sources.json'),join(dir,'sources.json'))
  await cp(join(root,'evidence'),join(dir,'evidence'),{recursive:true})
  const a=await evidence(pair.sources,dir)
  const b=await evidence(pair.sources.toReversed(),dir)
  assert.equal(a.digest,b.digest)
  await appendFile(join(dir,'evidence/19.jpg'),'changed')
  assert.notEqual(a.digest,(await evidence(pair.sources,dir)).digest)
  await assert.rejects(()=>evidence(['press','press']))
  await assert.rejects(()=>evidence(['press','missing']))
})
const render=async(r,states)=>states.map(s=>({label:'preview',url:'data:image/svg+xml;base64,'+Buffer.from(scene(r,s)).toString('base64')}))
test('Joint inference, selection, pair recovery and triple storage with a simulated VLM',async t=>{
  const cache=await temp(t)
  let calls=0,current=pair
  const ask=async(prompt,pics)=>{
    calls++
    const n=current===pair?5:9
    if(prompt.includes('Return {"candidates"')){
      assert.equal(pics.length,n)
      for(const id of current.sources)assert(pics.some(p=>p.label.startsWith(id+' —')))
      return {candidates:[current,{...current,title:'Other',nodes:[...current.nodes,{kind:'ellipse',w:50,h:50}],input:'vertical'},{...current,title:'Third',nodes:[...current.nodes,{kind:'rect',w:50,h:50}],input:'horizontal'}]}
    }
    assert.equal(pics.filter(p=>p.label==='preview').length,8)
    if(current===trio)assert(pics.some(p=>p.label.startsWith('Previously accepted')))
    return {score:[98,85,54][(calls-2)%4],accept:true,critique:'Simulated reviewer'}
  }
  const run=()=>generate(current.sources,{ask,render,cache,model:'test-double'})
  const a=await run()
  assert.equal(a.directions.length,2);assert.equal(a.recipe.title,pair.title);assert.equal(calls,4)
  assert((await generate(pair.sources.toReversed(),{cache})).cached)
  current=trio
  const b=await run()
  assert.equal(calls,8);assert.notEqual(a.digest,b.digest)
  assert.equal((await generate(pair.sources,{cache})).recipe.title,pair.title)
  const duplicate=async()=>({candidates:[trio,{...trio,title:'Same',input:'horizontal'},{...trio,paper:'#aaaaaa'}]})
  await assert.rejects(()=>generate(trio.sources,{ask:duplicate,render,cache,force:true,rounds:1}),/Repeated structure/)
  assert.equal((await generate(trio.sources,{cache})).recipe.title,trio.title)
})
test('Reject failed reviews and never publish an unreviewed draft',async t=>{
  const cache=await temp(t)
  const ask=async p=>p.includes('Return {"candidates"')?{candidates:[pair,pair,trio]}:{score:64,accept:false,critique:'Too small'}
  await assert.rejects(()=>generate(pair.sources,{ask,render,cache}),/No candidate passed/)
  assert.deepEqual(await readdir(cache),[])
})
test('Vision transport carries images and uses the configured model',async()=>{
  assert.throws(()=>provider({}),/MOTIF_VLM/)
  const ask=provider({MOTIF_VLM_URL:'http://localhost:8080/v1/chat/completions',MOTIF_VLM_MODEL:'test'},async(url,init)=>{
    const {messages,model}=JSON.parse(init.body)
    assert.equal(model,'test')
    assert.equal(messages[1].content.at(-1).image_url.url,'data:image/png;base64,AA==')
    return Response.json({choices:[{message:{content:'{"ok":true}'}}]})
  })
  assert((await ask('test',[{label:'a',url:'data:image/png;base64,AA=='}])).ok)
})

import {track,appearance} from '../dist/vision/core.mjs'
import {foreground,difference,weakAxis} from './footprint.mjs'
test('Every endpoint retains selection and opening, including after importing old recipes',()=>{
  for(const r of recipes){
    assert.doesNotThrow(()=>validate({...r,version:'motif.scene/1'}))
    for(const [i] of r.sources.entries()){
      const mix=r.sources.map((_,j)=>+(i===j))
      const look=appearance(r,{mix})
      assert.equal(look.paper,r.palette[i].paper)
      assert.equal(look.stride,r.motion[i].stride)
      const base=scene(r,{mix})
      assert(base!==scene(r,{mix,u:1}),r.title+' step '+i)
      assert(base!==scene(r,{mix,open:1}),r.title+' open '+i)
    }
  }
})
test('Three-point tracks hit exact anchors, remain bounded and have no middle snap',()=>{
  for(const pts of [[100,2,510],[30,400,35],[0,245,263],[40,40,2],[9,-14,-117]]){
    for(let j=0;j<=2;j++)assert.equal(track(j/2,...pts),pts[j])
    for(let i=0;i<=100;i++){
      const k=+(i>50),v=track(i/100,...pts)
      assert(v>=Math.min(pts[k],pts[k+1])-1e-9&&v<=Math.max(pts[k],pts[k+1])+1e-9)
    }
    const e=.000001
    assert(Math.abs(track(.5-e,...pts)+track(.5+e,...pts)-2*pts[1])<1e-6)
  }
})
test('A colour-only change cannot satisfy the movement threshold',()=>{
  const a=foreground([0,0,0,255,255,255,255,255],'#ffffff')
  const b=foreground([100,150,80,255,192,192,192,255],'#c0c0c0')
  assert.equal(difference(a,b),0)
  assert(weakAxis([{ends:.9,quarters:[.9,.02,.9,.9]}]))
})
test('Weak motion is returned for revision before calling the reviewer',async t=>{
  const cache=await temp(t)
  const ask=async()=>({candidates:[pair,pair,pair]})
  const measure=async()=>[{source:'press',quarters:[.02,.04,.06,.1],ends:.1}]
  await assert.rejects(()=>generate(pair.sources,{cache,render,measure,ask,rounds:1}),/Too little layout change/)
  assert.deepEqual(await readdir(cache),[])
})

const second=await read('run02/index.json')
const art=await Promise.all(second.map(x=>read('run02/'+x.id+'.json')))
test('Free scenes use different trees and preserve proportions across every integer weight',()=>{
  assert.equal(new Set(art.map(r=>key(r.sources))).size,15)
  assert.equal(new Set(art.map(signature)).size,15)
  for(const r of art){
    validate(r)
    for(const phone of [0,1])for(const open of [0,1]){
      const layouts=new Set()
      for(let v=0;v<=100;v++){
        const svg=scene(r,{mix:[100-v,v],phone,open,u:open})
        assert(!/NaN|Infinity|undefined|scale\([^)]*[, ]/.test(svg),r.title)
        for(const img of svg.matchAll(/<image [^>]+>/g))assert(img[0].includes('xMidYMid slice'))
        layouts.add(svg.replace(/ (?:fill|stroke|opacity|stop-color)="[^"]*"/g,''))
      }
      assert(layouts.size>96,r.title+' inactive slider')
    }
    for(const mix of [[1,0],[1,1],[0,1]]){
      const still=scene(r,{mix})
      assert.notEqual(still,scene(r,{mix,u:1}),r.title+' step')
      assert.notEqual(still,scene(r,{mix,open:1}),r.title+' open')
    }
  }
})
test('Free scenes reject nonuniform scale, arbitrary URLs and unknown operations',()=>{
  for(const layer of [['g',0,0,art[0].layers,{sx:3,sy:1}],['f',0,0,40,60,'https://example.org/photo.jpg'],['b','run()',0,2,3,'#123',0]]){
    assert.throws(()=>validate({...art[0],layers:[layer]}))
  }
})
test('Free mode uses its own format, rejects recolouring and skips duplicates',async t=>{
 const cache=await temp(t),r=art[0]
 const colour={...r,layers:[['b',10,10,10,10,'#fff',0,{a:'b'}]]}
 const ask=async p=>{
   if(p.includes('Return {"candidates"')){
     assert(p.includes('motif.scene/3'))
     return {candidates:[colour,r,r]}
   }
   return {score:80,accept:true,critique:'Fixture'}
 }
 const result=await generate(r.sources,{free:true,cache,render,ask})
 assert.equal(result.version,'motif.scene/3')
 assert(result.history.includes('Repeated structure'))
 assert(result.history.includes('Repeated layout across slider stops'))
})
