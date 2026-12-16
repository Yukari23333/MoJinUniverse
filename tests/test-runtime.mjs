import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {applyTurnOperations} from '../src/turn-operations.js';
const db=JSON.parse(readFileSync(new URL('../data/chapters.json',import.meta.url),'utf8'));
const knownEvents=new Set(db.events.map(x=>x.id)),chapterMeta=db.chapters;
const opts={knownEvents,chapterMeta};
const fresh=()=>({时空:{日期:'2019-08-15',时间:'19:00'},篇章管理:{篇章:{},焦点篇章:null},人物:{某人:{姓名:'某人',能力:{能力:'完整资料'},关系:{主角:'朋友'}}},人物归档:{},本轮操作:[]});
let n=0;
function test(name,fn){fn();n++;console.log('PASS',name)}
function run(s,...ops){s.本轮操作=ops;return applyTurnOperations(s,opts)}
test('append and deduplicate events; drain queue',()=>{const s=fresh();run(s,{类型:'完成',事件:'SIS-190815-A'},{类型:'完成',事件:'SIS-190815-A'});run(s,{类型:'完成',事件:'SIS-190815-B'});assert.deepEqual(s.篇章管理.篇章.SIS.已完成,['SIS-190815-A','SIS-190815-B']);assert.deepEqual(s.本轮操作,[])});
test('exclude, restore, completion through alternate route',()=>{const s=fresh(),id='SIS-190815-A';run(s,{类型:'排除',事件:id});assert.deepEqual(s.篇章管理.篇章.SIS.排除,[id]);run(s,{类型:'恢复',事件:id});assert.equal(s.篇章管理.篇章.SIS.排除,undefined);run(s,{类型:'排除',事件:id},{类型:'完成',事件:id});assert.deepEqual(s.篇章管理.篇章.SIS.已完成,[id]);assert.equal(s.篇章管理.篇章.SIS.排除,undefined)});
test('fixed founding and confirmed facts cannot be excluded',()=>{const s=fresh();assert.equal(run(s,{类型:'排除',事件:'ACF-621009-A'}).rejected.length,1);run(s,{类型:'完成',事件:'SIS-190815-A'});assert.equal(run(s,{类型:'排除',事件:'SIS-190815-A'}).rejected.length,1)});
test('archive roundtrip preserves complete record',()=>{const s=fresh(),p=structuredClone(s.人物.某人);run(s,{类型:'归档人物',姓名:'某人'});assert.equal(s.人物.某人,undefined);assert.deepEqual(s.人物归档.某人,p);run(s,{类型:'恢复人物',姓名:'某人'});assert.deepEqual(s.人物.某人,p);assert.equal(s.人物归档.某人,undefined)});
test('archive collision does not overwrite',()=>{const s=fresh();s.人物归档.某人={姓名:'existing'};assert.equal(run(s,{类型:'归档人物',姓名:'某人'}).rejected.length,1);assert.equal(s.人物归档.某人.姓名,'existing');assert.ok(s.人物.某人)});
test('chapter progress and stop/resume',()=>{const s=fresh();run(s,{类型:'更新篇章',篇章:'SIS',进展:'调查',参与:'直接',中止:true});assert.equal(s.篇章管理.篇章.SIS.中止,true);assert.equal(s.篇章管理.篇章.SIS.状态,undefined);run(s,{类型:'更新篇章',篇章:'SIS',中止:false,焦点:true});assert.equal(s.篇章管理.篇章.SIS.中止,undefined);assert.equal(s.篇章管理.篇章.SIS.名称,undefined);assert.equal(s.篇章管理.焦点篇章,'SIS');assert.equal(s.篇章管理.篇章.SIS.进展,'调查')});
test('original chapter requires a name',()=>{const s=fresh();assert.equal(run(s,{类型:'更新篇章',篇章:'ZZZ'}).rejected.length,1);run(s,{类型:'更新篇章',篇章:'ZZZ',名称:'原创篇章',状态:'进行中',焦点:true});assert.equal(s.篇章管理.篇章.ZZZ.名称,'原创篇章');assert.equal(s.篇章管理.焦点篇章,'ZZZ')});
test('unknown event rejected',()=>{assert.equal(run(fresh(),{类型:'完成',事件:'ZZZ-190815-A'}).rejected.length,1)});
// Test generated runtime (pure section before browser/host integration).
const code=readFileSync(process.argv[2],'utf8');
const runtime=new Function(code.slice(0,code.indexOf('const WINDOW_MARK='))+'\nreturn {advance,updateHistoryLine,eventFlags,timeline,chapterStates};')();
const old={stat_data:fresh()};old.stat_data.时空={日期:'2019-07-16',时间:'23:00'};
test('normal midnight crossing does not settle canon events',()=>{const s=fresh();s.时空={日期:'2019-07-17',时间:'01:00',跳时:false};runtime.advance({stat_data:s},old);assert.deepEqual(Object.keys(runtime.eventFlags(s).next),['ACF-621009-A'])});
test('explicit jump settles eligible independent events and clears flag',()=>{const s=fresh();s.时空={日期:'2019-07-18',时间:'23:59',跳时:true};runtime.advance({stat_data:s},old);assert.equal(s.时空.跳时,false);assert.ok(Object.keys(runtime.eventFlags(s).next).some(id=>id.startsWith('LEM-190716')))});
test('stopped chapter is not auto settled',()=>{const s=fresh();s.时空={日期:'2019-07-18',时间:'23:59',跳时:true};s.篇章管理.篇章.LEM={中止:true,进展:'停止',已完成:[]};runtime.advance({stat_data:s},old);assert.equal(runtime.chapterStates(s).LEM,'已中止');assert.deepEqual(s.篇章管理.篇章.LEM.已完成,[])});
test('blocking propagates to dependent events',()=>{const s=fresh();run(s,{类型:'排除',事件:'SIS-190511-A'});assert.equal(runtime.eventFlags(s).blocked['SIS-190815-A'],true)});
test('active canon without stored row; projection is read-only',()=>{const s=fresh(),before=structuredClone(s);assert.equal(runtime.chapterStates(s).SIS,'进行中');assert.deepEqual(s,before);runtime.updateHistoryLine(s);assert.equal(s.篇章管理.篇章.SIS,undefined);assert.ok(s.篇章管理.焦点篇章);});
test('prehistory changes into active chapter without rewriting saved record',()=>{const s=fresh();s.时空.日期='2013-01-01';run(s,{类型:'完成',事件:'SIS-130101-A'});const before=structuredClone(s.篇章管理.篇章.SIS);assert.equal(runtime.chapterStates(s).SIS,'前史');s.时空.日期='2019-08-15';assert.equal(runtime.chapterStates(s).SIS,'进行中');assert.deepEqual(s.篇章管理.篇章.SIS,before);});
test('all completed or blocked -> ended, restore -> pending again',()=>{const s=fresh();const ids=db.events.filter(e=>e.id.startsWith('SIS-')).map(e=>e.id);s.篇章管理.篇章.SIS={已完成:ids.slice(0,-1),排除:[ids.at(-1)],进展:''};assert.equal(runtime.chapterStates(s).SIS,'已结束');run(s,{类型:'恢复',事件:ids.at(-1)});assert.equal(runtime.chapterStates(s).SIS,'进行中');});
test('original chapter state retained across recomputation',()=>{const s=fresh();run(s,{类型:'更新篇章',篇章:'ZZZ',名称:'原创篇章',状态:'进行中',焦点:true});runtime.updateHistoryLine(s);assert.equal(runtime.chapterStates(s).ZZZ,'进行中');assert.equal(s.篇章管理.焦点篇章,'ZZZ');});
console.log(n+' tests passed');
