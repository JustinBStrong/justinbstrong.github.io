"""Package the current GitHub Pages app as one self-contained HTML file."""
import base64
import json
from pathlib import Path
import sys

base = Path(__file__).resolve().parents[1]
assets = base / 'assets'
target = Path(sys.argv[1]) if len(sys.argv) == 2 else Path('Scapula-Lab.html')

def b64(p):
    return base64.b64encode(p.read_bytes()).decode('ascii')

def js(value):
    return json.dumps(value, separators=(',', ':')).replace('</', '<\\/')

doc = (base/'index.html').read_text()
css = (base/'style.css').read_text().replace('assets/DM.ttf', 'data:font/ttf;base64,' + b64(assets/'DM.ttf'))
doc = doc.replace('<link rel="stylesheet" href="./style.css">', '<style>' + css + '</style>')
doc = doc.replace('<script type="importmap">{"imports":{"three":"./vendor/three.module.js"}}</script>', '')
for f in ['LICENSE_geometry.md', 'LICENSE_data.txt', 'asset-manifest.json', 'anatomy.glb']:
    doc = doc.replace(f'href="assets/{f}"', f'id="offline-{f}" href="#" download="{f}"')
    doc = doc.replace(f'download="{f}" download', f'download="{f}"')

# In dependency order so that the browser can translate the imports into blob URLs.
modules = {
    'core': 'vendor/three.core.js', 'three': 'vendor/three.module.js',
    'buffers': 'utils/BufferGeometryUtils.js', 'gltf': 'vendor/GLTFLoader.js',
    'controls': 'vendor/OrbitControls.js', 'lessons': 'lessons.js',
    'viewer': 'viewer.js', 'app': 'app.js'
}
scripts = []
for name, path in modules.items():
    src = (base/path).read_text()
    for before, after in [('./three.core.js', 'core'), ('three', 'three'),
                          ('../utils/BufferGeometryUtils.js', 'buffers'),
                          ('./vendor/three.module.js', 'three'), ('./vendor/GLTFLoader.js', 'gltf'),
                          ('./vendor/OrbitControls.js', 'controls'), ('./viewer.js', 'viewer'),
                          ('./lessons.js', 'lessons')]:
        src = src.replace("from '" + before + "'", "from 'INLINE_" + after + "'")
    if name == 'viewer':
        a = src.index('const arr=async')
        b = src.index('function add(', a)
        src = src[:a] + "const arr=async id=>window.motionData[id]\n" + src[b:]
        src = src.replace("new GLTFLoader().loadAsync('./assets/anatomy.glb')",
                          "new GLTFLoader().parseAsync(await window.atlasFile.arrayBuffer(),'')")
    scripts.append((name, src))

data = ['geometry', 'plus', 'plus_comp', 'wall', 'wall_comp', 'punch', 'punch_comp', 'hug', 'hug_comp', 'arnold', 'arnold_comp', 'row', 'row_comp', 'flx01', 'flx21', 'abd01', 'abd21']
parts = ['<script>', '"use strict";']
parts.append('window.motionData={' + ','.join(js(k) + ':' + (assets/(k+'.json')).read_text() for k in data) + '};')
parts.append("""function unpack(s){
 const chunks=[];
 for(let i=0;i<s.length;i+=131072){
  const a=atob(s.slice(i,i+131072)),b=new Uint8Array(a.length);
  for(let j=0;j<a.length;j++)b[j]=a.charCodeAt(j);
  chunks.push(b)
 }
 return new Blob(chunks,{type:"model/gltf-binary"})
}""")
parts.append('window.atlasFile=unpack("' + b64(assets/'anatomy.glb') + '");')
parts.append('document.getElementById("offline-anatomy.glb").href=URL.createObjectURL(window.atlasFile);')
for f in ['LICENSE_geometry.md','LICENSE_data.txt','asset-manifest.json']:
    parts.append('document.getElementById("offline-'+f+'").href=URL.createObjectURL(new Blob([' +
                 js((assets/f).read_text()) + '],{type:"text/plain;charset=utf-8"}));')
parts.append('const modules={}; for(const [name,source] of ' + js(scripts) + r""" ){
 const code=source.replace(/from 'INLINE_(\w+)'/g,(_,dep)=>"from '"+modules[dep]+"'");
 modules[name]=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
}
import(modules.app).catch(e=>{
 console.error(e);
 document.getElementById('loading').textContent='Open this file in a browser with WebGL enabled.'
});
</script>""")
for path in [assets/'OFL.txt', assets/'LICENSE_content', base/'vendor/THREE-LICENSE.txt']:
    parts.append('<script type="text/plain">'+path.read_text()+'</script>')
doc = doc.replace('<script type="module" src="app.js"></script>', '\n'.join(parts))
assert 'window.motionData={' in doc and 'src="app.js"' not in doc and 'href="./style.css"' not in doc
target.write_text(doc)
print('Wrote', target, target.stat().st_size, 'bytes')
