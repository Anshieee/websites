import {rolldown} from 'rolldown'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'

const sites=JSON.parse(readFileSync('app/catalogue.json','utf8'))
const build=await rolldown({input:'app/atlas-data.ts'})
const {output}=await build.generate({format:'esm',codeSplitting:false})
await build.close()
const mod=await import('data:text/javascript;base64,'+Buffer.from(output[0].code).toString('base64'))
const {atlasFrames,frameNumber,traits,characteristics,distances,rankFrom,lenses,groupsFor,filters,labels,shareable,pickItem,views,hex}=mod
const scorecards=sites.map(traits)
for(const [i,s] of sites.entries()){
 assert(shareable(s))
 const frames=atlasFrames(s)
 assert(frames.includes(s.cover))
 assert.equal(new Set(frames).size,frames.length)
 assert.equal(frameNumber(s,1000),0)
 frames.forEach((path,i)=>{
  assert(existsSync('public'+path),path)
  assert.equal(frameNumber(s,i),i)
  if(path.endsWith('.jpg'))assert(existsSync('public'+path.replace('/covers/','/thumbs/')),path)
 })
 assert(!shareable({...s,group:'Added'}))
 for(const [j,t] of characteristics(s).entries())assert(filters[j].slice(1).includes(t),s.name+' '+t)
 for(const [j,other] of scorecards.entries()){
  const scores=distances(scorecards[i],other),reverse=distances(other,scorecards[i])
  for(const k of lenses){
   assert(Number.isFinite(scores[k])&&scores[k]>=0,s.name+' '+k)
   if(i===j)assert.equal(scores[k],0)
   assert(Math.abs(scores[k]-reverse[k])<1e-8)
  }
 }
 for(const by of lenses){
  assert(labels(s,by))
  const rank=rankFrom(s,sites,by)
  assert.equal(rank.length,sites.length-1)
  assert(!rank.some(m=>m.s.id===s.id))
  assert(rank.every(({rank:n},i)=>!i||n>=rank[i-1].rank))
  assert.deepEqual(rankFrom(s,sites.slice().reverse(),by).map(m=>m.s.id),rank.map(m=>m.s.id))
  for(let n=0;n<=rank.length;n++){
   const sample=rank.slice(0,n),seen=new Set()
   for(let page=0;page<Math.ceil(n/8);page++){
    const [a,b]=groupsFor(sample,page),matches=[...a,...b]
    assert(a.length<=4&&b.length<=4)
    assert.equal(new Set(matches).size,matches.length)
    matches.forEach(m=>{assert(!seen.has(m.s.id));seen.add(m.s.id)})
   }
   assert.equal(seen.size,n)
  }
 }
}
assert.equal(hex('#ff00ff'),'#ff00ff')
assert.equal(hex('#zz00ff'),'')
assert.equal(pickItem(views,'bad-view','Focus'),'Focus')
assert.equal(pickItem(lenses,'layout','Style'),'Layout')
console.log(sites.length+' sites × '+lenses.length+' lenses, '+sites.length*(sites.length-1)+' directed pairs, filter vocabulary, ranking, private links and pagination verified.')
for(const [i,[k,...values]] of filters.entries())console.log(k,values.map(t=>t+' '+sites.filter(s=>characteristics(s)[i]===t).length).join(' / '))
