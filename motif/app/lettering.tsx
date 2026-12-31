import React from 'react'

export function pose(path:string,bend:number,i:number,total:number){
 const v=total>1?2*i/(total-1)-1:0,amount=bend/100
 let y=0,r=0,s=1
 if(path==='Wave'){y=Math.sin(v*Math.PI)*-.55;r=Math.cos(v*Math.PI)*-22}
 if(path==='Arc'){y=.9*(v*v-.5);r=v*45}
 if(path==='Fan'){r=v*55;y=.58*v*v;s=1.38-.82*v*v}
 if(path==='Ripple'){s=1+Math.sin(v*5)*.6}
 if(path==='Steps'){y=.64*v;r=-7}
 if(path==='Twist'){r=90*Math.sin(v*3);y=.45*Math.cos(v*4)}
 if(path==='Bounce'){y=(i%2?.29:-.29);r=i%2?14:-14}
 return {y:y*amount,r:r*amount,s:1+(s-1)*amount}
}
export function letterPose(path:string,bend:number,i:number,total:number){
 const {y,r,s}=pose(path,bend,i,total)
 return 'translateY('+y.toFixed(3)+'em) rotate('+r.toFixed(1)+'deg) scaleY('+s.toFixed(3)+')'
}
export function letters(text:string,path:string,bend:number){
 if(path==='Plain'||!bend)return text
 const glyphs=Array.from(text)
 return glyphs.map((c,i)=><i className="letter" key={i} style={{transform:letterPose(path,bend,i,glyphs.length)}}>{c===' '?'\u00a0':c}</i>)
}
