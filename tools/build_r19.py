"""Local-only r19. Generate both editions from the same immutable r18 modules.
No network or git writes. Source and result digests are independent.
"""
import argparse, hashlib, json, re, subprocess
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
CARDS=ROOT/'cards/0.32.0'
OLD='0.32.0-r18'
NEW='0.32.0-r19'
SERVICE='__MOJIN_STARTUP_V2_R19__'
NOTE='本地修订。隔离更新频道，校验依赖并启用备用镜像，修正维护界面和跳时取消处理。世界书沿用 r18，兼容标记 r15-runtime-jump。请绑定随卡世界书并新开聊天。'
HASH={'mvu-loader':'8479aa8e641fa785f1b30f0c221d985f9fac1028b2949ac3d4f0deaf71cde5c6',
      'schema':'e540ab99589ad83de1495056a84693bda00af92f8848926bcb9a53b9263a0302'}

def read(p):return p.read_text(encoding='utf8')
def dump(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'))
def sha(s):return hashlib.sha256(s.encode()).hexdigest()
def once(s,a,b):
    if s.count(a)!=1:raise ValueError('Expected one occurrence of '+a[:70])
    return s.replace(a,b)
def write(p,text):
    p.parent.mkdir(parents=True,exist_ok=True)
    p.write_bytes(text.encode())
def check(code):
    subprocess.run(['node','--input-type=module','--check'],input=code.encode(),check=True)

def revise(name,s):
    if name in HASH:
        line,rest=s.split('\n',1) if '\n' in s else (s,'')
        url=re.search(r"'(https://[^']+)'",line)[1]
        loader=read(ROOT/'loaders/bootstrap-v2.mjs')
        helper=loader[loader.index('const enc='):loader.index(' const versionOK')]+read(ROOT/'loaders/r19-dependency.mjs')
        call='await pinnedImport('+dump('MVU 变量系统' if name=='mvu-loader' else '变量结构注册')+','+dump(url)+','+dump(HASH[name])+')'
        if name=='schema':call='const {registerMvuSchema}='+call
        return helper+'\n'+call+';\n'+rest
    if name in ('plot-window','opening','status-bar','floor','module-hub'):
        s=once(s,OLD,NEW)
    if name in ('opening','status-bar'):
        s=once(s,"+' · v'+", "+' · r19 · 运行 v'+")
    if name in ('book-manager','card-manager'):
        s=once(s,'__MOJIN_STARTUP_V2__',SERVICE)
    if name=='book-manager':
        # Bind the unchanged content to the exact r18 pointer, even after main moves.
        start=s.index('const attempts=await Promise.allSettled',s.index('async function remote()'))
        s=s[:start].removesuffix('let pointer=null;')+'const pointer='+dump(json.loads(read(ROOT/'loaders/r18-book-pin.json')))+';'+s[s.index('async function checked(',start):]
    if name=='card-manager':
        s=once(s,"makeButton(checks,'预览脚本同步',()=>run(()=>prepare('script')));",'')
        s=once(s,"makeButton(repair,'预览引导器补装',()=>run(()=>prepare('script',true)));",
               "repair.append(node('p','引导器损坏时，请重新导入 0.32.0-r19 配套远程卡。','mj-tip'));")
        s=once(s,'脚本写入可能重启界面。','仅同步本卡正则。')
        s=once(s,'0.32.0 测试版请','0.32.0-r19 请')
        s=once(s,'"notes":[','"notes":['+dump({'version':NEW,'text':NOTE})+',')
        s=once(s,"'当前版本 '+VERSION+' · 内嵌脚本'","'角色卡 0.32.0-r19 · 运行 '+VERSION+' · 内嵌脚本'")
        s=once(s,"VERSION+' · 当前运行版本","'0.32.0-r19 · 运行 '+VERSION+' · 世界书协议 2")
    if name=='time-jump':
        # Invalidate an async book lookup on cancellation, even without a chat change.
        s=once(s,'let jumpInjection=', 'let preparation=0;\nlet jumpInjection=')
        s=once(s,'function clearJumpInjection(){','function clearJumpInjection(){preparation++;')
        s=once(s,'const guard=()=>!dead&&chatIdentity()===scope&&chatEpoch===epoch&&jumpStable',
               'const ticket=preparation;\n const guard=()=>ticket===preparation&&!dead&&chatIdentity()===scope&&chatEpoch===epoch&&jumpStable')
        s=once(s,'const {rows}=await resolveWindowBook(guard);if(!guard())return false;',
               'let rows;try{({rows}=await resolveWindowBook(guard))}catch(e){if(!guard())return false;throw e}if(!guard())return false;')
    return s

def loader_code(loader,recipes):
    loader=once(loader,"'mojin:channel:v2:0.32'","'mojin:channel:v2:0.32.0-r19'")
    loader=loader.replace('__MOJIN_STARTUP_V2__',SERVICE)
    loader=once(loader,'function createService(W){','function createService(W){\nconst localEdits='+dump(recipes)+';')
    loader=once(loader,'const s=await request(u,{max:f.bytes});',"""const edit=m.cardVersion==='0.32.0-r19'&&m.version==='0.32.0'?localEdits[n]:null;
      let s=await request(u,{max:edit?.bytes??f.bytes});
      if(edit){
        if(enc.encode(s).length!==edit.bytes||await digest(s,W.crypto)!==edit.sha256)throw Error('原文件校验失败');
        const lines=s.split('\\n');
        for(const [at,count,...replacement] of edit.ops)lines.splice(at,count,...replacement);
        s=lines.join('\\n');
      }
      """)
    loader=once(loader,"const ui={check,install,","const ui={summary:()=>({channel:label,current,note}),check,install,")
    loader=once(loader,'<small>当前版本</small>','<small>本地 r19 · 运行版本</small>')
    loader=once(loader,"'新版本需要配套角色卡及世界书'","'频道版本与本地 r19 不匹配，继续使用本卡'")
    loader=once(loader,"latest:latest?.version??null","cardVersion:base.cardVersion,latest:latest?.version??null")
    loader=once(loader,"try{await import(u);activeModules.push(n)}finally","try{await import(u);activeModules.push(n)}catch(e){throw Error(n+' · '+e.message)}finally")
    return loader

def build(out,*,version=NEW,notes=NOTE,transform=revise,bootstrap=loader_code):
    import difflib
    prefix='MoJinUniverse-'
    card=json.loads(read(CARDS/(prefix+OLD+'-remote.json')))
    d=card['data']
    script=d['extensions']['tavern_helper']['scripts'][0]
    code,raw=script['content'].rsplit('\nvoid bootstrap(',1)
    manifest=json.loads(raw.removesuffix(');\n'))
    assert manifest['cardVersion']==OLD and manifest['ref']==json.loads(read(ROOT/'loaders/r18-book-pin.json'))['ref']
    manifest['cardVersion']=version
    d['character_version']=version
    d['creator_notes']=version+' '+notes+'\n远程版使用固定 r18 资源和随卡修复，首次使用需联网。内嵌版也需要外部依赖。\n'+d['creator_notes'].split('0.32.0 制作版')[0].strip()
    inline=json.loads(read(CARDS/(prefix+OLD+'-inline.json')))
    inline_scripts=inline['data']['extensions']['tavern_helper']['scripts']
    assert inline['data']['character_book']==d['character_book']
    recipes={}
    for n,item in zip(manifest['modules'],inline_scripts,strict=True):
        f=manifest['files'][n]
        old=read(ROOT/f['path'])
        assert old==item['content'] and sha(old)==f['sha256'] and len(old.encode())==f['bytes']
        new=transform(n,old)
        check(new)
        write(out/'runtime'/(n+'.js'),new)
        item['content']=new
        if new!=old:
            a,b=old.split('\n'),new.split('\n')
            ops=[[i,j-i,*b[k:l]] for tag,i,j,k,l in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes() if tag!='equal']
            recipes[n]={'bytes':f['bytes'],'sha256':f['sha256'],'ops':ops[::-1]}
            f.update(bytes=len(new.encode()),sha256=sha(new))
    script['content']=bootstrap(code,recipes)+'\nvoid bootstrap('+dump(manifest)+');\n'
    check(script['content'])
    write(out/(prefix+version+'-remote.json'),dump(card)+'\n')
    d['extensions']['tavern_helper']['scripts']=inline_scripts
    write(out/(prefix+version+'-inline.json'),dump(card)+'\n')
    write(out/'package.json','{"type":"module"}\n')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--output',type=Path,default=ROOT/'local-output/r19')
    build(p.parse_args().output)

