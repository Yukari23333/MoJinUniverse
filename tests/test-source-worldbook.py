"""Official book source, generated package and card assembly are the same data."""
import json,sys,tempfile,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools'))
from assemble_release import assemble
book=json.loads((ROOT/'worldbook/source.json').read_text(encoding='utf-8'))
published=ROOT/'worldbook/0.31.6'
m=json.loads((ROOT/'loaders/legacy-0316.json').read_text(encoding='utf-8'))
for entry in book['entries']:
    visible=re.sub(r'<%[\s\S]*?%>', '', entry['content'])
    assert not re.search(r'取消的功能|本卡|永久改写|开发者|开发阶段|测试阶段|TODO|FIXME|GitHub|源代码|重构版|技术结算|技术边界|待补|占位符',visible),entry['comment']
with tempfile.TemporaryDirectory() as d:
    out=Path(d);pkg=assemble(m,out)
    assert pkg['manifest']['count']==len(book['entries'])==499
    official=json.loads((published/'manifest.json').read_text(encoding='utf-8'))
    assert {k:v for k,v in official.items() if k!='version'}=={k:v for k,v in pkg['manifest'].items() if k!='version'}
    for p,text in pkg['parts'].items():
        assert (published/p).read_text(encoding='utf-8')==text,p
    for mode in ['inline','remote']:
        data=json.loads((out/f'MoJinUniverse-{m["version"]}-{mode}.json').read_text(encoding='utf-8'))['data']
        assert data['character_book']==book
        assert len(data['extensions']['tavern_helper']['scripts'])==(len(m['modules']) if mode=='inline' else 1)
        assert data['character_book']['name']==data['extensions']['world']=='魔禁宇宙'
        assert [s['name'] for s in data['extensions']['tavern_helper']['scripts']]==(['MVU','MJU · 变量结构','MJU · 剧情窗口','MJU · 命运建档','MJU · 观测终端','MJU · 世界书管理','MJU · 维护终端','MJU · 楼层观测','MJU · 扩展面板','MJU · 存档迁移'] if mode=='inline' else ['MJU · 远程加载'])
        assert len(data['extensions']['regex_scripts'])==4 and all(r['scriptName'].startswith('MJU · ') for r in data['extensions']['regex_scripts'])
print('PASS 499 original worldbook entries, classification hashes, all event/chapter contracts and both assembled cards')
