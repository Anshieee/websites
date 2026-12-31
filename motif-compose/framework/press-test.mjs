import {plans,design} from '../dist/vision/press/plans.mjs'
import {books} from '../dist/vision/press/books.mjs'
import {plate,W,H} from '../dist/vision/press/plates.mjs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const signatures=new Set()
for(const b of books){
 const film=new Set()
 for(let f=0;f<48;f++){
  const pixels=plate(b.id,f)
  assert.equal(pixels.length,W*H)
  film.add(createHash('sha256').update(pixels).digest('hex'))
 }
 assert(film.size>=24,b.title)
 for(const [alt,sequence] of plans.entries())for(const plan of sequence){
  const out=design({plan,book:b,page:2,frame:6,alt})
  assert(!/undefined|NaN|Infinity/.test(out))
  if(plan.step>0&&plan.step<10){
   assert(out.includes(b.title))
   assert(out.includes(plan.notes))
   assert(out.includes((100-plan.step*10)+'% Stripe Press'))
   assert(out.includes('## Layout'))
   signatures.add(out)
  }
 }
}
assert.equal(signatures.size,144)
console.log('384 film frames and 176 exports passed, including 144 distinct interiors')
