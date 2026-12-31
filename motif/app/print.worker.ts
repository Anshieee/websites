import {photo,printer,type PrintJob} from './printing'

// The worker owns decoded images only for the current selection. The sender
// keeps at most one pending job, even during a long, continuous drag.
const images=new Map<string,ImageBitmap>()
const make=()=>new OffscreenCanvas(1,1).getContext('2d',{willReadFrequently:true})!
const print=printer(make),output=make()
self.onmessage=async({data}:{data:PrintJob})=>{
 const {d,w,h,key,recipe}=data
 try{
  const urls=new Set(d.sources.map(photo).filter(Boolean))
  for(const [src,img] of images)if(!urls.has(src)){img.close();images.delete(src)}
  if(d.photoMix)await Promise.all(Array.from(urls,async src=>{
   if(images.has(src))return
   const response=await fetch(new URL(src,self.location.origin))
   if(!response.ok)throw Error('Picture unavailable')
   images.set(src,await createImageBitmap(await response.blob()))
  }))
  print(output,d,w,h,images,key)
  const bitmap=output.canvas.transferToImageBitmap()
  self.postMessage({bitmap,recipe}, {transfer:[bitmap]})
 }catch{self.postMessage({failed:true})}
}
