"""Exercise actual loaders in separate frames, without a live chat or remote execution."""
import json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
def loader(path):
    return json.loads((root/path).read_bytes())['data']['extensions']['tavern_helper']['scripts'][0]['content']
current=loader('local-output/r20/MoJinUniverse-0.32.0-r20-remote.json')
others=[loader('cards/0.31.6/MoJinUniverse-0.31.6-remote.json'),
        loader('cards/0.32.0/MoJinUniverse-0.32.0-r18-remote.json'),
        loader('local-output/r19/MoJinUniverse-0.32.0-r19-remote.json')]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True)
    for old in others:
        for order in [True,False]:
            for drop_old in [True,False]:
                page=b.new_page()
                page.evaluate("""([old,current,order,dropOld])=>{
                  window.fetch=()=>new Promise(()=>{});
                  const frame=code=>{const f=document.createElement('iframe');document.body.append(f);f.contentWindow.eval(code);return f.contentWindow};
                  const pair=(order?[old,current]:[current,old]).map(frame);
                  const [a,r]=order?pair:pair.reverse();
                  const newer=r.__MJU_RELEASE_R20__,legacy=window.__MOJIN_RELEASE_UI__;
                  if(!legacy||newer?.diagnostics().channel!=='testing'||newer===legacy)throw Error('owner');
                  const drop=w=>w.dispatchEvent(new Event('pagehide'));
                  if(dropOld){
                    drop(a);if(r.__MJU_RELEASE_R20__!==newer)throw Error('lost new');drop(r);
                  }else{
                    drop(r);if(window.__MOJIN_RELEASE_UI__!==legacy)throw Error('lost old');drop(a);
                  }
                  if(r.__MJU_RELEASE_R20__||window.__MOJIN_RELEASE_UI__)throw Error('leaked');
                }""",[old,current,order,drop_old])
                page.close()
    print('PASS Chrome stable/r18/r19 with r20: 12 frame start/teardown permutations')
    page=b.new_page()
    urls=[]
    def mock(route):
        url=route.request.url
        urls.append(url)
        if '/broken/' in url and 'testingcf' in url:
            route.abort()
        else:
            route.fulfill(status=200,headers={'access-control-allow-origin':'*'},content_type='text/javascript',body='export default 42;')
    page.route('**/*',mock)
    page.add_script_tag(content=(root/'loaders/r20-dependency.mjs').read_text(encoding='utf8'))
    page.evaluate("""async()=>{
       const storage=new Map();
       Object.defineProperty(window,'localStorage',{value:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}});
       let src='',calls=0;
       window.digest=async t=>t===src?'valid':'invalid';
       window.fetch=async url=>{calls++;return new Response(url.includes('testingcf')?'corrupt':src)};
       const run=()=>pinnedImport('test','https://testingcf.jsdelivr.net/gh/test','valid');
       src="import value from'https://testingcf.jsdelivr.net/npm/good/+esm';export default value";
       if((await run()).default!==42||calls!==2)throw Error('first fallback');
       if((await run()).default!==42||calls!==2)throw Error('cache');
       storage.clear();src="import value from'https://testingcf.jsdelivr.net/npm/broken/+esm';export default value";
       window.fetch=async()=>new Response(src);
       if((await run()).default!==42)throw Error('nested fallback');
       storage.clear();src="globalThis.runs=(globalThis.runs||0)+1;throw new TypeError('fetch failed during initialization')";
       let failed=false;try{await run()}catch(e){failed=true}
       if(!failed||window.runs!==1)throw Error('double init');
    }""")
    assert urls and not any('testingcf' in x and '/good/' in x for x in urls),urls
    assert any('cdn.jsdelivr' in x and '/broken/' in x for x in urls),urls
    print('PASS Chrome sticky mirror, direct import fallback and single execution after TypeError')
    b.close()

