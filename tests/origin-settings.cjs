const fs=require('fs'),assert=require('node:assert/strict');
module.exports=async({run,send,contexts,dir,sleep,errors})=>{
 const widths=process.argv.includes('--widths');
 const text=p=>widths&&p==='dist/0.34.0/status-bar.js'
   ?JSON.parse(fs.readFileSync('local-output/message-fix/MoJinUniverse-0340-status.json','utf8')).data.extensions.tavern_helper.scripts.find(s=>s.name==='MJU · 观测终端').content
   :fs.readFileSync(p,'utf8').replaceAll('\r\n','\n');
 const stable=process.argv.includes('--stable-0340');
 const fileName=stable?'cards/0.34.0/MoJinUniverse-0.34.0-remote.json':dir+'MoJinUniverse-origin-test.json';
 const mod=n=>stable?'dist/0.34.0/'+n+'.js':dir+n+'.js';
 const slot=stable?'__MJU_RELEASE_STABLE0340__':'__MJU_RELEASE_STABLE0330__';
 const script=JSON.parse(text(fileName)).data.extensions.tavern_helper.scripts[0].content;
 const [manifest,bridge]=JSON.parse('['+script.split('\nvoid bootstrap(')[1].trim().slice(0,-2)+']');
 const fixture=text('tests/origin-host.html').split('<script>')[1].split('</script>')[0].replaceAll('0.33.0',manifest.cardVersion);
 const files=Object.fromEntries(Object.entries(manifest.files).filter(([k])=>!bridge?.inline[k]).map(([k,f])=>[f.path,text(f.path)]));
 const service=script.slice(script.indexOf('function createService'),script.indexOf('async function bootstrap'));
 const maintain=script.slice(script.indexOf('ui.maintain='),script.indexOf('ui.clearCache='));
 await send('Target.setAutoAttach',{autoAttach:true,waitForDebuggerOnStart:false,flatten:true});
 const size=width=>send('Emulation.setDeviceMetricsOverride',{width,height:740,deviceScaleFactor:process.argv.includes('--zoom-check')?1.25:1,mobile:false});
 await size(390);
 await run('document.body.innerHTML='+JSON.stringify(text('tests/origin-host.html').split('<script>')[0])+';true');
 await run(`(()=>{${fixture}
 const W=window,files=${JSON.stringify(files)},manifest=${JSON.stringify(manifest)},bridge=${JSON.stringify(bridge)};
 ${service}
 W.originalFetch=W.fetch.bind(W);W.confirm=()=>true;W.fetch=async url=>new Response(W.failNetwork?'bad':files[String(url).slice(String(url).indexOf('dist/'))]);
 const S=createService(W),check=async()=>{note='当前版本已就绪'},updateable=()=>false,copyDiagnostics=async()=>{note='诊断信息已复制'},ui=W.${slot}={terminalData:async()=>files[manifest.files['terminal-data'].path].slice(2)};
 let busy=false,running=false,dead=false,ready=true,staged='',current=manifest.version,note='',notify=()=>{};
 ${maintain}
 W.TavernHelper={getCharWorldbookNames:()=>({primary:${JSON.stringify(JSON.parse(text(fileName)).data.name)}})};
 const ctx=W.SillyTavern.getContext();ctx.characters[0].avatar='test.png';ctx.loadWorldInfo=async()=>({entries:{}});
 })();true`);
 await run(`window.${slot}.summary=()=>({current:'${manifest.version}',channel:'稳定'});true`);
 for(const file of ['book-manager','card-manager','module-hub','save-migration','status-bar'].map(n=>bridge?.inline[n]?mod(n):manifest.files[n].path))
   await run('(()=>{'+text(file).replace(/^export /gm,'').replace('function openTimeJump(',
     process.argv.includes('--acceptance')?'window.testJump=openTimeJump;function openTimeJump(':'function openTimeJump(')+'\n})();true');
 const wait=async fn=>{for(let i=0;i<60;i++){if(await fn())return;await sleep(110)}throw Error(JSON.stringify(errors).slice(0,520)+' timeout')};
 const root="document.querySelector('#mojin-status-bar')?.shadowRoot";
 await wait(()=>run('!!'+root+"?.querySelector('[data-app=apps]')"));
 // Edit a message in place without dispatching any Tavern events.
 const oldPlace=await run(`(()=>{const m=SillyTavern.getContext().chat.at(-1),s=__MJU_EVENT_STATE__.snapshot();
   m.variables=[{stat_data:s}];const old=s.时空.地点;s.时空.地点='第七学区-回归自习室';return old})()`);
 await wait(()=>run(root+".textContent.includes('回归自习室')"));
 await run("__MJU_EVENT_STATE__.snapshot().时空.地点="+JSON.stringify(oldPlace));
 await wait(()=>run("!"+root+".textContent.includes('回归自习室')"));
 if(process.argv.includes('--fold-check'))return require('./origin-fold.cjs')({run,send,root,wait,size,contexts,sleep});
 if(process.argv.includes('--cycles')){
   const click=()=>run(root+".querySelector('[data-app=apps]').click()");
   const frames=root+".querySelectorAll('iframe').length";
   for(let i=1;i<=12;i++){
     await click();await wait(()=>run(frames+'===1'));await sleep(400);
     await click();await wait(()=>run(frames+'===0'));
     if(i%4===0){
       await send('HeapProfiler.collectGarbage');
       const heap=await send('Runtime.getHeapUsage'),dom=await send('Memory.getDOMCounters');
       console.log(i,heap.usedSize,dom,await run("document.querySelectorAll('link[rel*=preload]').length"));
     }
   }
   assert.deepEqual(errors,[]);
   return;
 }
 if(process.argv.includes('--acceptance')){
   await run(`window.keys=[];document.addEventListener('keydown',e=>keys.push(e.key));testJump();true`);
   const press=async key=>{
     for(const type of ['rawKeyDown','keyUp'])await send('Input.dispatchKeyEvent',{type,key,code:key});
   };
   for(const field of ['date','time']){
     assert(await run(`(()=>{const s=${root},i=s.querySelector('[data-j-${field}]');i.focus();return s.activeElement===i})()`));
     for(const key of ['ArrowUp','ArrowRight','ArrowLeft','ArrowDown','Home','End'])await press(key);
   }
   assert.deepEqual(await run('keys'),[]);
   await press('Escape');
   await wait(()=>run(`!${root}.querySelector('[data-j-date]')`));
   await press('ArrowRight');
   assert.deepEqual(await run('keys'),['ArrowRight']);
   const bar=text(mod('status-bar')),start=bar.indexOf("const dialog=D.createElement('dialog');",bar.indexOf('function travelAction('));
   const template=bar.slice(start,bar.indexOf('const carry=dialog.querySelector',start));
   assert(start>0&&template.includes('data-action-preview'));
   await run(`(()=>{const D=document,session={},theme=0,demo=false,esc=x=>x,tripTitles={fast:'快速旅行'},q={mode:'fast',vehicle:'步行',time:'12:44'},estimate='预计 12:51 到达',message='七福神商店街'.repeat(100)+'x'.repeat(120);
     ${template}
     ${root}.append(dialog);dialog.showModal();return true})()`);
   for(const w of [320,390,614,1024]){
     await size(w);await sleep(120);
     assert(await run(`(()=>{const d=${root}.querySelector('.mju-trip-confirm'),p=d.querySelector('p');
       p.scrollTop=p.scrollHeight;
       return p.scrollTop>0&&[d,p].every(n=>n.scrollWidth<=n.clientWidth+1)&&[...d.querySelectorAll('button')].every(b=>{
         const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.top>=0})})()`),'trip width '+w);
   }
   assert.deepEqual(errors,[]);
   console.log('PASS jump keyboard isolation, Escape, host restoration and long trip previews');
   return;
 }
 if(process.argv.includes('--trips')){
   await run(`window.requests=[];Object.assign(__MJU_TIME_JUMP__,{
     travelAccess:()=>({stamp:'test'}),travelSubmit:async q=>requests.push(q)
   });__MJU_EVENT_STATE__.snapshot().时空.地点='日本-学园都市-第7学区-M高中';true`);
   await wait(()=>run(root+".textContent.includes('M高中')"));await sleep(250);
 }
 if(widths)await run(`window.__MJU_PHONE__={read:()=>({enabled:true,branch:'layout',contacts:['佐天泪子','初春饰利'],groups:[],socialEnabled:true,feed:[
   ['佐天泪子','放学后在第七学区发现一家新开的冰淇淋店，薄荷巧克力居然有三种！有人想一起去吗？','17:12'],
   ['匿名同学','有人知道图书馆闭馆后还亮着灯的那间阅览室是做什么的吗？','16:48'],
   ['初春饰利','今天的花店把向日葵摆到门口了，路过的时候忍不住多看了两眼。','15:35'],
   ['学都新闻','第七学区图书馆延长暑期开放时间。自明日起，晚间阅览室开放至九点，借还书服务照常。','17:00'],
   ['学都新闻','中央公园举办露天音乐会。周六下午四点开始，观众可从南门入场。','14:05']
 ].map(([author,text,time],i)=>({author,text,kind:i>=3?'新闻':i===1?'论坛':'动态',board:i===1?'都市传说':'',at:'2019-07-14 '+time,id:'post'+i,likes:[],source:'正文',floor:5,comments:i?[]:[{author:'初春饰利',at:'2019-07-14 17:18',text:'等我一下，我马上就到。'}]})),rows:['佐天泪子','初春饰利'].map((name,i)=>({kind:'私信',target:name,from:name,thread:'私信｜'+name,id:String(i),at:'2019-07-14 12:05',text:i?'在图书馆见吧！':'放学之后一起去吃冰淇淋吗？'}))})};true`);
 await run(root+".querySelector('[data-app=apps]').click()");
 let frame;
 await wait(async()=>{for(const ctx of contexts)if(await run("typeof terminal!=='undefined'&&!!terminal.state",ctx).catch(()=>false)){frame=ctx;return true}});
 const map=e=>run(e,frame);
 if(process.argv.includes('--motion'))return require('./origin-motion.cjs')({map,run,root,size,sleep,send,errors});
 if(widths&&!process.argv.includes('--world'))return require(process.argv.includes('--map-layout')?'./origin-map-layout.cjs':process.argv.includes('--review')?'./origin-review.cjs':'./origin-widths.cjs')({map,run,root,size,sleep,send,errors});
 if(process.argv.includes('--trips')){
   const dialog=root+".querySelector('.mju-trip-confirm')";
   assert.equal(await map("terminal.state().me"),16);
   await map("terminal.dispatch('acMap');terminal.dispatch('trip:44');terminal.dispatch('preview:fast');true");
   await wait(()=>run('!!'+dialog));
   assert(await run(dialog+".textContent.includes('直接描写抵达')"));
   await run(dialog+".querySelector('button').click()");
   await map("terminal.dispatch('preview:normal');true");
   await wait(()=>run('!!'+dialog));
   await run(dialog+".querySelector('[data-carry]').click();"+dialog+".querySelectorAll('button')[1].click()");
   await wait(()=>run('requests.length===1'));
   const q=await run('requests[0]');
   assert.deepEqual([q.a,q.b,q.mode,q.carry],[16,44,'normal',true]);
   // Simulate the new location written by the story after an encounter.
   await run("__MJU_EVENT_STATE__.snapshot().时空.地点='日本-学园都市-第7学区-宿舍街便利店';true");
   await wait(()=>run(root+".textContent.includes('宿舍街便利店')"));
   await run(root+".querySelector('[data-app=apps]').click()");
   await wait(async()=>{for(const ctx of contexts)if(await run("typeof terminal!=='undefined'&&terminal.state().me===121",ctx).catch(()=>false)){frame=ctx;return true}});
   await map("terminal.dispatch('acMap');terminal.dispatch('directions');true");
   assert.equal(await map('terminal.state().view'),'destinations');
   await map("terminal.dispatch('trip:44');terminal.dispatch('preview:fast');true");
   await wait(()=>run('!!'+dialog));
   await run(dialog+".querySelectorAll('button')[1].click()");
   await wait(()=>run('requests.length===2'));
   const next=await run('requests[1]');
   assert.deepEqual([next.a,next.b,next.mode,next.carry,next.stop],[121,44,'fast',false,null]);
   assert.deepEqual(errors,[]);console.log('PASS local map, normal departure with party, simulated stop, fresh fast departure alone');return;
 }
 if(process.argv.includes('--world')){
   await require('./origin-world.cjs')({map,send,dir,size,sleep,errors,assert,wait,frame,run,root});
   return;
 }
 const go=async a=>{await map("document.querySelector('[data-act="+JSON.stringify(a)+"]').click()");await sleep(240)};
 await go('settings');
 const feedback=()=>map("document.querySelector('#mjuFeedback').textContent");
 const columns=async()=>assert(await map("document.querySelector('.theme711').getBoundingClientRect().right<=document.querySelector('.options711').getBoundingClientRect().left+1"),'theme overlaps settings after action');
 for(const w of [390,320,1240]){
   await size(w);await sleep(230);
   assert.deepEqual(await map("[...document.querySelectorAll('.configuration h3')].map(x=>x.innerText)"),['外观与交互','头像管理','阅读与正文','地图设置','存档','存储与维护','显示偏好','关于']);
   assert(await map("document.querySelector('.configuration').scrollWidth<=document.querySelector('.configuration').clientWidth+2"));
 }
 await map("document.querySelector('[data-act=\"maintenance:book\"]').scrollIntoView({block:'center'})");
 await go('maintenance:book');assert.match(await feedback(),/缺少508 条/);
 await columns();
 const book=JSON.parse(text(fileName)).data.character_book;
 await run('SillyTavern.getContext().loadWorldInfo=async()=>({entries:'+JSON.stringify(book.entries)+'});true');
 await go('maintenance:book');await wait(async()=>/正文全部一致/.test(await feedback()));
 await columns();
 assert(await map("document.querySelector('#mjuFeedback').previousElementSibling.dataset.act==='maintenance:book'"));
 const capture=async name=>fs.writeFileSync(dir+name+'.png',Buffer.from((await send('Page.captureScreenshot')).data,'base64'));
 await capture('settings-check');
 await map("document.querySelector('[data-setting=scale]').scrollIntoView({block:'nearest'})");
 assert(await map("document.querySelector('[data-setting=scale]').getBoundingClientRect().bottom<=innerHeight"));
 await go('maintenance:repair');await wait(async()=>/已修复/.test(await feedback()));
 const usage=()=>map("document.getElementById('mjuUsage').textContent");
 const full=await usage();assert(parseFloat(full)>1);
 await run('window.failNetwork=true;true');await go('maintenance:repair');
 await wait(async()=>!(await feedback()).includes('正在下载'));assert.equal(await usage(),full);
 assert.equal((await run("window."+slot+".maintain('usage')")).usage,full);
 await run('window.confirm=()=>false;true');await go('maintenance:clear');assert.equal(await usage(),full);
 await run('window.confirm=()=>true;true');await go('maintenance:clear');assert.equal(parseFloat(await usage()),0);
 const post=async data=>{await map("parent.postMessage("+JSON.stringify({mju:2,action:'maintenance',...data})+",'*')");await sleep(240)};
 await post({op:'import',text:JSON.stringify({format:'mju-display-v1',display:{scale:120}})});
 assert.equal(await map("document.querySelector('[data-setting=scale]').value"),'120');
 await post({op:'import',text:JSON.stringify({format:'mju-display-v1',display:{abilityBeautify:true}})});
 assert.match(await feedback(),/无效/);
 await go('maintenance:portraits');assert.match(await feedback(),/没有自定义头像/);
 await run("HTMLAnchorElement.prototype.click=async function(){const raw=await (await originalFetch(this.href)).text();if(this.download.endsWith('.jsonl'))window.saveLines=raw.trim().split('\\n').map(s=>JSON.parse(s)).length;else window.exported=JSON.parse(raw)};true");
 await post({action:'portrait',index:0,value:'data:image/png;base64,AAAA'});
 await post({action:'portrait',index:1,value:'data:image/png;base64,AAAA'});
 await go('maintenance:export');
 const exported=await run('window.exported');
 assert.equal(exported.display.scale,120);
 assert(!('portraits' in exported.display));
 await post({op:'import',text:JSON.stringify(exported)});
 assert.match(await feedback(),/已导入/);
 await go('maintenance:portraits');assert.match(await feedback(),/已恢复默认/);
 await go('maintenance:portraits');assert.match(await feedback(),/没有自定义头像/);
 assert.equal(await map("document.querySelector('[data-setting=scale]').value"),'120');
 await columns();

 assert(!await map("!!document.querySelector('[data-act=\"port:manage\"]')"));
 await size(320);await sleep(250);
 for(const [op,label] of [['check','已就绪'],['log','0.33.1'],['route','当前线路'],['diagnose','诊断信息'],['save','']]){
   await go('maintenance:'+op);assert((await feedback()).includes(label));
   assert(await map("document.querySelector('.configuration').scrollWidth<=document.querySelector('.configuration').clientWidth+2"));
 }
 await map("document.querySelector('#mjuFeedback').scrollIntoView({block:'nearest'})");
 await capture('terminal-mobile');
 assert(await run('window.saveLines>1'));
 await map("terminal.dispatch('fold');true");await sleep(300);
 await run(`document.querySelector('#chat').insertAdjacentHTML('afterbegin','<div class="mes" mesid="0"><div class="mes_text"></div></div>');true`);
 await run('(()=>{'+text(mod('opening'))+'\n})();true');
 await wait(()=>run("!!document.querySelector('#sw-origin-cover')?.shadowRoot?.querySelector('[data-cover=manage]')"));
 await run("window.toolRoot=document.querySelector('#sw-origin-cover').shadowRoot;true");
 const press=async selector=>{
   await run("(()=>{const b=toolRoot.querySelector("+JSON.stringify(selector)+"),d=b.closest('details');if(d&&!d.open)d.querySelector('summary').click()})()");
   await sleep(65);
   await run("toolRoot.querySelector("+JSON.stringify(selector)+").click();true");await sleep(140);
 };
 await press('[data-cover=manage]');
 await press('[data-tool=extension]');
 assert(!await run("!!toolRoot.querySelector('[data-tool=save]')"));
 await press('[data-tool=extension]');
 await press('[data-tool=save]');
 await press('[data-tool=book]');
 assert(await run("toolRoot.querySelector('.home-tools').innerText.includes('508 / 508')"));
 await press('[data-tool=bind]');
 assert(await run("!!document.querySelector('dialog[open]')"));
 await run("document.querySelector('dialog[open]').dispatchEvent(new Event('cancel',{cancelable:true}));true");
 await press('[data-tool=diagnose]');
 assert(await run("toolRoot.querySelector('.home-tools').innerText.includes('诊断信息已复制')"));
 await press('.home-back');
 assert.deepEqual(errors,[]);console.log('PASS terminal settings and maintenance');
};
