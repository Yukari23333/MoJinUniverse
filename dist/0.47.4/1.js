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
// Download and verify the pinned entry. Preload direct imports before executing
// any code. Never repeat module evaluation based on a thrown error message.
async function pinnedImport(label,primary,hash){
 const hosts=['testingcf.jsdelivr.net','cdn.jsdelivr.net'];
 const key='mojin:dependency:'+hash;
 let text='',last,preferred;
 try{text=localStorage.getItem(key)||'';preferred=localStorage.getItem(key+':host')}catch{}
 const order=h=>hosts.includes(h)?[h,...hosts.filter(x=>x!==h)]:hosts;
 if(!text||await digest(text)!==hash){
  text='';
  for(const host of order(preferred)){
   const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),15000);
   try{
    const r=await fetch(primary.replace(hosts[0],host),{credentials:'omit',signal:ac.signal});
    if(!r.ok)throw Error('HTTP '+r.status);
    const body=await r.text();
    if(await digest(body)!==hash)throw Error('文件校验失败');
    text=body;preferred=host;
    try{localStorage.setItem(key,text);localStorage.setItem(key+':host',host)}catch{}
    break;
   }catch(e){last=e}finally{clearTimeout(timer)}
  }
 }
 if(!text)throw Error(label+' 下载或校验失败：'+last?.message);
 const imports=/(\bfrom|\bimport)(\s*['"])(https:\/\/testingcf\.jsdelivr\.net\/npm\/[^'"]+)/g;
 const links=[...new Set([...text.matchAll(imports)].map(m=>m[3]))];
 const preload=url=>new Promise((resolve,reject)=>{
   const link=document.createElement('link');
   if(!link.relList.supports?.('modulepreload')){resolve();return}
   const done=ok=>{clearTimeout(timer);link.onload=link.onerror=null;link.remove();if(ok)resolve();else reject(Error(url))};
   const timer=setTimeout(()=>done(false),25000);
   link.rel='modulepreload';link.crossOrigin='anonymous';link.href=url;
   link.onload=()=>done(true);link.onerror=()=>done(false);
   document.head.append(link);
 });
 const selected=new Map();
 await Promise.all(links.map(async url=>{
  for(const host of order(preferred)){
   const target=url.replace(hosts[0],host);
   try{await preload(target);selected.set(url,target);return}catch{}
  }
  throw Error(label+' 下游依赖无法加载：'+url.split('/npm/')[1]);
 }));
 const code=text.replace(imports,(_,kind,quote,url)=>kind+quote+selected.get(url));
 const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
 try{return await import(url)}
 catch(e){throw Error(label+' 初始化失败，已停止重试：'+e.message)}
 finally{URL.revokeObjectURL(url)}
}

await pinnedImport("MVU 变量系统","https://testingcf.jsdelivr.net/gh/MagicalAstrogy/MagVarUpdate@571f5d6439fc66415effb6fc45547cec88ab4062/artifact/bundle.js","8479aa8e641fa785f1b30f0c221d985f9fac1028b2949ac3d4f0deaf71cde5c6");
