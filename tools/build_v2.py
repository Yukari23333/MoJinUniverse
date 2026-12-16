#!/usr/bin/env python3
"""Build a protocol-2 release. Keep legacy release.json untouched."""
import argparse,json,re
from pathlib import Path
from build_runtime import ROOT,build,MODULES
def build_v2(version,output=None):
    config=json.loads((ROOT/'data/runtime.json').read_text(encoding='utf-8'))
    modules=config['modules'];protocols=config['protocols']
    assert modules[:len(MODULES)]==MODULES and len(modules)==len(set(modules)) and len(modules)<=32
    assert all(re.fullmatch(r'[a-z][a-z0-9-]{0,63}',n) for n in modules)
    assert protocols['loader']==2 and all(type(protocols[k]) is int and protocols[k]>0 for k in ('save','book','extension'))
    m=build(version,output=output,module_names=modules)
    return {**m,'protocol':2,'protocols':protocols,'modules':modules}
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('version');p.add_argument('--output',type=Path);a=p.parse_args();print(json.dumps(build_v2(a.version,a.output),ensure_ascii=False,indent=2))
