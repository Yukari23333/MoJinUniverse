"""Actual floor bundle in a mocked browser host. Does not mutate real chats."""
import base64,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
url='data:text/javascript;base64,'+base64.b64encode((ROOT/'dist/0.28.0/floor.js').read_bytes()).decode()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto('about:blank')
 page.set_content('<div id="chat"><div class="mes" mesid="0"><div class="mes_text">&lt;IF建档&gt;</div></div><div class="mes" mesid="1"><div class="mes_text"><p>原始正文 <em>不改动</em></p></div></div><div class="mes" mesid="2"><div class="mes_text">用户</div></div><div class="mes" mesid="3"><div class="mes_text">没有变量</div></div></div>')
 page.evaluate('''url=>{window.url=url;window.listeners=new Map();window.emit=k=>{for(const f of listeners.get(k)||[])f()};const storage=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}});window.c={characterId:0,chatId:'a',characters:[{data:{character_version:'0.25-phase5'}}],chat:[{mes:'<IF建档>'},{mes:'原始正文',swipe_id:0},{mes:'用户',is_user:true},{mes:'没有变量'}]};window.SillyTavern={getContext:()=>c};window.s={主角:{姓名:'历史主角',能力:{测试:'能力'}},时空:{日期:'2019-08-15',时间:'08:00',地点:'历史地点'},篇章管理:{篇章:{}},人物:{测试:{姓名:'测试'}},人物归档:{},世界线变动:{},势力:{}};window.calls=[];window.raw=document.querySelector('[mesid="1"] .mes_text').innerHTML;document.body.append(document.createElement('iframe'));}''',url)
 f=page.frames[-1];f.evaluate('''async()=>{window.getVariables=o=>{parent.calls.push(o.message_id);return o.message_id===1?{stat_data:parent.s}:null};window.tavern_events=new Proxy({},{get:(_,k)=>k});window.eventOn=(k,fn)=>{if(!parent.listeners.has(k))parent.listeners.set(k,new Set());parent.listeners.get(k).add(fn);return {stop:()=>parent.listeners.get(k).delete(fn)}};await import(parent.url)}''')
 page.wait_for_selector('[mesid="1"] .mojin-floor-tools');assert page.locator('.mojin-floor-tools').count()==2;assert page.locator('[mesid="3"] button').first.is_disabled();assert page.locator('[mesid="1"] .mojin-floor-scene').inner_text()=='2019-08-15 · 08:00 · 历史地点'
 page.locator('[mesid="1"]').get_by_role('button',name='原始模式').click();page.wait_for_selector('[mesid="1"].mojin-floor-novel');assert page.evaluate('document.querySelector(\'[mesid="1"] .mes_text\').innerHTML===raw')
 page.locator('[mesid="1"]').get_by_role('button',name='历史快照').click();d=page.locator('.mojin-floor-dialog');d.wait_for();assert '历史主角' in d.inner_text()
 for w,h in [(390,844),(320,568),(844,390)]:
  page.set_viewport_size({'width':w,'height':h});r=d.bounding_box();assert r['x']>=0 and r['y']>=0 and r['x']+r['width']<=w+1 and r['y']+r['height']<=h+1,(w,h,r)
 page.evaluate("c.chat[1].swipe_id=1;emit('MESSAGE_SWIPED')");page.wait_for_function("!document.querySelector('.mojin-floor-dialog')")
 page.locator('[mesid="1"]').get_by_role('button',name='历史快照').click();d.wait_for();page.evaluate("c.chatId='b';emit('CHAT_CHANGED')");page.wait_for_function("!document.querySelector('.mojin-floor-dialog')")
 f.evaluate("window.dispatchEvent(new Event('pagehide'))");assert page.locator('.mojin-floor-tools').count()==0;assert page.locator('.mojin-floor-novel').count()==0;assert page.evaluate("[...listeners.values()].every(x=>x.size===0)");assert page.evaluate('document.querySelector(\'[mesid="1"] .mes_text\').innerHTML===raw');assert not errors,errors;print('PASS floor UI: exact floor, absent data, read-only dialog, 3 viewports, swipe/chat invalidation, teardown, unchanged prose');b.close()
