// Compare foreground occupancy against the paper. Colours alone should not
// produce credit for moving an object. This is a sensitivity check, not taste.
import {scene,appearance,adjust,weights} from '../dist/vision/core.mjs'
export function foreground(rgba,paper){
  const bg=paper.slice(1).match(/../g).map(x=>parseInt(x,16))
  const mask=new Uint8Array(rgba.length/4)
  for(let i=0;i<mask.length;i++){
    const j=i*4
    mask[i]=+(Math.max(Math.abs(rgba[j]-bg[0]),Math.abs(rgba[j+1]-bg[1]),Math.abs(rgba[j+2]-bg[2]))>30)
  }
  return mask
}
export function difference(a,b){
  if(a.length!==b.length)throw Error('Mismatched mask sizes')
  let changed=0,total=0
  for(let i=0;i<a.length;i++){changed+=a[i]^b[i];total+=a[i]|b[i]}
  return changed/Math.max(1,total)
}
export async function sensitivity(r,sharp,{open=0,u=0}={}){
  const base=weights(r.sources.map(()=>1))
  const axes=[]
  for(let i=0;i<(base.length===2?1:3);i++){
    const masks=[]
    for(const v of [1,.75,.5,.25,0]){
      const state={mix:adjust(base,i,v),open,u}
      const {paper}=appearance(r,state)
      const svg='<svg xmlns="http://www.w3.org/2000/svg" width="286" height="167" viewBox="0 0 1100 640"><rect width="1100" height="640" fill="'+paper+'"/>'+scene(r,state)+'</svg>'
      const safe=svg.replaceAll('font-family="Display"','font-family="serif"').replaceAll('font-family="Book"','font-family="serif"')
      const pixels=await sharp(Buffer.from(safe)).ensureAlpha().raw().toBuffer()
      masks.push(foreground(pixels,paper))
    }
    axes.push({source:r.sources[i],quarters:masks.slice(1).map((b,i)=>difference(masks[i],b)),ends:difference(masks[0],masks[4])})
  }
  return axes
}
export function weakAxis(axes){
  return axes.find(a=>a.ends<.3||a.quarters.some(x=>x<.1))
}

// Full-bleed artwork often has no exposed paper. Compare boundaries in the
// rendered frames, including cropped photographs, instead of a paper mask.
export async function boundaryChange(shots,sharp,source){
  const w=275,h=160,masks=[]
  for(const shot of shots.slice(0,5)){
    const png=Buffer.isBuffer(shot)?shot:Buffer.from(shot.url.split(',')[1],'base64')
    const data=await sharp(png).resize(w,h).greyscale().raw().toBuffer()
    const mask=new Uint8Array(w*h)
    for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){
      const k=y*w+x
      mask[k]=+(Math.abs(data[k]-data[k+1])+Math.abs(data[k]-data[k+w])>36)
    }
    masks.push(mask)
  }
  return [{source,quarters:masks.slice(1).map((v,i)=>difference(v,masks[i])),ends:difference(masks[0],masks[4])}]
}
