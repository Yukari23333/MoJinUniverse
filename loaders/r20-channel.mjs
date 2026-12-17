async function toggleChannel(){
 const target=c==='testing'?'stable':'testing',name=target==='stable'?'稳定':'测试';
 if(dead||busy||!ready)return;
 busy=true;note='正在核对'+name+'频道和缓存';notify();
 try{
  const cached=await S.cache(base,target);
  if(!cached){
   const m=await S.latest(base,target,true);
   if(!S.compatible(m,base)||S.cmp(m.version,base.version)<0)throw Error('目标频道没有配套版本');
   await S.prepare(base,target,m);
   if(!await S.cache(base,target))throw Error('目标频道没有可验证的本地缓存');
  }
  if(dead||window.__MJU_RELEASE_R20__!==ui)return;
  if(!W.confirm('已验证'+name+'频道运行包。切换并刷新？外部依赖仍可能需要联网。')){note='已取消切换';return}
  if(!S.setChannel(target))throw Error('无法保存频道');
  W.location.reload();
 }catch(e){note='未切换，保留'+label+'频道。'+e.message}
 finally{busy=false;notify()}
}
