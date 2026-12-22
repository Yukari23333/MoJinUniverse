// Runs in the card frame. The parent service shares bytes, never live module instances.
function mountLoading(){
const startTime=Date.now(), D=W.document;
let manifest, retry, preload, unsub, importing=false, running=false, waiting=false;
const total=new Map(),loaded=new Map();
const panel=D.createElement('section');
panel.setAttribute('aria-label','魔禁宇宙加载');
panel.style.cssText='position:fixed;z-index:2147483646;right:12px;bottom:16px;width:min(328px,calc(100vw - 24px));box-sizing:border-box;padding:15px 17px;background:#101f31;color:#f3f7ff;border:1px solid #446584;border-radius:14px;box-shadow:0 8px 32px #0005;font:14px/1.5 system-ui';
panel.innerHTML='<div style="color:#9ddcfa;font-size:11px;letter-spacing:2px">MJU　/　学园都市</div><strong role="status"></strong><progress style="display:block;width:100%;accent-color:#59d9c9;height:9px;margin:10px 0"></progress><small style="display:block;color:#c2d6e5"></small><div style="display:flex;gap:8px;margin-top:10px"><button>切换线路</button><button hidden>重试</button><button>收起</button></div>';
const title=panel.querySelector('strong'),detail=panel.querySelector('small'),meter=panel.querySelector('progress');
const [route,again,hide]=panel.querySelectorAll('button');
for(const btn of [route,again,hide])btn.style.cssText='border:1px solid #517294;background:#1b354d;color:white;border-radius:7px;padding:6px 10px;font:inherit;cursor:pointer';
function show(text,action){
  if(dead)return;
  title.textContent=text;
  retry=action;again.hidden=!action;
  if(!panel.isConnected)D.body.append(panel);
  panel.hidden=false;
}
let line='';
function draw(event={}){
  if(dead)return;
  if(event.hash&&total.has(event.hash)){
    loaded.set(event.hash,Math.min(event.bytes,total.get(event.hash)));
    if(event.route)line=event.route;
  }
  if(event.route===true)line=S.stats.route;
  const sum=map=>[...map.values()].reduce((a,b)=>a+b,0);
  const size=sum(total),done=sum(loaded);
  meter.max=size||1;meter.value=done;
  detail.textContent=(size?Math.floor(100*done/size)+'% · '+(done/1e6).toFixed(2)+' / '+(size/1e6).toFixed(2)+' MB · ':'')+(line||S.stats.route);
}
route.onclick=()=>S.selectLine();
hide.onclick=()=>{
  const compact=hide.textContent==='收起';
  hide.textContent=compact?'展开':'收起';
  detail.hidden=route.hidden=meter.hidden=compact;
  detail.style.display=meter.style.display=compact?'none':'block';
};
again.onclick=()=>{const go=retry;again.hidden=true;retry=null;go?.()};
function phase(names,label,visible=true){
  total.clear();loaded.clear();
  for(const n of names){const f=manifest.files[n];total.set(f.sha256,f.bytes)}
  draw();if(visible)show(label);
}
function warm(interactive=false){
  if(dead)return Promise.reject(Error('聊天已关闭'));
  if(interactive&&!ui.terminalReady){
    waiting=true;
    if(ready){show('正在准备终端资源');draw()}
  }
  if(!preload){
    if(ready)phase(['terminal-data'],'正在准备终端资源',interactive);
    preload=S.obtain(manifest,'terminal-data',bridge).then(data=>{
      if(!data.startsWith('//'))throw Error('终端数据格式错误');
      ui.terminalReady=true;
      if(ready)panel.remove();
      return data.slice(2);
    }).catch(e=>{
      preload=null;
      if(waiting&&ready)show('终端资源下载失败',()=>warm(true).catch(()=>{}));
      else if(!dead)W.toastr?.warning?.('终端资源预载失败，打开面板时将重试。');
      throw e;
    }).finally(()=>{if(!dead){notify();void S.measure().then(notify)}});
  }
  return preload;
}
ui.terminalData=()=>warm(true);
ui.clearCache=async()=>{
  if(dead||busy||!ready||!W.confirm('清空远程卡下载缓存和待应用更新？聊天和存档不受影响，下次打开需要联网。'))return;
  busy=true;
  try{await S.clearCache();staged='';note='缓存已清空'}catch(e){note=e.message}
  finally{busy=false;notify()}
};
ui.route=()=>{S.selectLine();notify()};
unsub=S.subscribe(event=>{
  if(event.warning&&!dead)W.toastr?.warning?.('缓存写入失败，仅本页可用，下次可能重新下载。');
  if(panel.isConnected||event.hash)draw(event);
});
window.addEventListener('pagehide',()=>{unsub();panel.remove()},{once:true});
async function start(){
  if(dead||running)return;
  running=true;
  try{
    if(!S.valid(base))throw Error('内置版本无效');
    if(!manifest){
      show('正在检查本地缓存');
      manifest=await S.cache(base,c)||base;
      if(dead)return;
      current=manifest.version;
    }
    const modules=manifest.modules.filter(n=>n!=='terminal-data');
    const at=activeModules.length;
    const group=modules.slice(at,at<5?5:modules.length);
    phase(group,at<5?'正在启动学园都市':'正在准备手机与工具');
    const before=S.stats.network;
    const sources=await Promise.all(group.map(n=>S.obtain(manifest,n,bridge)));
    if(dead)return;
    for(const n of group)loaded.set(manifest.files[n].sha256,manifest.files[n].bytes);
    draw();
    if(S.stats.network!==before)mode='远程加载';
    for(const [i,n] of group.entries()){
      if(dead)return;
      importing=true;
      const url=URL.createObjectURL(new Blob([sources[i],'\n//# sourceURL=mojin-'+current+'-'+n+'.js\n'],{type:'text/javascript'}));
      try{await import(url);activeModules.push(n)}finally{URL.revokeObjectURL(url)}
      importing=false;
    }
    if(dead)return;
    if(activeModules.length<modules.length){
      S.stats.coreMs=Date.now()-startTime;
      setTimeout(start,0);return;
    }
    ready=true;mode||='本地缓存';note='启动完成';
    S.stats.startupMs=Date.now()-startTime;
    panel.remove();notify();
    void check(false);
    if(waiting&&!ui.terminalReady)phase(['terminal-data'],'正在准备终端资源');
    void warm(waiting).catch(()=>{});
  }catch(e){
    if(dead)return;
    note='启动失败：'+e.message;
    if(importing)show('模块启动异常，请刷新重试',()=>W.location.reload());
    else show(note,start);
    notify();
  }finally{running=false}
}
void start();
}
