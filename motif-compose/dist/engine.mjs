// Numeric attributes are 0..1. Rules only consume attributes, never archive IDs.
const profile=(name,ref,href,paper,ink,pigment,face,native,traits,principle,behaviour)=>({
 name,ref,href,paper,ink,pigment,face,native,
 traits:Object.fromEntries(['step','depth','bind','pulse','echo','grid'].map((t,i)=>[t,traits[i]])),principle,behaviour
})
export const profiles=[
 profile('Zeitler Design',2,'https://www.zeitlerdesign.com/','#28170f','#f8e9a8','#a68050','Cormorant Garamond','print',[1,.12,.38,.02,.18,.09],'A stepped serif carries the page. Warm paper sets the pace.','Indent the reading axis. Slow down the movement.'),
 profile('Lusion',15,'https://lusion.co/','#121418','#f1f1fa','#163acd','DM Sans','orbit',[.04,1,.04,.26,.12,.03],'Cobalt objects move through a deep field around a simple title.','Give the collection depth, perspective and moving highlights.'),
 profile('Stripe Press',19,'https://stripe.press/','#f2f0e6','#3c443e','#3c443e','Lora','shelf',[.39,.13,1,.04,.03,.26],'Book spines compress a whole catalogue into a shelf.','Vary the height and width of the entries like a binding.'),
 profile('Playdate',17,'https://play.date/','#ffcf31','#201e1e','#ffcf31','Space Grotesk','dial',[.03,.25,.1,1,.21,.09],'A yellow physical interface makes selection tactile.','Turn selection into a rhythmic dial with audible feedback.'),
 profile('Silencio',12,'https://silencio.es/','#f5f4f0','#141313','#2434ed','DM Sans Light','receipt',[.2,.07,.04,.14,1,.28],'Oversized light lettering plays against a fine receipt.','Repeat tightly set lines and mark selections like a ticket.'),
 profile('Grids S03',8,'https://grids03.obys.agency/','#f8f8f5','#0c0c0c','#0c0c0c','Inter Tight','grid',[.05,.03,.24,.02,.32,1],'Black modular shapes and an empty column hold a dense index together.','Quantise spacing and align marks to an exposed grid.')
]
export const modes={
 fold:['Paper fan','Fan the collection around a hinge. Select a leaf to read its essay.','layers'],
 slices:['Depth index','Move focus through the index. Each entry cuts a new section through the volume.','rows'],
 orbit:['Orbit','Drag the rings to rotate the collection. Open the selected entry.','orbit'],
 shelf:['Bookshelf','Choose a spine to bring a book forward, then open the cover.','books'],
 dial:['Tuner','Turn the dial or use the keyboard to tune into each entry.','dial'],
 wave:['Sound strip','Select a segment of the score to audition a different sound.','wave'],
 receipt:['Receipt','A continuous roll of type. Select an entry to bring it to the centre.','ticket'],
 grid:['Matrix','A grid of marks maps one cell to each entry. Select one to inspect it.','grid'],
 print:['Prints','Leaf through a stack of individually numbered prints.','layers'],
 press:['Accordion','Open a narrow panel to expand the typography into a poster.','books']
}
// Candidate scores are affinities for two separate functions of an interaction.
// The three art-directed pilots supply priorities. No pair lookup for the other twelve.
const rules=[
 ['fold','step','depth'],['slices','step','depth'],['receipt','depth','echo'],['dial','pulse','depth'],
 ['wave','pulse','echo'],['shelf','bind','pulse'],['grid','grid','echo'],['receipt','echo','grid'],
 ['print','step','bind'],['press','bind','grid'],['slices','depth','grid'],['wave','pulse','grid'],
 ['fold','depth','bind'],['press','step','echo'],['grid','step','grid'],['receipt','bind','echo'],
 ['dial','pulse','step'],['orbit','pulse','depth'],['grid','pulse','grid'],['slices','depth','echo'],
 ['shelf','bind','depth'],['press','echo','grid'],['wave','step','pulse'],['wave','pulse','bind']
]
export const clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x))
export function smooth(x){x=clamp(x);return x*x*(3-2*x)}
export function candidates(a,b){
 const pool=new Map()
 for(const [mode,left,right] of rules){
  const direct=a.traits[left]*b.traits[right],reverse=b.traits[left]*a.traits[right]
  const focus={dial:'pulse',wave:'echo',grid:'grid',orbit:'depth',slices:'depth',fold:'step',shelf:'bind',print:'step',press:'bind',receipt:'echo'}
  const balance=mode==='fold'?.06:mode==='orbit'||mode==='dial'||mode==='slices'?.04:0
  const score=Math.max(direct,reverse)+.05*direct+.04*(a.native===mode)+.025*(b.native===mode)+balance*a.traits[focus[mode]]
  if(!pool.has(mode)||pool.get(mode).score<score)pool.set(mode,{mode,score,link:direct>=reverse?[left,right]:[right,left]})
 }
 return [...pool.values()].sort((a,b)=>b.score-a.score).slice(0,3)
}
export function plan(ai,bi,d=0,weight=50,pin=null){
 const a=profiles[ai],b=profiles[bi],choices=candidates(a,b),choice=choices[d]
 const t=clamp(weight/100)
 const l=smooth(1-t/.36),r=smooth((t-.64)/.36),m=1-l-r
 const traits=Object.fromEntries(Object.keys(a.traits).map(k=>[k,a.traits[k]*(1-t)+b.traits[k]*t]))
 const layers={}
 for(const [key,amount] of [[a.native,l],[choice.mode,m],[b.native,r]])if(amount>0)layers[key]=(layers[key]||0)+amount
 const mode=Object.keys(layers).sort((x,y)=>layers[y]-layers[x])[0]
 // Wipe source surfaces at a readable boundary. Type is optically fitted on both surfaces.
 const switchAt=['slices','wave'].includes(choice.mode)?.29:.70
 const reveal=smooth((t-switchAt+.17)/.34)
 return {a,b,t,l,m,r,traits,mode,choice,choices,layers,reveal,
 faces:[pin||a.face,pin||b.face],colors:[a.pigment,b.pigment],speed:.24+.58*traits.depth+.37*traits.pulse,
 audio:traits.pulse>.32||mode==='wave'}
}
export const pairs=profiles.flatMap((s,i)=>profiles.flatMap((_,j)=>j>i?[[i,j]]:[]))
export function contrast(a,b){
 const y=h=>[.2126,.7152,.0722].reduce((s,v,i)=>{let x=parseInt(h.slice(i*2+1,i*2+3),16)/255;return s+v*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4)},.05)
 return Math.max(y(a)/y(b),y(b)/y(a))
}
export const pad=n=>String(n).padStart(2,'0')

