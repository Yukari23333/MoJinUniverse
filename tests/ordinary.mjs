import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {gunzipSync} from 'node:zlib';
import ejs from 'ejs';
import {jumpBatches} from '../src/ordinary-jump.mjs';
const require=createRequire(import.meta.url);
const z=require('zod').z;
const data=JSON.parse(fs.readFileSync('cards/0.45.7/MoJinUniverse-0.45.7-inline.json')).data;
assert.equal(data.character_version,'0.45.7');
const entries=data.character_book.entries, get=id=>entries.find(x=>x.id===id).content;
const scripts=data.extensions.tavern_helper.scripts;
const [,s,p,o,b,h,,f,,,t,c]=scripts.map(x=>x.content);
const part=(txt,start,end)=>{const i=txt.indexOf(start),j=txt.indexOf(end,i+start.length);assert(i>=0&&j>i,start);return txt.slice(i,j)};
const line=(str,start)=>str.split('\n').find(l=>l.startsWith(start))+'\n';
assert.equal(entries.length,513);assert.equal(data.extensions.world,data.name);
const frontIds=[608,427,599,600,601,602,2,604,605,606,607,3,603,0,1];
assert.deepEqual(entries.slice(0,frontIds.length).map(x=>x.id),frontIds);
assert(entries.every((x,i)=>x.extensions.display_index===i));
assert.deepEqual(entries.slice(6,13).map(x=>x.comment),['变量更新总则','时空更新','人物更新','能力更新','剧情更新','变量输出格式','跳时结算'].map(title=>'[mvu_update][变量]'+title));
assert.deepEqual(entries.slice(13,15).map(x=>x.comment),['[变量][InitVar]初始变量','[变量]变量列表']);
assert.deepEqual(entries.filter(x=>x.comment.includes('[mvu_plot]')).map(x=>x.id),[427,599,600,601,602]);
assert(entries.filter(x=>x.comment.includes('[mvu_plot]')).every(x=>x.comment.startsWith('[mvu_plot][规则]')));
assert.deepEqual(entries.filter(x=>x.comment.startsWith('[mvu_update]')).map(x=>x.id),[2,604,605,606,607,3,603]);
assert(entries.find(x=>x.id===608).constant&&get(608).includes('终阶需玩家确认'));
assert(!scripts.some(x=>x.content.includes('主角知情'))&&!get(605).includes('主角知情'));
assert(!s.includes('依据:')&&!p.includes('op.依据')&&!get(3).includes('依据'));
assert.equal(scripts.length,12);
for(const x of scripts)execFileSync(process.execPath,['--input-type=module','--check'],{input:x.content,stdio:'pipe'});
const hashes=new Map(JSON.parse(b.match(/expectedTitles=new Map\((.+)\);/)[1]));
for(const x of entries)assert.equal(hashes.get(x.comment),x.content.trim()?createHash('sha256').update(x.content.trim()).digest('hex'):'',x.comment);
assert.deepEqual(JSON.parse(h.match(/const BOOK_CONTRACT=(.+);/)[1]).rules,entries.filter(x=>/^\[(InitVar|mvu_plot|mvu_update|变量|规则)\]/.test(x.comment)).map(x=>x.comment).sort());
assert.deepEqual(JSON.parse(c.match(/const bookTitles=(.+);/)[1]),Object.fromEntries(entries.map(x=>[x.id,x.comment])));
const contract=JSON.parse(h.match(/const BOOK_CONTRACT=(.+);/)[1]);
Function('entries','contract',part(h,'const canonical=','export function validateManifest')+'validateContract(entries,contract);')(entries,contract);
const switches=Function(line(p,'const WINDOW_MARK=')+line(p,'const LEGACY_WINDOW_MARK=')+line(p,'const castLabel=')+
 part(p,'const PROSE_RULES=','function windowPick(')+'return {fullWindowOwned,prosePick};')();
assert(switches.fullWindowOwned(entries));
assert(switches.prosePick(entries.find(x=>x.id===599),{speakerAvatars:true}));
assert.equal(switches.prosePick(entries.find(x=>x.id===602),{sandboxMode:false}),false);
assert.equal(switches.prosePick(entries.find(x=>x.id===608),{}),null);
const template=gunzipSync(Buffer.from(b.match(/try\{payload="([^"]+)/)[1],'base64')).toString();
const html=Function('template711',line(b,'    const html=[template711')+'return html;')(template);
assert(html.includes('if(p.historical||p.present')&&html.includes('300 米')&&!html.includes('p.known'));
let js=0;
for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)){
 if(!m[1].trim()||!m[0].startsWith('<script>'))continue;
 Function(m[1]);js++;
}
assert(js>0);
const schema=Function('z',part(s,'const knownEvents=','$(()=>registerMvuSchema').replaceAll('export ','')+'return Schema')(z);
const init=()=>schema.parse(JSON.parse(get(0)));
const plot=Function(p.slice(0,p.indexOf('const win='))+part(p,'const CHRONOLOGY=','// Direct focus controls')+part(p,'const storyTitles=','const eventStateController=')+
 'return {timeline,profiles,chapterStates,canSettleAt,eventFlags,validator,knownEvents,ARC_META,applyTurnOperations,windowSelection,ordinaryView,read:s=>({date:s.时空.日期,...eventFlags(s),...windowSelection(s),...deriveChronologyView(s,CHRONOLOGY)})}')();
const apply=(base,ops,edit=()=>{},consent=()=>false)=>{
 const copy=structuredClone(base);edit(copy);copy.本轮操作=ops;
 const next=schema.parse(copy),log=plot.applyTurnOperations(next,{base,consent,knownEvents:plot.knownEvents,chapterMeta:plot.ARC_META});
 assert.deepEqual(log.rejected.map(x=>x.reason),consent.decline?['未确认终阶，保留满进度']:[]);assert.deepEqual(schema.parse(next),next);
 return next;
};
const make=Function('state',o.slice(0,o.indexOf('const W=')).replace('(function(){','return (function(){')+['const hasOwn=','const STORY_PRESETS=','const openingCast=','const presetOf=','function enforcePreset(','const ranks=','const maxProgress=','const capProgress='].map(k=>line(o,k)).join('')+
 ['const plainAbilityName=','const abilityName=','const validAbilityName=','const validOpeningDate='].map(k=>line(o,k)).join('')+
 part(o,'function fullBirthday','function validate(){')+part(o,'const referenceDate=', 'const same=')+'return makeStat();})()');
let origin;
for(const preset of ['CUSTOM','A','B','C','D']){
 const state={preset,side:'science',rank:'Level 0 · 无能力者',age:'14',gender:'女',ability:'光谱折叠',name:'测验',date:'2019-07-19',time:'08:00',location:'学园都市',identity:'学生；社员',relations:[{name:'御坂美琴',relation:'朋友、同学',date:'',present:true}]};
 state.path='Kabbalah';
 const x=make(state);assert.deepEqual(schema.parse(x),x);
 if(preset==='CUSTOM'){origin=x;assert.deepEqual(x.主角.关系.御坂美琴,{结识日期:null,当前关系:['朋友','同学']});assert.equal(x.主角.出生日期.length,10);assert.equal(x.主角.年龄,14)}
}
const fake=init();fake.人物.原创店员={};assert(!schema.safeParse(fake).success);
delete fake.人物.原创店员;fake.主角.关系.原创店员={当前关系:[]};assert(!schema.safeParse(fake).success);
const hero=origin.主角;const second=structuredClone(origin);second.主角.能力.另一个=hero.能力.光谱折叠;assert(!schema.safeParse(second).success);
const who='御坂美琴';
const census=init();census.时空.日期='2019-07-19';
for(const n of Object.values(JSON.parse(fs.readFileSync('src/cast-index.json'))))census.人物[n]={};
const roster=schema.parse(census),allPeople=Object.values(roster.人物);
assert.equal(allPeople.length,187);assert.equal(allPeople.filter(x=>x.出生日期).length,166);
assert.equal(plot.ordinaryView(roster).出生日期为卡内自设的人物.length,18);
assert.equal(roster.人物.心理定规.出生日期,roster.人物.狱彩海美.出生日期);
assert.equal(roster.人物.海原光贵.年龄,17);
assert.equal(roster.人物.欧提努斯.出生日期,null);
assert.equal(roster.人物['克兰斯·R·察尔斯基'].年龄,15);
assert.equal(apply(roster,[],s=>s.时空.日期='2020-05-26').人物.海原光贵.年龄,18);
const openingAt=(date,met='',name=who)=>make({
 preset:'CUSTOM',side:'science',rank:'Level 0 · 无能力者',name:'测试',ability:'光谱折叠',date,time:'08:00',location:'学园都市',identity:'学生',
 relations:[{name,relation:'朋友',date:met,present:true}]
});
assert.throws(()=>openingAt('2001-07-19'),/尚未出生或形成/);
assert.throws(()=>openingAt('2001-07-19','','海原光贵'),/尚未出生或形成/);
assert.throws(()=>openingAt('2019-07-19','2005-05-01'),/尚未出生或形成/);
assert.throws(()=>openingAt('2019-07-19','2015-12-31','鸣护艾丽莎'),/尚未出生或形成/);
assert.equal(openingAt('2005-05-02').人物[who].年龄,0);
assert.equal(openingAt('2019-07-19','2005-05-02').主角.关系[who].结识日期,'2005-05-02');
assert(!o.includes('术式名称')&&o.includes('核心魔法能力名称'));
assert(!get(427).includes('区分直接参与')&&!html.includes("pair('待核对'"));
assert(!b.includes('待核对事件')&&!html.includes('.pending.includes(')&&!html.includes('本局进展'));
const powerCard=Function('esc','plain','ico','infoRow',part(html,'function abilityCard','function linksOf')+'return abilityCard;')(String,String,()=>'',()=>'');
for(const skill of [{体系:'科学侧',等级:5},{体系:'魔法侧',路径:'Kabbalah',层级:'物质世界',位阶:'王国'},{体系:'其他'}]){
 const npc=apply(origin,[],s=>{s.人物[who].能力={测试:skill}});
 const power=npc.人物[who].能力.测试;
 assert(!('进度' in power));
 assert(!powerCard(['测试',power]).includes('等级进度'));
 power.进度=1;assert(!schema.safeParse(npc).success);
}
assert(powerCard(Object.entries(hero.能力)[0]).includes('等级进度'));
const campus='日本-学园都市-第7学区-常盘台中学';
let x=apply(origin,[{类型:'离场',姓名:who}],s=>{s.时空.地点=campus;Object.assign(s.人物[who],{地点:'常盘台钟楼',定位时间:'当前'})});
assert.equal(x.人物[who].定位时间,'2019-07-19 08:00');
for(const stamp of [null,'2019-07-19 07:30']){
 const away=apply(origin,[{类型:'离场',姓名:who}],s=>Object.assign(s.人物[who],{地点:'常盘台钟楼',定位时间:stamp}));
 assert.equal(away.人物[who].定位时间,stamp);
}
assert.equal(apply(x,[],s=>s.人物[who].定位时间='2019-07-18 12:00').人物[who].定位时间,x.人物[who].定位时间);
const {map,resolve,points}=Function(part(b,'function placeResolver(rows)','const travelPlace=')+line(b,'const travelPlace=')+
 part(b,'const mapPoints=','// Only the host')+'return {map:terminalPositions,resolve:travelPlace,points:mapPoints};')();
assert.equal(map(x,false)[0].name,who);assert(!map(x,false)[0].historical);
const far=structuredClone(x);far.人物[who].地点='常盘台泳池';
assert.equal(map(far,false).length,0);assert.equal(map(far,true).length,1);
const missing=structuredClone(x);missing.时空.地点='未收录地点';assert.equal(map(missing,false).length,0);
const atHome=structuredClone(x);atHome.人物[who].地点=campus;assert.equal(map(atHome,false).length,1);
const net=JSON.parse(line(html,'const transitData=(').trim().slice('const transitData=('.length,-1));
for(const l of net.lines.slice(0,2)){
 const units=l.paths.reduce((km,path)=>km+path.slice(1).reduce((n,pt,i)=>n+Math.hypot(pt[0]-path[i][0],pt[1]-path[i][1]),0),0);
 assert.equal(Number((units*.04555).toFixed(1)),l.km);
}
for(const script of [b,t]){
 const current=Function('travelPlace',part(script,'function travelPeopleCurrent(q,s){','\n}')+'\n} return travelPeopleCurrent;')(resolve);
 const request={a:resolve(campus)[0],stop:{candidates:[{place:'常盘台钟楼',names:[who]}]}};
 assert(current(request,x));assert(!current(request,far));
}
const id=resolve('常盘台钟楼')[0],saved=points[id],[cx,cy]=points[resolve(campus)[0]];
for(const metres of [299.999,300,300.001]){
 points[id]=[cx+.6*metres/45.55,cy+.8*metres/45.55];
 assert.equal(map(x,false).length,Number(metres<=300));
}
points[id]=saved;
x=apply(x,[],s=>s.时空.时间='09:00');
assert(map(x,false)[0].historical&&map(x,true)[0].historical);
assert.equal(map(x,false)[0].observed,'2019-07-19 08:00');
assert(html.includes('含旧定位')&&html.includes('旧定位标注时间'));
const phone=Function(line(c,'const clean=')+part(c,'function recent(r)','function decode(')+'return prompts;')();
const msg=phone(x,{rows:[]},[{members:[who]}],null,{});const dataPhone=JSON.parse(msg[1].content).人物[0];
assert.equal(dataPhone.与主角,'朋友、同学');assert(!dataPhone.已知地点);
x=apply(x,[{类型:'归档人物',姓名:who}]);
const channels=Function(line(c,'const field=')+part(c,'function eligible(s,name)','function pickConversation')+'return channels;')();
const contacts={contacts:[who,'无档案',x.主角.姓名],groups:[{name:'同学',members:[who,'无档案']}]};
assert.deepEqual(channels(contacts,x),[{kind:'私信',target:who,members:[who]},{kind:'群聊',target:'同学',members:[who]}]);
assert.deepEqual(channels({contacts:[],groups:[]},x),[]);
const archived={index:1,name:who,分组:'已归档'};
const inbox=Function('byName',line(html,'  const members=g=>')+line(html,'  const eligible=p=>')+'return {members,eligible}')(new Map([[who,archived]]));
assert(inbox.eligible(archived));assert(!inbox.eligible({index:0}));
assert.deepEqual(inbox.members(contacts.groups[0]),[who]);
assert.equal(x.人物[who].分组,'已归档');
x=apply(x,[{类型:'入场',姓名:who}]);assert.equal(x.人物[who].分组,'在场');
x=apply(x,[],s=>s.时空.日期='2020-05-02');assert.equal(x.人物[who].年龄,15);
const trials=plot.profiles.tracks;
let steps=0;
for(const [path,list] of Object.entries(trials)){
 const science=path==='science';
 for(const [i,r] of list.entries()){
  if(!r.cap)continue;
  const base=init();
  base.主角.能力.测试={进度:r.cap-1,效果:'测试',...science?{体系:'科学侧',等级:i}:{体系:'魔法侧',路径:path,层级:r.layer,位阶:r.rank,魔法名:''}};
  const growth={类型:'能力成长',档次:'有效练习',满足突破:false};
  const full=apply(base,[growth]);assert.equal(full.主角.能力.测试.进度,r.cap);
  growth.档次='无成长';growth.满足突破=true;
  if(!list[i+1].cap)assert.equal(apply(full,[growth],undefined,Object.assign(()=>false,{decline:true})).主角.能力.测试.进度,r.cap);
  const next=apply(full,[growth],undefined,()=>true).主角.能力.测试;
  assert.equal(next.进度,0);assert.equal(plot.profiles.row(next),list[i+1]);steps++;
 }
 for(const [i,档次] of ['无成长','有效练习','克服限制','重大成果'].entries()){
  const base=init();
  base.主角.能力.测试={进度:0,效果:'',...science?{体系:'科学侧',等级:3}:{体系:'魔法侧',路径:path,层级:list[0].layer,位阶:list[0].rank,魔法名:''}};
  assert.equal(apply(base,[{类型:'能力成长',档次,满足突破:false}]).主角.能力.测试.进度,[0,5,10,20][i]*(science?1:3));
 }
}
assert.equal(steps,24);
const next=apply(origin,[{类型:'完成',事件:'IDX-190720-A',实际结果:'改在街头相遇'},{类型:'排除',事件:'IDX-190719-A'}],s=>s.时空.日期='2019-07-20');
assert.equal(next.世界线变动.W001.来源,'IDX-190720-A');assert(!plot.read(next).facts.original('IDX-190720-A'));
assert(!plot.windowSelection(next).pending['IDX-190719-A']);
// The same source can describe a temporary interference, an ongoing risk or an actual replacement.
const enter='IDX-190719-A',meet='IDX-190720-A',attack='IDX-190720-B';
const arrive=apply(origin,[{类型:'完成',事件:enter}]);
const dawn=apply(arrive,[],s=>Object.assign(s.时空,{日期:'2019-07-20',时间:'07:50'}));
const normal={类型:'完成',事件:meet};
const early=structuredClone(dawn);
early.本轮操作=[normal];
const report=plot.applyTurnOperations(early,{base:dawn,knownEvents:plot.knownEvents,chapterMeta:plot.ARC_META});
assert.equal(report.rejected[0].reason,'尚未到达事件时点');
assert(!plot.read(early).facts.done(meet));
const interference=apply(dawn,[{类型:'新增世界线变动',来源:meet,事实:'衣物暂时移开后已放回'}]);
assert(!plot.read(interference).facts.affected(meet));
const original=apply(interference,[normal],s=>s.时空.时间='08:00');
assert(plot.read(original).facts.met&&plot.read(original).facts.original(meet));
assert(!original.世界线变动.W001.替代完成);
const impact={持续约束:'暂不同住',适用范围:[attack]};
const change=apply(dawn,[{...normal,实际结果:'在车站相遇',实际时间:'2019-07-20 07:47',...impact}]);
assert.deepEqual(change.世界线变动,{W001:{来源:meet,事实:'在车站相遇',实际时间:'2019-07-20 07:47',替代完成:true,...impact}});
assert(plot.read(change).facts.affected(attack)&&!plot.read(change).facts.original(meet));
assert(!plot.read(change).facts.met);
const cleared=apply(change,[],s=>Object.assign(s.世界线变动.W001,{持续约束:'',适用范围:[]}));
assert(!plot.read(cleared).facts.affected(attack)&&!plot.read(cleared).facts.original(meet));
const subsequent=apply(change,[{类型:'完成',事件:attack}]);
assert(plot.read(subsequent).facts.original(attack)&&!plot.read(subsequent).facts.affected(attack));
const evidence=apply(dawn,[{类型:'新增世界线变动',来源:meet,事实:'提前相遇',实际时间:'2019-07-20 07:46'}]);
const reused=apply(evidence,[{...normal,实际结果:'提前相遇',...impact}]);
assert.deepEqual(reused.世界线变动,{W001:{来源:meet,事实:'提前相遇',实际时间:'2019-07-20 07:46',替代完成:true,...impact}});
assert(!plot.read(reused).facts.original(meet));
const dayText=v=>ejs.render(get(91),{globalThis:{__MJU_EVENT_STATE__:{read:()=>plot.read(v)}}});
assert(dayText(interference).includes('上条晒被子'));
assert(dayText(original).includes(meet+' · 阳台相遇'));
assert(dayText(cleared).includes(meet+'（按本局变动核对）'));
console.log('PASS 0.45.7 worldbook order and routing, 300m map, birth gates, NPC abilities, archived contacts, original and alternate outcomes, scoped effects');
// Supply explicit model decisions. The script must never invent a calendar result.
const late=init();late.时空.日期='2020-01-02';
assert.deepEqual(plot.windowSelection(late).pending,{});
assert.deepEqual(apply(late,[]).篇章管理,late.篇章管理);
const deps=new Map(plot.timeline.map(([,id,parents])=>[id,parents]));
let events=0;
for(const id of deps.keys()){
 if(id==='ACF-621009-A')continue;
 const family=new Set();
 function include(k){
  if(k==='ACF-621009-A'||family.has(k))return;
  family.add(k);deps.get(k).forEach(include);
 }
 include(id);
 const done=apply(late,[...family].map(事件=>({类型:'完成',事件})));
 assert(plot.eventFlags(done).next[id],id);
 const changed=apply(late,[{类型:'排除',事件:id}]);
 assert(plot.eventFlags(changed).excluded[id],id);
 events++;
}
assert.equal(events,470);
console.log('PASS',events,'event decisions, both completed and excluded');
const stop=apply(origin,[{类型:'更新篇章',篇章:'IDX',中止:true}]);assert.equal(plot.chapterStates(stop).IDX,'已中止');
const jump=Function('source','win','jumpClone','validator','eventFlags','canSettleAt',part(t,'function planJump','function jumpPreview')+'return planJump')(()=>({timeline:()=>plot.timeline,chapters:()=>plot.ARC_META}),{__MJU_EVENT_STATE__:plot},structuredClone,plot.validator,plot.eventFlags,plot.canSettleAt);
assert(jump({stat_data:origin},'2019-07-21','00:00').candidates.length);
{
 const old={stat_data:origin},r={fromDate:origin.时空.日期,fromTime:origin.时空.时间,date:'2021-01-01',time:'00:00'};
 const {candidates}=jump(old,r.date,r.time);
 const {jumpReferences,jumpPrompt}=Function('source','windowLabel','eventFlags',part(t,'function jumpCondition','async function prepareJumpInjection')+'return {jumpReferences,jumpPrompt}')(
  ()=>({facts:s=>plot.read(s).facts,timeline:()=>plot.timeline}),e=>e.comment,plot.eventFlags);
 const refs=jumpReferences(entries,candidates,{old,r});
 const ids=refs.review.可结算编号;
 assert(get(608).includes('原作惯性')&&get(607).includes('无法确认')&&jumpPrompt({r},refs).includes('默认按原作发生'));
 assert(!get(603).includes('延、疑不操作'));
 const first='SIV-190801-A',second='SIV-190801-B';
 const prior=structuredClone(old);
 prior.stat_data.篇章管理.篇章.SIV={已完成:[],排除:[first]};
 const split=jumpReferences(entries,jump(prior,r.date,r.time).candidates,{old:prior,r});
 assert(split.text.includes(second+'｜可推演·原路线受阻'));
 assert(split.text.includes('初春饰利哆嗦着跳伞')&&split.text.includes('危机解除'));
 for(const rule of [get(608),get(607),jumpPrompt({r},refs)])assert(rule.includes('不凭空补造替代条件'));
 const disrupted=structuredClone(old);
 for(const [,id,parents] of plot.timeline){
  if(parents.length||!ids.includes(id))continue;
  const line=disrupted.stat_data.篇章管理.篇章[id.split('-')[0]]??={已完成:[]};
  (line.排除??=[]).push(id);
 }
 const blockedRefs=jumpReferences(entries,jump(disrupted,r.date,r.time).candidates,{old:disrupted,r});
 const affectedRows=blockedRefs.text.split('\n').filter(line=>line.includes('可推演·原路线受阻'));
 assert.equal(affectedRows.length,99);
 for(const line of affectedRows)assert(line.includes('原作参考，非本局事实｜'),line);
 // A simultaneous exclusion can hide gaps in chapters with multiple prerequisites.
 const edges=new Map();
 for(const [,id,parents] of plot.timeline)for(const parent of parents){
  if(!ids.includes(id)||!ids.includes(parent))continue;
  if(!edges.has(parent))edges.set(parent,[]);
  edges.get(parent).push(id);
 }
 let checked=0;
 for(const [parent,children] of edges){
  const changed=structuredClone(old);
  const line=changed.stat_data.篇章管理.篇章[parent.split('-')[0]]??={已完成:[]};
  line.排除=[parent];
  const candidates=jump(changed,r.date,r.time).candidates.filter(x=>children.includes(x.id));
  const result=jumpReferences(entries,candidates,{old:changed,r});
  for(const id of children){
   assert(result.review.可结算编号.includes(id));
   const detail=result.text.split('\n').find(row=>row.split('｜')[1]===id);
   assert(detail?.includes('原作参考，非本局事实｜'),id);
   if(id==='SIS-190823-A')assert(detail.includes('医院病床'));
   checked++;
  }
 }
 assert.equal(checked,130);
 const dates=plot.timeline.filter(row=>!row[3]&&row[0].endsWith(' 23:59'));
 for(const row of dates){
  const next=new Date(Date.parse(row[4])+86400000).toISOString().slice(0,10);
  assert(!plot.canSettleAt(row,row[4],'23:59'));
  assert(plot.canSettleAt(row,next,'00:00'));
 }
 console.log('PASS individual prerequisite checks',checked,'date-only deadlines',dates.length);
 assert(blockedRefs.text.includes('能力暂时升至 Level 1'));
 for(const [日期,时间,closed] of [['2019-08-01','23:59',false],['2019-08-02','00:00',true]]){
  const check=structuredClone(prior.stat_data);
  Object.assign(check.时空,{日期,时间});
  check.本轮操作=[{类型:'恢复',事件:first}];
  const log=plot.applyTurnOperations(check,{base:prior.stat_data,knownEvents:plot.knownEvents,chapterMeta:plot.ARC_META});
  assert.equal(log.rejected.length,Number(closed));
  assert.equal(!!plot.eventFlags(check).excluded[first],closed);
  assert.equal(jump(old,日期,时间).candidates.find(x=>x.id===first).settle,closed);
 }
 console.log('PASS 99 blocked references, unknown and historical positions, priority and midnight cutoff');
 assert(!split.review.可结算编号.includes(first)&&split.review.可结算编号.includes(second));
 assert(!split.review.可整章候选.includes('SIV'));
 function afterBlock(record,op){
  const stat=schema.parse({...prior.stat_data,时空:{...origin.时空,日期:r.date,时间:r.time},本轮操作:[op]});
  const report=plot.applyTurnOperations(stat,{base:prior.stat_data,knownEvents:plot.knownEvents,chapterMeta:plot.ARC_META,
   jump:true,batch:jumpBatches(record,split.review)});
  return {stat:schema.parse(stat),report};
 }
 const alt={类型:'完成',事件:second,实际结果:'另一次事故中救援'};
 const recordAlt='替 '+second+' 另一次事故中救援';
 const saved=afterBlock(recordAlt,alt).stat;
 assert.deepEqual(saved.篇章管理.篇章.SIV,{已完成:[second],排除:[first]});
 assert(!Object.hasOwn(saved.世界线变动.W001,'实际时间'));
 assert.equal(afterBlock(recordAlt,{...alt,实际时间:'2019-08-01'}).stat.世界线变动.W001.实际时间,'2019-08-01');
 assert.deepEqual(afterBlock('已排除事件：'+second,{类型:'批量排除',事件:[second]}).stat.篇章管理.篇章.SIV.排除,[first,second]);
 assert.match(afterBlock('已完成事件：'+second,{类型:'批量完成',事件:[second]}).report.rejected[0].reason,/缺少前提/);
 const exact=plot.timeline.find(row=>row[1]==='DEM-191220-A');
 for(const [time,expected] of [['00:59',false],['01:00',true]]){
  assert.equal(plot.canSettleAt(exact,'2019-12-20',time),expected);
  assert.equal(jump(old,'2019-12-20',time).candidates.find(x=>x.id===exact[1]).settle,expected);
 }
 const chapter={类型:'完成篇章',篇章:['SIV']},normal={类型:'批量完成',事件:['ENG-190803-C','ENG-190803-B']};
 const exclude={类型:'批量排除',事件:['ENG-190804-A']};
 const body='已完成篇章：SIV\n已完成事件：ENG-190803-C、ENG-190803-B\n已排除事件：ENG-190804-A';
 function settle(record,actions,edit=()=>{},active=true){
  const input=structuredClone(origin);
  input.时空.日期=r.date;input.时空.时间=r.time;input.本轮操作=actions;edit(input);
  const stat=schema.parse(input);
  assert.equal(stat.本轮操作.length,actions.length);
  const report=plot.applyTurnOperations(stat,{base:origin,knownEvents:plot.knownEvents,chapterMeta:plot.ARC_META,
   jump:active,batch:jumpBatches(record,refs.review)});
  assert.deepEqual(schema.parse(stat),stat);assert.deepEqual(stat.本轮操作,[]);
  return {lines:stat.篇章管理.篇章,report,stat};
 }
 const result=settle(body,[chapter,normal,exclude,chapter,normal]);
 assert.deepEqual(result.report.rejected,[]);
 assert.deepEqual(result.lines.SIV.已完成,['SIV-190801-A','SIV-190801-B']);
 assert.deepEqual(result.lines.ENG,{已完成:['ENG-190803-B','ENG-190803-C'],排除:['ENG-190804-A']});
 assert.equal(settle(body,[chapter,normal,exclude],undefined,false).report.rejected.length,3);
 assert.equal(settle('',[chapter,normal,exclude]).report.rejected.length,4);
 assert.equal(settle(body,[chapter],s=>s.时空.日期='2019-08-01').report.rejected.length,1);
 assert.equal(settle(body,[chapter],s=>s.篇章管理.篇章.SIV={已完成:[],中止:true}).report.rejected.length,1);
 assert.equal(settle(body,[chapter],s=>s.篇章管理.篇章.SIV={已完成:[],排除:['SIV-190801-B']}).lines.SIV.已完成.length,0);
 assert.equal(settle(body,[chapter],s=>s.世界线变动.W101={来源:'测试',事实:'变化',适用范围:['SIV-190801-B']}).report.rejected.length,1);
 assert.equal(settle(body+'\n疑 SIV-190801-B 条件未知',[chapter]).report.rejected.length,1);
 assert.equal(settle(body,[chapter,{类型:'排除',事件:'SIV-190801-B'}]).lines.SIV.已完成.length,0);
 assert.deepEqual(settle(body,[chapter],s=>s.篇章管理.篇章.SIV={已完成:['SIV-190801-A']}).lines.SIV.已完成,result.lines.SIV.已完成);
 const cross=settle('已完成篇章：HYO',[{类型:'完成篇章',篇章:['HYO']}]);
 assert.match(cross.report.rejected[0].reason,/前提/);assert(!cross.lines.HYO?.已完成?.length);
 const whole=settle('已完成篇章：HYO、BLD',[{类型:'完成篇章',篇章:['HYO','BLD']}]);
 assert.deepEqual(whole.report.rejected,[]);assert.equal(whole.lines.HYO.已完成.length,2);
 const bulkRecord='已完成事件：'+ids.join('、');
 const many=settle(bulkRecord,[{类型:'批量完成',事件:ids}]);
 assert.equal(many.report.applied,ids.length);
 const codes=refs.review.可整章候选,rest=ids.filter(id=>!codes.includes(id.split('-')[0]));
 const compact='已完成篇章：'+codes.join('、')+(rest.length?'\n已完成事件：'+rest.join('、'):'');
 const commands=[{类型:'完成篇章',篇章:codes}];
 if(rest.length)commands.push({类型:'批量完成',事件:rest});
 const compressed=settle(compact,commands);
 assert.deepEqual(compressed.report.rejected,[]);
 assert.deepEqual(plot.eventFlags(compressed.stat),plot.eventFlags(many.stat));
 console.log('All normal:',codes.length,'chapters, remaining',rest.length,'body chars',compact.length,'operation chars',JSON.stringify(commands).length,'vs',JSON.stringify(ids.map(事件=>({类型:'完成',事件}))).length);
 console.log('PASS jump batches, atomic chapters, conflicting facts, cross-chapter dependencies, applied',many.report.applied);
 console.log('Long jump',candidates.length,ids.length,refs.text.length);
 assert(refs.text.length>24000&&ids.length>100);
 assert.equal(refs.text.split('\n').length,candidates.length);
 assert(refs.text.includes('上条第一次得知魔法确实存在'));
 const long='很长的资料'.repeat(6000)+'结尾';
 const expanded=jumpReferences(entries.map(e=>({...e,content:e.content.replace('上条第一次得知魔法确实存在',long)})),candidates,{old,r});
 assert(expanded.text.includes(long));
 assert(jumpPrompt({r},refs).includes('<世界演化>'));
 const midnight=jumpReferences(entries,jump(old,'2019-07-20','00:00').candidates,{old,r});
 assert(!midnight.review.可结算编号.includes('IDX-190720-A'));
 const extra=ejs.render(get(603),{globalThis:{__MJU_TIME_JUMP__:{settlementContext:()=>({...r,...refs.review})}}});
 assert(ids.every(id=>extra.includes(id)));
 const bulk={...origin,本轮操作:ids.map(事件=>({类型:'完成',事件}))};
 assert(!schema.safeParse(bulk).success);
 globalThis.window={parent:{__MJU_TIME_JUMP__:{active:()=>true}}};
 try{assert.equal(schema.parse(bulk).本轮操作.length,ids.length)}finally{delete globalThis.window}
 const hide=data.extensions.regex_scripts.find(x=>x.scriptName.endsWith('折叠世界演化记录'));
 assert(hide.markdownOnly&&!hide.promptOnly);
 const pattern=new RegExp(hide.findRegex.slice(1,-2),'g');
 for(const end of ['','</世界演化>'])assert(!('<世界演化>秘密情报'+end).replace(pattern,hide.replaceString).includes('秘密情报'));
 const chat=[{mes:'start'},{mes:'ready'}],events={};
 let request,prompt,independent=false;
 const source={identity:()=>'A',state:()=>origin,validate:v=>plot.validator.safeParse(v).success,
  flags:plot.eventFlags,timeline:()=>plot.timeline,chapters:()=>plot.ARC_META,
  facts:s=>plot.read(s).facts,label:e=>e.comment,resolveBook:async()=>({rows:entries})};
 const gate={assertIdle(){},acquire:()=>({}),owns:()=>true,reason:()=>null,release(){}};
 const win={document:new EventTarget(),SillyTavern:{getContext:()=>({chat})},__MJU_DATE_WINDOW__:{jumpSource:source},
  __MJU_EVENT_STATE__:{operationGate:gate,chapterStates:plot.chapterStates},Event,addEventListener(){},removeEventListener(){},dispatchEvent(){}};
 win.parent=win;
 const mocks={window:win,eventOn:(k,f)=>{events[k]=f},tavern_events:new Proxy({},{get:(_,k)=>k}),
  Mvu:{getMvuData:()=>old,isDuringExtraAnalysis:()=>independent},
  getVariables:o=>o.type==='chat'?{MoJin建档:{ready:true}}:o.message_id===2?request:{},
  getLastMessageId:()=>chat.length-1,createChatMessages:async([item])=>{
   request=item.data;chat.push({mes:item.message,is_user:true});
  },triggerSlash:async()=>{},injectPrompts:([p])=>{prompt=p;return {uninject(){}}}};
 Function(...Object.keys(mocks),t)(...Object.values(mocks));
 const j=win.__MJU_TIME_JUMP__;
 await j.commitJump(r.date,r.time,j.jumpPreview(r.date,r.time).stamp);
 assert(prompt.filter()&&prompt.content.includes(refs.text));
 independent=true;
 assert(!prompt.filter());assert.deepEqual(j.settlementContext().可结算编号,ids);
 independent=false;
 const header='<世界演化>\n'+r.fromDate+' '+r.fromTime+'→'+r.date+' '+r.time;
 chat.push({mes:header,swipe_id:0});
 await events.GENERATION_ENDED();assert(!j.active());
 await events.GENERATION_AFTER_COMMANDS('regenerate',{},false);
 chat[3].mes=header+'\n</世界演化>';
 await events.GENERATION_ENDED();assert(j.active());
 chat[3].mes+='\n<StatusPlaceHolderImpl/>';assert(j.active());
 chat[3].swipe_id++;assert(!j.active());
 chat[3].swipe_id--;chat[3].mes=header+'\n新 变化\n</世界演化>';assert(!j.active());
 j.destroy();
}
let count=0;
const templates=entries.filter(e=>e.content.includes('<%')).map(e=>[e.id,ejs.compile(e.content)]);
for(const date of ['2019-07-19','2019-07-20','2019-08-22','2019-12-23']){
 const base=structuredClone(origin);base.时空.日期=date;
 const state=plot.read(base);const hosts={__MJU_EVENT_STATE__:{read:()=>state,snapshot:()=>base,ordinary:plot.ordinaryView},__MJU_TIME_JUMP__:{settlementContext:()=>null}};
 for(const [id,render] of templates){
  const text=render({globalThis:hosts});
  if(id===1){assert(text.includes('参考事件_编号标题时段前提'));assert(text.includes('突破'));assert(text.includes('御坂美琴'))}
  count++;
 }
}
console.log('PASS',entries.length,'entries /',scripts.length,'scripts /',count,'template renders / 5 openings /',steps,'promotions / phone, map, events, jump preview');
