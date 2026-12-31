import assert from 'node:assert/strict'

// A failure can stop an expensive review early. A pass requires full coverage.
export function findings(review,plan,stamp){
 assert.equal(review.stamp,stamp,'Review is for a different candidate')
 assert(review.reviewer?.trim())
 assert(Array.isArray(review.issues))
 const ids=plan.editions.map(e=>e.id)
 for(const issue of review.issues){
  assert(ids.includes(issue.edition))
  assert(['desktop','phone','both'].includes(issue.view))
  assert(issue.problem?.trim()&&issue.fix?.trim())
  assert(issue.steps.length&&issue.steps.every(s=>Number.isInteger(s)&&s>0&&s<10))
 }
 if(!review.issues.length){
  for(const id of ids){
   for(const view of ['desktop','phone']){
    const report=review.views[id][view]
    for(const [k,n] of Object.entries({stills:11,forward:10,back:10})){
     const list=report[k]
     assert(Array.isArray(list)&&list.length===n&&new Set(list).size===n&&list.every(s=>typeof s==='string'&&s.trim()),'Incomplete '+id+' '+view+' '+k)
    }
   }
  }
 }
 return review.issues
}
export function verifyRun(run,plan,stamp){
 const {selection,rounds}=run
 assert.equal(selection.spec.evidence,plan.digest)
 assert.deepEqual(selection.spec.ids,plan.sources.map(s=>s.id))
 assert.equal(selection.spec.brief,plan.brief)
 assert.deepEqual(selection.ranking.slice(0,2).map(d=>d.id),plan.editions.map(e=>e.id))
 assert(rounds.length)
 for(const r of rounds.slice(0,-1))assert(findings(r,plan,r.stamp).length&&r.stamp!==stamp)
 assert(!findings(rounds.at(-1),plan,stamp).length,'Open visual issues')
}
