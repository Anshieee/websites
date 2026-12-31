import assert from 'node:assert/strict'
import {join} from 'node:path'
import {mkdtempSync,rmSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {rank,direct,read,save} from './director.mjs'
import {critique} from './critique.mjs'
import {verifyRun} from './quality.mjs'
import {provider,root} from './pipeline.mjs'
import {inspect} from './pair.mjs'
import {markdown} from '../dist/vision/pair-export.mjs'
// A global backdrop shades the whole page for unrelated top-layer popovers.
const mixCSS=readFileSync(join(root,'press','shop.css'),'utf8')
const selectors=Array.from(mixCSS.matchAll(/([^{}]+)::backdrop\s*\{/g),m=>m[1].replace(/\/\*[\s\S]*?\*\//g,'').trim())
assert.deepEqual(selectors,['dialog#dialog[open]:modal'],'Scope dimming to the open source picker')
assert.doesNotMatch(mixCSS,/(?:^|[},])\s*::backdrop\s*\{/,'A transparent popover must not dim Mix')
const source=join(root,'pairs','zeitler-grids'),plan=read(join(source,'plan.json'))
const {run,stamp}=read(new URL('./reviews/zeitler-grids.json',import.meta.url))
const {selection,rounds}=run
const {spec,concepts,observations,ranking}=selection
assert.equal(stamp,inspect(source))
verifyRun(run,plan,stamp)
assert.throws(()=>verifyRun(run,plan,'different digest'))
const incomplete=structuredClone(run)
incomplete.rounds.at(-1).views.pleat.phone.back.pop()
assert.throws(()=>verifyRun(incomplete,plan,stamp),/Incomplete/)
assert.throws(()=>rank(concepts,{scores:ranking.slice(1)}))
const values=new Set()
for(const ed of plan.editions){
 for(let i=0;i<=10;i++){
  const md=markdown(plan,ed,i,'Plissé · Organza')
  assert(!/NaN|undefined|Infinity/.test(md))
  assert(md.includes((100-i*10)+'% Zeitler Design × '+i*10+'% Grids S03'))
  if(i===0||i===10)continue
  assert(md.includes('Plissé · Organza'))
  const pose=ed.poses[i-1]
  for(const view of ['phone','wide']){
   const [x,y,w,h]=pose.params[view].art
   assert(x-w/2>=0&&x+w/2<=(view==='phone'?390:1200))
   assert(y-h/2>=0&&y+h/2<=(view==='phone'?680:630))
   assert(pose.params[view].hint.every(Number.isFinite))
  }
  values.add(md)
 }
}
assert.equal(values.size,18)
const dir=mkdtempSync(join(tmpdir(),'motif-director-'))
try{
 const ids=spec.ids,brief=spec.brief
 const responses=[...observations,concepts,{scores:ranking.slice().reverse()},
  ...plan.editions.flatMap(e=>[5,4,6,3,7,2,8,1,9].map(i=>e.poses[i-1])),
  {js:'throw Error("Must never be executed"); export function mount(){}',css:'.instrument{}'}]
 let calls=0
 const ask=provider({MOTIF_VLM_URL:'http://localhost:8080/mock',MOTIF_VLM_MODEL:'fixture'},async(_,options)=>{
  const user=JSON.parse(options.body).messages[1]
  const n=user.content.filter(c=>c.type==='image_url').length
  assert.equal(n,calls===0?4:calls===1?2:calls<23?6:18)
  const result=responses[calls++]
  assert(result)
  return {ok:true,json:async()=>({choices:[{message:{content:JSON.stringify(result)}}]})}
 })
 assert.equal((await direct({dir,ids,brief})).next,'study-zeitler')
 const result=await direct({dir,ids,brief,ask})
 assert.equal(calls,23)
 assert.deepEqual(result.ranking,[['pleat',25],['pattern',24],['selvedge',17],['stitch',17]])
 assert.equal((await direct({dir,ids,brief,ask})).candidate,result.candidate)
 assert.equal(calls,23)
 await assert.rejects(direct({dir,ids,brief:'different'}),/Changed inputs/)
 const candidate=join(dir,'candidate')
 const pictures=async()=>{
  await critique({dir})
  const {files}=read(join(dir,'request.json'))
  assert.equal(files.length,12)
  mkdirSync(join(dir,inspect(candidate)),{recursive:true})
  for(const f of files)writeFileSync(f,'simulated capture')
 }
 await pictures()
 const rejection={stamp:result.candidate,reviewer:'mock',issues:[rounds[0].issues[0]]}
 const poses={'pleat-5':{...plan.editions[0].poses[4],layout:'Changed from review'}}
 responses.push(rejection,{poses,changes:'Bad syntax',js:'export function ('})
 await assert.rejects(critique({dir,ask}),/SyntaxError/)
 assert.equal(inspect(candidate),result.candidate)
 save(join(dir,'repair-'+result.candidate+'.json'),{poses,changes:'More breathing room'})
 const fixed=await critique({dir,ask})
 assert.notEqual(fixed.candidate,result.candidate)
 assert.equal(read(join(candidate,'plan.json')).editions[0].poses[4].layout,poses['pleat-5'].layout)
 await pictures()
 responses.push({...rounds.at(-1),stamp:fixed.candidate})
 const accepted=await critique({dir,ask})
 assert.equal(read(accepted.receipt).rounds.length,2)
 assert.equal(calls,26)
 console.log('Director passed isolated studies, ranking, 18 poses, 22 exports, two viewports, stale and incomplete review checks, invalid patch recovery and a simulated model repair loop.')
}finally{rmSync(dir,{recursive:true,force:true})}
