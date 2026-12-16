// MoJinUniverse v2: parent-owned transport, frame-owned execution.
export function createService(W){
const enc=new TextEncoder();
const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
const rotr=(x,n)=>(x>>>n)|(x<<(32-n));
function sha256Fallback(bytes){
 const padded=new Uint8Array(Math.ceil((bytes.length+9)/64)*64);padded.set(bytes);padded[bytes.length]=128;
 const view=new DataView(padded.buffer);view.setUint32(padded.length-8,Math.floor(bytes.length/0x20000000));view.setUint32(padded.length-4,bytes.length*8);
 const h=new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]),w=new Uint32Array(64);
 for(let off=0;off<padded.length;off+=64){
  for(let i=0;i<16;i++)w[i]=view.getUint32(off+i*4);
  for(let i=16;i<64;i++){const a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(rotr(a,7)^rotr(a,18)^(a>>>3))+w[i-7]+(rotr(b,17)^rotr(b,19)^(b>>>10)))>>>0;}
  let [a,b,c,d,e,f,g,j]=h;
  for(let i=0;i<64;i++){const t1=(j+(rotr(e,6)^rotr(e,11)^rotr(e,25))+((e&f)^(~e&g))+K[i]+w[i])>>>0;const t2=((rotr(a,2)^rotr(a,13)^rotr(a,22))+((a&b)^(a&c)^(b&c)))>>>0;j=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;}
  [a,b,c,d,e,f,g,j].forEach((x,i)=>h[i]=(h[i]+x)>>>0);
 }
 return [...h].map(x=>x.toString(16).padStart(8,'0')).join('');
}
async function digest(text,crypto=globalThis.crypto){const b=enc.encode(text);if(crypto?.subtle)try{return [...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(_){}return sha256Fallback(b);}
 const versionOK=v=>typeof v==='string'&&/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(v);
 const cmp=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if(x[i]!==y[i])return Math.sign(x[i]-y[i]);return 0};
 const core=['mvu-loader','schema','plot-window','opening','status-bar'], repo='Yukari23333/MoJinUniverse';
 const channels=['stable','testing'], channelKey='mojin:channel:v2';
 const names=m=>m.modules;
 const valid=m=>!!m&&m.repository===repo&&m.protocol===2&&versionOK(m.version)&&typeof m.cardVersion==='string'&&typeof m.worldbook==='string'&&/^[a-f0-9]{40}$/.test(m.ref)&&m.protocols?.loader===2&&['save','book','extension'].every(k=>Number.isInteger(m.protocols[k])&&m.protocols[k]>0)&&Array.isArray(m.modules)&&m.modules.length>=core.length&&m.modules.length<=32&&core.every((n,i)=>m.modules[i]===n)&&new Set(m.modules).size===m.modules.length&&m.files&&Object.keys(m.files).length===m.modules.length&&m.modules.every(n=>{const f=m.files[n];return /^[a-z][a-z0-9-]{0,63}$/.test(n)&&f&&f.path===`dist/${m.version}/${n}.js`&&/^[a-f0-9]{64}$/.test(f.sha256)&&Number.isInteger(f.bytes)&&f.bytes>0&&f.bytes<=3000000})&&Object.values(m.files).reduce((n,f)=>n+f.bytes,0)<=12000000;
 const compatible=(m,b)=>valid(m)&&m.cardVersion===b.cardVersion&&m.worldbook===b.worldbook&&['loader','save','book','extension'].every(k=>m.protocols[k]===b.protocols[k]);
 const equal=(a,b)=>compatible(a,b)&&a.ref===b.ref&&a.modules.length===b.modules.length&&a.modules.every((n,i)=>n===b.modules[i]&&a.files[n].sha256===b.files[n].sha256&&a.files[n].bytes===b.files[n].bytes);
 const verified=async(b,base)=>compatible(b?.manifest,base)&&cmp(b.manifest.version,base.version)>=0&&(b.manifest.version!==base.version||equal(b.manifest,base))&&Object.keys(b.sources??{}).length===names(b.manifest).length&&(await Promise.all(names(b.manifest).map(async n=>{const s=b.sources[n],f=b.manifest.files[n];return typeof s==='string'&&enc.encode(s).length===f.bytes&&await digest(s,W.crypto)===f.sha256}))).every(Boolean);
 const urls=(ref,path)=>[`https://raw.githubusercontent.com/${repo}/${ref}/${path}`,`https://cdn.jsdelivr.net/gh/${repo}@${ref}/${path}`,`https://testingcf.jsdelivr.net/gh/${repo}@${ref}/${path}`];
 const get=k=>{try{return W.localStorage.getItem(k)}catch(_){return null}};
 const put=(k,v)=>{try{W.localStorage.setItem(k,v);return true}catch(_){return false}};
 const channel=()=>channels.includes(get(channelKey))?get(channelKey):'stable';
 const setChannel=c=>channels.includes(c)&&put(channelKey,c);
 const contract=b=>`${b.protocols.loader}/${b.protocols.save}/${b.protocols.book}/${b.protocols.extension}/${b.cardVersion}/${b.worldbook}`;
 const key=(b,c)=>`mojin:runtime:v2:${c}:${contract(b)}`;
 const pageKey=(b,c)=>`${key(b,c)}:${b.version}:${b.ref}`;
 const selected=new Map(), queries=new Map(), downloads=new Map(), latestByKey=new Map(), prepared=new Map();
 const log=[];const note=(type,detail)=>{log.push({at:Date.now(),type,detail:String(detail).slice(0,300)});if(log.length>40)log.shift()};
 async function request(url,{head=5000,idle=12000,total=90000,max=3000000}={}){
  const ac=new AbortController();let timer,deadline,reader;
  const abort=()=>ac.abort();const timeout=ms=>{clearTimeout(timer);timer=setTimeout(abort,ms)};
  const cancelled=new Promise((_,reject)=>ac.signal.addEventListener('abort',()=>reject(Error('请求超时')),{once:true}));
  const race=p=>Promise.race([p,cancelled]);
  try{deadline=setTimeout(abort,total);timeout(head);const r=await race(W.fetch(url,{cache:'no-store',signal:ac.signal,credentials:'omit'}));if(!r.ok)throw Error('HTTP '+r.status);clearTimeout(timer);
   if(!r.body?.getReader){const s=await race(r.text());if(enc.encode(s).length>max)throw Error('文件过大');return s}
   reader=r.body.getReader();const decoder=new TextDecoder('utf-8',{fatal:true});let size=0;const chunks=[];
   while(true){timeout(idle);const {done,value}=await race(reader.read());if(done)break;size+=value.byteLength;if(size>max)throw Error('文件过大');chunks.push(decoder.decode(value,{stream:true}))}chunks.push(decoder.decode());return chunks.join('');
  }finally{clearTimeout(timer);clearTimeout(deadline);if(reader)try{void reader.cancel().catch(()=>{})}catch(_){} }
 }
 function latest(base,c,force=false){const k=pageKey(base,c),old=latestByKey.get(k);if(!force&&old&&Date.now()-old.at<300000)return Promise.resolve(old.manifest);if(queries.has(k))return queries.get(k);
  const path=c==='testing'?'release-testing.json':'release-v2.json';const p=Promise.allSettled(urls('main',path).map(async u=>{const m=JSON.parse(await request(u+'?t='+Date.now(),{head:3500,idle:3500,total:5000,max:300000}));if(!valid(m))throw Error('清单无效');return m})).then(results=>{const all=results.filter(r=>r.status==='fulfilled').map(r=>r.value).sort((a,b)=>cmp(b.version,a.version));if(!all.length)throw Error('无法获取版本清单');const m=all.find(x=>compatible(x,base))??all[0];if(all.some(x=>x.version===m.version&&!equal(x,m)))throw Error('同版本镜像清单冲突');latestByKey.set(k,{at:Date.now(),manifest:m});note('manifest',`${c} ${m.version}`);return m}).finally(()=>queries.delete(k));queries.set(k,p);return p;
 }
 function download(m){if(!valid(m))return Promise.reject(Error('清单无效'));const k=m.ref+':'+m.version+':'+m.modules.map(n=>m.files[n].sha256).join(':');if(downloads.has(k))return downloads.get(k);
  const p=Promise.all(names(m).map(async n=>{const f=m.files[n];let err;for(const u of urls(m.ref,f.path))try{const s=await request(u,{max:f.bytes});if(enc.encode(s).length!==f.bytes||await digest(s,W.crypto)!==f.sha256)throw Error('内容校验失败');return [n,s]}catch(e){err=e;note('mirror',`${n} ${new URL(u).hostname}: ${e.message}`)}throw Error(`${n}: ${err?.message||'下载失败'}`)})).then(a=>({manifest:m,sources:Object.fromEntries(a)})).finally(()=>downloads.delete(k));downloads.set(k,p);return p;
 }
 async function cache(base,c){try{const b=JSON.parse(get(key(base,c))||'null');return await verified(b,base)?b:null}catch(_){return null}}
 async function save(b,base,c){if(!await verified(b,base))throw Error('整包校验失败');const prev=await cache(base,c);if(prev&&cmp(prev.manifest.version,b.manifest.version)>0)return true;return put(key(base,c),JSON.stringify(b))}
 function freeze(b){for(const f of Object.values(b.manifest.files))Object.freeze(f);Object.freeze(b.manifest.files);Object.freeze(b.manifest.modules);Object.freeze(b.manifest.protocols);Object.freeze(b.manifest);Object.freeze(b.sources);return Object.freeze(b)}
 function select(base,c){if(!valid(base)||!channels.includes(c))return Promise.reject(Error('内置版本清单无效'));const k=pageKey(base,c);if(selected.has(k))return selected.get(k);
  const p=(async()=>{const cached=await cache(base,c);if(cached){note('startup','本地缓存 '+cached.manifest.version);return {bundle:freeze(cached),mode:'本地缓存'}}let m=null;try{m=await latest(base,c)}catch(e){note('manifest-error',e.message)}const targets=compatible(m,base)&&cmp(m.version,base.version)>0?[m,base]:[base];let err;for(const target of targets)try{const b=await download(target);if(!await verified(b,base))throw Error('整包校验失败');await save(b,base,c);return {bundle:freeze(b),mode:'远程加载'}}catch(e){err=e;note('download-error',e.message)}throw Error('没有可用完整版本：'+err?.message)})();selected.set(k,p);p.catch(()=>selected.delete(k));return p;
 }
 function prepare(base,c,m){const k=pageKey(base,c)+':'+m?.version+':'+m?.ref;if(prepared.has(k))return prepared.get(k);const p=(async()=>{if(!compatible(m,base)||cmp(m.version,base.version)<0)throw Error('版本协议不匹配');const cached=await cache(base,c);if(cached&&cmp(cached.manifest.version,m.version)>=0)return cached.manifest.version;const b=await download(m);if(!await save(b,base,c))throw Error('本地缓存写入失败');note('prepared',m.version);return m.version})();prepared.set(k,p);p.finally(()=>prepared.delete(k)).catch(()=>{});return p}
 return {valid,compatible,cmp,verified,digest,channel,setChannel,latest,select,prepare,diagnostics:()=>log.map(x=>({...x}))};
}
const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export async function bootstrap(base){
 if(window.__MOJIN_BOOT_V2__)return;window.__MOJIN_BOOT_V2__=true;
 const W=(()=>{try{return window.parent.document?window.parent:window}catch(_){return window}})();
 let S,shared=true;try{S=W.__MOJIN_STARTUP_V2__||(W.__MOJIN_STARTUP_V2__=new W.Function('return ('+createService.toString()+')(window)')())}catch(_){shared=false;S=createService(W)}
 const c=S.channel(),label=c==='testing'?'测试':'稳定';let dead=false,busy=false,ready=false,current='',latest=null,mode='',note='正在加载完整版本',lastCheck=0,staged='';const activeModules=[];
 const notify=()=>{if(!dead&&W.__MOJIN_RELEASE_UI__===ui)W.dispatchEvent(new W.Event('mojin-version-ui-change'))};
 const updateable=()=>ready&&!busy&&S.compatible(latest,base)&&S.cmp(latest.version,current)>0;
 const describe=()=>!latest?'未取得最新版本':!S.compatible(latest,base)?'新版本需要配套角色卡及世界书':S.cmp(latest.version,current)>0?'发现可用更新':'当前版本已就绪';
 async function check(force=true){if(dead||busy||!ready)return;busy=true;lastCheck=Date.now();note='正在检查更新';notify();try{latest=await S.latest(base,c,force);note=describe();if(!force&&S.compatible(latest,base)&&S.cmp(latest.version,current)>0){try{staged=await S.prepare(base,c,latest);note='更新已准备好，下次刷新生效'}catch(e){note='发现更新，自动准备失败：'+e.message}}}catch(_){note='检查失败，保留当前版本'}finally{busy=false;notify()}}
 async function install(){if(dead||!updateable())return;busy=true;note='正在校验更新';notify();try{staged=await S.prepare(base,c,latest);note='更新已准备好，刷新后生效';if(!dead&&W.confirm('完整版本 '+staged+' 已校验。刷新以应用更新？'))W.location.reload()}catch(e){note='更新未应用：'+e.message}finally{busy=false;notify()}}
 function toggleChannel(){const target=c==='testing'?'stable':'testing';if(dead||busy||!W.confirm('切换至'+(target==='stable'?'稳定':'测试')+'渠道？刷新后生效。'))return;if(S.setChannel(target))W.location.reload();else{note='无法保存渠道设置';notify()}}
 const diagnostics=()=>({channel:c,current,latest:latest?.version??null,mode,ready,shared,activeModules:[...activeModules],protocols:base.protocols,events:S.diagnostics()});
 async function copyDiagnostics(){const text=JSON.stringify(diagnostics(),null,2);try{await W.navigator.clipboard.writeText(text);note='诊断信息已复制'}catch(_){W.console.info('[MoJinUniverse]',text);note='诊断信息已输出至控制台'}notify()}
 const ui={check,install,toggleChannel,copyDiagnostics,diagnostics,autoCheck:()=>{if(ready&&Date.now()-lastCheck>300000)void check(false)},markup:()=>'<div class="version-values"><div><small>当前版本</small><strong>'+escapeHTML(current||'加载中')+'</strong></div><div><small>最新版本</small><strong>'+escapeHTML(latest?.version||'未获取')+'</strong></div></div><div class="version-actions"><button type="button" data-command="check-version" '+(busy||!ready?'disabled':'')+'>检查更新</button><button type="button" data-command="install-version" '+(!updateable()?'disabled':'')+'>应用更新</button><button type="button" data-command="toggle-channel" '+(busy?'disabled':'')+'>'+label+'渠道</button><button type="button" data-command="copy-diagnostics">复制诊断</button></div><div class="version-note" role="status">'+escapeHTML([mode,note].filter(Boolean).join(' · '))+'</div>'};
 W.__MOJIN_RELEASE_UI__=ui;window.addEventListener('pagehide',()=>{dead=true;delete window.__MOJIN_BOOT_V2__;if(W.__MOJIN_RELEASE_UI__===ui)delete W.__MOJIN_RELEASE_UI__},{once:true});
 try{const chosen=await S.select(base,c);if(dead)return;const b=chosen.bundle;current=b.manifest.version;mode=chosen.mode;note='正在启动';notify();for(const n of b.manifest.modules){if(dead)return;const u=URL.createObjectURL(new Blob([b.sources[n],'\n//# sourceURL=mojin-'+current+'-'+n+'.js\n'],{type:'text/javascript'}));try{await import(u);activeModules.push(n)}finally{URL.revokeObjectURL(u)}}if(dead)return;ready=true;note='启动完成';notify();void check(false)}catch(e){if(dead)return;note='启动失败：'+e.message+'。请刷新重试或导入完整内嵌版。';notify();W.console.error('[MoJinUniverse]',e);W.toastr?.error?.(note,'魔禁宇宙')}
}
