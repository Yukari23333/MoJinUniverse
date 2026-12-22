import json,hashlib,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
# This suite executes bootstrap-v2.mjs. The live channel now requires loader v3.
base=json.loads((root/'loaders/stable-0330.json').read_text(encoding='utf-8'))
assert base['protocols']['loader']==2
def fixture(ver):
 sources={n:'window.parent.executed.push('+json.dumps(ver+':'+n)+');\n' for n in base['modules']}
 m={**base,'version':ver,'ref':hashlib.sha1(ver.encode()).hexdigest(),'files':{n:{'path':f'dist/{ver}/{n}.js','sha256':hashlib.sha256(s.encode()).hexdigest(),'bytes':len(s.encode())} for n,s in sources.items()}}
 return {'manifest':m,'sources':sources}
a,b=fixture('0.26.0'),fixture('0.26.1')
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox']);page=browser.new_page(viewport={'width':390,'height':844});page.goto('about:blank')
 page.evaluate('''({a,b,url})=>{window.loaderUrl=url;const storage=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}});window.executed=[];window.hits=[];window.target=a;window.confirm=()=>false;window.fetch=async url=>{hits.push(url);if(url.includes('release-v2.json'))return {ok:true,text:async()=>JSON.stringify(target.manifest)};for(const item of [a,b])if(url.includes(item.manifest.ref)){const n=item.manifest.modules.find(n=>url.endsWith('/'+item.manifest.files[n].path));if(n)return {ok:true,text:async()=>item.sources[n]}}throw Error('unexpected URL')};}''',{'a':a,'b':b,'url':'data:text/javascript;base64,'+base64.b64encode((root/'loaders/bootstrap-v2.mjs').read_bytes()).decode()})
 page.evaluate('''()=>{const i=document.createElement('iframe');i.id='one';document.body.append(i)}''')
 fr=page.frames[-1]
 fr.evaluate('''async m=>{const loader=await import(window.parent.loaderUrl);await loader.bootstrap(m);await loader.bootstrap(m)}''',a['manifest'])
 page.wait_for_function('window.__MOJIN_RELEASE_UI__?.diagnostics().ready')
 page.wait_for_function("document && window.__MOJIN_RELEASE_UI__.markup().includes('当前版本已就绪')")
 before=page.evaluate('''()=>({executed:[...executed],hits:hits.length,ui:__MOJIN_RELEASE_UI__.diagnostics()})''')
 assert before['executed']==['0.26.0:'+n for n in base['modules']],before
 fr.evaluate("window.dispatchEvent(new Event('pagehide'))")
 page.evaluate("document.querySelector('#one').remove()")
 assert page.evaluate('!window.__MOJIN_RELEASE_UI__')
 page.evaluate('''()=>{const i=document.createElement('iframe');i.id='two';document.body.append(i)}''')
 fr=page.frames[-1];fr.evaluate('''async m=>{const loader=await import(window.parent.loaderUrl);await loader.bootstrap(m)}''',a['manifest'])
 page.wait_for_function("window.__MOJIN_RELEASE_UI__.markup().includes('当前版本已就绪')")
 after=page.evaluate('''()=>({executed:[...executed],hits:hits.length,ui:__MOJIN_RELEASE_UI__.diagnostics()})''')
 assert after['hits']==before['hits'],(before,after)
 assert after['executed']==before['executed']*2
 page.evaluate('''async b=>{window.target=b;await __MOJIN_RELEASE_UI__.check();await __MOJIN_RELEASE_UI__.install()}''',b)
 assert page.evaluate("__MOJIN_RELEASE_UI__.markup().includes('更新已准备好')")
 assert page.evaluate('__MOJIN_RELEASE_UI__.diagnostics().current')=='0.26.0'
 # mimic a new page's service while retaining localStorage, now offline
 fr.evaluate("window.dispatchEvent(new Event('pagehide'))")
 page.evaluate("document.querySelector('#two').remove();delete window.__MOJIN_STARTUP_V2__;window.fetch=async()=>{throw Error('offline')};const i=document.createElement('iframe');document.body.append(i)")
 fr=page.frames[-1];fr.evaluate('''async m=>{const loader=await import(window.parent.loaderUrl);await loader.bootstrap(m)}''',a['manifest'])
 assert page.evaluate('__MOJIN_RELEASE_UI__.diagnostics().current')=='0.26.1'
 assert page.evaluate('__MOJIN_RELEASE_UI__.diagnostics().mode')=='本地缓存'
 print('PASS Chromium 390px: parent service survives frame changes; no duplicate requests or same-frame initialization; staged update and offline restart')
 browser.close()
