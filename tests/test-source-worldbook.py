"""Official book source, generated package and card assembly are the same data."""
import json,sys,tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools'))
from assemble_release import assemble
book=json.loads((ROOT/'worldbook/source.json').read_text(encoding='utf-8'))
published=ROOT/'worldbook/0.31.0'
m=json.loads((ROOT/'release-testing.json').read_text(encoding='utf-8'))
with tempfile.TemporaryDirectory() as d:
    out=Path(d);pkg=assemble(m,out)
    assert pkg['manifest']['count']==len(book['entries'])==501
    official=json.loads((published/'manifest.json').read_text(encoding='utf-8'))
    assert {k:v for k,v in official.items() if k!='version'}=={k:v for k,v in pkg['manifest'].items() if k!='version'}
    for p,text in pkg['parts'].items():
        assert (published/p).read_text(encoding='utf-8')==text,p
    for mode in ['inline','remote']:
        data=json.loads((out/f'MoJinUniverse-{m["version"]}-{mode}.json').read_text(encoding='utf-8'))['data']
        assert data['character_book']==book
        assert len(data['extensions']['tavern_helper']['scripts'])==(len(m['modules']) if mode=='inline' else 1)
        assert len(data['extensions']['regex_scripts'])==4
print('PASS 501 original worldbook entries, classification hashes, all event/chapter contracts and both assembled cards')
