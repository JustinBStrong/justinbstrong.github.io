from build import *
import build
def solve(q,idx,res):
 y=q.copy()
 def f(x):
  y[idx]=x;pose(y)
  return res()
 z=least_squares(f,y[idx],ftol=1e-12,gtol=1e-12,xtol=1e-12,max_nfev=55)
 f(z.x)
 assert np.linalg.norm(z.fun)<1e-5,(z.x,z.fun)
 return y
def arm(u,mode):
 q=upright(moving[np.argmin(abs(times-(1.62+u*.63 if mode=='wall' else 1.62)))])
 if mode=='wall':
  lift=max(0,u-1)/.12
  # Resample the rise smoothly
  k=1.62+.63*u
  q=upright(np.array([np.interp(k,times,x) for x in moving.T]))
 else:
  q[8]+=(.31*max(0,u)-.08+.075*min(0,u) if mode!='hug' else .32*u-.17)
 x=solve(q,[6,7,11],ac)
 if mode=='wall':
  x[15]=np.deg2rad(90-u*49)
  x[14]=-.7
  def fun():
   el=xyz('ulna')-xyz('humerus')
   fore=xyz('hand')-xyz('ulna')
   return [xyz('ulna')[2]-.195,el[1]-.254*np.sin(np.deg2rad(u*49)),fore[0]+.009*lift,fore[2]+.030]
  x=solve(x,[12,13,14,15],fun)
  x[3]=.26-xyz('ulna')[0] if u<=1 else arm(1,'wall')[3];pose(x)
 else:
  x[15]=np.deg2rad(20 if mode=='hug' else 0)
  if mode=='hug':
   # Aim arms slightly down; arc from wide to almost joined
   x[12]=.35+u
   x[14]=-.2
   def fun():
    v=xyz('hand')-xyz('humerus');a=1.04-u*1.27
    return [v[1]+.135,v[2]*np.cos(a)-v[0]*np.sin(a)]
   x=solve(x,[12,13],fun)
  else:
   x[14]=-.52
   if mode=='plus':x[15]=np.deg2rad(max(0,-u)*55)
   x=solve(x,[12,13],lambda:xyz('hand')[1:]-np.array([-.005,.182]))
   if mode=='plus':
    x[3]=.44-xyz('hand')[0];pose(x)
 return x
def init():
 global times,moving
 model(p);times,moving,*_=read('flx01')
if __name__=='__main__':
 init()
 for name in ['plus','wall']:
  for u in np.linspace(-1 if name=='plus' else 0,1,5):
   x=arm(u,name)
   print(name,u,'angles',np.round(np.degrees(x[6:16]),1),'chest',round(x[3],3),'shoulder,elbow,wrist,scap',np.round(np.array([xyz('humerus'),xyz('ulna'),xyz('hand'),paths(4)[0]])*1000).astype(int).tolist())

