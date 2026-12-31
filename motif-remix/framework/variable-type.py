"""Build width masters for animated display use from Motif's OFL fonts.
Only the Latin display set is included. Preserve original family metadata in the OFL files.
"""
from fontTools.ttLib import TTFont
from fontTools import subset,varLib
from fontTools.designspaceLib import DesignSpaceDocument,AxisDescriptor,SourceDescriptor
from pathlib import Path
from tempfile import TemporaryDirectory
from math import hypot
from sys import argv
root=Path('dist/type')
def build(path,family):
    with TemporaryDirectory() as d:
        design=DesignSpaceDocument()
        axis=AxisDescriptor()
        axis.name='Width'
        axis.tag='wdth'
        axis.minimum,axis.default,axis.maximum=(70,100,124)
        design.addAxis(axis)
        for w in (100,70,124):
            f=TTFont(path)
            opt=subset.Options()
            opt.hinting=False
            opt.layout_features=[]
            sub=subset.Subsetter(options=opt)
            sub.populate(unicodes=list(range(32,127))+list(range(160,256))+[769,8217,8212,338,339])
            sub.subset(f)
            for k in ['GPOS','GSUB','GDEF','kern','DSIG','hdmx']:
                if k in f: del f[k]
            for item in f['name'].names:
                if item.nameID in (1,3,4,6,16): item.string=family.encode(item.getEncoding())
                if item.nameID in (2,17): item.string='Regular'.encode(item.getEncoding())
            scale=w/100
            units=f['head'].unitsPerEm
            for name in f.getGlyphOrder():
                g=f['glyf'][name]
                adv,l=f['hmtx'][name]
                if g.isComposite():
                    for part in g.components:
                        if hasattr(part,'x'): part.x=round(part.x*scale)
                elif g.numberOfContours>0:
                    # Offset each side along the contour normal to hold the stem weight.
                    points=g.coordinates
                    old=list(points)
                    start=0
                    for last in g.endPtsOfContours:
                        for i in range(start,last+1):
                            x,y=old[i]
                            p=old[i-1 if i>start else last]
                            q=old[i+1 if i<last else start]
                            normal=lambda dx,dy: -dy/max(hypot(dx,dy),1)
                            nx=(normal(x-p[0],y-p[1])+normal(q[0]-x,q[1]-y))/2
                            points[i]=(round(x*scale+units*.025*nx*(1-scale)),y)
                        start=last+1
                    g.recalcBounds(f['glyf'])
                f['hmtx'][name]=(round(adv*scale),g.xMin if g.numberOfContours>0 else round(l*scale))
            master=SourceDescriptor()
            master.name=family+str(w)
            master.location={'Width':w}
            master.path=d+'/'+master.name+'.ttf'
            f.save(master.path)
            design.addSource(master)
        font=varLib.build(design)[0]
        font.save(root/(family+'.ttf'))
for file,family in [('CormorantGaramond_400Regular.ttf','Loom'),('CormorantGaramond_400Regular_Italic.ttf','Weft'),('Lora_400Regular.ttf','Folio'),(argv[1],'Grotesk'),(argv[2],'Poster')]:
    build(root/file,family)
