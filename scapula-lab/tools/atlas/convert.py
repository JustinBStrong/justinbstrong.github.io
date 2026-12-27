from pathlib import Path
import json,numpy as np,trimesh
out=Path(__file__).parent
manifest=json.load(open(out/'asset-manifest.json'))
scenes={k:trimesh.Scene() for k in ['anatomy','bones','muscles']}
for a in manifest['meshes']:
 mesh=trimesh.load_mesh(out/'original-stl'/(a['id']+'.stl'),process=False)
 mesh.merge_vertices(digits_vertex=5)
 a['original_triangles']=len(mesh.faces);a['original_vertices']=len(mesh.vertices)
 a['original_bounds']=mesh.bounds.tolist()
 n=a['name'];muscle=any(s in n for s in ['serratus','trapezius','pectoralis','deltoid','latissimus','subscapularis'])
 group='serratus' if 'serratus' in n else 'superficial' if muscle else 'skeleton'
 a['layer']=group
 # Keep serratus and scapula detailed. Else compress conservatively to web geometry.
 cap=45000 if 'serratus' in n else 30000 if 'scapula' in n else 18000 if muscle else 6500
 target=min(len(mesh.faces),max(int(len(mesh.faces)*.28),cap))
 if len(mesh.faces)>target:
  simplified=mesh.simplify_quadric_decimation(face_count=target)
  if np.abs(simplified.bounds-mesh.bounds).max()<=.5:
   mesh=simplified
   a['simplification']='quadric edge collapse'
  else:a['simplification']='none (bounds-change safeguard retained original)'
 else:a['simplification']='none (already within face budget)'
 a['triangles']=len(mesh.faces);a['vertices']=len(mesh.vertices);a['bounds']=mesh.bounds.tolist()
 a['bounds_max_abs_change_mm']=float(np.abs(np.array(a['bounds'])-np.array(a['original_bounds'])).max())
 mesh.metadata={'name':n,'fma_id':a['id'],'layer':group,'source':'BodyParts3D 3.0','license':'CC BY-SA 2.1 Japan'}
 color=[232,219,188,255] if not muscle else [205,92,79,255] if group!='serratus' else [247,157,60,255]
 mesh.visual=trimesh.visual.TextureVisuals(material=trimesh.visual.material.PBRMaterial(name=group,baseColorFactor=color,metallicFactor=0,roughnessFactor=.72))
 for key in ['anatomy','muscles' if muscle else 'bones']:
  scenes[key].add_geometry(mesh,geom_name=a['id'],node_name=a['id'])
 print(a['id'],n,a['original_triangles'],'to',a['triangles'],flush=True)
for key,scene in scenes.items():
 path=out/(key+'.glb');path.write_bytes(scene.export(file_type='glb'));print(path,len(path.read_bytes()),flush=True)
manifest['coordinate_system']={'units':'millimeters (inferred from adult anatomical dimensions)','x_positive':'subject left','y_positive':'posterior','z_positive':'superior','transform_to_Y_up':'x=x, y=z, z=-y; determinant +1'}
manifest['modifications']='Selected upper-body structures. STL indexed by welding coincident vertices to 5 decimal places in millimeter coordinates. Quadric edge collapse simplification where stated per mesh. Original coordinate frame and dimensions retained. GLB stores indexed positions; viewer should compute smooth vertex normals. Applied illustrative PBR colors. Exported GLB. No anatomical features added or repositioned.'
manifest['license']='CC BY-SA 2.1 Japan'
manifest['attribution']='BodyParts3D, © The Database Center for Life Science licensed under CC Attribution-Share Alike 2.1 Japan. STL conversion by Kevin Mattheus Moerman. GLB conversion and simplification for Scapula app.'
manifest['sources']=['https://github.com/Kevin-Mattheus-Moerman/BodyParts3D','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html','https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en','https://doi.org/10.1093/nar/gkn613']
json.dump(manifest,open(out/'asset-manifest.json','w'),indent=2)
