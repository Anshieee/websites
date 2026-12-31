import {generate,root,evidence} from './pipeline.mjs'
import {sensitivity,boundaryChange} from './footprint.mjs'
import {scene,appearance,key} from '../dist/vision/core.mjs'
import {readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
let browser,page
async function render(recipe,states){
  if(!browser){
    const {chromium}=await import('playwright')
    browser=await chromium.launch()
    page=await browser.newPage()
    await page.goto(pathToFileURL(join(root,'proof.html')).href)
  }
  const images=[]
  for(const state of states){
    await page.setViewportSize(state.phone?{width:390,height:360}:{width:825,height:480})
    await page.evaluate(async({svg,paper})=>{
      document.body.style.background=paper
      document.querySelector('svg').innerHTML=svg
      await document.fonts.ready
      await Promise.all([...document.querySelectorAll('svg image')].map(img=>{
        const bitmap=new Image()
        bitmap.src=img.getAttribute('href')
        return bitmap.decode()
      }))
    },{svg:scene(recipe,state),paper:appearance(recipe,state).paper})
    const png=await page.screenshot()
    images.push({label:'Rendered state '+JSON.stringify(state),url:'data:image/png;base64,'+png.toString('base64')})
  }
  return images
}
const args=process.argv.slice(2),ids=args.filter(x=>!x.startsWith('--'))
try{
  if(args.includes('--inspect')){
    const {sources,digest}=await evidence(ids)
    console.log({digest,sources:sources.map(s=>[s.id,s.frames.length])})
  }else{
    const free=ids.length===2&&!args.includes('--legacy')
    const result=await generate(ids,{free,render,measureRendered:free?async (shots,r)=>boundaryChange(shots,(await import('sharp')).default,r.sources[0]):undefined,measure:free?undefined:async r=>sensitivity(r,(await import('sharp')).default),force:args.includes('--new')})
    console.log(result.cached?'Reused':'Reviewed',result.recipe.title,result.digest)
    await writeFile(key(ids)+'.recipe.json',JSON.stringify(result.recipe,null,2))
    if(args.includes('--install')){
      const folder=free?'run02':'recipes'
      const path=join(root,folder,'index.json'),index=JSON.parse(await readFile(path))
      const {title,sources}=result.recipe,id=key(ids)
      await writeFile(join(root,folder,id+'.json'),JSON.stringify(result.recipe))
      await writeFile(path,JSON.stringify([{id,title,sources,reviewed:true},...index.filter(x=>x.id!==id)],null,2))
    }
  }
}catch(e){console.error(e.message);process.exitCode=1}finally{await browser?.close()}
