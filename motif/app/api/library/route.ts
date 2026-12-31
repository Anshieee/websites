import { env } from "cloudflare:workers"
import {clean,Lib} from "../../model"
export const dynamic="force-dynamic"
function reply(data:any,status=200){return Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}})}
const bucket=()=>(env as unknown as {BUCKET:R2Bucket}).BUCKET
function key(req:Request){
 const u=req.headers.get('oai-authenticated-user-id')
 return u ? "collections/"+encodeURIComponent(u)+"/atlas.json" : null
}
export async function GET(req:Request){
 const path=key(req)
 if(!path)return reply({device:true})
 const obj=await bucket().get(path)
 return reply({data:obj?await obj.json():null,revision:obj?.etag||""})
}
export async function PUT(req:Request){
 const path=key(req)
 if(!path)return reply({error:"Sign in to sync."},401)
 if(req.headers.get('sec-fetch-site')==='cross-site'||req.headers.get('x-motif')!=='save')return reply({error:"Invalid request."},403)
 if(Number(req.headers.get('content-length'))>22e6)return reply({error:"Library exceeds 22 MB."},413)
 const {data,revision}=await req.json() as any
 if(!data||!Array.isArray(data.items)||!Array.isArray(data.projects)||typeof revision!=='string')return reply({error:"Invalid data."},400)
 try{clean(data)}catch{return reply({error:'Invalid library.'},400)}
 const prev=await bucket().get(path)
 if((prev?.etag||'')!==revision)return reply({error:'This library changed on another device.'},409)
 const old:Lib|null=prev?await prev.json():null
 const json=JSON.stringify(data)
 if(new TextEncoder().encode(json).byteLength>22e6)return reply({error:"Library exceeds 22 MB. Remove a few images."},413)
 const result=await bucket().put(path,json,{onlyIf:revision?{etagMatches:revision}:{etagDoesNotMatch:'*'},httpMetadata:{contentType:"application/json"}})
 if(result&&old){
 const have=new Set((data as Lib).items.map(s=>s.cover))
 const removed=old.items.map(s=>s.cover).filter(v=>/^\/api\/image\?id=[0-9a-f-]{36}$/.test(v)&&!have.has(v))
 if(removed.length)await bucket().delete(removed.map(c=>path.replace('atlas.json','images/')+c.split('=')[1])).catch(()=>{})
 }
 return result?reply({revision:result.etag}):reply({error:"This library changed on another device."},409)
}
