// Only execute a pinned entry after verifying it. Keep dependency imports on a
// single mirror per attempt. Retry linking errors, never retry an evaluated module.
async function pinnedImport(label,primary,hash){
 const mirrors=['testingcf.jsdelivr.net','cdn.jsdelivr.net'];
 const key='mojin:dependency:'+hash;
 let source='',last;
 try{source=localStorage.getItem(key)||''}catch{}
 if(!source||await digest(source)!==hash){
   source='';
   for(const host of mirrors){
     const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),15000);
     try{
       const r=await fetch(primary.replace('testingcf.jsdelivr.net',host),{credentials:'omit',signal:ac.signal});
       if(!r.ok)throw Error('HTTP '+r.status);
       const body=await r.text();
       if(await digest(body)!==hash)throw Error('文件校验失败');
       source=body;
       try{localStorage.setItem(key,source)}catch{}
       break;
     }catch(e){last=e}finally{clearTimeout(timer)}
   }
 }
 if(!source)throw Error(label+' 下载或校验失败：'+last?.message);
 for(const host of mirrors){
   const code=source.replace(/(\bfrom|\bimport)(\s*['"])https:\/\/testingcf\.jsdelivr\.net\/npm\//g,'$1$2https://'+host+'/npm/');
   const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
   try{return await import(url)}
   catch(e){
     last=e;
     if(!(e instanceof TypeError)||!/fetch|load.*module|module.*load/i.test(e.message))break;
   }finally{URL.revokeObjectURL(url)}
 }
 throw Error(label+' 模块或下游依赖加载失败：'+last?.message);
}
