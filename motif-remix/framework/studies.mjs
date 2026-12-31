import {choreograph} from './motion.mjs'
// Hand-authored reference compositions. These never impersonate a model response.
import {key,version,validate} from '../dist/vision/core.mjs'
import fs from 'node:fs'
const plus=(...v)=>['+',...v],mul=(...v)=>['*',...v],sin=v=>['sin',v],cos=v=>['cos',v],abs=v=>['abs',v]
const P=(base,amt,v='w0')=>plus(base,mul(amt,v))
const box=(x,y,w,h,fill,r=0,more={})=>({kind:'rect',x,y,w,h,fill,r,...more})
const disc=(x,y,w,h,fill,more={})=>({kind:'ellipse',x,y,w,h,fill,...more})
const type=(x,y,text,size,fill,font='sans',more={})=>({kind:'type',x,y,text,size,fill,font,...more})
const group=(x,y,children,more={})=>({kind:'group',x,y,children,...more})
const repeat=(repeat,x,y,children,more={})=>group(x,y,children,{repeat,...more})
const paper='#f4f0e7',ink='#1e201d',blue='#1f39ec',yellow='#ffca2d',red='#bc3624',black='#131416',white='#ffffff',none='none'
const A='w0',B='w1',C='w2',I='i',D='d',U='u',O='open',shut=P(1,-1,O),focus=['max',0,P(1,-1,abs(D))]
const theta=mul(30,D),ring=(n,r,kids,more={})=>repeat(n,0,0,[group(0,mul(-1,r),kids)],{rotate:mul(360/n,D),...more})
const titles=['The Shape of Time','On Colour','Ways of Seeing','Soft Machines','A Field Guide','After Images','Other Worlds','Form & Fiction','Living Systems','Day for Night','Small Hours','New Order']
const colors=['#322d28','#ece3cb','#bb4929','#192f41','#80856d','#d4ac5d','#335746','#c6bbaa','#862f22','#344366','#d8d8ca','#302f2b']
const inks=colors.map((_,i)=>[1,5,7,10].includes(i)?ink:paper)
const nums=Array.from({length:32},(_,i)=>String(i+1).padStart(2,'0'))
const seen={press:'A cover projects from tightly packed vertical book spines.',play:'The yellow console has a side crank and two round buttons.',zeitler:'A narrow serif index sits beside a small image on warm material.',grids:'An exposed list sits beneath interlocking black modules.',lusion:'Cobalt and pale cylinders overlap in a deep space.',silencio:'Light lettering surrounds a curling strip of printed matter.',watch:'A metal watch mechanism fills a close, dark frame.'}
const index=[]
function add(sources,title,concept,uses,input,gesture,detail,paper,ink,steps,nodes){
  sources=sources.split(' ')
  const id=key(sources),r=validate({version,sources,title,concept,roles:sources.map((id,i)=>({id,observed:seen[id],use:uses[i]})),input,gesture,detail,paper,ink,steps,nodes})
  if(id==='play+press')r.pivot=[945,360,134]
  if(id==='play+press+watch')r.pivot=[828,358,163]
  if(id==='play+zeitler')r.pivot=[825,320,140]
  choreograph(r)
  validate(r)
  fs.writeFileSync('dist/vision/recipes/'+id+'.json',JSON.stringify(r))
  index.push({id,title,sources})
}
function crank(x,y,scale=1){
  return group(x,y,[
    disc(1,6,136,136,'#ba7914'),disc(0,0,136,136,yellow),disc(0,0,111,111,'#d19517'),
    disc(0,3,100,100,'#ffda64'),disc(0,0,97,97,yellow),
    group(0,0,[box(0,-45,22,108,'#786e54',8),box(-3,-46,20,108,'#efece3',8),disc(0,0,17,17,ink),box(4,-99,47,28,'#ac6a14',11),box(1,-103,46,27,'#ffdd58',10)],{rotate:plus(36,mul(30,U),mul(80,O))})
  ],{sx:scale,sy:scale})
}
const shift=plus(mul(44,D),mul(['min',1,['max',-1,D]],P(82,74,O)))
const bookW=plus(42,mul(focus,P(168,160,O)))
const heights=plus(317,mul(31,sin(mul(I,71))),mul(44,focus),mul(18,A))
const books=repeat(12,shift,0,[
  box(4,6,bookW,heights,black,4,{alpha:.2}),
  box(0,0,bookW,heights,colors,4),box(4,0,P(-8,1,bookW),heights,white,4,{alpha:.065}),
  box(plus(6,mul(-.5,bookW)),0,3,heights,black,1,{alpha:.22}),
  box(plus(9,mul(-.5,bookW)),0,1,heights,white,0,{alpha:.26}),
  type(5,-14,titles,17,inks,'book',{rotate:-90,alpha:P(1,-1,focus)}),
  type(2,plus(-21,mul(.5,heights)),nums.slice(0,12),12,inks,'mono'),
  group(0,0,[
    type(0,-121,titles,20,inks,'book'),type(0,-95,'MOTIF   /   EDITIONS',9,inks,'mono'),
    repeat(26,0,18,[disc(0,0,148,plus(32,mul(2,I)),none,{stroke:inks,sw:1.1})],{rotate:plus(mul(I,7),mul(35,U),mul(85,O))}),
    type(0,132,'Objects of study',15,inks,'serif')
  ],{alpha:focus,sx:focus}),
  group(0,0,[box(0,0,340,335,paper,2),box(0,0,1,335,'#cec3ae'),type(-78,-108,'Chapter',24,ink,'serif'),type(-78,-65,nums.slice(0,12),43,ink,'book'),
    repeat(14,80,P(-115,17,I),[box(0,0,125,1.7,ink)]),type(-78,114,'Motif Press',15,ink,'book')],{sx:mul(O,focus),alpha:mul(O,focus)})
],{y:plus(180,mul(-.5,heights),mul(-20,focus))})
add('press play','Pocket Editions','A publisher’s catalogue becomes a hand-cranked reading machine.',
  ['Spread the bindings across the stage and pull the selected cover forward.','Wind the crank to move by one volume at a time.'],'turn','Turn the crank or drag across the books.','Open the selected binding into a two-page reader.','#e9e6da',ink,12,[
    box(550,527,935,9,'#d1ccbb',4),box(550,521,938,5,ink,2),
    group(plus(496,mul(20,A),mul(-29,O)),332,[books],{sx:plus(.91,mul(.21,A),mul(-.15,O))}),
    group(P(964,-36,B),340,[box(4,7,160,345,'#aa731e',24),box(0,0,160,345,yellow,24),box(0,-111,124,73,ink,10),
    type(0,-116,'play',23,paper,'bold'),type(0,-96,'press',23,paper,'bold'),crank(0,34,.85),disc(-35,133,27,27,ink),disc(35,133,27,27,ink),type(-35,137,'B',12,paper),type(35,137,'A',12,paper)],{sx:P(.6,.66,B),sy:P(.6,.66,B)}),
    type(85,85,'Pocket Editions',40,ink,'book',{anchor:'start'}),type(1012,82,'LIBRARY  /  12 VOL.',14,ink,'mono',{anchor:'end'})])
const gold='#e4c391',forest='#132721'
add('press watch','Hours in Print','A circular library keeps time in volumes.',
  ['Bind one book to each hour.','Set each index on a rotating mechanical bezel.'],'turn','Rotate the dial to choose an edition.','The bindings contract into the movement. The hand advances to the reading position.',forest,gold,12,[
    group(550,320,[disc(0,0,541,541,none,{stroke:gold}),ring(60,263,[box(0,0,1,11,gold)]),
      ring(12,plus(191,mul(A,30),mul(-48,O)),[box(0,0,P(34,38,A),P(65,46,B),colors,3,{stroke:gold}),type(0,6,nums.slice(0,12),17,inks,'book')]),
      disc(0,0,P(145,58,B),P(145,58,B),forest,{stroke:gold}),
      group(0,0,[box(0,-58,3,119,gold),disc(0,0,16,16,gold)],{rotate:plus(35,mul(-30,U),mul(175,O))})],{rotate:mul(-6,B)}),
    type(82,95,'XII',60,gold,'serif'),type(1016,565,'EDITIONS',17,gold,'mono',{anchor:'end'})])
const brass='#d3ad6f',deep='#202222'
function gear(x,y,size,direction){
  return group(x,y,[
    repeat(28,0,0,[box(0,-110,13,27,brass,2)],{rotate:mul(I,360/28)}),
    disc(0,0,211,211,brass),disc(0,0,186,186,deep),disc(0,0,164,164,none,{stroke:brass}),
    repeat(6,0,0,[box(0,-55,10,98,brass,4)],{rotate:mul(I,60)}),disc(0,0,51,51,brass),disc(0,0,27,27,deep)
  ],{sx:size,sy:size,rotate:plus(mul(U,direction),mul(B,22),mul(O,85))})
}
add('press watch play','Clockwork Press','A crank drives a pair of brass gears. Each turn feeds a new edition through the press.',
 ['Print the selected spine as an unfolded book jacket.','Mesh the brass escapement with the feed drum.','Advance the rollers with the yellow hand crank.'],
 'turn','Wind the crank to feed an edition through the press.','Unfold the printed jacket and turn to another edition.',deep,paper,12,[
   type(80,93,'Clockwork Press',44,brass,'book',{anchor:'start'}),type(1010,84,'MECHANICAL EDITIONS',15,gold,'mono',{anchor:'end'}),
   gear(650,247,P(.72,.14,B),-45),gear(828,358,P(1,.2,B),30),
   crank(828,358,P(.72,.54,C)),
   box(355,361,535,420,'#121414',20),box(355,361,524,410,none,16,{stroke:brass,sw:2}),
   repeat(12,355,plus(361,mul(74,D)),[
     box(0,0,P(430,42,A),70,colors,5),type(-179,6,nums.slice(0,12),16,inks,'mono'),type(27,10,titles,26,inks,'book'),
     group(0,0,[box(0,0,480,344,paper,3),box(-92,0,1,344,ink),box(-72,0,1,344,ink),
       type(-159,-104,'Vol.',29,ink,'serif'),type(-159,-34,nums.slice(0,12),64,ink,'book'),
       type(81,-110,titles,25,ink,'book'),repeat(21,81,15,[disc(0,0,195,87,none,{stroke:red,sw:2})],{rotate:mul(I,9)}),
       type(84,142,'CLOCKWORK PRESS',13,ink,'mono')],{sy:mul(focus,O),alpha:mul(focus,O)})
   ],{alpha:['min',1,['max',0,plus(2.5,mul(-1,abs(D)),mul(-2,O,P(1,-1,focus)))]]}),
   repeat(2,355,P(166,390,I),[box(0,0,549,32,brass,14),box(0,-7,531,4,gold,2)]),
   type(826,547,'WIND  /  RELEASE',16,brass,'mono')
 ])
add('play watch','Exploded Time','A console separates along the axis of the watch movement.',['Separate the yellow shell from its screen.','Reveal the pinions between the case and the back.'],'vertical','Drag vertically to separate the components.','Lock the gears into a single pocket instrument.',black,paper,10,[
  group(550,335,[repeat(5,0,mul(plus(I,-2),plus(65,mul(22,sin(mul(U,36))),mul(-58,O))),[
    box(0,9,405,312,'#565658',30),box(0,0,405,312,[yellow,'#988156','#c6b597','#262629',yellow],30),
    ring(18,93,[box(0,0,15,30,ink)],{rotate:plus(mul(20,I),mul(-36,U))}),
    disc(0,0,167,167,ink),disc(0,0,110,110,'#b3a076'),disc(0,0,53,53,ink)
  ])],{sx:P(.87,.42,A),sy:P(.42,.27,B),rotate:-29}),crank(817,325,.83)])
const cylinders=(color=blue)=>[box(18,-18,147,68,color,32),disc(70,-18,55,68,black,{alpha:.37}),disc(70,-18,26,35,black),box(-27,-35,64,6,white,4,{alpha:.27})]
add('lusion play','Gyroscope','A tactile controller orbits a loose assembly of coloured bearings.',['Float the hollow parts on separate axes.','Turn the controller to align their openings.'],'turn','Turn the assembly to follow a bearing.','The scattered parts close around the yellow controller.','#dedee6',ink,8,[
  group(550,320,[ring(8,P(197,-49,O),cylinders(),{rotate:plus(mul(45,D),mul(A,26,sin(mul(135,D))))}),crank(0,0,P(1,1,B))])])
add('press lusion','The Slipcase','Loose leaves revolve around a blue hollow core.',['Bind each page to a central gutter.','Use depth to separate coloured leaves.'],'horizontal','Drag to fan the leaves apart.','Spread the pages into an open fan.', '#d4d5e0',ink,12,[
  group(550,474,[repeat(12,0,0,[box(0,-164,P(120,104,A),328,colors,4,{stroke:paper}),type(0,-288,titles,15,inks,'book'),disc(0,-186,93,93,none,{stroke:inks,sw:12})],
  {rotate:mul(D,plus(8,mul(5,B),mul(6,O)))}),disc(0,0,128,128,blue),disc(0,0,67,67,black)])])
add('zeitler lusion','Folded Light','A serif masthead sits inside an architectural accordion.',['Set a stepped title on alternating folds.','Change the depth of each plane with a travelling wave.'],'horizontal','Drag to shift the fold.','Pull the planes apart to read the letterforms.','#25232a',paper,8,[
  repeat(8,P(138,117,I),plus(320,mul(P(28,61,B),sin(mul(D,45)))),[
    box(0,0,118,P(277,152,A),[blue,'#1324af']),type(0,40,[...'FOLDINGS'],120,paper,'serif'),box(-51,0,1,242,white,0,{alpha:.4})],
    {rotate:mul(11,O,D),sx:plus(.84,mul(.16,cos(mul(D,45))))})])
add('zeitler press','Books in Residence','A staircase of linen covers holds a serif reading list.',['Indent each line like the narrow index on the laptop.','Give each line the thickness of a bound volume.'],'vertical','Scroll through the stepped reading list.','Pull the indexed book out of the stack.','#c1a186',ink,7,[
  repeat(7,plus(455,mul(I,32,A),mul(focus,120,O)),P(120,66,I),[
    box(0,4,625,67,black,9),box(0,0,625,64,colors,8),type(-280,12,titles,35,inks,'serif',{anchor:'start'}),type(267,7,nums,18,inks,'mono')],
    {sx:plus(.9,mul(.17,B,focus)),rotate:mul(-3,focus)})])
add('grids press','Library Plan','A shelf becomes a floor plan of interlocking reading rooms.',['Treat each room as one cell in an exposed grid.','Expand the selected spine into a reading table.'],'horizontal','Move between the rooms.','Expand the selected room and rotate its title.',paper,ink,12,[
  repeat(12,plus(210,mul(['mod',I,4],225)),P(145,176,['*',.25,['-',I,['mod',I,4]]]),[
    box(0,0,P(198,24,A),168,none,0,{stroke:ink}),box(0,0,plus(46,mul(70,B),mul(67,focus)),145,colors,2),
    type(4,4,titles,14,inks,'book',{rotate:plus(-90,mul(90,O,focus))})],{sy:P(.91,.1,focus)})])
add('silencio press','Endpapers','A long receipt unrolls from the gutter of a book.',['Print the index as a paper tape.','Frame it with two clothbound boards.'],'vertical','Feed the index through the binding.','Unfold the side boards to expose the full tape.','#d4d1c8',ink,9,[
  group(550,320,[repeat(2,mul(plus(-1,mul(2,I)),P(151,110,O)),0,[box(0,0,P(276,110,B),439,'#384835',8),box(0,0,266,404,none,0,{stroke:'#baaa80'})],{rotate:mul(8,plus(-1,mul(2,I)))}),
    box(0,0,P(280,130,A),576,white),repeat(9,0,mul(58,D),[type(0,7,titles,P(17,11,focus),ink),box(0,27,248,1,ink)])])])
add('silencio play','Tape Loop','A handheld sampler scrubs a printed score.',['Translate barcode strokes into a travelling score.','Scrub the score through a yellow player.'],'horizontal','Drag across the score to scrub it.','Stretch the score into a full waveform.', '#ece9e2',ink,16,[
  box(550,320,932,321,yellow,45),box(470,320,684,226,ink,16),
  repeat(48,P(159,13.2,I),320,[box(0,0,P(3,7,A),plus(22,mul(146,abs(cos(mul(D,15))),P(.5,.5,O))),paper)]),crank(919,320,P(.66,.48,B))])
add('grids play','Block Shift','A directional controller moves blocks through a modular black index.',['Make the negative space into a path.','Drive the cursor with mechanical steps.'],'horizontal','Drag to move the highlighted block.','Expand the current block across its row.',yellow,ink,16,[
  repeat(16,plus(321,mul(['mod',I,4],153)),P(138,121,mul(.25,['-',I,['mod',I,4]])),[
    box(0,0,P(122,29,A),116,ink),box(0,0,plus(60,mul(50,B),mul(42,O)),P(17,71,focus),yellow),disc(0,0,mul(25,focus),mul(25,focus),ink)],{rotate:mul(90,focus)})])
add('zeitler play','Letterpress','A small hand press sets one oversized character at a time.',['Set an elegant serif letter in a deep chase.','Wind the roller to change the type.'],'turn','Turn the roller to set the type.','Lower the platen and print the selected letter.','#9e7253',paper,8,[
  box(480,320,577,440,yellow,36),box(480,320,504,370,ink,23),
  repeat(8,480,plus(379,mul(100,D),mul(35,O)),[type(0,0,[...'TYPECASE'],P(180,100,A),paper,'serif')],{alpha:focus}),crank(825,320,P(.93,.6,B)),box(480,P(109,62,O),470,31,'#d59a24',5)])
add('zeitler grids','Margin Studies','A modular index turns the serif margin into a moving staircase.',['Indent large serif lines.','Make the remaining width an exposed black measure.'],'vertical','Drag to shift the margin.','Extend the active measure to its full width.',paper,ink,6,[
  repeat(6,120,P(120,80,I),[type(mul(46,I,A),0,['Home','Studies','Editions','Identity','Archive','Contact'],P(49,27,focus),ink,'serif',{anchor:'start'}),
   box(plus(729,mul(-83,O,focus)), -19,plus(240,mul(B,80),mul(128,focus)),54,ink),type(730,-12,nums,19,paper,'mono')])])
add('zeitler silencio','Carbon Copies','A perforated ledger carries a ghost of its headline across the fold.',['Keep the title poised on a narrow axis.','Repeat a second impression on a receipt.'],'vertical','Feed a new line into the centre fold.','Separate the carbon sheet from the original.','#b49376',ink,7,[
  group(550,320,[box(P(18,207,O),18,495,548,'#252629'),box(0,0,P(485,105,A),548,paper),
  repeat(7,0,mul(71,D),[type(0,14,titles,P(30,21,focus),ink,'serif'),box(0,32,P(346,112,B),1,ink)]),repeat(25,-219,P(-243,20,I),[disc(0,0,9,9,'#b49376')])],{rotate:-6})])
add('grids lusion','Axis Study','A flat technical index hinges into a rack of hollow parts.',['Expose the cell boundaries and numbered axes.','Rotate the cobalt tubes through those axes.'],'horizontal','Move the focus along the rack.','Turn all components into alignment.', '#e5e6ed',black,12,[
  repeat(12,plus(210,mul(['mod',I,4],225)),P(145,176,mul(.25,['-',I,['mod',I,4]])),[
    box(0,0,P(194,31,A),175,none,0,{stroke:ink}),group(-9,13,cylinders(),{rotate:mul(shut,55,sin(theta),P(.6,.6,B))}),type(-86,-59,nums,13,ink,'mono')])])
add('silencio lusion','Paper Tunnel','A paper roll winds around the vanishing point of a blue cylinder.',['Repeat a narrow strip of type around the rim.','Send the rings through the depth of a hollow object.'],'vertical','Drag to travel inside the roll.','Flatten the roll into a stack of printed rings.',blue,paper,9,[
  group(550,320,[repeat(9,mul(55,cos(mul(40,D)),shut),0,[disc(0,0,P(121,72,I),P(92,49,I),none,{stroke:paper,sw:P(5,11,B)}),
   type(0,P(-26,-24,I),'SILENCIO   /   LUSION',P(10,9,A),white,'mono')],{rotate:mul(19,D,shut)})])])
add('grids silencio','Proof of Purchase','An itemised index becomes its own printable barcode.',['Allocate each row a precise column width.','Print the selected row as a machine-readable rhythm.'],'vertical','Drag to itemise the index.','Pull the barcode apart to inspect the line items.',white,ink,10,[
  type(112,104,'Index',87,ink,'sans',{anchor:'start'}),repeat(10,300,P(172,41,I),[
    type(-184,6,nums,16,ink,'mono'),type(-143,6,titles,18,ink,'sans',{anchor:'start'}),box(8,19,P(387,53,A),1,ink),
    box(plus(457,mul(60,focus,O)),0,plus(80,mul(254,abs(cos(mul(36,D)))),mul(44,B)),P(10,24,focus),ink)])])
fs.writeFileSync('dist/vision/recipes/index.json',JSON.stringify(index,null,2))
