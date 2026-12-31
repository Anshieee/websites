import type {Plan} from './plates'
// Publication identity, collection name, selector, construction and interaction for the exported brief.
const imprints:Record<string,string[]>={
 terrain:['Relief survey','Volcanic atlas','ruler','Trace 52 receding contours of the same summit in cobalt. Drag to alter the ridge and sun together. Connect adjacent contours for the wireframe.'],
 maze:['Playfield','Level select','keys','Lay out a continuous serpentine course. A coral puck follows the drag along connected passages. Change the course density and invert the cabinet for night play.'],
 city:['Folio','City index','chapters','Build six columns and four rows of numbered clothbound books. Show the spines, recessed page blocks and shadows in isometric projection. Drag to raise a travelling wave of towers.'],
 flap:['Studio clock','Production desk','keys','Split rows of tabular figures over a physical horizontal hinge. A four-letter cue occupies the second row. Drag the counter and change the cue independently.'],
 tunnel:['Trajectories','Flight control','ruler','Steer through 25 chrome arcs with gold timing markers. Increase diameter quadratically towards the viewer and displace the vanishing point on drag. Use rounded squares for telemetry.'],
 eclipse:['Transit','Planetarium','dots','Occult a warm radial sun with a blue sphere. Offset the eclipse horizontally and revolve satellites in engraved elliptical orbits.'],
 silk:['Filature','Fabric studies','ribbons','Interleave curves of fine gold, pale silk and electric blue in a folded figure of eight. Change tension and weave with the pointer. The alternate lays the threads across a loom.'],
 disc:['Needle Works','Listening room','dots','Place the grooved vinyl half outside a striped sleeve. Keep the polished arm fixed as the record and its two-tone label turn. Each selection is a different sleeve.'],
 holiday:['Poste Restante','Summer mail','stamps','Stack three offset, dated travel prints with golden edges. Drag to fan them apart or choose a stamp to turn the next print.'],
 press:['Independent press','Arts weekly','chapters','Arrange folded broadsheets with a narrow masthead, photo strip and two columns. Feed each sheet through at a different speed as the pointer moves.'],
 flower:['Flora','Botanical plates','petals','Construct each flower with concentric whorls of veined petals, golden-angle seed placement and fine ink outlines. Vary petal count by species. Drag to expand the whorls.'],
 clock:['Meridian','World time','ruler','Assemble sixty engraved ticks, an inset enamel face, a brass rim and three pivoting hands. Wind the hour and minute hands at a 1:12 ratio. Use a different offset for each city.']
}
const gestures:Record<string,string[]>={
 fan:['Drag to fan the prints','Hinge five portrait prints along the lower edge.'],
 window:['Drag to slide the windows','Layer three offset desktop windows.'],
 record:['Drag to turn the disc','Rotate a circular centre label inside grooved vinyl.'],
 stack:['Drag to separate the layers','Use six planes with a shallow isometric shear.'],
 loupe:['Drag the lens','Move a circular detail over a contrasting mounted image.'],
 wall:['Drag to tilt the prints','Hang nine prints with an enlarged centre panel.'],
 tiles:['Drag to shift the strips','Cut one image into six aligned, independently sliding shutters.'],
 horizon:['Drag to slide the horizon','Offset three horizontal landscape strips around a static centre.'],
 mirror:['Drag to slide the reflection','Mirror the middle of three moving image planes.'],
 iris:['Drag to open the iris','Turn twelve overlapping cutouts around the centre image.'],
 strip:['Drag to tilt the film','Rotate two perforated strips of three frames in opposite directions.'],
 orbit:['Drag to rotate','Orbit eight small plates around a circular detail.'],
 console:['Drag to tilt the screen','Build a portable screen with a directional pad and a speaker grille.'],
 book:['Drag to fold the pages','Fold two prints about a fixed central gutter.'],
 page:['Drag to spread the proofs','Spread four proof sheets with independent angles.']
}
export function caption(p:Plan,n:number){
 const spec=imprints[p.obj]
 const [action,construction]=gestures[p.obj]||[p.action,spec?.[3]]
 const index=spec?.[2]||['chapters','ruler','dots','stamps','keys','ribbons'][(p.seed+p.layout+(p.alt?2:0))%6]
 const first=spec?.[0]||p.a.name,last=spec?.[1]||p.b.name
 const markers:Record<string,string[]>={
  terrain:['Afar','Etna','Hekla','Taal','Erebus','Vesuvius'],
  clock:['JST','GMT','CET','IST','EST','AEST'],
  eclipse:['☿','♀','♁','♂','♃','♄'],
  holiday:['62','78','85','94','03','26'],
  disc:['A1','A2','A3','B1','B2','B3']
 }
 const labels=markers[p.obj]||p.entries.map((_:string,i:number)=>String(i+1).padStart(2,'0'))
 return {first,last,labels,index,action,construction}
}
