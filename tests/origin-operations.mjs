import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {z}=createRequire(import.meta.url)(process.env.MJU_ZOD||'zod');
const read=p=>readFileSync(p,'utf8');
const dir='local-output/origin/';
const card=JSON.parse(read(dir+'MoJinUniverse-origin-test.json')).data;
const seed=JSON.parse(card.character_book.entries.find(e=>e.id===0).content);
const load=p=>{
  const text=read(p);
  return Function('z',text.slice(text.indexOf('const knownEvents='),text.indexOf('$(()=>registerMvuSchema')).replaceAll('export ','')+'return Schema')(z);
};
const before=load('dist/0.33.1/schema.js'),after=load(dir+'schema.js');
const mixed=[{type:'离场',姓名:'上条当麻'},{类型:'完成',事件:'IDX-190713-A'}];
const run=ops=>after.parse({...seed,本轮操作:ops}).本轮操作;
assert(!before.safeParse({...seed,本轮操作:mixed}).success);
const expected=[{类型:'离场',姓名:'上条当麻'},mixed[1]];
assert.deepEqual(run(mixed),expected);
assert.deepEqual(run([null,...mixed,{类型:'完成',事件:'INVALID'},{type:'恢复',类型:'排除',事件:'IDX-190713-A'},{类型:'完成',事件:'IDX-190712-A',多余:1}]),expected);
assert.deepEqual(run([]),[]);
assert.throws(()=>run({}));
assert.throws(()=>run(Array(101).fill(mixed[0])));
assert.throws(()=>after.parse({...seed,时空:{...seed.时空,时间:'24:02'}}));
assert.deepEqual(run([{类型:'完成',事件:'IDX-190713-A',依据:'W001'}]),[{类型:'完成',事件:'IDX-190713-A',依据:'W001'}]);
if(process.env.MJU_REPLAY){
 const [, ...chat]=read(process.env.MJU_REPLAY).trim().split(/\r?\n/).map(JSON.parse);
 const origin=chat[4].variables[0].stat_data;
 const patches=JSON.parse(chat[6].swipes[0].split('<JSONPatch>')[1].split('</JSONPatch>')[0]);
 const raw=structuredClone(origin);
 for(const patch of patches){
   if(patch.path==='/本轮操作')raw.本轮操作=patch.value;
   else if(patch.path.startsWith('/时空/'))raw.时空[patch.path.slice(4)]=patch.value;
 }
 assert.equal(raw.本轮操作.length,10);
 assert(!before.safeParse(raw).success);
 const next=after.parse(raw);
 const plot=read('dist/0.33.1/plot-window.js');
 const w=Function(plot.slice(plot.indexOf('function movePerson('),plot.indexOf('const WINDOW_MARK='))+'return {applyTurnOperations,knownEvents,chapterMeta:ARC_META}')();
 const report=w.applyTurnOperations(next,{...w,jump:true});
 assert.equal(report.applied,8);
 assert.equal(report.rejected.length,2);
 assert(next.篇章管理.篇章.IDX.已完成.includes('IDX-190713-A'));
 for(const name of ['上条当麻','土御门元春','蓝发耳环'])assert.equal(next.人物[name].分组,'不在场');
 console.log('PASS replay',report.applied,report.rejected.map(r=>r.reason));
}
console.log('PASS per-operation strict validation, alias, conflicts, limits and unrelated time validation');
