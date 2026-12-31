export function markdown(plan,edition,step,state){
 const [a,b]=plan.sources
 const ratio=(100-step*10)+'% '+a.name+' × '+step*10+'% '+b.name
 const s=step===0?a:step===10?b:null
 if(s)return ['# '+s.name,ratio,'Reproduce the original archived hero at 1200 × 630. Preserve its proportions when fitting the capture. Use the original site for interactive behaviour.',s.url,'Archived reference: '+s.img,plan.observations.find(o=>o.id===s.id).signature].join('\n\n')
 const p=edition.poses[step-1]
 const sections=[
  ['Intent',plan.brief+' '+edition.idea],
  ['Source decisions','['+a.name+']('+a.url+') — '+p.left+'\n\n['+b.name+']('+b.url+') — '+p.right],
  ['Layout',p.layout],['Portrait',p.mobile],['Typography',p.type],
  ['Materials and palette',p.surface+'\n\n'+p.colors.join(' · ')],
  ['Interaction',p.gesture+' '+plan.continuity],
  ['Motion',p.transition+' Reverse from the current position. Snap to the final geometry for reduced motion.'],
  ['Selected configuration',state]
 ]
 return '# '+plan.name+' / '+edition.name+'\n\n'+ratio+'\n\n'+sections.map(([h,t])=>'## '+h+'\n\n'+t).join('\n\n')+'\n'
}
