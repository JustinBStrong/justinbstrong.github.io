from plan import *
import plan, build

out.mkdir(exist_ok=True)

def save(name, obj):
    f = out / (name + ".json")
    f.write_text(json.dumps(obj, separators=(",", ":"), allow_nan=False))
    print(f"  {name:14s}: {f.stat().st_size:8d} bytes")

def transform(body):
    t = body.getTransformInGround(build.s)
    q = t.R().convertRotationToQuaternion()
    return [*t.p().to_numpy().copy(), *[q.get(i) for i in (1, 2, 3, 0)]]

def frame(q, act=None):
    pose(q)
    err = np.linalg.norm(ac())
    assert err < 0.00015, err
    assert all(a.getRangeMin() - 1e-4 < v < a.getRangeMax() + 1e-4 for a, v in zip(build.c, q)), q
    bodies = np.array([transform(k) for k in build.b.values()])
    segs = np.stack([paths(i) for i in MUSCLE_IDXS])
    a = dict(b=bodies.round(6).tolist(), p=segs.round(5).tolist())
    if act is not None:
        assert len(act) == len(MUSCLE_IDXS) and min(act) >= 0 and max(act) <= 1
        a["a"] = act.round(4).tolist()
    return a

init()
muscle_names = [build.m.getMuscles().get(i).getName() for i in MUSCLE_IDXS]
save(
    "geometry",
    dict(
        meshes=geometry(),
        bodies=list(build.b),
        muscles=muscle_names,
        wrapThorax=wrap_thorax(),
    ),
)

specs = [
    ("plus", np.linspace(-1.0, 1.0, 81)),
    ("wall", np.r_[np.linspace(0.0, 1.0, 61), np.linspace(1.0, 1.15, 13)[1:]]),
    ("punch", np.linspace(0.0, 1.0, 61)),
    ("hug", np.linspace(0.0, 1.0, 61)),
    ("arnold", np.linspace(0.0, 1.0, 65)),
    ("row", np.linspace(0.0, 1.0, 61)),
]

for ex, us in specs:
    for comp in (False, True):
        key = ex + ("_comp" if comp else "")
        fr = []
        for u in us:
            q = arm(float(u), ex, comp=comp)
            f = frame(q)
            if ex == "plus":
                assert np.linalg.norm(xyz("hand") - [0.44, -0.005, 0.182]) < 1e-5
            if ex == "wall" and u <= 1.0:
                assert abs(xyz("hand")[0] - 0.26) < 1e-5 and abs(xyz("ulna")[0] - 0.26) < 1e-5
            if ex == "wall" and u > 1.0:
                assert xyz("hand")[0] < 0.26 and xyz("ulna")[0] < 0.26
            fr.append(f)
        save(key, fr)

# Export Belli et al. (2023) RMR-with-GH-stability arm-raise simulations!
for ex, start, end in [("flx01", 0.48, 6.28), ("abd01", 3.0, 9.9), ("flx21", 0.24, 5.04), ("abd21", 0.68, 6.88)]:
    model(p if ex.endswith("01") else p.with_name("TSM_subject_CMC_2kgWeight.osim"))
    ts, qs, aa = read_rmr(ex)
    fr = []
    for t in np.linspace(start, end, round(25 * (end - start)) + 1):
        i = np.argmin(abs(ts - t))
        f = frame(qs[i], aa[i])
        f["t"] = round(float(ts[i]), 4)
        fr.append(f)
    save(ex, fr)
