import {readFileSync,writeFileSync} from 'node:fs'
import {compile,pairKey,idsOf,profiles} from '../app/editions/direction.mjs'
const sites=JSON.parse(readFileSync('app/catalogue.json')).sort((a,b)=>idsOf(a)-idsOf(b)), editions={}
const used=new Set()
function unique(route){
 const inner=[...route.slice(1,-1)]
 for(let i=0;used.has(route);i++){
  if(i>=inner.length)throw Error("Conflicting sequences for "+route)
  inner.push(inner.shift())
  route=route[0]+inner.join('')+route.at(-1)
 }
 used.add(route)
 return route
}
for (const [i,a] of sites.entries()){
 if(!profiles[idsOf(a)])throw Error('Author a direction profile for '+a.name)
 for(const b of sites.slice(i+1))editions[pairKey(a,b)]=compile(a,b).map(unique)
}
writeFileSync('app/editions/scores.json',JSON.stringify(editions,null,1)+'\n')
