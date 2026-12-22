// Included inside createService. Only validated immutable content is keyed by digest.
// Version pointers are written last, never while a package is partially staged.
function fastStorage(){
const memory=new Map(), listeners=new Set(), transfers=new Map(), routes=['GitHub','jsDelivr','CF'];
const stats={hits:0,network:0,cacheBytes:0,storage:'检查中',route:'自动',lastError:'',startupMs:0};
let preferred=0,manual=false,opening,disabled=false,generation=0;
const broadcast=event=>{for(const fn of listeners)try{fn(event)}catch{}};
function storageFailure(){
  if(stats.storage==='仅本页')return;
  stats.storage='仅本页';note('storage','本地缓存不可用，刷新后可能重新下载');
  broadcast({warning:true});
}
function database(){
  if(!opening)opening=new Promise(resolve=>{
    const req=W.indexedDB.open('mojin-fast-v3',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('files');
    req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>{db.close();opening=null};resolve(db)};
    req.onerror=req.onblocked=()=>resolve(null);
  });
  return opening;
}
async function store(action,write=false){
  if(disabled)return;
  let timer,tx,expired=false;
  try{
    return await Promise.race([new Promise((_,reject)=>{timer=setTimeout(()=>{
      expired=true;try{tx?.abort()}catch{}reject(Error('缓存超时'));
    },4000)}),(async()=>{
      const db=await database();
      if(!db||expired)throw Error('无法打开缓存');
      return new Promise((resolve,reject)=>{
        tx=db.transaction('files',write?'readwrite':'readonly');
        let result;
        try{result=action(tx.objectStore('files'))}catch(e){tx.abort();throw e}
        tx.oncomplete=()=>{if(stats.storage==='检查中')stats.storage='IndexedDB';resolve(result?.result)};
        tx.onabort=tx.onerror=()=>reject(Error('缓存未提交'));
      });
    })()]);
  }catch{if(!write||expired)disabled=true;storageFailure()}
  finally{clearTimeout(timer)}
}
const pointer=(b,c)=>'current:'+key(b,c);
async function activate(b,c,m){
  await store(table=>{
    const req=table.get(pointer(b,c));
    req.onsuccess=()=>{
      if(!compatible(req.result,b)||cmp(req.result.version,m.version)<0)table.put(m,pointer(b,c));
    };
    return req;
  },true);
  const actual=await store(t=>t.get(pointer(b,c)));
  if(!compatible(actual,b)||!equal(actual,m))throw Error('未能保存新版本，继续使用当前版本');
}
async function verifiedText(f,s){
  return typeof s==='string'&&enc.encode(s).length===f.bytes&&await digest(s,W.crypto)===f.sha256;
}
function selectLine(){
  preferred=(preferred+1)%routes.length;manual=true;
  stats.route=routes[preferred];
  for(const task of transfers.values())task.switch?.();
  broadcast({route:true});
}
async function fetchFile(m,n,f,onProgress){
  const links=urls(m.ref,f.path),start=preferred;
  // Hedge only if the first mirror stalls. Never accept a racing response before validation.
  return new Promise((resolve,reject)=>{
    const controllers=[],task={};let next=0,running=0,done=false,alarm;
    transfers.set(f.sha256,task);
    function finish(){
      done=true;clearTimeout(alarm);transfers.delete(f.sha256);
      for(const ac of controllers)ac.abort();
    }
    async function launch(){
      if(done||next>=links.length)return;
      const index=(start+next++)%links.length,ac=new AbortController();
      controllers.push(ac);running++;
      const progress=size=>{
        if(done)return;
        clearTimeout(alarm);alarm=setTimeout(launch,2200);
        onProgress(size,routes[index]);
      };
      progress(0);
      try{
        const text=await request(links[index],{max:f.bytes,signal:ac.signal,progress});
        if(!await verifiedText(f,text))throw Error('内容校验失败');
        if(done)return;
        finish();if(!manual)preferred=index;
        stats.network+=f.bytes;stats.route=routes[index];
        resolve(text);
      }catch(e){
        if(done)return;
        running--;note('mirror',n+' · '+routes[index]+' · '+e.message);
        if(next<links.length)launch();
        else if(!running){finish();stats.lastError=n+' · 所有线路失败';reject(Error(stats.lastError))}
      }
    }
    task.switch=launch;
    launch();
  });
}
async function obtain(m,n,bridge){
  const f=m.files[n],hash=f.sha256,epoch=generation;
  if(memory.has(hash)){
    const text=await memory.get(hash);
    if(enc.encode(text).length!==f.bytes)throw Error('文件长度与版本清单不符');
    return text;
  }
  const work=(async()=>{
    const cached=await store(t=>t.get(hash));
    if(await verifiedText(f,cached)){stats.hits++;return cached}
    const report=(bytes,route)=>broadcast({hash,bytes,total:f.bytes,route});
    let text;
    if(bridge&&m.ref===bridge.ref&&bridge.inline[n]){
      text=bridge.inline[n];
    }else if(bridge&&m.ref===bridge.ref&&n==='terminal-data'){
      const original=await fetchFile(m,n,bridge.original,(size,line)=>report(Math.floor(size*f.bytes/bridge.original.bytes),line));
      const payload=original.match(/const MAP_GZIP='([A-Za-z0-9+/=]+)'/);
      if(payload)text='//'+payload[1];
    }else{
      const file=bridge&&m.ref===bridge.ref?{...f,path:'dist/'+bridge.version+'/'+n+'.js'}:f;
      text=await fetchFile(m,n,file,report);
    }
    if(bridge&&m.ref===bridge.ref&&(bridge.inline[n]||n==='terminal-data')&&!await verifiedText(f,text))
      throw Error('终端资源与固定版本不符');
    if(n==='terminal-data'&&!text.startsWith('//'))throw Error('终端资源格式错误');
    if(epoch===generation)await store(t=>{
      // Keep sizes alongside the content, so diagnostics never reload multi-MB scripts.
      t.put(f.bytes,'size:'+hash);
      return t.put(text,hash);
    },true);
    return text;
  })();
  memory.set(hash,work);
  work.then(()=>broadcast({hash,bytes:f.bytes,total:f.bytes,complete:true}),()=>{
    if(memory.get(hash)===work)memory.delete(hash);
  });
  return work;
}
async function cache(b,c){
  const m=await store(t=>t.get(pointer(b,c)));
  if(!compatible(m,b)||cmp(m.version,b.version)<0||m.version===b.version&&!equal(m,b))return null;
  return m;
}
async function prepare(b,c,m){
  if(!compatible(m,b)||cmp(m.version,b.version)<0||m.version===b.version&&!equal(m,b))throw Error('版本协议不匹配');
  await Promise.all(m.modules.map(n=>obtain(m,n)));
  // Read back every file. A failed quota write must never activate a partial update.
  for(const f of Object.values(m.files)){
    if(!await verifiedText(f,await store(t=>t.get(f.sha256))))throw Error('缓存不完整，请检查剩余空间');
  }
  await activate(b,c,m);await measure();note('prepared',m.version);return m.version;
}
async function measure(){
  const sizes=await store(t=>t.getAll(IDBKeyRange.bound('size:','size;')));
  if(sizes)stats.cacheBytes=sizes.reduce((a,b)=>a+b,0);
}
async function clearCache(){
  generation++;memory.clear();
  await store(t=>t.clear(),true);
  const count=await store(t=>t.count());
  if(count!==0)throw Error('缓存未清空');
  stats.cacheBytes=0;stats.storage='已清空，本页仍可用';
}
return {channel,setChannel,cache,latest,prepare,compatible,valid,cmp,digest,obtain,selectLine,stats,
  subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn)},
  diagnostics:()=>log.slice(),measure,clearCache};
}
