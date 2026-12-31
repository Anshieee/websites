import {createRequire} from 'node:module'
import fs from 'node:fs'
import {join} from 'node:path'
import {root} from './pipeline.mjs'
import {render,stops} from '../dist/vision/score.mjs'
const sharp=createRequire(import.meta.url)('sharp'),out=process.argv[2],filter=process.argv.slice(3)
const get=name=>JSON.parse(fs.readFileSync(join(root,'run03',name+'.json')))
const files=new Map()
const photo=name=>{
 if(!files.has(name))files.set(name,fs.readFileSync(join(root,'evidence',name)).toString('base64'))
 return 'xlink:href="data:image/jpeg;base64,'+files.get(name)+'"'
}
const image=async(r,b,w,state={})=>{
 const svg=render(r,b,state).replace(/href="\.\/evidence\/(.*?)"/g,(_,f)=>photo(f)).replace(/font-family="(\w+)"/g,(_,f)=>'font-family="V'+f+'"'+(f==='Italic'?' font-style="italic"':'')+(['Block','Fat','Bold','Hand'].includes(f)?' font-weight="bold"':''))
 return sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+w+'" height="'+Math.round(w*640/1100)+'" viewBox="0 0 1100 640">'+svg+'</svg>')).png().toBuffer()
}
const sheet=async(parts,n,w,h)=>sharp({create:{width:(w+3)*n-3,height:(h+3)*Math.ceil(parts.length/n)-3,channels:3,background:'#93928c'}}).composite(parts.map((input,i)=>({input,top:Math.floor(i/n)*(h+3),left:i%n*(w+3)}))).png().toBuffer()
const rows=[]
for(const {id} of get('index')){
 if(filter.length&&!filter.includes(id))continue
 const r=get(id+'.score'),imgs=[]
 for(const b of stops)imgs.push(await image(r,b,330))
 const row=await sheet(imgs,5,330,192)
 fs.writeFileSync(join(out,id+'.png'),row)
 fs.writeFileSync(join(out,id+'-detail.png'),await sheet([await image(r,.5,550),await image(r,.62,550,{u:1,x:.5,open:1}),await image(r,.75,550)],3,550,320))
 rows.push(row)
}
fs.writeFileSync(join(out,'sheet.png'),await sheet(rows,1,1662,192))
