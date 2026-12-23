import {tripEdits} from './origin-trips.mjs';
import './preview-origin.mjs';
import {sceneStyles,skillStyles} from '../src/origin-scenes.mjs';
import {cleanTurnOperations,jumpAudit} from '../src/origin-operations.mjs';
import {displayScripts,actionMessage,enhanceMessages} from '../src/origin-messages.mjs';
import {worldEdits} from './origin-world.mjs';
import {settingsEdits,checkBoundBook,maintenanceRequest,compareBook,parseDisplay,repair,maintain} from '../src/origin-maintenance.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
import {gunzipSync} from 'node:zlib';
const dir='local-output/origin/';
const card=JSON.parse(fs.readFileSync('cards/0.33.1/MoJinUniverse-0.33.1-remote.json'));
const data=card.data,loader=data.extensions.tavern_helper.scripts[0];
const marker='\nvoid bootstrap(';
const [prefix,tail]=loader.content.split(marker);
const [manifest,original]=JSON.parse('['+tail.trim().slice(0,-2)+']');
assert.equal(original,null);
assert.equal(manifest.version,'0.33.1');
const opening=fs.readFileSync(dir+'opening.js','utf8');
assert(!opening.includes('填写检查通过。本地预览'));
const base=n=>fs.readFileSync(manifest.files[n].path,'utf8').replaceAll('\r\n','\n');
function change(source,from,to){
  assert.equal(source.split(from).length,2,from);
  return source.replace(from,()=>to);
}
let floor=change(base('floor'),"variables:typeof r.variableRecord==='boolean'?r.variableRecord:null","variables:true");
data.extensions.regex_scripts.push(...displayScripts());
const phone=base('phone');
function phonePart(start,end){
  const i=phone.indexOf(start),j=phone.indexOf(end,i);
  assert(i>=0&&j>i,start);
  return phone.slice(i,j);
}
const noteParser=`(()=>{
  ${phonePart('const field=', 'const clean=')}
  ${phonePart('const validTime=', '// Public posts')}
  ${phonePart('const boards=', ',publicPlaces=')};
  ${phonePart('function incoming(line)', 'function hash(')}
  ${phonePart('function published(line)', '// Replay only')}
  return line=>incoming(line)||published(line);
})()`;
floor=change(floor,"(m[1]==='术式')===(value.体系==='魔法侧')","value.体系===(m[1]==='术式'?'魔法侧':'科学侧')");
floor=section(floor,'// The source label','// Resolve only exact');
floor=section(floor,'.mojin-floor-skills{--mj-skill-accent:', '.mojin-floor-tools{--obs-accent:');
floor=section(floor,'/* MJU dialogue', '`;D.head.append(css);',fs.readFileSync('src/origin-messages.css','utf8').replaceAll('\r\n','\n')+sceneStyles()+skillStyles());
floor=section(floor,'for(const entry of old.paragraphs)', 'decorations.delete(el);','old.reset?.();');
floor=change(floor,' function decorate(el,',` const parsePhone=${noteParser};
 ${enhanceMessages}
 function decorate(el,`);
floor=section(floor,'old.paragraphs.every(', 'old.children===','old.views.every(n=>target.contains(n))&&');
floor=change(floor,'const paragraphs=[];const record={signature,target,extra,paragraphs,skills:[],',
  'const record={signature,target,extra,views:[],');
floor=change(floor,'[mode,use,showAvatars','[mode,settled,use,showAvatars');
floor=section(floor,' if(!use&&!showAvatars',' let generationLease=',` if(!settled)return;
 if(use)el.classList.add('mojin-floor-immersive');
 record.views=Array.from(target.querySelectorAll('.mju-speech,.mju-tech,.mju-post'));
 record.reset=enhanceMessages(target,{data,theme,showSkills,showAvatars,chip:speakerChip,parse:parsePhone,
   fields,resolve:abilityReference,abilityFields,speakerLabel});
 record.text=target.textContent;
 }

`);
floor=change(floor,'if(!m||m.is_user||m.is_system||id===0)',`if(m?.is_user){
   for(const badge of el.querySelectorAll('.mes_text .mju-action'))
     badge.dataset.theme=W.__MOJIN_STATUS_OWNER__?.appearance?.()?.theme??'academy';
 }
 if(!m||m.is_user||m.is_system||id===0)`);
floor=change(floor,",variables=opt.variables??(mode!=='original');if(mode==='original'&&!avatars&&!skills&&!variables){if(decorations.has(el)){undecorate(el);extra.replaceChildren();}return;}",";");
floor=change(floor,'showSkills,variables,m.mes','showSkills,m.mes,data?.时空?.日期,data?.时空?.时间');
floor=change(floor,'d.append(q);if(state.complete)',`d.append(q);
 if(settled&&state.complete&&data?.时空?.日期&&data.时空.时间)
   d.append(node('p','本楼存档时间 '+data.时空.日期+' '+data.时空.时间));
 if(state.complete)`);
floor=change(floor,'if(variables&&state)','if(state)');
floor=change(floor,"{...readChat()?.['MoJin建档'],...W.__MOJIN_STATUS_OWNER__?.readingOptions?.()}","readChat()?.['MoJin建档']");
// Keep the original owner lookup, including ability names containing vertical bars.
floor=change(floor,'const raw=m[2].trim(),hero=',`const parts=m[2].split('→');
  if(parts.length!==2)return null;
  const move=parts[1].trim();
  if(!move||move.length>40||/[｜|]/u.test(move))return null;
  const raw=parts[0].trim(),hero=`);
floor=change(floor,'return found.length===1?found[0]:null;',
  'return found.length===1&&move!==found[0].name?{...found[0],move}:null;');
const rule=data.character_book.entries.find(x=>x.comment==='[规则]技能美化');
rule.content=`技能排版:
  - 仅在正文确实施展招式、施展者与所属能力均已确认时，在叙述后另起一段标记。前后各留一空行，每次施展最多一次，连续动作不重复。
  - 主角用【能力：固定能力名→本次招式名】，其他人物用【能力：固定姓名｜固定能力名→本次招式名】。科学侧用“能力”，魔法侧换成“术式”，其他或体系不明时不标记。姓名和所属能力必须与本楼变量完全一致。
  - 不需要预设技能表。可根据能力原理、熟练程度、消耗、限制和现场条件，临场设计合理的招式并取名。正文写清怎样施展、作用于什么、产生什么效果，不能借命名突破能力边界、保证命中或凭空获得新能力。
  - 箭头后写本次具体招式名，不能重复能力总称。已有名称就沿用，同一招式再次施展时保持名称一致。不同用法按动作和效果区分。例如以电磁操控加速硬币可写【能力：电磁操控→超电磁炮】，聚集铁砂成刃可写【能力：电磁操控→铁砂之剑】。示例不限定可用招式。招式名限40字，不含竖线或箭头。
  - 施展者、能力或动作不明时省略标记。传闻、推测、回忆、心理活动及变量更新不标记。不要求喊招，不替玩家行动，不添加能力或改变效果，不输出 HTML、图片或额外资料。`;
let bar=change(base('status-bar'),"'speakerAvatars','abilityBeautify','variableRecord','places'","'places'");
// The host checks document.activeElement, which only sees our shadow host.
bar=change(bar,"sh=host.attachShadow({mode:'open'});",`sh=host.attachShadow({mode:'open'});
sh.addEventListener('keydown',e=>{
  if(e.target.closest?.('input,textarea,select,[contenteditable=true],.mju-trip-confirm,[data-j-close]')||jumpDialog?.contains(e.target))e.stopPropagation();
});`);
bar=change(bar,'width:min(410px,94vw);max-height:90dvh;overflow:auto',
  'width:min(410px,94vw);max-height:90dvh;overflow-y:auto;overflow-x:hidden;white-space:normal;box-sizing:border-box');
bar=change(bar,'padding:clamp(15px,4vw,24px);overflow-wrap:anywhere',
  'padding:clamp(15px,4vw,24px);overflow-wrap:anywhere;box-sizing:border-box;max-height:90dvh;display:flex;flex-direction:column');
bar=change(bar,'margin:6px 0 16px;text-align:left',
  'margin:6px 0 16px;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere;min-width:0;min-height:40px;overflow-y:auto;max-width:100%');
bar=change(bar,"['reading','speakerAvatars','abilityBeautify','variableRecord'].includes(m.k)","m.k==='reading'");
bar=change(bar,', speakerAvatars:prefs.speakerAvatars??v.speakerAvatars===true,\n    abilityBeautify:prefs.abilityBeautify??v.abilityBeautify===true,\n    variableRecord:prefs.variableRecord??v.variableRecord??(v.readingLayout===true)','');
bar=change(bar,',speakerAvatars:v.speakerAvatars===true,\n    abilityBeautify:v.abilityBeautify===true,variableRecord:v.variableRecord??(v.readingLayout===true)','');
// Keep the pinned terminal payload remote. Remove the control before its template runs.
const edits=[
  ...settingsEdits(),
  ["${togglePref('variableRecord','楼层变量记录')}",''],
  ["${togglePref('speakerAvatars','对白头像')}",''],
  ["${togglePref('abilityBeautify','技能卡片')}",''],
  ['按正文中已有的对白和技能标记显示，生成规则沿用建档选择。','对白美化和技能美化只在开局建档时选择。更改阅读方式不会改变这两项设置。']
];
const template=gunzipSync(Buffer.from(base('terminal-data').slice(2),'base64')).toString();
// Offsets are valid only for the digest-pinned terminal payload. Assemble once, without repeated full-map copies.
const spans=[...edits,...tripEdits(template),...worldEdits(template)].map(([key,value])=>{
  const start=template.indexOf(key);
  assert(start>=0&&template.indexOf(key,start+1)===-1,key.slice(0,90));
  return [start,start+key.length,value];
}).sort((a,b)=>a[0]-b[0]);
let cursor=0;
const chunks=[];
for(const [start,end,value] of spans){
  assert(start>=cursor,'Overlapping edits');
  chunks.push('template711.slice('+cursor+','+start+')',JSON.stringify(value));
  cursor=end;
}
chunks.push('template711.slice('+cursor+')');
const assemble='const html=['+chunks.join(',')+'].join("");';
const html=Function('template711',assemble+'return html')(template);
assert(!/variableRecord|楼层变量记录|speakerAvatars|abilityBeautify/.test(html));
bar=change(bar,'const html=template711;',assemble);
data.name=data.character_book.name=data.extensions.world='魔禁宇宙 0.33.0 综合预览 01';
let schema=change(base('schema'),'const operation=z.union([',`${cleanTurnOperations}
 const operation=z.union([`);
schema=change(schema,'本轮操作:z.array(operation).max(100).default([])',`本轮操作:z.preprocess(
   input=>cleanTurnOperations(input,operation,issues=>{
     console.warn('[MJU 本轮操作] 已跳过无效项（序号、原因）',issues);
     if(typeof window!=='undefined')window.parent?.toastr?.warning?.('本轮操作有 '+issues.length+' 项格式错误，已跳过。首项序号 '+issues[0][0]+'，'+issues[0][1]);
   }),z.array(operation).max(100)).default([])`);
const updateRule=data.character_book.entries.find(e=>e.comment==='[mvu_update]变量更新规则');
updateRule.content=change(updateRule.content,'  经 /本轮操作 提交:',`  经 /本轮操作 提交:
    - 人物、事件和篇章共用一个列表。先逐项核对本轮已经实现的事件结果，再处理在场变化。同轮只对 /本轮操作 执行一次 replace，value 包含全部操作。对象字段用“类型”，不用 type。不要根据当前地点或人物是否仍在场忽略此前发生的事件。`);
const format=data.character_book.entries.find(e=>e.comment==='[mvu_update]变量输出格式');
format.content=change(format.content,'/本轮操作 虽未展示，固定用 replace。','/本轮操作 虽未展示，固定用一次 replace 合并全部事件和人物操作。跳时先复核摘要中的编号、具体结果和完成操作是否逐项对应，不能从日程推定结果。');
updateRule.content=change(updateRule.content,'自然推进只改有变化的字段，',
  '自然推进以本轮结束时的实际时刻为准。提交前对比上轮存档、明确经过的时长和最终时刻，逐项 replace 已变化的日期、时间。即使只经过两分钟也应写入结束时刻，不能提交空列表。忽略回忆、引述、预约和未来计划的时间，没有推进依据时保持原值。自然推进只改有变化的字段，');
const jumpRule=data.character_book.entries.find(e=>e.comment==='[mvu_update]跳时结算');
// Keep the worldbook usable in independent variable analysis without a map UI.
const jumpPlace='跳时只结算目标时刻主角实际所在处。未交代移动就沿用原地点，不因跨日、放假或深夜自动回宿舍。明确回到已知住处时，复用本局确认的住处全名。';
updateRule.content=change(updateRule.content,'    - 人物按固定姓名',`    - /时空/地点 只写主角本轮结束时所在处。先核对原地点、实际移动和最终落点。预约、目的地、路过地点、消息中的位置和其他人物的去向不算抵达。未移动或仍在同一地点时，不用“这里、教室、宿舍、房间”等简称覆盖已有具体位置。
    - 学园都市内已确认的地图点统一写“日本-学园都市-第N学区-地图全名”，N 用实际学区的阿拉伯数字。保留分店、校内外等区分信息。教室、房号、楼层等细节留在正文，除非本身就是独立地图点。例：M高中高一7班教室写日本-学园都市-第7学区-M高中，明确到了天台则写日本-学园都市-第7学区-M高中天台。
    - “回宿舍、回家”先查本局已确认的住所，不按学校、同学或学区推断。常盘台学生宿舍（校内）和常盘台学生宿舍（校外）是两处，未明确是哪处不得任选。主角宿舍不能直接套用上条当麻的宿舍。
    - 地图旅行实际抵达后按请求中的学区和全名写入，例如第7学区·宿舍街便利店写日本-学园都市-第7学区-宿舍街便利店。快速旅行直接抵达。普通旅行若被剧情打断，本次旅行在遭遇地点结束，只写实际停留点的地图全名和实际时间。后续按玩家新行动处理，不自动前往原目的地。已确认换地点但无法唯一对应地图、未收录或在城外时，照实保留已知范围和原名，不编造学区、分店或坐标，也不沿用已离开的地点。
    - 人物按固定姓名`);
updateRule.content=change(updateRule.content,'地点尽量用地图原名，未知地点保留原文，不猜坐标或日程。','有依据的个人地点沿用上述地图命名规则，不据此改变人物知情状态。');
format.content=change(format.content,'/本轮操作 虽未展示，','提交 /时空/地点 前核对实际落点、学区和地图全名，不把简称当作新地点。/本轮操作 虽未展示，');
format.content=change(format.content,String.raw`\"value\":\"七福神商店街\"`,String.raw`\"value\":\"日本-学园都市-第7学区-七福神商店街\"`);
jumpRule.content=change(jumpRule.content,'    - 仍只输出一个原有格式','    - '+jumpPlace+'按变量更新规则写地点。\n    - 仍只输出一个原有格式');
jumpRule.content=change(jumpRule.content,'    - 仍只输出一个原有格式',
  '    - '+jumpAudit+'清单截断时不得猜补。\n    - 仍只输出一个原有格式');
// Independent variable analysis deliberately excludes the narrative injection.
// Keep a bounded index on this turn, using only records actually shown.
let jump=change(base('time-jump'),'records.push({main,intro,detail,event:x})',
  'records.push({main,intro,detail,event:x,title})');
jump=change(jump,'return {text:records.map',`const review=[];
  let size=0,eligible=0;
  // Reserve space for identifiers before allocating descriptions, preserving
  // the planner's priority for tracked events and prerequisite chains.
  const selected=records.filter(({event:x})=>x.settle&&!x.done&&!x.stopped&&!x.blocked);
  const criticalFirst=selected.slice().sort((a,b)=>Number(priority.has(b.event.id))-Number(priority.has(a.event.id)));
  const accepted=new Map();
  for(const {event:x,title} of criticalFirst){
    eligible++;
    const line=x.id+'｜'+title+(x.preStatus.length?'｜前置：'+x.preStatus.join(','):'');
    const cost=JSON.stringify(line).length+1;
    if(size+cost<=9000){accepted.set(x.id,line);size+=cost}
  }
  for(const {event:x,intro} of criticalFirst){
    const cost=JSON.stringify(intro).length-2;
    if(accepted.has(x.id)&&size+cost<=9000){accepted.set(x.id,accepted.get(x.id)+intro);size+=cost}
  }
  for(const {event:x} of selected)if(accepted.has(x.id))review.push(accepted.get(x.id));
  return {review:{可按事实核对:review,可核对总数:eligible,参考已展示:records.length,参考总数:candidates.length},text:records.map`);
jump=change(jump,'const content=jumpPrompt(request,jumpReferences(rows,plan.candidates,request));',
  'const refs=jumpReferences(rows,plan.candidates,request),content=jumpPrompt(request,refs);');
jump=change(jump,'【本轮专用跳时指令结束】','【变量提交前核对】'+jumpAudit+'\n【本轮专用跳时指令结束】');
jump=change(jump,'4. 正文采用原有叙事','4. '+jumpPlace+'有明确转场时在正文交代最终地点，区分同名分店与校内外宿舍。\n5. 正文采用原有叙事');
jump=change(jump,"turn={scope,epoch,key:requestKey(request),phase:'generating'", "turn={scope,epoch,review:refs.review,key:requestKey(request),phase:'generating'");
jump=change(jump,'fromTime:q.r.fromTime,date:q.r.date,time:q.r.time};}',
  'fromTime:q.r.fromTime,date:q.r.date,time:q.r.time,...(turn.phase==="complete"||typeof Mvu!=="undefined"&&Mvu.isDuringExtraAnalysis?.()?jumpClone(turn.review):{})};}');
const titles=data.character_book.entries.map(x=>{
  const content=x.content.replaceAll('\r\n','\n').trim();
  return [x.comment,content?createHash('sha256').update(content).digest('hex'):null];
});
bar=change(bar,'let template711;',`const expectedBook=${JSON.stringify(data.name)},expectedTitles=new Map(${JSON.stringify(titles)});
${compareBook}
${checkBoundBook}
${parseDisplay}
let template711;`);
bar=change(bar,'  session.receive=e=>{',`  ${maintenanceRequest}
  session.receive=e=>{`);
bar=change(bar,'if(!session.replies)return;',`if(!session.replies)return;
    if(m.action==='maintenance'){void maintenanceRequest(m);return}`);
bar=change(bar,'__MOJIN_STATUS_OWNER__={destroy,','__MOJIN_STATUS_OWNER__={destroy,checkBoundBook,');
const oldManage=bar.slice(bar.indexOf("    if(m.action==='manage'"),bar.indexOf("    if(m.action==='pref'&&allowed"));
bar=change(bar,oldManage,'');
// The variable editor can save a swipe without emitting a message or MVU event.
bar=change(bar,'let snapshot=null;',`let snapshot=null,observed=null;
function selectedStamp(){
 const chat=ctx().chat,m=chat?.at(-1),index=m?.swipe_id??0;
 const data=m?.variables?.[index]?.stat_data;
 return data?JSON.stringify([chat.length,index,data]):null;
}`);
bar=change(bar,'snapshot={id,s,v,focusStamp,','observed=selectedStamp();snapshot={id,s,v,focusStamp,');
bar=change(bar,'let timer=null;const stops=[];',`let timer=null;const stops=[];
const watch=setInterval(()=>{
 if(dead||D.hidden||!snapshot||historyMode||jumpInProgress||timer!==null)return;
 const stamp=selectedStamp();
 if(stamp&&stamp!==observed)schedule();
},750);
stops.push(()=>clearInterval(watch));`);
// Keep the lifecycle and registry for save migration. No standalone manager dialog.
let hub=change(base('module-hub'),"const D=W.document;let dialog=null,surface='status',dead=false,identity=null;","let dead=false;");
const obsolete=hub.slice(hub.indexOf(' function close(){dialog?.remove()'),hub.indexOf('function ownsManagerSlot(W)'));
assert(obsolete.includes('mojin-module-hub'));
hub=change(hub,obsolete,` const registry=createModuleRegistry({context,timers:W,preferences,subscribe:listen,canAct:()=>!W.__MOJIN_FLOOR_UI__?.history?.()});
 for(const name of ['CHAT_CHANGED','MESSAGE_DELETED','MESSAGE_SWIPED','MESSAGE_UPDATED']){
   const off=listen(name,()=>registry.sync());if(off)stops.push(off);
 }
 return Object.freeze({registry,destroy(){
   if(dead)return;dead=true;registry.destroy();
   for(const off of stops.splice(0))try{off()}catch{}
 }});
}
`);
// Keep the published modules immutable. Both update paths use only the active turn.
function section(text,start,end,replacement=''){
  const i=text.indexOf(start),j=text.indexOf(end,i+start.length);
  assert(i>=0&&j>i,start);
  return change(text,text.slice(i,j),replacement);
}
const plot=section(base('plot-window'),' if(safe?.MJU跳时结算回执)','\n}');
jump=section(jump,'// Retain the first accepted','function updateToken');
jump=section(jump,'  if(safe?.[JUMP_RECEIPT])','  return true;');
jump=section(jump,'  const settled=slot&&settledReceipt','  if(!q)return false;',`  if(slot&&alreadySettled(q)){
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
`);
jump=section(jump,'function retryFor(q)','function settlementContext()',`function alreadySettled(q){return turnComplete(q)&&turn.settled===true}
function markSettled(v,token){
  const q=currentRequest();
  if(!v?.stat_data||token!==turn||!turnComplete(q)||turn.settled)return;
  turn.settled=true;
  const before=selectedData()?.stat_data;
  turn.buffer={before:before?{old:{stat_data:jumpClone(before)}}:null,after:{stat_data:jumpClone(v.stat_data)}};
}
`);
jump=section(jump," if(['regenerate','swipe'].includes(type)&&"," if(jumpInjection&&");
jump=section(jump,'b.时间=r.time;return {scope:','\n}', 'b.时间=r.time;return turn;');
jump=change(jump,',retryAttempt=null;',';');
jump=jump.replaceAll('settledReceipt(q)','alreadySettled(q)').replaceAll('retryAttempt=null;','');
jump=change(jump,", JUMP_RECEIPT='MJU跳时结算回执'",'');
jump=change(jump,',[JUMP_RECEIPT]:v[JUMP_RECEIPT]','');
// A departure is scoped to the current turn. No route is retained after sending.
function wireTrips(text){
  text=section(text,'// Shared with the built-in preview. This is message metadata','function travelClock(', "const tripTitles={fast:'快速旅行',normal:'普通旅行'};\n");
  text=change(text,'travel receipts','travel requests');
  text=change(text,'自由创作一次遭遇。沿用该处时间和地名，等我回应，不要提前抵达。','创作一次遭遇。本次旅行在选定地点结束，按该点时间和地图全名更新时空，等我回应。不要抵达原目的地，也不要自动接着赶路。');
  text=section(text,'function travelMessage(q){',"q.way==='rail'?","function travelBody(q){\n  const how=");
  text=section(text,"  if(typeof q.carry==='boolean'){",'function validTravel(q)',`  const party=q.carry?'我带当前在场的角色同行，离场或已归档的角色不随行。':'当前角色不随行。';
  return start+party+scene+(q.stop?'':'本次旅行至此结束。地点照写学区和地图全名，不另换店名或分店。')+'按实际经过更新时空和在场人物。';
}
`);
  text=section(text,"  if(!q||Object.hasOwn(q,'carry')",'q.services&&!text(q.services,220)',`  if(!q||typeof q.carry!=='boolean'||!Object.hasOwn(tripTitles,q.mode)||!id(q.a)||!id(q.b)||q.a===q.b||
    !text(q.from,170)||!text(q.to,80)||travelPlace(q.from)?.[0]!==q.a||travelPlace(q.to)?.[0]!==q.b||
    `);
  text=change(text,'&&text(p.place,160);','&&text(p.place,160)&&id(travelPlace(p.place)?.[0])&&![q.a,q.b].includes(travelPlace(p.place)[0]);');
  return change(text,'  return !q.stop||q.stop.candidates.every',`  if(travelPlace(s.时空.地点)?.[0]!==q.a)return false;
  return !q.stop||q.stop.candidates.every`);
}
bar=wireTrips(bar);
bar=section(bar,'function tripFingerprint(m){','function tripAccess(s)');
bar=section(bar,'    if(info.last){','    return info;');
bar=section(bar,'  const archive=access.last;', '  const active=()=>!dead&&liveMap===session',`  return {ready:true,seed:key};
}
function travelAction(session,m,s,access,send){
  if(m.action!=='tripRequest')return false;
`);
bar=section(bar,"  if(m.action==='forgetTrip'){",'  const q=m.request;');
bar=change(bar,"q.mode==='continue'&&q.b!==access.last?.q.b||",'');
bar=change(bar,'途中暂停','在遭遇地点结束');
bar=change(bar,'正文决定停留点','在选定遭遇地点结束');
bar=section(bar,'    if(next.last){','    access=next;');
bar=change(bar,'message=travelMessage(q);','message=travelBody(q);');
bar=change(bar,'previewText.textContent=travelMessage(q);','previewText.textContent=travelBody(q);');
jump=wireTrips(change(jump,'const jumpMessage=r=>',actionMessage+'\nconst jumpMessage=r=>actionMessage("jump",jumpBody(r));\nconst jumpBody=r=>'));
jump=section(jump,'// Look up only the newest travel request','async function travelSubmit(',`function travelMessage(q){return actionMessage(q.mode,travelBody(q))}
function travelAccess(){return {stamp:jumpContext(null,true).stamp}}
`);
jump=section(jump,'    const r={...q,ticket:nonce()', '    attempted=true;',`    const before=tripFingerprint(current()[base.id]);
    const message=travelMessage(q);
`);
jump=change(jump,'message,data:{[TRIP_DATA]:r}','message');
jump=section(jump,'tripFingerprint(current()[base.id])!==r.base',"      throw Error('未能核对当前旅行请求')",`tripFingerprint(current()[base.id])!==before||!current()[id]?.is_user||current()[id].mes!==message)
`);
const inline={opening,floor,'status-bar':bar,'module-hub':hub,'time-jump':jump,schema,'plot-window':plot};
for(const [n,text] of Object.entries(inline)){
  const entry=manifest.files[n];
  entry.bytes=Buffer.byteLength(text);
  entry.sha256=createHash('sha256').update(text).digest('hex');
  fs.writeFileSync(dir+n+'.js',text);
}
// The v3 base already hosts split terminal data. Only the older adapter needs extraction.
const condition="else if(bridge&&m.ref===bridge.ref&&n==='terminal-data')";
assert.equal(prefix.split(condition).length,2);
const adapter={version:manifest.version,ref:manifest.ref,inline};
let boot=change(prefix,'async function measure(){',repair+'\nasync function measure(){');
boot=change(boot,'measure,clearCache};','measure,clearCache,repair};');
// Background checks may announce a version but never stage it during play.
boot=change(boot,boot.slice(boot.indexOf('if(!force&&S.compatible(latest,base)'),boot.indexOf("}catch(_){note='检查失败，保留当前版本'")),'');
boot=change(boot,'channel:label,current,note','channel:label,current,note,canInstall:updateable(),latest:latest?.version');
boot=change(boot,'ui.clearCache=async()=>{','ui.maintain='+maintain+';\nui.clearCache=async()=>{');
loader.content=boot.replace(condition,"else if(bridge?.original&&m.ref===bridge.ref&&n==='terminal-data')")+marker+JSON.stringify(manifest)+','+JSON.stringify(adapter)+');\n';
new Script(loader.content);
data.creator_notes='综合预览 01。含新版建档、技能与消息卡面、单次旅行和世界地图，变量观测常开。其他资源沿用远程 0.33.1，首次需联网。仅供新聊天测试，请单独绑定随卡世界书，勿与正式卡同时启用。';
assert.equal(data.character_book.entries.length,508);
fs.writeFileSync(dir+'MoJinUniverse-origin-test.json',JSON.stringify(card)+'\n');
console.log(data.name,Object.keys(inline));
