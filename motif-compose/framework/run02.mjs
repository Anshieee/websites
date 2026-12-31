import {evidence,root,signature} from './pipeline.mjs'
import {boundaryChange,weakAxis} from './footprint.mjs'
import {validate,scene,appearance} from '../dist/vision/core.mjs'
import {readFileSync as read,readdirSync as ls,writeFileSync as write} from 'node:fs'
import {createRequire} from 'node:module'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
const data=fileURLToPath(new URL('./run02/',import.meta.url))
const json=file=>JSON.parse(read(join(data,file)))
const obs=json('observations.json'),index=[]
const dest=join(root,'run02'),proof=process.argv[2],filter=process.argv.slice(3)
const sharp=proof&&createRequire(import.meta.url)('sharp')
const fonts={Bold:'Space Grotesk',Sans:'DM Sans',Tight:'Inter Tight',Fine:'Instrument Serif',Tall:'Bebas Neue',Italic:'Cormorant Garamond',Display:'Cormorant Garamond',Book:'Lora',Block:'Barlow Condensed',Hand:'Caveat',Mono:'DM Mono',Fat:'Fraunces'}
const shots=[],structures=new Set(),metrics=[]
for(const file of ls(data).filter(f=>f.includes('+')&&f.endsWith('.json'))){
 const id=file.slice(0,-5),ids=id.split('+'),{sources,images,digest}=await evidence(ids)
 const [title,concept,input,steps,gesture,detail,paper,ink,accent,uses,layers]=json(file)
 const r={version:'motif.scene/3',title,concept,sources:ids,input,steps,gesture,detail,paper,ink,accent,layers,
   roles:ids.map((id,i)=>({id,observed:obs[id].observed,use:uses[i]})),
   palette:ids.map(id=>{const [paper,ink,accent]=obs[id].colors.map(c=>'#'+c);return {paper,ink,accent}}),
   motion:ids.map(id=>({stride:obs[id].motion[0],settle:obs[id].motion[1]}))}
 if(input==='turn')r.pivot=[550,320,535]
 try{validate(r,ids)}catch(e){console.log(id);throw e}
 const assets=new Map(sources.flatMap(s=>s.frames.map(({view})=>[JSON.parse(read(join(root,'sources.json'))).find(c=>c.id===s.id).frames.find(f=>f.view===view).file,images.find(f=>f.label===s.id+' — '+view).url])))
 for(const path of JSON.stringify(layers).matchAll(/"([^"]+\.jpg)"/g))if(!assets.has(path[1]))throw Error(id+' invalid asset '+path[1])
 if(structures.has(signature(r)))throw Error('Duplicate composition '+id)
 structures.add(signature(r))
 write(join(dest,file),JSON.stringify(r))
 index.push({id,title,sources:ids,digest})
 if(!proof||filter.length&&!filter.includes(id))continue
 const svg=async(b,u=0,open=0,w=550)=>{
   const h=Math.round(w*640/1100),s={mix:[1-b,b],u,open}
   const content=scene(r,s).replace(/href="\.\/evidence\/(.*?)"/g,(_,f)=>'xlink:href="'+assets.get(f)+'"').replace(/font-family="(\w+)"/g,(_,f)=>'font-family="'+(process.env.MOTIF_PROOF_FONTS?'V'+f:fonts[f])+'"'+(f==='Italic'?' font-style="italic"':'')+(['Block','Fat','Bold','Hand'].includes(f)?' font-weight="bold"':''))
   return sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+w+'" height="'+h+'" viewBox="0 0 1100 640"><rect width="1100" height="640" fill="'+appearance(r,s).paper+'"/>'+content+'</svg>')).png().toBuffer()
 }
 const shot=await svg(.5,0,0,880)
 write(join(proof,id+'.png'),shot)
 shots.push(shot)
 let parts=[]
 for(const [i,b] of [0,.25,.5,.75,1,.5].entries())parts.push({input:await svg(b,i===5?1:0,+(i===5),430),left:i%3*433,top:Math.floor(i/3)*254})
 await sharp({create:{width:1299,height:508,channels:3,background:'#777'}}).composite(parts).png().toFile(join(proof,id+'-rail.png'))
 const diff=await boundaryChange(parts.map(s=>s.input),sharp,id)
 metrics.push(...diff)
 console.log(id,weakAxis(diff)?'CHECK':'OK',...diff[0].quarters.map(x=>x.toFixed(2)))
}
write(join(dest,'index.json'),JSON.stringify(index,null,2))
if(proof)write(join(proof,'metrics.json'),JSON.stringify(metrics,null,2))
if(proof&&shots.length===15)await sharp({create:{width:1569,height:1530,channels:3,background:'#666'}}).composite(await Promise.all(shots.map(async(input,i)=>({input:await sharp(input).resize(520).png().toBuffer(),left:i%3*523,top:Math.floor(i/3)*306})))).png().toFile(join(proof,'sheet.png'))
