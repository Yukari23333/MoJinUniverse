import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
const read=p=>readFileSync(p,'utf8');
const test=JSON.parse(read('local-output/origin/MoJinUniverse-origin-test.json')).data;
const stable=JSON.parse(read('cards/0.33.1/MoJinUniverse-0.33.1-remote.json')).data;
assert.notEqual(test.name,stable.name);
assert.equal(test.name,test.extensions.world);
assert.equal(test.name,test.character_book.name);
const entries=test.character_book.entries;
const rule=entries.find(x=>x.comment==='[规则]技能美化');
assert(rule.content.includes('固定姓名｜固定能力名→本次招式名'));
const updates=entries.filter(x=>[rule.comment,'[mvu_update]变量更新规则','[mvu_update]跳时结算','[mvu_update]变量输出格式'].includes(x.comment));
assert.equal(updates.length,4);
assert.deepEqual(entries,stable.character_book.entries.map(x=>{
 const edit=updates.find(y=>y.id===x.id);
 return edit?{...x,content:edit.content}:x;
}));
assert(entries.some(e=>e.content.includes('本轮结束时的实际时刻')));
assert(entries.some(e=>e.content.includes('完整编号=本轮已证实的具体结果')));
assert.equal(test.first_mes,stable.first_mes);
const code=c=>c.extensions.tavern_helper.scripts[0].content;
const unpack=c=>JSON.parse('['+code(c).split('\nvoid bootstrap(')[1].trim().slice(0,-2)+']');
const [m,adapter]=unpack(test),[base]=unpack(stable);
const changes=['opening','floor','status-bar','module-hub','time-jump','schema','plot-window'];
assert(!/MJU跳时结算回执|JUMP_RECEIPT|retryAttempt|settledReceipt/.test(code(test)));
const restored=structuredClone(m);
assert.deepEqual(Object.keys(adapter.inline),changes);
for(const name of changes){
 restored.files[name]=base.files[name];
 assert.equal(adapter.inline[name],read('local-output/origin/'+name+'.js'));
}
assert.deepEqual(restored,base);
const {opening,floor,'status-bar':bar}=adapter.inline;
// Exercise the exact map lookup shipped with the card, including district conflicts.
const resolver=bar.slice(bar.indexOf('function placeResolver('),bar.indexOf('const travelPlace='));
const rows=JSON.parse(bar.split('const travelPlace=placeResolver(')[1].split(');')[0]);
const locate=Function(resolver+'return placeResolver')()(rows);
assert.equal(rows.length,437);
for(const [id,district,name] of rows){
 const label='日本-学园都市-第'+district+'学区-'+name;
 assert.equal(locate(label)?.[0],id,label);
}
const updateText=updates.find(e=>e.comment.endsWith('变量更新规则')).content;
const formatText=updates.find(e=>e.comment.endsWith('变量输出格式')).content;
const jumpText=updates.find(e=>e.comment.endsWith('跳时结算')).content;
for(const [name,id] of [['M高中',16],['M高中天台',306],['宿舍街便利店',121],['七福神商店街',44]]){
 const label='日本-学园都市-第7学区-'+name;
 assert((id===44?formatText:updateText).includes(label));
 assert.equal(locate(label)?.[0],id);
}
for(const [name,id] of [['常盘台学生宿舍（校内）',36],['常盘台学生宿舍（校外）',19]]){
 assert(updateText.includes(name));
 assert.equal(locate('日本-学园都市-第7学区-'+name)?.[0],id);
}
for(const place of ['宿舍','学生宿舍','主角宿舍','主角住处','日本-学园都市-第8学区-M高中'])
 assert.equal(locate(place),null);
assert.equal(locate('日本-学园都市-第七学区-M高中高一7班教室')?.[0],16);
assert(jumpText.includes('未交代移动就沿用原地点'));
console.log('PASS 437 district-qualified places, examples, legacy alias and ambiguous locations');
assert(!adapter.inline['module-hub'].includes('showModal'));
assert(!code(test).includes('自动准备失败'));
const checkBook=Function(bar.slice(bar.indexOf('const expectedBook='),bar.indexOf('let template711;'))+
  'return entries=>compareBook(expectedBook,{entries},expectedTitles,expectedBook)')();
assert.match(await checkBook(entries),/随卡条目正文全部一致/);
const damaged=structuredClone(entries);
damaged.pop();
damaged.push(damaged[0]);
damaged[1].content='另写的正文';
assert.match(await checkBook(damaged),/缺少1 条.*重名1 条.*正文与随卡版本不同1 条/);
assert(!/变量观测|variableRecord/.test(opening.replace('variableRecord: true','')));
assert(!floor.includes('variableRecord'));
const template=gunzipSync(Buffer.from(read(base.files['terminal-data'].path).slice(2),'base64')).toString();
const strip=bar.match(/const html=\[template711\.slice\(.*\.join\(""\);/)[0];
const html=Function('template711',strip+'return html')(template);
assert(!html.includes('port:manage')&&!html.includes('版本与扩展'));
assert(html.includes('只在开局建档时选择'));
assert(!/variableRecord|楼层变量记录/.test(html+bar.replace(strip,'')));
assert(!/speakerAvatars|abilityBeautify|对白头像|技能卡片/.test(html+bar.replace(strip,'')));
assert(opening.includes("'speakerAvatars','对白美化'")&&opening.includes("'abilityBeautify','技能美化'"));
assert(floor.includes("proseOptions(readChat()?.['MoJin建档'])"));
const resolve=Function('const object=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);'+
  floor.slice(floor.indexOf('function abilityReference'),floor.indexOf('export function proseOptions'))+';return abilityReference')();
const data={主角:{姓名:'甲',能力:{电磁操控:{体系:'科学侧'}}},人物:{乙:{能力:{火焰:{体系:'魔法侧'}}}}};
for(const move of ['超电磁炮','铁砂之剑']){
  const result=resolve('【能力：电磁操控→'+move+'】',data);
  assert.equal(result.move,move);
  assert.equal(result.name,'电磁操控');
  assert(rule.content.includes('【能力：电磁操控→'+move+'】'));
}
assert.equal(resolve('【术式：乙｜火焰→火焰之剑】',data).move,'火焰之剑');
for(const 体系 of ['其他',undefined]){
  for(const tag of ['能力','术式'])assert.equal(resolve('【'+tag+'：测试→招式】',{主角:{能力:{测试:{体系}}}}),null);
}
for(const marker of ['能力：电磁操控','能力：电磁操控→电磁操控','能力：电磁操控→','能力：乙｜火焰→火球','术式：丙｜火焰→火球','能力：电磁操控→<img>'])
  assert.equal(resolve('【'+marker+'】',data),null);
assert(floor.includes("fields(stats,{施展者:skill.owner"));
assert(!floor.includes('renderDialogueParagraph')&&!floor.includes('renderNotes('));
assert.equal(new Set(test.extensions.regex_scripts.map(x=>x.id)).size,test.extensions.regex_scripts.length);
const src=code(test).split('async function bootstrap')[0];
const service=Function(src+';return createService')();
const requests=[];
const instance=()=>service({crypto,localStorage:{getItem(){},setItem(){}},fetch:async url=>{
  const path=url.slice(url.indexOf('dist/'));
  assert(url.includes(base.ref));
  assert(!changes.some(n=>path===m.files[n].path));
  requests.push(path);
  return new Response(read(path).replaceAll('\r\n','\n'));
}});
const s=instance();
assert(s.valid(m));
for(const n of m.modules){
 const text=await s.obtain(m,n,adapter);
 assert.equal(text,adapter.inline[n]??read(m.files[n].path).replaceAll('\r\n','\n'));
}
assert.equal(requests.length,m.modules.length-changes.length);
await assert.rejects(instance().obtain(m,'opening',{...adapter,inline:{opening:'invalid'}}));
console.log('PASS 508 entries, pinned remote modules, local opening parity and rejection of corrupted opening');
