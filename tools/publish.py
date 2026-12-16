#!/usr/bin/env python3
"""Publish a new immutable version; only push when --push is explicitly supplied."""
import argparse,json,subprocess
from pathlib import Path
from build_runtime import ROOT,build,REPO

def git(*args):return subprocess.check_output(['git','-C',str(ROOT),*args],text=True,encoding='utf-8').strip()
if __name__=='__main__':
    if (ROOT/'release-v2.json').exists():raise SystemExit('Protocol 2 active: use tools/publish_v2.py')
    p=argparse.ArgumentParser();p.add_argument('version');p.add_argument('--push',action='store_true');a=p.parse_args()
    version=a.version;old=json.loads((ROOT/'release.json').read_text(encoding='utf-8'))
    if tuple(map(int,version.split('.')))<=tuple(map(int,old['version'].split('.'))):raise SystemExit('Use a newer release number; existing releases are immutable.')
    if git('status','--porcelain'):raise SystemExit('Commit source changes first; working tree must be clean.')
    if git('branch','--show-current')!='main':raise SystemExit('Publish from main only.')
    if REPO.lower() not in git('remote','get-url','origin').lower():raise SystemExit('Wrong origin repository.')
    if (ROOT/'dist'/version).exists():raise SystemExit('Version directory already exists.')
    subprocess.run(['node',str(ROOT/'tests/test-loader.mjs')],check=True,cwd=ROOT)
    manifest=build(version)
    subprocess.run(['node',str(ROOT/'tests/test-runtime.mjs'),str(ROOT/'dist'/version/'plot-window.js')],check=True,cwd=ROOT)
    git('add','dist/'+version);git('commit','-m','Build MoJinUniverse '+version);manifest['ref']=git('rev-parse','HEAD')
    (ROOT/'release.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    subprocess.run(['python',str(ROOT/'tools/check_release.py')],check=True,cwd=ROOT)
    git('add','release.json');git('commit','-m','Publish MoJinUniverse '+version)
    if a.push:git('push','origin','main')
    print('Prepared release '+version+' at '+manifest['ref']+(' and pushed.' if a.push else '; not pushed.'))
