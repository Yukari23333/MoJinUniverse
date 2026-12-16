#!/usr/bin/env python3
import hashlib,json,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
contract=json.loads((ROOT/'data/assets.json').read_text(encoding='utf-8'))
catalog=json.loads((ROOT/contract['catalog']).read_text(encoding='utf-8'))
folder=ROOT/contract['path']
assert contract['repository']=='Yukari23333/MoJinUniverse' and re.fullmatch(r'[a-f0-9]{40}',contract['ref'])
assert contract['path']==catalog['path'] and contract['schema']==catalog['schema']==1
assert set(p.name for p in folder.glob('*.png'))==set(catalog['files'])
for name,entry in catalog['files'].items():
    data=(folder/name).read_bytes()
    assert data.startswith(b'\x89PNG\r\n\x1a\n'), name
    assert len(data)==entry['bytes'], name
    assert hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()==entry['gitBlob'], name
assert len([n for n in catalog['files'] if '_备选' not in n])==97
print('Verified all',len(catalog['files']),'avatar blobs')
