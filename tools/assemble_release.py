#!/usr/bin/env python3
"""Assemble full importable cards and the classified book package from versioned sources."""
import argparse,json,hashlib
from pathlib import Path
from build_runtime import ROOT
from build_book import build_package,dump
from pack_v2 import pack
def assemble(manifest,output):
    if manifest['version'] in ('0.34.0','0.34.1','0.45.7'):
        v=manifest['version']
        import subprocess, shutil
        subprocess.run(['node','tools/publish-0457.mjs' if v=='0.45.7' else 'tools/publish-0341.mjs' if v=='0.34.1' else 'tools/stable-0340.mjs','verify',manifest['ref']],cwd=ROOT,check=True)
        assert manifest==json.loads((ROOT/'release-v2.json').read_bytes())
        output.mkdir(parents=True,exist_ok=True)
        for kind in ['remote','inline','worldbook']:
            path=ROOT/f'cards/{v}'/f'MoJinUniverse-{v}-{kind}.json'
            shutil.copyfile(path,output/path.name)
        return json.loads(path.read_bytes())
    if manifest['version']=='0.33.1':
        from stable_0331 import export
        return export(manifest,output)
    if manifest['cardVersion']=='0.33.0':
        from stable_0330 import export
        return export(manifest,output)
    if manifest['cardVersion']=='0.32.1':
        from stable_0321 import make
        import tempfile
        with tempfile.TemporaryDirectory() as temp:
            rebuilt,_,package=make(Path(temp),manifest['ref'],output)
            assert rebuilt==manifest
            return package
    if manifest['cardVersion']=='0.32.0-r18':
        import tempfile
        from build_r18 import build,pack as pack_r18
        with tempfile.TemporaryDirectory() as d:
            tmp=Path(d);built,package=build(tmp/'runtime',tmp/'book')
            assert built=={k:v for k,v in manifest.items() if k!='ref'}
            pack_r18(manifest,package,output)
            return package
    source=json.loads((ROOT/'card/source.json').read_text(encoding='utf-8'))
    source['data']['character_book']=json.loads((ROOT/'worldbook/source.json').read_text(encoding='utf-8'))
    output.mkdir(parents=True,exist_ok=True)
    base=output/'source.json'
    base.write_text(json.dumps(source,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    v=manifest['version']
    package=build_package(base,v)
    (output/f'MoJinUniverse-{v}-worldbook.json').write_text(dump(package)+'\n',encoding='utf-8')
    inline,remote=pack(source,manifest)
    for name,card in [('inline',inline),('remote',remote)]:
        (output/f'MoJinUniverse-{v}-{name}.json').write_text(json.dumps(card,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    base.unlink()
    return package
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--manifest',type=Path,default=ROOT/'release-v2.json');p.add_argument('--output',type=Path,required=True);a=p.parse_args()
    m=json.loads(a.manifest.read_text(encoding='utf-8'));pkg=assemble(m,a.output)
    print('Assembled cards and worldbook:',m['version'],pkg['manifest']['count'])
