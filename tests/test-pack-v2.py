import copy,json,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools'))
from pack_v2 import pack,complete_scripts,MODULES,OPTIONAL_SCRIPTS
manifest=json.loads((ROOT/'loaders/legacy-0316.json').read_text(encoding='utf-8'))
base=[{'type':'script','id':'core-'+n,'name':n,'content':'','enabled':True} for n in MODULES]
source={'data':{'character_version':manifest['cardVersion'],'character_book':{'name':manifest['worldbook']},'extensions':{'world':manifest['worldbook'],'tavern_helper':{'scripts':base}},'creator_notes':''}}
for prefix in range(len(MODULES),len(manifest['modules'])+1):
    old=copy.deepcopy(source)
    complete_scripts(old['data']['extensions']['tavern_helper']['scripts'],manifest['modules'][:prefix])
    inline,remote=pack(old,manifest)
    scripts=inline['data']['extensions']['tavern_helper']['scripts']
    assert len(scripts)==len(manifest['modules'])
    assert all(s['content'] for s in scripts)
    assert len(remote['data']['extensions']['tavern_helper']['scripts'])==1
    assert manifest['version'] in remote['data']['extensions']['tavern_helper']['scripts'][0]['content']
try:
    complete_scripts(copy.deepcopy(base)+[{'type':'script','id':'wrong'}],manifest['modules'])
except AssertionError:pass
else:raise AssertionError('accepted wrong extension ID')
print('PASS inline/remote packing from all compatible prefixes and invalid ID rejection')
