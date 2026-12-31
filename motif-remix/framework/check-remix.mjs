import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {sources,collection,pairs,order,keyOf,resolve,phase,canonicalValue} from '../dist/remix/score.mjs'
import {picture} from '../dist/remix/art.mjs'
import {silk} from '../dist/remix/silk.mjs'
import {contrast} from '../dist/engine.mjs'
const distinct=new Set()
let checks=0,draws=0
for(const source of Object.values(sources)){
 for(const file of [source.cover,source.thumb])assert(existsSync('dist/'+file),file)
}
assert.equal(collection.length,order.length*(order.length-1)/2)
assert.equal(new Set(collection.map(p=>p.art)).size,collection.length)
for(const a of order)for(const b of order.filter(id=>id!==a)){
 const pair=pairs[keyOf(a,b)]
 assert(pair)
 for(const portrait of [false,true]){
  let last
  for(let v=0;v<=100;v++){
   const p=resolve(pair,canonicalValue(pair,a,v),portrait)
   const values=[...p.frame,...p.title,...p.art,...Object.values(p.style),phase(p,.36,2),p.pace]
   assert(values.every(Number.isFinite),pair.key)
   assert(p.style.width>=70&&p.style.width<=124)
   if(last){
    assert(Math.abs(last.style.width-p.style.width)<.52)
    for(const field of ['art','title','frame'])assert(p[field].every((x,i)=>Math.abs(x-last[field][i])<3),pair.key+' '+v+' '+field)
   }
   if(v===0||v===100)assert.equal(p.endpoint.id,v===0?a:b)
   else{assert.equal(p.endpoint,null);assert(contrast(p.paper,p.ink)>4.5,pair.key+' low contrast')}
   if(v===50&&!portrait)distinct.add(JSON.stringify([p.title,p.art,p.style,p.ink,p.navigation]))
   checks++;last=p
  }
 }
}
assert.equal(distinct.size,collection.length)
const assure=(...args)=>assert(args.every(Number.isFinite))
globalThis.Path2D=class {moveTo=assure;lineTo=assure;closePath(){}}
globalThis.devicePixelRatio=1
const c={clientWidth:650,clientHeight:500,getContext:()=>({setTransform:assure,rotate:assure,clearRect:assure,fill(){},stroke(){},createLinearGradient(...pts){assure(...pts);return{addColorStop(v){assert(v>=0&&v<=1)}}}})}
for(const pair of collection){
 for(const v of [1,10,20,30,40,50,60,70,80,90,99]){
  const p=resolve(pair,v)
  for(const [i,entry] of pair.entries.entries()){
   assert(entry.length>0)
   if(pair.art==='silk')silk(c,p,i,.21,6,true)
   else{
    const a=picture(p,i,.21,6,'specimen',1)
    assert(!/NaN|Infinity|undefined|(?:height|width|r)="-/.test(a),pair.key)
    assert.notEqual(a,picture(p,i,-.21,6,'specimen',1),pair.key+' inert')
    for(const [,id] of a.matchAll(/url\(#([^)]+)\)/g))assert(a.includes('id="'+id+'"'))
   }
   draws++
  }
 }
}
console.log(checks+' layout checks for '+order.length+' sources in both orders on desktop and portrait, '+draws+' procedural drawing checks, '+distinct.size+' unique midpoint compositions.')
