from pathlib import Path
import os, json, xml.etree.ElementTree as et
import opensim as o, numpy as np
import scipy.io
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation

root = Path(__file__).resolve().parent
d = Path(os.environ.get("RMR_PATH", root / "rmr-solver")).resolve()
out = root.parent / "assets"
p = d / "OpenSim Models" / "for CMC" / "TSM_subject_CMC_noWeight.osim"
xml = et.parse(p)
constraint = xml.find(".//PointConstraint")
pts = [o.Vec3(*map(float, constraint.findtext("location_body_" + str(i)).split())) for i in (1, 2)]

# 11 key scapulothoracic muscles (indices into TSM_subject_CMC_noWeight / RMR ForceSet):
# 0..3 Trapezius, 4..6 Serratus anterior, 7..8 Rhomboids, 9 Levator scapulae, 23 Pectoralis minor.
MUSCLE_IDXS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 23]

def model(file):
    global m, s, c, b
    m = o.Model(str(file))
    s = m.initSystem()
    c = [m.getCoordinateSet().get(i) for i in range(17)]
    b = {m.getBodySet().get(i).getName(): m.getBodySet().get(i) for i in range(7)}
    for x in c:
        x.setLocked(s, False)

def pose(x):
    for a, v in zip(c, x):
        a.setValue(s, float(v), False)
    m.realizePosition(s)

def xyz(key, point=None):
    return b[key].findStationLocationInGround(s, point if point is not None else o.Vec3(0)).to_numpy().copy()

def ac():
    return xyz("scapula", pts[1]) - xyz("clavicle", pts[0])

def read(name):
    file = next((d / "Results" / "CMC analysis" / name).glob("*states.sto"))
    labels = file.read_text().splitlines()[6].split()
    ar = np.loadtxt(file, skiprows=7)
    return (
        ar[:, 0],
        ar[:, [i for i, k in enumerate(labels) if k.endswith("/value")]],
        ar[:, [i for i, k in enumerate(labels) if k.endswith("/activation")]],
        labels,
    )

def read_rmr(name):
    """Read synchronized IK kinematics (.mot) and Belli et al. (2023) RMR-with-GH activations (.mat)."""
    upper = name.upper()
    mot_file = d / "Results" / "IK solutions" / f"{upper}.mot"
    lines = mot_file.read_text().splitlines()
    end_hdr = next(i for i, l in enumerate(lines) if l.strip() == "endheader")
    in_deg = any("inDegrees=yes" in l for l in lines[:end_hdr])
    cols = lines[end_hdr + 1].split()
    ar = np.loadtxt(lines[end_hdr + 2 :])
    coord_names = [v.getName() for v in c]
    assert cols[0] == "time" and cols[1:] == coord_names, (cols, coord_names)
    t = ar[:, 0]
    q = ar[:, 1:].copy()
    if in_deg:
        for i, coord in enumerate(c):
            if coord.getMotionType() == o.Coordinate.Rotational:
                q[:, i] = np.deg2rad(q[:, i])
    mat_file = d / "Results" / "RMR_with_GH" / f"muscle_activations_{upper}.mat"
    xsol = scipy.io.loadmat(mat_file)["xsol"]
    assert len(xsol) == len(t), (len(xsol), len(t))
    act = xsol[:, MUSCLE_IDXS].copy()
    assert act.min() > -1e-4 and act.max() < 1.0 + 1e-4, (act.min(), act.max())
    act = np.clip(act, 0.0, 1.0)
    return t, q, act

def wrap_thorax():
    for w in xml.findall(".//WrapEllipsoid"):
        if w.get("name") == "Thorax":
            return {
                "translation": [round(float(x), 6) for x in w.findtext("translation").split()],
                "rotation": [round(float(x), 6) for x in w.findtext("xyz_body_rotation").split()],
                "dimensions": [round(float(x), 6) for x in w.findtext("dimensions").split()],
            }
    raise RuntimeError("Thorax WrapEllipsoid not found")

def geometry():
    meshes = {}
    for body in xml.iter("Body"):
        for mesh in body.iter("Mesh"):
            path = p.parent / "Geometry" / mesh.findtext("mesh_file")
            r = et.parse(path)
            x = np.fromstring(r.find(".//Points/DataArray").text, sep=" ").reshape(-1, 3) * np.fromstring(
                mesh.findtext("scale_factors"), sep=" "
            )
            ids, offsets = [
                np.fromstring(a.text, sep=" ", dtype=int)
                for a in r.findall(".//Polys/DataArray")
                if a.text and a.text.strip()
            ]
            faces = []
            for i, j in zip(np.r_[0, offsets[:-1]], offsets):
                for k in range(i + 1, j - 1):
                    faces.extend([ids[i], ids[k], ids[k + 1]])
            assert min(faces) >= 0 and max(faces) < len(x)
            meshes[path.stem] = dict(body=body.get("name"), v=x.round(6).ravel().tolist(), f=np.array(faces).tolist())
    return meshes

def paths(idx):
    g = m.getMuscles().get(idx).getGeometryPath()
    pts_set = g.getCurrentPath(s)
    segments = []
    for j in range(pts_set.getSize()):
        a = pts_set.get(j)
        if a.getConcreteClassName() == "PathWrapPoint":
            w = o.PathWrapPoint.safeDownCast(a).getWrapPath(s)
            if w.getSize():
                segments.extend(
                    [a.getParentFrame().findStationLocationInGround(s, w.get(k)).to_numpy().copy() for k in range(1, w.getSize() - 1)]
                )
        segments.append(a.getLocationInGround(s).to_numpy().copy())
    dist = np.r_[0, np.cumsum(np.linalg.norm(np.diff(segments, axis=0), axis=1))]
    assert abs(dist[-1] - g.getLength(s)) < 0.003, (idx, dist[-1], g.getLength(s))
    return np.array([np.interp(np.linspace(0, dist[-1], 24), dist, col) for col in np.transpose(segments)]).T

def upright(q):
    q = q.copy()
    q[:6] = [0, 0, -0.14, 0, 0, 0]
    return q
