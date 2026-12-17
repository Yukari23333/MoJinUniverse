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
