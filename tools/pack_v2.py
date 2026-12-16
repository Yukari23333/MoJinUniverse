#!/usr/bin/env python3
"""Produce v2 inline fallback and remote card from a known compatible inline card."""
import argparse,hashlib,json,re,copy
from pathlib import Path
from build_runtime import ROOT,MODULES,REPO
def pack(source,manifest):
    data=source['data'];assert manifest['repository']==REPO and manifest['protocol']==2
    assert manifest['cardVersion']==data['character_version'] and manifest['worldbook']==data['character_book']['name']==data['extensions']['world']
    assert re.fullmatch(r'[a-f0-9]{40}',manifest['ref'])
    modules=manifest['modules'];assert modules[:len(MODULES)]==MODULES
    scripts=data['extensions']['tavern_helper']['scripts']
    if len(scripts)==len(MODULES) and modules==MODULES+['book-manager']:
        scripts.append({'type':'script','id':'2b6c04a2-5e57-4bbd-8b3b-08fd170bc272','name':'魔禁宇宙 · 世界书管理','info':'预览、安装、增量更新与回滚','enabled':True,'button':{'enabled':False,'buttons':[]},'data':{},'export_with':{'data':False,'button':False},'content':''})
    if modules==MODULES+['book-manager','card-manager'] and len(scripts)==len(MODULES)+1:
        scripts.append({'type':'script','id':'b1967a2f-5092-4208-a6e1-a95542d6ad71','name':'魔禁宇宙 · 更新中心','info':'角色卡组件同步及更新公告','enabled':True,'button':{'enabled':False,'buttons':[]},'data':{},'export_with':{'data':False,'button':False},'content':''})
    if modules==MODULES+['book-manager','card-manager','floor'] and len(scripts)==len(MODULES)+2:
        scripts.append({'type':'script','id':'ba947c53-b619-4bb1-bd4d-72132cb6abf1','name':'魔禁宇宙 · 楼层','info':'正文阅读模式与历史快照','enabled':True,'button':{'enabled':False,'buttons':[]},'data':{},'export_with':{'data':False,'button':False},'content':''})
    if modules==MODULES+['book-manager','card-manager','floor','module-hub'] and len(scripts)==len(MODULES)+3:
        scripts.append({'type':'script','id':'b2ef0b2b-cc99-4b80-b03e-e72941b3e57a','name':'魔禁宇宙 · 功能模块','info':'可信模块注册及功能入口','enabled':True,'button':{'enabled':False,'buttons':[]},'data':{},'export_with':{'data':False,'button':False},'content':''})
    assert len(scripts)==len(modules),'new modules need inline script metadata'
    for s,n in zip(scripts,modules,strict=True):
        f=manifest['files'][n];b=(ROOT/f['path']).read_bytes();assert hashlib.sha256(b).hexdigest()==f['sha256'] and len(b)==f['bytes'];s['content']=b.decode('utf-8')
    data['creator_notes']+=' 七期测试：世界书管理器采用预览和新书绑定，保留原书；世界书正文仍由本地更新包提供。 六期：远程加载器协议2，发行版本 '+manifest['version']+'；缓存优先、并行清单查询、稳定/测试渠道。角色卡兼容标识及世界书未变。'
    remote=copy.deepcopy(source);d=remote['data'];s=scripts[0].copy();bootstrap=re.sub(r'(?m)^export ', '',(ROOT/'loaders/bootstrap-v2.mjs').read_text(encoding='utf-8'))
    s.update(name='魔禁宇宙 · 远程加载 V2',info='整包校验、缓存优先、双渠道及诊断',content=bootstrap+'\nvoid bootstrap('+json.dumps(manifest,ensure_ascii=False,separators=(',',':'))+');\n')
    d['extensions']['tavern_helper']['scripts']=[s];d['creator_notes']+=' 首次启用 V2 需导入本卡，远程脚本不可用时可使用内嵌版。'
    return source,remote
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('inline_source',type=Path);p.add_argument('inline_output',type=Path);p.add_argument('remote_output',type=Path);p.add_argument('--manifest',type=Path,default=ROOT/'release-v2.json');a=p.parse_args()
    i,r=pack(json.loads(a.inline_source.read_text(encoding='utf-8')),json.loads(a.manifest.read_text(encoding='utf-8')))
    for f,c in [(a.inline_output,i),(a.remote_output,r)]:f.write_text(json.dumps(c,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
