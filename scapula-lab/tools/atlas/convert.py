from pathlib import Path
import json, numpy as np, trimesh

out = Path(__file__).parent
manifest = json.load(open(out / "asset-manifest.json"))
scenes = {k: trimesh.Scene() for k in ["anatomy", "bones", "muscles"]}
for a in manifest["meshes"]:
    mesh = trimesh.load_mesh(out / "original-stl" / (a["id"] + ".stl"), process=False)
    mesh.merge_vertices(digits_vertex=5)
    a["original_triangles"] = len(mesh.faces)
    a["original_vertices"] = len(mesh.vertices)
    a["original_bounds"] = mesh.bounds.tolist()
    n = a["name"]
    is_sa = "serratus anterior" in n
    is_sp = "serratus posterior" in n
    is_stab = any(s in n for s in ["pectoralis minor", "rhomboid", "levator scapulae"])
    muscle = is_sa or is_sp or is_stab or any(s in n for s in ["trapezius", "pectoralis", "deltoid", "latissimus", "subscapularis"])
    group = "serratus" if is_sa else "serratus_posterior" if is_sp else "stabilizers" if is_stab else "superficial" if muscle else "skeleton"
    a["layer"] = group
    cap = 45000 if is_sa else 30000 if "scapula" in n else 14000 if (is_stab or is_sp) else 18000 if muscle else 6500
    target = min(len(mesh.faces), max(int(len(mesh.faces) * 0.28), cap))
    if len(mesh.faces) > target:
        simplified = mesh.simplify_quadric_decimation(face_count=target)
        if np.abs(simplified.bounds - mesh.bounds).max() <= 0.5:
            mesh = simplified
            a["simplification"] = "quadric edge collapse"
        else:
            a["simplification"] = "none (bounds-change safeguard retained original)"
    else:
        a["simplification"] = "none (already within face budget)"
    a["triangles"] = len(mesh.faces)
    a["vertices"] = len(mesh.vertices)
    a["bounds"] = mesh.bounds.tolist()
    a["bounds_max_abs_change_mm"] = float(np.abs(np.array(a["bounds"]) - np.array(a["original_bounds"])).max())
    mesh.metadata = {"name": n, "fma_id": a["id"], "layer": group, "source": "BodyParts3D 3.0", "license": "CC BY-SA 2.1 Japan"}
    color = [232,219,188,255] if not muscle else [247,157,60,255] if is_sa else [150,110,190,255] if is_stab else [160,145,120,255] if is_sp else [205,92,79,255]
    mesh.visual = trimesh.visual.TextureVisuals(material=trimesh.visual.material.PBRMaterial(name=group, baseColorFactor=color, metallicFactor=0, roughnessFactor=0.72))
    for key in ["anatomy", "muscles" if muscle else "bones"]:
        scenes[key].add_geometry(mesh, geom_name=a["id"], node_name=a["id"])
for key, scene in scenes.items():
    path = out / (key + ".glb")
    path.write_bytes(scene.export(file_type="glb"))
json.dump(manifest, open(out / "asset-manifest.json", "w"), indent=2)
