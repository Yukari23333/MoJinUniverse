import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createService} from '../loaders/bootstrap-v2.mjs';
const real=JSON.parse(readFileSync(new URL('../release-v2.json',import.meta.url),'utf8'));
const sources=Object.fromEntries(real.modules.map(n=>[n,readFileSync(new URL('../'+real.files[n].path,import.meta.url),'utf8')]));
// Use the shipped loader for the current bundle, keep the historical loader for fixtures.
const remote=JSON.parse(readFileSync(new URL('../cards/'+real.version+'/MoJinUniverse-'+real.version+'-remote.json',import.meta.url),'utf8'));
const source=remote.data.extensions.tavern_helper.scripts[0].content;
const shipped=Function(source.slice(0,source.indexOf('const escapeHTML'))+';return createService')();
const fixture=JSON.parse(readFileSync(new URL('../loaders/stable-0330.json',import.meta.url),'utf8'));
const realBundle={manifest:real,sources};const make=(version,extra=false)=>{const modules=[...fixture.modules,...(extra?['extra']:[])],sources=Object.fromEntries(modules.map(n=>[n,'// '+version+' '+n+' 学园都市\n']));const files=Object.fromEntries(modules.map(n=>[n,{path:`dist/${version}/${n}.js`,sha256:createHash('sha256').update(sources[n]).digest('hex'),bytes:Buffer.byteLength(sources[n])}]));return {manifest:{...fixture,version,modules,files,ref:createHash('sha1').update(version).digest('hex')},sources}};
const base=make('0.26.0'),higher=make('0.26.1',true),stale=make('0.25.9'),unrelated={...make('0.27.0').manifest,protocols:{...higher.manifest.protocols,save:99}};
const response=text=>({ok:true,text:async()=>text});
function host(fetcher=async()=>{throw Error('offline')}){const store=new Map(),hits=[];return {store,hits,crypto:{},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},fetch:async (u,o)=>{hits.push(u);return fetcher(u,o)}}}
const sourceResponse=(u,bundles)=>{for(const b of bundles){if(u.includes(b.manifest.ref)){const n=b.manifest.modules.find(n=>u.endsWith('/'+b.manifest.files[n].path));if(n)return response(b.sources[n])}}throw Error('unknown file')};
const cache=(w,b,c='stable')=>{const p=b.manifest.protocols;w.store.set(`mojin:runtime:v2:${c}:${p.loader}/${p.save}/${p.book}/${p.extension}/${b.manifest.cardVersion}/${b.manifest.worldbook}`,JSON.stringify(b))};
let count=0;async function test(name,f){await f();console.log('PASS',name);count++}
await test('real release SHA-256 checks',async()=>{
 if(real.protocols.loader===3){
  const service=shipped(host(async url=>new Response(sources[real.modules.find(n=>url.endsWith(real.files[n].path))])));
  assert(service.valid(real));
  for(const n of real.modules)assert.equal(await service.obtain(real,n),sources[n]);
  const bad=shipped(host(async()=>new Response(sources.opening+'!')));
  await assert.rejects(bad.obtain(real,'opening'),/所有线路失败/);
 }else{
  assert.ok(await shipped(host()).verified(realBundle,real));
  assert.ok(!await shipped(host()).verified({...realBundle,sources:{...sources,opening:sources.opening+'!'}},real));
 }
});
await test('protocols independent; extra module allowed; order/duplicate invalid',()=>{const s=createService(host());assert.ok(s.compatible(higher.manifest,base.manifest));assert.ok(!s.compatible(unrelated,base.manifest));assert.ok(!s.valid({...higher.manifest,modules:[...higher.manifest.modules,'extra']}));assert.ok(!s.valid({...higher.manifest,modules:[...higher.manifest.modules].reverse()}))});
await test('verified cache starts without any network request and is reused',async()=>{const w=host(),s=createService(w);cache(w,base);const a=s.select(base.manifest,'stable'),b=s.select(base.manifest,'stable');assert.equal(a,b);const x=await a;assert.equal(x.mode,'本地缓存');assert.equal(w.hits.length,0);assert.ok(Object.isFrozen(x.bundle.sources));assert.equal(await s.select(base.manifest,'stable'),x)});
await test('parallel mirrors choose highest compatible release',async()=>{let release;const gate=new Promise(r=>release=r);const w=host(async u=>{await gate;return response(JSON.stringify(u.includes('raw.githubusercontent')?stale.manifest:u.includes('testingcf')?unrelated:higher.manifest))});const s=createService(w),p=s.latest(base.manifest,'stable');assert.equal(w.hits.length,3);assert.equal(p,s.latest(base.manifest,'stable'));release();assert.equal((await p).version,higher.manifest.version)});
await test('first run fetches full dynamic ordered bundle and later reuses it',async()=>{const w=host(async u=>u.includes('release-v2.json')?response(JSON.stringify(higher.manifest)):sourceResponse(u,[higher,base]));const s=createService(w);const x=await s.select(base.manifest,'stable');assert.equal(x.bundle.manifest.version,higher.manifest.version);assert.deepEqual(x.bundle.manifest.modules,higher.manifest.modules);const n=w.hits.length;await s.select(base.manifest,'stable');assert.equal(w.hits.length,n)});
await test('download fallback verifies pinned baseline if latest fails',async()=>{const w=host(async u=>u.includes('release-v2.json')?response(JSON.stringify(higher.manifest)):sourceResponse(u,[base]));const x=await createService(w).select(base.manifest,'stable');assert.equal(x.bundle.manifest.version,base.manifest.version)});
await test('damaged cache not accepted; offline error clear',async()=>{const w=host();cache(w,{...base,sources:{...base.sources,opening:'bad'}});await assert.rejects(createService(w).select(base.manifest,'stable'),/没有可用完整版本/)});
await test('prepare update leaves currently selected version pinned; new page gets newer',async()=>{const w=host(async u=>sourceResponse(u,[higher]));cache(w,base);const s=createService(w);await s.select(base.manifest,'stable');assert.equal(await s.prepare(base.manifest,'stable',higher.manifest),higher.manifest.version);assert.equal((await s.select(base.manifest,'stable')).bundle.manifest.version,base.manifest.version);assert.equal((await createService(w).select(base.manifest,'stable')).bundle.manifest.version,higher.manifest.version)});
await test('channel isolation and persistent preference',async()=>{const w=host(async u=>{if(u.includes('release-testing.json'))return response(JSON.stringify(higher.manifest));throw Error('offline')});cache(w,base);const s=createService(w);assert.equal(s.channel(),'stable');assert.ok(s.setChannel('testing'));assert.equal(s.channel(),'testing');await assert.rejects(s.select(base.manifest,'testing'),/没有可用完整版本/);assert.equal((await s.select(base.manifest,'stable')).bundle.manifest.version,base.manifest.version);assert.ok(w.hits.some(u=>u.includes('release-testing.json')))});
await test('streaming supports fragmented UTF-8',async()=>{const w=host(async u=>{const str=u.includes('release-v2.json')?JSON.stringify(base.manifest):await sourceResponse(u,[base]).text();const bytes=new TextEncoder().encode(str);let i=0;return {ok:true,body:new ReadableStream({pull(c){if(i===bytes.length)c.close();else c.enqueue(bytes.slice(i,i+=1))}})}});assert.equal((await createService(w).select(base.manifest,'stable')).bundle.manifest.version,base.manifest.version)});
await test('same-version disagreement between mirrors rejected',async()=>{const w=host(async u=>response(JSON.stringify(u.includes('raw.githubusercontent')?{...base.manifest,ref:'f'.repeat(40)}:base.manifest)));await assert.rejects(createService(w).latest(base.manifest,'stable'),/冲突/)});
console.log(count+' v2 loader tests passed');
