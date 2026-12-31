// Publish every direction including the ones rejected by the critic.
import fs from 'node:fs'
import {join,resolve} from 'node:path'
import {root,evidence,signature} from './pipeline.mjs'
import {scene,validate} from '../dist/vision/core.mjs'
import {expand} from './notation.mjs'
import assert from 'node:assert/strict'
const session=resolve(process.argv[2]),dir=join(root,'run01')
const get=(...p)=>JSON.parse(fs.readFileSync(join(session,...p)))
const write=(name,v)=>fs.writeFileSync(join(dir,name+'.json'),JSON.stringify(v))
fs.mkdirSync(dir,{recursive:true})
const index=[],seen=new Set()
let passed=0,total=0,frames=0
for(const id of fs.readdirSync(session).filter(d=>d.includes('+'))){
 const ids=id.split('+'),{digest}=await evidence(ids),result=get(id,'result.json')
 assert.equal(digest,result.digest)
 const winner=get('cache',digest+'.json')
 assert.equal(winner.recipe.title,result.title)
 const {candidates}=get(id,'candidates.json')
 assert.deepEqual(expand(ids,get(id,'reply.json'),get('observations.json')),candidates)
 const reviews=get(id,'reviews.json')
 const directions=candidates.map((r,k)=>{
   validate(r,ids)
   assert(!seen.has(signature(r)))
   seen.add(signature(r))
   const review=result.history.find(v=>v.title===r.title)
   const {tag}=reviews.find(v=>v.name===r.title)
   assert.deepEqual({title:r.title,...get(id,tag+'.answer.json')},review)
   for(const phone of [0,1])for(const open of [0,1]){
     let prev
     for(let v=0;v<=100;v++){
       const svg=scene(r,{mix:[100-v,v],phone,open,u:open*1.5})
       assert(!/NaN|undefined|Infinity/.test(svg)&&svg!==prev)
       prev=svg;frames++
     }
   }
   const name=id+'-'+k
   write(name,r)
   total++;passed+=+review.accept
   return {name,...review}
 }).sort((a,b)=>b.score-a.score)
 assert.equal(directions[0].title,result.title)
 index.push({id,sources:ids,title:result.title,directions})
}
assert.equal(total,45)
write('index',index.sort((a,b)=>b.directions[0].score-a.directions[0].score))
console.log({passed,total,frames,pairs:index.length})
