import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../local-output/r20/'+f,import.meta.url),'utf8');
const js=n=>read('runtime/'+n+'.js');
const remote=JSON.parse(read('MoJinUniverse-0.32.0-r20-remote.json')).data;
const script=remote.extensions.tavern_helper.scripts[0].content;
const base=JSON.parse(script.match(/void bootstrap\((.*)\);\n$/)[1]);
const initial=JSON.parse(remote.character_book.entries.find(e=>e.comment.startsWith('[InitVar]')).content);
const cp=structuredClone;
const target=['2019-07-12','00:00'];
function fixture(pause=''){
 const events={},messages=[{mes:'<MJU建档>'},{mes:'start'}],old={stat_data:cp(initial)};
 const x={events,messages,old,scope:'A',writes:0,prompts:0,triggers:0,reply:cp(old),locked:false};
 const wait=new Promise(resolve=>x.resume=resolve);
 let reads=0,request;
 const gate={assertIdle(){},acquire(){x.locked=true;return {}},reason:()=>null,owns:()=>x.locked,release(){x.locked=false}};
 const source={identity:()=>x.scope,state:()=>old.stat_data,validate:()=>true,
  flags:()=>({next:{},blocked:{},excluded:{}}),timeline:()=>[],chapters:()=>({}),
  async resolveBook(){if(++reads===pause)await wait;return {rows:[]}}};
 const win={document:{},SillyTavern:{getContext:()=>({chat:messages})},__MJU_DATE_WINDOW__:{jumpSource:source},
  __MJU_EVENT_STATE__:{operationGate:gate},Event,addEventListener(){},removeEventListener(){},dispatchEvent(){}};
 win.parent=win;
 const mocks={window:win,eventOn:(k,fn)=>{events[k]=fn},tavern_events:new Proxy({},{get:(_,k)=>k}),
  Mvu:{getMvuData:o=>o.message_id===1?old:x.reply,replaceMvuData(v,o){assert.equal(o.message_id,3);x.reply=v;x.writes++}},
  getVariables:o=>o.type==='chat'?{MoJin建档:{ready:true}}:o.message_id===2?request:{},
  getLastMessageId:()=>messages.length-1,createChatMessages:async([item])=>{
   request=item.data;messages.push({mes:item.message,is_user:true});if(pause==='insert')await wait;
  },triggerSlash:async()=>{x.triggers++;if(pause==='slash')await wait},
  injectPrompts:()=>{x.prompts++;return {uninject:()=>x.prompts--}}};
 Function(...Object.keys(mocks),js('time-jump'))(...Object.values(mocks));
 const j=x.j=win.__MJU_TIME_JUMP__;
 x.start=()=>j.commitJump(...target,j.jumpPreview(...target).stamp);
 x.add=()=>messages.push({mes:'partial',swipe_id:0});
 // Execute the real variable handoff from the packaged plot module.
 const p=js('plot-window'),body=p.slice(p.indexOf('  function finish(v,old)'),p.indexOf('  if(v?.stat_data)await syncWindow',p.indexOf('  function finish(v,old)')));
 assert.ok(body.includes('holdUpdate'));
 const update=Function('jump','v','old','owner','applyTurnOperations','knownEvents','ARC_META','updateHistoryLine',body);
 x.update=(token=j.updateToken())=>{
  const v=cp(old);v.stat_data.时空.日期=target[0];v.stat_data.时空.地点='changed';
  update(j,v,old,{jump:token},()=>({rejected:[]}),[],{},()=>{});
  x.reply=v;return v;
 };
 return x;
}
for(const stage of [1,'insert',2,'slash'])for(const event of ['GENERATION_STOPPED','GENERATION_CANCELLED','CHAT_CHANGED']){
 const x=fixture(stage),flight=x.start();
 await new Promise(r=>setImmediate(r));
 if(event==='CHAT_CHANGED')x.scope='B';
 x.events[event]();x.resume();await assert.rejects(flight);
 assert.equal(x.messages.length,stage===1?2:3);assert.equal(x.prompts,0);assert.equal(x.triggers,stage==='slash'?1:0);
 assert.equal(x.locked,false);assert.equal(x.j.settlementContext(),null);
}
console.log('PASS 12 submission boundaries: book preflight, insertion, prompt and slash');
for(const event of ['GENERATION_CANCELLED','GENERATION_STOPPED']){
 const x=fixture();await x.start();x.add();
 const before=x.j.updateToken();x.events[event]();await x.events.GENERATION_ENDED();
 assert.equal(x.j.settlementContext(),null);assert.equal(x.prompts,0);
 assert.equal(x.j.applyTarget(cp(x.old),x.old),false);
 assert.deepEqual(x.update().stat_data,x.old.stat_data);
 await x.events.GENERATION_AFTER_COMMANDS('regenerate');x.messages[3].mes='new reply';
 await x.events.GENERATION_ENDED();
 assert.deepEqual(x.update(before).stat_data,x.old.stat_data);
 const v=x.update();assert.ok(v.MJU跳时结算回执);assert.equal(v.stat_data.时空.日期,target[0]);
 assert.equal(x.j.settlementContext(),null);
}
for(const mode of ['success','stop','swipe','edit','other','mismatch','blank']){
 const x=fixture();await x.start();x.add();
 assert.deepEqual(x.update().stat_data,x.old.stat_data);
 if(mode==='stop')x.events.GENERATION_STOPPED();
 if(mode==='swipe')x.messages[3].swipe_id++;
 if(mode==='edit')x.messages[3].mes='edited';
 if(mode==='blank')x.messages[3].mes=' ';
 if(mode==='mismatch')x.reply.stat_data.时空.地点='manual';
 if(mode==='other'){x.scope='B';x.events.CHAT_CHANGED()}
 await x.events.GENERATION_ENDED();await x.events.GENERATION_ENDED();
 assert.equal(x.writes,mode==='success'?1:0,mode);
 if(mode==='success'){assert.ok(x.reply.MJU跳时结算回执);assert.equal(x.reply.stat_data.时空.地点,'changed')}
}
console.log('PASS partial stop, stale MVU on retry, early/late result, duplicate end, edit/swipe/chat isolation');
for(const name of ['card-manager','opening','status-bar']){
 assert.doesNotMatch(js(name),/__MOJIN_RELEASE_UI__/);assert.match(js(name),/window.__MJU_RELEASE_R20__/);
}
assert.doesNotMatch(js('book-manager'),/检查远程发布/);
assert.match(js('book-manager'),/获取本卡配套世界书（固定 r18）/);
const start=script.indexOf('async function toggleChannel()');
const toggle=Function('S','W','window','base', "const c='testing',label='测试',dead=false,ready=true,ui=window.__MJU_RELEASE_R20__,notify=()=>{};let busy=false,note='';"+
 script.slice(start,script.indexOf(' const diagnostics=',start))+'return async()=>{await toggleChannel();return note}');
for(const mode of ['offline','incompatible','cached','quota','download','decline','vanished','old']){
 let cached=mode==='cached',saved='',reload=0,asked=0;
 const w={__MJU_RELEASE_R20__:{},confirm:()=>{asked++;return mode!=='decline'},location:{reload:()=>reload++}};
 const S={cache:async()=>cached,latest:async()=>{if(mode==='offline')throw Error('offline');return base},
 compatible:()=>mode!=='incompatible',cmp:()=>mode==='old'?-1:0,prepare:async()=>{cached=mode!=='quota';if(mode==='vanished')delete w.__MJU_RELEASE_R20__},
 setChannel:k=>{saved=k;return true}};
 await toggle(S,w,w,base)();
 const ok=['cached','download'].includes(mode);
 assert.equal(saved,ok?'stable':'',mode);assert.equal(reload,Number(ok));assert.equal(asked,Number(ok||mode==='decline'));
}
console.log('PASS fixed book label and 8 channel checks including offline, quota, incompatible and unload');

