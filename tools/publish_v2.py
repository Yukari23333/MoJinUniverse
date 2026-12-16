#!/usr/bin/env python3
"""Publish a new v2 bundle; stable/test channels are independent."""
import argparse,json,subprocess
from pathlib import Path
from build_runtime import ROOT,REPO
from build_v2 import build_v2

def git(*args):return subprocess.check_output(['git','-C',str(ROOT),*args],text=True,encoding='utf-8').strip()
def ver(v):return tuple(map(int,v.split('.')))
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('version');p.add_argument('--channel',choices=['stable','testing'],default='testing');p.add_argument('--push',action='store_true');a=p.parse_args()
    stable=ROOT/'release-v2.json';testing=ROOT/'release-testing.json';target=stable if a.channel=='stable' else testing
    if git('status','--porcelain'):raise SystemExit('Commit source changes first; working tree must be clean.')
    if git('branch','--show-current')!='main' or REPO.lower() not in git('remote','get-url','origin').lower():raise SystemExit('Wrong branch or origin.')
    old=[json.loads(f.read_text(encoding='utf-8')) for f in (stable,testing)]
    if ver(a.version)<=max(ver(x['version']) for x in old) or (ROOT/'dist'/a.version).exists():raise SystemExit('Use a new immutable version above both channels.')
    if not __import__('re').fullmatch(r'\d{1,5}\.\d{1,5}\.\d{1,5}',a.version):raise SystemExit('Invalid version.')
    manifest=build_v2(a.version)
    subprocess.run(['node',str(ROOT/'tests/test-runtime.mjs'),str(ROOT/'dist'/a.version/'plot-window.js')],check=True,cwd=ROOT)
    if 'book-manager' in manifest['modules']:
        subprocess.run(['node',str(ROOT/'tests/test-book-manager.mjs'),manifest['files']['book-manager']['path']],check=True,cwd=ROOT)
    git('add','dist/'+a.version);git('commit','-m','Build MoJinUniverse '+a.version);manifest['ref']=git('rev-parse','HEAD')
    target.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    subprocess.run(['python',str(ROOT/'tools/check_v2.py'),'--channel',a.channel],check=True,cwd=ROOT)
    git('add',target.name);git('commit','-m','Publish '+a.channel+' '+a.version)
    if a.push:git('push','origin','main')
    print('Prepared',a.channel,a.version,manifest['ref'])
