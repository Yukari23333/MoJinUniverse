// Trusted first-party module registry. It is not a sandbox for third-party code.
const CARD_VERSION="0.33.0";
const ID=/^[a-z][a-z0-9-]{0,63}$/;
export const MODULE_PREFS_KEY='mojin:module-preferences:v1';
export function createModulePreferences(storage){
 let choices=Object.create(null),healthy=true;
 function read(){try{const raw=storage().getItem(MODULE_PREFS_KEY);if(raw==null)return Object.create(null);if(raw.length>64000)throw Error('oversize');const data=JSON.parse(raw);if(data?.schema!==1||!data.enabled||typeof data.enabled!=='object'||Array.isArray(data.enabled))throw Error('schema');return Object.assign(Object.create(null),Object.fromEntries(Object.entries(data.enabled).filter(([k,v])=>ID.test(k)&&typeof v==='boolean').slice(0,256)));}catch(_){healthy=false;return null;}}
 choices=read()??choices;
 function write(next){choices=next;try{storage().setItem(MODULE_PREFS_KEY,JSON.stringify({schema:1,enabled:next}));healthy=true;}catch(_){healthy=false;}return healthy;}
 return Object.freeze({get:id=>choices[id],set(id,value){if(typeof id!=='string'||!ID.test(id)||typeof value!=='boolean')return false;const latest=healthy?(read()??choices):choices;const next=Object.assign(Object.create(null),latest);next[id]=value;if(Object.keys(next).length>256){healthy=false;choices=next;return false;}return write(next);},reset(){return write(Object.create(null));},persistent:()=>healthy});
}
export function createModuleRegistry({context,notify=()=>{},timers=globalThis,preferences=null,subscribe=null,canAct=()=>true}={}){
 const modules=new Map();let dead=false,last=context();
 const changed=()=>{try{notify()}catch(_){}};
 const valid=()=>!dead&&last!=null&&context()===last;
 function stop(m){const s=m.run;if(!s)return;m.run=null;s.abort.abort();for(const t of s.timers)timers.clearTimeout(t);s.timers.clear();for(const fn of s.clean.reverse())try{fn()}catch(_){};s.panels.clear();s.services.clear();m.state='inactive';}
 function dependents(id,set=new Set()){if(set.has(id))return set;set.add(id);for(const m of modules.values())if(m.depends.includes(id))dependents(m.id,set);return set;}
 function stopSet(set){for(const m of [...modules.values()].reverse())if(set.has(m.id))stop(m);}
 function start(m){if(m.run||!m.enabled||last==null||dead||m.state==='failed'||!m.depends.every(id=>modules.get(id)?.run))return;
  const s={abort:new AbortController(),clean:[],timers:new Set(),services:new Map(),panels:new Map()};m.run=s;m.state='active';m.error='';
  const current=()=>valid()&&m.run===s&&!s.abort.signal.aborted;
  const defer=fn=>{if(typeof fn!=='function')throw Error('清理函数无效');if(!current()){fn();return;}s.clean.push(fn);};
  const guard=fn=>(...args)=>{if(current())return fn(...args);};
  const api=Object.freeze({signal:s.abort.signal,isCurrent:current,defer,guard,
   listen(target,event,fn,options){if(!current())throw Error('模块已失效');const wrapped=guard(fn),capture=typeof options==='boolean'?options:!!options?.capture;target.addEventListener(event,wrapped,options);defer(()=>target.removeEventListener(event,wrapped,capture));},
   subscribe(event,fn){if(!current()||typeof subscribe!=='function'||typeof event!=='string'||typeof fn!=='function')throw Error('事件订阅不可用');const off=subscribe(event,guard(fn));if(typeof off!=='function')return false;defer(off);return true;},
   timeout(fn,ms){if(!current())throw Error('模块已失效');const t=timers.setTimeout(()=>{s.timers.delete(t);if(current())fn();},ms);s.timers.add(t);return t;},
   provide(name,value){if(!current()||(typeof name!=='string'||!ID.test(name))||s.services.has(name))throw Error('无效或重复的服务标识');s.services.set(name,value);},
   service(id,name){return current()&&m.depends.includes(id)?modules.get(id)?.run?.services.get(name):undefined;},
   panel(name,descriptor){if(!current()||(typeof name!=='string'||!ID.test(name))||s.panels.has(name)||!descriptor||typeof descriptor.read!=='function'||!['status','opening','both'].includes(descriptor.surface))throw Error('无效或重复的面板');s.panels.set(name,{title:String(descriptor.title||name).slice(0,80),surface:descriptor.surface,read:descriptor.read});},
   invalidate(){if(current())changed();}});
  try{const result=m.start(api);if(result&&typeof result.then==='function'){Promise.resolve(result).catch(()=>{});throw Error('start 必须同步；异步工作请使用 signal 和 guard');}if(typeof result==='function')defer(result);}
  catch(e){stop(m);m.state='failed';m.error=String(e?.message||e).slice(0,200);}
 }
 function reconcile(){for(const m of modules.values())start(m);changed();}
 function sync(){if(dead)return;const next=context();if(next===last)return;stopSet(new Set(modules.keys()));last=next;for(const m of modules.values())if(m.state==='failed'){m.state='inactive';m.error='';}reconcile();}
 function register(def){if(dead||!def||(typeof def.id!=='string'||!ID.test(def.id))||modules.has(def.id)||typeof def.start!=='function')throw Error('无效或重复的模块标识');if(def.depends!=null&&!Array.isArray(def.depends))throw Error('依赖格式无效');const depends=[...(def.depends??[])];if(new Set(depends).size!==depends.length||depends.some(id=>!modules.has(id)))throw Error('依赖尚未注册');const m={id:def.id,title:String(def.title||def.id).slice(0,80),depends,optional:def.optional===true,defaultEnabled:def.enabled!==false||def.optional!==true,enabled:def.optional===true?(preferences?.get(def.id)??(def.enabled!==false)):true,start:def.start,state:'inactive',run:null,error:''};modules.set(m.id,m);sync();reconcile();return ()=>{if(dead||modules.get(m.id)!==m)return;const ids=dependents(m.id);stopSet(ids);for(const id of ids)modules.delete(id);changed();};}
 function enable(id,value){sync();const m=modules.get(id);if(!m||!m.optional||dead)return false;if(typeof value!=='boolean'||!valid()||!canAct())return false;if(m.enabled===value&&m.state!=='failed')return true;m.enabled=value;preferences?.set(id,value);if(!m.enabled){stopSet(dependents(id));m.state='inactive';m.error='';}else{m.state='inactive';m.error='';}reconcile();return true;}
 function retry(id){sync();const m=modules.get(id);if(!m||!valid()||!canAct()||!m.enabled||m.state!=='failed')return false;m.state='inactive';m.error='';reconcile();return m.state==='active';}
 function resetPreferences(){sync();if(!valid()||!canAct())return false;preferences?.reset();const changedIds=new Set();for(const m of modules.values())if(m.optional&&m.enabled!==m.defaultEnabled){m.enabled=m.defaultEnabled;for(const id of dependents(m.id))changedIds.add(id);}stopSet(changedIds);for(const m of modules.values())if(changedIds.has(m.id)){m.state='inactive';m.error='';}reconcile();return true;}
 function list(){sync();return [...modules.values()].map(m=>({id:m.id,title:m.title,optional:m.optional,enabled:m.enabled,state:m.state,error:m.error,depends:[...m.depends]}));}
 function panels(surface){sync();if(!valid())return [];const result=[];for(const m of modules.values()){const s=m.run;if(!s)continue;for(const [id,p] of s.panels){if(p.surface!=='both'&&p.surface!==surface)continue;try{const model=p.read()||{},rows=Array.isArray(model.rows)?model.rows.slice(0,30).map(r=>[String(r[0]).slice(0,100),String(r[1]).slice(0,500)]):[],actions=Array.isArray(model.actions)?model.actions.slice(0,12).filter(a=>typeof a?.run==='function').map(a=>({label:String(a.label).slice(0,80),run:()=>{sync();if(valid()&&canAct()&&m.run===s&&!s.abort.signal.aborted)return a.run();}})):[];result.push({id:m.id+':'+id,title:p.title,rows,actions});}catch(_){result.push({id:m.id+':'+id,title:p.title,rows:[['状态','暂不可用']],actions:[]});}}}return result;}
 return Object.freeze({apiVersion:1,register,enable,retry,resetPreferences,list,panels,sync,destroy(){if(dead)return;dead=true;stopSet(new Set(modules.keys()));modules.clear();}});
}
export function createModuleHub(W,listen){const D=W.document;let dialog=null,surface='status',dead=false,identity=null;const stops=[],preferences=createModulePreferences(()=>W.localStorage);
 function context(){const c=W.SillyTavern?.getContext?.()||{},card=c.characters?.[c.characterId],v=[card?.data?.character_version,card?.character_version].filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim());if(c.characterId==null||c.groupId||!v.length||!v.every(x=>x===CARD_VERSION)||!String(c.chat?.[0]?.mes??'').includes('<MJU建档>'))return null;return JSON.stringify([c.characterId,card?.avatar??'',c.getCurrentChatId?.()??c.chatId??'']);}
 function close(){dialog?.remove();dialog=null;}
 function node(tag,text){const e=D.createElement(tag);if(text!=null)e.textContent=text;return e;}
 function render(){if(!dialog||dead)return;const box=dialog;if(!context()||context()!==identity||W.__MOJIN_FLOOR_UI__?.history?.()){close();return;}
  const oldScroll=box.scrollTop;
  const focusIndex=[...box.querySelectorAll('button')].indexOf(D.activeElement);
  box.replaceChildren();
  const el=(tag,cls,text)=>{const e=node(tag,text);e.className=cls;return e;};
  const button=(label,fn,cls='')=>{
    const b=el('button',cls,label);b.type='button';
    b.onclick=()=>{if(dead||context()!==identity||W.__MOJIN_FLOOR_UI__?.history?.()){close();return;}
      try{Promise.resolve(fn()).catch(()=>W.toastr?.warning?.('模块操作失败'));}catch(_){W.toastr?.warning?.('模块操作失败');}};
    return b;
  };
  const sheet=el('style','');sheet.textContent=`
dialog.mojin-module-hub{box-sizing:border-box;width:min(520px,94vw);max-width:94vw;max-height:88dvh;overflow:auto;margin:auto;padding:0 0 18px;border:1px solid #c8dae6;border-radius:21px;background:#f2f6fa;color:#16344b;box-shadow:0 25px 75px #071b3260;font:14px/1.5 system-ui;overflow-wrap:anywhere;text-align:left;color-scheme:light}
.mojin-module-hub::backdrop{background:#061c35a1;backdrop-filter:blur(5px)}
.mojin-module-hub *{box-sizing:border-box}
.mojin-module-hub :is(h2,h3,h4,p){margin:0;color:inherit}
.mojin-module-hub .mj-head{display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:3;padding:19px 21px;background:radial-gradient(circle at 80% -60%,#328f9d 0,transparent 55%),linear-gradient(115deg,#102a48,#164766);color:#fff}
.mojin-module-hub .mj-brand small{color:#99e5da;font:700 10px/1.6 system-ui;letter-spacing:2.3px}
.mojin-module-hub h2{font:700 22px/1.45 system-ui;letter-spacing:1px}
.mojin-module-hub button{min-height:39px;padding:7px 13px;margin:0;border:1px solid #c5d8e4;border-radius:10px;background:#f8fafc;color:#215373;font:600 13px/1.5 system-ui;cursor:pointer;box-shadow:none}
.mojin-module-hub button.mj-close{background:#ffffff17;border-color:#ffffff55;color:white}
.mojin-module-hub button:is(.mj-primary,[aria-pressed=true]){background:#1b5374;border-color:#1b5374;color:white}
.mojin-module-hub button:hover{filter:brightness(.94);box-shadow:0 2px 6px #13284322}
.mojin-module-hub button:focus-visible{outline:3px solid #c88527;outline-offset:2px}
.mojin-module-hub .mj-group{margin:16px 18px 0}
.mojin-module-hub .mj-label,.mojin-module-hub .mj-top,.mojin-module-hub .mj-actions{display:flex;align-items:center;gap:10px}
.mojin-module-hub h3{font-size:14px}
.mojin-module-hub .mj-label small{font:600 11px monospace;color:#607c91}
.mojin-module-hub .mj-label:after{content:'';height:1px;background:#d5e3eb;flex:1}
.mojin-module-hub .mj-item,.mojin-module-hub .mj-empty{margin-top:9px;padding:14px;background:white;border:1px solid #d9e5ed;border-radius:14px;box-shadow:0 2px 5px #213c5d06}
.mojin-module-hub .mj-glyph{display:grid;place-items:center;flex:0 0 38px;height:38px;border-radius:12px;background:#e5f0fc;color:#235e90;font:700 17px/1 system-ui}
.mojin-module-hub article:nth-of-type(2) .mj-glyph{background:#def4f0;color:#14766f}
.mojin-module-hub .mj-title{flex:1;min-width:0}
.mojin-module-hub .mj-title strong{font-size:15px;color:#16344b}
.mojin-module-hub .mj-title small,.mojin-module-hub .mj-body p,.mojin-module-hub .mj-empty{display:block;font-size:12px;color:#526b80;margin-top:3px}
.mojin-module-hub .mj-empty{margin-top:9px;border-style:dashed;text-align:center;background:transparent}
.mojin-module-hub .mj-tag{font-size:12px;color:#17665f;background:#e5f6f0;padding:3px 8px;border-radius:12px}
.mojin-module-hub .mj-body{margin-top:11px;border-top:1px solid #e6edf3;padding-top:8px}
.mojin-module-hub .mj-actions{flex-wrap:wrap;gap:5px;margin-top:9px}
.mojin-module-hub .mj-actions button{flex:1;padding:7px 4px}
.mojin-module-hub .mj-line{display:grid;grid-template-columns:5em 1fr;gap:6px;padding:6px 0;color:#49657b;font-size:13px}
.mojin-module-hub .mj-line b{color:#1a4c68}
.mojin-module-hub .mj-migration .mj-actions button{background:#e8f5f2;color:#13655e;border-color:#bcded8}
.mojin-module-hub .mj-actions:has([aria-pressed]){margin:0;border-radius:12px;background:#eaf1f6;padding:4px;gap:3px}
.mojin-module-hub .mj-actions button[aria-pressed=false]{background:transparent;border-color:transparent}
.mojin-module-hub .mj-actions button[aria-pressed=true]{background:white;box-shadow:0 2px 4px #0c294516;color:#165f77;border:1px solid #c6dce5}
.mojin-module-hub .mj-reset{margin-top:10px}
@media(max-width:390px){.mojin-module-hub .mj-group{margin:12px 11px 0}.mojin-module-hub .mj-item{padding:11px}.mojin-module-hub .mj-top{gap:7px}.mojin-module-hub button{padding:7px 10px;min-height:42px}}
`;box.append(sheet);
  const head=el('header','mj-head'),brand=el('div','mj-brand');brand.tabIndex=-1;brand.setAttribute('autofocus','');brand.style.outline='none';
  brand.append(node('small','MJU   /   CONTROL'),node('h2','管理与更新'));
  head.append(brand,button('关闭',close,'mj-close'));box.append(head);
  const modules=registry.list().filter(m=>surface!=='opening'||m.id!=='reading-tools'),panels=registry.panels(surface);
  const group=(title,count)=>{
    const sec=el('section','mj-group'),bar=el('div','mj-label');
    bar.append(node('h3',title),node('small',String(count).padStart(2,'0')));sec.append(bar);box.append(sec);return sec;
  };
  const optional=modules.filter(m=>m.optional);
  const core=group('基础服务',modules.length-optional.length);
  const extensions=group('可选扩展',optional.length);
  const library={'book-tools':'预览、绑定与更新世界书','update-tools':'组件维护、版本与诊断'};
  for(const m of modules){
    const sec=m.optional?extensions:core;
    const row=el('article','mj-item'),top=el('div','mj-top'),title=el('div','mj-title');
    const list=panels.filter(p=>p.id.startsWith(m.id+':'));
    const service=Object.hasOwn(library,m.id)?library[m.id]:null,entry=service&&list[0]?.actions[0];
    const paths={
      'book-tools':'M12 6C9 4 6 4 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
      'update-tools':'M12 3V15M7 10L12 15L17 10M4 15V20H20V15',
      'reading-tools':'M4 5H20M4 10H20M4 15H14M4 20H11M17 17L20 20L23 17'
    };
    const glyph=el('span','mj-glyph'),ns='http://www.w3.org/2000/svg';
    const svg=D.createElementNS(ns,'svg'),path=D.createElementNS(ns,'path');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','21');svg.setAttribute('height','21');
    path.setAttribute('d',paths[m.id]||'M5 12H19M12 5V19');path.setAttribute('fill','none');
    path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','1.8');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');
    svg.append(path);glyph.append(svg);
    glyph.setAttribute('aria-hidden','true');
    title.append(node('strong',m.title));
    const desc=service||(m.id==='save-migration'?'导出聊天和头像，或恢复已导入的头像':m.optional?'设置仅保存在本机':'');
    if(desc)title.append(node('small',desc));
    top.append(glyph,title);
    if(m.state==='failed')top.append(button('重试',()=>registry.retry(m.id)));
    else if(m.optional)top.append(button(m.enabled?'停用':'启用',()=>registry.enable(m.id,!m.enabled),m.enabled?'':'mj-primary'));
    else if(entry){const launch=button('打开',entry.run,'mj-primary');launch.setAttribute('aria-label',entry.label);top.append(launch);}
    else top.append(el('span','mj-tag',service?'待加载':m.state==='active'?'已启用':'等待依赖'));
    row.append(top);
    if(!service)for(const panel of list){
      if(!panel.actions.length && panel.title==='正文阅读模式')continue;
      const card=el('div',m.id==='save-migration'?'mj-body mj-migration':'mj-body');
      if(panel.title!==m.title&&panel.title!=='正文阅读模式'&&panel.title!=='完整存档迁移')card.append(node('h4',panel.title));
      for(const [k,v] of panel.rows){
        if(m.id==='save-migration'){const line=el('div','mj-line');line.append(node('b',k),node('span',v));card.append(line);}
        else if(k!=='当前模式')card.append(node('p',k+' · '+v));
      }
      const actions=el('div','mj-actions');
      for(const a of panel.actions){
        const b=button(a.label,a.run);
        if(panel.rows.some(([k,v])=>k==='当前模式'))b.setAttribute('aria-pressed',String(panel.rows.some(([k,v])=>k==='当前模式'&&v===a.label)));
        actions.append(b);
      }
      if(actions.childNodes.length)card.append(actions);
      row.append(card);
    }
    sec.append(row);
  }
  if(!optional.length)extensions.append(el('p','mj-empty','暂无可选扩展'));
  else extensions.append(button('恢复功能默认设置',()=>{if(W.confirm('恢复全部可选功能的默认开关？不会修改存档。'))registry.resetPreferences();},'mj-reset'));
  if(!preferences.persistent())box.append(el('p','mj-empty','本地存储不可用，设置可能只在本次会话生效。'));
  if(focusIndex>=0)box.querySelectorAll('button')[focusIndex]?.focus({preventScroll:true});
  box.scrollTop=oldScroll;
 }
 const registry=createModuleRegistry({context,notify:render,timers:W,preferences,subscribe:listen,canAct:()=>!W.__MOJIN_FLOOR_UI__?.history?.()});
 const services=[['book-tools','世界书管理','__MOJIN_BOOK_UI_STABLE0330__'],['update-tools','维护终端','__MOJIN_CARD_UI_STABLE0330__']];for(const [id,title,key] of services)registry.register({id,title,start(api){api.provide('open',()=>{if(api.isCurrent())W[key]?.open?.();});api.panel('entry',{title,surface:'both',read:()=>({rows:[['运行状态',W[key]?.open?'可用':'等待加载']],actions:W[key]?.open?[{label:'打开'+title,run:()=>{close();W[key]?.open?.();}}]:[]})});}});
 registry.register({id:'reading-tools',title:'阅读工具',start(api){api.panel('mode',{title:'正文阅读模式',surface:'status',read:()=>{const f=W.__MOJIN_FLOOR_UI__,names={original:'原始模式',novel:'小说模式',immersive:'沉浸模式'};return {rows:[['当前模式',names[f?.getMode?.()]??'等待加载']],actions:typeof f?.setMode==='function'?Object.entries(names).map(([mode,label])=>({label,run:()=>{f.setMode(mode);api.invalidate();}})):[]};}});}});
 const sync=()=>{const next=context();if(next!==identity){close();identity=next;}registry.sync();};for(const name of ['CHAT_CHANGED','MESSAGE_DELETED','MESSAGE_SWIPED','MESSAGE_UPDATED']){try{const off=listen(name,sync);if(off)stops.push(off);}catch(_){}}identity=context();W.addEventListener('mojin-floor-history-change',render);stops.push(()=>W.removeEventListener('mojin-floor-history-change',render));
 function open(where=surface){sync();if(dead||!identity)return;if(W.__MOJIN_FLOOR_UI__?.history?.())return;surface=where==='opening'?'opening':'status';if(dialog){render();dialog.focus();return;}dialog=node('dialog');dialog.className='mojin-module-hub';dialog.setAttribute('aria-label','管理与更新');dialog.addEventListener('cancel',e=>{e.preventDefault();close();});D.body.append(dialog);render();if(dialog)dialog.showModal();}
 return Object.freeze({registry,open,destroy(){if(dead)return;dead=true;close();registry.destroy();for(const off of stops.splice(0))try{off()}catch(_){}}});}
function ownsManagerSlot(W){
 const c=W.SillyTavern?.getContext?.(),card=c?.characters?.[c?.characterId];
 const versions=[card?.data?.character_version,card?.character_version].filter(v=>typeof v==='string'&&v.trim());
 return c?.characterId!=null&&!c.groupId&&versions.length>0&&versions.every(v=>v.trim()==="0.33.0");
}
if(typeof window!=='undefined'&&window.parent?.document&&ownsManagerSlot(window.parent)){const W=window.parent;W.__MOJIN_MODULE_HUB_STABLE0330__?.destroy?.();const ui=createModuleHub(W,(name,fn)=>{const t=typeof tavern_events!=='undefined'?tavern_events[name]:null;if(!t||typeof eventOn!=='function')return;const r=eventOn(t,fn);return ()=>{if(typeof r==='function')r();else if(r?.stop)r.stop();else if(typeof eventRemoveListener==='function')eventRemoveListener(t,fn);};});W.__MOJIN_MODULE_HUB_STABLE0330__=ui;W.dispatchEvent(new W.Event('mojin-module-hub-ready-stable0330'));window.addEventListener('pagehide',()=>{ui.destroy();if(W.__MOJIN_MODULE_HUB_STABLE0330__===ui)delete W.__MOJIN_MODULE_HUB_STABLE0330__;},{once:true});}
