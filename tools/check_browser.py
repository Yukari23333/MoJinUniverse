#!/usr/bin/env python3
"""Run public mock-host UI tests against the stable bundle."""
import json,subprocess,sys,tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
m=json.loads((ROOT/'loaders/legacy-0316.json').read_text(encoding='utf-8'))
version=m['version']
tests=[('test-browser-v2.py',[])]
for module,test in [('card-manager','test-card-ui.py'),('floor','test-floor-ui.py'),('module-hub','test-module-ui.py'),('save-migration','test-save-ui.py')]:
    if module in m['modules']:
        tests.append((test,[version]))
with tempfile.TemporaryDirectory() as temp:
    output=Path(temp)
    subprocess.run([sys.executable,str(ROOT/'tools/assemble_release.py'),'--manifest',str(ROOT/'loaders/legacy-0316.json'),'--output',temp],cwd=ROOT,check=True)
    tests.extend([
        ('test-book-ui.py',[str(output/f'MoJinUniverse-{version}-worldbook.json'),'--version',version]),
        ('test-ui-lifecycle.py',[str(output/f'MoJinUniverse-{version}-inline.json'),'--version',version]),
    ])
    for test,args in tests:
        subprocess.run([sys.executable,str(ROOT/'tests'/test),*args],cwd=ROOT,check=True)
subprocess.run([sys.executable,str(ROOT/'tools/build_r19.py')],cwd=ROOT,check=True)
subprocess.run([sys.executable,str(ROOT/'tests/test-r19-browser.py')],cwd=ROOT,check=True)
subprocess.run([sys.executable,str(ROOT/'tests/test-ui-lifecycle.py'),'local-output/r19/MoJinUniverse-0.32.0-r19-inline.json','--version','0.32.0-r19'],cwd=ROOT,check=True)
subprocess.run([sys.executable,str(ROOT/'tools/build_r20.py')],cwd=ROOT,check=True)
for cmd in [['test-r19-browser.py','r20'],['test-ui-lifecycle.py','local-output/r20/MoJinUniverse-0.32.0-r20-inline.json','--version','0.32.0-r20'],['test-r20-browser.py']]:
    subprocess.run([sys.executable,str(ROOT/'tests'/cmd[0]),*cmd[1:]],cwd=ROOT,check=True)
subprocess.run([sys.executable,str(ROOT/'tests/test-ui-lifecycle.py'),'cards/0.32.1/MoJinUniverse-0.32.1-inline.json','--version','0.32.1'],cwd=ROOT,check=True)
print('Mock browser regression verified:',version,len(tests),'suites')
