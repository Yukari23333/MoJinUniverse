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

 clearJumpInjection();
}
function sameTurn(q,t=turn){
 return !!q&&!!t&&t===turn&&!dead&&t.scope===chatIdentity()&&t.epoch===chatEpoch&&t.key===requestKey(q);
}
function turnComplete(q){
 return sameTurn(q)&&turn.phase==='complete'&&turn.signature===replySignature(q)&&!!replySlot(q);
}
// Capture the reply at the start of the variable update. A later swipe may
// share the same source variables, turn object and jump request.
function updateToken(){
  const q=currentRequest();
  if(!q||!sameTurn(q))return null;
  return {turn,key:requestKey(q),signature:replySignature(q)};
}
function updateMatches(q,old){
  if(!old?.stat_data||!q)return false;
  const comparable=x=>{const c=jumpClone(x);delete c.$internal;return jumpStable(c)};
  return comparable(old.stat_data)===comparable(q.old.stat_data);
}
function selectedData(){
  const id=getLastMessageId(),m=win.SillyTavern?.getContext?.()?.chat?.[id];
  if(id<1||!m||m.is_user||m.is_system)return;
  try{return Mvu.getMvuData({type:'message',message_id:id})}catch{}
}
function retain(v,old,prior=selectedData()){
  const safe=prior?.stat_data?prior:old;
  if(safe?.stat_data)v.stat_data=jumpClone(safe.stat_data);
  return true;
}
function holdUpdate(v,old,owner,finish){
  if(!v?.stat_data||!old?.stat_data)return false;
  const q=currentRequest();
  if(!q&&!owner)return false;
  const slot=q&&replySlot(q),signature=slot&&replySignature(q);
  if(owner&&(!slot||owner.turn!==turn||owner.key!==requestKey(q)||owner.signature!==signature))
    return retain(v,old);
  if(slot&&alreadySettled(q)){
    const live=selectedData();
    // During the first write MVU may still expose the source or a previous swipe result.
    // Once the selected message changes, keep its edits and release the snapshot.
    if(turn.buffer){
      if(!live?.stat_data||updateMatches(q,live)||updateMatches(turn.buffer.before,live))
        return retain(v,old,turn.buffer.after);
      turn.buffer=null;
    }
    return retain(v,old,live);
  }
  if(!q)return false;
  if(!slot||!sameTurn(q)||turn.phase==='cancelled'||!updateMatches(q,old))return retain(v,old);
  if(turnComplete(q))return false;
  if(turn.phase==='generating'&&!turn.pending)
    turn.pending={v:jumpClone(v),old:jumpClone(old),signature,finish};
  return retain(v,old);
}
async function finishTurn(){
 const t=turn,q=currentRequest();
 clearJumpInjection();
 if(!t||t.phase!=='generating')return;
 const slot=q&&replySlot(q);
 if(!sameTurn(q,t)||!slot||!String(win.SillyTavern.getContext().chat[slot.id]?.mes??'').trim()){
   abortTurn();return;
 }
 const body=String(win.SillyTavern.getContext().chat[slot.id].mes).split('<UpdateVariable')[0];
 const record=body.match(/<世界演化>([\s\S]*?)<\/世界演化>/);
 if(!record||!record[1].trim().startsWith(q.r.fromDate+' '+q.r.fromTime+'→'+q.r.date+' '+q.r.time)){
   abortTurn();win.toastr?.warning?.('世界演化记录不完整或起止时间不符，未推进时间，请重新生成。');return;
 }
 t.batch=jumpBatches(record[1],t.review);
 t.phase='complete';t.signature=replySignature(q);
 const pending=t.pending;t.pending=null;
 if(!pending||pending.signature!==t.signature||alreadySettled(q))return;
 const opts={type:'message',message_id:slot.id};
 const live=Mvu.getMvuData(opts);
 if(!updateMatches(q,live)||typeof Mvu.replaceMvuData!=='function'){
   win.toastr?.warning?.('跳时楼层已变化或无法写入，已保留现有变量，请核对后重试。');return;
 }
 const {v,old,finish}=pending;
 if(!finish(v,old)||!sameTurn(currentRequest(),t)||!turnComplete(q))return;
 await Mvu.replaceMvuData({...live,stat_data:v.stat_data},opts);
 if(sameTurn(currentRequest(),t)&&turnComplete(q))await win.__MJU_DATE_WINDOW__?.sync?.(v.stat_data);
}
let jumpInjection=null,jumpActive=null;
const jumpClone=x=>JSON.parse(JSON.stringify(x));
const jumpStable=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
const JUMP_DATA='MJU时间跳转';
const operationGate=()=>win.__MJU_EVENT_STATE__?.operationGate;
const assertIdle=(own=null)=>{const gate=operationGate();if(!gate)throw Error('运行状态尚未就绪，请刷新后再试');gate.assertIdle(own);};
const nonce=()=>win.crypto?.randomUUID?.()??(Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
function actionMessage(type,body){
  return '<MJUAction type="'+type+'">\n'+body+'\n</MJUAction>';
}
const jumpMessage=r=>actionMessage("jump",jumpBody(r));
const jumpBody=r=>'【跳时】'+r.fromDate+' '+r.fromTime+' → '+r.date+' '+r.time+'。仅记录期间世界演化，停在目标时刻。';
// Tavern Helper binds Mvu per script frame. The map and plot scripts waiting
// for it does not initialize this frame when it starts before the MVU loader.
if(typeof waitGlobalInitialized==='function'){
  waitGlobalInitialized('Mvu').then(()=>{
    if(!dead)win.dispatchEvent(new win.Event('mju-time-jump-ready'));
  }).catch(()=>{if(!dead)console.warn('[MJU 时序演算] 变量系统初始化未完成')});
}
function jumpContext(own=null,travel=false){
  const scope=chatIdentity(),c=win.SillyTavern?.getContext?.()??{};
  if(dead||!source())throw Error('剧情脚本尚未连接，请检查「剧情窗口」是否启用。');
  if(!scope||!getVariables({type:'chat'})?.MoJin建档?.ready)throw Error('请先在当前聊天完成建档。');
  if(win.__MOJIN_FLOOR_UI__?.history?.())throw Error('正在查看历史楼层，请先回到最新回复。');
  assertIdle(own);
  if(typeof Mvu==='undefined'||typeof Mvu?.getMvuData!=='function')
    throw Error('时序演算尚未连接变量系统，请检查 MVU 脚本是否已加载。');
  if(typeof createChatMessages!=='function'||typeof triggerSlash!=='function'||(!travel&&typeof injectPrompts!=='function'))
    throw Error('酒馆助手的消息接口未就绪，请检查酒馆助手是否已启用。');
  const id=getLastMessageId(),m=c.chat?.[id];
  if(!Number.isSafeInteger(id)||id<1||!m||m.is_user||m.is_system)
    throw Error('最新楼层还没有剧情回复。若已有行动消息，请重试生成，不要重复提交。');
  const old=jumpClone(Mvu.getMvuData({type:'message',message_id:id})??{});
  if(!validator.safeParse(old.stat_data).success||!old.stat_data?.主角||!old.stat_data?.篇章管理?.篇章)
    throw Error('第 '+id+' 楼缺少有效的游戏变量，请检查该楼层的变量记录。');
  if(jumpStable(state())!==jumpStable(old.stat_data))throw Error('最新楼层变量与当前状态不一致，请刷新后再试');
  if(old.stat_data.本轮操作?.length)throw Error('第 '+id+' 楼仍有未结算的本轮操作，请检查变量更新结果。');
  const stamp=jumpStable([scope,chatEpoch,id,m.swipe_id??0,m.mes??'',old.stat_data]);
  return {scope,epoch:chatEpoch,id,old,stamp};
}
// Keep the target day visible to the narrative but distinguish it from the elapsed interval.
// With no reliable minute, only the end of the reference interval is a safe cutoff.
// Seeing an event on today's calendar does not confirm its outcome.
function canSettleAt([at,,,span], date, time) {
  const to = date + ' ' + time;
  return !span && at.endsWith(' 23:59') ? at < to : at <= to;
}
function planJump(old,date,time){
 if(typeof date!=='string'||typeof time!=='string'||date>'9999-12-29')throw Error('请选择有效的目标日期与时间');
 const s=old.stat_data,from=s.时空.日期+' '+s.时空.时间,to=date+' '+time;
 const target=jumpClone(s);target.时空.日期=date;target.时空.时间=time;
 if(!validator.safeParse(target).success)throw Error('请选择有效的目标日期与时间');
 if(to<=from)throw Error('目标时点必须晚于当前时点');
 const flags=eventFlags(s),lines=s.篇章管理.篇章;
 // A reference time is only a selection criterion, never proof that an event occurred.
 const all=source().timeline(),byId=new Map(all.map(x=>[x[1],x]));
 const reached=([at,, ,span,key])=>span?span[0]<=date:key<=date;
 const eligible=row=>!flags.next[row[1]]&&reached(row);
 const selected=new Map();
 const add=(row,reason)=>{if(!row||!reached(row))return;const id=row[1];if(!selected.has(id))selected.set(id,{row,reasons:new Set()});selected.get(id).reasons.add(reason);};
 for(const row of all){const [at,id,,span,key]=row;
  if(!eligible(row)){

     continue;
   }
  const inside=span?span[1]+' 00:00'>from:(at.endsWith(' 23:59')?key>=s.时空.日期:at>=from);
  if(inside)add(row,canSettleAt(row,date,time)?'区间':'到达时点后参考');

 }
 const seen=new Set();function dependencies(row){if(!row||seen.has(row[1]))return;seen.add(row[1]);for(const pre of row[2]){const item=byId.get(pre);if(item&&reached(item)){add(item,'前置');dependencies(item);}}}
 for(const {row} of [...selected.values()])dependencies(row);
 const candidates=Array.from(selected.values()).map(({row:[at,id,pre,span,key],reasons})=>({id,at,pre,span,key,reasons:[...reasons],settle:canSettleAt([at,id,pre,span,key],date,time),tracked:false,done:!!flags.next[id],blocked:!!flags.blocked[id],excluded:!!flags.excluded[id],stopped:lines[id.split('-')[0]]?.中止===true,preStatus:pre.map(p=>p+(flags.next[p]?'（已完成）':flags.blocked[p]?'（受阻）':'（未确认）'))}));
 const meta=source().chapters();
 const chapters=Object.entries(win.__MJU_EVENT_STATE__.chapterStates(target))
   .filter(([,state])=>state==='进行中').map(([k])=>meta[k]?.name||lines[k]?.名称||k);
 return {candidates,chapters};
}
function jumpPreview(date,time,stamp){
 const base=jumpContext();if(stamp!==undefined&&stamp!==base.stamp)throw Error('当前剧情已变化，请重新打开跳时窗口');
 const plan=planJump(base.old,date,time);
 return {stamp:base.stamp,count:plan.candidates.filter(x=>x.reasons.includes('区间')&&!x.excluded&&!x.stopped&&!x.done).length,related:plan.candidates.filter(x=>!x.reasons.includes('区间')&&x.settle&&!x.done&&!x.blocked&&!x.stopped).length,upcoming:plan.candidates.filter(x=>!x.settle&&!x.done&&!x.stopped&&!x.blocked).length,chapters:plan.chapters};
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
// Interpret only the fixed condition vocabulary of the date book. Never run
// arbitrary template code. An unknown condition hides both branches.
function jumpCondition(test,facts,flags){
  let expr=test.replace(/__window\.facts\.(affected|done|original)\('([A-Z]{3}-\d{6}-[A-Z])'\)/g,
    (_,name,id)=>facts[name]?.(id)?'1':'0')
    .replace(/__window\.facts\.(met|home|joined|rescued|cat)\b/g,(_,key)=>facts[key]?'1':'0')
    .replace(/__window\.(pending|completed)\['([A-Z]{3}-\d{6}-[A-Z])'\]/g,
      (_,key,id)=>key==='pending'?(!flags.next[id]&&!flags.blocked[id]?'1':'0'):(flags.next[id]?'1':'0'))
    .replace(/blocked\('([A-Z]{3}-\d{6}-[A-Z])'\)|\(__mjuEvent\.blocked\|\|\{\}\)\['([A-Z]{3}-\d{6}-[A-Z])'\]/g,
      (_,a,b)=>flags.blocked[a||b]?'1':'0').replace(/\s/g,'');
  if(expr.length>300||/[^01!&|()]/.test(expr))return null;
  for(let i=0;i<24;i++){
    const next=expr.replace(/\(([01])\)/g,'$1').replace(/!([01])/g,(_,x)=>x==='1'?'0':'1')
      .replace(/(?<!!)([01])&&([01])/g,(_,a,b)=>a==='1'&&b==='1'?'1':'0')
      .replace(/(?<!!)(?<!&)([01])\|\|([01])(?!&)/g,(_,a,b)=>a==='1'||b==='1'?'1':'0');
    if(next===expr)break;expr=next;
  }
  return expr==='1'?true:expr==='0'?false:null;
}
function jumpDetails(rows,s,reference=false){
  const facts=source().facts(s),flags=reference?{...eventFlags(s),blocked:{}}:eventFlags(s),found=new Map();
  const plain=t=>!/[<>{}]/.test(t)&&!t.includes('%>')&&!t.includes('__window');
  for(const entry of rows){
    if(!/^\[\d{6}\]/.test(windowLabel(entry)))continue;
    const stack=[];
    let item=null,body=false;
    for(const line of String(entry.content??'').split('\n')){
      const h=/^\s*- 事件: ([A-Z]{3}-\d{6}-[A-Z]) · ([^"\n]+)\s*$/.exec(line);
      if(h){
        item={title:plain(h[2])?h[2]:'',details:[]};body=false;
        if(!found.has(h[1]))found.set(h[1],item);
        continue;
      }
      if(line.includes('<%')){
        const cond=/^<% if \((.+)\) \{ %>$/.exec(line);
        if(cond){
          const eventGate=reference&&cond[1].startsWith("(__window.pending[")&&cond[1].includes('&& !(');
          stack.push(eventGate||jumpCondition(cond[1],facts,flags));
        }
        else if(line==='<% } else { %>'){
          const branch=stack.pop();stack.push(typeof branch==='boolean'?!branch:null);
        }else if(line==='<% } %>')stack.pop();
        else if(item){body=false;item=null}
        continue;
      }
      if(!item)continue;
      if(/^\s*内容:\s*$/.test(line)){body=true;continue}
      if(!/^\s{4,}- /.test(line)){item=null;body=false;continue}
      if(body&&stack.every(x=>x===true)&&plain(line))item.details.push(line.trim().slice(2));
    }
  }
  return found;
}
function jumpBatches(record,review){
 const lists={已完成篇章:new Set(),已完成事件:new Set(),已排除事件:new Set()};
 const exceptions=new Set();
 for(const raw of record.split(/\r?\n/)){
  const line=raw.trim(),m=/^(已完成篇章|已完成事件|已排除事件)\s*[:：](.*)$/.exec(line);
  if(m){
   for(const id of m[2].split(/[、,，\s]+/))if(id)lists[m[1]].add(id);
   continue;
  }
  if(/^(偏|替|延|疑|阻|偏离|替代|延期|未定|受阻)[\s：:]/.test(line)){
   const id=line.match(/[A-Z]{3}-\d{6}-[A-Z]/)?.[0];
   if(id)exceptions.add(id);
  }
 }
 return {...lists,exceptions,due:new Set(review.可结算编号),chapters:new Set(review.可整章候选)};
}
function jumpReferences(rows,candidates,request){
 const s=request.old.stat_data,found=jumpDetails(rows,s),changes=Object.entries(s.世界线变动??{});
 const timeline=source().timeline(),rank=new Map(timeline.map(([,id],i)=>[id,i]));
 const start=x=>x.span?x.span[0]:x.key;
 const ordered=[...candidates].sort((a,b)=>start(a).localeCompare(start(b))||rank.get(a.id)-rank.get(b.id));
 const lines=[],ids=[];
 let original;
 for(const x of ordered){
  // A target-day event after arrival has no role in settling the elapsed interval.
  if(!x.settle&&!x.done&&!x.excluded)continue;
  let item=found.get(x.id);
  const time=x.span?x.span.join(' 至 '):x.at.endsWith(' 23:59')?x.key:x.at;
  const eligible=x.reasons.includes('区间')&&x.settle&&!x.done&&!x.stopped&&!x.excluded;
  if(eligible){
   ids.push(x.id);
   if(x.blocked||changes.some(([,v])=>v.适用范围?.includes(x.id))){
    original??=jumpDetails(rows,s,true);
    const ref=original.get(x.id);
    if(ref?.details.length)item={...ref,details:['原作参考，非本局事实',...ref.details]};
   }
  }
  const state=x.done?'已完成':x.excluded?'已排除':x.stopped?'篇章中止':eligible?(x.blocked?'可推演·原路线受阻':'可推演'):'仅参考';
  const related=changes.filter(([,v])=>v.来源===x.id||v.适用范围?.includes(x.id))
   .map(([k,v])=>[k,v.事实,v.持续约束].filter(Boolean).join(' '));
  lines.push([time,x.id,state,item?.title,x.preStatus.length?'前置 '+x.preStatus.join(','):'',
   ...(item?.details??[]),...related].filter(Boolean).join('｜'));
 }
 const due=new Set(ids),flags=eventFlags(s),groups=new Map();
 for(const [,id] of timeline){
  const k=id.split('-')[0];
  if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(id);
 }
 const affected=new Set(changes.flatMap(([,v])=>[...(v.适用范围||[]),...(v.替代完成||v.持续约束?[v.来源]:[])]));
 const chapters=[];
 for(const [k,all] of groups){
  if(all.some(id=>due.has(id))&&all.every(id=>(flags.next[id]||due.has(id))&&!flags.blocked[id]&&!affected.has(id)))chapters.push(k);
 }
 return {text:lines.join('\n'),review:{可结算编号:ids,可整章候选:chapters}};
}
function jumpPrompt({r},refs){
 return `【按钮跳时专用】本轮停用普通叙事、排版和遭遇要求。正文只输出一个下列记录，仅当本轮同时收到「跳时结算」更新指令时，在记录末尾另附一个 UpdateVariable，否则只输出记录。不要续写抵达场景、对白、总结或推理。
<世界演化>
${r.fromDate} ${r.fromTime}→${r.date} ${r.time}
已完成篇章：篇章码、篇章码
已完成事件：完整编号、完整编号
已排除事件：完整编号、完整编号
偏/替 完整编号 原因→实际结果
新 主体和结果
人 固定姓名 变动字段=终值
线 W编号或来源 事实→持续影响及涉及编号
知 主角获知途径和内容
</世界演化>
按时间推演，输出按结果合并。可整章候选：${refs.review.可整章候选.join('、')||'无'}。仅当前置成立、全部剩余事件正常完成且无排除、中止、偏离或前提受阻时写篇章码，省略其下所有编号。其他正常完成和确定排除各合为一行，不写经过。三行均用顿号分隔，空行省略。每个编号只列一次。
仅例外逐行写短句，首字择一。过程变化但原结果成立用偏，换途径达成核心结果用替，明确到期未达成（含推迟）列已排除事件，衍生用新。时间不同于原作且有必要才标注，保持原精度。只记需入档的变化，核对已有及重要原作人物的升学、任职、迁居、离场、能力和关系，按本局依据合并终值，不凭时间流逝批量建档。线只记影响后续推演的事实。关系写方向，定位写时点。知行仅列主角确知内容与来源，其余默认幕后。无变化只留区间。
主角不主动干预，不代选、不自动移动。按本局事实、人物目标与认知逐件推演所有可推演项及相关人物和势力。遵循原作惯性，到期无法确认且无相反事实时默认按原作发生，列入完成清单。受阻项的原作经过仅供参考，不连带排除后续。本局已确认的事实优先于原作惯性。关键条件已被破坏时，不凭空补造替代条件；有本局依据且能靠其他途径达成核心结果才记替代完成，否则到期排除。替代完成写替。前项结果立即用于后项，既有变动只影响有关因果。仅参考项不补演、不提前完成，零点不演目标日。不得把资料、推测当事实。
时间｜编号｜状态｜原作与本局依据
${refs.text||'无相关原作事件'}`;
}
async function prepareJumpInjection(type){
 if(dead||!chatIdentity()){clearJumpInjection();return false;}
 // Do not install narrative prompts for independent variable analysis or quiet/impersonation generations.
 if(typeof Mvu!=='undefined'&&Mvu.isDuringExtraAnalysis?.())return false;
 if(!['normal','regenerate','swipe'].includes(type)){clearJumpInjection();return false;}
 const scope=chatIdentity(),epoch=chatEpoch,last=getLastMessageId(),c=win.SillyTavern?.getContext?.()??{};
 const id=c.chat?.[last]?.is_user?last:(['regenerate','swipe'].includes(type)?last-1:-1);
 const request=readJumpRequest(id);if(!request){clearJumpInjection();return false;}
 if(jumpInjection&&jumpActive?.scope===scope&&jumpActive.epoch===epoch&&jumpActive.id===id&&jumpStable(jumpActive.r)===jumpStable(request.r))return true;
 clearJumpInjection();
 const ticket=preparation;
 const guard=()=>ticket===preparation&&!dead&&chatIdentity()===scope&&chatEpoch===epoch&&jumpStable(readJumpRequest(id)?.r)===jumpStable(request.r)&&[id,id+1].includes(getLastMessageId());
 let rows;try{({rows}=await resolveWindowBook(guard))}catch(e){if(!guard())return false;throw e}if(!guard())return false;
 const plan=planJump(request.old,request.r.date,request.r.time);
 const refs=jumpReferences(rows,plan.candidates,request),content=jumpPrompt(request,refs);
 if(!guard())return false;
 turn={scope,epoch,review:refs.review,key:requestKey(request),phase:'generating',pending:null};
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
function replySignature(q){const slot=replySlot(q),m=slot&&(win.SillyTavern?.getContext?.()?.chat?.[slot.id]);return slot?jumpStable([slot.swipe,String(m?.mes??'')
 .replace(/\s*<StatusPlaceHolderImpl\s*\/>\s*$/i,'')
 .replace(/(<\/世界演化>)\s*<UpdateVariable>\s*<Analyze>[\s\S]*?<\/UpdateVariable>\s*$/,'$1').trimEnd()]):null;}
function alreadySettled(q){return turnComplete(q)&&turn.settled===true}
function markSettled(v,token){
  const q=currentRequest();
  if(!v?.stat_data||token!==turn||!turnComplete(q)||turn.settled)return;
  turn.settled=true;
  const before=selectedData()?.stat_data;
  turn.buffer={before:before?{old:{stat_data:jumpClone(before)}}:null,after:{stat_data:jumpClone(v.stat_data)}};
}
function settlementContext(){const q=currentRequest();if(!sameTurn(q)||(turn.phase!=='generating'&&!turnComplete(q))||alreadySettled(q))return null;return {fromDate:q.r.fromDate,fromTime:q.r.fromTime,date:q.r.date,time:q.r.time,...(turn.phase==="complete"||typeof Mvu!=="undefined"&&Mvu.isDuringExtraAnalysis?.()?jumpClone(turn.review):{})};}

function applyJumpTarget(v,old){
 const s=v?.stat_data,prior=old?.stat_data,a=prior?.时空,b=s?.时空,q=currentRequest();if(!a||!b||!turnComplete(q)||alreadySettled(q))return false;
 // A historical/manual update of an unrelated snapshot must not inherit the current jump.
 const comparable=x=>{const c=jumpClone(x);delete c.$internal;return jumpStable(c);};
 if(a.日期!==q.r.fromDate||a.时间!==q.r.fromTime||comparable(prior)!==comparable(q.old.stat_data))return false;
 const r=q.r;
 // The common plot reducer validates operations after the target time is restored.
 s.篇章管理=jumpClone(q.old.stat_data.篇章管理);
 s.本轮操作=(s.本轮操作??[]).map(op=>{
   if(op.类型!=='更新篇章')return op;
   const {焦点,...rest}=op;return rest;
 });
 if(b.日期!==r.date||b.时间!==r.time)win.toastr?.warning?.('AI 未准确写入目标时点，已校正变量；请核对演化记录。');
 b.日期=r.date;b.时间=r.time;return turn;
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
const TRIP_SITES=new Set([0,1,2,3,4,5,6,7,8,9,10,11,12,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,152,153,155,156,157,158,160,161,162,164,165,166,167,169,171,172,173,174,175,176,177,179,181,182,184,185,186,188,189,190,192,193,194,195,197,198,200,202,203,204,205,206,209,210,211,212,213,214,215,216,217,218,219,221,222,223,225,226,227,230,231,232,233,234,235,236,238,239,240,241,242,243,244,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,277,278,279,280,281,282,283,284,285,286,288,289,290,291,292,293,294,295,296,297,298,299,300,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,322,323,324,325,326,327,328,329,330,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,361,362,363,364,365,367,368,369,370,371,372,373,374,376,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,501,503,504,506,507,508,512,513,514,515,516,517,518,520,521,522,524,525,526,530,531,532,533,534,537,539,540,541,542,550,551,552,553,555,556,557,558,559,560,561,562,563,564,565,566]);
// The map, worldbook prompt and travel requests share the same exact names.
// Search topics are intentionally absent. They can suggest several stores.
function mapLabel(zone,name){
  const prefix='第'+zone+'学区';
  return name.includes(prefix)?name:prefix+'·'+name;
}
function placeResolver(rows){
  const key=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\s’‘']/g,'')
    .replace(/[·・,/>—–→、|\\-]+/g,'-').replace(/^-|-$/g,'');
  const districts=new Map();
  for(let n=1;n<=23;n++){
    const zh=(n<10?'':n>=20?'二十':'十')+(n%10?'零一二三四五六七八九'[n%10]:'');
    for(const v of [String(n),zh])districts.set(v,n);
  }
  const names=new Map(),aliases=new Map();
  function put(index,label,row){
    const k=key(label);
    if(!k)return;
    if(!index.has(k))index.set(k,new Set());
    index.get(k).add(row);
  }
  for(const row of rows){
    put(names,row[2],row);
    for(const alias of row.slice(3))put(aliases,alias,row);
    const branch=row[2].replace(/（第\d+学区(?:分)?店）$/,'');
    if(branch!==row[2])put(aliases,branch,row);
  }
  // Match a bounded chain of location details, separated or joined.
  const detail=/^(?:(?:地下)?[0-9一二三四五六七八九十两]+(?:楼|层|f)|(?:初|高)?[0-9一二三四五六七八九十]+(?:年级)?(?:[0-9一二三四五六七八九十]+班)?教室|[a-z]?\d+号?(?:房间|教室|病房|室|房|桌|座)|教室|走廊|楼道|门口|校门口?|正门|大厅|办公室|病房|房间|楼下|内部|室内|室外|入口|出口|露天座位?|露天区|靠窗座位?|座位|内|里)-?/;
  function detailsOnly(s){
    for(let i=0;s&&i<12;i++){
      const token=detail.exec(s);
      if(!token)return false;
      s=s.slice(token[0].length);
    }
    return !s;
  }
  function parse(value){
    const raw=key(value);
    const q=names.has(raw)?raw:raw.replace(/^(?:日本-?)?学园都市-?/,'');
    const m=q.match(/^第?([0-9一二三四五六七八九十]+)学区[-的]?/);
    const zone=m?districts.get(m[1]):null;
    if(m&&!zone)return {};
    const body=m?q.slice(m[0].length):q;
    const parts=body.split('-');
    if(parts.slice(1).some(v=>/^第?[0-9一二三四五六七八九十]+学区/.test(v)))return {zone};
    function lookup(k){
      for(const index of [names,aliases]){
        const found=[...(index.get(k)||[])].filter(r=>!zone||r[1]===zone);
        if(found.length)return found.length===1?found[0]:null;
      }
    }
    function match(text){
      for(const k of new Set([text,text.replaceAll('-',''),text.replace(/(?:店)?[内里]$/,'')])){
        if(!k)continue;
        const row=lookup(k)??(zone?lookup('第'+zone+'学区'+k):undefined);
        if(row!==undefined)return row;
      }
    }
    // Prefer separately mapped sub-sites over their parent building.
    let row=lookup(q)??match(body);
    if(row)return {row,zone:row[1]};
    if(!body||parts.length>12)return {zone};
    function site(text){
      const direct=match(text);
      if(direct!==undefined)return direct;
      const path=text.replace(/^学舍之园-/, '')
      .replace(/^(?:私立)?常盘台中学-?(钟楼|泳池)/,'常盘台$1')
      .replace(/^私立常盘台中学/,'常盘台中学')
      .replace(/^常盘台学生宿舍-?(校内|校外)/,'常盘台学生宿舍($1)');
      if(path!==text)return match(path);
      // A street prefix may precede a full site name, never a guessed branch.
      if(zone&&/^[^-]+(?:街|路|道|巷)-/.test(text)){
        const child=text.slice(text.indexOf('-')+1);
        if(names.has(child))return lookup(child);
      }
    }
    row=site(body);
    if(row)return {row,zone:row[1]};
    // Longest named site first, even if the name itself ends in 正门 or 入口.
    for(let i=body.length-1;i>=Math.max(1,body.length-64);i--){
      if(body[i-1]==='-'||!detailsOnly(body.slice(i).replace(/^-/ ,'')))continue;
      row=site(body.slice(0,i));
      if(row)return {row,zone:row[1]};
    }
    return {zone};
  }
  const resolve=value=>parse(value).row??null;
  resolve.district=value=>parse(value).zone??null;
  resolve.references=value=>{
    const {row,zone}=parse(value);
    if(!zone)return '';
    const examples=rows.filter(r=>r[1]===zone&&r!==row).slice(0,16).map(r=>r[2]);
    return '第'+zone+'学区地图名称示例（仅供拼写核对，不代表附近或已到达）：'+examples.join('、');
  };
  return resolve;
}
const travelPlace=placeResolver([[0,7,"没有窗户的大楼","无窗大楼","The windowless building"],[1,7,"常盘台中学","常盘台","Tokiwadai Middle School","私立常盘台中学初一3班教室"],[2,17,"铁路调车场","Switchyard","铁路货场"],[3,23,"恩底弥翁太空电梯","恩底弥翁","太空电梯"],[4,1,"统括理事会办公室","统括理事会事务所"],[5,3,"国际会议场"],[6,6,"第6学区游乐园","游乐园"],[7,15,"电视台区域"],[8,23,"学园都市国际机场"],[9,23,"树状图设计者信息接收中心","雷达站","雷达","树形图设计者信息收发中心"],[10,3,"北大门（第二大门）","北大门","第二大门","埼玉方向"],[11,11,"东大门（第三大门）","东大门","第三大门","新宿方向"],[12,2,"南大门（第一大门）","南大门","第一大门","南门","横滨方向"],[14,21,"水库大坝","湖","湖口","水坝","水库","大坝"],[15,7,"上条当麻的宿舍","上条宿舍","Kamijo’s student dorm"],[16,7,"M高中","上条当麻的高中","Kamijo’s highschool","M高中高一7班教室"],[17,7,"冥土追魂的医院","冥土追魂","Frogfaced doctor’s hospital","第7区大学医院","第7学区大学医院"],[18,7,"三泽塾","Misawa cramming school"],[19,7,"常盘台学生宿舍（校外）","常盘台女生宿舍","常盘台校外宿舍","Tokiwadai Female Dormitory","常盘台208室"],[20,18,"雾秋女子学院","雾丘","雾秋","Kirigaoka Girls’ School","霧ヶ丘女学院","雾丘女子学院"],[21,18,"长点上机学园","长点上机","Nagatenjouki Academy"],[22,23,"第23学区终点站","23rd district terminal station"],[23,23,"铁身航空技术研究所附属实验机场","Experimental airport","实验机场"],[24,5,"第三资源再生处理设施","The 3rd resource renewal center","第三资源再生处理中心（暂译）","第三资源再生处理中心"],[25,10,"特例能力者多重调整技术研究所","Site for special case ESPers","特殊事例能力者相关设施（暂译）","特例能力者相关设施"],[26,7,"LH中高一贯学校"],[27,7,"学舍之园"],[28,7,"栅川中学","栅川中学初一3班教室"],[29,13,"博览百科"],[30,22,"超级度假胜地安泰泉","安泰泉"],[31,7,"第七迷雾","Seventh Mist"],[32,7,"风纪委员第177支部","177支部","风纪委员177支部","风纪委员第117支部","117支部","第一七七支部","风纪委员一七七支部","#360"],[33,15,"类钻","Dianoid","芙兰达","芙兰达的住所","芙兰达住所","类钻高层公寓","#301"],[34,10,"少年感化院","少年院"],[35,10,"特殊犯罪者成人矫正所","矫正所"],[36,7,"常盘台学生宿舍（校内）","常盘台校内宿舍"],[37,2,"风纪委员训练场"],[38,3,"国际展览馆","国际展示大厅"],[39,3,"植物性乙醇燃料自动生产工厂"],[40,4,"冷冻仓库"],[41,5,"西部山站"],[42,5,"计算机病毒保管中心"],[43,7,"二日站"],[44,7,"七福神商店街"],[45,7,"警备员中央执勤处","第7学区警备员总部"],[46,7,"Julian 家庭餐厅"],[47,7,"Joseph’s 家庭餐厅（第7学区店）","joseph’s 家庭餐厅","Joseph’s家庭餐厅"],[48,7,"水穗机构·病理解析研究所"],[49,7,"S制药公司脑神经应用分析所"],[50,7,"一方通行的宿舍"],[51,7,"自动巴士检查场","巴士整备场"],[52,7,"第7学区中央集线变电装置","中央集线变电装置","第7学区中央变电站"],[53,7,"第7学区水道局"],[54,7,"第7学区地下商业中心","第7学区地下购物中心","第七学区地下街","第7学区地下街","第七学区地下商业中心"],[55,7,"樋口制药·第七药学研究中心"],[56,8,"教职员老街鲷鱼烧摊","老字号鲷鱼烧摊","老字号鲷鱼烧店"],[57,10,"原子力实验设施"],[58,11,"仓库街","自动化仓库"],[59,12,"大金字塔方向区域"],[60,12,"巨石文化区域"],[61,13,"罗汉柏园","翌桧园（あすなろ園）"],[62,14,"秘密花园 Mimosa"],[63,15,"救急医院"],[64,16,"Bulweiser Icicle 剧院"],[65,17,"特别拘留所"],[66,17,"STUDY 第一实验室"],[67,18,"素粒子工学研究所","基础粒子工学研究所","基本粒子工程研究所"],[68,20,"学园都市运动协会总部"],[69,20,"新色见中学"],[70,20,"品雨大学附属DNA图谱解析实验室"],[71,21,"天文台"],[72,21,"自然公园"],[73,21,"第五救命救急中心"],[74,22,"第22学区地下街","地下街"],[75,23,"婚后航空试飞设施","婚后航空飞行场","婚后航空专用跑道","婚后航空试飞跑道"],[76,23,"卫生管理中心"],[77,23,"推进系统研究所"],[78,7,"私立枝垂樱学园"],[79,7,"LE CINQ法式碳酸饮料店（第7学区分店）","LE CINQ法式碳酸饮料店","LE CINQ"],[80,7,"风纪委员第003支部"],[81,7,"常盘台钟楼"],[82,15,"类钻·休闲娱乐区"],[83,15,"轨道电视台"],[84,15,"类钻·云雀餐厅","云雀餐厅"],[85,22,"第22学区·地下第三层","第22学区地下三层","B3","地下第3层"],[86,22,"地下第三层自然公园"],[87,15,"类钻车站"],[88,3,"北部连接终端","外部连接终端"],[89,12,"东部连接终端","外部连接终端"],[90,2,"南部连接终端","外部连接终端"],[91,13,"西部连接终端","外部连接终端"],[92,21,"气象台"],[93,23,"粒子加速装置控制设施","环状粒子加速器呼啦圈","呼啦圈","环城粒子加速器"],[94,22,"风力发电场","风车","风电","风机","发电站","风力发电站","风力发电机","风车群","风电场","風力発電所"],[95,20,"综合体育场","运动场","田径场","足球场"],[96,2,"车辆试验场","赛车场","测试环道"],[97,7,"只山大学植物园","只山大学","玻璃温室"],[98,12,"五重塔","木塔","佛塔"],[99,5,"大学街图书馆","大学图书馆","图书馆"],[100,9,"工艺美术馆","美术馆","艺术馆"],[101,4,"世界美食街","世界料理街","美食街"],[102,8,"教职员住宅","教职工住宅"],[103,10,"学园都市公墓","学园都市墓地","公墓","墓地塔"],[104,11,"陆路货运中心","装卸场","货场","多层运输通道"],[105,13,"初等学校","小学","初等学校"],[106,14,"留学生宿舍","留学生居住区"],[107,16,"综合购物中心","购物中心","商场"],[108,17,"自动化工厂","无人化工厂","自动化工厂"],[109,19,"第19学区旧式商业街","旧式商业街","旧商业街","老街"],[110,5,"北口步行平台","学研北站北口"],[111,5,"影城前步行街"],[112,5,"北部通学站口","学研北站南口"],[113,10,"悠悠桥"],[114,7,"学都中央站前购物广场","站前购物广场"],[115,7,"梅丘寿司（第7学区分店）","梅丘寿司"],[116,7,"学都中央站街机游戏厅","街机游戏厅"],[117,7,"东江奶茶（第7学区分店）","东江奶茶"],[118,7,"Crepe Rablm可丽饼店（第7学区分店）","Crepe Rablm可丽饼店","Crepe Rablm","可丽饼摊"],[119,7,"站前商圈巴士站","商圈巴士站"],[120,7,"McRonalds快餐店（第7学区分店）","McRonalds快餐店","McRonalds"],[121,7,"宿舍街便利店"],[122,7,"M高中放学路口","放学路口"],[123,7,"住宅街街心小公园","街心小公园"],[124,7,"学舍之园正门","人行通道","人行门 1","学舍之园南门"],[125,7,"学舍之园湖畔长椅","庭园长椅"],[126,7,"通学路自动贩卖机","路旁自动贩卖机"],[127,7,"111号路人行天桥入口","人行天桥入口"],[128,7,"主河南岸散步道","沿河散步道"],[129,7,"河湾长椅","河畔长椅"],[130,7,"冥土追魂医院急诊入口","急诊入口"],[131,7,"第177支部巴士站","支部附近巴士站"],[133,3,"国际展览馆接待酒店","会展接待酒店"],[134,6,"游乐园入口广场"],[135,11,"东门货车检查点"],[136,11,"货运集散场"],[137,15,"类钻步行广场"],[138,15,"传媒街演播厅"],[139,21,"坝区巡检入口"],[140,21,"天文台山脚站"],[141,22,"第22学区地面主入口","巨大地面入口","地下街站","地下街地面入口","第22学区主入口","巨大入口"],[142,22,"地下第三层换乘厅"],[143,23,"国际机场航站楼"],[144,23,"机场巴士站"],[145,23,"实验机场机库"],[146,23,"太空电梯访客入口"],[147,1,"市民办事大厅"],[148,1,"城市档案馆"],[149,1,"行政区接驳站"],[152,2,"训练生宿舍"],[153,2,"训练场医务室"],[155,2,"试车整备库"],[156,2,"训练区班车站"],[157,3,"北门迎宾车站"],[158,3,"多语种访客中心"],[160,3,"酒店接送区"],[161,4,"温室栽培中心"],[162,4,"食品检验所"],[164,4,"冷链装卸区"],[165,4,"Crepe Rablm可丽饼店（第4学区分店）","夜市小吃摊","Crepe Rablm可丽饼店","Crepe Rablm"],[166,4,"料理实习教室"],[167,5,"大学街学生公寓","大学生公寓"],[169,5,"跨校讲堂"],[171,6,"游乐园接驳站","游乐园巴士站"],[172,6,"游客服务处"],[173,6,"摩天轮"],[174,6,"水上游乐场"],[175,6,"花车巡游起点"],[176,6,"纪念品小屋"],[177,8,"第8学区教师公寓","教师公寓"],[179,8,"教职员社区诊所","社区诊所"],[181,8,"教职员研修室"],[182,9,"造型艺术教室"],[184,9,"第9学区陶艺烧制工坊","陶艺烧制工坊"],[185,9,"学生作品市集"],[186,9,"美术生宿舍"],[188,10,"南部通勤站","南门通勤站"],[189,10,"研究区访客登记处"],[190,10,"研究员宿舍"],[192,11,"货物查验窗口"],[193,11,"货车司机休息站"],[194,11,"车辆维修库"],[195,12,"宗教学讲堂"],[197,12,"宗教文献阅览室"],[198,12,"研修生宿舍"],[200,13,"校车停靠区"],[202,13,"儿童门诊"],[203,13,"亲子活动中心"],[204,13,"幼儿接送点"],[205,14,"留学生服务中心"],[206,14,"语言交流教室"],[209,14,"留学区班车站"],[210,15,"商场夜间入口"],[211,15,"节目录制接待处"],[212,15,"传媒街小型音乐厅","小型音乐厅"],[213,16,"剧院售票亭"],[214,16,"学生兼职介绍所"],[215,16,"326 Ice Cream冰淇淋店（第16学区分店）","商业街甜品店","326 Ice Cream冰淇淋店","326 Ice Cream"],[216,16,"商场接驳站"],[217,16,"服务业职员公寓"],[218,17,"工厂通勤总站"],[219,17,"工业区职工宿舍"],[221,17,"精密零件加工厂"],[222,17,"工业区急救站"],[223,18,"女子学院宿舍"],[225,18,"公开课报告厅"],[226,18,"能力测评中心"],[227,18,"东江奶茶（第18学区分店）","放学茶饮店","东江奶茶"],[230,19,"旧城老式公寓","老式公寓"],[231,19,"旧街公共浴场"],[232,19,"街坊活动室"],[233,19,"旧城末班车站"],[234,20,"体育场观众站"],[235,20,"运动医学中心"],[236,20,"运动员公寓"],[238,20,"动作分析实验室"],[239,21,"山地救援值班室"],[240,21,"自然公园登山口"],[241,21,"水质采样站"],[242,22,"地下一层小吃街"],[243,22,"地下街服务台"],[244,22,"地面检修入口"],[246,23,"机组宿舍"],[247,23,"航天展览馆"],[248,2,"潮岸的避难所","潮岸避难所","潮岸のシェルター","实验性避难所"],[249,3,"道具的私人泳池","ITEM","道具","私人泳池","アイテム"],[250,3,"ITEM据点（道具）","ITEM","道具","暗部","アイテム","据点","道具的据点","道具据点","ITEM 据点","ITEM据点"],[251,3,"会展区私人沙龙","私人沙龙","个室沙龙","個室サロン"],[252,10,"大蜘蛛据点","Big Spider","BigSpider","大蜘蛛","ビッグスパイダー","Strange"],[253,23,"新型机试验场","新型機試験場","新型飞机试验场"],[254,23,"巨型风洞实验室","空気摩擦用耐久実験室","耐久试验室","空气摩擦耐久实验室"],[255,7,"佐天泪子的公寓","佐天涙子","佐天宿舍","佐天家","佐天宿舍天台","佐天泪子的宿舍"],[256,7,"缭乱家政女子学校","繚乱家政女学校","女仆学校","土御门舞夏"],[257,2,"警备员训练设施","警备员训练场","Anti-Skill"],[258,4,"实验性作物种植区","试验田","作物"],[259,5,"断崖大学","大学校区","大学本部"],[260,5,"短期大学","短大"],[261,9,"工业艺术学校","工艺学校"],[262,9,"美术学校","艺术学校"],[263,12,"神学体系学校","神学院","神学校"],[264,17,"铁路货物存储库","铁路货场仓库","货物仓库"],[265,20,"运动工程学校","体育学校","体育教育中心"],[266,20,"能力开发教育中心","能力开发学校"],[267,21,"调节水坝","副坝","第二水坝"],[268,21,"水坝管理站","水务管理"],[269,22,"地下都市技术研发设施","地下研究所","地下城研发"],[270,23,"航空公司办公楼","航空公司"],[271,7,"第七迷雾南侧窄巷","商场南侧窄巷"],[272,7,"可丽饼店旁银行门前","银行门前"],[273,7,"第7学区露天停车场","露天停车场"],[274,7,"初春的宿舍","栅川宿舍","春上衿衣","枝先绊理"],[275,7,"河岸花火大会会场","花火大会会场","河畔广场","河湾广场","烟花大会"],[277,7,"自动巴士检查场北侧铁桥","铁桥","铁桥旁"],[278,7,"jonaGarden家庭餐厅","jonaGarden"],[279,7,"HARBS甜点屋","HARBS 甜点屋","HARBS"],[280,7,"地下商场北巷"],[281,7,"西区废弃建筑"],[282,7,"铁桥西侧河堤草地","河堤草地"],[283,2,"才人工房"],[284,3,"地下生命维持设施","地下实验区"],[285,3,"贝积继敏办公楼","会展区办公楼"],[286,3,"学究会展区"],[288,4,"Maidia Second ♡ Lesson咖啡厅","Maidia Second ♡ Lesson"],[289,4,"Pierre Gagnaire法餐厅","Pierre Gagnaire"],[290,4,"中村藤吉抹茶店"],[291,7,"羅宴粤式餐厅","羅宴","罗宴","罗宴粤式餐厅"],[292,5,"品倥大脑研究所"],[293,5,"第5学区废弃研究所","废弃研究所"],[294,5,"大学街雷达站"],[295,5,"中央公园"],[296,5,"山下大学附属医院"],[297,7,"月咏小萌的家"],[298,7,"固法美伟的宿舍"],[299,7,"黄泉川爱穗的公寓"],[300,7,"滨面仕上的公寓"],[302,7,"人才派遣的公寓","住宅街公寓"],[303,7,"土御门舞夏的宿舍"],[304,7,"土御门元春的宿舍"],[305,7,"常盘台泳池"],[306,7,"M高中天台"],[307,7,"栅川公共澡堂"],[308,7,"六花亭"],[309,7,"OVO咖啡厅"],[310,4,"Horváth意大利餐厅","Horváth","Horvath"],[311,7,"第七迷雾南侧宠物用品商店","宠物用品商店"],[312,7,"Macro Hamburger快餐店（第7学区分店）","Macro Hamburger","Macro Hamburger快餐店"],[313,7,"舞花公园"],[314,7,"巨蛋球场"],[315,7,"第7学区多层立交桥","多层立交桥"],[316,7,"二日站南侧地铁隧道","地铁隧道"],[317,7,"书库管理中心"],[318,7,"综合证券交易所"],[319,7,"舞花公园西侧废弃大楼","公园西侧废弃大楼","公园西侧旧楼"],[320,7,"河湾施工船","河道施工船"],[322,9,"人形馆"],[323,10,"BLOCK据点","商住综合楼","BLOCK 据点","区块据点","暗部"],[324,11,"货运仓库"],[325,11,"外墙巡检段"],[326,13,"三川大学附属医院"],[327,13,"芙蕾梅亚的宿舍"],[328,13,"博览百科地下通道"],[329,15,"类钻地下层"],[330,15,"类钻天台"],[332,15,"地下摄影棚"],[333,17,"S处理器公司","S处理器社","Sプロセッサ社"],[334,17,"废弃工厂"],[335,17,"糖果工厂"],[336,17,"筱原液体材料工厂"],[337,17,"实验空地","调车场西侧空地"],[338,18,"雾秋女子学院运动场","雾丘女子学院运动场"],[339,18,"林间公园"],[340,18,"自动化乙醇制备工厂","自动化乙醇精制工厂"],[341,18,"木原相似的研究所","研究区实验楼"],[342,18,"AIM基础场诱爆实验室","旧实验室"],[343,19,"旧区干道路口"],[344,19,"43号研究所","GROUP 据点","GROUP据点"],[345,19,"旧街南侧废弃大楼","旧街南侧废楼"],[346,19,"残骸坠落区","旧区北侧空地"],[347,21,"火星之土研究所"],[348,21,"蛇类研究所"],[349,22,"地下人工湖"],[350,22,"自助急诊医院","地下第七层","B7层急诊医院"],[351,22,"螺旋车道"],[352,23,"第23学区秘密研究所","秘密研究所","航空区研究楼"],[353,23,"卫星管制中心"],[354,23,"地下管网"],[355,18,"先进状况救助队附属研究所","救助队研究所"],[356,23,"恩底弥翁底部会场"],[357,23,"恩底弥翁控制中心"],[358,4,"伊右衛門沙龍茶座","伊右卫门沙龙茶座"],[359,5,"操齿凉子的宿舍"],[361,7,"证券交易所东巷"],[362,7,"鸟茂烧烤店","烤肉店","鸟茂烧烤","鸟茂","鳥茂燒烤店","鸟茂烤肉店","烧烤店"],[363,7,"宿舍街二手书店","二手书店"],[364,7,"第7学区临时收治医院","临时收治医院","住宅区医院"],[365,7,"HARBS西侧空楼","甜点屋西侧空楼"],[367,7,"宿舍街浴场"],[368,13,"博览百科水族馆"],[369,17,"组件仓库","零件仓库"],[370,17,"厂区背巷"],[371,19,"旧街东侧废楼"],[372,19,"旧区暗巷"],[373,3,"地下管网出口"],[374,7,"第7学区地下管网检修道","地下管网检修道"],[376,1,"行政广场"],[405,7,"学舍之园人行门 2","人行通道","学舍之园出入口","学舍之园东门"],[406,7,"学舍之园人行门 3","人行通道","学舍之园出入口","学舍之园西门"],[407,7,"学舍之园货运门 1","货物通道","学舍之园出入口"],[408,7,"学舍之园货运门 2","货物通道","学舍之园出入口"],[409,7,"学舍之园货运门 3","货物通道","学舍之园出入口"],[410,7,"学舍之园货运门 4","货物通道","学舍之园出入口"],[411,7,"学舍之园货运门 5","货物通道","学舍之园出入口"],[378,1,"综合法院"],[379,1,"理事会图书馆"],[380,2,"警备员总部"],[381,2,"风纪委员总部"],[382,2,"武器试验场","爆炸测试场"],[383,2,"军事基地"],[384,3,"地下购物中心入口","第3学区地下购物中心"],[385,4,"克隆食品生产大楼","克隆综合大楼"],[386,6,"游乐园接待酒店","第6学区酒店"],[387,6,"游乐园剧院","第6学区剧院"],[388,7,"蓝发耳环居住的面包店"],[389,7,"第7学区教职员公寓","教职员公寓","云川芹亚"],[390,9,"萌铃塔"],[391,9,"学术剧院"],[392,10,"细菌研究设施"],[393,10,"动物遗体处理设施"],[394,12,"英国清教教堂"],[395,12,"多宗教综合大楼"],[396,13,"幼儿园"],[397,13,"朝阳公园"],[398,13,"学习核心"],[399,13,"先进教育局","先进教育局院区"],[400,17,"常温核聚变反应堆"],[401,19,"旧城废弃超市","废弃超市"],[402,19,"旧街南侧集装箱商店","集装箱商店"],[403,21,"地热发电站"],[404,23,"航空优势保全管制中心"],[412,22,"中央观光电梯"],[413,7,"第七迷雾平价超市","第七迷雾超市"],[414,9,"人形馆地底监狱"],[415,13,"小儿用能力教材开发所附属小学部"],[416,4,"中华小吃街"],[417,13,"博览百科植物园"],[418,13,"博览百科动物园"],[419,13,"博览百科天文馆"],[420,13,"博览百科美术馆"],[421,13,"博览百科图书馆"],[422,13,"博览百科博物馆"],[423,23,"恩底弥翁空间站"],[424,23,"航空区发射场"],[425,23,"军用航空设施"],[550,5,"东江奶茶（第5学区分店）","东江奶茶"],[551,16,"东江奶茶（第16学区分店）","东江奶茶"],[501,15,"LE CINQ法式碳酸饮料店（第15学区分店）","LE CINQ法式碳酸饮料店","LE CINQ"],[552,6,"LE CINQ法式碳酸饮料店（第6学区分店）","LE CINQ法式碳酸饮料店","LE CINQ"],[553,5,"LE CINQ法式碳酸饮料店（第5学区分店）","LE CINQ法式碳酸饮料店","LE CINQ"],[555,16,"Crepe Rablm可丽饼店（第16学区分店）","Crepe Rablm可丽饼店","Crepe Rablm"],[503,5,"吉左右麺屋（第5学区分店）","吉左右麺屋","吉左右面屋"],[556,7,"吉左右麺屋（第7学区分店）","吉左右麺屋","吉左右面屋"],[557,16,"吉左右麺屋（第16学区分店）","吉左右麺屋","吉左右面屋"],[504,6,"McRonalds快餐店（第6学区分店）","McRonalds快餐店","McRonalds"],[558,5,"McRonalds快餐店（第5学区分店）","McRonalds快餐店","McRonalds"],[559,15,"McRonalds快餐店（第15学区分店）","McRonalds快餐店","McRonalds"],[560,16,"Macro Hamburger快餐店（第16学区分店）","Macro Hamburger快餐店","Macro Hamburger"],[561,6,"Macro Hamburger快餐店（第6学区分店）","Macro Hamburger快餐店","Macro Hamburger"],[506,4,"梅丘寿司（第4学区分店）","梅丘寿司"],[562,15,"梅丘寿司（第15学区分店）","梅丘寿司"],[563,5,"梅丘寿司（第5学区分店）","梅丘寿司"],[507,16,"滩万铁板烧（第16学区分店）","滩万铁板烧"],[564,4,"滩万铁板烧（第4学区分店）","滩万铁板烧"],[565,7,"滩万铁板烧（第7学区分店）","滩万铁板烧"],[508,6,"326 Ice Cream冰淇淋店（第6学区分店）","326 Ice Cream冰淇淋店","326 Ice Cream"],[566,7,"326 Ice Cream冰淇淋店（第7学区分店）","326 Ice Cream冰淇淋店","326 Ice Cream"],[512,4,"Ruski伏特加"],[513,4,"花陽浴清酒屋","花阳浴清酒屋"],[514,4,"国蝶蛋糕"],[515,4,"韵松亭中华料理"],[516,4,"鮨金坂寿司店"],[517,4,"栻山居日料店"],[518,4,"一枫怀石料理"],[520,4,"晴山火锅"],[521,4,"烤肉KING","烤肉KING烤肉店","第4学区烤肉店","第4学区烧烤店"],[522,4,"Pujol墨西哥卷饼"],[524,4,"天竺葵餐厅"],[525,4,"SAVVA俄罗斯餐厅"],[526,7,"The Alley果汁"],[530,7,"7th DOOR韩式炸鸡"],[531,7,"大冢拉面","大塚拉面"],[532,7,"三喜麻辣湯","三喜麻辣烫","三喜麻辣汤"],[533,7,"Olla Podrida海鲜餐厅"],[534,7,"六本木寿司"],[537,7,"Jovento特色料理"],[539,22,"Quintonil奶茶"],[540,22,"Benny’s现磨咖啡"],[541,22,"Joseph家庭餐厅","Joseph 家庭餐厅（第22学区店）"],[542,22,"Rain Color意大利餐厅"]]);
const tripTitles={fast:'快速旅行',normal:'普通旅行'};
function travelClock(date,time,elapsed){
  const utc=Date.parse(date+'T'+time+':00Z')+elapsed*60000;
  if(!Number.isFinite(utc)||utc>=Date.parse('9999-12-31T00:00Z'))throw Error('行程超出可用日期');
  const [day,t]=new Date(utc).toISOString().split('T');
  return {date:day,time:t.slice(0,5),label:(day===date?'':day+' ')+t.slice(0,5)};
}
// Include a neutral point even without a suitable NPC. A matching frontage
// replaces that point, so the same place never appears twice.
function travelPoints(stop){
  const points=stop.candidates.slice();
  if(!points.some(p=>p.place===stop.place))points.push({minute:stop.minute,place:stop.place,names:[]});
  return points.sort((a,b)=>a.minute-b.minute);
}
function encounterRequest(q){
  const points=travelPoints(q.stop);
  const hints=points.map(p=>travelClock(q.date,q.time,p.minute).label+' '+p.place+
    (p.names.length?'（可能遇到'+p.names.join('、')+'）':'')).join('，');
  const optional=q.stop.candidates.length?'候选人物可不出场。':'';
  const where=points.length===1?'在此处':'从中选一处';
  return '沿途参考点为 '+hints+'。'+optional+'请结合世界书的当日剧情、当前世界线和人物位置，'+where+
    '创作一次遭遇。本次旅行在选定地点结束，按该点时间和地图全名更新时空，等我回应。不要抵达原目的地，也不要自动接着赶路。';
}
function travelBody(q){
  const how=q.way==='rail'?
    (q.services?'搭乘公共交通（'+q.services+'）':'搭乘公共交通'):q.vehicle;
  const start='【'+tripTitles[q.mode]+'】'+q.date+' '+q.time+'，'+(q.carry===false?'我独自':'我')+'从'+q.from+'出发，'+how+'前往'+q.to+'。';
  const scene=q.stop?encounterRequest(q):
      '预计用时'+q.mins+'分钟，约'+travelClock(q.date,q.time,q.mins).label+'到达。略过途中随机遭遇，直接描写抵达场景。';
  const party=q.carry?'我带当前在场的角色同行，离场或已归档的角色不随行。':'当前角色不随行。';
  return start+party+scene+(q.stop?'':'本次旅行至此结束。地点照写学区和地图全名，不另换店名或分店。')+'按实际经过更新时空和在场人物。';
}
function validTravel(q){
  const text=(s,n)=>typeof s==='string'&&s.length>0&&s.length<=n&&!/[<>{}\x00-\x1f]/.test(s);
  const id=x=>TRIP_SITES.has(x);
  if(!q||typeof q.carry!=='boolean'||!Object.hasOwn(tripTitles,q.mode)||!id(q.a)||!id(q.b)||q.a===q.b||
    !text(q.from,170)||!text(q.to,80)||travelPlace(q.from)?.[0]!==q.a||travelPlace(q.to)?.[0]!==q.b||
    q.services&&!text(q.services,220)||
    !['walk','car','rail'].includes(q.way)||!['乘车','步行','场内步行','公共交通'].includes(q.vehicle)||
    ![0,1].includes(q.variant)||!Number.isSafeInteger(q.mins)||q.mins<1||q.mins>1440||
    !/^\d{4}-\d{2}-\d{2}$/.test(q.date)||!/^\d\d:\d\d$/.test(q.time))return false;
  const e=q.stop;
  if(e===null)return true;
  const point=p=>Number.isSafeInteger(p?.minute)&&p.minute>0&&p.minute<q.mins&&text(p.place,160)&&id(travelPlace(p.place)?.[0])&&![q.a,q.b].includes(travelPlace(p.place)[0]);
  return q.mode==='normal'&&point(e)&&!Object.hasOwn(e,'what')&&!Object.hasOwn(e,'person')&&
    Array.isArray(e.candidates)&&(!e.candidates.length||q.way==='walk')&&
    e.candidates.every(p=>point(p)&&Array.isArray(p.names)&&p.names.length&&p.names.every(n=>text(n,70)&&n.trim()));
}
function travelPeopleCurrent(q,s){
  if(travelPlace(s.时空.地点)?.[0]!==q.a)return false;
  return !q.stop||q.stop.candidates.every(group=>group.names.every(name=>{
    const p=s.人物?.[name];
    return p?.分组==='不在场'&&p.定位时间===s.时空.日期+' '+s.时空.时间&&!!p.地点?.trim()&&travelPlace(p.地点)?.[0]===travelPlace(group.place)?.[0];
  }));
}
function tripFingerprint(m){
  let h=2166136261;
  for(const ch of String(m?.mes??''))h=Math.imul(h^ch.codePointAt(0),16777619);
  return (m?.swipe_id??0)+'-'+(h>>>0);
}
function travelMessage(q){return actionMessage(q.mode,travelBody(q))}
function travelAccess(){return {stamp:jumpContext(null,true).stamp}}
async function travelSubmit(q,stamp){
  if(!validTravel(q)||typeof q.carry!=='boolean')throw Error('行程数据无效');
  const base=jumpContext(null,true),gate=operationGate(),now=base.old.stat_data.时空;
  if(base.stamp!==stamp||q.date!==now.日期||q.time!==now.时间||!travelPeopleCurrent(q,base.old.stat_data))
    throw Error('楼层或人物位置已变化，请重新规划路线');
  const epoch=cancelled,token=gate.acquire('travel');
  const current=()=>win.SillyTavern.getContext().chat;
  const guard=()=>!dead&&epoch===cancelled&&chatIdentity()===base.scope&&base.epoch===chatEpoch&&gate.owns(token);
  let attempted=false;
  try{
    await resolveWindowBook(guard);
    if(!guard()||jumpContext(token,true).stamp!==stamp)throw Error('剧情有变化，已取消出发');
    const before=tripFingerprint(current()[base.id]);
    const message=travelMessage(q);
    attempted=true;
    await createChatMessages([{role:'user',message}],{insert_before:'end',refresh:'affected'});
    const id=base.id+1;
    if(!guard()||gate.reason(token)||getLastMessageId()!==id||win.__MOJIN_FLOOR_UI__?.history?.()||
       tripFingerprint(current()[base.id])!==before||!current()[id]?.is_user||current()[id].mes!==message)
      throw Error('未能核对当前旅行请求');
    await triggerSlash('/trigger');
  }catch(e){
    throw Error((e?.message||'旅行请求未完成')+(attempted?'。若末尾已有旅行消息，请直接重试生成，避免重复出发。':''));
  }finally{gate.release(token)}
}
const controller=Object.freeze({active:()=>!!settlementContext(),travelAccess,travelSubmit,busy:()=>!!operationGate()?.reason(),jumpCalendar,jumpPreview,commitJump,applyTarget:applyJumpTarget,markSettled,settlementContext,updateToken,holdUpdate,destroy});
win.__MJU_TIME_JUMP__=controller;window.addEventListener('pagehide',destroy,{once:true});win.dispatchEvent(new win.Event('mju-time-jump-ready'));

function installJumpView(win,stops){
 const doc=win.document;
 const panel='details:is(.mju-evolution,.custom-mju-evolution)';
 const style=doc.createElement('style');
 style.textContent=`
${panel}{
 --ink:#ebf3fa;--muted:#aec1d2;--accent:#88e4dc;--line:#384959;
 display:block;box-sizing:border-box;container-type:inline-size;width:100%;max-width:46rem;
 margin:.55em 0;padding:0;background:linear-gradient(112deg,#1d303b,#192433 70%);
 color:var(--ink);border:1px solid var(--line);border-radius:13px;overflow:hidden;
 font:normal 1rem/1.5 "Segoe UI","Microsoft YaHei",sans-serif;text-shadow:none;letter-spacing:normal;
}
${panel} *{box-sizing:border-box;text-shadow:none}
${panel} > summary{
 display:flex;align-items:center;gap:.65em;cursor:pointer;list-style:none;color:var(--ink);
 background:none;margin:0;padding:.8em 1em;font:inherit;font-weight:600;letter-spacing:.05em;
}
${panel} > summary::-webkit-details-marker{display:none}
${panel} > summary::before{
 content:"";width:1.12em;height:1.12em;flex:none;border:1.7px solid var(--accent);border-radius:50%;
 background:linear-gradient(var(--accent) 0 0) 50% 26%/1.6px 33% no-repeat,linear-gradient(var(--accent) 0 0) 68% 50%/32% 1.6px no-repeat;
}
${panel} > summary::after{content:"";width:.48em;height:.48em;margin:0 .25em .2em auto;border:solid var(--muted);border-width:0 2px 2px 0;transform:rotate(45deg)}
${panel}[open] > summary::after{transform:rotate(225deg);margin-block:.25em 0}
${panel} > summary:hover{background:#93dcd909}
${panel} > div{padding:0 1em 1em;white-space:normal;color:var(--ink);margin:0}
${panel} .mj-interval{display:flex;flex-wrap:wrap;gap:.8em 1.2em;align-items:center;padding-top:.85em;border-top:1px solid var(--line)}
${panel} .mj-times{display:flex;align-items:center;gap:1em;font-variant-numeric:tabular-nums}
${panel} time{display:flex;flex-direction:column;gap:.1em;white-space:nowrap;color:var(--muted);font-size:.82em;letter-spacing:.035em}
${panel} time b{font:600 1.58em/1.2 "Segoe UI",sans-serif;color:var(--ink);letter-spacing:.015em}
${panel} time:last-child b{color:var(--accent)}
${panel} .mj-arrow{width:2em;height:1px;background:#76a4af;position:relative}
${panel} .mj-arrow::after{content:"";position:absolute;right:0;top:-3px;width:6px;height:6px;border:solid #76a4af;border-width:1px 1px 0 0;transform:rotate(45deg)}
${panel} button:not([hidden]){
 appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:.6em;
 border:1px solid #507d83;background:#233f49;color:#a5f1e7;box-shadow:none;cursor:pointer;
 margin:0 0 0 auto;border-radius:9px;padding:.6em .95em;width:auto;height:auto;min-height:40px;
 font:inherit;font-size:.88em;font-weight:600;white-space:nowrap;
}
${panel} button svg{width:1.2em;height:1.2em;flex:none}
${panel} button:hover{background:#315661;color:#fff;border-color:var(--accent)}
${panel} button[aria-pressed=true]{background:#35405a;color:#dae2ff;border-color:#627598}
${panel} :is(summary,button):focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
${panel} .mj-notes{margin-top:.9em;border-top:1px solid var(--line);padding-top:.7em;max-height:45vh;overflow:auto;overflow-wrap:anywhere;font-size:.94em;line-height:1.75}
${panel} .mj-notes>div+div{margin-top:.4em}
${panel} .mj-notes span{color:var(--accent);font-size:.9em;font-weight:600;margin-right:.7em}
@container (max-width:27em){
 ${panel} .mj-times{width:100%;justify-content:space-between;gap:.4em}
 ${panel} .mj-arrow{flex:1;max-width:4em}
 ${panel} button:not([hidden]){width:100%;min-height:44px}
}
@container (max-width:14em){${panel} .mj-times{flex-direction:column;align-items:start}${panel} .mj-arrow{display:none}}
`;
 doc.head.append(style);
 function el(tag,cls,text){
  const node=doc.createElement(tag);
  if(cls)node.className=cls;
  if(text)node.textContent=text;
  return node;
 }
 function toggle(event){
  const box=event.target;
  if(!box.matches?.(panel))return;
  const output=box.querySelector('div'),button=box.querySelector('button');
  if(!output||!button)return;
  const floor=box.closest('.mes[mesid]');
  const msg=win.SillyTavern?.getContext?.()?.chat?.[floor?.getAttribute('mesid')];
  const record=msg?.mes?.match(/<世界演化>([\s\S]*?)<\/世界演化>/)?.[1]?.trim();
  const lines=record?.split(/\r?\n/).map(x=>x.trim())||[];
  const range=lines[0]?.match(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d)→(\d{4}-\d\d-\d\d) (\d\d:\d\d)$/);
  const header=el('div','mj-interval'),notes=el('div','mj-notes');
  if(range){
   const times=el('div','mj-times');
   for(const i of [1,3]){
    const time=el('time','',range[i]);
    time.dateTime=range[i]+'T'+range[i+1];
    time.append(el('b','',range[i+1]));
    if(i===3)times.append(el('i','mj-arrow'));
    times.append(time);
   }
   header.append(times);
  }else header.append(el('span','','记录不完整，请核对回复。'));
  header.append(button);
  output.replaceChildren(header,notes);
  button.type='button';
  button.hidden=!record;
  function show(all){
   button.setAttribute('aria-pressed',String(all));
   button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
   button.append(all?'返回沉浸':'全知 · 查看幕后');
   notes.replaceChildren();
   for(const line of lines.slice(range?1:0)){
    if(!line||(!all&&!/^知\s/.test(line)))continue;
    const row=el('div'),match=line.match(/^(已完成篇章|已完成事件|已排除事件|偏|替|新|人|线|知)(?:[：:]|\s+)\s*(.*)$/);
    if(match){
     row.append(el('span','',match[1]==='知'?'已知':match[1]));
     if(match[1].startsWith('已')){
      for(const id of match[2].match(/[^、，,]+[、，,]?/g)||[]){
       const token=el('bdi','',id);
       token.style.display='inline-block';
       token.style.maxWidth='100%';
       row.append(token);
      }
     }else row.append(match[2]);
    }
    else row.textContent=line;
    notes.append(row);
   }
   notes.hidden=!notes.childElementCount;
   notes.scrollTop=0;
   button.onclick=()=>show(!all);
  }
  show(false);
 }
 doc.addEventListener('toggle',toggle,true);
 stops.push(()=>{doc.removeEventListener('toggle',toggle,true);style.remove()});
}
installJumpView(win,stops);
