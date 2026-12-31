const ts=require(process.cwd()+'/node_modules/typescript'),fs=require('fs'),assert=require('assert/strict'),modules={'./catalogue.json':JSON.parse(fs.readFileSync('app/catalogue.json','utf8'))}
for(const f of ["traits","recipe","curves","score","pairs","direction","analyse","design","model"]){const code=ts.transpileModule(fs.readFileSync('app/'+f+'.ts','utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText;new Function('exports','require',code)(modules['./'+f]={},k=>modules[k]||require(k))}
const {mixDesign,designMarkdown,validateMix,contrast,artworks,layouts,screens,limits}=modules['./design']
const {clean}=modules['./model']
const items=modules['./catalogue.json']
const {related,matchPalette}=modules['./traits']
const make=(group,mix={})=>({id:'test',title:'',goal:'',requirements:'',takes:group.map(s=>({id:s.id,role:s.topic,notes:s.use})),mix})
const {scores,checkAnalysis,estimate}=modules['./score']
const {randomStack,validLayer}=modules['./recipe']
const {inspectPixels,inspectPage}=modules['./analyse']
function check(p){
 const d=mixDesign(p,items)
 assert(d.layers.every(validLayer),'invalid generated layer '+d.title)
 assert(d.ratio>=4.5 || p.mix.ink)
 const md=designMarkdown(p,d)
 assert(!/NaN|undefined|Infinity/.test(md),'bad export '+d.title)
 if(d.adaptive)assert(md.includes('## Source composition'))
 return d
}
const cleanProject=p=>clean({items,projects:[p],active:p.id})
const {randomDrawing,mutate,pathsFor,styles,validDrawing}=modules['./curves']
const apart=([x,y,w,h],[X,Y,W,H])=>x+w<=X||X+W<=x||y+h<=Y||Y+H<=y
function checkBlend(d){
 assert.equal(d.medium,'Curves')
 assert(d.drawings.length&&d.drawings.every(validDrawing))
 assert(d.fused)
 const {title,caption,art}=d.composition
 assert(apart(title,art)&&apart(caption,art)&&apart(title,caption))
}
const trio=['r37','r2','r9'].map(id=>items.find(s=>s.id===id))
const initial=check(make(trio))
checkBlend(initial)
assert.equal(initial.title,'Still Hours')
assert.equal(check(make(trio,{medium:'Print'})).medium,'Print')
checkBlend(check(make(trio,{medium:'Source'})))
for(const frame of modules['./score'].frames)for(let split=28;split<=66;split++){
 const d=check(make(trio,{frame,split}))
 assert.equal(d.frame.side,frame)
 assert.equal(d.direction.mid,initial.direction.mid)
 assert.equal(d.direction.body,initial.direction.body)
 assert.equal(d.division,split)
 checkBlend(d)
}
for(const site of trio){
 const d=check(make(trio,{weights:Object.fromEntries(trio.map(s=>[s.id,s===site?80:10]))}))
 assert.notDeepEqual(initial.drawings,d.drawings)
 checkBlend(d)
}
for(const [gallery,name] of Object.entries(modules['./direction'].sequences)){
 const p=make(trio,{gallery})
 const d=check(p)
 assert.equal(d.direction.body,gallery)
 assert(designMarkdown(p,d).includes(modules['./direction'].behaviours[gallery]),name)
 cleanProject(p)
}
const drawings=styles.map(style=>({...randomDrawing(),style}))
for(const drawing of drawings){
 const changed=mutate(drawing,91)
 assert(validDrawing(changed))
 assert.deepEqual(changed.a,drawing.a)
 assert.deepEqual(changed.b,drawing.b)
 const paths=pathsFor(changed,82,8,17)
 assert(paths.length&&paths.every(d=>d.startsWith('M')&&!/NaN|Infinity|undefined/.test(d)))
 assert.deepEqual(paths,pathsFor(changed,82,8,17))
}
const custom=make(trio,{drawings,frame:'Below',split:41})
cleanProject(custom)
assert.deepEqual(check(JSON.parse(JSON.stringify(custom))).drawings,drawings)
assert(designMarkdown(custom,check(custom)).includes(JSON.stringify(drawings)))
assert.throws(()=>validateMix({drawings:[...drawings,...drawings]}))
assert.throws(()=>validateMix({drawings:[{...drawings[0],a:Array(49).fill([50,50])}]}))
const count=new Set()
for(const s of items){
 assert(scores[s.id])
 const d=check(make([s]))
 assert(checkAnalysis(estimate(s)),'estimate '+s.id)
 assert(d.isStudy&&d.solo)
 count.add(d.composition.signature)
 assert.deepEqual(d.composition.title,scores[s.id].title)
}
// Regression checks from the visual pass. Inspect the actual paths at rest
// and use a radial bound on rotating layers to cover the full turn.
const frameCounts={},rendered=new Set(),usedStyles=new Set(),seenDrawings=new Set()
function checkArtwork(d) {
 const key=JSON.stringify(d.drawings)
 rendered.add(JSON.stringify([d.bg,d.ink,d.accent,d.face,d.weight,d.title,d.frame,d.composition.title,d.composition.nav,key]))
 frameCounts[d.frame.side]=(frameCounts[d.frame.side]||0)+1
 if(seenDrawings.has(key))return
 seenDrawings.add(key)
 for(const layer of d.drawings){
  usedStyles.add(layer.style)
  const paths=pathsFor(layer,d.warp,d.drive,d.frequency)
  let extent=0
  for(const path of paths) {
   assert(!/NaN|Infinity|undefined/.test(path))
   const coords=path.match(/-?[0-9.]+/g).map(Number)
   for(let i=0;i<coords.length;i+=2){
    const x=coords[i]-500,y=coords[i+1]-500
    extent=Math.max(extent,layer.spin?Math.hypot(x,y):Math.max(Math.abs(x),Math.abs(y)))
   }
  }
  assert(extent>290&&extent+layer.stroke/20<468,'drawing bounds '+extent+' for '+d.sources.map(x=>x.site.id))
 }
}
const {duets}=modules['./pairs']
const {direct,stages,sequences}=modules['./direction']
const structures=new Set(),geometries=new Set()
for(const item of items){
 const index=Number(item.id.slice(1))
 const row=duets[index]
 assert(row&&row.length===48)
 for(const [i,code] of row.entries()){
  if(i===index-1)assert.equal(code,'---')
  else assert(code.length===3&&stages[code[0]]&&sequences[code[1]]&&stages[code[2]],item.id+' '+code)
 }
}
function exportSafeStudy(d,i){
 const note=modules['./direction'].describeStudy(d.sources[i])
 return !!note&&note.length>20
}
let pairs=0,samples=0
for(const a of items)for(const b of items)if(a!==b){
 const p=make([a,b])
 const equal=check(p)
 checkBlend(equal)
 checkArtwork(equal)
 const r=equal.direction
 assert(exportSafeStudy(equal,0)&&exportSafeStudy(equal,1))
 const i=+a.id.slice(1),j=+b.id.slice(1)
 assert.equal(r.mid,duets[i][j-1])
 assert.equal(r.counter,duets[j][i-1])
 assert.equal(r.body,r.mid[1])
 assert.equal(r.ending,r.counter[1])
 structures.add(r.mid+r.counter)
 geometries.add(JSON.stringify([r.boxes,r.art,r.echo,r.body,r.ending]))
 const exportText=designMarkdown(p,equal)
 assert(exportText.includes(r.name)&&exportText.includes(sequences[r.body]))
 for(const source of equal.sources)assert(exportText.includes(modules['./direction'].describeStudy(source)))
 let previous
 for(let n=1;n<100;n++){
  const q=direct(equal.sources,[(100-n)/100,n/100],{},equal.title,equal.scale,equal.leading)
  assert(q&&q.mid===r.mid&&sequences[q.body]&&sequences[q.ending])
  for(const b of [...q.boxes,q.art,q.echo])assert(b.every(Number.isFinite)&&b[2]>0&&b[3]>0)
  assert(q.art.some((v,k)=>v!==previous?.[k]),'stationary at '+i+' '+j+' '+n)
  previous=q.art
  samples++
 }
 for(const n of [25,75]){
  const side=mixDesign(make([a,b],{weights:{[a.id]:100-n,[b.id]:n}}),items).direction
  assert(side&&side.t===n/100)
  assert.notDeepEqual(side.boxes,r.boxes)
  assert.notDeepEqual(side.echo,r.echo)
  assert.equal(side.body,(n<50?r.first:r.last)[1])
 }
 assert(contrast(equal.bg,equal.accent)>=3.99)
 for(const w of [47,53]){
  const near=mixDesign(make([a,b],{weights:{[a.id]:w,[b.id]:100-w}}),items)
  checkBlend(near)
  assert.equal(equal.title,near.title)
  assert.equal(equal.face,near.face)
  assert.equal(equal.frame.side,near.frame.side)
  assert.equal(equal.drawings[0].style,near.drawings[0].style)
  assert.equal(equal.composition.nav,near.composition.nav)
  assert(contrast(equal.bg,near.bg)<1.5)
  assert.notEqual(near.shares[0],equal.shares[0])
 }
 assert(!equal.isStudy)
 assert(equal.composition.hybrid>.9)
 // Every source is exercised on the left and the right. An endpoint is
 // a generated composition with zero influence from its silent layer.
 for(const endpoint of [0,100]){
  const pos=n=>mixDesign(make([a,b],{weights:{[a.id]:100-n,[b.id]:n}}),items)
  const end=pos(endpoint),adjacent=pos(endpoint?99:1)
  assert(end.direction&&end.fused&&!end.isStudy&&end.solo)
  assert.equal(end.direction.t,endpoint/100)
  assert.equal(end.medium,'Curves')
  assert.equal(end.face,(endpoint?equal.sources[1]:equal.sources[0]).plan.face)
  for(const k of ['brand','title','statement','copy'])assert.equal(end[k],equal[k])
  for(const k of ['face','brand','title','treatment','medium'])assert.equal(end[k],adjacent[k])
  for(const k of ['nav','body','ending','field','titles','words'])assert.deepEqual(end.direction[k],adjacent.direction[k])
  for(const k of ['art','echo'])assert(end.direction[k].every((x,i)=>Math.abs(x-adjacent.direction[k][i])<.3))
  assert(!/NaN|undefined|Infinity/.test(designMarkdown(p,end)))
 }
 const mixed=make([a,b],{medium:'Vector',layers:randomStack(),weights:{[a.id]:24,[b.id]:76}})
 cleanProject(mixed);check(mixed)
 pairs++
}
assert.equal(structures.size,pairs,'duplicate directed pair')
assert.equal(geometries.size,pairs,'duplicate layout and reading sequence')
console.log({pairDirections:structures.size,geometries:geometries.size,samples})
assert.equal(rendered.size,pairs,'duplicate default visual configurations')
assert.equal(usedStyles.size,styles.length)
for(const side of modules['./score'].frames)assert(frameCounts[side]>pairs*.08)
const playdate=['r17','r46'].map(id=>items.find(s=>s.id===id))
assert(check(make(playdate)).tracking>=-20)
assert.equal(check(make(playdate,{tracking:-77})).tracking,-77)
assert.equal(check(make(playdate,{title:'My title'})).title,'My title')
console.log({frameCounts,designs:rendered.size,art:seenDrawings.size})
for(const art of artworks)for(const layout of layouts)for(const screen of screens){
 const p=make(items.slice(0,3),{art,layout,screen})
 const d=check(p);assert.equal(art,d.art);assert.equal(d.screen,screen);assert.equal(d.layout,layout);cleanProject(p)
}
for(const focus of trio){
 const designAt=share=>check(make(trio,{
  brand:'Transit',title:'One more turn',copy:'Explore the collection',statement:'Design in motion',
  weights:Object.fromEntries(trio.map(s=>[s.id,s===focus?share:(100-share)/2])),
  face:'Bodoni',treatment:'Duet',secondary:'Italic',drawings:[drawings[1]],gallery:'k',weight:660,
 }))
 const before=designAt(99),after=designAt(100)
 assert(after.direction.manualArt)
 assert.equal(after.direction.body,'k')
 assert.equal(after.font.weight,700)
 assert.equal(after.title,'One more turn')
 assert.equal(after.secondary,'Italic')
 for(const key of ['title','brand','copy','statement','medium','face','treatment','drawings']){
  assert.deepEqual(after[key],before[key])
 }
}
const pix=new Uint8ClampedArray(180*116*4).fill(255)
for(let y=20;y<53;y++)for(let x=14;x<77;x++)if(x%10<6&&y%18>3)pix.fill(0,4*(180*y+x),4*(180*y+x)+3)
for(let y=10;y<95;y++)for(let x=90;x<172;x++)pix.fill(120,4*(180*y+x),4*(180*y+x)+3)
const img=inspectPixels(pix,180,116)
assert(checkAnalysis(img.analysis));assert.equal(img.analysis.align,'Left');assert(img.analysis.art[0]>=43)
const page=inspectPage({title:'Hello there',links:['Selected works'],css:'body{background:#fff;color:#222} h1{font-weight:800;text-align:center}header{border-bottom:1px solid}',rows:5,media:6,hasNav:true,video:false,breaks:0})
assert(checkAnalysis(page.analysis));assert.equal(page.analysis.nav,'Rule');assert.equal(page.analysis.align,'Centre')
for(const data of [page,img]){
 const site={...items[0],id:'custom',analysis:data.analysis}
 const p=make([site])
 clean({items:[site],projects:[p],active:p.id})
 const d=mixDesign(p,[site])
 assert.deepEqual(d.composition.art,data.analysis.art)
 assert.equal(d.composition.main.origin,data.analysis.via)
}
console.log({sources:count.size,pairs,manual:artworks.length*layouts.length*screens.length,pixels:img.analysis,page:page.analysis})
