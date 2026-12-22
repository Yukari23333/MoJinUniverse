// Build a local remote card using the already-published immutable 0.33.0 files.
// --ref=<commit> produces the native split transport once dist/0.33.1 is hosted.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';
const read=p=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const dir=process.env.MJU_FAST_OUT?process.env.MJU_FAST_OUT+'/':'local-output/fast-loader/',version='0.33.1',root='dist/'+version+'/';
const out=(p,s)=>writeFileSync(dir+p,s);
mkdirSync(dir+root,{recursive:true});
const card=JSON.parse(read('cards/0.33.0/MoJinUniverse-0.33.0-remote.json'));
const loader=card.data.extensions.tavern_helper.scripts[0];
const old=loader.content;
const original=JSON.parse(old.split('\nvoid bootstrap(')[1].trim().slice(0,-2));
const ref=process.argv.find(x=>x.startsWith('--ref='))?.slice(6);
if(ref!==undefined)assert.match(ref,/^[a-f0-9]{40}$/);
const bridge={ref:original.ref,version:original.version,original:original.files['status-bar'],inline:{}};
const meta=(path,s)=>({path,bytes:Buffer.byteLength(s),sha256:createHash('sha256').update(s).digest('hex')});
const m=structuredClone(original);
m.version=version;m.ref=ref||original.ref;m.protocols.loader=3;
const modules={};
for(const [name,f] of Object.entries(original.files)){
  const code=read(f.path);assert.deepEqual(meta(f.path,code),f);modules[name]=code;
}
function change(str,a,b){
  assert.equal(str.split(a).length,2,a.slice(0,120));
  return str.replace(a,()=>b);
}
const match=modules['status-bar'].match(/const MAP_GZIP='([A-Za-z0-9+/=]+)';/);
assert(match);
modules['terminal-data']='//'+match[1];
m.modules.push('terminal-data');
let shell=change(modules['status-bar'],match[0],'');
shell=change(shell,'    session.timeout=setTimeout(fail,25000);','');
shell=change(shell,'const bytes=Uint8Array.from(atob(MAP_GZIP)',`let payload;
      try{payload=await window.__MJU_RELEASE_STABLE0330__.terminalData()}
      catch{if(liveMap===session)closeLiveMap();return}
      if(!active()){if(liveMap===session)closeLiveMap();return}
      const bytes=Uint8Array.from(atob(payload)`);
shell=change(shell,'    frame.srcdoc=html.replace', '    session.timeout=setTimeout(fail,25000);\n    frame.srcdoc=html.replace');
modules['status-bar']=shell;
modules['card-manager']=change(modules['card-manager'],"'copy-diagnostics':'copyDiagnostics'","'copy-diagnostics':'copyDiagnostics','fast-clear':'clearCache','fast-route':'route'");
for(const [name,s] of Object.entries(modules)){
  const path=root+name+'.js';
  if(ref){
    const pinned=execFileSync('git',['show',ref+':'+path],{maxBuffer:12000000});
    assert(pinned.equals(Buffer.from(s)),'Pinned content differs: '+path);
  }
  out(path,s);
  m.files[name]=meta(path,s);
  if(name!=='terminal-data'&&m.files[name].sha256!==original.files[name].sha256)bridge.inline[name]=s;
}
const portion=(a,b)=>{const i=old.indexOf(a),j=old.indexOf(b,i);assert(i>=0&&j>i);return old.slice(i,j)};
let service=portion('function createService',' const verified=')+portion(' const urls=',' function download(');
service=change(service,'m.protocols?.loader===2','m.protocols?.loader===3');
// A v2 announcement can be displayed, but must never be selected for a v3 download.
service=change(service,"if(!valid(m))throw Error('清单无效')",
  "if(!valid(m)&&!(m?.repository===repo&&m.protocols?.loader===2&&versionOK(m.version)))throw Error('清单无效')");
service=change(service,'if(all.some(x=>x.version===m.version&&!equal(x,m)))',
  'if(valid(m)&&all.some(x=>x.version===m.version&&!equal(x,m)))');
service=change(service,'m.modules.length>=core.length&&m.modules.length<=32','JSON.stringify(m.modules)==='+JSON.stringify(JSON.stringify(m.modules)));
service=change(service,"n==='status-bar'?8000000","n==='terminal-data'?8000000");
service=change(service,' const names=m=>m.modules;','');
service=change(service,'const selected=new Map(), queries=new Map(), downloads=new Map(), latestByKey=new Map(), prepared=new Map();','const queries=new Map(), latestByKey=new Map();');
service=change(service,'max=3000000','max=3000000,signal,progress');
service=change(service,'const abort=()=>ac.abort();',"const abort=()=>ac.abort();signal?.addEventListener('abort',abort,{once:true});");
service=change(service,'size+=value.byteLength;','size+=value.byteLength;progress?.(size);');
service=change(service,'finally{clearTimeout(timer);',"finally{signal?.removeEventListener('abort',abort);clearTimeout(timer);");
service=change(service,"'mojin:channel:v2:0.33.0'","'mojin:channel:v3:0.33.0'");
service+=read('loaders/fast-storage.js')+'\nreturn fastStorage();\n}';
let boot=portion('const escapeHTML',' try{const chosen=await S.select');
boot=change(boot,'bootstrap(base)','bootstrap(base,bridge)');
boot=change(boot,'频道版本与正式版 不匹配，继续使用本卡','当前频道暂无配套更新，继续使用本卡');
boot=change(boot,'events:S.diagnostics()','events:S.diagnostics(),loading:{...S.stats}');
boot=change(boot,'</button></div><div class="version-note"','</button><button type="button" data-command="fast-route">切换线路</button><button type="button" data-command="fast-clear">清空下载缓存</button></div><div class="version-note"');
boot=change(boot,'[mode,note]',"[mode,note,S.stats.storage,(S.stats.cacheBytes/1e6).toFixed(2)+' MB',S.stats.route,'启动 '+S.stats.startupMs+' ms',S.stats.lastError]");
boot=boot.replaceAll('__MOJIN_STARTUP_V2_STABLE0330__','__MOJIN_STARTUP_FAST0330__');
boot+=read('loaders/fast-start.js')+'\nmountLoading();\n}';
const pack=(source,adapter)=>service+'\n'+boot+'\nvoid bootstrap('+JSON.stringify(source)+','+JSON.stringify(adapter)+');\n';
loader.content=pack(m,ref?null:bridge);
loader.info='分段启动、离线缓存、按文件更新与线路诊断';
new Script(loader.content);
card.data.creator_notes=(ref?'正式远程版 0.33.1。':'远程加载优化候选版。')+'角色与世界书沿用 0.33.0，请绑定随卡世界书，勿与旧卡同时启用。首次使用需要联网，终端资源在启动后准备。手机自动刷新默认关闭，开启后每轮最多额外请求三次，可能计费。';
out('MoJinUniverse-fast-remote.json',JSON.stringify(card)+'\n');
out('service.mjs','export '+service);
out('candidate.json',JSON.stringify(m,null,2));
// Used only by the loopback test server. The importable JSON above uses published paths.
out('split-loader.js',pack(m,null));
console.log(ref?'native split':'pinned bridge',m.modules.map(n=>n+' '+m.files[n].bytes).join(', '));

