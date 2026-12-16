#!/usr/bin/env python3
"""Run public mock-host UI tests against the latest immutable testing bundle."""
import json,subprocess,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
m=json.loads((ROOT/'release-testing.json').read_text(encoding='utf-8'))
version=m['version']
tests=[('test-browser-v2.py',[])]
for module,test in [('card-manager','test-card-ui.py'),('floor','test-floor-ui.py'),('module-hub','test-module-ui.py'),('save-migration','test-save-ui.py')]:
    if module in m['modules']:
        tests.append((test,[version]))
for test,args in tests:
    subprocess.run([sys.executable,str(ROOT/'tests'/test),*args],cwd=ROOT,check=True)
print('Mock browser regression verified:',version,len(tests),'suites')
