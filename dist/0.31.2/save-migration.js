// Native SillyTavern JSONL migration; never writes chat, worldbook, or MVU.
export const PORTABLE_KEY='mojin_portable_appearance_v1';
const MAX_PORTRAITS=240, MAX_CHARS=8_000_000;
export function validatePortraits(value){
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('头像档案格式无效');
 const out=Object.create(null);let total=0;const entries=Object.entries(value);
 if(entries.length>MAX_PORTRAITS)throw Error('头像数量超过限制');
 for(const [k,v] of entries){
  if(!(k==='@player'||/^(npc|org):[^\x00-\x1f]{1,160}$/.test(k))||typeof v!=='string'||v.length>=400000||!/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v))throw Error('头像数据无效');
  const body=v.slice(v.indexOf(',')+1);if(body.length%4!==0)throw Error('头像编码无效');
  total+=v.length;if(total>MAX_CHARS)throw Error('头像档案超过容量限制');
  out[k]=v;
 }
 return out;
}
export function readPortable(metadata){
 const p=metadata?.[PORTABLE_KEY];if(p==null)return null;
 if(!p||p.schema!==1)throw Error('不支持的头像迁移版本');
 return validatePortraits(p.portraits);
}
export function mergePortraits(local,incoming,replace=false){
 const a=validatePortraits(local),b=validatePortraits(incoming);let added=0,conflicts=0;
 for(const [k,v] of Object.entries(b)){if(Object.hasOwn(a,k)){if(a[k]!==v){conflicts++;if(replace)a[k]=v;}}else{a[k]=v;added++;}}
 return {portraits:validatePortraits(a),added,conflicts};
}
export function createNativeChat({chat,metadata,portraits}){
 if(!Array.isArray(chat)||!chat.length||!chat.every(x=>x&&typeof x==='object'&&!Array.isArray(x)&&typeof x.mes==='string'))throw Error('当前聊天不可导出');
 if(!metadata||typeof metadata!=='object'||Array.isArray(metadata))throw Error('缺少聊天元数据');
 const portable=mergePortraits(readPortable(metadata)??{},portraits,true).portraits;
 const header={user_name:'unused',character_name:'unused',chat_metadata:{...metadata,[PORTABLE_KEY]:{schema:1,portraits:portable}}};
 return [header,...chat].map(x=>JSON.stringify(x)).join('\n')+'\n';
}
export function saveFilename(name){
 return ('魔禁宇宙-'+String(name||'存档').replace(/[<>:"/\\|?*\x00-\x1f]/g,'_').slice(0,100)+'.jsonl');
}
export function registerSaveMigration(W,hub,subscribe=()=>{}){
 const D=W.document;
 return hub.registry.register({id:'save-migration',title:'存档迁移',optional:true,start(scope){
  let streaming=false;
  for(const [event,flag] of [['GENERATION_STARTED',true],['GENERATION_ENDED',false],['GENERATION_STOPPED',false]]){const off=subscribe(event,scope.guard(()=>{streaming=flag;scope.invalidate();}));if(typeof off==='function')scope.defer(off);}
  const ctx=()=>W.SillyTavern?.getContext?.()??{};
  const available=()=>!streaming&&!ctx().isGenerating&&!D.body?.classList?.contains('generating')&&D.body?.dataset?.generating!=='true'&&!W.__MOJIN_FLOOR_UI__?.history?.();
  const guard=()=>{if(!scope.isCurrent()||!available())throw Error('请在当前聊天结束生成后操作');};
  const status=()=>W.__MOJIN_STATUS_OWNER__;
  function download(){
   guard();const c=ctx(),owner=status();if(typeof owner?.exportPortraits!=='function')throw Error('头像模块尚未加载');
   const jsonl=createNativeChat({chat:c.chat,metadata:c.chatMetadata,portraits:owner.exportPortraits()});
   if(!W.confirm('导出包含完整聊天正文、历史变量、不同回复和自定义头像的 JSONL 文件？请妥善保管。'))return;
   guard();const url=W.URL.createObjectURL(new W.Blob([jsonl],{type:'application/x-ndjson;charset=utf-8'}));
   const a=D.createElement('a');a.href=url;a.download=saveFilename(c.getCurrentChatId?.()??c.chatId);D.body.append(a);try{a.click();}finally{a.remove();W.setTimeout(()=>W.URL.revokeObjectURL(url),30000);}
   W.toastr?.success?.('存档已导出，可在酒馆的聊天文件管理中导入。');
  }
  function restore(){
   guard();const incoming=readPortable(ctx().chatMetadata);if(!incoming)throw Error('本聊天不含头像迁移数据');
   const owner=status();if(typeof owner?.exportPortraits!=='function'||typeof owner?.restorePortraits!=='function')throw Error('头像模块尚未加载');
   const preview=mergePortraits(owner.exportPortraits(),incoming,false);
   if(!preview.added&&!preview.conflicts){W.toastr?.info?.('没有需要恢复的头像');return;}
   if(!W.confirm('恢复 '+preview.added+' 个缺失头像？'+preview.conflicts+' 个冲突默认保留本机版本。头像设置跨聊天共享。'))return;
   const replace=preview.conflicts>0&&W.confirm('是否同时覆盖 '+preview.conflicts+' 个同名本机头像？取消则仅补充缺失头像。');
   guard();const result=mergePortraits(owner.exportPortraits(),incoming,replace);
   if(!owner.restorePortraits(result.portraits))throw Error('本地头像写入失败，未应用');
   W.toastr?.success?.('头像已恢复');scope.invalidate();
  }
  function safe(fn){return ()=>{try{fn();}catch(e){W.toastr?.warning?.(String(e?.message||e));}};}
  scope.panel('migration',{title:'完整存档迁移',surface:'both',read(){
   let incoming=null,invalid=false;try{incoming=readPortable(ctx().chatMetadata);}catch(_){invalid=true;}
   const ready=available()&&typeof status()?.exportPortraits==='function';
   return {rows:[['格式','酒馆原生 JSONL'],['内容','全部楼层、回复版本、聊天元数据及自定义头像'],['迁入','在酒馆聊天文件管理中导入；再恢复头像'],['头像档案',invalid?'格式异常':incoming?Object.keys(incoming).length+' 项':'未包含'],['注意','不打包酒馆附件、角色卡、世界书或 API 设置']],actions:ready?[{label:'导出完整游戏存档',run:safe(download)},...(incoming?[{label:'恢复此存档的头像',run:safe(restore)}]:[])]:[]};
  }});
 }});
}
// Inline scripts may initialize in either order. Reattach on hub replacement.
if(typeof window!=='undefined'&&window.parent?.document){
 const W=window.parent;W.__MOJIN_SAVE_OWNER__?.destroy?.();
 let hub=null,off=null,dead=false;
 const subscribe=(name,fn)=>{const t=typeof tavern_events!=='undefined'?tavern_events[name]:null;if(!t||typeof eventOn!=='function')return;const r=eventOn(t,fn);return ()=>{if(typeof r==='function')r();else if(r?.stop)r.stop();else if(typeof eventRemoveListener==='function')eventRemoveListener(t,fn);};};
 function attach(){const next=W.__MOJIN_MODULE_HUB__;if(dead||!next?.registry||next===hub)return;off?.();off=null;hub=null;off=registerSaveMigration(W,next,subscribe);hub=next;}
 function destroy(){if(dead)return;dead=true;off?.();off=null;hub=null;W.removeEventListener('mojin-module-hub-ready',attach);window.removeEventListener('pagehide',destroy);if(W.__MOJIN_SAVE_OWNER__?.destroy===destroy)delete W.__MOJIN_SAVE_OWNER__;}
 W.__MOJIN_SAVE_OWNER__={destroy};W.addEventListener('mojin-module-hub-ready',attach);window.addEventListener('pagehide',destroy,{once:true});attach();
}
