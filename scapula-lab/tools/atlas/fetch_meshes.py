"""Fetch the original atlas meshes using the published per-file source manifest."""
from pathlib import Path
from urllib.request import urlopen
import hashlib
import json
import shutil

dest = Path(__file__).resolve().parent
source = dest.parents[1] / 'assets/asset-manifest.json'
shutil.copyfile(source, dest / source.name)
folder = dest / 'original-stl'
folder.mkdir(exist_ok=True)
for mesh in json.loads(source.read_text())['meshes']:
    filename = folder / (mesh['id'] + '.stl')
    if not filename.exists():
        with urlopen(mesh['source_url'], timeout=60) as response:
            data = response.read()
    else:
        data = filename.read_bytes()
    if hashlib.sha256(data).hexdigest() != mesh['sha256']:
        raise ValueError('Source file changed for ' + mesh['id'])
    filename.write_bytes(data)

