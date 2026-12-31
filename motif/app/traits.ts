import type {Site} from './model'

export const wrap=(x:number,n:number)=>(x%n+n)%n
export const clamp=(x:number,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x))
export function hsl(hex:string){
 const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
 const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min
 const h=!d?0:60*(max===r?(g-b)/d:max===g?(b-r)/d+2:(r-g)/d+4)
 return {h:wrap(h,360),c:d,l:(max+min)/2,hex}
}
export function pigment(s:Site){
 return s.palette.map(hsl).sort((a,b)=>b.c-a.c)[0]
}
export const hueDistance=(a:number,b:number)=>Math.abs(wrap(a-b+180,360)-180)
export const byHue=(a:Site,b:Site)=>{
 const x=pigment(a),y=pigment(b)
 return (x.c<.12?360+x.l:x.h)-(y.c<.12?360+y.l:y.h)
}
export function related(s:Site,sites:Site[],contrast=false){
 const a=pigment(s)
 function score(other:Site){
  const b=pigment(other)
  const color=(a.c<.12||b.c<.12)?Math.abs(a.c-b.c):hueDistance(a.h,b.h)/180
  return color*2+Number(s.topic!==other.topic)+Number(s.idea!==other.idea)*.8+Math.abs(hsl(s.palette[0]).l-hsl(other.palette[0]).l)*.5
 }
 return sites.filter(x=>x.id!==s.id).sort((x,y)=>(contrast?-1:1)*(score(x)-score(y)))
}

// The closest saved swatch counts, including the paper and ink of a site.
// Use perceptual lightness and two opponent channels for the colour distance.
export function lab(hex:string){
 const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
 const l=Math.cbrt(.412221*r+.536333*g+.051446*b)
 const m=Math.cbrt(.211903*r+.680700*g+.107397*b)
 const s=Math.cbrt(.088302*r+.281719*g+.629979*b)
 return [.210454*l+.793618*m-.004072*s,1.977998*l-2.428592*m+.450594*s,.025904*l+.782772*m-.808676*s]
}
export function matchPalette(sites:Site[],hex:string){
 const [l,a,b]=lab(hex)
 return sites.map(site=>({site,distance:Math.min(...site.palette.map(col=>{
  const [x,y,z]=lab(col);return Math.hypot(x-l,y-a,z-b)
 }))})).sort((x,y)=>x.distance-y.distance).slice(0,8).map(x=>x.site)
}
