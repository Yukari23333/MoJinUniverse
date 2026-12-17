#!/usr/bin/env python3
"""Reproducible remote test release from the committed r18 card snapshot.
The old template pipeline remains the stable 0.31.6 source.
"""
import argparse, copy, hashlib, json, re, subprocess
from pathlib import Path
from build_book import category, dump
ROOT=Path(__file__).resolve().parents[1]
SOURCE=ROOT/'cards/0.32.0/MoJinUniverse-0.32.0-r18.json'
VERSION='0.32.0'
CARD_VERSION='0.32.0-r18'
MODULES=['mvu-loader','schema','plot-window','opening','status-bar','book-manager','card-manager','floor','module-hub','save-migration','time-jump']
NAMES=['MVU','MJU · 变量结构','MJU · 剧情窗口','MJU · 命运建档','MJU · 观测终端','MJU · 世界书管理','MJU · 维护终端','MJU · 楼层观测','MJU · 扩展面板','MJU · 存档迁移','MJU · 时序演算']
REPO='Yukari23333/MoJinUniverse'
PROTOCOLS={'loader':2,'save':1,'book':2,'extension':1}
def sha(b):return hashlib.sha256(b).hexdigest()
def write_json(p,obj):
    p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf-8',newline='\n')
def source():
    c=json.loads(SOURCE.read_text(encoding='utf-8'));d=c['data']; assert d['character_version']==CARD_VERSION
    assert [s['name'] for s in d['extensions']['tavern_helper']['scripts']]==NAMES
    assert d['character_book']['name']==d['extensions']['world']=='魔禁宇宙'
    return c
def build(output,book_output):
    c=source();d=c['data'];scripts=d['extensions']['tavern_helper']['scripts'];rows=d['character_book']['entries']
    assert len(rows)==len({e['id'] for e in rows})==len({e['comment'] for e in rows})==508
    manager=scripts[5]['content'];contract=json.loads(re.search(r'const BOOK_CONTRACT=(.*?);\n',manager)[1])
    events={};chapters=[]
    for e in rows:
        day=re.match(r'^\[(\d{6})\]',e['comment'])
        if day:
            for event in re.findall(r'^  - 事件: "([A-Z]{3}-\d{6}-[A-Z]+)\s*·',e['content'],re.M):
                assert event not in events;events[event]=day[1]
        ch=re.match(r'^\[篇章([A-Z]{3})\]',e['comment'])
        if ch:chapters.append(ch[1])
    assert events==contract['events'] and sorted(chapters)==contract['chapters']
    contract['rules']=sorted(e['comment'] for e in rows if category(e['comment'])=='rules')
    output.mkdir(parents=True,exist_ok=True);files={}
    for name,s in zip(MODULES,scripts,strict=True):
        code=s['content']
        # Align runtime card guards with the published revision, retaining numeric bundle version.
        code=re.sub(r'((?:PLOT_)?CARD_VERSION)="0\.32\.0"',r'\1="'+CARD_VERSION+'"',code)
        code=code.replace('versions.every(v=>v==="0.32.0")','versions.every(v=>v==="'+CARD_VERSION+'")')
        if name=='book-manager':
            code=re.sub(r'const BOOK_CONTRACT=.*?;\n',lambda _: 'const BOOK_CONTRACT='+dump(contract)+';\n',code,count=1)
            code=code.replace("'book-release.json'","'book-testing-release.json'")
        if name=='card-manager':
            # The embedded repair config points to an old incompatible 0.31 loader.
            # Keep regex repair; require reimport for bootstrap repair rather than downgrade.
            code=code.replace("const official=k==='script'?await loadScript():config.regexes;", "if(k==='script')throw Error('0.32.0 测试版请重新导入配套远程角色卡修复引导器；正则可独立同步。');const official=config.regexes;")
        b=code.encode('utf-8');(output/f'{name}.js').write_bytes(b)
        subprocess.run(['node','--input-type=module','--check'],input=b,check=True)
        files[name]={'path':f'dist/{VERSION}/{name}.js','sha256':sha(b),'bytes':len(b)}
    groups={}
    for e in rows:groups.setdefault(category(e['comment']),[]).append(e)
    book_output.mkdir(parents=True,exist_ok=True);parts={};meta=[]
    for group,entries in sorted(groups.items()):
        name=group+'.json';text=dump(entries);b=text.encode('utf-8');assert len(b)<=4_000_000
        (book_output/name).write_bytes(b);parts[name]=text;meta.append({'file':name,'count':len(entries),'bytes':len(b),'sha256':sha(b)})
    book={'format':'mojin-book-v1','repository':REPO,'version':VERSION,'book':d['character_book']['name'],'cardVersion':CARD_VERSION,'bookProtocol':2,'saveProtocol':1,'count':len(rows),'baselines':0,'contract':contract,'parts':meta}
    (book_output/'manifest.json').write_text(dump(book)+'\n',encoding='utf-8',newline='\n')
    runtime={'repository':REPO,'protocol':2,'version':VERSION,'cardVersion':CARD_VERSION,'worldbook':d['character_book']['name'],'files':files,'protocols':PROTOCOLS,'modules':MODULES}
    return runtime,{'manifest':book,'parts':parts}
def pack(manifest,book_package,output):
    c=source();d=c['data'];scripts=d['extensions']['tavern_helper']['scripts']
    for name,s in zip(MODULES,scripts,strict=True):
        f=manifest['files'][name];b=(ROOT/f['path']).read_bytes();assert sha(b)==f['sha256'] and len(b)==f['bytes'];s['content']=b.decode('utf-8')
    output.mkdir(parents=True,exist_ok=True)
    d['creator_notes']+='\n远程配套修订：统一角色卡版本判断，保留 r18 世界书与正则。'
    write_json(output/f'MoJinUniverse-{CARD_VERSION}-inline.json',c)
    remote=copy.deepcopy(c);r=remote['data'];s=copy.deepcopy(scripts[0]);bootstrap=re.sub(r'(?m)^export ','',(ROOT/'loaders/bootstrap-v2.mjs').read_text(encoding='utf-8'))
    # Use a test-card specific channel preference: never silently switch older cards.
    bootstrap=bootstrap.replace("channelKey='mojin:channel:v2'","channelKey='mojin:channel:v2:0.32'").replace("get(channelKey):'stable'","get(channelKey):'testing'")
    s.update(name='MJU · 远程加载',info='整包校验、缓存优先、双渠道及诊断',content=bootstrap+'\nvoid bootstrap('+dump(manifest)+');\n')
    r['extensions']['tavern_helper']['scripts']=[s];r['creator_notes']+='\n远程测试版：默认测试频道，首次加载需要网络；旧版不自动跨卡升级。'
    write_json(output/f'MoJinUniverse-{CARD_VERSION}-remote.json',remote)
    (output/f'MoJinUniverse-{CARD_VERSION}-worldbook.json').write_text(dump(book_package)+'\n',encoding='utf-8',newline='\n')
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('action',choices=['build','pack']);p.add_argument('--ref');a=p.parse_args()
    runtime,package=build(ROOT/'dist'/VERSION,ROOT/'dist/book'/VERSION)
    if a.action=='build': print(json.dumps(runtime,ensure_ascii=False,indent=2))
    else:
        assert a.ref and re.fullmatch(r'[a-f0-9]{40}',a.ref)
        runtime['ref']=a.ref
        write_json(ROOT/'release-testing.json',runtime)
        from book_pointer import pointer
        write_json(ROOT/'book-testing-release.json',pointer(ROOT/'dist/book'/VERSION,a.ref))
        pack(runtime,package,SOURCE.parent)
