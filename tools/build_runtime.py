#!/usr/bin/env python3
"""Build immutable JS bundles from the normalized chapter database and templates."""
import argparse,json,re,subprocess,hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
MODULES=['mvu-loader','schema','plot-window','opening','status-bar']
PURE=['turn-operations','window-selection','chapter-state','chronology']
REPO='Yukari23333/MoJinUniverse'
def build(version,root=ROOT,output=None,check=True,module_names=None):
    root=Path(root)
    assert re.fullmatch(r'\d{1,5}\.\d{1,5}\.\d{1,5}',version),'invalid release version'
    db=json.loads((root/'data/chapters.json').read_text(encoding='utf-8'));meta=db['chapters'];ev=db['events'];ids=[e['id'] for e in ev];known=set(ids)
    assert len(ids)==len(known) and set(meta)=={i.split('-')[0] for i in ids},'duplicate or missing chapter/event'
    assert all(re.fullmatch(r'[A-Z]{3}-\d{6}-[A-Z]+',i) for i in ids),'invalid event ID'
    assert set(db['eventCast'])==known,'event cast mismatch'
    assert all(set(e['prerequisites'])<=known for e in ev),'unknown dependency'
    assert set(e['phase'] for e in ev)<={'pre','main'},'invalid event phase'
    graph={e['id']:e['prerequisites'] for e in ev};done=set();active=set()
    def visit(i):
        if i in active:raise ValueError('cyclic prerequisite: '+i)
        if i in done:return
        active.add(i)
        for p in graph[i]:visit(p)
        active.remove(i);done.add(i)
    for i in ids:visit(i)
    values={'RELEASE_VERSION':version,'CARD_VERSION':db['cardVersion'],'CHRONOLOGY':db['chronology'],'CHAPTER_IDS':list(meta),'EVENT_IDS':ids,'TIMELINE':[[e['id'],e['time'],e['prerequisites']] for e in ev],'META':meta,'PRE_EVENTS':[e['id'] for e in ev if e['phase']=='pre'],'EVENT_CAST':db['eventCast'],'OPENING_CHAPTERS':db['openingChapters'],'DAY_SYNOPSIS':db['daySynopsis'],'EVENT_ORDER':[[e['id'],e['date'],e['prerequisites'],e['time'],e['datePrecision'],e['timePrecision']] for e in ev],'ARC_NAMES':{k:v['name'] for k,v in meta.items()},'EVENT_TITLES':{e['id']:e['title'] for e in ev}}
    assets=json.loads((root/'data/assets.json').read_text(encoding='utf-8'))
    catalog=json.loads((root/assets['catalog']).read_text(encoding='utf-8'))
    assert assets['repository']==REPO and re.fullmatch(r'[a-f0-9]{40}',assets['ref']) and assets['schema']==catalog['schema']==1 and assets['path']==catalog['path']
    values['AVATAR_NAMES']=[name[:-4] for name in catalog['files'] if name.endswith('.png') and '_备选' not in name]
    values['AVATAR_BASES']=[f"https://cdn.jsdelivr.net/gh/{REPO}@{assets['ref']}/{assets['path']}/",f"https://raw.githubusercontent.com/{REPO}/{assets['ref']}/{assets['path']}/"]
    if module_names and 'book-manager' in module_names:
        values['BOOK_CONTRACT']=json.loads((root/'data/book-contract.json').read_text(encoding='utf-8'));values['BOOK_NAME']=db.get('worldbookDisplayName',db['worldbook'])
    if module_names and 'card-manager' in module_names:
        values['CARD_COMPONENTS']=json.loads((root/'data/card-components.json').read_text(encoding='utf-8'))
    output=Path(output) if output else root/'dist'/version;output.mkdir(parents=True,exist_ok=True)
    files={}
    for name in (MODULES if module_names is None else module_names):
        s=(root/'src/templates'/f'{name}.mjs.in').read_text(encoding='utf-8')
        s=re.sub(r'/\*@DATA:([A-Z_]+)@\*/',lambda m:json.dumps(values[m[1]],ensure_ascii=False,separators=(',',':')),s)
        for mod in PURE:s=s.replace(f'/*@MODULE:{mod}@*/',(root/'src'/f'{mod}.js').read_text(encoding='utf-8').replace('export function','function'))
        assert '/*@DATA:' not in s and '/*@MODULE:' not in s,'unresolved template'
        if check:subprocess.run(['node','--input-type=module','--check'],input=s,text=True,encoding='utf-8',check=True)
        b=s.encode('utf-8');(output/(name+'.js')).write_bytes(b);files[name]={'path':f'dist/{version}/{name}.js','sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b)}
    return {'repository':REPO,'protocol':1,'version':version,'cardVersion':db['cardVersion'],'worldbook':db['worldbook'],'files':files}
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('version');p.add_argument('--output',type=Path);a=p.parse_args();m=build(a.version,output=a.output);print(json.dumps(m,ensure_ascii=False,indent=2))
