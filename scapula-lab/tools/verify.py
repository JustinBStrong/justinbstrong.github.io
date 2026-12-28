"""Regression checks on the shipped model. These do not establish clinical validity."""
from pathlib import Path
import json
import numpy as np
from scipy.spatial.transform import Rotation

assets = Path(__file__).resolve().parents[1] / "assets"

def read(name):
    return json.loads((assets / (name + ".json")).read_text())

geometry = read("geometry")
assert geometry["bodies"] == ["thorax", "clavicle", "scapula", "humerus", "ulna", "radius", "hand"]
assert geometry["muscles"] == [
    "TrapeziusScapula_M",
    "TrapeziusScapula_S",
    "TrapeziusScapula_I",
    "TrapeziusClavicle_S",
    "SerratusAnterior_I",
    "SerratusAnterior_M",
    "SerratusAnterior_S",
    "Rhomboideus_S",
    "Rhomboideus_I",
    "LevatorScapulae",
    "PectoralisMinor",
]
assert "wrapThorax" in geometry and len(geometry["wrapThorax"]["dimensions"]) == 3

blade = np.array(geometry["meshes"]["scapula"]["v"]).reshape(-1, 3)
tip = blade[blade[:, 1].argmin()]

def world(pose, points):
    return Rotation.from_quat(pose[3:]).apply(points) + pose[:3]

def scap_euler_rel(b_th, b_sc):
    r_th = Rotation.from_quat(b_th[3:]).as_matrix()
    r_sc = Rotation.from_quat(b_sc[3:]).as_matrix()
    return Rotation.from_matrix(r_th.T @ r_sc).as_euler("YXZ", degrees=True)

def tip_rel_thorax(b_th, b_sc):
    r_th = Rotation.from_quat(b_th[3:]).as_matrix()
    return r_th.T @ (world(b_sc, tip) - np.array(b_th[:3]))

all_keys = (
    "plus", "plus_comp",
    "wall", "wall_comp",
    "punch", "punch_comp",
    "hug", "hug_comp",
    "arnold", "arnold_comp",
    "row", "row_comp",
    "flx01", "flx21", "abd01", "abd21",
)

for key in all_keys:
    frames = read(key)
    poses = np.array([f["b"] for f in frames])
    paths = np.array([f["p"] for f in frames])
    assert poses.shape == (len(frames), 7, 7)
    assert paths.shape == (len(frames), 11, 24, 3)
    assert np.isfinite(poses).all() and np.isfinite(paths).all()
    assert np.allclose(np.linalg.norm(poses[:, :, 3:], axis=2), 1, atol=1e-4)

    tips = np.array([tip_rel_thorax(b[0], b[2]) for b in poses])
    wrist = poses[:, 6, :3]

    if key.startswith(("flx", "abd")):
        act = np.array([f["a"] for f in frames])
        assert act.shape == (len(frames), 11) and np.all((0 <= act) & (act <= 1))
        assert np.all(np.diff([f["t"] for f in frames]) > 0)
        peak = np.argmax(wrist[:, 1])
        assert 0.3 * len(frames) < peak < 0.7 * len(frames)
        assert tips[peak, 2] > tips[0, 2]
        # Verify RMR lower trapezius is not stuck at a constant floor across the trial!
        assert np.ptp(act[:, 2]) > 0.01, (key, np.ptp(act[:, 2]))
    else:
        assert all("a" not in f for f in frames)
        if key == "plus":
            mid = (len(frames) - 1) // 2
            assert np.allclose(wrist, [0.44, -0.005, 0.182], atol=1e-4)
            assert poses[-1, 0, 0] < poses[mid, 0, 0]
            assert np.ptp(np.linalg.norm(wrist[mid:] - poses[mid:, 3, :3], axis=1)) < 1e-4
            assert tips[-1, 2] > tips[mid, 2]
            e_mid = scap_euler_rel(poses[mid, 0], poses[mid, 2])
            e_end = scap_euler_rel(poses[-1, 0], poses[-1, 2])
            assert e_end[1] < e_mid[1] - 3.0  # coupled upward rotation (-X)
            assert e_end[2] > e_mid[2] + 2.5  # coupled posterior tilt (+Z)
            lengths = np.linalg.norm(np.diff(paths[:, 4], axis=1), axis=2).sum(axis=1)
            assert lengths[-1] < lengths[mid]
        elif key == "plus_comp":
            mid = (len(frames) - 1) // 2
            assert np.allclose(wrist, [0.44, -0.005, 0.182], atol=1e-4)
            # Inferior angle lifts posteriorly (smaller X) and shrugs up (larger Y)
            assert tips[-1, 0] < tips[mid, 0] - 0.010
            assert tips[-1, 1] > tips[mid, 1] + 0.015
        elif key in ("wall", "wall_comp"):
            assert np.allclose(poses[:61, [4, 6], 0], 0.26, atol=1e-4)
            assert np.all(poses[61:, [4, 6], 0] < 0.26)
            assert np.allclose(poses[60:, 0, :3], poses[60, 0, :3], atol=1e-5)
            for mesh in geometry["meshes"].values():
                i = geometry["bodies"].index(mesh["body"])
                points = np.array(mesh["v"]).reshape(-1, 3)
                for fr in poses:
                    assert world(fr[i], points)[:, 0].max() < 0.296, (key, i)
            if key == "wall":
                e_top = scap_euler_rel(poses[60, 0], poses[60, 2])
                e_lift = scap_euler_rel(poses[-1, 0], poses[-1, 2])
                assert e_lift[2] - e_top[2] > 6.0, ("Wall lift-off posterior tilt too small", e_lift[2] - e_top[2])
                assert e_top[1] - e_lift[1] > 4.0, ("Wall lift-off upward rotation too small", e_top[1] - e_lift[1])
        elif key == "punch":
            assert np.ptp(poses[:, 0, :3], axis=0).max() < 1e-5
            assert wrist[-1, 0] > wrist[0, 0] and np.ptp(wrist[:, 1:], axis=0).max() < 1e-4
            lengths = np.linalg.norm(np.diff(paths[:, 4], axis=1), axis=2).sum(axis=1)
            assert lengths[-1] < lengths[0]
        elif key == "hug":
            assert wrist[0, 2] > wrist[-1, 2] > 0
            assert wrist[-1, 0] > wrist[0, 0]
            lengths = np.linalg.norm(np.diff(paths[:, 4], axis=1), axis=2).sum(axis=1)
            assert lengths[-1] < lengths[0]
        elif key == "arnold":
            e0 = scap_euler_rel(poses[0, 0], poses[0, 2])
            e1 = scap_euler_rel(poses[-1, 0], poses[-1, 2])
            # External rotation (-Y), upward rotation (-X), posterior tilt (+Z)
            assert e1[0] < e0[0] - 20.0, ("Arnold external rotation", e1[0] - e0[0])
            assert e1[1] < e0[1] - 25.0, ("Arnold upward rotation", e1[1] - e0[1])
            assert e1[2] > e0[2] + 20.0, ("Arnold posterior tilt", e1[2] - e0[2])
        elif key == "row":
            # Full protraction -> retraction glide: tip moves medially (smaller Z), rhomboids shorten
            assert tips[-1, 2] < tips[0, 2] - 0.035
            rh_len = np.linalg.norm(np.diff(paths[:, 8], axis=1), axis=2).sum(axis=1)
            sa_len = np.linalg.norm(np.diff(paths[:, 4], axis=1), axis=2).sum(axis=1)
            assert rh_len[-1] < rh_len[0] - 0.025
            assert sa_len[-1] > sa_len[0] + 0.030

    print(f"  {key:12s} ({len(frames):3d} frames) OK")

# Contrast check: every COMP exercise has worse anterior tilt (smaller Z Euler) and higher shrug than GOOD!
for ex in ("plus", "wall", "punch", "hug", "arnold", "row"):
    g = np.array([f["b"] for f in read(ex)])
    c = np.array([f["b"] for f in read(ex + "_comp")])
    eg = scap_euler_rel(g[-1, 0], g[-1, 2])
    ec = scap_euler_rel(c[-1, 0], c[-1, 2])
    tg = tip_rel_thorax(g[-1, 0], g[-1, 2])
    tc = tip_rel_thorax(c[-1, 0], c[-1, 2])
    assert ec[2] < eg[2] - 7.0, (ex, "comp should tilt more anteriorly", ec[2], eg[2])
    assert tc[0] < tg[0] - 0.010, (ex, "comp inferior angle should wing posteriorly", tc[0], tg[0])
    print(f"  contrast {ex:6s}: dTilt={ec[2]-eg[2]:+.1f}deg dWingX={(tc[0]-tg[0])*1000:+.1f}mm OK")

assert len(read("asset-manifest")["meshes"]) == 97
assert read("geometry-validation")["global"]["all_face_indices_valid"]
print("Atlas metadata (97 meshes) OK")
