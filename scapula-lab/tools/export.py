from plan import *
import plan,build
out.mkdir(exist_ok=True)
def save(name,obj):
 f=out/(name+'.json')
 f.write_text(json.dumps(obj,separators=(',',':'),allow_nan=False))
 print(name,f.stat().st_size)
def transform(body):
 t=body.getTransformInGround(build.s);q=t.R().convertRotationToQuaternion()
 return [*t.p().to_numpy().copy(),*[q.get(i) for i in (1,2,3,0)]]
def frame(q,act=None):
 pose(q)
 err=np.linalg.norm(ac())
 assert err<.0001,err
 assert all(a.getRangeMin()-.00001<v<a.getRangeMax()+.00001 for a,v in zip(build.c,q)),q
 bodies=np.array([transform(k) for k in build.b.values()])
 segs=np.stack([paths(i) for i in range(7)])
 a=dict(b=bodies.round(7).tolist(),p=segs.round(6).tolist())
 if act is not None:
  assert len(act)==7 and min(act)>=0 and max(act)<=1
  a['a']=act.round(5).tolist()
 return a
init()
save('geometry',dict(meshes=geometry(),bodies=list(build.b),muscles=[build.m.getMuscles().get(i).getName() for i in range(7)]))
for ex in ['plus','punch','wall','hug']:
 fr=[]
 for u in np.linspace(-1 if ex=='plus' else 0,1.12 if ex=='wall' else 1,113 if ex=='wall' else 101):
  q=arm(u,ex);f=frame(q)
  if ex=='plus': assert np.linalg.norm(xyz('hand')-[.44,-.005,.182])<1e-6
  if ex=='wall' and u<=1: assert abs(xyz('hand')[0]-.26)<1e-6 and abs(xyz('ulna')[0]-.26)<1e-6
  if ex=='wall':
   assert abs(xyz('hand')[2]-.165)<1e-6
   if u>1: assert xyz('hand')[0]<.26 and xyz('ulna')[0]<.26
  fr.append(f)
 print('wrist',fr[0]['b'][-1][:3],fr[-1]['b'][-1][:3],'tip',fr[0]['p'][4][0],fr[-1]['p'][4][0])
 save(ex,fr)
for ex,start,end in [('flx01',.48,6.28),('abd01',3,9.9),('flx21',.24,5.04),('abd21',.68,6.88)]:
 model(p if ex.endswith('01') else p.with_name('TSM_subject_CMC_2kgWeight.osim'))
 ts,qs,aa,h=read(ex)
 assert [x.split('/')[2] for x in h if x.endswith('/activation')][:7]==[build.m.getMuscles().get(i).getName() for i in range(7)]
 assert [x.split('/')[-2] for x in h if x.endswith('/value')]==[v.getName() for v in build.c]
 fr=[]
 for t in np.linspace(start,end,round(25*(end-start))+1):
  i=np.argmin(abs(ts-t))
  f=frame(qs[i],aa[i,:7]);f['t']=float(ts[i]);fr.append(f)
 peak=np.argmax([v['b'][-1][1] for v in fr]);print(ex,peak/(len(fr)-1),np.max([v['a'] for v in fr],axis=0))
 save(ex,fr)

