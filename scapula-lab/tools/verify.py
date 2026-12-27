"""Regression checks on the shipped model. These do not establish clinical validity."""
from pathlib import Path
import json
import numpy as np
from scipy.spatial.transform import Rotation

assets = Path(__file__).resolve().parents[1] / 'assets'
def read(name):
    return json.loads((assets / (name + '.json')).read_text())

geometry = read('geometry')
assert geometry['bodies'] == ['thorax','clavicle','scapula','humerus','ulna','radius','hand']
assert geometry['muscles'][4:] == ['SerratusAnterior_I','SerratusAnterior_M','SerratusAnterior_S']
blade = np.array(geometry['meshes']['scapula']['v']).reshape(-1, 3)
tip = blade[blade[:,1].argmin()]
def world(pose, points):
    return Rotation.from_quat(pose[3:]).apply(points) + pose[:3]

for key in ('plus','punch','wall','hug','flx01','flx21','abd01','abd21'):
    frames = read(key)
    poses = np.array([f['b'] for f in frames])
    paths = np.array([f['p'] for f in frames])
    assert poses.shape == (len(frames),7,7)
    assert paths.shape == (len(frames),7,24,3)
    assert np.isfinite(poses).all() and np.isfinite(paths).all()
    assert np.allclose(np.linalg.norm(poses[:,:,3:], axis=2),1,atol=1e-6)
    # The tip is measured relative to the thorax so moving the whole body
    # in space cannot be mistaken for protraction.
    tips = np.array([world(b[2], tip) - b[0,:3] for b in poses])
    wrist = poses[:,6,:3]
    if key.startswith(('flx','abd')):
        act = np.array([f['a'] for f in frames])
        assert act.shape == (len(frames),7) and np.all((0<=act)&(act<=1))
        assert np.all(np.diff([f['t'] for f in frames])>0)
        peak = np.argmax(wrist[:,1])
        assert 0.3*len(frames)<peak<0.7*len(frames)
        assert tips[peak,2]>tips[0,2]
    else:
        assert all('a' not in f for f in frames)
        start = 50 if key=='plus' else 0
        assert tips[-1,2] > tips[start,2]
        if key in ('plus','hug','punch'):
            # Inferior modeled serratus path shortens during the reach.
            lengths = np.linalg.norm(np.diff(paths[:,4], axis=1),axis=2).sum(axis=1)
            assert lengths[-1]<lengths[start]
    if key=='plus':
        assert np.allclose(wrist, [.44,-.005,.182],atol=1e-6)
        assert poses[-1,0,0]<poses[50,0,0]
        assert np.ptp(np.linalg.norm(wrist[50:]-poses[50:,3,:3],axis=1))<1e-5
    if key=='wall':
        assert np.allclose(poses[:101,[4,6],0],.26)
        assert np.all(poses[101:,[4,6],0]<.26)
        assert tips[100,1]>tips[0,1]
        assert np.allclose(poses[100:,0,:3],poses[100,0,:3])
        for mesh in geometry['meshes'].values():
            i = geometry['bodies'].index(mesh['body'])
            points = np.array(mesh['v']).reshape(-1,3)
            for frame in poses:
                assert world(frame[i],points)[:,0].max() < .296
    if key=='punch':
        assert np.ptp(poses[:,0,:3],axis=0).max()<1e-6
        assert wrist[-1,0]>wrist[0,0] and np.ptp(wrist[:,1:],axis=0).max()<1e-6
    if key=='hug':
        assert wrist[0,2]>wrist[-1,2]>0
        assert wrist[-1,0]>wrist[0,0]
    print(key, len(frames),'poses OK')
assert len(read('asset-manifest')['meshes'])==85
assert read('geometry-validation')['global']['all_face_indices_valid']
print('Atlas metadata OK')
