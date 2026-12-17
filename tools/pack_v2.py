#!/usr/bin/env python3
"""Produce v2 inline fallback and remote card from a known compatible inline card."""
import argparse,hashlib,json,re,copy
from pathlib import Path
from build_runtime import ROOT,MODULES,REPO
# Stable IDs for the optional inline modules; remote runtime follows manifest order.
OPTIONAL_SCRIPTS={
    'book-manager':('2b6c04a2-5e57-4bbd-8b3b-08fd170bc272','世界书管理','预览、安装、增量更新与回滚'),
    'card-manager':('b1967a2f-5092-4208-a6e1-a95542d6ad71','维护终端','角色卡组件同步及更新公告'),
    'floor':('ba947c53-b619-4bb1-bd4d-72132cb6abf1','楼层观测','正文阅读模式与历史快照'),
    'module-hub':('b2ef0b2b-cc99-4b80-b03e-e72941b3e57a','扩展面板','可信模块注册及功能入口'),
    'save-migration':('7843c4e7-049a-42c3-86a5-5acc92c23617','存档迁移','原生 JSONL 导出与头像恢复'),
}
def complete_scripts(scripts,modules):
    assert len(MODULES)<=len(scripts)<=len(modules),'expected compatible inline card'
    assert len(modules)==len(set(modules)) and modules[:len(MODULES)]==MODULES
    assert modules[len(MODULES):]==list(OPTIONAL_SCRIPTS)[:len(modules)-len(MODULES)],'unknown or out-of-order inline module'
    assert all(s.get('type')=='script' for s in scripts),'unexpected inline script structure'
    for index,s in enumerate(scripts[len(MODULES):],len(MODULES)):
        assert s.get('id')==OPTIONAL_SCRIPTS[modules[index]][0],'inline script ID/order mismatch'
    assert len({s.get('id') for s in scripts})==len(scripts),'duplicate script IDs'
    for name in modules[len(scripts):]:
        sid,title,info=OPTIONAL_SCRIPTS[name]
        assert all(s.get('id')!=sid for s in scripts),'duplicate script ID'
        scripts.append({'type':'script','id':sid,'name':'MJU · '+title,'info':info,'enabled':True,'button':{'enabled':False,'buttons':[]},'data':{},'export_with':{'data':False,'button':False},'content':''})
def pack(source,manifest):
    data=source['data'];assert manifest['repository']==REPO and manifest['protocol']==2
    db=json.loads((ROOT/'data/chapters.json').read_text(encoding='utf-8'))
    assert manifest['cardVersion']==data['character_version'] and manifest['worldbook']==db['worldbook']
    assert data['character_book']['name']==data['extensions']['world'] and data['extensions']['world'] in (db['worldbook'],db.get('worldbookDisplayName',db['worldbook']))
    assert re.fullmatch(r'[a-f0-9]{40}',manifest['ref'])
    modules=manifest['modules'];assert modules[:len(MODULES)]==MODULES
    scripts=data['extensions']['tavern_helper']['scripts']
    complete_scripts(scripts,modules)
    titles=["MVU","MJU · 变量结构","MJU · 剧情窗口","MJU · 命运建档","MJU · 观测终端","MJU · 世界书管理","MJU · 维护终端","MJU · 楼层观测","MJU · 扩展面板","MJU · 存档迁移"]
    for s,title in zip(scripts,titles,strict=False):s['name']=title
    for s,n in zip(scripts,modules,strict=True):
        f=manifest['files'][n];b=(ROOT/f['path']).read_bytes();assert hashlib.sha256(b).hexdigest()==f['sha256'] and len(b)==f['bytes'];s['content']=b.decode('utf-8')
    data['creator_notes']+=' 运行时版本 '+manifest['version']+'；世界书随卡提供，也可从仓库取得分类包，通过世界书管理器预览并绑定。世界书协议 2，请重新导入随卡世界书并新开聊天。'
    remote=copy.deepcopy(source);d=remote['data'];s=scripts[0].copy();bootstrap=re.sub(r'(?m)^export ', '',(ROOT/'loaders/bootstrap-v2.mjs').read_text(encoding='utf-8'))
    s.update(name='MJU · 远程加载',info='整包校验、缓存优先、双渠道及诊断',content=bootstrap+'\nvoid bootstrap('+json.dumps(manifest,ensure_ascii=False,separators=(',',':'))+');\n')
    d['extensions']['tavern_helper']['scripts']=[s];d['creator_notes']+=' 首次启用 V2 需导入本卡，远程脚本不可用时可使用内嵌版。'
    return source,remote
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('inline_source',type=Path);p.add_argument('inline_output',type=Path);p.add_argument('remote_output',type=Path);p.add_argument('--manifest',type=Path,default=ROOT/'release-v2.json');a=p.parse_args()
    i,r=pack(json.loads(a.inline_source.read_text(encoding='utf-8')),json.loads(a.manifest.read_text(encoding='utf-8')))
    for f,c in [(a.inline_output,i),(a.remote_output,r)]:f.write_text(json.dumps(c,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
