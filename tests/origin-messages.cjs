const assert=require('node:assert/strict'),fs=require('node:fs');
function display(dir){
  const scripts=JSON.parse(fs.readFileSync(dir+'MoJinUniverse-origin-test.json','utf8')).data.extensions.regex_scripts.slice(-8);
  return (s,source=1,markdown=true)=>scripts.reduce((v,r)=>{
    assert(r.markdownOnly&&!r.promptOnly&&r.runOnEdit&&!r.disabled);
    if(!markdown||!r.placement.includes(source))return v;
    const i=r.findRegex.lastIndexOf('/');
    return v.replace(new RegExp(r.findRegex.slice(1,i),r.findRegex.slice(i+1)),r.replaceString);
  },s);
}
module.exports=async({run,send,dir,errors,sleep})=>{
  const read=f=>fs.readFileSync(dir+f,'utf8');
  const scripts=JSON.parse(read('MoJinUniverse-origin-test.json')).data.extensions.regex_scripts.slice(-8);
  const jump=read('time-jump.js'),opening=read('opening.js');
  const wire=s=>s.match(/function actionMessage\(type,body\)\{[\s\S]*?\n\}/)[0];
  const {jumpMessage,travelMessage}=Function(wire(jump)+jump.match(/const jumpBody=.*;/)[0]+jump.match(/const jumpMessage=.*;/)[0]+jump.slice(jump.indexOf('const tripTitles='),jump.indexOf('function travelAccess('))+';return {jumpMessage,travelMessage}')();
  const make=Function('state','presetOf',wire(opening)+opening.slice(opening.indexOf('function makeMessage()'),opening.indexOf('async function commit()'))+';return makeMessage()');
  const req={date:'2019-07-14',time:'00:00',fromDate:'2019-07-11',fromTime:'11:40'};
  const input=[make({origin:'学生',scene:'下课了。'},()=>null),jumpMessage(req),
    ...['fast','normal'].map(mode=>travelMessage({...req,mode,carry:false,from:'M高中',to:'宿舍街便利店',vehicle:'步行',mins:13,
      stop:mode==='fast'?null:{place:'路口',minute:4,candidates:[]}}))];
  const render=display(dir);
  const badges=input.map((s,i)=>{
    assert.equal(render(s,2),s);assert.equal(render(s,1,false),s);
    assert.equal(render(s+'我补充一句'),s+'我补充一句');
    const html=render(s);assert.equal(html,scripts[i].replaceString);
    return html;
  });
  for(const s of ['【跳时】我想睡到明天','【普通旅行】试试','开局档案','（手机摘录，仅收发双方或群内成员知晓）'])assert.equal(render(s),s);
  const lines=['【私信｜白井黑子｜2019-07-14 09:05】我已经到啦。〔地点｜宿舍街便利店〕',
    '【群聊｜午休小组｜初春饰利｜2019-07-14 09:06】还有谁要喝柠檬汽水？',
    '【动态｜佐天泪子｜2019-07-14 09:07】找到了新口味！',
    '【论坛｜校园交流｜路过的猫｜2019-07-14 09:08】图书馆今天照常开放吗？',
    '【新闻｜学都新闻｜2019-07-14 09:09】今日午后有阵雨，出门记得带伞。'];
  const scene=['硬币在空中翻了个面。','【御坂美琴】：「看好了，只有一次哦。」','【八云玄】：「等一下，我先退后两步。」','【能力：御坂美琴｜电磁操控→超电磁炮】','远处传来一声闷响。口袋里的手机震了两下。',...lines];
  const markup=render(scene.join('\n'),2).split('\n').map(x=>'<p>'+x+'</p>').join('');
  assert.equal(render(scene.join('\n')),scene.join('\n'));
  assert.equal(render('<MJUAction type="jump">\n改过的跳时内容\n</MJUAction>'),badges[1]);
  const size=(width,height)=>send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
  const shot=async name=>fs.writeFileSync(dir+'hybrid-'+name+'.png',Buffer.from((await send('Page.captureScreenshot')).data,'base64'));
  await size(510,1200);
  await run(`(async()=>{
    const c=SillyTavern.getContext();SillyTavern.getContext=()=>c;
    const chat=document.createElement('div');chat.id='chat';
    document.body.replaceChildren(chat);
    document.body.style='background:#132236;color:#edf5fc;font:16px/1.6 system-ui;margin:22px;text-align:left';
    const lines=${JSON.stringify(lines)},actions=${JSON.stringify(badges)};
    const sample=${JSON.stringify(markup)};
    c.chat.push({mes:lines.join('\\n')},{is_user:true,mes:${JSON.stringify(input[1])}});
    chat.innerHTML='<div class="mes" mesid="1"><div class="mes_text">'+sample+'</div></div><div class="mes" mesid="2"><div class="mes_text">'+actions[1]+'</div></div>';
    window.sample=sample;window.target=chat.querySelector('.mes_text');
    window.theme='academy';window.__MOJIN_STATUS_OWNER__={appearance:()=>({theme:window.theme})};
    window.getVariables=o=>o?.type==='message'?{stat_data:{主角:{姓名:'八云玄'},人物:{御坂美琴:{能力:{电磁操控:{体系:'科学侧',描述:'以电磁力加速硬币，沿直线射出。'}}}},篇章管理:{篇章:{}},时空:{日期:'2019-07-14',时间:'09:05'}}}:{MoJin建档:{ready:true,speakerAvatars:true,abilityBeautify:true}};
    await import(URL.createObjectURL(new Blob([${JSON.stringify(read('floor.js'))}],{type:'text/javascript'})));
    return true;
  })()`);
  await sleep(450);
  const check=async()=>assert.deepEqual(await run(`[target.querySelectorAll('.mju-note').length,target.querySelector('.mju-note-location')?.textContent,target.querySelector('.mju-self .mju-who')?.textContent,target.querySelectorAll('.mju-speech.mju-ready').length,target.querySelector('.mju-toggle')?.getAttribute('role'),target.innerText.includes('【'),document.querySelector('.mju-action').innerText.includes('时间流逝'),target.scrollWidth<=target.clientWidth+1]`),[5,'宿舍街便利店','八云玄',2,'button',false,true,true],JSON.stringify(errors));
  await check();
  await run("window.toggle=target.querySelector('.mju-toggle');toggle.click();true");
  assert(await run("target.querySelector('.mju-stats').innerText.includes('电磁操控')"));
  const crop=async name=>{
    await size(510,1200);
    await size(510,Math.ceil(await run("document.querySelector('.mju-action').getBoundingClientRect().bottom+22")));
    await shot(name);
  };
  await crop('academy');
  await run("toggle.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));true");
  assert(await run("target.querySelector('.mju-stats').hidden"));
  await send('Emulation.setDeviceMetricsOverride',{width:320,height:980,deviceScaleFactor:1,mobile:false});
  for(const theme of ['arcana','tokiwadai','dark']){
    await run("window.theme='"+theme+"';__MOJIN_FLOOR_UI__.refresh();true");await sleep(260);await check();
    if(theme==='arcana'){await crop(theme);await size(320,980)}
    assert.equal(await run("target.querySelector('.mju-note').dataset.theme"),theme);
  }
  assert.equal(await run('SillyTavern.getContext().chat[2].mes'),input[1]);
  await run(`window.theme='academy';target.parentElement.hidden=true;
    const panel=document.querySelector('[mesid="2"] .mes_text');
    panel.style='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr));column-gap:18px';
    panel.innerHTML=${JSON.stringify(badges.join(''))};__MOJIN_FLOOR_UI__.refresh();true`);
  await size(930,324);await sleep(2800);
  assert(await run("document.querySelectorAll('.mju-scene').length===4&&[...document.querySelectorAll('.mju-scene')].every(x=>getComputedStyle(x).backgroundImage.includes('image/svg+xml'))"));
  assert(await run("[...document.querySelectorAll('.mju-action')].filter(x=>getComputedStyle(x).display==='inline-flex'||getComputedStyle(x).display==='flex').length===4"));
  await shot('actions');
  await size(320,524);
  assert(await run("document.documentElement.scrollWidth<=320&&[...document.querySelectorAll('.mju-title')].every(x=>x.offsetHeight<35)"));
  await shot('mobile');
  const css=await run("[...document.querySelectorAll('style')].find(x=>x.textContent.includes('mju-glint')).textContent");
  fs.writeFileSync(dir+'transitions.html','<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>魔禁宇宙 · 过场预览</title><style>'+css+
    'body{background:#132236;margin:20px auto;max-width:950px;padding:12px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,390px),1fr));column-gap:18px}button{color:white;background:#284261;border:0;padding:10px 18px;border-radius:6px;cursor:pointer;margin:4px}</style>'+
    '<button onclick="location.reload()">重播过场</button><main class="mes_text">'+badges.join('')+'</main></html>');
  assert(await run("__MOJIN_FLOOR_UI__.destroy();target.innerHTML===sample"));
  assert.deepEqual(errors,[]);console.log('PASS 4 display-only actions, 5 phone formats, themes, 320px, rerender and restore');
};

module.exports.display=display;
