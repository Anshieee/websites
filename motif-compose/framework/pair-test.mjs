import {prepare} from './pair.mjs'
import {provider} from './pipeline.mjs'
import {mkdtempSync,readFileSync,rmSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {tracks,score,files} from '../dist/vision/pairs/formant/main.mjs'
import {markdown} from '../dist/vision/pair-export.mjs'
const plan=JSON.parse(readFileSync(new URL('../dist/vision/pairs/formant/plan.json',import.meta.url)))
const dir=mkdtempSync(join(tmpdir(),'motif-author-'))
try{
 const ids=['lusion','silencio'],brief=plan.brief
 const {name,continuity,observations,editions}=plan
 const responses=[{name,continuity,observations,editions:editions.map(({poses,...e})=>e)},
  ...editions.flatMap(e=>[5,4,6,3,7,2,8,1,9].map(i=>e.poses[i-1])),
  {js:'throw Error("Unreviewed code must not run"); export function mount(){}',css:'.instrument{}'}]
 let calls=0
 const generate=provider({MOTIF_VLM_URL:'http://localhost:1234/model',MOTIF_VLM_MODEL:'mock'},async(_,opts)=>{
  const content=JSON.parse(opts.body).messages[1].content
  assert.equal(content.filter(c=>c.type==='image_url').length,5)
  const response=responses[calls++]
  if(response.step)assert.match(content[0].text,new RegExp('landing '+response.step+' '))
  return {ok:true,json:async()=>({choices:[{message:{content:JSON.stringify(response)}}]})}
 })
 const opts={dir,ids,brief,generate}
 assert.equal((await prepare({dir,ids,brief})).next,'direction')
 const run=await prepare(opts)
 assert.equal(calls,20)
 assert.equal(run.candidate.length,64)
 assert.equal((await prepare(opts)).candidate,run.candidate)
 assert.equal(calls,20)
 await assert.rejects(prepare({...opts,brief:'New purpose'}),/Changed evidence/)
 await assert.rejects(prepare({...opts,ids:['silencio','lusion']}),/Changed evidence/)
 const bad=join(dir,'bad')
 await assert.rejects(prepare({...opts,dir:bad,generate:async()=>({name:'No signature'})}),/continuity/)
 assert(!existsSync(join(bad,'candidate')))
 assert.deepEqual(JSON.parse(readFileSync(join(dir,'candidate','plan.json'))),plan)
}finally{rmSync(dir,{recursive:true,force:true})}
const exports=new Set()
for(const edition of plan.editions){
 for(let i=0;i<=10;i++){
  const md=markdown(plan,edition,i,'Current track')
  assert(md.includes((100-i*10)+'% Lusion × '+i*10+'% Silencio'))
  assert(!/NaN|undefined|Infinity/.test(md))
  if(i===0||i===10){assert(md.includes(plan.sources[i/10].url));continue}
  const pose=edition.poses[i-1]
  for(const detail of ['mobile','layout','transition','left','right','gesture'])assert(md.includes(pose[detail]))
  assert(md.includes('Current track'))
  exports.add(md)
  for(const view of ['wide','phone']){
   assert.equal(pose.params[view].length,4)
   for(const tuple of pose.params[view]){
    assert(tuple.length===4&&tuple.every(Number.isFinite)&&tuple[2]>0)
   }
  }
 }
}
assert.equal(exports.size,18)
for (const t of tracks){
 assert(Math.abs(t.frames/score.sampleRate*t.tempo/60-64)<.001)
 assert.equal(t.levels.length,4)
 for(const levels of t.levels){
  assert.equal(levels.length,164)
  assert.equal(Math.max(...levels),100)
 }
 for(const file of files(t))assert(readFileSync(file).length>10000)
}
console.log('Passed the simulated 20-response run, cache and rejection cases, 22 exports, 36 interior layouts, and 12 stem assets.')
