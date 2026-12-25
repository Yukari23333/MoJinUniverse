import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash,webcrypto} from 'node:crypto';
import ejs from 'ejs';
const rev=process.argv[2]||'r19';
const split=['0.34.0','0.34.1','0.45.7'].includes(rev),terminal=split||rev==='0.33.0',published=terminal||rev==='0.32.1',version=published?rev:'0.32.0-'+rev;
const runtime=published?'dist/'+rev+'/':'local-output/'+rev+'/runtime/';
const {createBookManager,verifyPackage}=await import('../'+runtime+'book-manager.js');
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p));
const hash=s=>createHash('sha256').update(s).digest('hex');
const root=published?'cards/'+rev+'/':'local-output/'+rev+'/',card=t=>json(root+'MoJinUniverse-'+version+'-'+t+'.json').data;
const remote=card('remote'),inline=card('inline'),scripts=d=>d.extensions.tavern_helper.scripts;
const r18=json('cards/0.32.0/MoJinUniverse-0.32.0-r18-remote.json').data;
const stable=json('cards/0.31.6/MoJinUniverse-0.31.6-remote.json').data;
const code=d=>scripts(d)[0].content;
const [m,adapter]=JSON.parse('['+code(remote).match(/void bootstrap\((.*)\);\n$/)[1]+']');
const mod=n=>read(runtime+n+'.js');
assert.equal(m.cardVersion,version);assert.equal(scripts(remote).length,1);
assert.equal(m.modules.length,split?13:terminal?12:11);
for(const d of [remote,inline]){
 assert.equal(d.character_version,m.cardVersion);
 assert.deepEqual(d.character_book,terminal?inline.character_book:r18.character_book);
 assert.deepEqual(d.extensions.regex_scripts,terminal?inline.extensions.regex_scripts:r18.extensions.regex_scripts);
}
if(split){
 assert.equal(adapter,null);
 assert.deepEqual(m,json('release-v2.json'));
 assert.equal(scripts(inline).length,12);
 for(const [i,script] of scripts(inline).entries()){
   const expected=mod(m.modules[i]).replace('await window.__MJU_RELEASE_STABLE'+rev.replaceAll('.','')+'__.terminalData()',()=>JSON.stringify(mod('terminal-data').slice(2)));
   assert.equal(hash(script.content),hash(expected),script.name);
 }
 const config=JSON.parse(mod('card-manager').split('const CONFIG=')[1].split(';\n')[0]);
 assert.deepEqual(config.regexes.map(x=>x.id),remote.extensions.regex_scripts.map(x=>x.id));
 const bar=mod('status-bar');
 const check=Function(bar.slice(bar.indexOf('const expectedBook='),bar.indexOf('let template711;'))+'return entries=>compareBook(expectedBook,{entries},expectedTitles,expectedBook)')();
 assert.match(await check(remote.character_book.entries),/随卡条目正文全部一致/);
 console.log('PASS split remote manifest, inline modules, regexes and bound book');
}else{
const storage=()=>{const map=new Map();return {getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}};
function service(d,w){
 const js=code(d);
 w.Function=function(body){return ()=>Function('window',body)(w)};
 return Function('W',js.slice(0,js.indexOf('const escapeHTML'))+
   js.slice(js.indexOf('let S,shared'),js.indexOf('const c=S.channel()'))+'return S')(w);
}
for(const old of [stable,r18])for(const order of [[old,remote],[remote,old]]){
 const w={localStorage:storage()};
 const [a,b]=order.map(d=>service(d,w));
 assert.notEqual(a,b);
 const s=service(remote,w),prev=service(old,w);
 assert.equal(s.channel(),published?'stable':'testing');
 assert.equal(prev.channel(),old===stable?'stable':'testing');
 s.setChannel('stable');prev.setChannel('testing');
 assert.equal(s.channel(),'stable');assert.equal(prev.channel(),'testing');
 assert.equal(s,service(remote,w));
}
console.log('PASS stable/r18 ↔ local both orders, independent writes and same-version reuse');
const localStorage=storage();
let count=0;
const fetch=async url=>{
 if(url.includes('release-v2.json'))return new Response(read('release-v2.json'));
 if(url.includes('release-testing.json'))return new Response(read('release-testing.json'));
 if(url.includes('raw.githubusercontent.com'))return new Response('corrupt');
 const f=Object.values(m.files).find(f=>url.endsWith('/'+f.path));assert.ok(f);
 count++;return new Response(read(f.path));
};
const S=service(remote,{localStorage,fetch,crypto:{}});
if(published)assert.deepEqual(m,json(terminal&&json('release-v2.json').version!==rev?'loaders/stable-0330.json':'release-v2.json'));
const {bundle}=await S.select(m,S.channel());
assert.equal(count,m.modules.length);assert.ok(await S.verified(bundle,m));
for(const [i,n] of m.modules.entries()){
 assert.equal(hash(bundle.sources[n]),hash(mod(n)),n);
 assert.equal(hash(scripts(inline)[i].content),hash(mod(n)),n);
}
const offline=service(remote,{localStorage,fetch:async()=>{throw Error('offline')}});
assert.equal((await offline.select(m,S.channel())).mode,'本地缓存');
await assert.rejects(service(remote,{localStorage:storage(),fetch:async()=>new Response('wrong')}).select(m,'testing'),/没有可用完整版本/);
assert.doesNotMatch(mod('card-manager'),/预览脚本同步|预览引导器补装/);
assert.match(mod('card-manager'),/预览正则同步/);
console.log('PASS pinned base, corrupt mirror fallback, module parity, cache, tamper rejection');
}
const pack=published?json(root+'MoJinUniverse-'+version+'-worldbook.json'):json('cards/0.32.0/MoJinUniverse-0.32.0-r18-worldbook.json');
const verified=await verifyPackage(pack,hash);
assert.deepEqual(verified.current.toSorted((a,b)=>a.id-b.id),remote.character_book.entries.toSorted((a,b)=>a.id-b.id));
const broken=structuredClone(pack);broken.parts['rules.json']+=' ';
await assert.rejects(verifyPackage(broken,hash),/校验失败/);
const cp=structuredClone;

function convert(book){return {entries:Object.fromEntries(book.entries.map(e=>[e.id,{uid:e.id,comment:e.comment,content:e.content,key:e.keys,keysecondary:e.secondary_keys??[],constant:e.constant,disable:!e.enabled,order:e.insertion_order,position:1,displayIndex:e.extensions?.display_index??e.id,extensions:e.extensions??{},selective:!!e.selective}]))};}
function host(initial=base,{failSave=false}={}){const books=new Map(initial?[['old',cp(initial)]]:[]);let binding={primary:initial?'old':null,additional:['other']},chat='a',generating=false,writes=0;const c={characters:[{avatar:'test.png',character_version:version}],characterId:0,chat:[{mes:'<MJU建档>'}],getCurrentChatId:()=>chat,get isGenerating(){return generating;},convertCharacterBook:convert,loadWorldInfo:async n=>books.has(n)?cp(books.get(n)):null,saveWorldInfo:async(n,b)=>{writes++;if(!failSave)books.set(n,cp(b));},updateWorldInfoList:async()=>{}};const storage=new Map(),W={document:{body:{dataset:{}}},SillyTavern:{getContext:()=>c},crypto:webcrypto,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}};const api=n=>({getCharWorldbookNames:()=>cp(binding),getWorldbookNames:()=>[...books.keys()],rebindCharWorldbooks:async(_,b)=>{binding=cp(b)}})[n];return {books,W,api,get binding(){return cp(binding)},get writes(){return writes},switchChat:()=>{chat='b'},generate:()=>{generating=true}};}

for(const mode of ['apply','switchChat','generate']){
 const h=host(null);
 h.W.fetch=async url=>new Response(read(url.includes('book-release.json')?(!split&&terminal&&rev==='0.33.0'?'loaders/book-0330.json':'book-release.json'):url.slice(url.indexOf('dist/book/'))));
 const manager=createBookManager(h.W,h.api);
 await manager.remote();assert.equal(h.writes,0);
 if(mode==='apply'){
   await manager.apply();assert.ok(h.binding.primary);await manager.rollback();assert.equal(h.binding.primary,null);
 }else{h[mode]();await assert.rejects(manager.apply());assert.equal(h.writes,0)}
}
console.log('PASS book download, install, rollback, tampering, generation and chat switch');
const entries=remote.character_book.entries;
const initial=JSON.parse(entries.find(x=>x.comment.endsWith('[InitVar]初始变量')).content);
const p=mod('plot-window'),opening=mod('opening');
const preset=Function(opening.match(/^const LEVELS=.*$/m)[0]+'\n'+opening.slice(opening.indexOf('const STORY_PRESETS='),opening.indexOf('const presetLocked='))+(rev==='0.45.7'?opening.slice(opening.indexOf('function fullBirthday'),opening.indexOf('function validate(){')):'')+'return enforcePreset;')();
for(const id of ['CUSTOM','A','B','C']){
 const d=preset({preset:id,date:'2020-01-10',side:'science',relations:[]});
 assert.equal(d.preset,id);assert.equal(d.date,id==='CUSTOM'?'2020-01-10':'2019-07-11');
 if(id!=='CUSTOM')assert.ok(d.scene&&d.location&&d.identity);
}
const modeFor=Function('getVariables',p.slice(p.indexOf('const PROSE_RULES='),p.indexOf('const proseKey='))+'return proseSettings()');
for(const ready of [true,false])for(const narrativeMode of ['story','sandbox']){
 const opts=modeFor(()=>({MoJin建档:{ready,narrativeMode}}));
 assert.equal(opts.storyMode,ready&&narrativeMode==='story');
 assert.equal(opts.sandboxMode,ready&&narrativeMode==='sandbox');
}
const view=Function('snapshot',p.slice(0,p.indexOf('const win='))+p.slice(p.indexOf('const CHRONOLOGY='),p.indexOf('const GEN_PREP_MS='))+
 'return {date:snapshot.时空.日期,...eventFlags(snapshot),...windowSelection(snapshot),...deriveChronologyView(snapshot,CHRONOLOGY)}');
const templates=entries.filter(x=>x.content.includes('<%')).map(x=>ejs.compile(x.content));
assert.equal(templates.length,terminal?455:451);
for(const date of ['1962-10-10','2019-07-11','2019-08-15','2020-01-10']){
 const s=cp(initial);s.时空.日期=date;
 const before=cp(s),r=view(s);
 globalThis.__MJU_EVENT_STATE__={read:()=>r,snapshot:()=>s,ordinary:()=>({})};
 for(const t of templates)assert.equal(typeof t({}),'string');
 assert.deepEqual(s,before);
}
delete globalThis.__MJU_EVENT_STATE__;
console.log('PASS custom + A/B/C preset constraints, narrative switches, ',templates.length*4,'template renders');
if(split){
 process.env.MJU_RELEASE_TEST=rev;
 if(rev==='0.45.7'){
  const jump=mod('time-jump');
  const helpers=Function(jump.slice(jump.indexOf('function jumpBatches'),jump.indexOf('async function prepareJumpInjection'))+'return {jumpBatches,jumpPrompt}')();
  const review={可结算编号:['SIV-190801-A'],可整章候选:['SIV']};
  assert(helpers.jumpBatches('已完成篇章：SIV',review).已完成篇章.has('SIV'));
  assert.match(helpers.jumpPrompt({r:{}},{review,text:''}),/原作惯性/);
 }else await import('./origin-jump.mjs');
 await import('./origin-trips.mjs');
}else{
const events={},chat=[{mes:'<MJU建档>'},{mes:'opening'}],old={stat_data:initial};
let scope='one',pending=null,injected=0,reply={},analysis=false,request,triggered=0,lock;
const gate={assertIdle:()=>{},acquire:()=>lock={},owns:t=>lock===t,release:()=>lock=null,reason:()=>null};
const source={identity:()=>scope,state:()=>initial,validate:()=>true,facts:()=>({}),flags:()=>({next:{},blocked:{},excluded:{}}),
 timeline:()=>[['2019-07-11 01:00','AAA-190711-A',[],null,'2019-07-11'],['2019-07-11 02:00','AAA-190711-B',['AAA-190711-A'],null,'2019-07-11'],['2019-07-12 00:00','AAA-190712-A',[],null,'2019-07-12']],
 chapters:()=>({}),resolveBook:()=>pending??{rows:[]}};
const win={document:{},SillyTavern:{getContext:()=>({chat})},__MJU_DATE_WINDOW__:{jumpSource:source},__MJU_EVENT_STATE__:{operationGate:gate,chapterStates:()=>({})},Event,addEventListener(){},removeEventListener(){},dispatchEvent(){}};
win.parent=win;
const mocks={window:win,tavern_events:new Proxy({},{get:(_,k)=>k}),eventOn:(k,f)=>{events[k]=f},
 Mvu:{getMvuData:({message_id})=>message_id===1?old:reply,isDuringExtraAnalysis:()=>analysis},
 getLastMessageId:()=>chat.length-1,getVariables:o=>o.type==='chat'?{MoJin建档:{ready:true}}:o.message_id===2?request:{},
 createChatMessages:async ([x])=>{request=x.data;chat.push({mes:x.message,is_user:true})},
 injectPrompts:()=>{injected++;return {uninject(){injected--}}},triggerSlash:async()=>{triggered++}};
Function(...Object.keys(mocks),mod('time-jump'))(...Object.values(mocks));
const j=win.__MJU_TIME_JUMP__,target=['2019-07-12','00:00'];
assert.throws(()=>j.jumpPreview('2019-07-10','00:00'));
const preview=j.jumpPreview(...target);
await j.commitJump(...target,preview.stamp);
assert.equal(triggered,1);assert.equal(injected,1);assert.equal(lock,null);
events.GENERATION_STOPPED();assert.equal(injected,0);
let resume;
pending=new Promise(r=>resume=r);
const wait=events.GENERATION_AFTER_COMMANDS('normal');
events.GENERATION_CANCELLED();resume({rows:[]});await wait;pending=null;assert.equal(injected,0);
await events.GENERATION_AFTER_COMMANDS('normal');assert.equal(injected,1);
chat.push({mes:'reply',swipe_id:0});events.GENERATION_ENDED();assert.equal(injected,0);
assert.ok(j.settlementContext());
const done=id=>({类型:'完成',事件:id});
function settle(ops){
 const v=cp(old);v.stat_data.本轮操作=ops;
 const receipt=j.applyTarget(v,old);assert.ok(receipt);
 if(terminal){
   // 0.33.0 resolves jump operations in the shared plot reducer.
   const resolve=Function('timeline','eventFlags',p.slice(p.indexOf('function canSettleAt'),p.indexOf('function applyTurnOperations'))+'return resolveOperations')(source.timeline(),source.flags);
   v.stat_data.本轮操作=resolve(v.stat_data.本轮操作,v.stat_data,true,()=>{});
 }
 j.markSettled(v,receipt);reply=v;
 assert.equal(v.stat_data.时空.日期,target[0]);assert.equal(j.settlementContext(),null);
 return v.stat_data.本轮操作;
}
const a='AAA-190711-A',b='AAA-190711-B';
assert.deepEqual(settle([done(b),done(a),done('AAA-190712-A')]),[done(a),done(b)]);
await events.GENERATION_AFTER_COMMANDS('regenerate');assert.ok(j.settlementContext());
events.GENERATION_STOPPED();assert.equal(j.settlementContext(),null);
chat[3].swipe_id=1;await events.GENERATION_AFTER_COMMANDS('swipe');
events.GENERATION_ENDED();assert.ok(j.settlementContext());
assert.deepEqual(settle([done(a),done(b),{类型:'排除',事件:a}]),[{类型:'排除',事件:a}]);
await events.GENERATION_AFTER_COMMANDS('regenerate');events.GENERATION_ENDED();
assert.deepEqual(settle([]),[]);
analysis=true;await events.GENERATION_AFTER_COMMANDS('normal');assert.equal(injected,0);
analysis=false;await events.GENERATION_AFTER_COMMANDS('regenerate');scope='other';events.CHAT_CHANGED();assert.equal(injected,0);
j.destroy();
console.log('PASS jump submission, cancellation race, retry, midnight, causal ordering, exclusion, swipe and cleanup');


}
