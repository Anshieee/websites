// Exercise the actual TypeScript profile and manifest code used by the gallery.
import {rolldown} from 'rolldown'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {contrast,modes} from '../app/compose/engine.mjs'
import {mesh} from '../app/compose/loom.mjs'
import {direction,resolve,validForm,effects,defaultForm} from '../app/compose/weave.mjs'
const items=JSON.parse(readFileSync('app/catalogue.json','utf8'))
const build=await rolldown({input:'app/compose/state.ts'})
const result=await build.generate({format:'esm',codeSplitting:false})
const {study,box,start,decode,markdown}=await import('data:text/javascript;base64,'+Buffer.from(result.output[0].code).toString('base64'))
await build.close()
const profiles=items.map(study)
const props={items,project:{takes:[],title:'',goal:'',requirements:''}}
const draft=start(props)
assert(validForm(draft.form))
assert.deepEqual(draft,decode(JSON.stringify(draft),items,draft))
// The Wall can hand Compose just one site. Never fill in a default partner.
for(const source of profiles){
 const id=source.site.id
 const solo=start({items,project:{...props.project,takes:[{id}]}})
 assert.deepEqual(solo.ids,[id])
 const result=resolve([source],solo.weights,solo.form)
 assert.deepEqual(result.shares,[1])
 assert(box(result,false).every(Number.isFinite))
 assert(box(result,true).every(Number.isFinite))
 assert(markdown(solo,result).includes(source.site.name))
}
let count=0,frames=0
const seen=new Set()
for(const a of profiles)for(const b of profiles){
 if(a===b)continue
 assert(validForm(direction(a,b)))
 assert(contrast(a.paper,a.ink)>=4.5,a.site.name)
 for(let t=0;t<=100;t++){
  const p=resolve([a,b],[100-t,t],defaultForm)
  const geom=box(p,false)
  assert(geom.every(Number.isFinite))
  assert(Math.abs(p.shares[1]-t/100)<1e-7)
  if(!t||t===100){
   assert.equal(p.stock.paper,t?b.paper:a.paper)
   assert.equal(p.color(.5),t?b.pigment:a.pigment)
  }
  if(t===50){
   const points=mesh(p,defaultForm,.5,.15,.4,1)
   assert(points.every(pt=>Object.values(pt).every(Number.isFinite)))
   seen.add(JSON.stringify(points.slice(0,4)))
   assert(markdown(draft,p).includes(b.site.name))
   for(const mode of ['auto','terrain','vinyl','hanging',...Object.keys(modes)]){
    const sc=resolve([a,b],[50,50],{...defaultForm,mode})
    assert(box(sc,true).every(Number.isFinite))
    assert(box(sc,false).every(Number.isFinite))
    assert(Math.abs(Object.values(sc.layers).reduce((s,n)=>s+n,0)-1)<.0001)
    frames++
   }
  }
  count++
 }
}
const form={...defaultForm,fx:effects.map(op=>[op,100]),target:[[20,200],[450,550],[900,750]],path:[[0,400],[800,440]]}
assert(validForm(form))
assert(!validForm({...form,fx:[['undefined',10]]}))
assert(!validForm({...form,target:[[2,4000]]}))
assert(!validForm({...form,wide:[100,100,5,50,0,0,40,80]}))
const many=resolve(profiles,profiles.map(()=>1),form)
assert(mesh(many,form,3,1,-1,6).every(pt=>Object.values(pt).every(Number.isFinite)))
const synthetic=study({...items[0],id:'new',group:'Added',name:'New study',analysis:{...profiles[0].plan,energy:32,serif:true,via:'Manual'}})
assert(box(resolve([synthetic],[100],form),false).every(Number.isFinite))
assert.equal(seen.size,items.length*(items.length-1)/2)
console.log({sources:items.length,weights:count,frames,distinctMidpoints:seen.size})
