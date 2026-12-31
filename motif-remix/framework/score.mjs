import {checkScore} from '../dist/vision/score.mjs'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {root} from './pipeline.mjs'
import {join} from 'node:path'
const load=f=>JSON.parse(read(join(root,f+'.json')))
const index=[]
for(const {id,sources} of load('run02/index')){
 const prior=load('run02/'+id)
 let raw
 try{raw=load('run03/'+id)}catch(e){if(e.code==='ENOENT')continue;throw e}
 const [title,inverse,concept,cuts,...work]=raw
 function part([title,input,steps,gesture,detail,layers],description=title){
  return {version:'motif.scene/3',title,concept:description,sources,input,steps,gesture,detail,layers,paper:prior.paper,ink:prior.ink,motion:prior.motion,palette:prior.palette,roles:prior.roles}
 }
 try{
 const score=checkScore({version:'motif.score/1',sources,cuts,inverse,parts:[part(load('run03/'+sources[0])),prior,part([title,...work],concept),part(load('run03/'+sources[1]))]})
 write(join(root,'run03/'+id+'.score.json'),JSON.stringify(score))
 index.push({id,title,sources})
 }catch(err){console.error(id);throw err}
}
write(join(root,'run03/index.json'),JSON.stringify(index))
console.log(index.length,'compiled')
