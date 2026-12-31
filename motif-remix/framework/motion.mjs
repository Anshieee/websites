// The compiler emits portable scene expressions. Playback has no pair-specific branches.
const sources={
  press:['#f1efdf','#242821','#a6412e',1.34,.19,'Bindings, paper and the selected edition take over the page.'],
  play:['#ffd350','#191b20','#f7ae16',.59,.39,'Enlarge the hand controls, compact the content and shorten each turn.'],
  zeitler:['#cda984','#2e1914','#6e432f',1.69,.14,'Step the reading axis and let a large serif carry the hierarchy.'],
  lusion:['#171821','#f5f5ff','#284af4',.82,.17,'Release the structure into a field of cobalt parts in perspective.'],
  grids:['#f7f7f3','#171714','#191917',.76,.42,'Align the components to a measured black and white index.'],
  silencio:['#e8e8e7','#17181b','#303036',1.22,.23,'Condense the composition into a paper roll with a typographic rhythm.'],
  watch:['#112420','#f1d9ad','#cea666',1.83,.28,'Move the pieces onto a precision dial with brass graduations.']
}
const a=(...v)=>['+',...v],m=(...v)=>['*',...v],sin=v=>['sin',v],cos=v=>['cos',v]
const mix=(v,l,h)=>['mix',l,h,v],p=(l,c,r)=>['track','w1',l,c,r],q=(lo,mid,hi)=>['track','w0',hi,mid,lo]
const I='i',U='u',D='d',A='w0',B='w1',C='w2',O='open',shut=a(1,m(-1,O)),dist=['abs',D],f=['max',0,a(1,m(-1,dist))]
const gold='#d6ae73',blue='#2446ec',dark='#161719',yellow='#ffca2d',milk='#f7f2df',ivory='#fcfbf7'
const box=(x,y,w,h,fill,r=0,extra={})=>({kind:'rect',x,y,w,h,fill,r,...extra})
const disc=(x,y,w,h,fill,extra={})=>({kind:'ellipse',x,y,w,h,fill,...extra})
const type=(x,y,text,size,fill,font='sans',extra={})=>({kind:'type',x,y,text,size,fill,font,...extra})
const group=(x,y,children,extra={})=>({kind:'group',x,y,children,...extra})
const rep=(repeat,x,y,children,extra={})=>group(x,y,children,{repeat,...extra})
const scale=s=>({sx:s,sy:s})
const centered=(children,x,y,s,opts={})=>group(x,y,[group(-550,-320,children)],{...scale(s),...opts})
const band=(n,d,w,h,c,angle=0)=>rep(n,0,0,[box(0,d,w,h,c)],{rotate:a(m(I,360/n),angle)})
const ink='ink',line=(x,y,w,h,c,sw)=>disc(x,y,w,h,'none',{stroke:c,sw})
const ease=(v,start,end)=>['max',0,['min',1,m(a(v,-start),1/(end-start))]]
const side=['min',1,['max',-1,D]]
function tune(r,what){r.roles.forEach((role,i)=>role.use=what[i])}

export function choreograph(r){
  const n=r.nodes
  r.palette=r.sources.map(id=>{const [paper,ink,accent]=sources[id];return {paper,ink,accent}})
  r.motion=r.sources.map(id=>{const [,,,stride,settle]=sources[id];return {stride,settle}})
  r.roles.forEach(role=>{role.use=sources[role.id][5]+' '+role.use})
  const tag=r.sources.join(' ')
  switch(tag){
  case 'press play':{
    const [,shelf,binding,device,title,meta]=n
    const cx=p(552,501,453),cy=p(364,345,327),sc=p(1.12,.955,.57)
    const dx=p(1033,952,890),dy=p(498,340,320),size=q(0,.93,1.32)
    binding.x=cx;binding.y=cy;binding.sx=m(sc,a(1,m(-.17,O)));binding.sy=m(sc,p(.89,.95,.98))
    const books=binding.children[0]
    books.x=a(m(p(48,44,40),D),m(side,a(p(94,82,89),m(78,O))))
    books.y=a(books.y,m(-4,dist,B))
    books.rotate=m(D,p(0,0,2.7))
    for(const rail of n.slice(0,2)){
      rail.x=cx;rail.w=p(920,870,478);rail.y=a(cy,m(binding.sy,rail===shelf?187:193))
    }
    Object.assign(device,{x:dx,y:dy,...scale(size)})
    r.handle=[dx,a(dy,m(34,size)),m(120,size)]
    Object.assign(title,{x:p(56,85,128),y:p(71,76,108),size:p(47,40,44),fill:ink})
    Object.assign(meta,{alpha:p(1,1,0)})
    n.unshift(box(550,320,p(900,900,1050),p(450,543,560),'#6e3981',45,{alpha:p(0,0,1)}),
      box(550,320,p(860,850,1010),p(390,497,520),yellow,38,{alpha:p(0,0,1)}),
      box(446,328,p(930,754,563),p(477,380,335),dark,19,{alpha:p(0,0,1)}))
    n.push(type(453,533,'SELECT AN EDITION',19,dark,'mono',{alpha:ease(B,.82,.98)}))
    tune(r,['Open the shelf from edge to edge. Pull the selected binding forward and slow the drag.','Shrink the library into a handheld screen. Enlarge the crank and move faster between editions.'])
    break
  }
  case 'press watch':{
    const [dial,num,caption]=n
    const [rim,ticks,items,hub,hand]=dial.children
    r.paper='#19312b';r.ink=gold
    const radius=a(p(0,204,215),m(p(0,-46,-51),O)),theta=m(30,D)
    const lift=m(f,a(p(-29,0,0),m(-48,O,A)))
    items.children=items.children[0].children
    items.x=a(m(q(70,0,0),D),m(radius,sin(theta)))
    items.y=a(lift,m(-1,radius,cos(theta)))
    items.rotate=m(theta,p(0,1,1))
    const [book,id]=items.children
    Object.assign(book,{w:p(67,53,14),h:a(p(334,88,44),m(f,p(60,24,16))),r:p(4,3,1)})
    Object.assign(id,{y:p(119,6,-43),fill:gold,alpha:ease(B,.23,.42)})
    items.children.push(type(0,-23,['History','Letters','Time','Studies','Form','Editions','Life','Theory','Objects','Systems','Nature','Design'],22,ivory,'book',{rotate:-90,alpha:ease(A,.7,1)}))
    for(const item of [rim,ticks,hub,hand])item.alpha=p(0,1,1)
    Object.assign(hub,scale(p(.34,1,1.52)))
    Object.assign(hand,scale(p(.32,1,1.72)))
    Object.assign(num,{x:109,y:94,fill:ink});caption.fill=ink
    n.unshift(group(550,320,[band(60,163,2,16,gold,m(-30,U)),line(0,0,358,358,gold,1),line(0,0,379,379,gold,2)],{alpha:p(0,0,1)}))
    n.push(type(550,591,'The hours of a library',45,ink,'book',{alpha:p(1,0,0)}))
    break
  }
  case 'press watch play':{
    // Barycentric pose. Three independent corners plus an authored balanced pose.
    const tri=(x,y,z)=>a(m(x,A),m(y,B),m(z,C))
    const [title,label,g1,g2,crank,...rest]=n
    r.palette[0].paper='#472f26';r.palette[2].paper='#302337'
    const dx=tri(455,209,264),dy=tri(357,383,345),ds=tri(1.19,.48,.79)
    const wheelX=tri(930,760,789),wheelY=tri(439,335,343),wheelS=tri(.45,1.98,.93)
    const k=tri(.24,.58,1.78)
    Object.assign(crank,{x:wheelX,y:wheelY,...scale(k)})
    Object.assign(g2,{x:wheelX,y:wheelY,...scale(wheelS)})
    Object.assign(g1,{x:tri(830,396,545),y:tri(381,227,235),...scale(tri(.45,1.28,.86))})
    r.handle=[wheelX,wheelY,m(139,k)]
    Object.assign(title,{size:tri(61,31,43),x:tri(71,66,56),y:tri(77,84,91)})
    label.alpha=a(1,m(-1,B))
    const caption=rest.pop()
    Object.assign(caption,{x:wheelX,y:tri(552,620,599)})
    r.nodes=[title,label,group(wheelX,wheelY,[line(0,0,529,529,gold,1),band(60,254,2,14,gold)],{alpha:B,...scale(tri(.3,1,.68))}),
      g1,g2,centered(rest,a(dx,m(195,ds)),a(dy,m(-41,ds)),ds),crank,caption]
    tune(r,['Spread the bindings into a full-size press.','Make the escapement dominate and fit the feed into the margin.','Move the dial to the foreground and increase the winding speed.'])
    break
  }
  case 'play watch':{
    const [stack,crank]=n,layer=stack.children[0]
    stack.x=p(439,506,550);stack.rotate=q(0,-29,-61)
    stack.sx=p(1.39,1.04,.88);stack.sy=p(1.24,.6,.64)
    const gap=p(4,69,113)
    layer.y=m(a(I,-2),a(m(gap,a(1,m(-.74,O))),m(sin(m(36,U)),p(3,13,15))))
    layer.x=m(a(I,-2),p(0,9,53))
    layer.children[1].r=p(31,64,210)
    layer.children[0].r=p(31,64,210)
    layer.children[1].w=layer.children[0].w=p(405,401,312)
    layer.children.push(disc(0,0,286,286,'none',{stroke:gold,sw:2,alpha:B}))
    const size=p(1.46,.84,0)
    Object.assign(crank,{x:p(841,837,990),y:p(302,303,521),...scale(size)})
    r.handle=[crank.x,crank.y,m(137,size)]
    n.unshift(group(550,320,[band(60,270,2,16,gold),line(0,0,560,560,gold,1)],{alpha:p(0,0,1)}))
    n.push(type(68,78,'Exploded Time',35,ink,'bold',{anchor:'start'}))
    break
  }
  case 'lusion play':{
    const wheel=n[0], [points,crank]=wheel.children,rad=p(203,183,112)
    wheel.x=p(550,533,425);wheel.y=p(340,320,310)
    const angle=a(m(45,D),m(A,27,sin(m(135,D))))
    points.rotate=angle
    const tubes=points.children[0]
    tubes.y=m(-1,rad)
    const depth=m(p(1.02,.99,.70),a(1,m(.35,A,sin(m(45,D)))),a(1,m(-.26,O)))
    Object.assign(tubes,{...scale(depth),rotate:a(m(55,A,D),m(-28,O))})
    crank.x=p(0,0,438);crank.y=p(0,0,10);crank.alpha=ease(B,.05,.3);Object.assign(crank,scale(p(.41,1.34,1.25)))
    r.handle=[a(wheel.x,crank.x),a(wheel.y,crank.y),155]
    n.unshift(box(444,320,p(166,188,563),p(147,149,420),dark,28,{alpha:p(0,0,1)}))
    n.push(type(550,354,'Gyroscope',78,ivory,'bold',{alpha:ease(A,.76,.95)}))
    break
  }
  case 'press lusion':{
    const fan=n[0],[sheets,cap,hole]=fan.children
    fan.y=p(500,451,321);Object.assign(fan,scale(a(1,m(-.15,O),m(.06,B,O))))
    sheets.x=m(p(64,0,0),D)
    sheets.rotate=m(D,a(q(0,11,30),m(O,p(1,4,0))))
    const [board,title,print]=sheets.children
    board.w=p(66,193,88);board.h=p(362,343,126);board.r=p(4,6,44);board.alpha=p(1,1,.18)
    Object.assign(title,{rotate:p(-90,0,0),size:p(20,15,12),y:p(-175,-289,-213),alpha:ease(A,.39,.49)})
    Object.assign(print,{y:p(-36,-175,-206),w:p(28,88,117),h:p(28,88,89),sw:a(p(4,12,33),m(-10,O,B))})
    const cs=p(.01,1,1.44)
    Object.assign(cap,scale(cs));Object.assign(hole,scale(cs))
    n.push(type(550,85,'The Slipcase',52,ink,'book',{alpha:p(1,0,0)}))
    break
  }
  case 'zeitler lusion':{
    const panel=n[0],[sheet,letter,rule]=panel.children
    panel.x=a(p(477,140,550),m(I,p(53,117,0)),m(p(0,0,245),sin(a(180,m(45,I)))))
    panel.y=a(p(114,320,320),m(I,p(58,0,0)),m(p(0,82,0),sin(m(D,45))),m(p(0,0,202),cos(a(180,m(45,I)))))
    panel.rotate=m(a(p(0,2,5),m(4,O)),D)
    panel.sx=a(q(1,.87,.92),m(.12,cos(m(D,45))),m(-.26,sin(m(180,ease(B,.5,1)))))
    sheet.alpha=p(0,1,1);sheet.r=p(1,0,79);sheet.w=p(109,115,157);sheet.h=a(p(68,319,154),m(-96,sin(m(180,ease(B,.5,1)))))
    letter.size=a(p(91,113,72),m(11,f));letter.fill=ivory;letter.y=p(21,39,24);panel.children.push({...letter,fill:dark,alpha:ease(A,.83,.99)})
    rule.alpha=p(0,1,0)
    n.unshift(type(75,347,'Folded',97,dark,'serif',{anchor:'start',alpha:ease(A,.83,1)}))
    n.push(type(550,339,'LIGHT',59,ivory,'bold',{alpha:ease(B,.93,1)}))
    break
  }
  case 'zeitler press':{
    const row=n[0],[back,cover,words,id]=row.children
    const angle=p(0,0,-90),extent=a(p(1,1,.96),m(-.29,sin(m(180,ease(B,.5,1)))))
    row.x=a(m(p(49,20,0),a(I,-3)),m(f,O,p(-55,88,63)))
    row.y=m(a(I,-3),p(73,68,94))
    row.rotate=m(f,p(0,-2,0))
    row.sx=a(1,m(f,.065,B))
    for(const obj of [back,cover]){
      obj.w=p(451,625,362);obj.h=p(60,obj.h,87);obj.alpha=ease(B,0,.28)
    }
    Object.assign(words,{anchor:'middle',x:p(0,-17,0),size:a(p(48,36,25),m(4,f,A)),y:p(13,12,6)})
    Object.assign(id,{x:p(-256,-262,-142),y:6,alpha:ease(B,.14,.32)})
    row.children.push(type(0,13,words.text,words.size,dark,'serif',{alpha:ease(A,.75,.99)}))
    words.alpha=ease(B,.08,.24)
    r.nodes=[group(550,316,[row],{rotate:angle,...scale(extent)})]
    r.nodes.push(type(550,590,'Books in Residence',40,ink,'book',{alpha:ease(B,.83,1)}))
    break
  }
  case 'grids press':{
    const row=n[0],[outline,board,letter]=row.children
    row.x=mix(p(0,0,1),row.x,a(110,m(80,I)))
    row.y=a(mix(q(0,0,1),row.y,343),m(-30,B,f))
    row.sy=a(.88,m(.1,f),m(-.31,O,a(1,m(-1,f))))
    outline.alpha=ease(A,.26,.5)
    board.w=a(p(210,103,75),m(p(0,63,0),f),m(-30,sin(m(180,ease(B,.5,1)))));board.h=a(p(120,140,346),m(p(-95,0,40),f))
    letter.alpha=a(m(ease(A,.26,.49),ease(B,.11,.27)),ease(B,.87,1));letter.size=p(15,14,18)
    letter.rotate=a(-90,m(90,O,f,A))
    row.children.push(type(-84,-67,Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0')),14,dark,'mono',{alpha:p(1,0,0)}))
    n.push(type(71,76,'Library Plan',45,ink,'book',{anchor:'start',alpha:ease(B,.83,1)}))
    break
  }
  case 'silencio press':{
    const [wrap]=n,[boards,tape,lines]=wrap.children
    const half=p(116,180,236)
    boards.x=m(a(-1,m(2,I)),a(half,m(O,q(37,78,20))))
    boards.rotate=m(a(-1,m(2,I)),p(15,8,0))
    boards.children[0].w=p(162,327,469)
    boards.children[0].h=p(317,420,530)
    boards.children[1].w=p(152,292,426)
    boards.children[1].h=p(277,375,480)
    boards.alpha=p(0,1,1)
    tape.w=a(p(208,328,404),m(161,A,O));tape.x=p(0,0,236);tape.h=p(594,562,491)
    lines.x=tape.x;lines.y=m(D,p(61,57,48))
    lines.children[0].size=a(p(15,18,22),m(8,f),m(11,O,A,f))
    lines.children[1].w=p(188,247,336)
    n.unshift(type(a(206,m(-49,O)),335,'End',a(145,m(-28,O)),dark,'sans',{alpha:ease(A,.72,1)}),type(a(858,m(57,O)),335,'papers',a(119,m(-25,O)),dark,'sans',{alpha:ease(A,.72,1)}))
    n.push(type(310,296,'Endpapers',63,gold,'serif',{alpha:ease(B,.86,1)}),type(318,372,'Motif Editions',19,milk,'book',{alpha:p(0,0,1)}))
    break
  }
  case 'silencio play':{
    const [device,screen,score,crank]=n
    device.w=p(205,944,835);device.h=q(571,321,468);device.fill=ivory
    screen.w=p(179,684,479);screen.h=p(512,226,389);screen.x=p(550,470,418)
    screen.alpha=p(0,1,1);device.alpha=p(1,0,0)
    n.unshift(type(216,369,'Tape',154,dark,'sans',{alpha:ease(A,.78,1)}),type(876,369,'Loop',154,dark,'sans',{alpha:ease(A,.78,1)}),box(550,320,p(254,933,849),device.h,'#d59c19',40,{alpha:p(0,1,1)}),box(550,314,p(254,933,845),device.h,yellow,40,{alpha:p(0,1,1)}))
    score.x=a(screen.x,m(p(0,13.1,8.9),a(I,-23.5)))
    score.y=a(320,m(q(9.6,0,0),a(I,-23.5)))
    score.rotate=p(-90,0,0)
    const bar=score.children[0]
    bar.fill=ink;bar.w=p(3,5,5);bar.h=a(25,m(p(139,173,308),['abs',cos(m(D,p(15,15,7.5)))],a(.48,m(.52,O))))
    r.ink=milk;r.palette[1].ink=milk;screen.alpha=ease(B,.03,.24)
    const size=p(0,.89,1.53)
    Object.assign(crank,{x:p(705,922,808),y:p(533,311,316),...scale(size)})
    r.handle=[crank.x,crank.y,m(130,size)]
    n.push(type(805,524,'Tape Loop',26,dark,'bold',{alpha:ease(B,.88,1)}))
    break
  }
  case 'grids play':{
    const blocks=n[0],[cell,bar,dot]=blocks.children
    blocks.x=a(550,m(a(['mod',I,4],-1.5),p(239,153,108)))
    blocks.y=a(320,m(['-',m(.25,['-',I,['mod',I,4]]),1.5],q(126,121,107)))
    blocks.rotate=m(p(0,90,0),f);Object.assign(blocks,scale(a(1,m(-.41,f,['abs',sin(m(2,blocks.rotate))]))))
    cell.w=p(236,136,102);cell.h=p(117,112,101);cell.r=p(0,0,44)
    bar.w=a(p(163,63,30),m(p(24,44,12),O))
    bar.h=a(p(9,14,20),m(p(49,68,40),f))
    bar.fill=yellow
    n.unshift(box(550,320,p(990,672,510),511,'#dfa10d',44,{alpha:p(0,0,1)}))
    n.push(type(868,334,'A',60,dark,'bold',{alpha:p(0,0,1)}),type(233,334,'B',60,dark,'bold',{alpha:p(0,0,1)}))
    break
  }
  case 'zeitler play':{
    const [frame,screen,letters,crank,platen]=n
    const cx=p(758,480,426)
    for(const obj of [frame,screen,platen]){obj.x=cx;obj.alpha=p(0,1,1)}
    frame.w=p(264,577,651);frame.h=p(558,440,520)
    screen.w=p(237,504,564);screen.h=q(517,370,419)
    platen.y=a(p(60,109,71),m(60,O))
    letters.x=a(cx,m(I,p(35,0,0)),p(-186,0,0))
    letters.y=mix(ease(B,.17,.42),a(96,m(I,65),m(16,O)),a(p(346,383,417),m(D,p(0,40,36)),m(28,O)))
    const glyph=letters.children[0]
    glyph.size=a(60,m(28,f,A),m(152,ease(B,.27,.5)),m(83,ease(B,.5,1)))
    letters.children.push({...glyph,fill:dark,alpha:ease(A,.81,.96)})
    letters.alpha=a(f,m(ease(A,.65,.83),a(1,m(-1,f)),.85))
    const s=p(0,1,1.59)
    Object.assign(crank,{x:p(934,833,889),y:p(487,320,312),...scale(s)})
    r.handle=[crank.x,crank.y,m(132,s)]
    n.push(type(62,155,'Letterpress',78,dark,'serif',{anchor:'start',alpha:ease(A,.75,1)}),type(892,510,'TYPE CASE',18,dark,'mono',{alpha:p(0,0,1)}))
    break
  }
  case 'zeitler grids':{
    const row=n[0],[word,measure,num]=row.children
    row.y=a(p(119,125,115),m(I,p(79,80,88)))
    word.x=a(p(42,0,-47),m(p(57,24,0),I))
    word.size=a(q(70,50,21),m(f,p(11,20,13)))
    measure.w=a(p(37,298,479),m(p(72,110,203),f))
    measure.x=a(p(878,731,569),m(-27,O,f),m(58,sin(m(60,D)),B))
    measure.h=a(p(3,51,76),m(-14,O,B))
    num.alpha=ease(B,.25,.5);num.x=measure.x;num.y=p(-20,-12,-12)
    row.children.push(box(430,19,971,1,dark,0,{alpha:p(0,0,1)}))
    break
  }
  case 'zeitler silencio':{
    const sheet=n[0],[carbon,tape,lines,holes]=sheet.children
    sheet.rotate=a(p(0,-6,11),m(-3,O,A));sheet.x=p(482,530,655)
    carbon.x=a(p(80,17,14),m(p(225,182,18),O))
    carbon.w=p(356,503,265);carbon.alpha=p(0,1,1)
    tape.w=q(745,530,267);tape.alpha=p(0,1,1)
    holes.x=p(-339,-223,-113);holes.alpha=p(0,1,1)
    lines.x=m(p(45,0,0),D);lines.y=m(p(79,70,63),D)
    const [title,rule]=lines.children
    title.size=a(p(59,35,17),m(p(20,14,7),f))
    rule.w=p(576,413,190);rule.y=p(34,32,25)
    n.unshift(type(243,348,'Carbon',120,dark,'sans',{alpha:ease(B,.74,1)}),type(958,348,'Copies',73,dark,'sans',{alpha:ease(B,.89,1)}))
    break
  }
  case 'grids lusion':{
    const cells=n[0],[outline,tube,num]=cells.children
    const angle=m(30,D),axis=q(0,0,1)
    cells.x=mix(axis,cells.x,a(550,m(sin(angle),p(0,255,325))))
    cells.y=mix(axis,cells.y,a(320,m(cos(angle),p(0,161,156))))
    tube.rotate=a(m(p(0,56,168),shut,sin(angle)),m(p(0,0,31),D))
    const s=a(p(.88,.96,1.21),m(B,.46,cos(angle)),m(-.17,O))
    Object.assign(tube,scale(s))
    outline.alpha=ease(A,.26,.5);num.alpha=outline.alpha
    tube.children[0].fill=blue
    tube.children[0].r=p(0,32,40)
    tube.children[0].w=p(181,147,149)
    tube.children[0].h=p(102,68,76)
    tube.children.push(box(19,-18,184,102,dark,0,{alpha:p(1,0,0)}))
    cells.children.push(box(9,-5,a(130,m(-89,O,f)),a(p(12,2,1),m(46,f,A)),ivory,0,{alpha:p(1,0,0)}))
    n.push(type(550,338,'AXIS',78,ivory,'bold',{alpha:ease(B,.88,1)}))
    break
  }
  case 'silencio lusion':{
    const loops=n[0].children[0],[rim,word]=loops.children
    loops.x=m(a(q(0,62,154),m(18,O)),cos(m(40,D)),a(1,m(-.6,O)))
    loops.y=m(p(56,0,0),a(I,-4))
    loops.rotate=m(p(0,17,35),D,shut)
    rim.w=a(p(222,115,132),m(I,p(0,68,44)))
    rim.h=a(p(55,98,68),m(I,p(0,46,36)))
    rim.sw=p(3,7,17)
    word.size=a(13,m(f,5));word.y=a(p(7,-26,-14),m(I,p(0,-22,-15)))
    word.alpha=p(1,1,0)
    word.fill=ink;rim.stroke=ink
    r.ink=ivory;r.palette[1].ink=blue;rim.stroke=ivory;r.palette[0].ink=dark;word.fill=dark;word.alpha=ease(A,.78,1)
    n.unshift(type(204,358,'Paper',121,dark,'sans',{alpha:ease(A,.75,1)}),type(882,358,'Tunnel',112,dark,'sans',{alpha:ease(A,.75,1)}),box(550,320,249,557,ivory,0,{alpha:p(1,0,0)}))
    n.push(type(550,70,'TUNNEL',44,ivory,'bold',{alpha:ease(B,.8,1)}))
    break
  }
  case 'grids silencio':{
    const [title,rows]=n,[num,word,line,bar]=rows.children
    title.x=q(72,111,57);title.y=a(82,m(269,ease(B,.79,1)));title.size=a(62,m(52,ease(B,.78,1)))
    rows.x=a(p(233,300,570),m(51,sin(m(180,ease(B,.5,1)))));rows.y=a(p(133,171,112),m(I,p(48,41,46)))
    const offset=a(p(498,449,213),m(p(-12,57,25),O,f))
    bar.x=offset;bar.w=a(p(327,94,39),m(p(190,258,64),['abs',cos(m(36,D))]))
    bar.h=a(p(41,12,4),m(p(-25,20,13),f))
    line.w=p(324,395,255)
    line.x=p(-23,9,38)
    num.x=p(-163,-184,-81);word.x=p(-115,-141,-45)
    n.splice(1,0,box(640,320,480,548,ivory,0,{alpha:ease(B,.81,.94)}))
    break
  }
  default:throw Error('Missing movement score '+tag)
  }
  // A zero-radius rotary control should not hijack ordinary dragging.
  if(r.handle)delete r.pivot
}
