// Injected into the card's time controller by build-ordinary.
export function jumpReferences(rows,candidates,request){
 const s=request.old.stat_data,found=jumpDetails(rows,s),changes=Object.entries(s.世界线变动??{});
 const start=x=>x.span?x.span[0]+' 00:00':x.at;
 const ordered=[...candidates].sort((a,b)=>start(a).localeCompare(start(b))||a.id.localeCompare(b.id));
 const lines=[],ids=[];
 let original;
 for(const x of ordered){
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
 for(const [,id] of source().timeline()){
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

export function jumpBatches(record,review){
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

export function jumpPrompt({r},refs){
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

export const jumpRule=`<%_ { const jump = globalThis.__MJU_TIME_JUMP__?.settlementContext?.(); if (jump) { _%>
跳时结算（本轮优先于普通更新规则）
只提取本轮完整的世界演化记录，不二次推演，不从资料或日期补事件。随文在记录后附一个 UpdateVariable，独立更新只输出该块。Analysis 只写“跳时结算”，不复述清单。
分别 replace /时空/日期 和 /时空/时间 至验证目标。未明确移动沿用原地点。人、线按实际终值更新，知只代表主角获知，场外事实不共享。新及重大偏离按需记世界线，不造事件编号，不改焦点。
只按本轮记录逐行转换，三类清单各用一个操作，数组填实际编号，不展开、不重复提交、不照抄示例：
已完成篇章→{"类型":"完成篇章","篇章":["IDX","LEM"]}
已完成事件→{"类型":"批量完成","事件":["SIV-190801-A"]}
已排除事件→{"类型":"批量排除","事件":["SIV-190801-B"]}
偏且原前置成立→单项完成，替或改换前提仍达核心结果→完成并写实际结果和已知实际时间，不重复新增。只知日期就写日期，未知省略实际时间。新不建事件，按需写世界线。已排除或中止不自动恢复。全部操作合为一次 replace /本轮操作，本次跳时不限100项。
本轮已验证目标与清单：<%- JSON.stringify(jump) %>
<%_ } } _%>`;

// Display only. Never insert model text as HTML or mutate the stored message.
export function installJumpView(win,stops){
 const doc=win.document;
 function toggle(event){
  const box=event.target;
  if(!box.matches?.('details.mju-evolution,details.custom-mju-evolution'))return;
  const output=box.querySelector('div'),button=box.querySelector('button');
  if(!output||!button)return;
  const floor=box.closest('.mes[mesid]');
  const msg=win.SillyTavern?.getContext?.()?.chat?.[floor?.getAttribute('mesid')];
  const record=msg?.mes?.match(/<世界演化>([\s\S]*?)<\/世界演化>/)?.[1]?.trim();
  const lines=record?.split(/\r?\n/).map(x=>x.trim())||[];
  function show(all){
   button.hidden=!record;
   button.textContent=all?'返回沉浸':'全知 · 查看幕后';
   output.style.whiteSpace='pre-wrap';
   output.textContent=!record?'记录不完整，请核对回复。':all?record:
    [lines[0]?.match(/^\d{4}-\d\d-\d\d \d\d:\d\d→\d{4}-\d\d-\d\d \d\d:\d\d$/)?.[0],
     ...lines.filter(x=>/^知\s/.test(x))].filter(Boolean).join('\n')||'暂无已知变化';
   button.onclick=()=>show(!all);
  }
  show(false);
 }
 doc.addEventListener('toggle',toggle,true);
 stops.push(()=>doc.removeEventListener('toggle',toggle,true));
}
