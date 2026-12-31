import {root} from './pipeline.mjs'
import {checkScore,render,brief,stops,captions} from '../dist/vision/score.mjs'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const get=name=>JSON.parse(readFileSync(join(root,'run03',name+'.json')))
const list=get('index')
assert.equal(list.length,15)
const hashes=new Set(),unchanged=[]
for(const item of list){
 const score=checkScore(get(item.id+'.score'))
 assert.equal(new Set(captions(score)).size,5)
 const frames=new Set()
 for(let n=0;n<=100;n++){
  const b=n/100,out=render(score,b)
  assert(!/NaN|Infinity|undefined|\[object/.test(out))
  const hash=createHash('sha256').update(out).digest('hex')
  frames.add(hash)
  if(n===50||n===75)hashes.add(hash)
  if(stops.includes(b)){
   for(const state of [{u:1},{open:1}])if(out===render(score,b,state))unchanged.push([item.id,b,state])
   assert(brief(score,b,{}).includes(score.parts[2].title))
  }
  render(score,b,{u:-1.37,x:1,y:-1,time:210,open:.9})
 }
 assert.equal(frames.size,101,item.id)
}
assert.equal(hashes.size,30)
assert.deepEqual(unchanged,[])
console.log('15 pairs × 101 weights · 75 poses with browse and detail · 30 distinct central renders')
const first=get(list[0].id+'.score')
const views=[{u:2},{u:1},{u:4},{u:3}]
for(const b of stops){
 const k=b===1?3:Math.min(2,Math.round(4*b))
 assert.equal(render(first,b,{views})===render(first,b,views[k]),true)
}
