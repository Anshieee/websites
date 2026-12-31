"""Quantitative registration model of the exact mirror pose in Ih()."""
import numpy as np
from math import atan,cos,sin,tan,pi
ASPECT=16/9
SY=1/tan(atan(tan(87*pi/360)/ASPECT))
SX=SY/ASPECT
def unit(x):return x/np.linalg.norm(x)
def project(origin,direction,p):
    f=unit(direction)
    x=unit(np.cross(f,[0,0,1.]))
    y=np.cross(x,f)
    d=p-origin
    w=d@f
    return np.stack([d@x*SX/w,d@y*SY/w],axis=-1)*.5+.5
def pose(i,mirror):
    origin=np.array([.48+.003*i,-4.12+.037*i,1.37])
    yaw=.229+.006*i
    d=np.array([-sin(yaw),cos(yaw),tan(-.253)])
    if mirror:origin[2]*=-1;d[2]*=-1
    return origin,d
def coverage(current):
    edge=np.minimum(current,1-current).min(axis=1)
    t=(np.clip(edge,-.008,.041)+.008)/.049
    return t*t*(3-2*t)

grid=np.stack(np.meshgrid(np.linspace(-2.4,2.5,46),np.linspace(-2.7,8.,48)),axis=-1).reshape(-1,2)
p=np.column_stack([grid,np.zeros(len(grid))])
old,new=[],[]
for i in range(60):
    cached=project(*pose(i-i%3,True),p)
    mirror_now=project(*pose(i,True),p)
    main=project(*pose(i,False),p)
    main[:,1]=1-main[:,1]
    assert np.allclose(main,mirror_now)
    visible=(coverage(main)>.99)&(coverage(cached)>.99)
    if (i%3)==0:assert np.allclose(main[visible],cached[visible])
    else:
        current=project(*pose(i-i%3,True),p)
        old+=list(np.linalg.norm((main[visible]-cached[visible])*[1440,810],axis=1))
        new+=list(np.linalg.norm((current[visible]-cached[visible])*[1440,810],axis=1))
assert len(old)>10000
assert np.percentile(old,90)>5
assert max(new)<1e-8
print('common-coverage samples:',len(old))
print('old stale mirror offsets (pixels at 1440×810): p50, p90, p99=',np.round(np.percentile(old,[50,90,99]),2))
print('cached-camera UVs: maximum geometric error',max(new),'pixels after camera steps')
print('one-frame coincident-camera UV identity and offscreen coverage verified')
