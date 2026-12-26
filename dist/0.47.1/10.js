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
 return hub.registry.register({id:'save-migration',title:'存档导出与恢复',optional:true,start(scope){
  const ctx=()=>W.SillyTavern?.getContext?.()??{};
  const status=()=>W.__MOJIN_STATUS_OWNER__;
  const stamp=()=>{
   const c=ctx(),messages=c.chat,id=messages?.length-1,last=messages?.[id];
   return JSON.stringify([c.characterId,c.characters?.[c.characterId]?.avatar,c.getCurrentChatId?.()||c.chatId,
     id,last?.swipe_id??0,last?.mes]);
  };
  const reasons={generation:'正文正在生成',variables:'正在更新变量',travel:'正在提交旅行',jump:'正在提交跳时',phone:'手机正在等待回复',focus:'正在保存焦点'};
  function reason(){
   if(!scope.isCurrent())return '聊天已切换';
   if(W.__MOJIN_FLOOR_UI__?.history?.())return '请先返回当前楼层';
   const gate=W.__MJU_EVENT_STATE__?.operationGate;
   if(typeof gate?.reason!=='function')return '等待剧情窗口连接';
   const busy=gate.reason();
   if(busy)return reasons[busy]||'操作尚未完成';
   if(!ctx().chat?.length||!ctx().chatMetadata)return '当前聊天尚未就绪';
   if(!status()?.exportPortraits)return '等待观测终端连接';
   return '';
  }
  function bind(){
   const owner=status(),base=stamp(),chat=ctx().chat,metadata=ctx().chatMetadata;
   const guard=()=>{
    const why=reason();if(why)throw Error(why);
    if(owner!==status()||base!==stamp()||ctx().chat!==chat||ctx().chatMetadata!==metadata)
      throw Error('聊天、回复或终端已变化，请重新操作');
   };
   guard();return {owner,chat,metadata,guard};
  }
  function download(){
   const {owner,chat,metadata,guard}=bind();
   if(!W.confirm('将导出全部楼层、不同回复、变量、手机对话、聊天设置及自定义头像。文件包含私人内容，请妥善保管。确认下载？'))return;
   guard();
   const current=owner.exportPortraits();
   let avatars,copy=metadata;
   try{
    avatars=validatePortraits(current);
    mergePortraits(readPortable(metadata)??{},avatars,true);
   }catch{
    if(!W.confirm('头像档案异常或过大。是否仅导出聊天、变量及手机记录，跳过自定义头像？原档案不变。'))return;
    guard();copy={...metadata};delete copy[PORTABLE_KEY];avatars={};
   }
   const jsonl=createNativeChat({chat,metadata:copy,portraits:avatars});
   guard();
   const url=W.URL.createObjectURL(new W.Blob([jsonl],{type:'application/x-ndjson;charset=utf-8'}));
   const a=D.createElement('a');
   try{
    const c=ctx();a.href=url;a.download=saveFilename(c.getCurrentChatId?.()||c.chatId);
    D.body.append(a);a.click();
   }finally{a.remove();W.setTimeout(()=>W.URL.revokeObjectURL(url),30000)}
   W.toastr?.success?.('已请求下载，请核对浏览器中的 JSONL 文件。');
  }
  async function restore(){
   const {owner,metadata,guard}=bind(),incoming=readPortable(metadata);
   if(!incoming||typeof owner.restorePortraits!=='function')throw Error('没有可恢复的头像');
   const preview=mergePortraits(owner.exportPortraits(),incoming);
   if(!preview.added&&!preview.conflicts){W.toastr?.info?.('没有需要恢复的头像');return}
   if(!W.confirm('恢复 '+preview.added+' 个缺失头像？'+preview.conflicts+' 个冲突默认保留本机版本。仅影响当前聊天。'))return;
   const replace=preview.conflicts>0&&W.confirm('是否同时覆盖 '+preview.conflicts+' 个同名本机头像？取消则仅补充缺失头像。');
   guard();
   const result=mergePortraits(owner.exportPortraits(),incoming,replace);
   if(!await owner.restorePortraits(result.portraits))throw Error('本地头像写入失败，未应用');
   W.toastr?.success?.('头像已恢复');scope.invalidate();
  }
  const safe=fn=>async()=>{try{await fn()}catch(e){W.toastr?.warning?.(String(e?.message||e))}};
  const refresh=scope.guard(()=>scope.invalidate());
  for(const k of ['GENERATION_STARTED','GENERATION_ENDED','GENERATION_STOPPED','GENERATION_CANCELLED','MESSAGE_SWIPED','MESSAGE_DELETED']){
   const off=subscribe(k,refresh);if(typeof off==='function')scope.defer(off);
  }
  for(const k of ['mju-focus-change','mju-event-state-ready','mojin-status-owner-ready','mju-phone-change']){
   W.addEventListener(k,refresh);scope.defer(()=>W.removeEventListener(k,refresh));
  }
  scope.panel('migration',{title:'完整存档迁移',surface:'both',read(){
   let incoming=null,invalid=false;
   try{incoming=readPortable(ctx().chatMetadata)}catch{invalid=true}
   const why=reason();
   const rows=[['状态',why||'可以导出'],['格式','酒馆原生 JSONL 聊天文件'],['内容','全部楼层、回复版本、变量、手机记录、聊天设置与自定义头像'],
    ['仅本机','已读标记和界面偏好不随文件导出'],
    ['恢复','在酒馆聊天文件管理中导入，再按需恢复头像。不会转换旧版变量。'],
    ['头像',invalid?'格式异常，可选择跳过':incoming?Object.keys(incoming).length+' 项':'无导入记录']];
   const actions=why?[{label:'重新检查',run:refresh}]:[{label:'导出完整游戏存档',run:safe(download)}];
   if(!why&&incoming&&Object.keys(incoming).length)actions.push({label:'恢复此存档的头像',run:safe(restore)});
   return {rows,actions};
  }});
 }});
}
// Inline scripts may initialize in either order. Reattach on hub replacement.
function ownsManagerSlot(W){
 const c=W.SillyTavern?.getContext?.(),card=c?.characters?.[c?.characterId];
 const versions=[card?.data?.character_version,card?.character_version].filter(v=>typeof v==='string'&&v.trim());
 return c?.characterId!=null&&!c.groupId&&versions.length>0&&versions.every(v=>v.trim()==="0.47.0");
}
if(typeof window!=='undefined'&&window.parent?.document&&ownsManagerSlot(window.parent)){
 const W=window.parent;W.__MOJIN_SAVE_OWNER_STABLE04700__?.destroy?.();
 let hub=null,off=null,dead=false;
 const subscribe=(name,fn)=>{const t=typeof tavern_events!=='undefined'?tavern_events[name]:null;if(!t||typeof eventOn!=='function')return;const r=eventOn(t,fn);return ()=>{if(typeof r==='function')r();else if(r?.stop)r.stop();else if(typeof eventRemoveListener==='function')eventRemoveListener(t,fn);};};
 function attach(){const next=W.__MOJIN_MODULE_HUB_STABLE04700__;if(dead||!next?.registry||next===hub)return;off?.();off=null;hub=null;off=registerSaveMigration(W,next,subscribe);hub=next;}
 function destroy(){if(dead)return;dead=true;off?.();off=null;hub=null;W.removeEventListener('mojin-module-hub-ready-stable04700',attach);window.removeEventListener('pagehide',destroy);if(W.__MOJIN_SAVE_OWNER_STABLE04700__?.destroy===destroy)delete W.__MOJIN_SAVE_OWNER_STABLE04700__;}
 W.__MOJIN_SAVE_OWNER_STABLE04700__={destroy};W.addEventListener('mojin-module-hub-ready-stable04700',attach);window.addEventListener('pagehide',destroy,{once:true});attach();
}
