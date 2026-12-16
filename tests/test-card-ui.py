"""Browser mock for the actual card updater, never touches real character data."""
import base64,json,os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
version=sys.argv[1] if len(sys.argv)>1 else '0.27.1'
url='data:text/javascript;base64,'+base64.b64encode((ROOT/'dist'/version/'card-manager.js').read_bytes()).decode()
loader='data:text/javascript;base64,'+base64.b64encode((ROOT/'loaders/bootstrap-v2.mjs').read_bytes()).decode()
regex=json.loads((ROOT/'data/card-components.json').read_text())['regexes']
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
    page.goto('about:blank');page.set_content('<main>Mock SillyTavern</main>')
    page.evaluate('''async ({url,regex,loader})=>{window.cardURL=url;window.__MOJIN_STARTUP_V2__=(await import(loader)).createService(window);const ls=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>ls.get(k)||null,setItem:(k,v)=>ls.set(k,v)},configurable:true});window.rules=regex.slice(1);window.writes=0;window.SillyTavern={getContext:()=>({characterId:0,characters:[{avatar:'test.png'}],chatId:'a'})};window.TavernHelper={getTavernRegexes:()=>structuredClone(rules),replaceTavernRegexes:r=>{rules=structuredClone(r);writes++},getScriptTrees:()=>[],replaceScriptTrees:()=>{throw Error('unexpected')}};document.body.append(document.createElement('iframe'));}''',{'url':url,'regex':regex,'loader':loader})
    f=page.frames[-1];f.evaluate('async()=>{await import(parent.cardURL)}');page.evaluate('__MOJIN_CARD_UI__.open()');d=page.locator('dialog');d.wait_for();assert version in d.inner_text()
    if tuple(map(int,version.split('.')))>=(0,31,2):
        assert '维护终端' in d.inner_text() and '运行维护' in d.inner_text() and '本卡组件' in d.inner_text() and '恢复与备份' in d.inner_text()
        page.evaluate('''()=>{window.runtimeChecks=0;window.__MOJIN_RELEASE_UI__={markup:()=>'<div class="version-values">测试版本</div><div class="version-actions"><button data-command="check-version">检查更新</button></div><div class="version-note">测试诊断</div>',check:()=>runtimeChecks++};dispatchEvent(new Event('mojin-version-ui-change'));}''')
        d.get_by_role('button',name='检查更新',exact=True).click();assert page.evaluate('runtimeChecks')==1
    d.get_by_role('button',name='预览缺失正则补装').click();page.wait_for_function("document.querySelector('dialog pre').textContent.includes('补装 ·')");assert page.evaluate('writes')==0
    for w,h in [(390,844),(320,568),(844,390)]:
        page.set_viewport_size({'width':w,'height':h});r=d.bounding_box();assert r['x']>=0 and r['y']>=0 and r['x']+r['width']<=w+1 and r['y']+r['height']<=h+1,(w,h,r)
    d.get_by_role('button',name='应用预览').click();page.wait_for_function('writes===1');assert page.evaluate('rules.length')==4;d.get_by_role('button',name='恢复正则备份').click();page.wait_for_function('writes===2');assert page.evaluate('rules.length')==3;d.get_by_role('button',name='更新公告').click();assert version in d.locator('pre').inner_text();f.evaluate("window.dispatchEvent(new Event('pagehide'))");assert page.locator('dialog').count()==0;assert not errors,errors;print('PASS compiled update dialog, 3 viewports, preview, apply, rollback, notices, teardown (mock host)');b.close()
