"""Rebuild the instrument parts. Run blender -b -t 6 -P framework/formant/model.py from the project root."""
import bpy as b, math as m, os, sys
from mathutils import Vector
from math import sin,cos,pi,radians
b.ops.wm.read_factory_settings(use_empty=True)
scene=b.context.scene
scene.render.engine="CYCLES"
scene.cycles.samples=26
scene.cycles.max_bounces=4
scene.cycles.use_denoising=False
scene.render.resolution_x=scene.render.resolution_y=1100
scene.render.resolution_percentage=100
scene.render.film_transparent=True
scene.render.image_settings.file_format='PNG'
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.world=b.data.worlds.new('Room')
scene.world.use_nodes=True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.21,.24,.32,1)
scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.45

def aim(ob,p):
 ob.location=p
 ob.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler()
def light(x,y,z,w,h,p,col=(1,1,1)):
 b.ops.object.light_add(type='AREA')
 ob=b.context.object
 ob.data.shape='RECTANGLE'
 ob.data.size=w
 ob.data.size_y=h
 ob.data.energy=p
 ob.data.color=col
 aim(ob,(x,y,z))
light(-3,-2.6,4,4,5,490)
light(-4,1,0,.5,6,175,(.67,.74,1))
light(3.6,.3,2.3,1,6,355)
light(2,-4,0,1.5,5,110)
light(-1.6,-4,.2,.25,5,80)
light(1,3,2.5,4,3,340,(.86,.9,1))
light(-1,-1,-4,3.2,1,120,(.36,.43,1))
b.ops.object.camera_add()
cam=scene.camera=b.context.object
cam.data.type='ORTHO'
cam.data.ortho_scale=3.4
def mat(name,color,metal,rough,coat=0):
 a=b.data.materials.new(name)
 a.use_nodes=True
 p=a.node_tree.nodes.get("Principled BSDF").inputs
 p['Base Color'].default_value=(*color,1)
 p['Metallic'].default_value=metal
 p['Roughness'].default_value=rough
 p['Coat Weight'].default_value=coat
 return a
steel=mat('Bright aluminium',(.72,.72,.735),.91,.22)
chrome=mat('Chrome',(.78,.8,.86),1,.105)
paper=mat('Ceramic',(.83,.81,.79),.14,.32,.09)
white=mat('Screen print',(.97,.97,.97),0,.43)
blue=mat('Ultramarine',(.006,.025,.72),.32,.27,.21)
cobalt=mat('Cobalt',(.001,.013,.54),.22,.29,.11)
rubber=mat('Rubber',(.012,.012,.017),.02,.4)
ink=mat('Ink',(.002,.002,.004),0,.55)
black=mat('Onyx',(.009,.009,.012),.62,.23,.25)
red=mat('Tangerine',(1,.052,.006),.27,.26,.2)
def finish(a,ma,edge=0):
 a.data.materials.append(ma)
 for face in a.data.polygons: face.use_smooth=True
 if edge:
  bevel=a.modifiers.new('Turned edge','BEVEL')
  bevel.width=edge
  bevel.segments=5
  a.modifiers.new('Normals','WEIGHTED_NORMAL')
 return a
def cyl(r,h,z,ma,edge=.008,x=0,y=0,n=144):
 b.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=h,location=(x,y,z))
 return finish(b.context.object,ma,edge)
def tor(r,t,z,ma,vertical=1):
 b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,major_segments=144,minor_segments=16,location=(0,0,z))
 a=finish(b.context.object,ma)
 a.scale.z=vertical
 return a
def sphere(r,z,ma,v):
 b.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=r,location=(0,0,z))
 a=finish(b.context.object,ma)
 a.scale.z=v
 return a
def batch(rows,ma):
 # local cuboids transformed about the spindle
 xyz=[];faces=[]
 for (r,t,z,w,d,h) in rows:
  i=len(xyz)
  for v in [-h,h]:
   for u in [-w,w]:
    for s in [-d,d]:
     x,y=u*.5,-r+s*.5
     xyz.append((cos(t)*x-sin(t)*y,sin(t)*x+cos(t)*y,z+v*.5))
  for f in [(0,1,3,2),(4,6,7,5),(4,5,1,0),(2,3,7,6),(1,5,7,3),(0,2,6,4)]:
   faces.append([i+j for j in f])
 mesh=b.data.meshes.new('Precision cut')
 mesh.from_pydata(xyz,[],faces)
 ob=b.data.objects.new('Cut',mesh)
 b.context.collection.objects.link(ob)
 ob.data.materials.append(ma)
 return ob
font=b.data.fonts.load('/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf')
def label(txt,size,r,z,t,ma=ink,spacing=1):
 b.ops.object.text_add()
 a=b.context.object
 f=a.data
 f.body=txt; f.size=size; f.font=font; f.align_x='CENTER';f.align_y='CENTER';f.space_character=spacing
 f.materials.append(ma)
 b.ops.object.convert(target='MESH')
 b.ops.object.mode_set(mode='EDIT')
 b.ops.mesh.select_all(action='SELECT')
 b.ops.mesh.subdivide(number_cuts=3)
 b.ops.object.mode_set(mode='OBJECT')
 for v in a.data.vertices:
  q=t+v.co.x/r
  v.co=(sin(q)*r,-cos(q)*r,z+v.co.y)
def barcode(r,z,t,h,ma=ink):
 rows=[];s=0
 for i in range(35):
  w=.004*(1+(i*i*3+i)%5)
  rows.append((r,t+s+w*.5,z,w*r,.004,h*(1.11 if i in [0,1,17,18,33,34] else 1)))
  s+=w+.006+(.003*(i%2))
 batch(rows,ma)
def joint(ma):
 # Cross-bored ceramic fitting
 ob=cyl(.303,1.62,0,ma,0)
 for k,n in enumerate([1,2,0,1,2]):
  part=cyl(.303 if k<2 else .112,1.6201 if k<2 else 2,0,ma,0,n=96)
  if n: part.rotation_euler[n-1]=pi/2
  b.context.view_layer.objects.active=ob
  boolean=ob.modifiers.new('Mould','BOOLEAN')
  boolean.operation='UNION' if k<2 else 'DIFFERENCE'
  boolean.object=part
  b.ops.object.modifier_apply(modifier=boolean.name)
  b.data.objects.remove(part,do_unlink=True)
 bevel=ob.modifiers.new('Soft radius','BEVEL')
 bevel.width=.023;bevel.segments=6;bevel.use_clamp_overlap=False
 norm=ob.modifiers.new('Normals','WEIGHTED_NORMAL')
 norm.weight=75
 return ob
def drum():
 cyl(.91,.12,-.545,rubber,.035)
 cyl(1,.035,-.516,chrome)
 cyl(1,1.02,0,steel,.045)
 cyl(.974,.043,.5,rubber)
 tor(.968,.022,.526,chrome)
 cyl(.95,.025,.533,steel)
 tor(.85,.014,.546,black)
 cyl(.82,.03,.551,rubber)
 tor(.675,.081,.577,black,.69)
 cyl(.622,.022,.566,ink)
 sphere(.325,.541,steel,.25)
 label('FORMANT®',.375,1.005,.193,-.39,spacing=.935)
 label('PERSONAL SOUND SYSTEM',.073,1.004,-.063,-.58)
 label('STEREO    /    24 BIT    /    96 KHZ',.047,1.004,-.173,-.58)
 label('F01     —     MODULAR SERIES',.052,1.004,-.35,-.58)
 barcode(1.001,-.214,.23,.264)
 for a in [-1.33,.08,1.19]: batch([(1,a,-.199,.004,.005,.358)],ink)
def fins():
 cyl(.943,.5,0,cobalt,.038)
 cyl(.98,.059,-.207,blue,.012)
 cyl(.98,.04,.214,blue,.012)
 tor(.91,.04,.231,blue)
 cyl(.874,.03,.25,black)
 tor(.813,.046,.26,rubber)
 cyl(.75,.04,.261,chrome)
 tor(.583,.027,.289,ink)
 cyl(.556,.03,.288,cobalt)
 obj=batch([(.968,i*pi/64,0,.028,.085,.396) for i in range(128)],blue)
 mod=obj.modifiers.new('Chamfer','BEVEL');mod.width=.007;mod.segments=3
def driver():
 cyl(.987,.27,-.046,paper,.045)
 cyl(.961,.04,-.189,chrome)
 cyl(.937,.02,.086,ink)
 tor(.939,.039,.101,chrome)
 tor(.841,.067,.111,rubber,.8)
 tor(.765,.019,.121,steel)
 cyl(.75,.025,.098,black)
 for i in range(13): tor(.36+.029*i,.013,.122-.0009*i,rubber,.72)
 sphere(.353,.104,chrome,.408)
 for i in range(8):cyl(.018,.008,.114,chrome,.002,.735*sin(i*pi/4),.735*cos(i*pi/4),16)
 barcode(.986,-.05,-1.07,.14)
 label('ACOUSTIC TRANSDUCER',.061,.991,-.05,.24)
def spindle():
 cyl(.434,.076,-.16,black,.02)
 cyl(.423,.29,0,chrome,.024)
 tor(.371,.026,.142,steel)
 cyl(.338,.06,.144,red,.012)
 cyl(.12,.06,.182,ink)
 cyl(.085,.16,.227,chrome)
def vinyl():
 cyl(1.325,.037,0,black,.014)
 for i in range(90):
  if i%19<17:tor(.473+i*.009,.0044,.019,black,.47)
 cyl(.439,.012,.021,blue,.005)
 for i in range(29):tor(.223+i*.007,.002,.027,blue)
 cyl(.118,.02,.027,ink)
def slip():
 cyl(1.29,.092,0,paper,.023)
 cyl(1.091,.011,.05,blue)
 batch([(1.18,i*pi/100,.05,.014,.09 if i%5 else .17,.011) for i in range(200)],ink)
 for i in range(18):tor(.34+.04*i,.006,.056,cobalt)
def deck():
 cyl(1.24,.105,-.178,black,.038)
 cyl(1.33,.361,0,steel,.034)
 cyl(1.331,.12,-.088,rubber)
 for j in range(3):batch([(1.33,i*pi/119+j*.012,-.126+j*.037,.017,.012,.018) for i in range(238)],chrome)
 cyl(1.27,.061,.19,chrome)
 cyl(1.19,.04,.228,rubber)
 label('FORMANT     DIRECT DRIVE',.085,1.337,.083,-.13)
for name,make,tilt,turn in [
 ('bass',drum,25,0),('keys',fins,25,0),('beat',driver,25,0),('air',lambda:joint(blue),25,.5),
 ('milk',lambda:joint(paper),32,.84),('ink',lambda:joint(rubber),18,.97),
 ('deck',deck,53,0),('slip',slip,53,0),('vinyl',vinyl,53,0),('pin',spindle,53,0)]:
 if '--' in sys.argv and name not in sys.argv[sys.argv.index('--')+1:]:continue
 for o in list(scene.objects):
  if o.type=='MESH': b.data.objects.remove(o,do_unlink=True)
 a=make()
 if turn:a.rotation_euler.z=turn
 aim(cam,(0,-8*cos(radians(tilt)),8*sin(radians(tilt))))
 scene.render.filepath=os.path.abspath('.motif/render/'+name+'.png')
 b.ops.render.render(write_still=True)

