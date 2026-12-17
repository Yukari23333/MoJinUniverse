#!/usr/bin/env python3
"""Build a local, classified worldbook package. No upload or network side effects."""
import argparse, hashlib, json, re
from collections import defaultdict
from pathlib import Path
from build_runtime import ROOT

def dump(value):
    return json.dumps(value,ensure_ascii=False,separators=(',',':'))
def hash_text(text):
    return hashlib.sha256(text.encode('utf-8')).hexdigest()
def category(title):
    if re.match(r'^\[\d{6}\]',title): return 'events'
    if re.match(r'^\[篇章',title): return 'chapters'
    if re.match(r'^\[(InitVar|mvu_update|变量|规则)\]',title): return 'rules'
    if title.startswith('[人物]'): return 'characters'
    if re.match(r'^\[(地点|学校|国家)\]',title): return 'locations'
    if re.match(r'^\[(机构|暗部|教派|结社)\]',title): return 'organizations'
    if re.match(r'^\[(名词|生活)\]',title): return 'concepts'
    if title.startswith('[世界观]'): return 'worldview'
    return 'markers'
def read_card(path):
    c=json.loads(Path(path).read_text(encoding='utf-8'))['data'];book=c['character_book'];rows=book['entries']
    assert len({e['id'] for e in rows})==len(rows)==len({e['comment'] for e in rows}),'duplicate official id/title'
    assert all(type(e['id']) is int and 0<=e['id']<=2147483647 and e['comment'] and isinstance(e['content'],str) and isinstance(e['keys'],list) for e in rows),'bad official entry'
    return c,book

def contract_for(book,db):
    rows=book['entries']; names={e['comment'] for e in rows}
    expected={e['id']:e['date'][2:].replace('-','') for e in db['events']}
    actual={}
    for row in rows:
        if category(row['comment'])!='events':continue
        for event in re.findall(r'^###\s+([A-Z]{3}-\d{6}-[A-Z]+)\s*·',row['content'],re.M):
            assert event not in actual,'duplicate event '+event
            actual[event]=row['comment'][1:7]
    assert actual==expected,'book/runtime event mapping mismatch'
    chapters={m[1] for title in names if (m:=re.match(r'^\[篇章([A-Z]{3})\]',title))}
    assert chapters==set(db['chapters']),'book/runtime chapters mismatch'
    rules=sorted(e['comment'] for e in rows if category(e['comment'])=='rules')
    assert '[变量]变量列表' in rules and any(e['comment']=='[变量]变量列表' and '【MJU25·时点证据】' in e['content'] for e in rows)
    return {'events':dict(sorted(expected.items())),'chapters':sorted(chapters),'rules':rules}

def build_package(card,version,previous=(),root=ROOT):
    assert re.fullmatch(r'\d{1,5}\.\d{1,5}\.\d{1,5}',version),'invalid version'
    c,book=read_card(card); db=json.loads((root/'data/chapters.json').read_text(encoding='utf-8'));runtime=json.loads((root/'data/runtime.json').read_text(encoding='utf-8'))
    assert c['character_version']==db['cardVersion'] and book['name'] in (db['worldbook'],db.get('worldbookDisplayName',db['worldbook']))
    contract=contract_for(book,db)
    assert contract==json.loads((root/'data/book-contract.json').read_text(encoding='utf-8')),'contract changed; coordinate book/runtime protocol update first'
    parts={};meta=[]
    def add(group,rows):
        text=dump(rows);filename=group+'.json';size=len(text.encode('utf-8'))
        assert size<=4_000_000,'split oversized group before publishing'
        parts[filename]=text;meta.append({'file':filename,'count':len(rows),'bytes':size,'sha256':hash_text(text)})
    groups=defaultdict(list)
    for e in book['entries']:groups[category(e['comment'])].append(e)
    for key,rows in sorted(groups.items()):add(key,rows)
    for i,p in enumerate(previous,1):
        old,oldbook=read_card(p);assert oldbook['name'] in (db['worldbook'],db.get('worldbookDisplayName',db['worldbook'])) and old['character_version']==c['character_version'],'incompatible baseline'
        oldgroups=defaultdict(list)
        for e in oldbook['entries']:oldgroups[category(e['comment'])].append(e)
        for key,rows in sorted(oldgroups.items()):add(f'base-{i:02d}-{key}',rows)
    m={'format':'mojin-book-v1','repository':'Yukari23333/MoJinUniverse','version':version,'book':book['name'],'cardVersion':c['character_version'],'bookProtocol':runtime['protocols']['book'],'saveProtocol':runtime['protocols']['save'],'count':len(book['entries']),'baselines':len(previous),'contract':contract,'parts':meta}
    return {'manifest':m,'parts':parts}

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('card',type=Path);p.add_argument('version');p.add_argument('output',type=Path);p.add_argument('--previous',type=Path,action='append',default=[]);p.add_argument('--split-dir',type=Path);a=p.parse_args()
    pack=build_package(a.card,a.version,a.previous);a.output.write_text(dump(pack)+'\n',encoding='utf-8')
    if a.split_dir:
        a.split_dir.mkdir(parents=True,exist_ok=False)
        (a.split_dir/'manifest.json').write_text(dump(pack['manifest'])+'\n',encoding='utf-8')
        for file,text in pack['parts'].items():(a.split_dir/file).write_text(text,encoding='utf-8')
    print('Prepared local package:',pack['manifest']['count'],'entries;',len(pack['parts']),'parts; no upload performed.')
