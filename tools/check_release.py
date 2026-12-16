#!/usr/bin/env python3
"""Verify the committed release and check deterministic source builds."""
import hashlib,json,subprocess,tempfile
from pathlib import Path
from build_runtime import ROOT,build,MODULES
if (ROOT/'release-v2.json').exists():
    raise SystemExit(subprocess.call(['python',str(ROOT/'tools/check_v2.py')],cwd=ROOT))
m=json.loads((ROOT/'release.json').read_text(encoding='utf-8'))
with tempfile.TemporaryDirectory() as d:
    result=build(m['version'],output=d)
    assert result=={k:v for k,v in m.items() if k!='ref'},'release does not match source'
    for name in MODULES:
        f=m['files'][name];p=ROOT/f['path'];b=p.read_bytes()
        assert b==(Path(d)/(name+'.js')).read_bytes() and hashlib.sha256(b).hexdigest()==f['sha256'] and len(b)==f['bytes'],f'mismatch: {name}'
subprocess.run(['node',str(ROOT/'tests/test-runtime.mjs'),str(ROOT/m['files']['plot-window']['path'])],check=True,cwd=ROOT)
subprocess.run(['node',str(ROOT/'tests/test-loader.mjs')],check=True,cwd=ROOT)
print('Release verified:',m['version'],m['ref'])
