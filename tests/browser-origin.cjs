const fs=require("node:fs"),os=require("node:os"),path=require("node:path"),{spawn}=require("node:child_process"),assert=require("node:assert/strict");
const dir="local-output/origin/";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'mju-origin-'));
const chrome=spawn(process.env.MJU_BROWSER||'C:/Program Files/Google/Chrome/Application/chrome.exe',
  ['--headless=new',...(process.argv.includes('--zoom-check')?['--force-device-scale-factor=1.25']:[]),'--disable-background-networking','--disable-sync','--no-first-run','--enable-unsafe-swiftshader',
   '--host-resolver-rules=MAP * ~NOTFOUND,EXCLUDE localhost','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],
  {windowsHide:true});
const errors=[], warnings=[];
const timeout=setTimeout(()=>{console.error('Chrome timed out',errors,warnings);chrome.kill();process.exit(1)},(process.argv.includes('--review')||process.argv.includes('--map-layout'))?300000:105000);
process.exitCode=1;
async function test(){
  const addr=await new Promise((resolve,reject)=>{
    chrome.on('error',reject);chrome.once('exit',c=>reject(Error('Chrome exit '+c)));
    chrome.stderr.on('data',b=>{const m=String(b).match(/DevTools listening on ws:\/\/([^/]+)/);if(m)resolve(m[1])});
  });
  const tabs=await (await fetch('http://'+addr+'/json')).json();
  const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.onopen=r);
  let id=0, pending=new Map(),contexts=[];
  ws.onerror=e=>console.error('Chrome socket',e.message);
  ws.onclose=()=>{for(const p of pending.values())p.reject(Error('Chrome connection closed'));pending.clear()};
  function send(method,params={},sessionId){
    return new Promise((resolve,reject)=>{
      if(ws.readyState!==1)throw Error('Lost Chrome session');
      pending.set(++id,{resolve,reject});
      ws.send(JSON.stringify({id,method,params,sessionId}));
    });
  }
  ws.onmessage=e=>{
    const {id,method,params:p,sessionId,result,error}=JSON.parse(e.data);
    if(id){
      const q=pending.get(id);pending.delete(id);
      if(error)q.reject(Error(error.message));else q.resolve(result);return;
    }
    if(method==='Target.attachedToTarget')send('Runtime.enable',{},p.sessionId).catch(()=>{});
    if(method==='Log.entryAdded'&&p.entry.level==='error')errors.push(p.entry.text.slice(0,160));
    if(method==='Runtime.executionContextCreated'&&p.context.auxData?.isDefault)contexts.push([p.context.id,sessionId]);
    if(method==='Runtime.exceptionThrown')errors.push((p.exceptionDetails.exception?.description||p.exceptionDetails.text).slice(0,380));
    if(method==='Runtime.consoleAPICalled'&&p.type==='warning')warnings.push(p.args.map(v=>v.description||v.value));
  };
  async function run(expression,ctx=[]){
    const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true,contextId:ctx[0]},ctx[1]);
    if(r.exceptionDetails)throw Error(String(r.result?.description??r.exceptionDetails.exception?.description??r.exceptionDetails.text).slice(0,560));
    return r.result.value;
  }
  await send('Runtime.enable');
  await send('Page.navigate',{url:require('node:url').pathToFileURL(path.resolve(process.argv.includes('--widths')?'local-output/message-fix/mock-host.html':dir+'index.html')).href});
  await sleep(480);
  await run("window.home=()=>document.querySelector('#sw-origin-cover').shadowRoot;window.enter=k=>home().querySelector('[data-cover='+k+']').click();true");
  if(process.argv.includes('--settings')){await require('./origin-settings.cjs')({run,send,contexts,dir,sleep,errors});process.exitCode=0;return}
  if(process.argv.includes('--messages')){await require('./origin-messages.cjs')({run,send,dir,errors,sleep});process.exitCode=0;return}
  if(process.argv.includes('--skills')){
    const display=require('./origin-messages.cjs').display(dir);
    const markup='<p>'+display(['【能力：电磁操控→超电磁炮】','【能力：电磁操控→铁砂之剑】',
      '【术式：乙｜火焰→火焰之剑】','【能力：未登记→未知招式】','【旁白】：「原文」'].join('\n'),2).replaceAll('\n','<br>')+'</p>';
    // Exercise the actual floor renderer without the host's chat event listeners.
    const floor=fs.readFileSync(dir+'floor.js','utf8').split("if(typeof window!=='undefined'&&window.parent?.document)")[0]
      .replaceAll('export function ','function ').replace("for(const k of ['CHAT_CHANGED'", "return decorate;for(const k of ['CHAT_CHANGED'");
    const result=await run(`(()=>{
      ${floor}
      let enabled=true;
      window.__MOJIN_STATUS_OWNER__={readingOptions:()=>({abilityBeautify:!enabled,speakerAvatars:!enabled})};
      const render=createFloor(window,null,null,()=>({MoJin建档:{ready:true,abilityBeautify:enabled,speakerAvatars:enabled}}));
      const el=document.createElement('div');
      el.innerHTML='<div class="mes_text">'+${JSON.stringify(markup)}+'</div><div class="mojin-floor-extra"></div>';
      document.body.append(el);
      const target=el.firstChild,original=target.innerHTML;
      const draw=()=>render(el,target,{主角:{姓名:'甲',能力:{电磁操控:{体系:'科学侧'}}},人物:{乙:{能力:{火焰:{体系:'魔法侧'}}}}},el,{mes:original});
      draw();draw();
      const titles=[...target.querySelectorAll('.mju-toggle[role=button]')].map(x=>x.textContent);
      const fallback=target.innerText.includes('【能力：未登记→未知招式】')&&target.innerText.includes('【旁白】：「原文」');
      const hidden=getComputedStyle(target.querySelector('.mju-mark')).display==='none';
      target.querySelector('.mju-toggle').click();
      const details=target.querySelector('.mju-stats:not([hidden])').innerText.includes('电磁操控');
      enabled=false;draw();
      return [titles,hidden,details,fallback,target.innerHTML===original];
    })()`);
    assert.deepEqual(result,[['超电磁炮','铁砂之剑','火焰之剑'],true,true,true,true]);
    const sample=display('【能力：御坂美琴｜电磁操控→超电磁炮】\n【术式：芙蕾雅｜炎之术式→绯焰之剑】',2).replaceAll('\n','<br>');
    await run(`(()=>{
      ${floor}
      const render=createFloor(window,null,null,()=>({MoJin建档:{ready:true,abilityBeautify:true}}));
      const el=document.createElement('div');
      document.body.replaceChildren(el);
      document.body.style='margin:20px;background:#132236;color:white;font:16px/1.6 system-ui;text-align:left';
      el.innerHTML='<div class="mes_text"></div><div class="mojin-floor-extra"></div>';
      el.firstChild.innerHTML=${JSON.stringify(sample)};
      const data={主角:{姓名:'八云玄'},人物:{
        御坂美琴:{能力:{电磁操控:{体系:'科学侧',等级:5,效果:'以电磁力加速硬币，沿直线射出。'}}},
        芙蕾雅:{能力:{炎之术式:{体系:'魔法侧',路径:'符文魔法',效果:'沿剑身刻下火焰符文，挥剑时将火焰凝成弧形的斩击。'}}}
      }};
      render(el,el.firstChild,data,el,{mes:el.firstChild.textContent});
      window.drawSkills=()=>document.querySelectorAll('.mju-toggle').forEach(t=>t.click());
      return true;
    })()`);
    const capture=async(name,width)=>{
      const size=height=>send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
      await size(1100);await sleep(780);
      await size(await run("Math.ceil(document.querySelector('.mju-tech:last-child').getBoundingClientRect().bottom+20)"));
      assert(await run("[...document.querySelectorAll('.mju-tech,.mju-stats dl')].every(n=>n.scrollWidth<=n.clientWidth+1)"));
      fs.writeFileSync(dir+'skills-'+name+'.png',Buffer.from((await send('Page.captureScreenshot')).data,'base64'));
    };
    await capture('closed',510);
    await run("drawSkills();true");
    await capture('open',510);
    await capture('mobile',320);
    await run("document.querySelector('.mju-toggle').textContent='超长招式测试'.repeat(6);true");
    assert(await run("document.querySelector('.mju-toggle').scrollWidth<=document.querySelector('.mju-tech').clientWidth+1"));
    assert.deepEqual(errors,[]);console.log('PASS skill titles, details, opening preferences and cleanup');process.exitCode=0;return;
  }
  if(process.argv.includes('--home')){
    const shot=async name=>fs.writeFileSync(dir+'home-'+name+'.png',Buffer.from((await send('Page.captureScreenshot')).data,'base64'));
    await send('Emulation.setDeviceMetricsOverride',{width:750,height:760,deviceScaleFactor:1,mobile:false});
    await run(`home().getAnimations().forEach(a=>{a.pause();a.currentTime=460})`);
    assert(await run("getComputedStyle(home().querySelector('.sky-logo')).opacity==='0'"));
    await shot('intro');
    await run('home().getAnimations().forEach(a=>a.play())');
    await sleep(1780);
    assert(await run(`['.atom','.sigil','.sky-logo'].map(k=>getComputedStyle(home().querySelector(k)).opacity).join(',')==='0.28,0.35,1'`));
    for(const width of [1200,750,390,320,270]){
      await send('Emulation.setDeviceMetricsOverride',{width,height:width>750?850:760,deviceScaleFactor:1,mobile:false});
      await sleep(480);
      await shot(width);
      for(const page of ['manage']){
        await run("enter('"+page+"');true");
        assert(await run(`(()=>{const p=home().querySelector('.home-tools');return p&&!home().querySelector('[data-cover=storage]')&&p.scrollWidth<=p.clientWidth+1&&p.querySelectorAll('summary').length===5&&[...p.querySelectorAll('button,summary')].every(b=>!b.offsetWidth||b.offsetHeight>=44)})()`));
        if(width===390||width===1200)await shot(page+'-'+width);
        if(width<=390){
          await run("home().querySelector('.home-storage summary').click();true");await sleep(160);
          assert(await run("home().querySelector('[data-tool=clear]').offsetHeight>=44"));
          if(width===390)await shot('storage-390');
        }
        await run("home().querySelector('.home-tools').scrollTop=9999;home().querySelector('.home-back').click();true");
        assert(await run("!home().querySelector('.home-tools')&&!home().querySelector('.sky-center').inert"));
      }
      assert(await run(`(()=>{const s=home(),stage=s.querySelector('.title-stage'),wheels=stage.querySelectorAll('.title-orbits .sky-wheel');return wheels.length===2&&[...wheels].every(w=>{const a=w.getBoundingClientRect(),b=stage.getBoundingClientRect();return a.width>0&&Math.abs(a.left+a.right-b.left-b.right)<1&&Math.abs(a.top+a.bottom-b.top-b.bottom)<1})&&!s.querySelector('h1,.sky-sub')&&!s.querySelector('.sky-center').innerText.includes('魔禁宇宙')})()`));
      assert(await run(`(()=>{const s=home(),c=s.querySelector('.sky-home'),r=c.getBoundingClientRect();return s.querySelector('.sky-logo img').naturalWidth>0&&[...s.querySelectorAll('button,.sky-link,.release-info')].every(b=>{const t=b.getBoundingClientRect();return t.width>0&&t.left>=r.left&&t.right<=r.right&&t.bottom<=r.bottom})})()`));
    }
    await run("enter('start');true");await sleep(400);
    const modal="document.querySelector('.sw-modal-host').shadowRoot";
    await run(modal+".querySelector('[data-act=next]').click();true");await sleep(320);
    await run(modal+".querySelector('[data-act=close]').click();true");await sleep(950);
    await shot('draft');
    assert(await run("home().querySelector('.sky-home').dataset.intro==='false'"));
    await run("enter('resume');true");await sleep(400);
    assert.equal(await run(modal+".querySelector('.rail .selected').dataset.i"),'0');
    await run(modal+".querySelector('[data-act=close]').click();true");await sleep(240);
    await run("enter('library');true");await sleep(350);
    assert.equal(await run(modal+".querySelector('.main h2').textContent"),'读取建档');
    await run(modal+".querySelector('[data-act=close]').click();true");await sleep(250);
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await run(`window.getVariables=()=>({MoJin建档:{ready:true}});window.Mvu={getMvuData:()=>({stat_data:{主角:{姓名:'浅野澪',身份:'栅川中学初一学生'},时空:{日期:'2019-07-19'}}})};const c=SillyTavern.getContext();SillyTavern.getContext=()=>c;c.chat.push({mes:'剧情开始'});document.querySelector('.mes_text').replaceChildren(document.createElement('span'));true`);
    await sleep(500);
    assert(await run("home().textContent.includes('浅野澪')&&!home().querySelector('[data-cover=start]')&&home().getAnimations().length===0"));
    await shot('sealed');assert.deepEqual(errors,[]);console.log('PASS title');process.exitCode=0;return;
  }
  await run("enter('start');true");await sleep(400);
  await run("window.root=document.querySelector('.sw-modal-host').shadowRoot;window.q=s=>root.querySelector(s);true");
  if(process.argv.includes('--records')){
    await run(`q('.rail [data-i="5"]').click()`);
    await sleep(380);
    assert(await run(`!q('.main').innerText.includes('变量观测')&&root.querySelectorAll('[data-act=prose-option]').length===3`));
    await run(`(()=>{
      q('[data-act=close]').click();
      const c=SillyTavern.getContext();SillyTavern.getContext=()=>c;
      c.chat.push({mes:'正文<UpdateVariable>测试记录</UpdateVariable>'},{mes:'无更新'});
      for(const i of [1,2])document.querySelector('#chat').insertAdjacentHTML('beforeend','<div class="mes" mesid="'+i+'"><div class="mes_text">正文</div></div>');
      window.getVariables=o=>o?.type==='message'?{stat_data:{主角:{},人物:{},篇章管理:{篇章:{}},时空:{日期:'2019-07-12',时间:'08:04'}}}:{MoJin建档:{ready:true,readingLayout:false,variableRecord:true}};
      const url=URL.createObjectURL(new Blob([${JSON.stringify(fs.readFileSync(dir+'floor.js','utf8'))}],{type:'text/javascript'}));
      return import(url).then(()=>true);
    })()`);
    await sleep(350);
    for(const mode of ['original','novel','immersive','original']){
      await run(`(()=>{const select=document.querySelector('.mojin-floor-tools select');select.value='${mode}';select.dispatchEvent(new Event('change'))})()`);
      await sleep(240);
      assert(await run(`(()=>{const items=document.querySelectorAll('.mojin-floor-extra details');if(items.length!==1||document.querySelector('.mojin-floor-tools select').value!=='${mode}')return false;const d=items[0];d.open=false;d.querySelector('summary').click();return d.open&&d.innerText.includes('测试记录')})()`),mode);
    }
    assert(await run("document.querySelector('.mojin-floor-extra details').innerText.includes('本楼存档时间 2019-07-12 08:04')"));
    assert.deepEqual(errors,[]);console.log('PASS always-on records and saved timestamp');process.exitCode=0;return;
  }
  if(process.argv.includes('--details')){
    const resize=async(width,height)=>{
      await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
      await sleep(250);
    };
    const hoverPose=selector=>run(`(()=>{const card=q('${selector}');return [card.matches(':hover'),new DOMMatrix(getComputedStyle(card).transform).m42,new DOMMatrix(getComputedStyle(card.querySelector('.etch')).transform).m11]})()`);
    async function click(selector){
      const [x,y]=await run(`(()=>{const el=q('${selector}');el.scrollIntoView({block:'nearest'});const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
      await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});
      await sleep(270);
      if(selector.startsWith('.route-'))await run(`Promise.all(q('${selector}').getAnimations({subtree:true}).map(a=>a.finished)).then(()=>true)`);
      if(selector.startsWith('.route-'))assert.deepEqual(await hoverPose(selector),[true,-2,1.06]);
      for(const type of ['mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1});
    }
    const step=async i=>{await run('q(\'.rail [data-i="'+i+'"]\').click()');await sleep(350)};
    await resize(1280,860);
    for(const selector of ['.route-A','.route-D','.preset-custom']){
      await click(selector);
      for(const delay of [0,70,150]){
        await sleep(delay);
        assert(await run(`q('${selector}').classList.contains('selected')&&!q('.preset-picker').getAnimations({subtree:true}).length`),selector);
        if(selector.startsWith('.route-'))assert.deepEqual(await hoverPose(selector),[true,-2,1.06]);
      }
      await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:2,y:2});
      await sleep(300);
      if(selector.startsWith('.route-'))assert.deepEqual(await hoverPose(selector),[false,0,1]);
    }
    await step(0);
    for(const side of ['magic','science']){
      await click('.world[data-value='+side+']');
      assert(await run("!!q('.emblem-fx')"));
      await sleep(880);
      const rect="q('.world.selected:hover .world-emblem').getBoundingClientRect().toJSON()";
      const before=await run(rect);
      await sleep(330);
      assert.deepEqual(await run(rect),before);
      assert(await run("q('.world.selected').dataset.value==='"+side+"'&&getComputedStyle(q('.world.selected .world-emblem')).transform==='none'"));
    }
    await step(4);
    await click('[data-act=add-rel]');await sleep(360);
    for(const [width,height] of [[1280,860],[1024,768],[390,844],[320,568]]){
      await resize(width,height);
      await run("q('.person-row').scrollIntoView({block:'center'})");
      const metrics=await run(`(()=>{const row=q('.relation-compact');return [row.scrollWidth-row.clientWidth,...[...row.children].map(e=>Math.round(e.getBoundingClientRect().bottom))]})()`);
      console.log(width,metrics);
      assert(metrics[0]<=1);
      if(width>=1024)assert.equal(new Set(metrics.slice(1)).size,1);
      if(width===1280||width===390)fs.writeFileSync(dir+'relations-'+width+'.png',Buffer.from((await send('Page.captureScreenshot')).data,'base64'));
    }
    await resize(1280,860);
    await click('.presence-field');
    assert(await run("q('[data-col=present]').checked"));
    await click('[data-act=remove-rel]');
    assert(await run("!q('.person-row')"));
    assert.deepEqual(errors,[]);console.log('PASS details');process.exitCode=0;return;
  }
  if(process.argv.includes('--effects')){
    const shot=async name=>fs.writeFileSync(dir+name+'.png',Buffer.from((await send('Page.captureScreenshot')).data,'base64'));
    await send('Emulation.setDeviceMetricsOverride',{width:1280,height:860,deviceScaleFactor:1,mobile:false});
    const step=async i=>{await run('q(\'.rail [data-i="'+i+'"]\').click()');await sleep(350)};
    await step(1);
    assert(await run(`(()=>{const rect=s=>q(s).getBoundingClientRect(),a=rect('.arc-index'),b=rect('.date-column'),c=rect('.day-synopsis');return a.bottom<b.top&&a.width>b.width+c.width-1&&b.right<c.left&&b.top===c.top})()`));
    await run("q('.main').scrollTop=q('.arc-index').getBoundingClientRect().top-q('.main').getBoundingClientRect().top-10");
    await shot('chronology');
    for(const side of ['magic','science']){
      await step(0);
      for(const action of ['side','awaken']){
        if(action==='awaken')await step(3);
        const target=action==='side'?'.world[data-value="'+side+'"]':'[data-act=awaken]';
        assert(await run(`(()=>{q('${target}').click();const fx=q('.emblem-fx');if(!fx)return false;for(const a of root.getAnimations()){a.pause();a.currentTime=${action==='side'?385:555}}return fx.querySelectorAll('i').length>=12&&fx.classList.contains('${side==='science'?'electric':'arcane'}')})()`));
        await sleep(100);await shot(side+'-'+action);
        await run("root.getAnimations().forEach(a=>a.play())");
        await sleep(850);
        assert(await run("!q('.emblem-fx')&&!q('.awakening-sweep')"));
      }
    }
    assert.deepEqual(errors,[]);console.log('PASS chronology, side and awakening effects');process.exitCode=0;return;
  }
  if(process.argv.includes('--flow')){
    const size=(width,height)=>send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
    await size(390,844);
    await sleep(350);
    const timing=await run(`(async()=>{
      const gaps=[];let last=performance.now();
      for(const i of [1,2,3,4,5,-1]){
        q('.rail [data-i="'+i+'"]').click();
        const start=performance.now();
        do{
          await new Promise(requestAnimationFrame);
          const now=performance.now();gaps.push(now-last);last=now;
        }while(last-start<320);
        if(q('[data-outgoing]')){
          const elapsed=Math.round(performance.now()-start);
          await new Promise(resolve=>setTimeout(resolve,500));
          throw Error('Previous step still mounted at '+elapsed+'ms entering step '+i+
            '; present 500ms later: '+!!q('[data-outgoing]'));
        }
      }
      gaps.sort((a,b)=>a-b);
      return {samples:gaps.length,p95ms:Math.round(gaps[Math.floor(gaps.length*.95)]),maxMs:Math.round(gaps.at(-1))};
    })()`);
    console.log('Headless frame intervals',timing);
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await run(`window.prompt=()=>'第三阶段测试';window.confirm=()=>true;
      window.tap=s=>{let el=q(s);if(!el||el.disabled)throw Error('不可操作 '+s);el.click()};
      window.step=i=>tap('.rail [data-i="'+i+'"]');
      window.act=a=>tap('[data-act="'+a+'"]');
      window.field=k=>q('[data-field="'+k+'"]');
      window.fill=(k,v)=>{let el=field(k);el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))};true`);
    const check=async expr=>assert(await run(expr),expr);
    await check("step(5);act('commit');q('[aria-invalid]').dataset.field==='name'");
    await check("act('random-identity');fill('age','abc');step(5);act('commit');q('[aria-invalid]').dataset.field==='age'");
    await check("fill('age','17');!q('.origin-error')");
    await check("q('.main').scrollTop=240;window.scrollBefore=q('.main').scrollTop;step(3);step(2);scrollBefore>0&&q('.main').scrollTop===scrollBefore");
    await run("field('identity').focus();true");
    await size(390,300);await sleep(280);
    await check("field('identity').getBoundingClientRect().bottom<=q('.bookfooter').getBoundingClientRect().top+1");
    await size(390,844);await sleep(180);
    for(const k of 'ABCD'){
      await check(`step(-1);tap('.route-${k}');step(0);q('.world.selected').disabled`);
      await check("step(1);q('.chaptercard.selected').disabled&&field('date').disabled");
      await check("step(2);act('random-identity');field('identity').disabled&&field('name').value.length>0");
    }
    await check("step(3);tap('[data-rank=\"9\"]');field('rank').selectedIndex===9&&q('.origin-progress').hidden");
    await check("step(-1);tap('.preset-custom');step(1);q('.numbered button').textContent==='11'&&q('.numbered button').title==='2019/07/11'&&q('.date-column').innerText.includes('2018年')");
    await check("step(3);tap('[data-rank=\"1\"]');fill('progress','75');field('rank').selectedIndex===1&&q('.origin-progress').max===200&&q('.origin-progress').value===75");
    await check("step(4);tap('.location-fold summary');tap('.district summary');tap('.district[open] .locbtn');!q('.location-fold').open&&q('.location-fold strong').textContent.includes('第1学区')");
    await check("act('add-rel');q('.person-row').open");
    await check("tap('.person-row summary');!q('.person-row').open");
    await check("step(5);tap('.review-links button:nth-of-type(3)');!!field('name')");
    await check("step(-1);act('random-all');q('.summary h3').textContent!=='未命名'");
    await check("step(-1);tap('.preset-custom');act('next');act('next');act('random-time');!!field('date').value");
    await check("act('next');act('random-identity');fill('name','测试浅野');act('next');act('awaken');act('next');act('random-prologue');act('next');act('save');q('.status').textContent.includes('已保存')");
    await check("step(2);fill('name','覆盖前');act('library');act('load');q('.summary h3').textContent==='测试浅野'");
    await check("root.getAnimations().length===0");
    await check("act('commit');q('.status').textContent.includes('填写检查通过')");
    // In-memory stand-ins only. No network, prompts, external chat, or real send.
    await run(`window.db={stat_data:{主角:{},人物:{}}};window.vars={};window.sent=[];window.ok=false;
      window.Mvu={getMvuData:()=>db,replaceMvuData:async v=>{window.db=v}};
      window.getVariables=()=>vars;window.updateVariablesWith=fn=>{window.vars=fn(vars)};
      window.__MJU_DATE_WINDOW__={sync:async()=>ok};
      window.__MJU_EVENT_STATE__={snapshot:()=>db.stat_data,derive:s=>({next:Object.fromEntries(Object.values(s.篇章管理.篇章).flatMap(c=>c.已完成.map(id=>[id,true]))),blocked:{},excluded:{}})};
      document.body.insertAdjacentHTML('beforeend','<textarea id="send_textarea"></textarea><button id="send_but"></button>');
      document.getElementById('send_but').onclick=()=>sent.push(document.getElementById('send_textarea').value);act('commit');true`);
    await sleep(150);
    console.log('rollback:',await run("q('.status')?.textContent"));
    await check("q('.status').textContent.includes('未同步')&&!vars.MoJin建档&&!db.stat_data.主角.姓名&&!sent.length");
    await run("window.ok=true;act('commit');true");await sleep(150);
    await check("sent.length===1&&sent[0].length>0&&vars.MoJin建档.ready&&vars.MoJin建档.variableRecord===true&&db.stat_data.主角.姓名==='测试浅野'&&!document.querySelector('.sw-modal-host')");
    assert.deepEqual(errors,[]);
    console.log('PASS origin flow');process.exitCode=0;return;
  }
  for(const [width,height] of [[1280,860],[390,844],[320,568],[900,700],[740,375]]){
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
    await sleep(100);
    for(let i=-1;i<=5;i++){
      await run('q(\'.rail button[data-i="'+i+'"]\').click()');
      await sleep(315);
      if(i===2 && width===390){
        assert(await run(`(()=>{const el=q('.main:not([data-outgoing]) [data-field=name]');el.value='浅野澪';el.dispatchEvent(new Event('input',{bubbles:true}));q('.record-slot summary').click();return q('.sidepanel').clientHeight>0&&q('.sidepanel h3').textContent==='浅野澪'})()`));
        await run("q('.record-slot summary').click()");
      }
      const info=await run(`[q('.main h2')?.innerText,q('.rail .selected')?.dataset.i,...['.main','.bookfooter','.bookheader','.workspace'].map(s=>q(s).scrollWidth-q(s).clientWidth),q('.main').clientHeight]`);
      if(info[1]!=i||info.slice(2,6).some(n=>n>1)||info[6]<100)errors.push([width,i,info]);
      if(width>=1280||width===390||width===320&&i===0||errors.length)fs.writeFileSync(dir+width+'-'+i+'.png',Buffer.from((await send('Page.captureScreenshot')).data,'base64'));
    }
    if(width===390||width===1280){
      await run("q('.rail [data-i=\"1\"]').click()");
      await sleep(360);
      assert(await run(`(()=>{const day=q('.days button:not(.selected)');const date=day.dataset.value;day.click();return q('.date-head time').textContent===date&&q('[data-field=date]').value===date})()`));
      await run("q('.rail [data-i=\"3\"]').click()");
      await sleep(360);
      await run("q('[data-act=awaken]').click()");
      await sleep(450);
      assert(await run(`q('.rank-scale .current').textContent===q('[data-field=rank]').value.split(' · ')[0]&&root.querySelectorAll('.rank-scale span').length===4`));
      await run(`(()=>{const el=q('[data-field=rank]');el.selectedIndex=3;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))})()`);
      assert(await run("q('.rank-scale .current').textContent==='Level 6'"));
    }
    if(width===320){
      await run("q('.rail [data-i=\"0\"]').click()");
      await sleep(350);
      await run("q('.main [data-value=magic]').click()");
      assert(await run("!!q('.book.magic')"));
      await run("q('.rail [data-i=\"3\"]').click()");
      await sleep(360);
      assert(await run("root.querySelectorAll('.rank-scale span').length===10"));
      await run("q('.rail [data-i=\"0\"]').click()");
      await sleep(360);
      await run("q('.main [data-value=science]').click()");
      assert(await run("!q('.book.magic')"));
    }
    console.log(width,errors);
  }
  assert.deepEqual(errors,[]);
  process.exitCode=0;
}
test().catch(console.error).finally(()=>{clearTimeout(timeout);chrome.kill()});
