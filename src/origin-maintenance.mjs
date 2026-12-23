/* These functions run inside the card loader, host status module and terminal frame respectively.
   Keep each function self-contained. The builder inserts them into the pinned sources. */
export async function repair(m,bridge,report){
  const epoch=generation, files=[];
  for(const name of m.modules){
    if(epoch!==generation)throw Error('缓存已被清空，请重新修复');
    const f=m.files[name];
    report(files.length+1,m.modules.length);
    const source=(bridge?.ref===m.ref?bridge.inline?.[name]:null)??await fetchFile(m,name,f,()=>{});
    if(!await verifiedText(f,source))throw Error(name+' 校验失败');
    files.push([f,source]);
  }
  if(epoch!==generation)throw Error('缓存已被清空，请重新修复');
  // One transaction, after every download passes. Leave version pointers and pending updates alone.
  const committed=await store(table=>{
    let last;
    for(const [f,text] of files){
      table.put(f.bytes,'size:'+f.sha256);
      last=table.put(text,f.sha256);
    }
    return last;
  },true);
  if(!committed||epoch!==generation)throw Error('未写入缓存，请检查浏览器存储空间');
  for(const [f,text] of files)memory.set(f.sha256,Promise.resolve(text));
  stats.storage='IndexedDB';
  await measure();
}

export async function maintain(action,report){
  const usage=async()=>{
    await S.measure();
    if(S.stats.storage==='仅本页'||S.stats.storage==='检查中')return '浏览器缓存不可用';
    return (S.stats.cacheBytes/1048576).toFixed(2)+' MiB';
  };
  const route=()=>S.stats.route||'自动';
  if(action==='usage')return {usage:await usage(),version:current,route:route()};
  if(action==='log')return {message:'建档测试版 · 晴空首页、七步建档、具体招式和分区设置。\n0.33.1 · 分批加载终端资源，复用已校验缓存。\n0.33.0 · 整合地图、剧情日历、手机与 508 条世界书。'};
  if(dead||busy||!ready||running)return {message:'正在加载或更新，请稍后再试'};
  if(action==='route'){S.selectLine();notify();return {route:route(),message:'当前线路：'+route()}}
  if(action==='diagnose'){await copyDiagnostics();return {message:note}}
  if(action==='check'){
    await check(true);
    return {message:note+(updateable()?' '+latest.version+'，请在首页「游戏管理」中安装。':'')};
  }
  if(action==='clear'){
    if(!W.confirm('清空本浏览器中魔禁宇宙的下载缓存和待应用更新？聊天、存档和头像保留，下次打开需要联网。'))return {message:'已取消清理'};
    busy=true;
    try{
      await S.clearCache();staged='';note='缓存已清空';
      return {usage:await usage(),message:'已清空。当前页面仍可用，下次打开需联网。'};
    }finally{busy=false;notify()}
  }
  if(action==='repair'){
    if(!S.repair)return {message:'请刷新酒馆后重试'};
    if(!W.confirm('联网重新下载当前版本的远程资源并校验随卡脚本？全部通过后写入缓存，保留待应用更新。'))return {message:'已取消修复'};
    busy=true;
    try{
      await S.repair(manifest,bridge,(i,n)=>report('正在下载并校验资源 '+i+' / '+n));
      note='当前版本资源已修复';
      return {usage:await usage(),message:note+'，刷新后生效。'};
    }finally{busy=false;notify()}
  }
}

export async function compareBook(name,book,expected,expectedBook){
  if(!book?.entries||typeof book.entries!=='object')throw Error('无法读取已绑定的世界书');
  const titles=new Map();
  for(const entry of Object.values(book.entries)){
    const title=entry?.comment;
    if(!titles.has(title))titles.set(title,[]);
    titles.get(title).push(entry);
  }
  const missing=[],duplicates=[],empty=[],changed=[],checks=[];
  const hash=globalThis.crypto?.subtle;
  for(const [title,digest] of expected){
    const matches=titles.get(title);
    if(!matches)missing.push(title);
    else if(matches.length>1)duplicates.push(title);
    else {
      const content=String(matches[0].content??'').replaceAll('\r\n','\n').trim();
      if(!content&&digest)empty.push(title);
      else if(content&&!digest)changed.push(title);
      else if(content&&hash)checks.push(hash.digest('SHA-256',new TextEncoder().encode(content)).then(bytes=>{
        if(Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')!==digest)changed.push(title);
      }));
    }
  }
  await Promise.all(checks);
  const describe=(label,items)=>items.length?label+items.length+' 条（'+items.slice(0,3).join('、')+(items.length>3?'…':'')+'）':'';
  return ['已绑定「'+name+'」',name===expectedBook?'书名与测试卡版本一致':'与随卡书名不同，预期「'+expectedBook+'」',
    '匹配 '+(expected.size-missing.length)+' / '+expected.size+' 个标题',describe('缺少',missing),describe('重名',duplicates),describe('正文为空',empty),
    hash?describe('正文与随卡版本不同',changed):'当前环境不支持逐条正文校验',
    hash&&!missing.length&&!duplicates.length&&!empty.length&&!changed.length?'随卡条目正文全部一致':'',
    '技能美化规则'+(titles.get('[规则]技能美化')?.[0]?.content?.includes('固定能力名→本次招式名')?'支持具体招式':'未匹配新版格式')].filter(Boolean).join('。');
}

export function parseDisplay(text,allowed,initial){
  if(typeof text!=='string'||text.length>8192)throw Error('请选择小于 8 KB 的显示偏好文件');
  const file=JSON.parse(text);
  if(file?.format!=='mju-display-v1'||!file.display||Array.isArray(file.display))throw Error('不是魔禁宇宙显示偏好文件');
  const result={...initial};
  const keys=Object.keys(file.display);
  if(!keys.length||keys.some(k=>!Object.hasOwn(initial,k)||!allowed(k,file.display[k])))throw Error('显示偏好包含无效选项');
  return Object.assign(result,file.display);
}

export async function checkBoundBook(){
  const context=ctx(),avatar=context.characters?.[context.characterId]?.avatar,scope=currentScope();
  const binding=typeof getCharWorldbookNames==='function'?getCharWorldbookNames:W.TavernHelper?.getCharWorldbookNames;
  if(!avatar||!binding||!context.loadWorldInfo)throw Error('无法读取绑定信息，请检查酒馆助手');
  const {primary}=await binding(avatar);
  if(!primary)throw Error('未绑定主世界书，请在首页「游戏管理」中绑定「'+expectedBook+'」');
  const book=await context.loadWorldInfo(primary);
  const result=await compareBook(primary,book,expectedTitles,expectedBook);
  if(dead||scope!==currentScope()||(await binding(avatar)).primary!==primary)throw Error('绑定已变化，请重新检查');
  return result;
}
export async function maintenanceRequest(m){
  if(historyMode||!active())return;
  const op=m.op;
  const reply=fields=>send({action:'maintenance',op,...fields});
  try{
    if(op==='book')return reply({message:await checkBoundBook()});
    if(op==='save'){
      const panel=W.__MOJIN_MODULE_HUB_STABLE0330__?.registry?.panels('status').find(p=>p.id==='save-migration:migration');
      const exportSave=panel?.actions.find(a=>a.label==='导出完整游戏存档');
      if(!exportSave)return reply({message:panel?.rows[0]?.[1]||'请在首页游戏管理中启用存档扩展'});
      return exportSave.run();
    }
    if(op==='export'){
      const display={};
      for(const k of Object.keys(data.defaults))display[k]=prefs[k]??data.display[k];
      const link=D.createElement('a');
      link.href=W.URL.createObjectURL(new W.Blob([JSON.stringify({format:'mju-display-v1',display},null,2)],{type:'application/json'}));
      link.download='MJU-显示偏好.json';D.body.append(link);link.click();link.remove();
      W.setTimeout(()=>W.URL.revokeObjectURL(link.href),30000);
      return reply({message:'已请求下载显示偏好文件，请查看浏览器下载记录。'});
    }
    if(op==='import'||op==='portraits'){
      const portraits=op==='portraits';
      const display=portraits?null:parseDisplay(m.text,allowed,data.defaults);
      const count=Object.keys(prefs.portraits).length;
      if(portraits&&!count)return reply({message:'本局没有自定义头像'});
      if(!W.confirm(portraits?'恢复当前聊天的全部 '+count+' 张自定义头像？此操作无法撤销。':'用文件中的显示偏好替换当前聊天的显示设置？头像和建档选择保留。'))return reply({message:'已取消'});
      if(!active())return;
      if(portraits)prefs.portraits={};
      else {prefs={...display,portraits:prefs.portraits};choice=prefs.choice}
      const saved=savePrefs();
      session.changed=true;
      announceAppearance();
      reply({display,portraits,message:portraits?'本局头像已恢复默认':'本局显示偏好已导入'});
      if(!await saved)send({action:'temporary'});
      return;
    }
    if(!['usage','repair','clear','log','route','diagnose','check'].includes(op))return;
    const ui=window.__MJU_RELEASE_STABLE0330__;
    if(!ui?.maintain)return reply({usage:'不可用',message:'当前加载器不支持缓存管理'});
    const result=await ui.maintain(op,message=>reply({message}));
    reply(result);
  }catch(error){
    reply({message:error instanceof SyntaxError?'文件格式错误，请导入导出的 JSON 文件':String(error.message||'操作失败').slice(0,320),...(op==='usage'?{usage:'暂不可用'}:{})});
  }
}

export function settingsEdits(){
  const state=`const maintenance={usage:'读取中…',version:'',message:''};
function requestMaintenance(op,text){
  notifyHost('maintenance',{op,text});
}
function showMaintenance(){
  const put=(id,value)=>{const el=$(id);if(el)el.textContent=value};
  put('mjuUsage',maintenance.usage);
  put('mjuRuntime',maintenance.version||'读取中…');
  put('mjuRoute',maintenance.route||'自动');
  const feedback=$('mjuFeedback');
  if(!feedback)return;
  const anchor=Array.from(pane.querySelectorAll('[data-act]')).find(el=>el.dataset.act==='maintenance:'+maintenance.op);
  if(anchor&&anchor.nextElementSibling!==feedback)anchor.after(feedback);
  put('mjuFeedback',maintenance.message);
}
replies.port1.addEventListener('message',event=>{
  const r=event.data;
  if(r?.mju!==2||r.action!=='maintenance')return;
  if(r.message)maintenance.op=r.op;
  for(const k of ['usage','version','message','route'])if(typeof r[k]==='string')maintenance[k]=r[k];
  if(r.display){Object.assign(display,r.display);applyDisplay();redraw()}
  if(r.portraits){uploadSerial++;for(const p of directory)if(p.custom){p.custom='';updateMapPhoto(p)}chrome();redraw()}
  if((r.display||r.portraits)&&view==='settings')settingsPage(true);
  showMaintenance();
  if(r.message&&view!=='settings'&&!r.message.startsWith('正在下载'))toast(r.message.slice(0,36));
  if(r.message&&view==='settings'&&!r.message.startsWith('正在下载'))$('mjuFeedback')?.scrollIntoView({block:'nearest'});
});
function settingsPage(keep=false){
  if(!keep&&!localOnly)setTimeout(()=>requestMaintenance('usage'),0);`;
  const tools=[
    '<h3>存档</h3>',
    "${row('maintenance:save','导出当前存档','聊天、变量、手机记录与自定义头像','sliders')}",
    '<h3>存储与维护</h3>',
    '<div class="option-line"><span>下载缓存</span><strong id="mjuUsage"></strong></div>',
    "${row('maintenance:clear','清空下载缓存','清除待应用更新，保留聊天和存档','reset')}",
    "${row('maintenance:repair','修复当前版本资源','联网重新下载，校验通过后写入缓存','sliders')}",
    "${row('maintenance:book','检查世界书','核对绑定、书名版本、条目和招式规则','check')}",
    '<div class="option-line"><span>下载线路</span><strong id="mjuRoute"></strong></div>',
    "${row('maintenance:route','切换下载线路','更换远程资源的下载来源','sliders')}",
    "${row('maintenance:diagnose','复制诊断信息','包含版本、加载记录与缓存状态','sliders')}",
    '<small>缓存由本浏览器中的魔禁宇宙共用。清空后下次启动需联网。</small>',
    '<output id="mjuFeedback" role="status"></output>',
    '<h3>显示偏好</h3>',
    "${row('maintenance:export','导出显示偏好','保存为 JSON 文件，不含头像和聊天','sliders')}",
    "${row('maintenance:import','导入显示偏好','仅替换本局显示设置','sliders')}",
    '<small>显示偏好只对当前聊天生效，恢复默认显示会保留自定义头像。</small>'
  ].join('\n');
  return [
    ['function settingsPage(keep=false){',state],
    ['<h3>终端主题</h3>','<h3>外观与交互</h3>'],
    ['<div class="skins">${cards}</div></div><div class="options711">','<div class="skins">${cards}</div>'],
    ['#mju #sheet .record>:first-child,#mju #sheet .configuration .theme711{position:sticky;top:0;min-width:0;grid-row:1}',
     '#mju #sheet .record>:first-child{position:sticky;top:0;min-width:0;grid-row:1}#mju #sheet .configuration .theme711{min-width:0;position:sticky;top:0;max-height:calc(100dvh - 106px);overflow:auto;grid-area:1/1}#mju #sheet .configuration .options711{grid-area:1/2}'],
    ['<h3>显示与交互</h3>',''],
    ['<h3>头像</h3>','</div><div class="options711"><h3>头像管理</h3>'],
    ['<h3>阅读与正文</h3>',"${row('maintenance:portraits','恢复全部默认头像','移除本局所有自定义头像','reset')}<h3>阅读与正文</h3>"],
    ['<h3>地图</h3>','<h3>地图设置</h3>'],
    ['<h3>版本与管理</h3>',tools],
    ["${live.canManage?row('port:manage','版本与扩展','内嵌测试卡 · '+live.version,'sliders'):infoRow('本地预览',live.version)}",''],
    ["<small>${live.canManage?'可管理世界书、扩展与存档。':'预览页不接入酒馆管理器。'}显示设置仅对当前聊天生效。</small>",''],
    ['<small id="tempHint">','<h3>关于</h3><div class="option-line"><span>魔禁宇宙</span><strong id="mjuRuntime"></strong></div>'+
      "${row('maintenance:check','检查更新','安装更新请返回首页','check')}${row('maintenance:log','更新日志','查看本卡近期变化','sliders')}"+'<small id="tempHint">'],
    ['#mju #sheet .options711>small{','#mju #sheet #mjuFeedback{display:block;margin:6px 0 12px;padding:10px 12px;border-inline-start:3px solid var(--accent);background:var(--soft);color:var(--fg);line-height:1.6;overflow-wrap:anywhere;font-size:.94em}#mju #sheet #mjuFeedback:empty{display:none}#mju #sheet .options711>small{'],
    ['  pane.scrollTop=top;\n}\nlet pictureBack=', '  showMaintenance();pane.scrollTop=top;\n}\nlet pictureBack='],
    ["case 'reset-ui':{",`case 'maintenance':{
      if(localOnly)break;
      if(s==='import'){
        const input=document.createElement('input');
        input.type='file';input.accept='.json,application/json';
        input.onchange=async()=>{
          const file=input.files?.[0];if(!file)return;
          if(file.size>8192)return toast('偏好文件不能超过 8 KB');
          try{requestMaintenance('import',await file.text())}catch{toast('无法读取文件')}
        };
        input.click();
      }else requestMaintenance(s);
      break;
    }
    case 'reset-ui':{`]
  ];
}
