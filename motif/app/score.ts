import type {Site} from './model'
import type {faces} from './design'
export type Rect=[number,number,number,number]
export const headers=['Rule','Corners','Strip','Spine','Centred','Dock','Bare'] as const
export const flows=['Feature','Table','Shelf','Mosaic','Journal','Reel'] as const
export const alignments=['Left','Centre','Right','Stagger','Bookends','Echo','Vertical'] as const
export type Analysis={
 via:'Screenshot'|'Page'|'Manual'|'Estimated'
 title:Rect,art:Rect,caption:Rect,nav:typeof headers[number],flow:typeof flows[number],
 align:typeof alignments[number],lines:number,columns:number,serif:boolean,weight:number,energy:number,
 headline:string,section:string
}
export function checkAnalysis(a:Analysis){
 return !!a&&['Page','Screenshot','Manual','Estimated'].includes(a.via)&&headers.includes(a.nav)&&flows.includes(a.flow)&&alignments.includes(a.align)&&
 [a.title,a.art,a.caption].every(r=>Array.isArray(r)&&r.length===4&&r.every((x,i)=>Number.isFinite(x)&&x>=(i>1?1:0)&&x<=100))&&
 [a.lines,a.columns,a.weight,a.energy].every((x,i)=>Number.isInteger(x)&&x>=[1,1,100,0][i]&&x<=[4,6,900,100][i])&&typeof a.serif==='boolean'&&[a.headline,a.section].every(s=>typeof s==='string'&&s.length<=100)
}
type Plan=Omit<Analysis,'via'|'serif'|'energy'>&{face:keyof typeof faces,signature:string,scene:string,media:number,origin:string}
// Coordinates in percentages of the opening spread. A nonnegative media
// index selects a photographic study. -2 uses the cover, -1 is pure drawing.
function plan(signature:string,scene:string,headline:string,face:Plan['face'],weight:number,align:Plan['align'],title:Rect,art:Rect,nav:Plan['nav'],flow:Plan['flow'],columns:number,media=-1,caption:Rect=[4,83,37,12],section='Work'):Plan{
 return {signature,scene,headline,face,weight,align,title,art,nav,flow,columns,media,caption,section,lines:headline.split('|').length,origin:'Archive'}
}
const full:Rect=[0,0,100,100],centre:Rect=[23,12,54,76],right:Rect=[48,12,51,78],lower:Rect=[55,79,41,16],mid:Rect=[28,75,44,17]
export const scores:Record<string,Plan>={
 r1:plan('Opposing headlines','Fan','Designed already|Now make it move','Grotesk',530,'Bookends',[4,16,92,26],[30,29,40,54],'Strip','Mosaic',4,-1,mid,'Library'),
 r2:plan('Stepped serif','Diamonds','STRATEGIC|DESIGN|for brands','Bodoni',400,'Stagger',[4,16,92,66],[72,81,25,16],'Rule','Feature',2,-1,[4,85,42,11],'Branding'),
 r3:plan('Chrome sculpture','Metal','Rebellion|Records','Condensed',700,'Left',[4,67,43,24],full,'Centred','Shelf',4,-2,lower,'Records'),
 r4:plan('Exploded layers','Stack','Build agents|you can trust','Grotesk',670,'Left',[4,35,55,31],right,'Corners','Journal',2,-1,undefined,'Platform'),
 r5:plan('Illustrated horizon','Hills','Hi, I’m Siman,|a Design Engineer','Italic',360,'Left',[3,14,65,25],[0,35,100,59],'Rule','Table',1,-1,[73,14,24,18],'Projects'),
 r6:plan('Floating exhibit','Frame','Created|Collected','Grotesk',420,'Stagger',[12,25,76,48],[11,16,78,67],'Corners','Reel',1,-1,lower,'Experiments'),
 r7:plan('Scattered plates','Pinboard','Illustrated stories','MonoDM',400,'Left',[4,11,36,10],[3,13,94,82],'Strip','Mosaic',5,-1,lower,'Stories'),
 r8:plan('Masthead index','Index','GRIDS','Wide',900,'Centre',[1,0,98,20],[48,23,50,70],'Dock','Table',1,-1,[2,24,37,16],'Index'),
 r9:plan('Landscape horizon','Vista','SON DAVEN','Wide',900,'Left',[4,12,68,17],full,'Centred','Feature',2,-2,undefined,'Suites'),
 r10:plan('Watercolour margins','Wash','You start|with a blank|page','Serif',400,'Left',[9,37,26,26],[24,9,72,85],'Corners','Journal',2,-2,lower,'Poems'),
 r11:plan('Room below type','Room','Hi, I’m Kriss!','Grotesk',720,'Centre',[23,26,54,14],[6,51,88,49],'Strip','Mosaic',3,0,[30,41,40,11],'Rooms'),
 r12:plan('Outline echo','Echo','SILENCIO','Wide',850,'Echo',[3,16,94,64],[36,17,28,66],'Corners','Table',1,-1,[4,86,38,10],'Digital branding'),
 r13:plan('Type across film','Curtain','Editorial New','Serif',400,'Centre',[4,31,92,31],full,'Centred','Journal',2,-2,mid,'Specimen'),
 r14:plan('Single wordmark','Mark','Pentagram','Bodoni',700,'Centre',[16,37,68,24],[42,35,16,30],'Bare','Mosaic',3,-1,mid,'Projects'),
 r15:plan('Immersive objects','Orbit','LUSION','Sans',500,'Centre',[31,41,38,18],full,'Corners','Reel',1,-1,undefined,'Projects'),
 r16:plan('Reflective stage','Mirror','Creating the|unexpected','Italic',400,'Centre',[19,34,62,28],full,'Strip','Feature',2,0,mid,'Projects'),
 r17:plan('Product pedestal','Console','Playdate','Grotesk',760,'Centre',[36,31,28,11],[22,7,56,86],'Bare','Shelf',3,-1,mid,'Games'),
 r18:plan('Player windows','Windows','Poolsuite','Bebas',400,'Centre',[17,46,35,13],[4,6,92,89],'Dock','Mosaic',4,-1,lower,'Player'),
 r19:plan('Book spines','Books','Ideas for Progress','Italic',470,'Right',[53,2,44,12],[0,16,100,79],'Bare','Shelf',6,-1,[3,2,36,12],'Books'),
 r20:plan('Empty centre','Surround','OFF+BRAND.','Grotesk',460,'Centre',[20,39,60,22],full,'Bare','Mosaic',4,-1,mid,'Selected work'),
 r21:plan('Annotated initial','Letter','A','Italic',600,'Centre',[35,20,30,60],[11,15,78,70],'Bare','Reel',1,-1,mid,'Studies'),
 r22:plan('Roaming world','World','BRUNO’S','Caveat',700,'Left',[5,9,38,21],full,'Dock','Mosaic',3,-2,lower,'Worlds'),
 r23:plan('Atmospheric centre','Vista','IGLOO','Wide',870,'Left',[4,5,23,9],full,'Bare','Reel',1,-2,lower,'Chapters'),
 r24:plan('Hardware in shadow','Deck','teenage|engineering','Sans',400,'Left',[6,10,26,15],[19,20,62,62],'Dock','Shelf',4,-2,lower,'Products'),
 r25:plan('Gallery perspective','Gallery','100 YEARS|WITHOUT MONET','Serif',400,'Centre',[16,37,68,24],[0,5,100,90],'Centred','Journal',2,-2,mid,'Gallery'),
 r26:plan('Diagonal poster','Slash','READY FOR|MONUMENTAL TV?','Condensed',700,'Left',[7,10,87,31],[24,0,67,100],'Spine','Feature',2,1,undefined,'Films'),
 r27:plan('Label on tape','Tape','STICK|BY YOU','Wide',900,'Centre',[20,19,60,47],[26,62,48,43],'Corners','Shelf',4,-1,lower,'Collection'),
 r28:plan('Pinboard orbit','Surround','Garcy Studio','Italic',400,'Centre',[29,40,42,17],[2,2,96,96],'Dock','Mosaic',5,-1,mid,'Design'),
 r29:plan('Diagonal corners','Window','CASA|MOMO','Bodoni',400,'Bookends',[8,19,84,63],[6,15,88,70],'Bare','Journal',2,0,[9,68,30,13],'Stay'),
 r30:plan('Tape carousel','Tapes','Arc’s Portfolio','MonoDM',400,'Centre',[27,67,46,11],[9,10,82,55],'Dock','Shelf',3,0,mid,'Tapes'),
 r31:plan('Constellation','Beads','Continuance','Grotesk',350,'Left',[4,79,47,13],centre,'Corners','Reel',1,-1,lower,'Scenes'),
 r32:plan('Colour chapters','Bands','A global|creative studio for|play','Grotesk',520,'Left',[4,34,70,43],[58,7,40,56],'Strip','Table',1,-1,lower,'Play'),
 r33:plan('Architectural caption','Threshold','PDA, Partners & Associates|Architecture','Sans',600,'Left',[4,69,86,24],[0,0,100,66],'Strip','Journal',2,1,[62,9,34,12],'Buildings'),
 r34:plan('Year in focus','Poster','1990','Bebas',400,'Left',[7,22,45,49],[48,6,50,89],'Centred','Table',1,2,[6,75,39,13],'Timeline'),
 r35:plan('Drawn connections','Loop','BRANDS PEOPLE|REMEMBER','Bebas',400,'Centre',[18,12,64,26],[2,25,96,68],'Corners','Feature',2,-1,mid,'Projects'),
 r36:plan('Threaded images','Scatter','WHERE|OPPORTUNITY|TAKES|ROOT','Serif',400,'Centre',[14,10,72,79],[15,21,70,55],'Centred','Mosaic',4,-1,lower,'Stories'),
 r37:plan('Watch dial','Dial','THE SCARCEST ASSET.|ON YOUR WRIST','Sans',460,'Centre',[23,39,54,20],full,'Centred','Shelf',3,-2,mid,'Collection'),
 r38:plan('Vertical spine','Spine','HUXLEY','Wide',900,'Vertical',[0,2,13,96],[13,0,87,100],'Bare','Reel',1,-2,lower,'Saga'),
 r39:plan('Circular aperture','Aperture','Biosimilarity isn’t|discovered. It’s|engineered.','Serif',400,'Centre',[24,26,52,44],centre,'Strip','Journal',2,-1,mid,'Science'),
 r40:plan('Folded plane','Fold','la boîte|à slides','Wide',730,'Centre',[27,31,46,37],full,'Bare','Reel',1,-1,mid,'Slides'),
 r41:plan('Screen in space','Screen','Artemii|Lebedev','MonoDM',400,'Left',[7,23,35,21],[29,10,66,80],'Dock','Feature',2,0,lower,'Portfolio'),
 r42:plan('Portrait and signature','Portrait','Carter Ogunsola','Caveat',400,'Left',[4,38,32,15],full,'Corners','Mosaic',3,-2,lower,'Prints'),
 r43:plan('Film aperture','Film','FULL-SERVICE|PRODUCTION','Wide',740,'Centre',[23,37,54,28],full,'Strip','Reel',1,-2,mid,'Films'),
 r44:plan('Menu as poster','Menu','Our Studio|Selected Work|Watch film|Let’s talk','Serif',400,'Left',[8,30,49,44],[56,14,42,73],'Bare','Table',1,1,lower,'Studio'),
 r45:plan('Masked headline','Cut','TO BE|ONE','Grotesk',460,'Left',[6,12,53,63],[28,0,72,100],'Strip','Reel',1,-2,lower,'Films'),
 r46:plan('Cropped letters','Crop','SANTAL','Wide',900,'Centre',[1,3,98,29],[22,52,35,41],'Dock','Table',1,1,[62,50,28,26],'Architecture'),
 r47:plan('Opposed credits','Cinema','APPROACH &|TECHNOLOGY','Grotesk',440,'Bookends',[5,27,90,34],full,'Centred','Reel',1,1,lower,'Films'),
 r48:plan('Story carousel','Cards','Delta, coffee|with heart','Grotesk',370,'Left',[5,55,48,27],full,'Centred','Shelf',4,-2,[6,83,37,12],'Stories')
}
export function estimate(s:Site):Analysis{
 const k=['Typography','Motion','Colour','Space','Interaction','Depth'].indexOf(s.topic)
 const shape=[scores.r8,scores.r15,scores.r27,scores.r33,scores.r1,scores.r23][k]||scores.r1
 return {via:'Estimated',title:shape.title,art:shape.art,caption:shape.caption,align:shape.align,nav:shape.nav,flow:shape.flow,columns:shape.columns,weight:shape.weight,serif:s.idea==='Calm'||s.idea==='Warmth',lines:shape.lines,energy:[25,90,55,12,68,79][k]??45,headline:s.name.slice(0,64),section:'Work'}
}
export function score(s:Site):Plan{
 if(!s.analysis&&Object.hasOwn(scores,s.id))return scores[s.id]
 const a=s.analysis||estimate(s)
 return {...a,signature:a.align+' · '+a.flow.toLowerCase(),scene:a.flow==='Mosaic'?'Pinboard':a.flow==='Table'?'Index':a.flow==='Shelf'?'Books':'Custom',face:a.serif?'Serif':a.weight>=780?'Wide':'Grotesk',headline:a.headline||s.name,origin:a.via,media:-1}
}
// All positions refer to the same four tracks. This lets unrelated pages
// interpolate in space while keeping their own grid, outline and masthead.
type Part={plan:Plan,t:{role:string},site:Site}
export function compose(parts:Part[],shares:number[],pin?:string,votes=shares){
 const lead=(roles:string[])=>parts.reduce((best,s,i)=>votes[i]*(roles.includes(s.t.role)?1.33:1)>votes[best]*(roles.includes(parts[best].t.role)?1.33:1)?i:best,0)
 const i=lead([]),main=parts[i].plan,selected=parts.findIndex(s=>'site/'+s.site.id===pin)
 const layout=selected>=0?selected:lead(['Layout','Space'])
 const basis=parts[layout].plan
 const rect=(k:'title'|'art'|'caption')=>basis[k].map((n,j)=>selected>=0?n:+parts.reduce((v,s,h)=>v+shares[h]*s.plan[k][j],0).toFixed(2)) as Rect
 const hybrid=1-shares.reduce((v,a)=>v+a*a,0)
 const nav=selected>=0?basis.nav:parts[lead(['Navigation','Interaction'])].plan.nav
 const flow=selected>=0?basis.flow:parts[lead(['Storytelling','Art direction'])].plan.flow
 const columns=Math.max(1,Math.round(parts.reduce((s,x,k)=>s+shares[k]*x.plan.columns,0)))
 const title=rect('title'),art=rect('art'),caption=rect('caption')
 const body=parts[lead(['Typography'])].plan
 const lines=Math.min(4,Math.max(1,Math.round(parts.reduce((s,x,k)=>s+shares[k]*x.plan.lines,0))))
 // At mixed weights, widen the display area and move the focal study
 // towards the open edge. Both additions disappear at either endpoint.
 const t=selected>=0?0:Math.min(1,hybrid*2)
 const expand=Math.min(13*t,2*Math.min(title[0],100-title[0]-title[2]))
 if(expand>0){title[0]-=expand/2;title[2]+=expand}
 if(t>0){
  const width=Math.max(art[2],t*52),height=Math.max(art[3],t*64)
  art[0]=Math.min(100-width,Math.max(0,art[0]-(width-art[2])/2+8*t))
  art[1]=Math.min(100-height,Math.max(0,art[1]-(height-art[3])/2))
  art[2]=width;art[3]=height
 }
 return {main,basis,title,art,caption,lines,columns,nav,flow,align:basis.align,body,signature:basis.signature,scene:basis.scene,hybrid:t,section:main.section}
}

export const frames=['Left','Right','Above','Below'] as const
export type Frame=typeof frames[number]
// Partition the page after blending the anchors. Overlapping cover images
// become a single art region that never covers the headline or actions.
export function arrange(plan:ReturnType<typeof compose>,gutter:number,frame?:Frame,split?:number){
 const [x,y,w,h]=plan.title,[vx,vy,vw,vh]=plan.art
 // Preserve the leading source's reading direction. Averages alone pull
 // almost every centred poster back to the same left edge.
 const base=plan.basis,[bx,by,bw,bh]=base.title,cy=by+bh/2
 const is=(...scenes:string[])=>scenes.includes(base.scene)
 const high=cy<29&&bw>46||is('Fan','Bands','Curtain','Menu')
 const low=cy>69||is('Tape','Cinema','Poster','Gallery','Windows')
 const flip=base.align==='Right'||bx+bw/2>base.art[0]+base.art[2]/2+7||
    is('Orbit','Letter','Aperture','Screen','Spine','Portrait','Surround','Cards','Mirror','Books','Console')
 const side=frame||(high?'Above':low?'Below':flip?'Right':'Left')
 const share=split??Math.round(Math.max(32,Math.min(58,40+(w-vw)*.17+(h-32)*.17+(x-10)*.1)))
 const margin=Math.min(10,gutter),gap=4,offset=plan.nav==='Spine'?5:0
 const start=margin+offset,usable=100-margin*2-gap-offset
 const text=usable*share/100,size=usable-text
 const centred=plan.align==='Centre'&&w>57
 plan.nav=plan.nav==='Bare'?'Corners':plan.nav
 const top=plan.nav==='Dock'?4:14,bottom=plan.nav==='Dock'?85:96,span=bottom-top
 const boundary=side==='Above'||side==='Below'
 const stagger=plan.align==='Stagger'||plan.align==='Bookends'
 // A masthead can run edge to edge with the caption opposite the
 // illustration, or share one line with it above a wide drawing.
 const masthead=boundary&&(!frame&&is('Index','Crop','Vista','Bands','Books','Gallery','Poster','Room','Tape','Windows')||!!frame&&split!==undefined&&split>53)
 if(boundary){
  const head=span*(.18+share/260),rows=span-head-4,ty=side==='Above'?top:bottom-head
  const lower=side==='Above'?ty+head+4:top
  if(masthead){
   plan.title=[start,ty,usable+gap,head]
   plan.art=[flip?start:start+usable*.33+gap,lower,usable*.67,rows]
   plan.caption=[flip?start+usable*.67+gap:start,lower,usable*.33,rows]
  }else{
   plan.title=[start,ty,usable*.67,head]
   plan.caption=[start+usable*.67+gap,ty,usable*.33,head]
   plan.art=[start,lower,usable+gap,rows]
  }
  plan.align=masthead&&centred?'Centre':'Left';plan.lines=1
 }else{
  const tx=side==='Right'?start+size+gap:start
  const titleH=Math.min(48,Math.max(29,h*.52+19))
  const titleY=top+Math.max(0,(span-titleH-24)*(.12+(y+h/2)/145))
  plan.title=[tx,titleY,text,titleH]
  const ah=Math.min(span,Math.max(57,vh*.5+40))
  const ay=top+(span-ah)*Math.max(0,Math.min(1,(vy+vh/2)/100))
  plan.art=[side==='Right'?start:tx+text+gap,ay,size,ah]
  plan.caption=[tx,titleY+titleH+3,text,Math.min(21,bottom-titleY-titleH-3)]
  plan.align=stagger?'Stagger':centred?'Centre':base.align==='Right'?'Right':'Left'
  plan.lines=2
 }
 plan.signature=(masthead?'Masthead ':boundary?'Title ':'Type ')+side.toLowerCase()
 return {side,share,masthead,wide:boundary&&!masthead}
}
// Sample briefs give each reference a subject to bring to the blend.
// They never replace the user's own project name, copy or statement.
const briefs:Record<string,[string,string,string,string,string]>={
 Fan:['In Rotation','Turn Studio','Films','Animated titles and short films for music, sport and theatre.','We build our films one frame at a time, from paper tests to the final sound mix.'],
 Diamonds:['Cut Paper','Folio','Work','Visual identities for galleries, publishers and small museums.','Every identity starts with a paper model. We test it in print, on signs and in motion.'],
 Metal:['After Dark','Pulse','Records','Independent records from basements and dance floors across Europe.','Our artists play the first pressing of every record at a party in our basement.'],
 Stack:['Open Tools','Relay','Tools','A shared workbench for building and testing small digital tools.','Our team makes practical software for the people who run independent studios.'],
 Hills:['Hill Notes','Mora','Walks','Illustrated walks through the hills of northern Italy.','Each route follows a local guide, with hand-drawn maps and field notes from the trail.'],
 Frame:['Object Show','Room Six','Exhibits','Digital objects made by artists working in three dimensions.','Every month a different artist fills the room with one new experiment.'],
 Pinboard:['Loose Leaves','Margin','Stories','An illustrated journal of people, places and daily rituals.','Each issue pairs a writer with an illustrator from a different city.'],
 Index:['Grid Studies','Unit Press','Index','An index of printed matter, from rail tickets to record sleeves.','We measure the margins, type and proportions of objects that pass through our hands.'],
 Vista:['Quiet Places','Farfield','Residences','Hillside homes built with local stone and timber.','Each house follows the contours of its hillside. Deep windows frame a different stretch of the valley in every room.'],
 Wash:['Soft Rain','Quill','Poems','Poems and watercolours from a winter on the coast.','We pair a new poem with a wash of colour painted outdoors on the same morning.'],
 Room:['Small Rooms','Alcove','Rooms','Private listening rooms for records, radio and live music.','Each room has its own sound system, a shelf of records and space for eight people.'],
 Echo:['Echo Club','Repeat','Events','A late programme of sound installations and live performance.','Artists use the acoustics of an empty cinema to make work for a single night.'],
 Curtain:['First Proof','Folio Type','Typefaces','Contemporary typefaces cut for books and moving titles.','We draw letters by hand and test every family in a small printed edition.'],
 Mark:['Trade Marks','Sign Office','Archive','Signs and symbols drawn for independent businesses.','We work with shop owners to create marks that survive years of daily use.'],
 Orbit:['Fluid Matter','Form Office','Projects','A motion studio working with light, materials and performance.','Our designers work with dancers, architects and musicians to build moving identities and installations.'],
 Mirror:['Light Play','Prism','Studies','Optical installations made from glass, steel and coloured light.','Every piece changes as you move around it. We build and test them at full scale in our workshop.'],
 Console:['Pocket Arcade','Insert','Games','Small games made for buttons, dials and pocket screens.','We make games to play in the few minutes between stops on a train.'],
 Windows:['Summer Radio','Lido','Shows','A seaside radio station broadcasting from a former beach café.','Local collectors and touring musicians take turns behind our pair of turntables.'],
 Books:['Open Editions','Verso Press','Catalogue','Small runs of artist books, printed and bound by hand.','Our editors work alongside artists and printers to choose paper, ink and binding for each edition.'],
 Surround:['Off Centre','Pivot','Projects','A design practice for exhibitions, stages and public spaces.','We work with curators and fabricators to bring drawings off the page and into the room.'],
 Letter:['Letter Forms','Counter','Studies','Large letters for shop fronts, book covers and public signs.','Our alphabet begins on the street, with the hand-painted signs of local shops.'],
 World:['Odd Worlds','Field Trip','Worlds','Small interactive worlds to explore at your own pace.','We build streets, rooms and landscapes from the sketches in our travel notebooks.'],
 Deck:['Signal Chain','Patch','Machines','Compact instruments for recording and playing live.','We design and build every circuit, enclosure and dial in our workshop.'],
 Gallery:['Garden Light','Parterre','Paintings','A season of plein air painting in the water gardens.','We invited twelve painters to return to the same garden as the light changed across four seasons.'],
 Slash:['Quick Cuts','Rushes','Films','Short films from directors working across music and fashion.','We take films from the first storyboard through production, editing and colour.'],
 Tape:['Side Two','Spool','Tapes','Live recordings on hand-numbered cassettes.','Every session is recorded in one take and dubbed in batches of fifty.'],
 Window:['Casa Alba','Alba','Suites','A guest house between the olive groves and the sea.','We restored a farmhouse with local builders and opened its courtyard to guests.'],
 Tapes:['Frame Rate','Frame Lab','Reels','A selection of title designs, animation tests and short films.','Our directors make films from photographs, found footage and hand-drawn frames.'],
 Beads:['Star Atlas','Parallax','Maps','Night skies mapped from observatories around the world.','Each chart records the stars visible from a single place on a single night.'],
 Bands:['Full Colour','Chroma','Editions','Screen prints made in collaboration with independent artists.','We mix pigment by hand and pull every print in our open workshop.'],
 Threshold:['Open House','Sill','Buildings','Architecture for homes, workshops and neighbourhood spaces.','Our buildings start with a survey of local materials, daylight and daily routines.'],
 Poster:['On Tour','Encore','Dates','Live dates and recordings from the new world tour.','Our touring archive brings together stage designs, recordings and posters from every stop.'],
 Loop:['Loop Works','Coil','Projects','Moving identities for festivals, museums and broadcasters.','We turn a single graphic gesture into a family of titles, transitions and posters.'],
 Scatter:['Taking Root','Seed Bank','Stories','Field reports from community gardens around the world.','Growers share the seeds, tools and local knowledge behind each garden.'],
 Dial:['Still Hours','Interval','Collection','A mechanical watch shaped by the changing light of the Dolomites.','Each dial is engraved in concentric passes. Turn the wrist and the surface moves from polished silver to deep shadow.'],
 Spine:['Next Chapter','Spine','Chapters','A graphic novel published in monthly instalments.','Each chapter follows a different traveller through the same city.'],
 Aperture:['Life Cycles','Cell Atlas','Studies','A visual atlas of the microscopic world in motion.','We work with biologists and illustrators to bring observations from the microscope into the classroom.'],
 Fold:['Paper Planes','Fold Office','Projects','Editorial design for books, presentations and exhibitions.','We work with authors to turn research into readable diagrams and illustrated stories.'],
 Screen:['Screen Tests','Monitor','Experiments','Experiments with code, image and sound for the browser.','Each piece starts with a single interaction and grows through short rounds of public testing.'],
 Portrait:['Face Value','Contact','Portraits','Portraits of artists in the spaces where they work.','We photograph each artist using the available light in their studio.'],
 Film:['First Take','Camera Club','Films','Independent films from a collective of directors and producers.','We share equipment and production crews to make films in the places we live.'],
 Menu:['Good Company','Round Table','Work','Identities and packaging for people who make food and drink.','We work with growers, cooks and makers from the first name to the final label.'],
 Cut:['In Focus','Aperture','Work','Campaigns and short films for independent labels.','Our directors and photographers share a studio, a darkroom and a love of film.'],
 Crop:['Forest House','Grove','Spaces','Quiet woodland retreats built from locally milled timber.','A series of paths connects our cabins, sauna and reading room to the forest.'],
 Cinema:['Night Shift','Side B','Sessions','Live sessions recorded after hours in small rooms across the city.','We record musicians in the rooms they know best. Each release pairs a live take with an original artist print.'],
 Cards:['First Light','Lot One','Coffees','Seasonal coffees roasted in small batches by the harbour.','We visit the growers behind our coffees and roast each lot to bring out its character.']
}
export function editorial(active:Part[]){
 const lead=active[0]
 const [title,brand,section,copy,statement]=
  lead.site.id==='r23'?['Below Zero','Isotherm','Expeditions','A collection of field recordings made above the Arctic Circle.','Each expedition begins with a microphone buried in the snow. At the lab we turn the recordings into spatial installations.']:
  lead.site.id==='r28'?['Out There','Vista Office','Commissions','Paint, light and lettering for the public square.','We work at street scale, from a painted shop sign to a pavilion that fits a whole neighbourhood.']:
  briefs[lead.plan.scene]||briefs.Surround
 return {title,brand,section,copy,statement}
}
