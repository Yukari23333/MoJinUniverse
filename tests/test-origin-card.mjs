import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
const read=p=>readFileSync(p,'utf8');
const test=JSON.parse(read('local-output/origin/MoJinUniverse-origin-test.json')).data;
const stable=JSON.parse(read('cards/0.33.1/MoJinUniverse-0.33.1-remote.json')).data;
assert.notEqual(test.name,stable.name);
assert.equal(test.name,test.extensions.world);
assert.equal(test.name,test.character_book.name);
assert.deepEqual(test.character_book.entries,stable.character_book.entries);
assert.equal(test.first_mes,stable.first_mes);
const code=c=>c.extensions.tavern_helper.scripts[0].content;
const unpack=c=>JSON.parse('['+code(c).split('\nvoid bootstrap(')[1].trim().slice(0,-2)+']');
const [m,adapter]=unpack(test),[base]=unpack(stable);
const changes=['opening','floor','status-bar'];
const restored=structuredClone(m);
assert.deepEqual(Object.keys(adapter.inline),changes);
for(const name of changes){
 restored.files[name]=base.files[name];
 assert.equal(adapter.inline[name],read('local-output/origin/'+name+'.js'));
}
assert.deepEqual(restored,base);
const {opening,floor,'status-bar':bar}=adapter.inline;
assert(!/变量观测|variableRecord/.test(opening.replace('variableRecord: true','')));
assert(!floor.includes('variableRecord'));
const template=gunzipSync(Buffer.from(read(base.files['terminal-data'].path).slice(2),'base64')).toString();
const strip=bar.match(/const html=template711\.replace\(.*?\);/)[0];
const html=Function('template711',strip+'return html')(template);
assert(!/variableRecord|楼层变量记录/.test(html+bar.replace(strip,'')));
assert(html.includes("togglePref('abilityBeautify'"));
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
assert.equal(requests.length,10);
await assert.rejects(instance().obtain(m,'opening',{...adapter,inline:{opening:'invalid'}}));
console.log('PASS 508 entries, pinned remote modules, local opening parity and rejection of corrupted opening');
