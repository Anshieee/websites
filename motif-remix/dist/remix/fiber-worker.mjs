import {silk} from './silk.mjs'
const canvas=new OffscreenCanvas(1,1)
onmessage=({data})=>{
 const {p,n,turn,time,dimensions}=data
 silk(canvas,p,n,turn,time,false,dimensions)
 const image=canvas.transferToImageBitmap()
 postMessage(image,[image])
}
