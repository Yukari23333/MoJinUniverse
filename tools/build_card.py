#!/usr/bin/env python3
"""Compile a local worldbook base against the versioned runtime database."""
import argparse,json,re
from pathlib import Path
from build_runtime import ROOT,MODULES,build
from chronology_build import apply_worldbook
from window_templates import compile_views

def make_card(base,version,root=ROOT):
    db=json.loads((root/'data/chapters.json').read_text(encoding='utf-8'))
    card=json.loads(Path(base).read_text(encoding='utf-8'));data=card['data'];entries=data['character_book']['entries']
    assert data['character_version']==db['cardVersion'] and data['character_book']['name']==data['extensions']['world'] and data['extensions']['world'] in (db['worldbook'],db.get('worldbookDisplayName',db['worldbook'])),'base card contract mismatch'
    expected={e['id'] for e in db['events']}
    actual={m[1] for e in entries if re.match(r'^\[\d{6}\]',e['comment']) for m in re.finditer(r'^###\s+([A-Z]{3}-\d{6}-[A-Z]+)\s*·',e['content'],re.M)}
    assert actual==expected,'worldbook event mismatch'
    apply_worldbook(entries,db['chronology']);compile_views(entries)
    build(version,root=root)
    scripts=data['extensions']['tavern_helper']['scripts'];assert len(scripts)==len(MODULES)
    for s,n in zip(scripts,MODULES,strict=True):s['content']=(root/'dist'/version/(n+'.js')).read_text(encoding='utf-8')
    return card
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('base',type=Path);p.add_argument('version');p.add_argument('output',type=Path);a=p.parse_args()
    a.output.parent.mkdir(parents=True,exist_ok=True);a.output.write_text(json.dumps(make_card(a.base,a.version),ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
