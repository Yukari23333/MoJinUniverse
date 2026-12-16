"""Run actual book management UI from the compiled module against an isolated browser mock."""
import argparse,base64,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('package',type=Path);p.add_argument('--version',default='0.27.0');a=p.parse_args()
url='data:text/javascript;base64,'+base64.b64encode((ROOT/'dist'/a.version/'book-manager.js').read_bytes()).decode()
loader='data:text/javascript;base64,'+base64.b64encode((ROOT/'loaders/bootstrap-v2.mjs').read_bytes()).decode()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
    page.goto('about:blank');page.set_content('<main>Mock SillyTavern</main>')
    page.evaluate('''async ({url,loader})=>{window.bookURL=url;const svc=await import(loader);window.__MOJIN_STARTUP_V2__=svc.createService(window);window.books={};window.binding={primary:null,additional:['other']};window.context={characterId:0,characters:[{avatar:'test.png'}],chatId:'test',getCurrentChatId(){return this.chatId},convertCharacterBook(book){return {entries:Object.fromEntries(book.entries.map(e=>[e.id,{uid:e.id,comment:e.comment,content:e.content,key:e.keys,keysecondary:e.secondary_keys??[],constant:e.constant,disable:!e.enabled,order:e.insertion_order,position:1,displayIndex:e.extensions?.display_index??e.id,extensions:e.extensions??{},selective:!!e.selective}]))}},async loadWorldInfo(n){return structuredClone(books[n]??null)},async saveWorldInfo(n,b){books[n]=structuredClone(b)},async updateWorldInfoList(){}};window.SillyTavern={getContext:()=>context};window.TavernHelper={getCharWorldbookNames:()=>structuredClone(binding),getWorldbookNames:()=>Object.keys(books),rebindCharWorldbooks:async(_,b)=>{binding=structuredClone(b)}};const ls=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>ls.get(k)||null,setItem:(k,v)=>ls.set(k,v)},configurable:true});const frame=document.createElement('iframe');document.body.append(frame)}''',{'url':url,'loader':loader})
    f=page.frames[-1];f.evaluate('async()=>{await import(parent.bookURL)}');page.evaluate('__MOJIN_BOOK_UI__.open()');dialog=page.locator('dialog');dialog.wait_for()
    dialog.locator('input[type=file]').set_input_files(str(a.package));page.wait_for_function("document.querySelector('dialog pre').textContent.includes('新增 501')")
    assert page.evaluate('Object.keys(books).length')==0
    for w,h in [(390,844),(320,568),(844,390)]:
        page.set_viewport_size({'width':w,'height':h});b=dialog.bounding_box();assert b['x']>=0 and b['y']>=0 and b['x']+b['width']<=w+1 and b['y']+b['height']<=h+1,(w,h,b)
    dialog.get_by_role('button',name='应用并绑定新书').click();page.wait_for_function('!!binding.primary');assert page.evaluate('Object.keys(books[binding.primary].entries).length')==501
    dialog.get_by_role('button',name='恢复上次绑定').click();page.wait_for_function('binding.primary===null');assert page.evaluate('Object.keys(books).length')==1
    f.evaluate("window.dispatchEvent(new Event('pagehide'))");assert page.locator('dialog').count()==0;assert not errors,errors
    print('PASS actual dialog, real 501-entry local package, three viewport sizes, copy-on-write, rollback and teardown (mock host)')
    browser.close()
