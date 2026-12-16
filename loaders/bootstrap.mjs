// MoJinUniverse remote runtime loader. One verified release per script frame.
const REPO='Yukari23333/MoJinUniverse';
const MODULES=['mvu-loader','schema','plot-window','opening','status-bar'];
const CACHE='mojin:verified-runtime:v1';
const EVENT='mojin-version-ui-change';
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
export async function digest(text,crypto=globalThis.crypto){const b=enc.encode(text);if(crypto?.subtle)try{return [...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(_){}return sha256Fallback(b);}
const versionOK=v=>typeof v==='string'&&/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(v);
export function compareVersion(a,b){if(!versionOK(a)||!versionOK(b))throw Error('版本格式错误');const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if(x[i]!==y[i])return Math.sign(x[i]-y[i]);return 0;}
export function validManifest(m){return !!m&&m.repository===REPO&&m.protocol===1&&versionOK(m.version)&&typeof m.cardVersion==='string'&&typeof m.worldbook==='string'&&/^[a-f0-9]{40}$/.test(m.ref)&&m.files&&Object.keys(m.files).length===MODULES.length&&MODULES.every(n=>{const f=m.files[n];return f&&f.path==='dist/'+m.version+'/'+n+'.js'&&/^[a-f0-9]{64}$/.test(f.sha256)&&Number.isInteger(f.bytes)&&f.bytes>0&&f.bytes<=3000000});}
export const compatible=(a,b)=>validManifest(a)&&a.protocol===b.protocol&&a.cardVersion===b.cardVersion&&a.worldbook===b.worldbook;
export async function verifyBundle(bundle,baseline,crypto=globalThis.crypto){if(!compatible(bundle?.manifest,baseline)||compareVersion(bundle.manifest.version,baseline.version)<0||Object.keys(bundle.sources??{}).length!==MODULES.length)return false;if(bundle.manifest.version===baseline.version&&(bundle.manifest.ref!==baseline.ref||MODULES.some(n=>bundle.manifest.files[n].sha256!==baseline.files[n].sha256||bundle.manifest.files[n].bytes!==baseline.files[n].bytes)))return false;return (await Promise.all(MODULES.map(async n=>{const f=bundle.manifest.files[n],s=bundle.sources[n];return typeof s==='string'&&enc.encode(s).length===f.bytes&&await digest(s,crypto)===f.sha256}))).every(Boolean);}
const urls=(ref,path)=>['https://raw.githubusercontent.com/'+REPO+'/'+ref+'/'+path,'https://cdn.jsdelivr.net/gh/'+REPO+'@'+ref+'/'+path,'https://testingcf.jsdelivr.net/gh/'+REPO+'@'+ref+'/'+path];
async function request(W,url,ms){const ac=new AbortController(),t=setTimeout(()=>ac.abort(),ms);try{const r=await W.fetch(url,{cache:'no-store',signal:ac.signal,credentials:'omit'});if(!r.ok)throw Error('HTTP '+r.status);return await r.text()}finally{clearTimeout(t)}}
export async function latestManifest(W){let last;for(const url of urls('main','release.json'))try{const m=JSON.parse(await request(W,url+'?t='+Date.now(),3500));if(!validManifest(m))throw Error('版本清单无效');return m}catch(e){last=e}throw last||Error('未取得版本清单');}
export async function downloadBundle(W,m){if(!validManifest(m))throw Error('版本清单无效');const sources=Object.fromEntries(await Promise.all(MODULES.map(async n=>{const f=m.files[n];let last;for(const url of urls(m.ref,f.path))try{const s=await request(W,url,6500);if(enc.encode(s).length!==f.bytes||await digest(s,W.crypto)!==f.sha256)throw Error('文件校验不一致');return [n,s]}catch(e){last=e}throw Error(n+' 加载失败：'+String(last?.message||last))})));return {manifest:m,sources};}
function readCache(W){try{return JSON.parse(W.localStorage.getItem(CACHE)||'null')}catch(_){return null}}
function writeCache(W,b){try{W.localStorage.setItem(CACHE,JSON.stringify(b));return true}catch(_){return false}}
export async function chooseBundle(W,base,{fetchLatest=latestManifest,download=downloadBundle}={}){
 if(!validManifest(base))throw Error('内置版本清单无效');
 let cached=readCache(W),latest=null,reason='';if(!await verifyBundle(cached,base,W.crypto))cached=null;
 try{latest=await fetchLatest(W)}catch(e){reason='未能检查远程版本'}
 const candidates=[{manifest:base},...(cached?[cached]:[]),...(compatible(latest,base)&&compareVersion(latest.version,base.version)>0&&(!cached||compareVersion(latest.version,cached.manifest.version)>0)?[{manifest:latest}]:[])];
 candidates.sort((a,b)=>compareVersion(b.manifest.version,a.manifest.version)||Number(!!b.sources)-Number(!!a.sources));
 let last;for(const c of candidates){try{const b=c.sources?c:await download(W,c.manifest);if(!await verifyBundle(b,base,W.crypto))throw Error('整包校验失败');return {bundle:b,latest,reason,mode:c.sources?'本地缓存':'远程加载'}}catch(e){last=e;reason='远程加载失败，已尝试回退'}}
 throw Error('没有可用的完整版本：'+String(last?.message||last||reason));
}
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export async function bootstrap(base){
 const W=(()=>{try{return window.parent.document?window.parent:window}catch(_){return window}})();
 let dead=false,busy=false,ready=false,current='',latest=null,mode='',note='正在检查并加载完整版本',lastCheck=Date.now();
 const notify=()=>{if(!dead)W.dispatchEvent(new W.Event(EVENT))};
 const updateable=()=>ready&&!busy&&compatible(latest,base)&&compareVersion(latest.version,current)>0;
 const describe=()=>!latest?'未取得最新版本':!compatible(latest,base)?'新版本需要配套角色卡及世界书':compareVersion(latest.version,current)>0?'发现可用更新':compareVersion(latest.version,current)<0?'远程清单较旧，保留当前版本':'当前已是最新版本';
 async function check(){if(dead||busy||!ready)return;busy=true;note='正在检查更新';notify();try{latest=await latestManifest(W);note=describe()}catch(_){note='检查失败，保留当前版本'}finally{lastCheck=Date.now();busy=false;notify()}}
 async function install(){if(dead||!updateable())return;const target=latest;busy=true;note='正在下载并校验完整版本';notify();try{const b=await downloadBundle(W,target);if(!await verifyBundle(b,base,W.crypto))throw Error('整包校验失败');if(!writeCache(W,b))throw Error('本地缓存写入失败');note='更新已准备好，刷新后生效';if(!dead&&W.confirm('完整版本 '+target.version+' 已校验。现在刷新酒馆以应用更新？'))W.location.reload()}catch(e){note='更新未应用：'+String(e?.message||e)}finally{busy=false;notify()}}
 const ui={check,install,autoCheck:()=>{if(Date.now()-lastCheck>300000)void check()},markup:()=>'<div class="version-values"><div><small>当前版本</small><strong>'+escape(current||'加载中')+'</strong></div><div><small>最新版本</small><strong>'+escape(latest?.version||'未获取')+'</strong></div></div><div class="version-actions"><button type="button" data-command="check-version" '+(busy||!ready?'disabled':'')+'>检查更新</button><button type="button" data-command="install-version" '+(!updateable()?'disabled':'')+'>应用更新</button></div><div class="version-note" role="status">'+escape([mode,note].filter(Boolean).join(' · '))+'</div>'};
 W.__MOJIN_RELEASE_UI__=ui;window.addEventListener('pagehide',()=>{dead=true;if(W.__MOJIN_RELEASE_UI__===ui)delete W.__MOJIN_RELEASE_UI__},{once:true});
 try{
  const chosen=await chooseBundle(W,base);if(dead)return;
  const b=chosen.bundle;current=b.manifest.version;latest=chosen.latest;mode=chosen.mode;note='正在启动';notify();
  // Never retry a module once evaluation has started: a partial evaluation can register handlers.
  for(const n of MODULES){if(dead)return;const u=URL.createObjectURL(new Blob([b.sources[n]],{type:'text/javascript'}));try{await import(u)}finally{URL.revokeObjectURL(u)}}
  if(dead)return;ready=true;const saved=writeCache(W,b);note=[chosen.reason,describe(),!saved?'本地缓存空间不足':''].filter(Boolean).join(' · ');notify();
 }catch(e){if(dead)return;note='启动失败：'+String(e?.message||e)+'。请刷新重试或导入完整内嵌版。';notify();W.console.error('[MoJinUniverse]',e);W.toastr?.error?.(note,'魔禁宇宙')}
}
