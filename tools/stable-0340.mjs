// Promote the reviewed preview without changing its historical source or files.
// Stage the immutable runtime first. Only then pin cards and pointers to its commit.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';
import {dirname} from 'node:path';

const [mode,ref]=process.argv.slice(2);
assert(['stage','finish','verify'].includes(mode));
const V='0.34.0',name='魔禁宇宙 '+V,meta='dist/book/'+V+'/',dir='cards/'+V+'/MoJinUniverse-'+V+'-';
const read=p=>fs.readFileSync(p,'utf8').replaceAll('\r\n','\n'),json=p=>JSON.parse(read(p));
const sha=s=>createHash('sha256').update(s).digest('hex');
const put=(p,s)=>{
  if(mode==='verify'||(mode==='finish'&&p.startsWith('dist/'))){
    assert(fs.readFileSync(p).equals(Buffer.from(s)),p);
    if(p.startsWith('dist/'))assert(execFileSync('git',['show',ref+':'+p],{maxBuffer:12000000}).equals(Buffer.from(s)),p);
  }else{
    if(mode==='stage'&&fs.existsSync(p)&&read(p)!==s)assert(!execFileSync('git',['ls-tree','HEAD','--',p]).length,'already tracked '+p);
    fs.mkdirSync(dirname(p),{recursive:true});fs.writeFileSync(p,s);
  }
};
const dump=(x,pretty=false)=>JSON.stringify(x,null,pretty?2:0)+'\n';
const card=json('cards/preview/MoJinUniverse-preview-01.json'),d=card.data;
const scripts=x=>x.data.extensions.tavern_helper.scripts;
const loader=scripts(card)[0],marker='\nvoid bootstrap(';
const [boot,tail]=loader.content.split(marker),[m,adapter]=JSON.parse('['+tail.trim().slice(0,-2)+']');
const previous=json('loaders/stable-0331.json');
assert.equal(m.ref,previous.ref);
const hashText=s=>sha(s.replaceAll('\r\n','\n').trim());
const entries=d.character_book.entries,revision=entries.find(e=>e.comment==='[变量]变量列表');
const oldHash=hashText(revision.content);
revision.content=revision.content.replace('stable-0.33.0','stable-'+V);
const newHash=hashText(revision.content);
assert.notEqual(newHash,oldHash);
const promote=s=>s.replaceAll(d.name,name).replaceAll('0.33.0',V)
 .replaceAll('STABLE0330','STABLE0340').replaceAll('stable0330','stable0340').replaceAll('FAST0330','FAST0340')
 .replaceAll('书名与测试卡版本一致','书名与角色卡版本一致');
const sources={};
for(const n of m.modules){
  const source=adapter.inline[n]??read(m.files[n].path);
  assert.equal(sha(source),m.files[n].sha256,n);
  let text=n==='terminal-data'?source:promote(source);
  if(n==='status-bar'){
    assert(text.includes(oldHash));text=text.replace(oldHash,newHash);
  }
  if(n==='card-manager'){
    const raw=text.split('const CONFIG=')[1].split(';\n')[0],config=JSON.parse(raw);
    const regexes=d.extensions.regex_scripts.map(r=>({
      id:r.id,script_name:r.scriptName,enabled:!r.disabled,run_on_edit:r.runOnEdit,scope:'character',
      find_regex:r.findRegex,trim_strings:r.trimStrings.join('\n'),replace_string:r.replaceString,
      source:{user_input:r.placement.includes(1),ai_output:r.placement.includes(2),slash_command:false,world_info:false,reasoning:false},
      destination:{display:!r.promptOnly,prompt:!r.markdownOnly},min_depth:r.minDepth,max_depth:r.maxDepth
    }));
    assert.deepEqual(regexes.slice(0,4),config.regexes);
    config.regexes=regexes;
    config.notes.unshift({version:V,text:'全新建档、世界地图、单次旅行、技能与消息卡面、跳时结算。请重新导入配套卡和世界书，新建聊天。'});
    text=text.replace(raw,()=>JSON.stringify(config));
  }
  if(n!=='terminal-data')text=text.replace(/[ \t]+$/gm,'').trimEnd()+'\n';
  const path='dist/'+V+'/'+n+'.js';
  sources[n]=text;
  m.files[n]={path,bytes:Buffer.byteLength(text),sha256:sha(text)};
  put(path,text);
}
d.name=d.extensions.world=d.character_book.name=name;
d.character_version=m.version=m.cardVersion=V;m.worldbook=name;
const book=json('cards/0.33.0/MoJinUniverse-0.33.0-worldbook.json');
const bm=book.manifest;
Object.assign(bm,{version:V,cardVersion:V,book:name});
const indexed=new Map(entries.map(e=>[e.id,e]));
for(const f of bm.parts){
  const rows=JSON.parse(book.parts[f.file]).map(e=>{
    const next=indexed.get(e.id);assert.equal(e.comment,next.comment);indexed.delete(e.id);return next;
  });
  assert.equal(rows.length,f.count);
  const raw=book.parts[f.file]=JSON.stringify(rows);
  f.bytes=Buffer.byteLength(raw);f.sha256=sha(raw);
  put(meta+f.file,raw);
}
assert.equal(indexed.size,0);
const manifest=dump(bm);put(meta+'manifest.json',manifest);
if(mode!=='stage'){
  assert.match(ref,/^[a-f0-9]{40}$/);m.ref=ref;
  const pointer={repository:m.repository,version:V,ref,path:meta+'manifest.json',sha256:sha(manifest)};
  const notes='请绑定随卡同名世界书并新建聊天，停用旧卡脚本和重复世界书。不支持旧存档。手机自动刷新默认关闭，开启后每轮最多额外请求三次，可能计费。已做离线回归，未在真实酒馆验证此版本。';
  const inline=structuredClone(card),modules=scripts(json('cards/0.33.0/MoJinUniverse-0.33.0-inline.json'));
  assert.equal(modules.length,m.modules.length-1);
  for(const [i,script] of modules.entries()){
    script.content=sources[m.modules[i]];
    if(m.modules[i]==='status-bar'){
      const call='await window.__MJU_RELEASE_STABLE0340__.terminalData()';
      assert(script.content.includes(call));
      script.content=script.content.replace(call,()=>JSON.stringify(sources['terminal-data'].slice(2)));
    }
  }
  inline.data.extensions.tavern_helper.scripts=modules;
  inline.data.creator_notes='正式内嵌版 '+V+'。外部依赖仍可能需要联网。'+notes;
  const runtime=promote(boot.replace('建档测试版 · 晴空首页、七步建档、具体招式和分区设置。','0.34.0 · 新版建档、消息与技能卡面、地图、单次旅行和跳时结算。')
    .replace('0.33.0 · 整合地图','历史版 · 整合地图'));
  loader.content=runtime+marker+JSON.stringify(m)+',null);\n';
  new Script(loader.content);
  d.creator_notes='正式远程版 '+V+'。首次启动需要联网。'+notes;
  for(const [kind,item] of Object.entries({remote:card,inline,worldbook:book}))put(dir+kind+'.json',dump(item));
  put('release-v2.json',dump(m,true));put('book-release.json',dump(pointer,true));
}
console.log(mode,V,m.modules.length,'modules,',bm.count,'entries');
