#!/usr/bin/env python3
"""Check current channel, immutable historical bundles and reproducible current sources."""
import sys,argparse,hashlib,json,re,subprocess,tempfile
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
    subprocess.run([sys.executable,str(ROOT/'tools/check_local_cards.py')],check=True,cwd=ROOT)
    stable=json.loads((ROOT/'release-v2.json').read_text(encoding='utf-8'));testing=json.loads((ROOT/'release-testing.json').read_text(encoding='utf-8'));legacy=json.loads((ROOT/'release.json').read_text(encoding='utf-8'))
    for m in [stable,testing,legacy]:verify_files(m)
    if stable['version'] in ('0.34.0','0.34.1','0.45.7'):
        if stable['version']=='0.34.1':
            subprocess.run(['node','tests/stable-0341.mjs'],cwd=ROOT,check=True)
        subprocess.run(['node','tools/publish-0457.mjs' if stable['version']=='0.45.7' else 'tools/publish-0341.mjs' if stable['version']=='0.34.1' else 'tools/stable-0340.mjs','verify',stable['ref']],cwd=ROOT,check=True)
        for test in [['test-r19.mjs',stable['version']],['test-plot-scope.mjs',stable['files']['plot-window']['path'],stable['version']]]:
            subprocess.run(['node','tests/'+test[0],*test[1:]],cwd=ROOT,check=True)
        stable=json.loads((ROOT/'loaders/stable-0331.json').read_bytes())
        verify_files(stable)
    if stable['version']=='0.33.1':
        from stable_0331 import verify
        verify(stable)
        stable=json.loads((ROOT/'loaders/stable-0330.json').read_text(encoding='utf-8'))
        verify_files(stable)
    if stable['cardVersion']=='0.33.0':
        from stable_0330 import export, OUT
        export(stable,OUT,verify=True)
        subprocess.run(['node','tests/test-r19.mjs','0.33.0'],cwd=ROOT,check=True)
        stable=json.loads((ROOT/'loaders/legacy-0316.json').read_text(encoding='utf-8'))
        verify_files(stable)
    elif stable['cardVersion']=='0.32.1':
        from stable_0321 import verify
        verify(stable)
        # The historical template and fixtures describe 0.31.6, not 0.32.1.
        stable=json.loads((ROOT/'loaders/legacy-0316.json').read_text(encoding='utf-8'))
        verify_files(stable)
    # The checked-out source tracks the highest released channel, not historical builds.
    target=stable if a.channel=='stable' else testing
    # The r18 test snapshot has its own reproducible extraction pipeline; keep
    # the existing template regression suite on the unchanged stable release.
    if testing['cardVersion']=='0.32.0-r18':
        from build_r18 import build as build_r18, pack as pack_r18
        from book_pointer import pointer
        with tempfile.TemporaryDirectory() as td:
            tmp=Path(td);built,book=build_r18(tmp/'runtime',tmp/'book')
            assert built=={k:v for k,v in testing.items() if k!='ref'}
            for n,f in testing['files'].items():
                assert (tmp/'runtime'/(n+'.js')).read_bytes()==(ROOT/f['path']).read_bytes()
            for file in (tmp/'book').iterdir():
                local=ROOT/'dist/book'/testing['version']/file.name
                assert local.read_bytes()==file.read_bytes()
                assert subprocess.check_output(['git','show',testing['ref']+':'+local.relative_to(ROOT).as_posix()],cwd=ROOT)==file.read_bytes()
            assert pointer(tmp/'book',testing['ref'])==json.loads((ROOT/'book-testing-release.json').read_text(encoding='utf-8'))
            pack_r18(testing,book,tmp/'cards')
            for file in (tmp/'cards').iterdir():
                assert file.read_bytes()==(ROOT/'cards/0.32.0'/file.name).read_bytes()
        subprocess.run(['node',str(ROOT/'tests/test-r18-release.mjs')],check=True,cwd=ROOT)
        m=stable;target=stable
    else:
        m=max([stable,testing],key=lambda v:tuple(map(int,v['version'].split('.'))))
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
        subprocess.run([sys.executable,str(ROOT/'tests/test-assets.py')],check=True,cwd=ROOT)
    subprocess.run([sys.executable,str(ROOT/'tests/test-pack-v2.py')],check=True,cwd=ROOT)
    if 'save-migration' in m['modules']:
        subprocess.run(['node',str(ROOT/'tests/test-plot-scope.mjs'),m['files']['plot-window']['path']],check=True,cwd=ROOT)
    subprocess.run([sys.executable,str(ROOT/'tests/test-source-worldbook.py')],check=True,cwd=ROOT)
    print('Historical template regression:',target['version'],target['ref'],'current source:',m['version'])
