// Mounted only inside the opening cover. The terminal never receives administrative actions.
function openHomeTools(sh){
 const sky=sh.querySelector('.sky-home'),doc=sky.ownerDocument;
 const registry=()=>W.__MOJIN_MODULE_HUB_STABLE0330__?.registry;
 const api=coverVersionAPI();
 const origin=sh.activeElement;
 const panel=doc.createElement('section');
 panel.className='home-tools';
 panel.setAttribute('aria-label','游戏管理');
 panel.innerHTML='<header><button type="button" class="home-back">‹ 返回首页</button><strong></strong></header><div class="home-groups"></div>';
 panel.querySelector('strong').textContent=panel.getAttribute('aria-label');
 const groups=panel.querySelector('.home-groups');
 const hidden=[...sky.children].filter(el=>!el.inert);
 hidden.forEach(el=>el.inert=true);
 sky.append(panel);
 const back=panel.querySelector('.home-back');
 function close(){
   panel.remove();hidden.forEach(el=>el.inert=false);
   (origin?.isConnected?origin:sh.querySelector('[data-cover="manage"]'))?.focus({preventScroll:true});
 }
 back.onclick=close;
 panel.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();close()}};
 back.focus({preventScroll:true});
 const narrow=sky.clientWidth<=580;
 function group(title,detail){
   const card=doc.createElement('details'),h=doc.createElement('summary'),hint=doc.createElement('p');
   card.open=!narrow;
   h.textContent=title;hint.textContent=detail;card.append(h,hint);groups.append(card);
   card.ontoggle=()=>{
     if(!card.open||sky.clientWidth>580)return;
     for(const other of groups.children)if(other!==card)other.open=false;
     panel.scrollTop=card.offsetTop-panel.querySelector('header').offsetHeight-8;
   };
   return {card,hint};
 }
 function action(group,id,label,run){
   const button=doc.createElement('button'),output=doc.createElement('output');
   button.type='button';button.dataset.tool=id;button.textContent=label;
   output.setAttribute('role','status');
   const show=text=>{output.textContent=text||''};
   button.onclick=async()=>{
     if(dead||!panel.isConnected||button.disabled)return;
     if(W.__MOJIN_FLOOR_UI__?.history?.()){show('请先返回当前楼层');return}
     button.disabled=true;show('');
     try{await run(show,button)}catch(err){show(err.message||'操作失败，请重试')}
     finally{button.disabled=false}
   };
   group.card.append(button,output);return button;
 }
 const unavailable='请在酒馆内等待对应组件加载后再试';
 const releaseInfo=()=>api?.summary?.()||{};
 function shared(g,id,label){
   action(g,id,label,async show=>{
     if(!api?.maintain)return show(unavailable);
     const result=await api.maintain(id,show);
     show(result?.message);
     if(result?.usage)g.hint.textContent='下载缓存 '+result.usage+' · 本浏览器共用';
     if(result?.route)g.hint.textContent='当前线路 · '+result.route;
   });
 }
 function bookCheck(g){
   action(g,'book','检查世界书',async show=>{
     const owner=W.__MOJIN_STATUS_OWNER__;
     if(!owner?.checkBoundBook)return show(unavailable);
     show('正在核对随卡条目…');show(await owner.checkBoundBook());
   });
 }
 function addStorage(){
   const storage=group('存储与维护','正在查询本机缓存…');
   storage.card.className='home-storage';
   shared(storage,'repair','修复当前版本资源');
   shared(storage,'clear','清空下载缓存');
   const hint=doc.createElement('p');
   hint.textContent='当前线路 · 自动';storage.card.append(hint);
   const connection={card:storage.card,hint};
   shared(connection,'route','切换下载线路');
   shared(connection,'diagnose','复制诊断信息');
   if(api?.maintain)api.maintain('usage',()=>{}).then(r=>{
     storage.hint.textContent='下载缓存 '+r.usage+' · 本浏览器共用';
     connection.hint.textContent='当前线路 · '+r.route;
   }).catch(()=>storage.hint.textContent='无法读取缓存');
   else storage.hint.textContent='本地预览不连接酒馆缓存';
 }
 const version=group('版本更新','');
 const refresh=()=>{
   const s=releaseInfo();
   version.hint.textContent='运行 '+(s.current||'加载中')+' · 角色数据 '+BUNDLE_VERSION+' · '+(s.channel||'未连接');
 };
 refresh();
 action(version,'check','检查更新',async show=>{
   if(!api?.check)return show(unavailable);
   show('正在检查…');await api.check(true);refresh();
   const s=releaseInfo();show(s.note+(s.canInstall?' · '+s.latest:''));
 });
 action(version,'install','安装更新',async show=>{
   if(!api?.install)return show(unavailable);
   if(!releaseInfo().canInstall)await api.check(true);
   const s=releaseInfo();
   if(!s.canInstall)return show(s.note);
   if(!W.confirm('下载并安装 '+s.latest+'？校验后可选择刷新酒馆。'))return;
   show('正在下载并校验…');await api.install();show(releaseInfo().note);
 });
 shared(version,'log','更新日志');
 const books=group('世界书管理','检查本卡条目，或预览、绑定与更新主世界书。');
 bookCheck(books);
 action(books,'bind','管理绑定与更新',show=>{
   const manager=W.__MOJIN_BOOK_UI_STABLE0330__;
   if(!manager?.open)return show(unavailable);
   manager.open();
 });
 const saves=group('存档管理','导入时在酒馆聊天管理中选择文件，打开导入的聊天后可恢复头像。');
 action(saves,'import','打开酒馆导入存档',show=>{
   const entry=doc.getElementById('option_select_chat');
   if(!entry)return show('请在酒馆的聊天管理中选择导入聊天。');
   entry.click();
 });
 const extensions=group('扩展管理','扩展开关保存在本机。停用存档扩展不会删除存档。');
 const registryNow=registry();
 function migration(){
   for(const el of saves.card.querySelectorAll('[data-save-action]'))el.remove();
   const model=registryNow?.panels('opening').find(p=>p.id==='save-migration:migration');
   if(!model){
     saves.hint.textContent='导入请使用酒馆聊天管理。导出和头像恢复需要启用存档扩展。';return;
   }
   saves.hint.textContent='导入后打开对应聊天，再从首页恢复头像。'+model.rows[0][1]+'。';
   for(const item of model.actions){
     const b=action(saves,'save',item.label,async()=>{await item.run();migration()});
     b.dataset.saveAction='';b.nextElementSibling.dataset.saveAction='';
   }
 }
 function populate(){
   extensions.card.querySelectorAll('button,output').forEach(el=>el.remove());
   const items=registryNow?.list().filter(m=>m.optional)||[];
   if(!items.length)extensions.hint.textContent='当前没有已加载的可选扩展。';
   for(const m of items)action(extensions,'extension',(m.state==='failed'?'重试':m.enabled?'停用':'启用')+' · '+m.title,()=>{
     if(m.state==='failed')registryNow.retry(m.id);else registryNow.enable(m.id,!m.enabled);
     populate();migration();
   });
 }
 populate();migration();addStorage();
}
