// Loopback-only Chrome harness. Run the packed loader with actual downloads from
// local release files, substituting host-specific module execution at the import boundary.
import {spawn} from 'node:child_process';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from 'node:http';
import {once} from 'node:events';
import assert from 'node:assert/strict';
const out='local-output/fast-loader/',read=p=>readFileSync(p,'utf8');
const card=JSON.parse(read(out+'MoJinUniverse-fast-remote.json'));
const split=process.argv.includes('--split');
const loader=split?read(out+'split-loader.js'):card.data.extensions.tavern_helper.scripts[0].content;
const manifest=JSON.parse(read(out+'candidate.json'));
const routes=new Map([['/','<!doctype html><meta charset=utf-8><body></body>'],
 ['/loader.js',loader.replace('await import(url)','await window.testImport(n,url)')],
 ['/service.mjs',read(out+'service.mjs')],['/manifest',JSON.stringify(manifest)]]);
for(const [meta,prefix] of [[manifest,out],[JSON.parse(read('loaders/stable-0330.json')),'']]){
 for(const f of Object.values(meta.files))routes.set('/'+f.path,read(prefix+f.path));
}
const server=createServer((req,res)=>{
 if(!routes.has(req.url)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',req.url==='/'?'text/html':'text/javascript; charset=utf-8');
 res.end(routes.get(req.url));
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const profile=mkdtempSync(join(tmpdir(),'mju-fast-'));
const chrome=spawn(process.env.MJU_BROWSER||'C:/Program Files/Google/Chrome/Application/chrome.exe',[
 '--headless=new','--disable-background-networking','--disable-sync','--no-first-run','--host-resolver-rules=MAP * ~NOTFOUND,EXCLUDE 127.0.0.1',
 '--remote-debugging-port=0','--user-data-dir='+profile,'http://127.0.0.1:'+server.address().port+'/'],{windowsHide:true});
let ws,seq=0;
const timeout=setTimeout(()=>chrome.kill(),65000);
try{
 const addr=await new Promise((ok,fail)=>{
  chrome.once('error',fail);chrome.once('exit',c=>fail(Error('Chrome exit '+c)));
  chrome.stderr.on('data',x=>{const m=String(x).match(/DevTools listening on ws:\/\/([^/]+)/);if(m)ok(m[1])});
 });
 const tabs=await (await fetch('http://'+addr+'/json')).json();
 ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
 await once(ws,'open');
 async function run(expression){
  const id=++seq;
  const msg=await new Promise((ok,fail)=>{
   ws.onclose=()=>fail(Error('Chrome closed'));
   ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id===id)ok(m)};
   ws.send(JSON.stringify({id,method:'Runtime.evaluate',params:{expression,awaitPromise:true,returnByValue:true}}));
  });
  if(msg.error||msg.result.exceptionDetails)throw Error(msg.error?.message||JSON.stringify(msg.result.exceptionDetails).slice(0,700));
  return msg.result.result.value;
 }
 for(let i=0;i<80&&!await run("location.protocol==='http:'&&document.readyState==='complete'");i++)await new Promise(r=>setTimeout(r,80));
 async function scenario(){
  const check=(yes,msg)=>{if(!yes)throw Error(msg)};
  const until=async fn=>{for(let i=0;i<350;i++){if(fn())return;await new Promise(r=>setTimeout(r,20))}throw Error('timeout '+fn)};
  const {createService}=await import('/service.mjs');
  const local=window.fetch.bind(window);
  const base=await (await local('/manifest')).json(),calls=[],started=[];
  let broken=true,release,checks=0;
  const wait=new Promise(ok=>release=ok);
  window.fetch=async url=>{
   if(url.includes('release-v2.json')){checks++;await wait;return Response.json(base)}
   const path=url.slice(url.indexOf('dist/'));
   calls.push(path);
   if(broken&&path.endsWith('phone.js'))return new Response('broken');
   if(path.endsWith('terminal-data.js')||path.endsWith('dist/0.33.0/status-bar.js'))await wait;
   return local('/'+path);
  };
  window.testImport=async(n,url)=>{
   check((await (await local(url)).text()).length>100,'empty module');
   started.push(n);
  };
  const script=document.createElement('script');script.src='/loader.js';document.body.append(script);
  const ui=()=>window.__MJU_RELEASE_STABLE0330__;
  const panel=()=>document.querySelector('section[aria-label="魔禁宇宙加载"]');
  await until(()=>panel()?.innerText.includes('重试'));
  check(started.length===5&&checks===0,'non-core failure blocked core or queried latest early');
  check(panel().querySelector('progress').value>0,'byte meter');
  broken=false;
  panel().querySelector('button').click();
  panel().querySelectorAll('button')[1].click();
  await until(()=>ui()?.diagnostics().ready&&checks===3&&calls.some(p=>p.endsWith('terminal-data.js')||p.endsWith('dist/0.33.0/status-bar.js')));
  check(started.join()===base.modules.slice(0,-1).join(),'import order or duplicate execution');
  check(calls.filter(p=>p.endsWith('/phone.js')).length===4,'retry count');
  check(calls.filter(p=>p.endsWith('/opening.js')).length===1,'unnecessary redownload');
  const terminal=ui().terminalData();
  check(panel().innerText.includes('终端资源'),'missing interactive progress');
  release();check((await terminal).length>5000000,'missing payload');
  await until(()=>ui().markup().includes('IndexedDB')&&!panel()?.isConnected);
  const offline=()=>{throw Error('unexpected network')};
  const service=fetch=>createService({indexedDB,localStorage,crypto,fetch});
  const reuse=service(offline);
  await Promise.all(base.modules.map(n=>reuse.obtain(base,n)));
  check(reuse.stats.hits===13,'cold service did not reuse IndexedDB');
  await reuse.measure();check(reuse.stats.cacheBytes>6800000,'cache size');
  const next=structuredClone(base);next.version='0.33.2';next.ref='b'.repeat(40);
  for(const f of Object.values(next.files))f.path=f.path.replace('0.33.1',next.version);
  const changed='// test update',hits=[];
  next.files.phone.bytes=changed.length;next.files.phone.sha256=await reuse.digest(changed);
  const update=service(u=>{hits.push(u);return new Response(changed)});
  await update.prepare(base,'stable',next);
  check(hits.length===1&&hits[0].endsWith('/phone.js'),'incremental update size');
  check((await reuse.cache(base,'stable')).version===next.version,'missing version pointer');
  check(!await reuse.cache(base,'testing'),'channel leak');
  const bad=structuredClone(next);bad.version='0.33.3';
  for(const f of Object.values(bad.files))f.path=f.path.replace('0.33.2',bad.version);
  bad.files.schema.sha256='f'.repeat(64);
  await update.prepare(base,'stable',bad).then(()=>{throw Error('bad update accepted')},()=>{});
  check((await reuse.cache(base,'stable')).version===next.version,'last good version lost');
  const db=await new Promise(ok=>{const req=indexedDB.open('mojin-fast-v3');req.onsuccess=()=>ok(req.result)});
  await new Promise(ok=>{const tx=db.transaction('files','readwrite');tx.objectStore('files').put('damaged',next.files.phone.sha256);tx.oncomplete=ok});
  const repair=service(()=>new Response(changed));
  check(await repair.obtain(next,'phone')===changed&&repair.stats.network===changed.length,'cache repair');
  const storagePut=IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put=function(){throw new DOMException('quota','QuotaExceededError')};
  try{
   bad.files.schema.bytes=5;bad.files.schema.sha256=await reuse.digest('quota');
   const quota=service(()=>new Response('quota'));
   await quota.prepare(base,'stable',bad).then(()=>{throw Error('quota activated partial update')},()=>{});
   check(quota.stats.storage==='仅本页','quota not surfaced');
   check((await reuse.cache(base,'stable')).version===next.version,'quota lost active version');
  }finally{IDBObjectStore.prototype.put=storagePut}
  await reuse.clearCache();check(!await reuse.cache(base,'stable'),'cache not cleared');
  const fresh=service(url=>local('/'+url.slice(url.indexOf('dist/'))));
  await Promise.all(base.modules.map(n=>fresh.obtain(base,n)));
  return {imports:started.length,reuse:reuse.stats.hits,updates:1,ready:ui().diagnostics().ready};
 }
 const result=await run('('+scenario.toString()+')().catch(e=>({error:String(e),stack:e.stack,body:document.body.innerText,info:window.__MJU_RELEASE_STABLE0330__?.diagnostics()}))');if(result.error)throw Error(JSON.stringify(result).slice(0,1100));
 assert.deepEqual(result,{imports:12,reuse:13,updates:1,ready:true});
 await run("setTimeout(()=>location.reload(),10);true");
 await new Promise(r=>setTimeout(r,300));
 for(let i=0;i<60&&!await run("document.readyState==='complete'&&!window.testImport");i++)await new Promise(r=>setTimeout(r,60));
 async function offlineBoot(){
   const requests=[],imports=[],local=fetch;
   window.fetch=async url=>{requests.push(url);throw Error('offline')};
   window.testImport=async(n,url)=>{await local(url);imports.push(n)};
   const script=document.createElement('script');script.src='/loader.js';document.body.append(script);
   for(let i=0;i<300&&!window.__MJU_RELEASE_STABLE0330__?.terminalReady;i++)await new Promise(r=>setTimeout(r,20));
   return [imports.length,requests.filter(x=>x.includes('dist/')).length,window.__MJU_RELEASE_STABLE0330__?.terminalReady];
 }
 assert.deepEqual(await run('('+offlineBoot.toString()+')()'),[12,0,true]);
 console.log('PASS full page reload, offline, zero module or terminal requests');
 console.log('PASS Chrome progress, retries, nonblocking map, IndexedDB reuse, incremental staging, rollback, corruption, quota and clear',result);
}finally{
 clearTimeout(timeout);ws?.close();server.close();
 if(chrome.exitCode===null&&chrome.pid){const done=once(chrome,'exit');chrome.kill();await done}
 rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:150});
}
