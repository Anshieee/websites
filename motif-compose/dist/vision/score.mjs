import {freeScene} from './free.mjs'
import {validate} from './core.mjs'
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>x*x*(3-2*x)
const round=v=>Math.round(v*10)/10
const transitions=['iris','rake','gate','tide','steps','split','shutter','fan','cut','diamond','bloom','arch']
const rect=(x,y,w,h)=>'M'+[x,y]+'h'+w+'v'+h+'h'+(-w)+'Z'
// A moving, hard-edged cut between two live spaces. Both cameras keep moving
// underneath the aperture. The middle two stops share one continuous tree.
export function aperture(mode,t,cx,cy){
 let d=''
 if(['gate','shutter','rake','steps','split'].includes(mode)){
  const N=mode==='shutter'?16:mode==='gate'?2:mode==='steps'?10:mode==='split'?6:23
  for(let i=0;i<N;i++){
   const offset=mode==='steps'?i/N:mode==='rake'?Math.sin(i*81)*.5+.5:Math.abs((i+.5)/N-.5)*2
   const k=ease(clamp(t*1.55-.55*offset))
   if(mode==='split'||mode==='shutter')d+=rect(i%2?1100-k*1102:-1,i*640/N-1,k*1102,640/N+2)
   else d+=rect(i*1100/N-1,mode==='gate'||i%2?640-k*642:-1,1100/N+2,k*642)
  }
 }else if(mode==='cut'||mode==='tide'){
  d='M-2 -2'
  for(let i=0;i<=64;i++){
   const y=i*10,w=mode==='cut'?y*.65:Math.sin(i*.134+t*4.6)*215+215
   d+='L'+round(clamp((t*1580-w)/1120)*1104-2)+' '+y
  }
  d+='L-2 642Z'
 }else{
  const R=Math.hypot(Math.max(cx,1100-cx),Math.max(cy,640-cy))+15
  for(let i=0;i<160;i++){
   const a=i*Math.PI/80,twist=mode==='fan'?t*.8:0
   const l=mode==='fan'?1+.28*Math.sin(a*9):mode==='bloom'?1+.25*Math.cos(a*5):mode==='diamond'?1/(Math.abs(Math.cos(a))+Math.abs(Math.sin(a))):1
   const radius=R*t*(l+(1-l)*t)
   d+=(i?'L':'M')+round(cx+Math.cos(a+twist)*radius)+' '+round(cy+Math.sin(a+twist)*radius)
  }
  d+='Z'
 }
 return d
}
export function checkScore(score){
 if(score?.version!=='motif.score/1'||score.parts?.length!==4||score.cuts?.length!==3)throw Error('Incomplete mix')
 if(!score.cuts.every(a=>transitions.includes(a[0])&&a.slice(1).every(Number.isFinite)))throw Error('Unknown cut')
 for(const part of score.parts)validate(part,score.sources)
 return score
}
export const stops=[0,.25,.5,.75,1]
export function active(b){return b<.125?0:b<.375?1:b<.875?2:3}
export function captions(score){return [score.parts[0].title,score.parts[1].title,score.parts[2].title,score.inverse,score.parts[3].title]}
export function render(score,b,state={},slot='live'){
 const renderOne=(k,depth=0)=>{
  const r=score.parts[k],t=clamp([4*b,(b-.10)/.30,(b-.25)*2,4-4*b][k])
  const z=1+Math.abs(depth)*.35
  const x=550*(1-z),y=320*(1-z)
  const view=freeScene(r,{...(state.views?.[k]??state),mix:[1-t,t],slot:slot+k})
  return '<g transform="translate('+x+' '+y+') scale('+z+')"><rect width="1100" height="640" fill="'+r.paper+'"/>'+view+'</g>'
 }
 const i=b<.25?0:b<.5?1:b<=.75?-1:2
 if(i===-1)return renderOne(2)
 const t=clamp(4*b-[0,1,3][i])
 if(!t)return renderOne(i)
 if(t===1)return renderOne(i+1)
 const [mode,cx=550,cy=320]=score.cuts[i]
 const d=aperture(mode,t,cx,cy)
 return '<defs><clipPath id="'+slot+'win"><path d="'+d+'"/></clipPath></defs>'+renderOne(i,t)+'<g clip-path="url(#'+slot+'win)">'+renderOne(i+1,1-t)+'</g>'
}
export function brief(score,b,state){
 const r=score.parts[active(b)],names=captions(score)
 return ['# '+score.parts[2].title,score.parts[2].concept,'## Current view',names[Math.round(4*b)],score.sources.map((s,i)=>s+' '+Math.round(100*(i?b:1-b))+'%').join(' / '),r.gesture,r.detail,'## Motion and direction',...names.map((s,i)=>'- '+i*25+'% · '+s),...score.parts[1].roles.map(role=>'- '+role.id+' — '+role.observed),'## Implementation','Render the score in a proportional 1100 × 640 frame. Use score.mjs, core.mjs and free.mjs with fonts.css. Preserve the continuous transforms between the centre and the fourth position. Use the archive images as visual references and substitute cleared media for production.','```json',JSON.stringify({score,weight:b,state},null,2),'```'].join('\n\n')
}
