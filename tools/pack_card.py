#!/usr/bin/env python3
"""Keep the worldbook on the card; replace all runtime scripts with one bootstrap."""
import argparse,hashlib,json,re
from pathlib import Path
from build_runtime import ROOT,MODULES,REPO

def pack(card,manifest,bootstrap):
    data=card['data'];assert manifest['repository']==REPO and manifest['protocol']==1
    assert manifest['cardVersion']==data['character_version'] and manifest['worldbook']==data['character_book']['name']==data['extensions']['world'],'release/card contract mismatch'
    assert re.fullmatch(r'[a-f0-9]{40}',manifest['ref']),'release must pin a commit'
    scripts=data['extensions']['tavern_helper']['scripts'];assert len(scripts)==len(MODULES)
    for s,n in zip(scripts,MODULES,strict=True):
        b=s['content'].encode('utf-8');f=manifest['files'][n]
        assert hashlib.sha256(b).hexdigest()==f['sha256'] and len(b)==f['bytes'],f'module mismatch: {n}'
    # ES exports remain legal in a TavernHelper script; remove them for hosts wrapping the code.
    bootstrap=re.sub(r'(?m)^export ', '',bootstrap)
    s=scripts[0].copy();s.update(name='魔禁宇宙 · 远程加载',info='统一校验并启动整包运行时',content=bootstrap+'\nvoid bootstrap('+json.dumps(manifest,ensure_ascii=False,separators=(',',':'))+');\n')
    data['extensions']['tavern_helper']['scripts']=[s]
    data['creator_notes']+=' 本卡采用独立仓库 MoJinUniverse 远程整包加载，初始发布版本 '+manifest['version']+'；无法启动时可改用同版本完整内嵌卡。'
    return card
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('inline_card',type=Path);p.add_argument('output',type=Path);p.add_argument('--manifest',type=Path,default=ROOT/'release.json');a=p.parse_args()
    c=pack(json.loads(a.inline_card.read_text(encoding='utf-8')),json.loads(a.manifest.read_text(encoding='utf-8')),(ROOT/'loaders/bootstrap.mjs').read_text(encoding='utf-8'))
    a.output.write_text(json.dumps(c,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
