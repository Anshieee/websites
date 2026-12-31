import {plan,profiles,contrast,pairs} from './dist/engine.mjs'
import assert from 'node:assert/strict'
let checks=0
for (let [a,b] of [...pairs,...pairs.map(([a,b])=>[b,a])]){
 const pilots=plan(a,b)
 assert.equal(new Set(pilots.choices.map(k=>k.mode)).size,3)
 for(let i=0;i<3;i++){
  let last
  for(let t=0;t<=100;t++){
   const p=plan(a,b,i,t)
   assert(Math.abs(Object.values(p.layers).reduce((x,y)=>x+y,0)-1)<.00001)
   assert(contrast(p.a.ink,p.a.paper)>4.5)
   assert(contrast(p.b.ink,p.b.paper)>4.5)
   if(!t){assert.equal(p.mode,profiles[a].native);assert.equal(p.reveal,0)}
   if(t===100){assert.equal(p.mode,profiles[b].native);assert.equal(p.reveal,1)}
   if(last){
    assert(Math.abs(last.reveal-p.reveal)<.05)
    for(let key of Object.keys({...last.layers,...p.layers}))assert(Math.abs((p.layers[key]||0)-(last.layers[key]||0))<.05)
    for(let k in p.traits)assert(Math.abs(p.traits[k]-last.traits[k])<.011)
   }
   checks++
   last=p
  }
 }
}
assert.equal(plan(0,1).mode,'fold')
assert.equal(plan(2,3).mode,'shelf')
assert.equal(plan(4,5).mode,'receipt')
console.log(checks,'plan checks passed')
import {experiment,frame,defaults,validLab,scenes} from './dist/lab.mjs'
let labChecks=0
assert(validLab(defaults))
for(const invalid of [{scene:'constructor'},{shape:101},{detail:-1},{seed:100000},{seed:1.5},{shape:'0'}])assert(!validLab({...defaults,...invalid}))
for (const [a,b] of [...pairs,...pairs.map(([a,b])=>[b,a])]){
 for(const scene of Object.keys(scenes)){
  let prev=0
  for(let t=0;t<=100;t++){
   const q=experiment(plan(a,b,0,t),{...defaults,scene})
   assert(q.reveal>=prev&&q.reveal-prev<.055)
   prev=q.reveal
   assert.equal(q.mode,scene)
   for(const v of q.surfaces){
    assert(contrast(v.ink,v.paper)>4.5)
    assert(/^#[0-9a-f]{6}$/i.test(v.high))
   }
   for(const narrow of [true,false])assert(frame(q,narrow).every(Number.isFinite))
   if(t===0||t===100){
    const active=profiles[t?b:a]
    assert.equal(q.stock.paper,active.paper)
    assert.equal(q.stock.ink,active.ink)
    assert.equal(q.stock.high,q.stock.low)
   }
   labChecks++
  }
 }
}
console.log(labChecks,'Lab checks passed')
