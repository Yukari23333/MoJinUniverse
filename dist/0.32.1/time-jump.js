const win=(()=>{try{return window.parent.document?window.parent:window}catch(_){return window}})();
win.__MJU_TIME_JUMP__?.destroy?.();
let dead=false,chatEpoch=0;const stops=[];
const source=()=>win.__MJU_DATE_WINDOW__?.jumpSource;
const chatIdentity=()=>source()?.identity()??null;
const state=()=>source()?.state();
const validator={safeParse:s=>({success:source()?.validate(s)===true})};
const eventFlags=s=>source().flags(s);
const windowLabel=x=>source()?.label(x)??'';
const resolveWindowBook=guard=>source().resolveBook(guard);
function listen(type,fn){if(!type)return;const guarded=(...args)=>{if(!dead)return fn(...args)};const r=eventOn(type,guarded);stops.push(()=>{if(typeof r==='function')r();else if(r?.stop)r.stop();else if(typeof eventRemoveListener==='function')eventRemoveListener(type,guarded)});}
// Button-authorized time jump uses a real user turn and the ordinary host generation/MVU pipeline.
// Submission owns every await, including the first book lookup and slash call.
let preparation=0, cancelled=0, turn=null;
function abortTurn(){
 cancelled++;
 if(turn){turn.phase='cancelled';turn.pending=null;}
 retryAttempt=null;
 clearJumpInjection();
}
function sameTurn(q,t=turn){
 return !!q&&!!t&&t===turn&&!dead&&t.scope===chatIdentity()&&t.epoch===chatEpoch&&t.key===requestKey(q);
}
function turnComplete(q){
 return sameTurn(q)&&turn.phase==='complete'&&turn.signature===replySignature(q)&&!!replySlot(q);
}
function updateToken(){return turn}
function updateMatches(q,old){
 if(!old?.stat_data||!q)return false;
 const comparable=x=>{const c=jumpClone(x);delete c.$internal;return jumpStable(c)};
 return comparable(old.stat_data)===comparable(q.old.stat_data);
}
// MVU may finish inside MESSAGE_RECEIVED. Do not await a later event in that
// callback. Keep a detached result and leave the reply at its prior state.
function holdUpdate(v,old,owner,finish){
 const q=currentRequest();
 if(!v?.stat_data||!q||!replySlot(q)||!updateMatches(q,old))return false;
 if(!sameTurn(q)&&!owner)return false;
 const stale=owner!==undefined&&owner!==turn;
 if(!stale&&turnComplete(q)&&!settledReceipt(q))return false;
 if(!stale&&sameTurn(q)&&turn.phase==='generating'){
   turn.pending={v:jumpClone(v),old:jumpClone(old),signature:replySignature(q),finish};
 }else if(!stale&&settledReceipt(q))return false;
 const live=Mvu.getMvuData({type:'message',message_id:q.id+1});
 v.stat_data=jumpClone(live?.[JUMP_RECEIPT]&&live?.stat_data?live.stat_data:old.stat_data);
 return true;
}
async function finishTurn(){
 const t=turn,q=currentRequest();
 clearJumpInjection();
 if(!t||t.phase!=='generating')return;
 const slot=q&&replySlot(q);
 if(!sameTurn(q,t)||!slot||!String(win.SillyTavern.getContext().chat[slot.id]?.mes??'').trim()){
   abortTurn();return;
 }
 t.phase='complete';t.signature=replySignature(q);
 const pending=t.pending;t.pending=null;
 if(!pending||pending.signature!==t.signature||settledReceipt(q))return;
 const opts={type:'message',message_id:slot.id};
 const live=Mvu.getMvuData(opts);
 if(!updateMatches(q,live)||typeof Mvu.replaceMvuData!=='function'){
   win.toastr?.warning?.('跳时楼层已变化或无法写入，已保留现有变量，请核对后重试。');return;
 }
 const {v,old,finish}=pending;
 if(!finish(v,old)||!sameTurn(currentRequest(),t)||!turnComplete(q))return;
 await Mvu.replaceMvuData({...live,stat_data:v.stat_data,[JUMP_RECEIPT]:v[JUMP_RECEIPT]},opts);
 if(sameTurn(currentRequest(),t)&&turnComplete(q))await win.__MJU_DATE_WINDOW__?.sync?.(v.stat_data);
}
let jumpInjection=null,jumpActive=null,retryAttempt=null;
const jumpClone=x=>JSON.parse(JSON.stringify(x));
const jumpStable=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
const JUMP_DATA='MJU时间跳转', JUMP_RECEIPT='MJU跳时结算回执';
const operationGate=()=>win.__MJU_EVENT_STATE__?.operationGate;
const assertIdle=(own=null)=>{const gate=operationGate();if(!gate)throw Error('运行状态尚未就绪，请刷新后再试');gate.assertIdle(own);};
const nonce=()=>win.crypto?.randomUUID?.()??(Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
const jumpMessage=r=>'【跳时】'+r.fromDate+' '+r.fromTime+' → '+r.date+' '+r.time+'。请依据当前世界线合理衔接至目标时点，并从该时点继续剧情。';
function jumpContext(own=null){
 const scope=chatIdentity(),c=win.SillyTavern?.getContext?.()??{};
 if(dead||!scope||!getVariables({type:'chat'})?.MoJin建档?.ready||win.__MOJIN_FLOOR_UI__?.history?.())throw Error('请在已建档的当前聊天中跳时');
 assertIdle(own);
 if(typeof Mvu==='undefined'||!Mvu.getMvuData||typeof createChatMessages!=='function'||typeof triggerSlash!=='function'||typeof injectPrompts!=='function')throw Error('MVU 或酒馆助手尚未就绪');
 const id=getLastMessageId(),m=c.chat?.[id];
 if(!Number.isSafeInteger(id)||id<1||!m||m.is_user||m.is_system)throw Error('请在当前剧情回复完成后跳时；若末尾已有跳时请求，请直接重试生成');
 const old=jumpClone(Mvu.getMvuData({type:'message',message_id:id})??{});
 if(!validator.safeParse(old.stat_data).success||!old.stat_data?.主角||!old.stat_data?.篇章管理?.篇章)throw Error('最新楼层变量尚未就绪');
 if(jumpStable(state())!==jumpStable(old.stat_data))throw Error('最新楼层变量与当前状态不一致，请刷新后再试');
 if(old.stat_data.本轮操作?.length)throw Error('上一轮剧情尚未结算，请等待变量更新完成');
 const stamp=jumpStable([scope,chatEpoch,id,m.swipe_id??0,m.mes??'',old.stat_data]);
 return {scope,epoch:chatEpoch,id,old,stamp};
}
// Keep the target day visible to the narrative but distinguish it from the elapsed interval.
function canSettleAt([at,, ,span,key],date,time){
 const to=date+' '+time;
 if(span)return span[0]<date||(span[0]===date&&time!=='00:00');
 if(at.endsWith(' 23:59'))return key<date||(key===date&&time!=='00:00');
 return at<to;
}
function planJump(old,date,time){
 if(typeof date!=='string'||typeof time!=='string'||date>'9999-12-29')throw Error('请选择有效的目标日期与时间');
 const s=old.stat_data,from=s.时空.日期+' '+s.时空.时间,to=date+' '+time;
 const target=jumpClone(s);target.时空.日期=date;target.时空.时间=time;
 if(!validator.safeParse(target).success)throw Error('请选择有效的目标日期与时间');
 if(to<=from)throw Error('目标时点必须晚于当前时点');
 const flags=eventFlags(s),lines=s.篇章管理.篇章;
 const tracked=new Set(Object.values(s.世界线变动??{}).flatMap(x=>Array.isArray(x?.待核对事件)?x.待核对事件:[]));
 // A reference time is only a selection criterion, never proof that an event occurred.
 const all=source().timeline(),byId=new Map(all.map(x=>[x[1],x]));
 const reached=([at,, ,span,key])=>span?span[0]<=date:key<=date;
 const eligible=row=>!flags.next[row[1]]&&reached(row);
 const selected=new Map();
 const add=(row,reason)=>{if(!row||!reached(row))return;const id=row[1];if(!selected.has(id))selected.set(id,{row,reasons:new Set()});selected.get(id).reasons.add(reason);};
 for(const row of all){const [at,id,,span,key]=row;
  if(!eligible(row))continue;
  const inside=span?span[1]+' 00:00'>from:(at.endsWith(' 23:59')?key>=s.时空.日期:at>=from);
  if(inside)add(row,canSettleAt(row,date,time)?'区间':'到达时点后参考');
  if(tracked.has(id))add(row,'待核对');
 }
 // Carry forward a bounded set of earlier unresolved events in active/focused or related chapters.
 const relevant=new Set([s.篇章管理.焦点篇章,...[...selected.keys()].map(id=>id.split('-')[0]),...Object.keys(lines).filter(k=>!lines[k]?.中止&&lines[k]?.参与&&lines[k].参与!=='未参与')]);
 const overdue=all.filter(row=>eligible(row)&&canSettleAt(row,date,time)&&!selected.has(row[1])&&!flags.blocked[row[1]]&&!lines[row[1].split('-')[0]]?.中止&&relevant.has(row[1].split('-')[0]));
 const cap={};for(const row of overdue.reverse()){const k=row[1].split('-')[0];if((cap[k]??0)>=3||Object.values(cap).reduce((a,b)=>a+b,0)>=18)continue;cap[k]=(cap[k]??0)+1;add(row,'往期未决');}
 const seen=new Set();function dependencies(row){if(!row||seen.has(row[1]))return;seen.add(row[1]);for(const pre of row[2]){const item=byId.get(pre);if(item&&reached(item)){add(item,'前置');dependencies(item);}}}
 for(const {row} of [...selected.values()])dependencies(row);
 const candidates=Array.from(selected.values()).map(({row:[at,id,pre,span,key],reasons})=>({id,at,pre,span,key,reasons:[...reasons],settle:canSettleAt([at,id,pre,span,key],date,time),tracked:tracked.has(id),done:!!flags.next[id],blocked:!!flags.blocked[id],stopped:lines[id.split('-')[0]]?.中止===true,preStatus:pre.map(p=>p+(flags.next[p]?'（已完成）':flags.blocked[p]?'（受阻）':'（未确认）'))}));
 const priority=x=>(x.tracked?80:0)+(x.reasons.includes('区间')?40:0)+(x.reasons.includes('到达时点后参考')?35:0)+(x.reasons.includes('前置')?20:0)+(x.reasons.includes('往期未决')?10:0)-(x.done?30:0)-(x.blocked||x.stopped?15:0);
 candidates.sort((a,b)=>priority(b)-priority(a)||a.at.localeCompare(b.at)||a.id.localeCompare(b.id));
 const chapters=Object.entries(source().chapters()).filter(([,c])=>c.start<=date&&date<=c.end).map(([,c])=>c.name);
 return {candidates,chapters};
}
function jumpPreview(date,time,stamp){
 const base=jumpContext();if(stamp!==undefined&&stamp!==base.stamp)throw Error('当前剧情已变化，请重新打开跳时窗口');
 const plan=planJump(base.old,date,time);
 return {stamp:base.stamp,count:plan.candidates.filter(x=>x.reasons.includes('区间')).length,related:plan.candidates.filter(x=>!x.reasons.includes('区间')&&x.settle).length,upcoming:plan.candidates.filter(x=>!x.settle&&!x.done).length,chapters:plan.chapters};
}
function readJumpRequest(id){
 const c=win.SillyTavern?.getContext?.()??{},m=c.chat?.[id];
 if(!Number.isSafeInteger(id)||id<2||!m?.is_user||m.is_system)return null;
 let r;try{r=getVariables({type:'message',message_id:id})?.[JUMP_DATA]}catch(_){return null}
 if(!r||r.version!==1||m.mes!==jumpMessage(r))return null;
 let old;try{old=Mvu.getMvuData({type:'message',message_id:id-1})}catch(_){return null}
 if(!validator.safeParse(old?.stat_data).success||old.stat_data.时空.日期!==r.fromDate||old.stat_data.时空.时间!==r.fromTime)return null;
 try{planJump(old,r.date,r.time)}catch(_){return null}
 return {r,old,id};
}
function clearJumpInjection(){preparation++;const old=jumpInjection;jumpInjection=null;jumpActive=null;if(old)try{old.uninject()}catch(e){console.warn('[MJU 跳时清理]',e)}}
// Read only literal event headings and plain YAML content lines from the bound book; no raw EJS or code is injected.
function jumpReferences(rows,candidates){
 const ids=new Set(candidates.map(x=>x.id)),found=new Map();
 for(const entry of rows){if(!/^\[\d{6}\]/.test(windowLabel(entry)))continue;
  let item=null,body=false;
  for(const line of String(entry.content??'').split('\n')){
   const h=/^\s*- 事件: "([A-Z]{3}-\d{6}-[A-Z]) · ([^"\n]+)"\s*$/.exec(line);
   if(h){item=ids.has(h[1])?{title:h[2],details:[]}:null;body=false;if(item)found.set(h[1],item);continue;}
   if(!item)continue;
   if(/^\s*内容:\s*$/.test(line)){body=true;continue;}
   if(/<%|%>/.test(line)||!/^\s{4,}- /.test(line)){item=null;body=false;continue;}
   if(body)item.details.push(line.trim().slice(2));
  }
 }
 const budget=candidates.length>160?24000:candidates.length>50?18000:12000;
 let used=0,shown=0;const records=[];
 for(const x of candidates){const f=found.get(x.id),title=(f?.title??'（无详细标题）').slice(0,100);
  const base=x.id+'｜'+(x.span?x.span[0]+' 至 '+x.span[1]+'（模糊时段）':(x.at.endsWith(' 23:59')?x.key+'（日期参考）':x.at))+'｜'+title+'｜'+x.reasons.join('/')+'｜'+(x.settle?'可按事实核对':'仅参考，不得结算')+'｜'+(x.done?'已完成':x.blocked?'受阻':x.stopped?'篇章中止':'未决')+'｜前置：'+(x.preStatus.join(',').slice(0,400)||'无');
  const details=(f?.details??[]).join('；').slice(0,x.tracked?500:candidates.length>160?80:candidates.length>50?180:450);
  if(used+base.length+1>budget)continue;
  const take=details.slice(0,Math.max(0,budget-used-base.length-5));const line=base+(take?'｜参考：'+take:'');records.push(line);used+=line.length+1;shown++;
 }
 return {text:records.join('\n'),shown,total:candidates.length};
}
function jumpPrompt(request,refs){const r=request.r;return `【本轮专用跳时指令】
授权时段：${r.fromDate} ${r.fromTime} → ${r.date} ${r.time}。只授权推进时间，不授权代替玩家行动、发言、选择或建立关系。
1. 依据本局已成立事实、人物目标、世界线变动和前置因果推演期间发展。原作仅为参考，不按日期自动复现；待核对和受阻事件保留未定，除非本局有充分依据。未解决的关键因果不得被时间跳过自动消除。
2. 先简要交代必要的期间发展，再以明确的目标日期及时间自然展开可互动场景。若目标时间为 00:00，表示目标日期刚开始；目标日新剧情默认尚未开始，不得在跳时回顾中演完、提前解决或结算当天事件。保留跳时前已经确立的事实。标为仅参考的事件只能用于铺垫，不能写成已发生。场外结果只在本局确立且有合理依据时写入，不把角色未知的事实写成其认知。区分可靠消息、推测与未知；重要选择留给玩家。
3. 遵循当前剧情/沙盒模式，不虚构主角主动参与，不凭时间增长赋予能力、关系或身份。不得提前落实目标时点之后的原作事件。
4. 正文采用原有叙事与美化格式；本轮确定的必要事实要在正文中明确，便于独立变量模型结算。变量更新由原有 MVU 机制与跳时专用结算规则处理，不另造输出协议。
参考资料（显示 ${refs.shown}/${refs.total} 项，非本局事实；未列出的事件不得据此认定已完成）：
${refs.text||'无相关参考事件。'}
【本轮专用跳时指令结束】`;}
async function prepareJumpInjection(type){
 if(dead||!chatIdentity()){clearJumpInjection();return false;}
 // Do not install narrative prompts for independent variable analysis or quiet/impersonation generations.
 if(typeof Mvu!=='undefined'&&Mvu.isDuringExtraAnalysis?.())return false;
 if(!['normal','regenerate','swipe'].includes(type)){clearJumpInjection();return false;}
 const scope=chatIdentity(),epoch=chatEpoch,last=getLastMessageId(),c=win.SillyTavern?.getContext?.()??{};
 const id=c.chat?.[last]?.is_user?last:(['regenerate','swipe'].includes(type)?last-1:-1);
 const request=readJumpRequest(id);if(!request){clearJumpInjection();retryAttempt=null;return false;}
 if(['regenerate','swipe'].includes(type)&&!(jumpInjection&&jumpActive?.scope===scope&&jumpActive.id===id)){retryAttempt={scope,epoch,id,key:requestKey(request),nonce:nonce(),original:replySignature(request)};}
 if(jumpInjection&&jumpActive?.scope===scope&&jumpActive.epoch===epoch&&jumpActive.id===id&&jumpStable(jumpActive.r)===jumpStable(request.r))return true;
 clearJumpInjection();
 const ticket=preparation;
 const guard=()=>ticket===preparation&&!dead&&chatIdentity()===scope&&chatEpoch===epoch&&jumpStable(readJumpRequest(id)?.r)===jumpStable(request.r)&&[id,id+1].includes(getLastMessageId());
 let rows;try{({rows}=await resolveWindowBook(guard))}catch(e){if(!guard())return false;throw e}if(!guard())return false;
 const plan=planJump(request.old,request.r.date,request.r.time);
 const content=jumpPrompt(request,jumpReferences(rows,plan.candidates));
 if(!guard())return false;
 turn={scope,epoch,key:requestKey(request),phase:'generating',pending:null};
 jumpActive={scope,epoch,id,r:request.r};
 jumpInjection=injectPrompts([{id:'MJU-time-jump',position:'in_chat',depth:0,role:'system',content,should_scan:false,filter:()=>guard()&&!(typeof Mvu!=='undefined'&&Mvu.isDuringExtraAnalysis?.())}],{once:false});return true;
}
function currentRequest(){
 if(dead||!chatIdentity())return null;
 const c=win.SillyTavern?.getContext?.()??{},last=getLastMessageId(),m=c.chat?.[last];
 if(!m||m.is_system)return null;
 return readJumpRequest(m.is_user?last:last-1);
}
function requestKey(q){return jumpStable([q.id,q.r]);}
function replySlot(q){const c=win.SillyTavern?.getContext?.()??{},id=q.id+1,m=c.chat?.[id];return getLastMessageId()===id&&m&&!m.is_user&&!m.is_system?{id,swipe:m.swipe_id??0}:null;}
function replySignature(q){const slot=replySlot(q),m=slot&&(win.SillyTavern?.getContext?.()?.chat?.[slot.id]);return slot?jumpStable([slot.swipe,m?.mes??'']):null;}
function retryFor(q){return retryAttempt?.scope===chatIdentity()&&retryAttempt.epoch===chatEpoch&&retryAttempt.id===q.id&&retryAttempt.key===requestKey(q)?retryAttempt:null;}
function settledReceipt(q){
 const slot=replySlot(q);if(!slot)return null;
 try{const data=Mvu.getMvuData({type:'message',message_id:slot.id}),receipt=data?.[JUMP_RECEIPT]??getVariables({type:'message',message_id:slot.id})?.[JUMP_RECEIPT];
  if(receipt?.key!==requestKey(q)||receipt.id!==slot.id||receipt.swipe!==slot.swipe||data?.stat_data?.时空?.日期!==q.r.date||data.stat_data.时空.时间!==q.r.time)return null;
  const retry=retryFor(q);if(retry&&retry.nonce!==receipt.attempt)return null;if(retry)retryAttempt=null;return receipt;
 }catch(_){return null;}
}
function settlementContext(){const q=currentRequest();if(!sameTurn(q)||(turn.phase!=='generating'&&!turnComplete(q))||settledReceipt(q))return null;return {fromDate:q.r.fromDate,fromTime:q.r.fromTime,date:q.r.date,time:q.r.time};}
function markSettled(v,receipt){if(v&&receipt&&receipt.scope===chatIdentity()&&receipt.epoch===chatEpoch){v[JUMP_RECEIPT]={key:receipt.key,id:receipt.id,swipe:receipt.swipe,attempt:receipt.attempt};}}
function applyJumpTarget(v,old){
 const s=v?.stat_data,prior=old?.stat_data,a=prior?.时空,b=s?.时空,q=currentRequest();if(!a||!b||!turnComplete(q)||settledReceipt(q))return false;
 // A historical/manual update of an unrelated snapshot must not inherit the current jump.
 const comparable=x=>{const c=jumpClone(x);delete c.$internal;return jumpStable(c);};
 if(a.日期!==q.r.fromDate||a.时间!==q.r.fromTime||comparable(prior)!==comparable(q.old.stat_data))return false;
 const r=q.r,flags=eventFlags(q.old.stat_data),rows=new Map(source().timeline().map(x=>[x[1],x]));
 const ops=Array.isArray(s.本轮操作)?s.本轮操作:[],rejected=[];
 const accepted=new Set(Object.keys(flags.next).filter(k=>flags.next[k]));
 // Resolve conflicts before applying anything. Exclusion and chapter stop win within this turn.
 const restored=new Set(ops.filter(x=>x.类型==='恢复').map(x=>x.事件));
 const excluded=new Set(ops.filter(x=>x.类型==='排除').map(x=>x.事件));
 const stopped=new Set(Object.entries(q.old.stat_data.篇章管理.篇章).filter(([,v])=>v.中止===true).map(([k])=>k));
 const newlyStopped=new Set(ops.filter(op=>op.类型==='更新篇章'&&op.中止===true).map(op=>op.篇章));for(const k of newlyStopped)stopped.add(k);
 const completed=ops.filter(x=>x.类型==='完成'),ordered=[],allowed=new Set();
 let progress=true;while(progress){progress=false;for(const op of completed){if(allowed.has(op.事件))continue;const row=rows.get(op.事件);if(!row)continue;const [,id,pre]=row;
  if(!canSettleAt(row,r.date,r.time)||stopped.has(id.split('-')[0])||excluded.has(id)||(flags.excluded[id]&&!restored.has(id))||pre.some(p=>!accepted.has(p)))continue;
  allowed.add(id);accepted.add(id);ordered.push(op);progress=true;
 }}
 // Restore direct chapter writes; apply restores/exclusions first, then validated completions in dependency order.
 s.篇章管理=jumpClone(q.old.stat_data.篇章管理);
 const other=ops.filter(op=>{if(op.类型==='完成'){if(!allowed.has(op.事件))rejected.push(op.事件);return false;}if(op.类型==='恢复'&&excluded.has(op.事件))return false;return true;}).map(op=>{if(op.类型!=='更新篇章')return op;const {焦点,...rest}=op;if(newlyStopped.has(op.篇章)&&rest.中止===false)delete rest.中止;return rest;});
 s.本轮操作=[...other,...ordered];
 if(rejected.length)win.toastr?.warning?.('跳时已拦截 '+rejected.length+' 项未来或因果未满足的事件结算。');
 if(b.日期!==r.date||b.时间!==r.time)win.toastr?.warning?.('AI 未准确写入目标时点，已校正变量；请核对正文衔接。');
 b.日期=r.date;b.时间=r.time;return {scope:chatIdentity(),epoch:chatEpoch,key:requestKey(q),...replySlot(q),attempt:retryFor(q)?.nonce??null};
}
async function commitJump(date,time,stamp){
 const base=jumpContext();if(base.stamp!==stamp)throw Error('当前剧情已变化，请重新打开跳时窗口');
 const stampCancel=cancelled,plan=planJump(base.old,date,time),guard=()=>stampCancel===cancelled&&!dead&&chatIdentity()===base.scope&&chatEpoch===base.epoch;
 const r={version:1,nonce:nonce(),fromDate:base.old.stat_data.时空.日期,fromTime:base.old.stat_data.时空.时间,date,time};
 const gate=operationGate(),token=gate.acquire('jump');let attempted=false;
 try{
  // Verify current book and source turn before adding a durable user request.
  await resolveWindowBook(guard);
  if(!guard()||!gate.owns(token)||jumpContext(token).stamp!==stamp)throw Error('聊天或剧情已切换，取消跳时');
  attempted=true;await createChatMessages([{role:'user',message:jumpMessage(r),data:{[JUMP_DATA]:r}}],{insert_before:'end',refresh:'affected'});
  if(!guard()||getLastMessageId()!==base.id+1||!readJumpRequest(base.id+1))throw Error('跳时请求未通过楼层核对');
  // Install before triggering as well as in the pre-generation hook, so a direct retry also works.
  if(!await prepareJumpInjection('normal'))throw Error('跳时提示词未能准备');
  if(!guard()||getLastMessageId()!==base.id+1||gate.reason(token))throw Error('聊天或生成状态已变化，取消请求');
  await triggerSlash('/trigger');
  if(!guard())throw Error('跳时已停止或聊天已切换，请核对原聊天。');
  return {count:plan.candidates.length,date,time};
 }catch(e){if(guard())abortTurn();throw Error(String(e?.message||e)+(attempted?'；若末尾已有跳时请求，请直接重试生成或删除该请求，不要重复提交。':''));}
 finally{gate.release(token);}
}
function jumpCalendar(){
 const base=jumpContext(),a=base.old.stat_data.时空;
 const chapters=win.__MOJIN_ORIGIN__?.calendar?.()??Object.entries(source().chapters()).map(([id,c])=>({id,title:c.name,start:c.start,end:c.end,dates:source().timeline().filter(([,key])=>key.startsWith(id+'-')).map(([,key,,span,date])=>({date,precision:span?(span[0].slice(5)==='01-01'&&span[1].slice(5)==='01-01'?'year':'month'):'day'}))}));
 return {stamp:base.stamp,date:a.日期,time:a.时间,chapters};
}

for(const type of ['GENERATION_STOPPED','GENERATION_CANCELLED','CHAT_CHANGED']){
 listen(tavern_events[type],()=>{
   abortTurn();
   if(type==='CHAT_CHANGED'){chatEpoch++;turn=null;}
 });
}
listen(tavern_events.GENERATION_ENDED,()=>finishTurn().catch(e=>{
 win.toastr?.warning?.('跳时结算未完成，请核对当前楼层。');console.warn('[MJU 跳时结算]',e);
}));
listen(tavern_events.GENERATION_AFTER_COMMANDS,async(type,options,dryRun)=>{if(dryRun===true||options?.dryRun===true||options?.dry_run===true||type?.dryRun===true||type?.dry_run===true)return;const scope=chatIdentity(),epoch=chatEpoch;try{await prepareJumpInjection((typeof type==='string'?type:type?.type)??'normal')}catch(e){if(scope===chatIdentity()&&epoch===chatEpoch){abortTurn();win.toastr?.warning?.('跳时参考资料加载失败，请检查世界书后重试。');throw e}}});
function destroy(){if(dead)return;dead=true;abortTurn();for(const stop of stops.splice(0))try{stop()}catch(_){}window.removeEventListener('pagehide',destroy);if(win.__MJU_TIME_JUMP__===controller)delete win.__MJU_TIME_JUMP__;}
const controller=Object.freeze({busy:()=>!!operationGate()?.reason(),jumpCalendar,jumpPreview,commitJump,applyTarget:applyJumpTarget,markSettled,settlementContext,updateToken,holdUpdate,destroy});
win.__MJU_TIME_JUMP__=controller;window.addEventListener('pagehide',destroy,{once:true});win.dispatchEvent(new win.Event('mju-time-jump-ready'));
