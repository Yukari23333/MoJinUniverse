const stableVersion=process.env.MJU_RELEASE_TEST||(process.env.MJU_STABLE_0340?'0.34.0':null);
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const dir=stableVersion?'dist/'+stableVersion+'/':'local-output/origin/';
const rows=JSON.parse(read(stableVersion?'cards/'+stableVersion+'/MoJinUniverse-'+stableVersion+'-remote.json':dir+'MoJinUniverse-origin-test.json')).data.character_book.entries;
const plot=read(dir+'plot-window.js');
const part=(a,b)=>plot.slice(plot.indexOf(a),plot.indexOf(b,plot.indexOf(a)));
const world=Function(part('function movePerson(','const WINDOW_MARK=')+
  part('function projectBookFacts(','function deriveChronologyView(')+
  'return {timeline,chapterStates,validator,eventFlags,projectBookFacts,ARC_META,applyTurnOperations,knownEvents}')();
async function run(date,modify=()=>{}){
  const s=JSON.parse(rows.find(e=>e.id===0).content);
  Object.assign(s.时空,{日期:'2019-07-11',时间:'11:39'});
  modify(s);
  const old={stat_data:s},chat=[{mes:'start'},{mes:'ready'}],events={};
  let request,prompt,extra=false,live;
  const source={identity:()=>'A',state:()=>s,validate:v=>world.validator.safeParse(v).success,
    flags:world.eventFlags,timeline:()=>world.timeline,chapters:()=>world.ARC_META,
    facts:world.projectBookFacts,label:r=>r.comment,resolveBook:async()=>({rows})};
  const gate={assertIdle(){},acquire:()=>({}),owns:()=>true,reason:()=>null,release(){}};
  const win={document:{},SillyTavern:{getContext:()=>({chat})},__MJU_DATE_WINDOW__:{jumpSource:source},
    __MJU_EVENT_STATE__:{operationGate:gate,chapterStates:world.chapterStates},Event,addEventListener(){},removeEventListener(){},dispatchEvent(){}};
  win.parent=win;
  const mocks={window:win,eventOn:(k,f)=>{events[k]=f},tavern_events:new Proxy({},{get:(_,k)=>k}),
    Mvu:{getMvuData:o=>o.message_id===3?live:old,isDuringExtraAnalysis:()=>extra,
      replaceMvuData:async v=>{live=structuredClone(v)}},
    getVariables:o=>o.type==='chat'?{MoJin建档:{ready:true}}:o.message_id===2?request:{},
    getLastMessageId:()=>chat.length-1,createChatMessages:async([item])=>{
      request=item.data;chat.push({mes:item.message,is_user:true});
    },triggerSlash:async()=>{},injectPrompts:([p])=>{prompt=p;return {uninject(){}}}};
  Function(...Object.keys(mocks),read(dir+'time-jump.js'))(...Object.values(mocks));
  const j=win.__MJU_TIME_JUMP__;
  await j.commitJump(date,'00:00',j.jumpPreview(date,'00:00').stamp);
  assert(prompt.content.includes('完整编号=本轮已证实的具体结果'));
  assert(prompt.content.includes('未交代移动就沿用原地点'));
  assert(prompt.content.indexOf('【变量提交前核对】')>prompt.content.indexOf('参考资料（按时间先后'));
  assert.equal(j.settlementContext().可按事实核对,undefined);
  extra=true;
  const index=j.settlementContext().可按事实核对;
  assert(JSON.stringify(index).length<=9002);
  for(const line of index)assert(prompt.content.includes(line.split('｜')[0]+'｜'));
  extra=false;
  chat.push({mes:'done',swipe_id:0});
  await events.GENERATION_ENDED();
  assert.deepEqual(j.settlementContext().可按事实核对,index);
  const v=structuredClone(old);
  const receipt=j.applyTarget(v,old);
  assert(receipt);
  assert.equal(v.stat_data.时空.日期,date);
  assert.equal(v.stat_data.时空.时间,'00:00');
  assert.deepEqual(v.stat_data.篇章管理,s.篇章管理);
  const token=j.updateToken();
  j.markSettled(v,receipt);
  assert(!('MJU跳时结算回执' in v));
  assert.equal(j.settlementContext(),null);
  function duplicate(expected){
    const next=structuredClone(old);
    assert(j.holdUpdate(next,old,token));
    assert.deepEqual(next.stat_data,expected.stat_data);
  }
  duplicate(v);
  live=structuredClone(old);
  duplicate(v);
  live=structuredClone(v);
  Object.assign(live.stat_data.时空,{地点:'手动修改',时间:'09:17'});
  duplicate(live);
  duplicate(live);
  chat.at(-1).swipe_id=1;
  live.stat_data.时空.地点='另一候选';
  duplicate(live);
  assert.equal(j.settlementContext(),null);
  await events.GENERATION_AFTER_COMMANDS('regenerate');
  live=structuredClone(old);
  assert(j.holdUpdate(structuredClone(old),old,j.updateToken(),(next,prev)=>{
    const t=j.applyTarget(next,prev);
    assert(t);
    j.markSettled(next,t);
    return true;
  }));
  await events.GENERATION_ENDED();
  assert.equal(live.stat_data.时空.日期,date);
  assert(!('MJU跳时结算回执' in live));
  return {index,v};
}
const ids=['IDX-190712-A','IDX-190713-A'];
const {index,v}=await run('2019-08-01');
for(const [i,title] of ['土御门想找妹妹','游戏厅邀约'].entries())
  assert(index.some(line=>line.startsWith(ids[i]+'｜'+title)));
v.stat_data.本轮操作=ids.map(事件=>({类型:'完成',事件}));
const report=world.applyTurnOperations(v.stat_data,{knownEvents:world.knownEvents,chapterMeta:world.ARC_META,jump:true});
assert.deepEqual(report.rejected,[]);
for(const id of ids)assert(v.stat_data.篇章管理.篇章.IDX.已完成.includes(id));
const midnight=await run('2019-07-12');
assert(midnight.index.some(line=>line.startsWith('IDX-190711-A')));
assert(!midnight.index.some(line=>ids.includes(line.split('｜')[0])));
const stopped=await run('2019-08-01',s=>{
  s.篇章管理.篇章.IDX={进展:'',已完成:[],参与:'未参与',排除:[ids[0]],中止:true};
});
assert(!stopped.index.some(line=>line.startsWith('IDX-')));
const excluded=await run('2019-08-01',s=>{
  s.篇章管理.篇章.IDX={进展:'',已完成:[],参与:'未参与',排除:[ids[0]]};
});
assert(!excluded.index.some(line=>line.startsWith(ids[0])));
await run('2019-12-31');
console.log('PASS independent settlement, midnight, stopped chapters, bounded review, swipe isolation and explicit event writes',index.length);
