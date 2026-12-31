import {inspect,validate} from './pair.mjs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {readFileSync as bytes,cpSync,rmSync,mkdtempSync,writeFileSync as write,existsSync as exists} from 'node:fs'
import {findings,verifyRun} from './quality.mjs'
import {read,save} from './director.mjs'
import {evidence,provider} from './pipeline.mjs'
import assert from 'node:assert/strict'

export async function critique({dir,ask}){
 const path=join(dir,'candidate'),stamp=inspect(path),plan=read(join(path,'plan.json'))
 const selection=read(join(dir,'selection.json')),history=join(dir,'history.json')
 const rounds=exists(history)?read(history):[]
 const response=join(dir,'review-'+stamp+'.json')
 const request=join(dir,'request.json')
 const prefix=plan.editions.flatMap(e=>['desktop','phone'].flatMap(v=>['still','forward','back'].map(k=>e.id+'-'+v+'-'+k)))
 const files=prefix.map(label=>join(dir,stamp,label+'.png'))
 const prompt='Visually compare the rendered sheets with both source captures. Each still sheet reads 1..9,0,10. Forward frames are 0→1 through 9→10. Back frames are 1→0 through 10→9. Inspect crops, readability, repeated devices, source balance, motion and collisions. Reject weak landings. Return {stamp:"'+stamp+'",reviewer,issues:[{edition,view:"desktop"|"phone"|"both",steps:[affected interior numbers],problem,fix}]}. For a pass supply empty issues plus views keyed by edition ID then desktop and phone, each {stills:[11 distinct short observations in step order 0..10],forward:[10 specific observations],back:[10 specific observations in ascending source order]}. JSON only. '+JSON.stringify(plan.editions.map(e=>({id:e.id,arc:e.arc})))
 if(!ask&&!exists(response)){
  save(request,{prompt,files,response})
  return {stamp,next:response}
 }
 const media=async()=>{
  const ev=await evidence(selection.spec.ids)
  assert.equal(ev.digest,plan.digest)
  return ev.images.concat(files.map((file,i)=>({label:prefix[i],url:'data:image/png;base64,'+bytes(file,'base64')})))
 }
 if(!exists(response))save(response,await ask(prompt,await media()))
 const report=read(response)
 const issues=findings(report,plan,stamp)
 if(!issues.length){
  const run={selection,rounds:[...rounds,report]}
  verifyRun(run,plan,stamp)
  const receipt=join(dir,'receipt.json')
  save(receipt,run)
  return {stamp,receipt}
 }
 const targets=Array.from(new Set(issues.flatMap(i=>i.steps.map(n=>i.edition+'-'+n))))
 const repair=join(dir,'repair-'+stamp+'.json')
 const instruction='Repair only flagged steps, preserving their neighbours, character and state. Revise the implementation where necessary. Keep mount interface intact. No external code, requests or dependencies. Return {poses:{key:full replacement pose for each key},js:optional entire revised module,css:optional entire revised stylesheet,changes:summary}. JSON only. '+JSON.stringify({targets,issues,plan,js:bytes(join(path,'main.mjs'),'utf8'),css:bytes(join(path,'style.css'),'utf8')})
 if(!exists(repair)&&!ask){
  save(request,{prompt:instruction,files,response:repair})
  return {stamp,targets,next:repair}
 }
 if(!exists(repair))save(repair,await ask(instruction,await media()))
 const patch=read(repair)
 assert.equal(inspect(path),stamp)
 assert.deepEqual(Object.keys(patch.poses).sort(),targets.sort())
 assert(patch.changes?.trim())
 for(const e of plan.editions)e.poses=e.poses.map((p,i)=>patch.poses[e.id+'-'+(i+1)]??p)
 validate(plan)
 const check=mkdtempSync(join(dir,'verify-'))
 let candidate
 try{
  cpSync(path,check,{recursive:true})
  for(const [key,name] of [['js','main.mjs'],['css','style.css']]){
   if(patch[key]!==undefined){
    assert(typeof patch[key]==='string'&&patch[key].trim())
    write(join(check,name),patch[key])
   }
  }
  save(join(check,'plan.json'),plan)
  candidate=inspect(check)
  assert.notEqual(stamp,candidate,'No change after review')
  cpSync(check,path,{recursive:true})
  for(const key of targets)save(join(dir,key+'.json'),patch.poses[key])
 }finally{rmSync(check,{recursive:true,force:true})}
 save(history,[...rounds,{...report,changes:patch.changes}])
 return {candidate,targets,next:'Read the revised code, stage the new hash and render new sheets before review.'}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [dir,mode]=process.argv.slice(2)
 console.log(await critique({dir,ask:mode==='--generate'?provider():null}))
}
