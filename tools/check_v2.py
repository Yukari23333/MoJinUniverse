#!/usr/bin/env python3
"""Check current channel, immutable historical bundles and reproducible current sources."""
import argparse,hashlib,json,re,subprocess,tempfile
from pathlib import Path
from build_runtime import ROOT
from build_v2 import build_v2

def verify_files(m):
    assert re.fullmatch(r'[a-f0-9]{40}',m['ref']),'manifest must pin a commit'
    assert re.fullmatch(r'\d{1,5}\.\d{1,5}\.\d{1,5}',m['version'])
    assert m['repository']=='Yukari23333/MoJinUniverse'
    if m['protocol']==2:
        assert list(m['files'])==m['modules'] and len(set(m['modules']))==len(m['modules'])
    for n,f in m['files'].items():
        assert re.fullmatch(r'[a-z][a-z0-9-]{0,63}',n) and f['path']==f"dist/{m['version']}/{n}.js"
        b=(ROOT/f['path']).read_bytes();assert len(b)==f['bytes'] and hashlib.sha256(b).hexdigest()==f['sha256'],f'checksum mismatch: {n}'
        pinned=subprocess.check_output(['git','show',m['ref']+':'+f['path']],cwd=ROOT)
        assert pinned==b,f'pinned commit differs: {m["version"]}/{n}'

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--channel',choices=['stable','testing'],default='stable');a=p.parse_args()
    stable=json.loads((ROOT/'release-v2.json').read_text(encoding='utf-8'));testing=json.loads((ROOT/'release-testing.json').read_text(encoding='utf-8'));legacy=json.loads((ROOT/'release.json').read_text(encoding='utf-8'))
    for m in [stable,testing,legacy]:verify_files(m)
    # The checked-out source tracks the highest released channel, not historical builds.
    m=max([stable,testing],key=lambda v:tuple(map(int,v['version'].split('.'))));target=stable if a.channel=='stable' else testing
    with tempfile.TemporaryDirectory() as d:
        result=build_v2(m['version'],Path(d));assert result=={k:v for k,v in m.items() if k!='ref'},'release does not match current source'
        for n,f in m['files'].items():assert (Path(d)/(n+'.js')).read_bytes()==(ROOT/f['path']).read_bytes(),f'rebuild mismatch: {n}'
    subprocess.run(['node',str(ROOT/'tests/test-loader-v2.mjs')],check=True,cwd=ROOT)
    subprocess.run(['node',str(ROOT/'tests/test-runtime.mjs'),str(ROOT/target['files']['plot-window']['path'])],check=True,cwd=ROOT)
    if m['version']!=target['version']:subprocess.run(['node',str(ROOT/'tests/test-runtime.mjs'),str(ROOT/m['files']['plot-window']['path'])],check=True,cwd=ROOT)
    if 'book-manager' in m['modules']:
        subprocess.run(['node',str(ROOT/'tests/test-book-manager.mjs'),m['files']['book-manager']['path']],check=True,cwd=ROOT)
    if 'card-manager' in m['modules']:
        subprocess.run(['node',str(ROOT/'tests/test-card-manager.mjs'),m['files']['card-manager']['path']],check=True,cwd=ROOT)
    if 'floor' in m['modules']:
        subprocess.run(['node',str(ROOT/'tests/test-floor.mjs'),m['files']['floor']['path']],check=True,cwd=ROOT)
    if 'module-hub' in m['modules']:
        subprocess.run(['node',str(ROOT/'tests/test-module-hub.mjs'),m['files']['module-hub']['path']],check=True,cwd=ROOT)
    if 'save-migration' in m['modules']:
        subprocess.run(['node',str(ROOT/'tests/test-save-migration.mjs'),m['files']['save-migration']['path']],check=True,cwd=ROOT)
        subprocess.run(['python',str(ROOT/'tests/test-assets.py')],check=True,cwd=ROOT)
    subprocess.run(['python',str(ROOT/'tests/test-pack-v2.py')],check=True,cwd=ROOT)
    if 'save-migration' in m['modules']:
        subprocess.run(['node',str(ROOT/'tests/test-plot-scope.mjs'),m['files']['plot-window']['path']],check=True,cwd=ROOT)
    subprocess.run(['python',str(ROOT/'tests/test-source-worldbook.py')],check=True,cwd=ROOT)
    print('Verified:',target['version'],target['ref'],'current source:',m['version'])
