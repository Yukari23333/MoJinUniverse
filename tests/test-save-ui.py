"""Native JSONL download and explicit restore using the real registry/migration bundles."""
import base64,json,os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1];version=sys.argv[1]
urls={n:'data:text/javascript;base64,'+base64.b64encode((ROOT/'dist'/version/(n+'.js')).read_bytes()).decode() for n in ['module-hub','save-migration']}
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844},accept_downloads=True)
    page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
    page.goto('about:blank')
    page.evaluate('''urls=>{window.urls=urls;const ls=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>ls.get(k)??null,setItem:(k,v)=>ls.set(k,v)}});window.c={characterId:0,chatId:'a',characters:[{avatar:'test.png',data:{character_version:'0.25-phase5'}}],chat:[{mes:'<MJU建档>'},{mes:'当前',swipes:['旧','当前'],swipe_id:1,swipe_info:[{extra:{variables:{x:1}}},{extra:{variables:{x:2}}}]}],chatMetadata:{variables:{a:1}}};window.SillyTavern={getContext:()=>c};window.portraits={'@player':'data:image/png;base64,AAAA'};window.writes=0;window.__MOJIN_STATUS_OWNER__={exportPortraits:()=>({...portraits}),restorePortraits:x=>{portraits={...x};writes++;return true}};window.listeners=new Map();window.emit=k=>{for(const fn of listeners.get(k)||[])fn()};document.body.append(document.createElement('iframe'));}''',urls)
    f=page.frames[-1]
    f.evaluate('''async()=>{window.tavern_events=new Proxy({},{get:(_,k)=>k});window.eventOn=(k,fn)=>{if(!parent.listeners.has(k))parent.listeners.set(k,new Set());parent.listeners.get(k).add(fn);return {stop:()=>parent.listeners.get(k).delete(fn)}};await import(parent.urls['save-migration']);await import(parent.urls['module-hub']);}''')
    page.evaluate("__MOJIN_MODULE_HUB__.open('status')")
    hub=page.locator('.mojin-module-hub');hub.wait_for()
    assert '存档迁移' in hub.inner_text()
    with page.expect_download() as info:
        hub.get_by_role('button',name='导出完整游戏存档').click()
    d=info.value;lines=[json.loads(x) for x in Path(d.path()).read_text(encoding='utf-8').splitlines()]
    assert lines[0]['chat_metadata']['variables']=={'a':1}
    assert lines[0]['chat_metadata']['mojin_portable_appearance_v1']['portraits']['@player']=='data:image/png;base64,AAAA'
    assert lines[2]['swipe_info'][0]['extra']['variables']=={'x':1}
    assert page.evaluate("!c.chatMetadata.mojin_portable_appearance_v1 && writes===0")
    page.evaluate("emit('GENERATION_STARTED')")
    assert hub.get_by_role('button',name='导出完整游戏存档').count()==0
    page.evaluate("emit('GENERATION_ENDED')")
    assert hub.get_by_role('button',name='导出完整游戏存档').count()==1
    page.evaluate("c.chatMetadata.mojin_portable_appearance_v1={schema:1,portraits:{'npc:某人':'data:image/png;base64,BBBB'}};__MOJIN_MODULE_HUB__.open('status')")
    hub.get_by_role('button',name='恢复此存档的头像').click()
    assert page.evaluate("writes===1 && portraits['npc:某人']==='data:image/png;base64,BBBB'")
    hub.get_by_role('button',name='停用',exact=True).click()
    assert hub.get_by_role('button',name='导出完整游戏存档').count()==0
    assert page.evaluate("JSON.parse(localStorage.getItem('mojin:module-preferences:v1')).enabled['save-migration']") is False
    hub.get_by_role('button',name='恢复功能默认设置').click()
    assert hub.get_by_role('button',name='导出完整游戏存档').count()==1
    f.evaluate("window.dispatchEvent(new Event('pagehide'))")
    assert page.evaluate("[...listeners.values()].every(x=>x.size===0) && !window.__MOJIN_SAVE_OWNER__ && !window.__MOJIN_MODULE_HUB__")
    assert not errors,errors
    print('PASS save UI: reverse load order, real JSONL download, generation guard, restore, preference reset, teardown')
    browser.close()
