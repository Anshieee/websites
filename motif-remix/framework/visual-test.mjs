import {sensitivity,weakAxis} from './footprint.mjs'
import {readFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {root} from './pipeline.mjs'
import {join} from 'node:path'
const sharp=createRequire(import.meta.url)('sharp')
const load=async id=>JSON.parse(await readFile(join(root,'recipes',id+'.json')))
for(const open of [0,1]){
  const changes=[]
  for(const {id} of await load('index')){
    const r=await load(id)
    const axes=await sensitivity(r,sharp,{open,u:2*open})
    const failure=weakAxis(axes)
    if(failure){console.error(r.title,failure);process.exitCode=1}
    for(const a of axes)changes.push(...a.quarters)
  }
  changes.sort((a,b)=>a-b)
  const pct=x=>(x*100).toFixed(1)+'%'
  console.log(open?'Open':'Browse', changes.length,'quarter-steps, minimum',pct(changes[0]),'median',pct((changes[changes.length/2-1]+changes[changes.length/2])/2))
}
