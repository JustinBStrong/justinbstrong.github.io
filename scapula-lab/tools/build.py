from pathlib import Path
import opensim as o, numpy as np,xml.etree.ElementTree as et,json
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
root=Path(__file__).resolve().parent
import os
d=Path(os.environ.get('RMR_PATH',root/'rmr-solver')).resolve()
out=root.parent/'assets'
p=d/'OpenSim Models'/'for CMC'/'TSM_subject_CMC_noWeight.osim'
xml=et.parse(p)
constraint=xml.find('.//PointConstraint')
pts=[o.Vec3(*map(float,constraint.findtext('location_body_'+str(i)).split())) for i in (1,2)]
def model(file):
 global m,s,c,b
 m=o.Model(str(file));s=m.initSystem();c=[m.getCoordinateSet().get(i) for i in range(17)]
 b={m.getBodySet().get(i).getName():m.getBodySet().get(i) for i in range(7)}
 for x in c:x.setLocked(s,False)
def pose(x):
 for a,v in zip(c,x):a.setValue(s,float(v),False)
 m.realizePosition(s)
def xyz(key,point=None):
 return b[key].findStationLocationInGround(s,point if point is not None else o.Vec3(0)).to_numpy().copy()
def ac():return xyz('scapula',pts[1])-xyz('clavicle',pts[0])
def read(name):
 file=next((d/'Results'/'CMC analysis'/name).glob('*states.sto')); labels=file.read_text().splitlines()[6].split()
 ar=np.loadtxt(file,skiprows=7)
 return ar[:,0],ar[:,[i for i,k in enumerate(labels) if k.endswith('/value')]],ar[:,[i for i,k in enumerate(labels) if k.endswith('/activation')]],labels
def geometry():
 meshes={}
 for body in xml.iter('Body'):
  for mesh in body.iter('Mesh'):
   path=p.parent/'Geometry'/mesh.findtext('mesh_file')
   r=et.parse(path)
   x=np.fromstring(r.find('.//Points/DataArray').text,sep=' ').reshape(-1,3)*np.fromstring(mesh.findtext('scale_factors'),sep=' ')
   ids,offsets=[np.fromstring(a.text,sep=' ',dtype=int) for a in r.findall('.//Polys/DataArray') if a.text and a.text.strip()]
   faces=[]
   for i,j in zip(np.r_[0,offsets[:-1]],offsets):
    for k in range(i+1,j-1):faces.extend([ids[i],ids[k],ids[k+1]])
   assert min(faces)>=0 and max(faces)<len(x)
   meshes[path.stem]=dict(body=body.get('name'),v=x.round(7).ravel().tolist(),f=np.array(faces).tolist())
 return meshes
def paths(idx):
 g=m.getMuscles().get(idx).getGeometryPath();pts=g.getCurrentPath(s);segments=[]
 for j in range(pts.getSize()):
  a=pts.get(j)
  if a.getConcreteClassName()=='PathWrapPoint':
   w=o.PathWrapPoint.safeDownCast(a).getWrapPath(s)
   if w.getSize():
    t=a.getParentFrame().getTransformInGround(s)
    segments.extend([a.getParentFrame().findStationLocationInGround(s,w.get(k)).to_numpy().copy() for k in range(1,w.getSize()-1)])
  segments.append(a.getLocationInGround(s).to_numpy().copy())
 dist=np.r_[0,np.cumsum(np.linalg.norm(np.diff(segments,axis=0),axis=1))]
 assert abs(dist[-1]-g.getLength(s))<.003,(idx,dist[-1],g.getLength(s))
 return np.array([np.interp(np.linspace(0,dist[-1],24),dist,col) for col in np.transpose(segments)]).T
def upright(q):
 q=q.copy();q[:6]=[0,0,-.14,0,0,0];return q
def trial(q):
 pose(q)
 return np.r_[ac()*1000,xyz('humerus')*1000,xyz('hand')*1000,paths(4)[0]*1000]
if __name__=='__main__':
 model(p);t,q,a,h=read('flx01')
 print('geometry',geometry().keys())
 x=upright(q[np.argmin(abs(t-1.58))]);print('base',np.degrees(x[6:]),trial(x))
 for i in range(6,15):
  y=x.copy();y[i]+=.12;print(i,np.round(trial(y)-trial(x),2))

