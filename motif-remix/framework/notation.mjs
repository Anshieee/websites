// Session notation. Resolve form, distribution and articulation independently.
// No site/pair lookups. Every emitted node is validated by the normal pipeline.
const plus=(...v)=>['+',...v], times=(...v)=>['*',...v], cos=v=>['cos',v],sin=v=>['sin',v]
const abs=v=>['abs',v],mod=(x,n)=>['mod',x,n], track=(a,m,b)=>['track','w1',a,m,b]
const focus=['max',0,['-',1,abs('d')]], reveal=times('open',focus)
const lin=(a,b)=>plus(a,times(b-a,'t')),even=cos(times(180,'i'))
const mark=(kind,x,y,w,h,fill='ink',extra={})=>({kind,x,y,w,h,fill,...extra})
const rect=(...v)=>mark('rect',...v),oval=(...v)=>mark('ellipse',...v)
const type=(text,x,y,size,font='mono',fill='ink',extra={})=>({kind:'type',x,y,text,size,font,fill,...extra})
const path=(path,fill,extra={})=>({kind:'path',path,fill,...extra})
const outline={stroke:'ink',sw:2}, cut={stroke:'paper',sw:2}
const alt=['ink','accent','ink','ink','accent'], folio=['ink','accent','ink','accent','accent','ink']
function material(form,n,word,font){
 const numbers=Array.from({length:n},(_,i)=>String(i+1).padStart(2,'0'))
 const wide=plus(40,times(38,'open'))
 const forms={
 folio:[rect(0,0,100,100,folio,{...cut,r:2}),rect(-41,0,1.6,97,'paper'),rect(0,-42,99,1,'paper'),rect(0,40,99,1,'paper'),type(word,8,0,Math.min(20,105/word.length),'book','paper',{rotate:90}),type(numbers,6,-32,9,'mono','paper'),oval(5,31,10,3,'paper')],
 pad:[rect(0,0,99,96,alt,{...cut,r:9}),rect(0,-12,80,57,'paper',{r:5}),type(numbers,0,3,41,'bold',alt),rect(-27,31,23,7,'paper'),rect(-27,31,7,22,'paper'),oval(17,33,11,11,'paper'),oval(33,27,11,11,'paper')],
 coupler:[rect(0,0,72,97,alt,{r:29,...cut}),oval(0,17,72,65,alt,cut),oval(0,17,wide,times(.89,wide),'paper'),oval(0,-21,72,56,alt,cut),oval(0,-21,36,28,'paper'),oval(0,-19,26,20,alt)],
 loop:[path('M -45 -2 C -4 0 0 -46 25 -46 C 55 -46 49 -9 25 -9 C -8 -9 -7 -44 -29 -44 C -53 -44 -52 -4 -26 -4 L 25 -4 C 57 -4 49 43 27 43 C -10 43 0 0 -34 0 C -57 0 -50 43 -30 43 Q -13 43 31 -45','none',{stroke:alt,sw:6}),path('M -3 -41 V 37 Q -3 49 -21 49 M -22 -41 H 11','none',{stroke:'ink',sw:3})],
 notch:[path('M-49 -50 H 49 V -18 H 12 V -32 H-12 V 7 H49 V50 H-49 V24 H -28 V4 H -49 Z',alt),rect(25,28,26,12,'paper')],
 strip:[rect(-33,0,23,100,alt),rect(-14,0,5,100),rect(1,0,12,100),rect(17,0,4,100),rect(33,0,16,100,alt),rect(0,23,100,17,'paper'),type(numbers,0,28,15)],
 fold:[path('M -49 -50 L 0 -35 L 49 -50 V 35 L 0 50 L -49 35 Z',alt,cut),path('M 0 -35 L 49 -50 V 35 L 0 50 Z','paper',{alpha:.44}),path('M -40 20 L 0 33 L 39 20 M -40 25 L 0 38 L 39 25','none',{stroke:'paper',sw:1.3})],
 cross:[path('M-17 -48 H17 V-17 H48 V17 H17 V48 H-17 V17 H-48 V-17 H-17 Z',alt,cut),oval(0,0,22,22,'paper'),oval(0,0,12,12,alt)],
 seal:[oval(0,0,98,98,'paper',{stroke:alt,sw:3}),oval(0,0,87,87,'paper',{stroke:alt,sw:1}),type(word.slice(0,1),-8,14,71,'serif',alt),type(word.slice(-1),11,23,62,'serif',alt),type(numbers,0,37,10)],
 ticket:[rect(0,0,98,98,'paper',outline),rect(0,-36,98,26,alt),type(numbers,0,18,44,'mono'),rect(0,26,86,1),rect(0,32,86,1),rect(0,38,86,1),oval(48,-16,12,12,'paper'),oval(-48,-16,12,12,'paper')]
 }
 if(!forms[form])throw Error('Unknown material '+form)
 return forms[form]
}
// All distributions share an index domain. Poses are [x,y,rotation,width,height].
function pose(layout,n){
 const phase=times(360/n,plus('i',times(-1,'u'))),a=plus(-90,phase)
 const angle=lin(202,338),q=lin(-57,57)
 const c=n===15?5:Math.ceil(Math.sqrt(n*2)),rows=Math.ceil(n/c),col=mod('i',c),row=times(1/c,plus('i',times(-1,col)))
 const cell=Math.min(880/c,430/rows)
 const angle2=plus(times(137.5,'i'),times(-12,'u')),z=lin(55,227)
 const rail=lin(115,985),bw=870/n,wave=plus(lin(0,360),times(-360/n,'u'))
 const styles={
 shelf:[rail,plus(350,times(-56,focus)),0,plus(.93*bw,times(bw*.47,focus)),plus(348,times(64,focus),times(23,even))],
 exploded:[plus(550,times(32,even),times(86,focus)),lin(130,510),-10,365,580/n],
 knot:[plus(550,times(z,cos(angle2),1.48)),plus(313,times(.86,z,sin(angle2))),angle2,181,177],
 weave:[plus(550,times(790/(c-1),plus(col,-(c-1)/2))),plus(320,times(397/(rows-1),plus(row,-(rows-1)/2))),0,cell*.85,cell*1.05],
 ledger:[plus(788,times(-88,focus)),lin(91,548),0,plus(415,times(111,focus)),405/n],
 drum:[lin(374,726),plus(320,times(19,cos(lin(0,360)))),0,323/n,plus(359,times(35,sin(lin(0,180))))],
 fan:[plus(550,times(359,sin(q))),plus(626,times(-329,cos(q))),q,1270/n,272],
 wheel:[plus(550,times(212,cos(a))),plus(320,times(212,sin(a))),phase,Math.min(145,1140/n),147],
 orbit:[plus(550,times(363,cos(a))),plus(320,times(153,sin(a))),times(-20,cos(a)),plus(76,times(33,sin(a))),plus(174,times(70,sin(a)))],
 vortex:[plus(550,times(lin(51,340),cos(plus(a,times(340,'t'))))),plus(320,times(lin(40,189),sin(plus(a,times(340,'t'))))),plus(phase,lin(0,340)),lin(45,183),lin(54,178)],
 stair:[rail,lin(484,155),0,bw*1.16,Math.min(195,1670/n)],
 arch:[plus(550,times(433,cos(angle))),plus(539,times(353,sin(angle))),plus(90,angle),880/n,184],
 wave:[rail,plus(322,times(116,sin(wave))),times(18,cos(wave)),bw*.93,plus(180,times(63,cos(wave)))],
 braid:[rail,plus(323,times(107,even,sin(wave))),times(37,even,cos(wave)),1350/n,162],
 tiles:[plus(550,times(cell*1.23,plus(col,-(c-1)/2))),plus(320,times(cell,plus(row,-(rows-1)/2))),times(45,plus(1,even)),cell*.89,cell*.89],
 concertina:[rail,plus(322,times(23,even),times(52,sin(wave))),times(7,even),bw*1.08,plus(315,times(74,cos(wave)))],
 split:[plus(550,times(even,plus(246,times(70,sin(wave))))),lin(123,517),times(-20,even),177,790/n]
 }
 if(!styles[layout])throw Error('Unknown distribution '+layout)
 return styles[layout]
}
const titles={shelf:[77,89,62],ledger:[68,510,117],exploded:[73,583,74],knot:[72,577,81],weave:[66,604,69],drum:[74,391,134],fan:[77,112,84],wheel:[550,351,70],orbit:[550,348,80],stair:[79,208,136],arch:[550,515,115],wave:[83,114,91],braid:[78,128,115],tiles:[76,602,74],concertina:[85,116,79],split:[550,348,64],vortex:[80,576,78]}
const rgb=s=>[0,2,4].map(i=>parseInt(s.slice(i,i+2),16))
const hex=(a,b,t)=>'#'+rgb(a).map((v,i)=>Math.round(v*(1-t)+rgb(b)[i]*t).toString(16).padStart(2,'0')).join('')
const actions={iris:'Open to expand the apertures.',hinge:'Open to pivot the leaves.',stretch:'Open to elongate the selection.',extract:'Open to lift the selected piece.'}
export function expand(ids,reply,observations){
 if(ids.length!==2)throw Error('Session notation expects pairs')
 const refs=ids.map(id=>observations[id]),[left,right]=refs
 return reply.map(([title,concept,layout,form,action,word])=>{
  const n=layout==='tiles'?15:layout==='braid'?16:Math.min(18,Math.round((left.count+right.count)/2)+(['vortex','orbit','wave'].includes(layout)?3:0))
  const palette=refs.map(({colors:[p,i,a]})=>({paper:'#'+p,ink:'#'+i,accent:'#'+a}))
  const [l,r]=refs.map(v=>v.colors)
  const paper=hex(l[0],r[0],.5),ink=hex(l[1],r[1],.48),accent=hex(l[2],r[2],.5)
  const input=['fan','wheel','orbit','vortex','arch'].includes(layout)?'turn':['split','stair','tiles'].includes(layout)?'vertical':'horizontal'
  const poses=[left.layout,layout,right.layout].map(k=>pose(k,n))
  const [x,y,rotate,w,h]=poses[0].map((_,i)=>track(...poses.map(p=>p[i])))
  const spread={iris:1.04,hinge:.91,stretch:.94,extract:.96}[action]
  const sx=times(.01,w,plus(1,times(.055,focus),times(action==='stretch'?.27:.11,reveal)))
  const sy=times(.01,h,plus(.94,times(.12,focus),times(action==='stretch'?.27:.08,reveal)))
  const mix=times(4,'w0','w1')
  const item={kind:'group',repeat:n,x:plus(x,times(6,'x',even),times(18,even,'w0')),y:plus(y,times(-9,focus),times(action==='extract'?-43:-7,reveal)),rotate:plus(rotate,times(action==='hinge'?32:action==='iris'?22:3,'open',even),times(2,focus)),sx,sy,children:[]}
  const layers=[left.form,form,right.form]
  for(const k of new Set(layers)){
   // Hand off one object at a time. Keep sharp contours during the transition.
   const progress=plus(times(2,'w1'),times(.31,cos(times(137,'i'))))
   const ramp=t=>['min',1,['max',0,times(12,plus(progress,-t+.042))]]
   const gains=[['-',1,ramp(.5)],['-',ramp(.5),ramp(1.5)],ramp(1.5)]
   const alpha=plus(0,...layers.flatMap((f,i)=>k===f?[gains[i]]:[]))
   item.children.push({kind:'group',alpha,children:material(k,n,word,left.font)})
  }
  item.children.push(oval(0,0,19,19,'accent',{alpha:focus,stroke:'paper',sw:3}))
  const factor=times(plus(1,times(spread-1,'open')),track(.82,['wheel','vortex','fan','orbit','tiles'].includes(layout)?.76:.83,.82))
  const nodes=[{kind:'group',x:550,y:357,sx:factor,sy:factor,children:[{kind:'group',x:-550,y:-320,children:[item]}]}]
  const centre=['wheel','orbit','arch','split'].includes(layout)
  const font=['loop','folio','seal'].includes(form)?'book':['pad','cross','notch'].includes(form)?'bold':'sans'
  const size=track(72,Math.min(titles[layout][2]*1.15,(centre?298:590)/word.length/.62),72)
  const baseX=plus(48,times(.296,word.length,size))
  const tx=centre?['mix',baseX,550,times(mix,mix,mix,mix,mix)]:baseX
  const ty=centre?['mix',83,titles[layout][1]+37,times(mix,mix,mix,mix,mix)]:plus(26,times(.75,size))
  // Knock out a slim margin when the heading crosses artwork.
  nodes.push(type(word,tx,ty,size,font,'ink',{stroke:'paper',sw:9}),type(word,tx,ty,size,font))
  nodes.push({kind:'group',repeat:n,alpha:focus,children:[type(Array.from({length:n},(_,i)=>String(i+1).padStart(2,'0')),1040,80,48,'mono','ink',{anchor:'end'})]})
  return {version:'motif.scene/2',title,concept,sources:ids,input,steps:n,...(input==='turn'?{pivot:[550,320,480]}:{}),nodes,paper,ink,accent,palette,motion:refs.map(({motion:[stride,settle]})=>({stride,settle})),
    gesture:input==='turn'?'Turn around the centre to select.':input==='vertical'?'Drag up or down to select.':'Drag sideways to select.',
    detail:'Drag to change the selection. Close to return.',
    roles:refs.map((v,i)=>({id:ids[i],observed:v.observed,use:'Move the '+v.form+' forms from the '+v.layout+' arrangement into a '+layout+' of '+form+' shapes.'}))}
 })
}
