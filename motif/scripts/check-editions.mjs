import {rolldown} from 'rolldown'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {readFileSync,existsSync,unlinkSync} from 'node:fs'
import assert from 'node:assert/strict'
import {physical,pairKey,pilots,plan,contrast,idsOf,names} from '../app/editions/direction.mjs'
import {markdown} from '../public/editions/pair-export.mjs'
import {design,plans} from '../public/editions/press/plans.mjs'
import {books} from '../public/editions/press/books.mjs'
const json=path=>JSON.parse(readFileSync(path,'utf-8'))
const sites=json('app/catalogue.json'),book=json('app/editions/scores.json')
const cases=sites.length*(sites.length-1)/2
assert.equal(Object.keys(book).length,cases)
assert.equal(new Set(Object.values(book).flat()).size,2*cases)
assert.equal(Object.keys(pilots).length,15)
for(const path of [...sites.map(s=>s.cover),...Object.values(json('app/frames.json')).flat()])assert(existsSync('public'+path),path)
const original=Object.fromEntries(['formant','zeitler-grids'].map(k=>[k,json('public/editions/pairs/'+k+'/plan.json')]))
const build=await rolldown({input:'app/editions/hero.tsx',external:id=>/^react($|\/)/.test(id)})
const tmp='./.check-edition-'+process.pid+'.mjs'
await build.write({format:'esm',codeSplitting:false,file:tmp})
await build.close()
const {description,Hero}=await import(new URL('../'+tmp,import.meta.url))
unlinkSync(tmp)
let states=0,renders=0,lowest=100
for(const a of sites)for(const b of sites)if(a!==b){
 const key=pairKey(a,b),legacy=physical[key],variant=pilots[key]?.[2]
 assert.deepEqual(names(a,b),names(b,a))
 for(const alt of [0,1]){
  let last
  for(let i=0;i<=10;i++){
   let md
   const endpoint=i===0?a:i===10?b:undefined
   if(legacy){
    const step=idsOf(a)===legacy[0]?i:10-i
    if(variant==='press-play')md=design({plan:plans[alt][step],book:books[3],alt,page:0,frame:0})
    else{
     const project=original[variant],edition=project.editions.find(e=>e.id===legacy[1+alt])
     assert.equal(edition.poses.length,9)
     md=markdown(project,edition,step,'Selection')
    }
   }else{
    const p=plan(a,b,i*10,!!alt,book)
    const rev=plan(b,a,100-i*10,!!alt,book)
    for(const k of ['paper','ink','obj','face','title','layout'])assert.equal(p[k],rev[k],k)
    assert.equal(p.entries.length,6)
    assert.equal(p.score.length,9)
    if(!endpoint){
     const ratio=contrast(p.paper,p.ink)
     assert(ratio>=4.5);lowest=Math.min(lowest,ratio)
     assert.notEqual(last,p.layout);last=p.layout
     for(const [boxes,w,h] of [[p.boxes.slice(1),1200,630],[p.portrait,390,680]]){
      for(const [x,y,width,height] of boxes)assert(x>=0&&y>=0&&width>0&&height>0&&x+width<=w&&y+height<=h)
     }
     if(idsOf(a)<idsOf(b)&&(i===5||pilots[key])){
      const html=renderToStaticMarkup(createElement(Hero,{p,n:i%6,x:.5,focus(){},wind(){}}))
      assert(!/NaN|undefined|Infinity/.test(html),key)
      assert(html.includes('<svg')&&html.includes('Next study'))
      renders++
     }
    }
    md=description(p,0,.5,endpoint)
   }
   assert(md.startsWith('# ')&&!/NaN|undefined|Infinity/.test(md),key+' '+i+' '+md.slice(0,70))
   if(!endpoint)assert(md.includes(a.name)&&md.includes(b.name))
   states++
  }
 }
}
console.log({sites:sites.length,pairs:cases,orders:cases*2,statesAndExports:states,renderedHeroes:renders,minimumTextContrast:lowest})

