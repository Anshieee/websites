// Design decisions for one brief. Target coordinates are authored at desktop
// and portrait size. The hardware pivot is the binding, never the centre of a bitmap.
// [name, wall, ink, furniture, cover, desktop hinge x/y/scale/tilt, portrait,
//  fold angle, arm scale, arm angle, typography and interaction notes]
const reading=[
 ['Stripe Press','#e9e8e1','#211f1b','source','foil',[443,318,.98,0],[247,461,.58,0],0,0,-90,'Captured shelf and gilt book. Visit the reference from the image.'],
 ['Cloth library','#ecebe4','#22201b','shelf','foil',[430,319,1.09,0],[167,456,1.05,0],0,0,-90,'A gilt title and a tiny gold tab on the fore-edge. Select a linen spine to pull a volume forward.'],
 ['Jacket fan','#ffdd8d','#38221c','fan','jacket',[661,314,.98,7],[189,355,.93,4],0,.34,-54,'Books fan out to expose adjacent jackets. The selected title becomes the store headline.'],
 ['Contents','#65192c','#ffe5b6','list','round',[159,340,1.01,-8],[211,290,.72,-6],0,.55,-78,'A printed contents page and a rotating brass wheel bind the catalogue to an illustrated hardback. Pick a row.'],
 ['Dial edition','#faf0d6','#3a211b','rack','window',[391,314,1.07,-3],[123,432,1.01,-2],0,.87,-48,'The shelf becomes a mechanical catalogue. A recessed display cuts through the jacket. Wind the side crank to browse.'],
 ['The book reader','#193db2','#fff9e5','spread','window',[570,310,1.045,0],[286,432,.739,0],-180,1,-52,'The left leaf sets the title in Instrument Serif. The right cover holds the display. Turn the crank to read four pages.'],
 ['Cartridge library','#f5b8a1','#362139','cart','window',[649,329,.98,6],[183,316,.81,4],-360,1,-41,'The front folds back into a portable reader. Insert a cartridge to change titles or turn the crank to read.'],
 ['Pocket stack','#b6b3ef','#22173f','stack','window',[385,309,1.03,-7],[153,437,.85,-7],-360,1.04,-36,'Cloth books shrink into a fan of playable editions. Pick a cartridge or use the D-pad.'],
 ['Pocket poster','#ffcf32','#261d12','poster','window',[149,337,.97,-9],[162,355,.916,-8],-360,1.03,-47,'Bold condensed type and a black display replace the typeset index. Browse on the D-pad and read with A.'],
 ['Story system','linear-gradient(180deg,#7800ef,#b439bf 32%,#ec955f 76%,#ffca32)','#fff9de','console','window',[391,311,1.12,-1],[132,434,1,-1],-360,1,-65,'A single warm yellow handheld. The selected edition plays on its monochrome screen. Turn the crank to read.'],
 ['Playdate','linear-gradient(#7800ef,#ffca32)','#fff','source','window',[390,307,1.05,0],[241,455,.59,0],-360,.97,-65,'Captured console and outstretched crank. Visit the reference from the image.']
]
const moving=[
 reading[0],
 ['Print collection','#efeadf','#261a16','shelf','jacket',[417,320,1.06,-3],[155,449,1.02,-3],0,0,0,'Printed landscapes wrap around a pull-out flipbook on a full-height shelf. Select a spine.'],
 ['Contact sheet','#d9ded7','#1b3029','proof','round',[625,315,1,5],[183,329,.87,5],0,.37,-52,'Four strips of stills form the index. Pick a frame to load the matching reel.'],
 ['Picture library','#1a402e','#fff2c4','fan','jacket',[671,312,1.01,7],[178,367,.89,7],0,.59,-56,'The print archive opens into a fan of souvenir books. Crank through successive volumes.'],
 ['Film transport','#e44623','#231c17','film','window',[376,322,1.04,0],[123,442,1.04,0],0,.91,-75,'Perforated film runs across the jacket window. Drag the crank to move the film.'],
 ['The projectionist','#272225','#f7d992','project','window',[571,316,1.04,0],[286,440,.739,0],-180,1,-51,'The left page is a projection surface. The right side has a slotted black rotary shutter with a central viewfinder. Turning the crank advances both.'],
 ['Pocket theatre','#c0dbca','#112e26','stack','window',[394,304,1.04,7],[157,422,.85,5],-360,1,-60,'A fan of film cartridges sits behind the projector. Each cartridge loads a different looping illustration.'],
 ['Projection print','#271945','#ffd599','marquee','window',[670,310,.98,6],[176,367,.83,4],-360,1,-45,'A large projected image fills the wall. The yellow projector controls its movement.'],
 ['Flip index','#f1aa4b','#352119','cart','window',[641,324,.97,8],[183,316,.81,4],-360,1,-48,'Bold title and a rack of numbered film cassettes. Select a film and advance it frame by frame.'],
 ['Viewfinder','linear-gradient(#7800ef,#c943a0 35%,#ffca32)','#fff','console','window',[388,317,1.12,0],[136,419,1,0],-360,1,-65,'An edge-to-edge moving plate on the handheld screen. Turn to scrub or press A to run the reel.'],
 reading[10]
]
export const plans=[reading,moving].map(list=>list.map(([name,wall,ink,layout,jacket,wide,small,fold,arm,angle,notes],step)=>({name,wall,ink,layout,jacket,wide,small,fold,arm,angle,notes,step})))
