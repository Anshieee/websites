import {inspectPage,Signals} from '../../analyse'
export const dynamic='force-dynamic'
const result=(value:unknown)=>Response.json(value,{headers:{'Cache-Control':'private, no-store'}})
// Only request bounded public HTTPS documents. Never send the visitor's
// headers, query, credentials or fragments. No subresource execution.
function target(raw:string){
 const url=new URL(raw)
 if(url.protocol!=='https:'||url.username||url.password||url.port||!/^([a-z0-9][a-z0-9-]{0,62}\.)+[a-z]{2,24}$/.test(url.hostname)||/\.(test|example|local|localhost|lan|arpa|home|invalid|internal|onion|private)$/.test(url.hostname))throw Error()
 url.search='';url.hash=''
 return url
}
async function read(url:URL,mime:string,signal:AbortSignal,redirect=true):Promise<{text:string,url:URL}>{
 const res=await fetch(url,{redirect:'manual',headers:{Accept:mime},credentials:'omit',signal})
 if(redirect&&res.status>=300&&res.status<400&&res.headers.has('location')){
  const next=target(new URL(res.headers.get('location')!,url).href)
  if(next.hostname.replace(/^www\./,'')!==url.hostname.replace(/^www\./,''))throw Error()
  return read(next,mime,signal,false)
 }
 if(!res.ok||!res.body||res.headers.get('content-type')?.split(';')[0].trim()!==mime)throw Error()
 let text='',left=300000
 const r=res.body.getReader(),decode=new TextDecoder()
 try{
  while(left>0){
   const {value,done}=await r.read()
   if(done)break
   text+=decode.decode(value.subarray(0,left),{stream:true});left-=value.byteLength
  }
 }finally{void r.cancel().catch(()=>{})}
 return {text:text+decode.decode(),url}
}
export async function POST(req:Request){
 if(req.headers.get('x-motif')!=='analyse'||req.headers.get('sec-fetch-site')==='cross-site'||Number(req.headers.get('content-length'))>2048)return new Response(null,{status:403})
 try{
  const raw=await req.text()
  if(raw.length>2048)throw Error()
  const page=target(raw),own=new URL(req.url)
  if(page.hostname===own.hostname)throw Error()
  const signal=AbortSignal.timeout(4500)
  const {text,url}=await read(page,'text/html',signal)
  const sample:Signals={title:'',css:'',links:[],hasNav:false,rows:0,media:0,breaks:0,video:false,mediaFirst:false}
  let sheet='',seen=false,link='',reading=false
  // Parse in the worker with the streaming platform HTML parser. Only
  // distilled layout traits, short labels and colour values leave it.
  const parser=new HTMLRewriter()
   .on('h1',{element(el){
    seen=true
    reading=!sample.title.trim()&&!el.hasAttribute('hidden')&&el.getAttribute('aria-hidden')!=='true'
    if(reading)sample.css+='h1{'+(el.getAttribute('style')||'')+'}'
   },text(t){if(reading&&sample.title.length<200)sample.title+=t.text.slice(0,200)}})
   .on('h1 br',{element(){if(reading){sample.title+=' ';sample.breaks++}}})
   .on('header,nav,[role="navigation"]',{element(){sample.hasNav=true}})
   .on('header a,nav a',{element(){link=''},text(t){
    if(sample.links.length<20&&link.length<35)link+=t.text
    if(t.lastInTextNode&&link.trim()&&sample.links.length<20)sample.links.push(link.trim().slice(0,32))
   }})
   .on('video,canvas,img',{element(el){if(!seen&&!sample.media)sample.mediaFirst=true;sample.media++;if(el.tagName!=='img')sample.video=true}})
   .on('section,article',{element(){sample.rows++}})
   .on('style',{text(t){sample.css+=t.text}})
   .on('body,main,header,section',{element(el){const inline=el.getAttribute('style');if(inline)sample.css+=el.tagName+'{'+inline+'}'}})
   .on('link[rel="stylesheet"]',{element(el){if(!sheet)sheet=el.getAttribute('href')||''}})
  await parser.transform(new Response(text, {headers:{'content-type':'text/html;charset=utf-8'}})).arrayBuffer()
  if(!sample.rows&&!sample.media&&!seen||/access denied|just a moment|verify you are human|forbidden/i.test(sample.title))throw Error()
  if(sheet)try{
   const css=target(new URL(sheet,url).href)
   if(css.origin===url.origin)sample.css+='\n'+(await read(css,'text/css',signal,false)).text
  }catch{}
  return result(inspectPage(sample))
 }catch{return result({analysis:null})}
}
