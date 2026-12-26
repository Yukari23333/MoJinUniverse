// Trusted first-party module registry. It is not a sandbox for third-party code.
const CARD_VERSION="0.47.0";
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
export function createModuleHub(W,listen){let dead=false;const stops=[],preferences=createModulePreferences(()=>W.localStorage);
 function context(){const c=W.SillyTavern?.getContext?.()||{},card=c.characters?.[c.characterId],v=[card?.data?.character_version,card?.character_version].filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim());if(c.characterId==null||c.groupId||!v.length||!v.every(x=>x===CARD_VERSION)||!String(c.chat?.[0]?.mes??'').includes('<MJU建档>'))return null;return JSON.stringify([c.characterId,card?.avatar??'',c.getCurrentChatId?.()??c.chatId??'']);}
 const registry=createModuleRegistry({context,timers:W,preferences,subscribe:listen,canAct:()=>!W.__MOJIN_FLOOR_UI__?.history?.()});
 for(const name of ['CHAT_CHANGED','MESSAGE_DELETED','MESSAGE_SWIPED','MESSAGE_UPDATED']){
   const off=listen(name,()=>registry.sync());if(off)stops.push(off);
 }
 return Object.freeze({registry,destroy(){
   if(dead)return;dead=true;registry.destroy();
   for(const off of stops.splice(0))try{off()}catch{}
 }});
}
function ownsManagerSlot(W){
 const c=W.SillyTavern?.getContext?.(),card=c?.characters?.[c?.characterId];
 const versions=[card?.data?.character_version,card?.character_version].filter(v=>typeof v==='string'&&v.trim());
 return c?.characterId!=null&&!c.groupId&&versions.length>0&&versions.every(v=>v.trim()==="0.47.0");
}
if(typeof window!=='undefined'&&window.parent?.document&&ownsManagerSlot(window.parent)){const W=window.parent;W.__MOJIN_MODULE_HUB_STABLE04700__?.destroy?.();const ui=createModuleHub(W,(name,fn)=>{const t=typeof tavern_events!=='undefined'?tavern_events[name]:null;if(!t||typeof eventOn!=='function')return;const r=eventOn(t,fn);return ()=>{if(typeof r==='function')r();else if(r?.stop)r.stop();else if(typeof eventRemoveListener==='function')eventRemoveListener(t,fn);};});W.__MOJIN_MODULE_HUB_STABLE04700__=ui;W.dispatchEvent(new W.Event('mojin-module-hub-ready-stable04700'));window.addEventListener('pagehide',()=>{ui.destroy();if(W.__MOJIN_MODULE_HUB_STABLE04700__===ui)delete W.__MOJIN_MODULE_HUB_STABLE04700__;},{once:true});}
