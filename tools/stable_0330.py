"""Promote the reviewed 7.11-F pair. Reassemble from the published inline card and pinned files."""
import json, subprocess, sys
from copy import deepcopy
from build_r19 import ROOT, read, write, dump, once, check, sha
from book_pointer import pointer

V='0.33.0'
NAME='魔禁宇宙 0.33.0'
OUT=ROOT/'cards'/V
BOOK=ROOT/'dist/book'/V
PREFIX='MoJinUniverse-'+V+'-'
INFO='正式版 0.33.0。请导入新卡，绑定随卡同名世界书，停用旧卡脚本和重复世界书，新开聊天。旧档不受支持。消息、动态、新闻和自动刷新默认关闭。开启自动刷新后每轮最多额外请求三次，可能计费。已做离线测试，真实酒馆和在线模型待验证。'
def obj(p): return json.loads(read(p))
def pretty(x): return json.dumps(x,ensure_ascii=False,indent=2)+'\n'
def scripts(card): return card['data']['extensions']['tavern_helper']['scripts']
def old(mode): return obj(ROOT/f'cards/0.32.1/MoJinUniverse-0.32.1-{mode}.json')
def base():
    return json.loads(scripts(old('remote'))[0]['content'].rsplit('\nvoid bootstrap(',1)[1].removesuffix(');\n'))
def promote(text):
    return (text.replace('魔禁宇宙 · 导航与消息修复 7.11',NAME).replace('0.32.1-min.7.11',V)
            .replace('minimal-7.11','stable-'+V).replace('7.11 主世界书',V+' 主世界书')
            .replace('MINIMAL711__','STABLE0330__').replace('MIN711__','STABLE0330__')
            .replace('ready-min711','ready-stable0330').replace('0.32.1 请重新导入',V+' 请重新导入'))
def stage():
    assert not any(p.exists() for p in (OUT,BOOK,ROOT/'dist'/V))
    src=ROOT/'local-output/stage711'
    def load(kind):
        name='MoJinUniverse-min711-'+kind+'.json'
        raw=read(src/name)
        assert sha(raw)==obj(src/'checksums.json')[name]
        return json.loads(promote(raw))
    card,book=load('inline'),load('worldbook')
    d=card['data']
    assert d['name']==d['character_book']['name']==d['extensions']['world']==NAME
    d['creator_notes']=INFO
    m=book['manifest']
    m.update(version=V,cardVersion=V,book=NAME)
    for f in m['parts']:
        raw=book['parts'][f['file']]
        f.update(bytes=len(raw.encode()),sha256=sha(raw))
        write(BOOK/f['file'],raw)
    write(BOOK/'manifest.json',dump(m)+'\n')
    for n,item in zip(base()['modules']+['phone'],scripts(card),strict=True):
        assert item['enabled']
        check(item['content'])
        write(ROOT/f'dist/{V}/{n}.js',item['content'])
    write(OUT/(PREFIX+'inline.json'),dump(card)+'\n')

def assemble(ref):
    card=obj(OUT/(PREFIX+'inline.json'))
    m=base()
    m.update(version=V,cardVersion=V,ref=ref,worldbook=NAME)
    m['modules'].append('phone')
    for n,item in zip(m['modules'],scripts(card),strict=True):
        path=f'dist/{V}/{n}.js'
        code=read(ROOT/path)
        assert code==item['content']
        m['files'][n]=dict(path=path,bytes=len(code.encode()),sha256=sha(code))
    remote=deepcopy(card)
    loader=scripts(old('remote'))[0]
    js=loader['content'].rsplit('\nvoid bootstrap(',1)[0]
    js=once(js,'f.bytes<=3000000',"f.bytes<=(n==='status-bar'?8000000:3000000)")
    js=js.replace('STABLE0321__','STABLE0330__').replace('0.32.1',V)
    loader['content']=js+'\nvoid bootstrap('+dump(m)+');\n'
    check(loader['content'])
    scripts(remote)[:]=[loader]
    manifest=obj(BOOK/'manifest.json')
    book=dict(manifest=manifest,parts={f['file']:read(BOOK/f['file']) for f in manifest['parts']})
    bp=pointer(BOOK,ref)
    for folder in [BOOK,ROOT/'dist'/V]:
        for f in folder.iterdir():
            assert subprocess.check_output(['git','show',ref+':'+f.relative_to(ROOT).as_posix()],cwd=ROOT)==f.read_bytes(),f
    return m,bp,dict(inline=card,remote=remote,worldbook=book)

def export(manifest,output,verify=False):
    m,bp,cards=assemble(manifest['ref'])
    active=obj(ROOT/'book-release.json')
    assert m==manifest and bp==(active if active['version']==V else obj(ROOT/'loaders/book-0330.json'))
    for k,c in cards.items():
        path=output/(PREFIX+k+'.json')
        if verify: assert path.read_bytes()==(dump(c)+'\n').encode()
        else: write(path,dump(c)+'\n')
    return cards['worldbook']

if __name__=='__main__':
    if sys.argv[1]=='stage': stage()
    elif sys.argv[1]=='finish':
        m,bp,cards=assemble(sys.argv[2])
        for k in ['remote','worldbook']: write(OUT/(PREFIX+k+'.json'),dump(cards[k])+'\n')
        write(ROOT/'release-v2.json',pretty(m))
        write(ROOT/'book-release.json',pretty(bp))
