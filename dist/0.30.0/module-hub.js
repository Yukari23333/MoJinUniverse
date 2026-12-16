// Trusted first-party module registry. It is not a sandbox for third-party code.
const CARD_VERSION="0.25-phase5";
const ID=/^[a-z][a-z0-9-]{0,63}$/;
export function createModuleRegistry({context,notify=()=>{},timers=globalThis}={}){
 const modules=new Map();let dead=false,last=context();
 const changed=()=>{try{notify()}catch(_){}};
 const valid=()=>!dead&&last!=null&&context()===last;
 function stop(m){const s=m.run;if(!s)return;m.run=null;s.abort.abort();for(const fn of s.clean.reverse())try{fn()}catch(_){};s.panels.clear();s.services.clear();m.state='inactive';}
 function dependents(id,set=new Set()){if(set.has(id))return set;set.add(id);for(const m of modules.values())if(m.depends.includes(id))dependents(m.id,set);return set;}
 function stopSet(set){for(const m of [...modules.values()].reverse())if(set.has(m.id))stop(m);}
 function start(m){if(m.run||!m.enabled||last==null||dead||m.state==='failed'||!m.depends.every(id=>modules.get(id)?.run))return;
  const s={abort:new AbortController(),clean:[],services:new Map(),panels:new Map()};m.run=s;m.state='active';m.error='';
  const current=()=>valid()&&m.run===s&&!s.abort.signal.aborted;
  const defer=fn=>{if(typeof fn!=='function')throw Error('清理函数无效');if(!current()){fn();return;}s.clean.push(fn);};
  const guard=fn=>(...args)=>{if(current())return fn(...args);};
  const api=Object.freeze({signal:s.abort.signal,isCurrent:current,defer,guard,
   listen(target,event,fn,options){if(!current())throw Error('模块已失效');const wrapped=guard(fn);target.addEventListener(event,wrapped,options);defer(()=>target.removeEventListener(event,wrapped,options));},
   timeout(fn,ms){if(!current())throw Error('模块已失效');const t=timers.setTimeout(guard(fn),ms);defer(()=>timers.clearTimeout(t));return t;},
   provide(name,value){if(!current()||(typeof name!=='string'||!ID.test(name))||s.services.has(name))throw Error('无效或重复的服务标识');s.services.set(name,value);},
   service(id,name){return current()&&m.depends.includes(id)?modules.get(id)?.run?.services.get(name):undefined;},
   panel(name,descriptor){if(!current()||(typeof name!=='string'||!ID.test(name))||s.panels.has(name)||!descriptor||typeof descriptor.read!=='function'||!['status','opening','both'].includes(descriptor.surface))throw Error('无效或重复的面板');s.panels.set(name,{title:String(descriptor.title||name).slice(0,80),surface:descriptor.surface,read:descriptor.read});},
   invalidate(){if(current())changed();}});
  try{const result=m.start(api);if(result&&typeof result.then==='function'){Promise.resolve(result).catch(()=>{});throw Error('start 必须同步；异步工作请使用 signal 和 guard');}if(typeof result==='function')defer(result);}
  catch(e){stop(m);m.state='failed';m.error=String(e?.message||e).slice(0,200);}
 }
 function reconcile(){for(const m of modules.values())start(m);changed();}
 function sync(){if(dead)return;const next=context();if(next===last)return;stopSet(new Set(modules.keys()));last=next;for(const m of modules.values())if(m.state==='failed'){m.state='inactive';m.error='';}reconcile();}
 function register(def){if(dead||!def||(typeof def.id!=='string'||!ID.test(def.id))||modules.has(def.id)||typeof def.start!=='function')throw Error('无效或重复的模块标识');if(def.depends!=null&&!Array.isArray(def.depends))throw Error('依赖格式无效');const depends=[...(def.depends??[])];if(new Set(depends).size!==depends.length||depends.some(id=>!modules.has(id)))throw Error('依赖尚未注册');const m={id:def.id,title:String(def.title||def.id).slice(0,80),depends,optional:def.optional===true,enabled:def.enabled!==false||def.optional!==true,start:def.start,state:'inactive',run:null,error:''};modules.set(m.id,m);sync();reconcile();return ()=>{if(dead||modules.get(m.id)!==m)return;const ids=dependents(m.id);stopSet(ids);for(const id of ids)modules.delete(id);changed();};}
 function enable(id,value){sync();const m=modules.get(id);if(!m||!m.optional||dead)return false;if(m.enabled===!!value&&m.state!=='failed')return true;m.enabled=!!value;if(!m.enabled)stopSet(dependents(id));else{m.state='inactive';m.error='';}reconcile();return true;}
 function list(){sync();return [...modules.values()].map(m=>({id:m.id,title:m.title,optional:m.optional,enabled:m.enabled,state:m.state,error:m.error,depends:[...m.depends]}));}
 function panels(surface){sync();if(!valid())return [];const result=[];for(const m of modules.values()){const s=m.run;if(!s)continue;for(const [id,p] of s.panels){if(p.surface!=='both'&&p.surface!==surface)continue;try{const model=p.read()||{},rows=Array.isArray(model.rows)?model.rows.slice(0,30).map(r=>[String(r[0]).slice(0,100),String(r[1]).slice(0,500)]):[],actions=Array.isArray(model.actions)?model.actions.slice(0,12).filter(a=>typeof a?.run==='function').map(a=>({label:String(a.label).slice(0,80),run:()=>{sync();if(valid()&&m.run===s&&!s.abort.signal.aborted)return a.run();}})):[];result.push({id:m.id+':'+id,title:p.title,rows,actions});}catch(_){result.push({id:m.id+':'+id,title:p.title,rows:[['状态','暂不可用']],actions:[]});}}}return result;}
 return Object.freeze({register,enable,list,panels,sync,destroy(){if(dead)return;dead=true;stopSet(new Set(modules.keys()));modules.clear();}});
}
export function createModuleHub(W,listen){const D=W.document;let dialog=null,surface='status',dead=false,identity=null;const stops=[];
 function context(){const c=W.SillyTavern?.getContext?.()||{},card=c.characters?.[c.characterId],v=[card?.data?.character_version,card?.character_version].filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim());if(c.characterId==null||c.groupId||!v.length||!v.every(x=>x===CARD_VERSION)||!String(c.chat?.[0]?.mes??'').includes('<IF建档>'))return null;return JSON.stringify([c.characterId,card?.avatar??'',c.getCurrentChatId?.()??c.chatId??'']);}
 function close(){dialog?.remove();dialog=null;}
 function node(tag,text){const e=D.createElement(tag);if(text!=null)e.textContent=text;return e;}
 function render(){if(!dialog||dead)return;const box=dialog;if(!context()||context()!==identity){close();return;}box.replaceChildren();const h=node('h2','功能模块');box.append(h,node('p','统一管理当前功能入口。核心功能不可停用；可选扩展由其注册信息决定。'));const button=(text,fn)=>{const b=node('button',text);b.type='button';b.style.cssText='min-height:36px;margin:4px;padding:6px 10px;max-width:100%;white-space:normal';b.onclick=()=>{try{const p=fn();if(p?.catch)p.catch(()=>W.toastr?.warning?.('模块操作失败'));}catch(_){W.toastr?.warning?.('模块操作失败');}};return b;};
 for(const m of registry.list()){const row=node('p',m.title+' · '+(m.state==='active'?'已注册':m.state==='failed'?'初始化失败':m.enabled?'等待依赖':'已停用'));if(m.optional)row.append(button(m.enabled?'停用':'启用',()=>registry.enable(m.id,!m.enabled)));box.append(row);}
 for(const p of registry.panels(surface)){const card=node('section');card.style.cssText='border-top:1px solid #71849b;padding:10px 0';card.append(node('h3',p.title));for(const [k,v] of p.rows)card.append(node('p',k+' · '+v));for(const a of p.actions)card.append(button(a.label,a.run));box.append(card);}
 box.append(button('关闭',close));}
 const registry=createModuleRegistry({context,notify:render,timers:W});
 const services=[['book-tools','世界书管理','__MOJIN_BOOK_UI__'],['update-tools','更新中心','__MOJIN_CARD_UI__']];for(const [id,title,key] of services)registry.register({id,title,start(api){api.provide('open',()=>{if(api.isCurrent())W[key]?.open?.();});api.panel('entry',{title,surface:'both',read:()=>({rows:[['运行状态',W[key]?.open?'可用':'等待加载']],actions:W[key]?.open?[{label:'打开'+title,run:()=>{close();W[key]?.open?.();}}]:[]})});}});
 registry.register({id:'reading-tools',title:'阅读工具',start(api){api.panel('mode',{title:'正文阅读模式',surface:'status',read:()=>{const f=W.__MOJIN_FLOOR_UI__,names={original:'原始模式',novel:'小说模式',immersive:'沉浸模式'};return {rows:[['当前模式',names[f?.getMode?.()]??'等待加载']],actions:typeof f?.setMode==='function'?Object.entries(names).map(([mode,label])=>({label,run:()=>{f.setMode(mode);api.invalidate();}})):[]};}});}});
 const sync=()=>{const next=context();if(next!==identity){close();identity=next;}registry.sync();};for(const name of ['CHAT_CHANGED','MESSAGE_DELETED','MESSAGE_SWIPED','MESSAGE_UPDATED']){try{const off=listen(name,sync);if(off)stops.push(off);}catch(_){}}identity=context();
 function open(where='status'){sync();if(dead||!identity)return;if(W.__MOJIN_FLOOR_UI__?.history?.())return;surface=where==='opening'?'opening':'status';if(dialog){render();dialog.focus();return;}dialog=node('dialog');dialog.className='mojin-module-hub';dialog.style.cssText='width:min(540px,92vw);max-height:82vh;overflow:auto;box-sizing:border-box;padding:16px;border:1px solid #71849b;border-radius:12px;background:#142338;color:#f1f5ff;font:14px/1.5 system-ui;overflow-wrap:anywhere';dialog.addEventListener('cancel',e=>{e.preventDefault();close();});D.body.append(dialog);render();if(dialog)dialog.showModal();}
 return Object.freeze({registry,open,destroy(){if(dead)return;dead=true;close();registry.destroy();for(const off of stops.splice(0))try{off()}catch(_){}}});}
if(typeof window!=='undefined'&&window.parent?.document){const W=window.parent;W.__MOJIN_MODULE_HUB__?.destroy?.();const ui=createModuleHub(W,(name,fn)=>{const t=typeof tavern_events!=='undefined'?tavern_events[name]:null;if(!t||typeof eventOn!=='function')return;const r=eventOn(t,fn);return ()=>{if(typeof r==='function')r();else if(r?.stop)r.stop();else if(typeof eventRemoveListener==='function')eventRemoveListener(t,fn);};});W.__MOJIN_MODULE_HUB__=ui;window.addEventListener('pagehide',()=>{ui.destroy();if(W.__MOJIN_MODULE_HUB__===ui)delete W.__MOJIN_MODULE_HUB__;},{once:true});}
