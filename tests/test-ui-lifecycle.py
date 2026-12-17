"""Offline test of actual generated UI and plot scripts, with a mocked host (not SillyTavern)."""
import argparse, base64, json, os
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('card',type=Path);p.add_argument('--version',default='0.26.1');a=p.parse_args()
c=json.loads(a.card.read_text())['data']; entries=c['character_book']['entries']; stat=json.loads(next(e['content'] for e in entries if e['comment']=='[InitVar]初始变量')); stat['主角']['姓名']='测试角色'
rows=[{**e,'strategy':{'type':'constant' if e.get('constant') else 'selective'}} for e in entries]
revision=a.version.split('-')[-1]
r19=revision in ('r19','r20','0.32.1')
folder=ROOT/'local-output'/revision/'runtime' if r19 and revision!='0.32.1' else ROOT/'dist'/a.version
modules=['plot-window','opening','status-bar']
if not r19 and (folder/'book-manager.js').exists():modules.append('book-manager')
urls={n:'data:text/javascript;base64,'+base64.b64encode((folder/(n+'.js')).read_bytes()).decode() for n in modules}
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':390,'height':844});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('about:blank');page.set_content('<div id="chat"><div class="mes" mesid="0"><div class="mes_text">&lt;MJU建档&gt;</div></div></div><div id="send_form"></div>')
 page.evaluate('''({stat,rows,book,urls,cardVersion})=>{const ls=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>ls.get(k)||null,setItem:(k,v)=>ls.set(k,v),removeItem:k=>ls.delete(k)}});window.urls=urls;window.stat=stat;window.rows=rows;window.record=null;window.listeners=new Map();window.injections=0;window.bookReads=0;window.context={characterId:0,chatId:'a',chat:[{mes:'<MJU建档>'}],characters:[{data:{character_version:cardVersion}}],name1:'测试角色',getCurrentChatId(){return this.chatId}};window.SillyTavern={getContext:()=>context};window.book=book;window.emit=async(type,...args)=>{await Promise.all([...(listeners.get(type)||[])].map(fn=>fn(...args)))};window.listenerCount=()=>[...listeners.values()].reduce((n,s)=>n+s.size,0);window.toastr={warning:()=>{},error:()=>{}};window.addFrame=()=>{const f=document.createElement('iframe');document.body.append(f);return f};}''',{'stat':stat,'rows':rows,'book':c['character_book']['name'],'urls':urls,'cardVersion':c['character_version']})
 def add():
  page.evaluate('addFrame()');f=page.frames[-1]
  f.evaluate('''()=>{const W=parent;window.eventOn=(type,fn)=>{if(!W.listeners.has(type))W.listeners.set(type,new Set());W.listeners.get(type).add(fn);return {stop:()=>W.listeners.get(type).delete(fn)}};window.tavern_events=new Proxy({},{get:(_,k)=>k});window.Mvu={events:{VARIABLE_INITIALIZED:'MVU_INIT',VARIABLE_UPDATE_ENDED:'MVU_END'},getMvuData:()=>({stat_data:W.stat})};window.waitGlobalInitialized=()=>new Promise(r=>window.resolveMvu=r);window.getLastMessageId=()=>W.context.chat.length-1;window.getVariables=opts=>opts.type==='chat'?{MoJin建档:W.record}:{stat_data:W.stat};window.getCharWorldbookNames=()=>({primary:W.book});window.getWorldbook=async()=>{W.bookReads++;return structuredClone(W.rows)};window.updateWorldbookWith=async(_,fn)=>W.rows=fn(structuredClone(W.rows));window.injectPrompts=()=>{W.injections++;let gone=false;return {uninject(){if(!gone){gone=true;W.injections--}}}};}''')
  # Each waitGlobalInitialized call needs its own resolver (plot + status).
  f.evaluate('''()=>{window.waiters=[];window.waitGlobalInitialized=()=>new Promise(r=>waiters.push(r));}''')
  f.evaluate('''async()=>{for(const n of Object.keys(parent.urls))await import(parent.urls[n]);}''');return f
 page.set_default_timeout(5500 if r19 else 30000)
 f=add();page.wait_for_selector('#sw-origin-cover');page.wait_for_timeout(120)
 assert page.evaluate('listenerCount()')>0
 if 'book-manager' in modules:
  page.locator('#sw-origin-cover').locator('[data-cover=book-manager]').click();page.locator('dialog').wait_for();page.locator('dialog').get_by_role('button',name='关闭').click();assert page.locator('dialog').count()==0
 page.locator('#sw-origin-cover').locator('[data-cover=start]').click();page.wait_for_selector('#sw-origin-overlay');page.wait_for_timeout(350)
 for width,height in [(390,844),(320,568),(844,390)]:
  page.set_viewport_size({'width':width,'height':height});page.wait_for_timeout(180)
  box=page.locator('#sw-origin-overlay').bounding_box();assert box and box['x']>=-1 and box['y']>=-1 and box['x']+box['width']<=width+1 and box['y']+box['height']<=height+1,(width,height,box)
  assert page.locator('#sw-origin-overlay').locator('[data-act=close]').is_visible()
 print('PASS actual opening modal bounds: 390x844, 320x568, 844x390')
 page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(100)
 if r19:
  assert revision in page.locator('#sw-origin-cover .release-line').text_content()
  f.evaluate("window.dispatchEvent(new Event('pagehide'))")
  page.wait_for_timeout(200)
  assert not errors,errors
  assert not page.locator('#sw-origin-overlay').count()
  print(f'PASS {revision} opening, card version and teardown')
  browser.close()
  raise SystemExit(0)
 # Replace an active instance before the old MVU wait resolves.
 g=add();page.wait_for_selector('#sw-origin-cover');page.wait_for_timeout(130)
 assert page.locator('#sw-origin-overlay').count()==0
 count=page.evaluate('listenerCount()');f.evaluate('waiters.forEach(r=>r())');page.wait_for_timeout(120);assert page.evaluate('listenerCount()')==count
 f.evaluate("window.dispatchEvent(new Event('pagehide'))");assert page.evaluate('!!__MOJIN_PLOT_OWNER__ && !!__MOJIN_STATUS_OWNER__ && !!__MOJIN_ORIGIN__')
 print('PASS old instance cleanup and late MVU completion isolation')
 g.evaluate('waiters.forEach(r=>r())');page.wait_for_timeout(180)
 page.evaluate("record={ready:true,side:'science',avatar:''};context.chat.push({mes:'测试'});emit('MESSAGE_UPDATED')")
 page.wait_for_selector('#mojin-status-bar');page.locator('#mojin-status-bar').locator('[data-tab=toggle]').click();page.wait_for_timeout(280)
 page.locator('#mojin-status-bar').locator('[data-tab="设置"]').click();page.wait_for_timeout(280)
 assert page.locator('#mojin-status-bar').locator('.panel').is_visible()
 if 'book-manager' in modules:
  page.locator('#mojin-status-bar').locator('[data-action=book-manager]').click();page.locator('dialog').wait_for();page.locator('dialog').get_by_role('button',name='关闭').click();assert page.locator('dialog').count()==0
  print('PASS worldbook manager launch from actual cover and status settings')
 for width,height in [(320,568),(844,390)]:
  page.set_viewport_size({'width':width,'height':height});page.wait_for_timeout(150);box=page.locator('#mojin-status-bar').bounding_box();assert box and box['width']<=width+1
 # The actual story timeline must keep one date/marker column at every supported width.
 if tuple(map(int,a.version.split('.'))) >= (0,31,1):
  pre=[e['id'] for e in json.loads((ROOT/'data/chapters.json').read_text(encoding='utf-8'))['events'] if e['id'].startswith('LEM-') and e['phase']=='pre']
  page.evaluate("""async ids=>{stat.时空.日期='2019-07-12';stat.篇章管理.篇章.LEM={已完成:ids};stat.篇章管理.焦点篇章='LEM';await emit('MESSAGE_UPDATED')}""",pre)
  page.wait_for_timeout(350)
  page.locator('#mojin-status-bar').locator('[data-tab="剧情"]').click()
  page.wait_for_timeout(350)
  route=page.locator('#mojin-status-bar').locator('.readout:not(.outgoing) [data-id=lineLEM]')
  route.locator('[data-id=moreLEM] > summary').click()
  page.wait_for_timeout(350)
  for width,height in [(390,844),(320,568),(844,390)]:
   page.set_viewport_size({'width':width,'height':height});page.wait_for_timeout(180)
   points=route.locator('.point').evaluate_all("""nodes=>nodes.map(n=>({x:n.querySelector(':scope > div').getBoundingClientRect().left,date:n.querySelector('time').textContent,note:n.querySelector('time').title}))""")
   assert len(points)==len(pre),points
   assert max(p['x'] for p in points)-min(p['x'] for p in points)<1,(width,points)
   assert all(__import__('re').fullmatch(r'\d{4}\.\d{2}\.\d{2}',p['date']) for p in points),points
   assert any(p['date']=='2018.01.01' and '2018年（约）' in p['note'] for p in points),points
   assert any(p['date']=='2018.10.01' and '2018年10月（约）' in p['note'] for p in points),points
  print('PASS timeline dates and marker alignment, including expanded earlier events, at 320/390/844px')
 # Generation must still synchronize, burst of ordinary events gets coalesced.
 page.wait_for_timeout(150);before=page.evaluate('bookReads');page.evaluate("stat.时空.日期='2019-07-12';Promise.all(Array.from({length:20},()=>emit('MESSAGE_UPDATED')))");page.wait_for_timeout(300);assert page.evaluate('bookReads')-before<=3
 print('PASS actual status settings at mobile/landscape sizes; burst sync coalesced')
 g.evaluate("window.dispatchEvent(new Event('pagehide'))");page.wait_for_timeout(150)
 assert page.evaluate('listenerCount()===0 && injections===0 && !window.__MOJIN_PLOT_OWNER__ && !window.__MOJIN_STATUS_OWNER__ && !window.__MOJIN_ORIGIN__')
 assert page.locator('#mojin-status-bar').count()==0 and page.locator('#sw-origin-cover').count()==0
 assert not errors,errors
 print('PASS pagehide cleans listeners, injected prompts and mounted UI; no uncaught browser errors')
 browser.close()
