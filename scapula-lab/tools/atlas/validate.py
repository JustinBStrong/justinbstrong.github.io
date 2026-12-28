from pathlib import Path
import json, numpy as np, trimesh

p = Path(__file__).parent
m = json.load(open(p / "asset-manifest.json"))
scene = trimesh.load(p / "anatomy.glb", force="scene")
rng = np.random.default_rng(196)
checks = {}
for fid in ["FMA13395","FMA13396","FMA13398","FMA13399","FMA23130","FMA13322","FMA13375","FMA13381","FMA13383","FMA32540","FMA13403","FMA13405"]:
    src = trimesh.load_mesh(p / "original-stl" / (fid + ".stl"))
    dst = scene.geometry[fid]
    points = src.vertices[rng.choice(len(src.vertices), min(len(src.vertices), 3000), replace=False)]
    _, dist, _ = trimesh.proximity.closest_point(dst, points)
    checks[fid] = {
        "sample_count": len(points),
        "sample_method": "seeded uniform sample of original vertices; one-way distance to simplified triangle surface; not a Hausdorff bound",
        "sample_max_distance_mm": float(dist.max()),
        "sample_mean_distance_mm": float(dist.mean()),
        "sample_p95_distance_mm": float(np.quantile(dist, 0.95)),
        "winding_consistent": bool(dst.is_winding_consistent),
        "watertight": bool(dst.is_watertight),
        "signed_volume": float(dst.volume),
    }
checks["global"] = {
    "meshes": len(scene.geometry),
    "triangles": sum(len(g.faces) for g in scene.geometry.values()),
    "max_bounds_change_mm": max(a["bounds_max_abs_change_mm"] for a in m["meshes"]),
    "all_vertices_finite": all(np.isfinite(g.vertices).all() for g in scene.geometry.values()),
    "all_face_indices_valid": all(g.faces.min() >= 0 and g.faces.max() < len(g.vertices) for g in scene.geometry.values()),
    "source_mappings_complete": set(scene.geometry) == set(a["id"] for a in m["meshes"]),
}
json.dump(checks, open(p / "geometry-validation.json", "w"), indent=2)
print(checks["global"])
