#!/usr/bin/env python3
"""Prepare the immutable remote worldbook pointer AFTER an authorized content commit. No upload."""
import argparse,json,hashlib,re
from pathlib import Path

def pointer(folder,ref):
    folder=Path(folder);assert re.fullmatch(r'[0-9a-f]{40}',ref),'pin a commit SHA'
    raw=(folder/'manifest.json').read_bytes();m=json.loads(raw)
    assert m['repository']=='Yukari23333/MoJinUniverse' and m['format']=='mojin-book-v1'
    assert re.fullmatch(r'\d{1,5}\.\d{1,5}\.\d{1,5}',m['version'])
    for f in m['parts']:
        assert re.fullmatch(r'(?:base-\d{2}-)?(?:events|chapters|rules|characters|locations|organizations|concepts|worldview|markers)\.json',f['file'])
        b=(folder/f['file']).read_bytes();assert len(b)==f['bytes'] and hashlib.sha256(b).hexdigest()==f['sha256']
        assert len(json.loads(b))==f['count']
    return {'repository':m['repository'],'version':m['version'],'ref':ref,'path':f"dist/book/{m['version']}/manifest.json",'sha256':hashlib.sha256(raw).hexdigest()}
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('folder',type=Path);p.add_argument('commit');p.add_argument('output',type=Path);a=p.parse_args()
    a.output.write_text(json.dumps(pointer(a.folder,a.commit),ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print('Pointer generated locally; verify the commit contains these exact files before publishing.')
