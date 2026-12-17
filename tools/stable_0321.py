"""Publish the r20 fixes as a complete, immutable stable runtime."""
import json, re, tempfile, argparse, subprocess
from pathlib import Path
from build_r19 import ROOT, read, write, dump, once, sha, check
from build_r20 import build_r20, NOTES
from book_pointer import pointer

V='0.32.1'
INFO='正式版，包含 r20 修复。已通过自动化及模拟浏览器测试，真实酒馆尚未实测。首次联网加载，请绑定随卡世界书，关闭旧版脚本与重复世界书后新开聊天。'
def obj(p):return json.loads(read(p))
def pretty(x):return json.dumps(x,ensure_ascii=False,indent=2)+'\n'
def make(root,ref,output):
    assert re.fullmatch('[0-9a-f]{40}',ref)
    with tempfile.TemporaryDirectory() as tmp:
        tmp=Path(tmp)
        build_r20(tmp)
        cards=[obj(tmp/f'MoJinUniverse-0.32.0-r20-{mode}.json') for mode in ('inline','remote')]
    inline,remote=cards
    scripts=lambda c:c['data']['extensions']['tavern_helper']['scripts']
    loader=scripts(remote)[0]
    js,raw=loader['content'].rsplit('\nvoid bootstrap(',1)
    m=json.loads(raw.removesuffix(');\n'))
    m.update(version=V,cardVersion=V,ref=ref)
    for c in cards:
        d=c['data'];d['character_version']=V
        d['creator_notes']=INFO+'\n'+d['creator_notes'].split('\n',2)[2].replace('独立测试卡。','')
    book=obj(ROOT/'cards/0.32.0/MoJinUniverse-0.32.0-r18-worldbook.json')
    book['manifest'].update(version=V,cardVersion=V)
    dest=root/'dist/book'/V
    for n,part in book['parts'].items():write(dest/n,part)
    write(dest/'manifest.json',dump(book['manifest'])+'\n')
    bp=pointer(dest,ref)
    for name,item in zip(m['modules'],scripts(inline),strict=True):
        s=item['content']
        if name=='book-manager':
            s=read(ROOT/'dist/0.32.0/book-manager.js').replace('0.32.0-r18',V).replace("'book-testing-release.json'","'book-release.json'")
            s=s.replace('__MOJIN_STARTUP_V2__','__MOJIN_STARTUP_V2_STABLE0321__')
        s=s.replace('0.32.0-r20',V).replace('"0.32.0"','"0.32.1"').replace(' · r20 · 运行 v',' · 正式版 v')
        s=s.replace(NOTES,INFO).replace('R20__','STABLE0321__')
        check(s)
        path=f'dist/{V}/{name}.js'
        write(root/path,s)
        item['content']=s
        m['files'][name]=dict(path=path,bytes=len(s.encode()),sha256=sha(s))
    # Use the ordinary download path; no r18 source or patch required on clients.
    i=js.index('const localEdits=')
    js=js[:i]+js[js.index(';\n',i)+2:]
    i=js.index('const edit=m.cardVersion')
    js=js[:i]+'const s=await request(u,{max:f.bytes});'+js[js.index('if(enc.encode(s).length!==f.bytes',i):]
    js=once(js,"get(channelKey):'testing'","get(channelKey):'stable'")
    js=js.replace('0.32.0-r20',V).replace('R20__','STABLE0321__').replace('本地 r20','正式版')
    assert 'localEdits' not in js and 'r20' not in js
    loader['content']=js+'\nvoid bootstrap('+dump(m)+');\n'
    check(loader['content'])
    for label,data in [('remote',remote),('inline',inline),('worldbook',book)]:
        write(output/f'MoJinUniverse-{V}-{label}.json',dump(data)+'\n')
    return m,bp,book

def verify(m):
    with tempfile.TemporaryDirectory() as tmp:
        tmp=Path(tmp)
        built,bp,_=make(tmp,m['ref'],tmp/'cards'/V)
        assert built==m and obj(ROOT/'book-release.json')==bp
        for f in tmp.rglob('*'):
            if not f.is_file():continue
            rel=f.relative_to(tmp)
            assert f.read_bytes()==(ROOT/rel).read_bytes(),rel
            if rel.parts[0]=='dist':
                assert subprocess.check_output(['git','show',m['ref']+':'+rel.as_posix()],cwd=ROOT)==f.read_bytes()
    subprocess.run(['node','tests/test-r19.mjs',V],cwd=ROOT,check=True)
    print('Verified stable runtime, paired book, fixed commit and all three imports',V)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('output',type=Path)
    p.add_argument('ref')
    a=p.parse_args()
    m,bp,_=make(a.output,a.ref,a.output/'cards'/V)
    write(a.output/'release-v2.json',pretty(m))
    write(a.output/'book-release.json',pretty(bp))

