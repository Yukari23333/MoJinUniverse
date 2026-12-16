import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {digest,compareVersion,validManifest,compatible,verifyBundle,chooseBundle,downloadBundle,latestManifest} from '../loaders/bootstrap.mjs';
const manifest=JSON.parse(readFileSync(new URL('../release.json',import.meta.url),'utf8'));
const sources=Object.fromEntries(Object.entries(manifest.files).map(([n,f])=>[n,readFileSync(new URL('../'+f.path,import.meta.url),'utf8')]));
const base={manifest,sources};const parts=manifest.version.split('.').map(Number);parts[2]++;const higherVersion=parts.join('.');const higher={...manifest,version:higherVersion,ref:'a'.repeat(40),files:Object.fromEntries(Object.entries(manifest.files).map(([n,f])=>[n,{...f,path:'dist/'+higherVersion+'/'+n+'.js'}]))};
let cases=0;
async function test(name,fn){await fn();console.log('PASS',name);cases++;}
function host(cache=null){const stored=new Map();if(cache)stored.set('mojin:verified-runtime:v1',JSON.stringify(cache));return {crypto:{},localStorage:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)},fetch:async()=>{throw Error('offline')}};}
const off=async()=>{throw Error('offline')};
const fromManifest=async(_,m)=>({manifest:m,sources});
await test('SHA-256 native and portable fallback agree on empty, Unicode and release JS',async()=>{for(const s of ['', 'abc','学园都市🌀',sources.opening]){const want=createHash('sha256').update(s).digest('hex');assert.equal(await digest(s),want);assert.equal(await digest(s,{}),want)}});
await test('numeric semver comparisons',()=>{assert.equal(compareVersion('0.25.10','0.25.9'),1);assert.equal(compareVersion('0.25.5','0.25.5'),0);assert.throws(()=>compareVersion('beta','0.25.5'))});
await test('strict manifest contract and paths',()=>{assert.ok(validManifest(manifest));assert.ok(!validManifest({...manifest,ref:'main'}));assert.ok(!validManifest({...manifest,repository:'other/repo'}));assert.ok(!validManifest({...manifest,files:{...manifest.files,opening:{...manifest.files.opening,path:'https://other.invalid/app.js'}}}));assert.ok(!compatible({...higher,cardVersion:'future'},manifest));});
await test('all five real release files verify',async()=>assert.ok(await verifyBundle(base,manifest,{})));
await test('tampering, missing module and replaced baseline rejected',async()=>{assert.ok(!await verifyBundle({...base,sources:{...sources,opening:sources.opening+'!'}},manifest,{}));assert.ok(!await verifyBundle({...base,sources:{schema:sources.schema}},manifest,{}));assert.ok(!await verifyBundle({...base,manifest:{...manifest,ref:'0'.repeat(40)}},manifest,{}));});
await test('prefer newer compatible release',async()=>{const r=await chooseBundle(host(base),manifest,{fetchLatest:async()=>higher,download:fromManifest});assert.equal(r.bundle.manifest.version,higher.version);assert.equal(r.mode,'远程加载')});
await test('download failure returns last good complete cache',async()=>{const r=await chooseBundle(host(base),manifest,{fetchLatest:async()=>higher,download:off});assert.equal(r.bundle.manifest.version,manifest.version);assert.equal(r.mode,'本地缓存');assert.match(r.reason,/回退/)});
await test('incompatible manifest never executes and old cache cannot downgrade',async()=>{const r=await chooseBundle(host({manifest:higher,sources}),manifest,{fetchLatest:async()=>({...manifest,cardVersion:'future'}),download:off});assert.equal(r.bundle.manifest.version,higher.version)});
await test('first install can use pinned baseline without manifest endpoint',async()=>{const r=await chooseBundle(host(),manifest,{fetchLatest:off,download:fromManifest});assert.equal(r.bundle.manifest.ref,manifest.ref)});
await test('no cache + all endpoints offline fails clearly',async()=>{await assert.rejects(chooseBundle(host(),manifest,{fetchLatest:off,download:off}),/没有可用/)});
await test('CDN fallback checks every exact commit path and content hash',async()=>{const W=host();let hits=[];W.fetch=async url=>{hits.push(url);if(url.startsWith('https://raw.'))throw Error('blocked');const f=Object.entries(manifest.files).find(([,x])=>url.endsWith('/'+x.path));return {ok:true,text:async()=>sources[f[0]]}};const r=await downloadBundle(W,manifest);assert.ok(await verifyBundle(r,manifest,{}));assert.equal(hits.length,10);assert.ok(hits.every(x=>x.includes(manifest.ref)));});
await test('corrupted CDN responses never accepted',async()=>{const W=host();W.fetch=async()=>({ok:true,text:async()=>'tampered'});await assert.rejects(downloadBundle(W,manifest),/校验不一致/)});
await test('manifest fallback and cache-busting',async()=>{const W=host();const hits=[];W.fetch=async url=>{hits.push(url);if(url.startsWith('https://raw.'))throw Error('offline');return {ok:true,text:async()=>JSON.stringify(manifest)}};assert.deepEqual(await latestManifest(W),manifest);assert.equal(hits.length,2);assert.ok(hits.every(x=>x.includes('release.json?t=')))});
console.log(cases+' remote loader tests passed');
