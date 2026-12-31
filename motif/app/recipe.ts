import type {score} from './score'
export const paths=['Orbit','Grid','Spiral','Knot','Wave','Shell','Stack','Field'] as const
export const marks=['Loop','Disc','Blade','Diamond','Box','Star','Arc','Letter','Petal','Line','Tube'] as const
export const inks=['Chrome','Gradient','Solid','Wire','Duo','Ink','Accent','Paper','Trio'] as const
export const bounds={count:[1,180],radius:[0,140],size:[2,160],ratio:[5,240],cycles:[1,18],twist:[-360,360],offset:[0,360],stroke:[0,85],opacity:[5,100],x:[-100,100],y:[-100,100],seed:[1,9999],speed:[-100,100],noise:[0,100],depth:[0,100]} as const
export type Layer={path:typeof paths[number],mark:typeof marks[number],ink:typeof inks[number]}&Record<keyof typeof bounds,number>
export function validLayer(a:Layer){
 return a&&Object.keys(a).length===18&&paths.includes(a.path)&&marks.includes(a.mark)&&inks.includes(a.ink)&&
 (Object.keys(bounds) as (keyof typeof bounds)[]).every(k=>Number.isInteger(a[k])&&a[k]>=bounds[k][0]&&a[k]<=bounds[k][1])
}
export const base:Layer={path:'Knot',mark:'Loop',ink:'Gradient',count:110,radius:83,size:66,ratio:34,cycles:3,twist:95,offset:0,stroke:16,opacity:95,x:0,y:0,seed:83,speed:0,noise:0,depth:37}
export function randomLayer(){
 const r=(a:number,b:number)=>a+Math.floor(Math.random()*(1+b-a))
 const pick=<T,>(arr:readonly T[])=>arr[r(0,arr.length-1)]
 const mark=pick(marks),path=pick(paths)
 return {...base,mark,path,ink:pick(inks.slice(0,5)),seed:r(1,9999),count:r(20,154),radius:r(55,115),size:r(22,93),ratio:r(14,108),twist:r(-260,260),cycles:r(2,11),stroke:r(6,34),opacity:r(68,100),offset:r(0,359),speed:r(-50,50),noise:r(0,28),depth:r(4,85)}
}
export function randomStack():Layer[]{
 const a=randomLayer()
 return Math.random()<.45?[a]:[a,{...randomLayer(),opacity:80,size:18,ratio:96,ink:'Ink',count:42}]
}
export function fromScene(scene:string,seed:number):Layer{
 const key=Math.max(1,seed)
 const patterns:Record<string,Partial<Layer>>={
  Diamonds:{path:'Grid',mark:'Diamond',count:10,cycles:5,twist:0,ink:'Ink',stroke:0,size:66,ratio:238,depth:0,opacity:100,radius:100},
  Orbit:{path:'Field',mark:'Tube',count:18,radius:137,size:129,ratio:90,ink:'Trio',depth:63,noise:14,stroke:0,twist:89,opacity:100},
  Metal:{mark:'Disc',path:'Spiral',count:110,ratio:80,ink:'Chrome',size:84,depth:20},
  Stack:{path:'Stack',mark:'Diamond',count:8,size:152,ratio:38,ink:'Gradient',twist:0,depth:25,stroke:15},
  Fan:{path:'Orbit',mark:'Box',count:40,size:46,ratio:205,ink:'Duo',twist:360,depth:35},
  Hills:{path:'Wave',mark:'Line',count:135,cycles:2,ink:'Wire',size:55,stroke:6,twist:10},
  Echo:{path:'Stack',mark:'Box',count:34,ratio:108,size:84,ink:'Wire',twist:108,depth:35},
  Letter:{mark:'Petal',path:'Orbit',radius:100,ratio:80,count:8,size:38,ink:'Duo',stroke:8},
  Poster:{path:'Spiral',mark:'Line',count:113,ink:'Duo',ratio:100},
  Aperture:{path:'Orbit',mark:'Box',ink:'Wire',size:91,ratio:107,stroke:9},
  Beads:{path:'Shell',mark:'Disc',ink:'Chrome',size:25,count:43,ratio:100,stroke:0},
  Fold:{path:'Grid',mark:'Box',ink:'Wire',ratio:92,stroke:5,cycles:6,twist:18,count:28,depth:14},
  Loop:{path:'Wave',mark:'Loop',ink:'Accent',ratio:100,stroke:20,size:51,cycles:3,depth:0,count:7},
  Dial:{path:'Orbit',mark:'Blade',ink:'Ink',size:17,ratio:12,count:60,twist:0,depth:3}
 }
 return {...base,seed:key,offset:key%360,cycles:3+key%5,...patterns[scene],...(scene==='Diamonds'?{offset:0}:{})}
}
type Part={plan:ReturnType<typeof score>,weight:number}
export function sketch(parts:Part[],shares:number[],seed:number){
 const ranks=parts.map(({plan},i)=>({plan,w:shares[i]})).sort((a,b)=>b.w-a.w)
 const primary=fromScene(ranks[0].plan.scene,seed)
 if(ranks.length===1||!ranks[1].w)return [primary]
 const secondary=fromScene(ranks[1].plan.scene,seed)
 const t=Math.min(.5,ranks[1].w)*2
 const v={...primary}
 for(const k of ['radius','size','ratio','cycles','twist','stroke','noise','depth','count'] as const)v[k]=Math.round(primary[k]+(secondary[k]-primary[k])*t*.46)
 return [v,{...secondary,count:Math.min(80,secondary.count),size:Math.max(4,Math.round(secondary.size*.6)),offset:secondary.offset+69>360?secondary.offset-69:secondary.offset+69,opacity:Math.round(5+t*67),speed:-14}]
}
