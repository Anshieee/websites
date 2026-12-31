import {env} from 'cloudflare:workers'
export const dynamic='force-dynamic'
function root(req:Request){
 const uid=req.headers.get('oai-authenticated-user-id')
 return uid?'collections/'+encodeURIComponent(uid)+'/images/':''
}
const store=()=>(env as unknown as {BUCKET:R2Bucket}).BUCKET
export async function POST(req:Request){
 const path=root(req)
 if(!path||req.headers.get('x-motif')!=='save'||req.headers.get('sec-fetch-site')==='cross-site')return new Response(null,{status:403})
 if(Number(req.headers.get('content-length'))>9e6)return new Response(null,{status:413})
 const b=new Uint8Array(await req.arrayBuffer())
 if(!b.length||b.length>9e6)return new Response(null,{status:413})
 const mime=b[0]===0xff&&b[1]===0xd8?'image/jpeg':b[0]===137&&b[1]===80&&b[2]===78&&b[3]===71?'image/png':String.fromCharCode(...b.slice(8,12))==='WEBP'?'image/webp':''
 if(!mime)return new Response(null,{status:415})
 const id=crypto.randomUUID()
 await store().put(path+id,b,{httpMetadata:{contentType:mime}})
 return Response.json({cover:'/api/image?id='+id},{headers:{'Cache-Control':'no-store'}})
}
export async function GET(req:Request){
 const path=root(req),id=new URL(req.url).searchParams.get('id')||''
 if(!path||!/^[0-9a-f-]{36}$/.test(id))return new Response(null,{status:404})
 const im=await store().get(path+id)
 return im?new Response(im.body,{headers:{'Content-Type':im.httpMetadata?.contentType||'application/octet-stream','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}}):new Response(null,{status:404})
}
