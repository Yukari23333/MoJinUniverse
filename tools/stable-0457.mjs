import './build-ordinary.mjs';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {dirname} from 'node:path';
const v='0.45.7',base='0.34.1',prefix='cards/'+v+'/MoJinUniverse-'+v+'-';
const read=p=>fs.readFileSync(p,'utf8'),hash=s=>createHash('sha256').update(s).digest('hex');
const dump=o=>JSON.stringify(o)+'\n';
function put(path,text){
 if(fs.existsSync(path))assert.equal(hash(read(path)),hash(text),path);
 else {fs.mkdirSync(dirname(path),{recursive:true});fs.writeFileSync(path,text)}
}
const raw=read('local-output/ordinary/MoJinUniverse-'+v+'-inline.json');
assert.equal(hash(raw),'e9aeff930d233daa2e3f4662615268b52ea674644093e6489c5050bb1ff2d8ed');
const card=JSON.parse(raw),d=card.data,scripts=d.extensions.tavern_helper.scripts;
const note='人物关系与能力成长、原作惯性、300 米沉浸地图和跳时批量结算。旧档不兼容，请新建聊天。';
d.creator_notes='正式内嵌版 '+v+'。'+note+d.creator_notes.slice(d.creator_notes.indexOf('请绑定'));
const manager=scripts[6],rawConfig=manager.content.split('const CONFIG=')[1].split(';\n')[0],cfg=JSON.parse(rawConfig);
cfg.notes[0].text=note;
const fold=d.extensions.regex_scripts[0];
const regex={...cfg.regexes.find(x=>x.script_name==='MJU · 隐藏变量更新块'),id:fold.id,script_name:fold.scriptName,find_regex:fold.findRegex,replace_string:fold.replaceString};
cfg.regexes.unshift(regex);
function sorted(x){return Array.isArray(x)?x.map(sorted):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sorted(x[k])])):x}
const {id,scope,enabled,...body}=regex;
cfg.baselines.regex.unshift({id,hash:hash(JSON.stringify(sorted(body)))});
manager.content=manager.content.replace(rawConfig,()=>JSON.stringify(cfg)).replaceAll('同版本地变量测试卡','同版角色卡').replaceAll('同版本地内嵌卡','同版角色卡').replaceAll('本地变量测试卡','魔禁宇宙');
scripts[3].content=scripts[3].content.replaceAll('请更新测试卡','请更新角色卡');
const modules=JSON.parse(read('cards/'+base+'/MoJinUniverse-'+base+'-remote.json')).data.extensions.tavern_helper.scripts[0].content.split('\nvoid bootstrap(')[1].split(',null);')[0];
const payload=read('dist/'+base+'/terminal-data.js');
for(const [i,name] of JSON.parse(modules).modules.entries()){
 let text=name==='terminal-data'?payload:scripts[i].content;
 if(name==='status-bar'){
  const packed=JSON.stringify(payload.slice(2));
  assert.equal(text.split(packed).length,2);
  text=text.replace(packed,'await window.__MJU_RELEASE_STABLE0457__.terminalData()');
 }
 put('dist/'+v+'/'+name+'.js',text);
}
const book=JSON.parse(read('cards/'+base+'/MoJinUniverse-'+base+'-worldbook.json'));
const entries=d.character_book.entries,dir='dist/book/'+v+'/';
Object.assign(book.manifest,{version:v,cardVersion:v,book:d.name,count:entries.length,contract:JSON.parse(scripts[5].content.match(/const BOOK_CONTRACT=(.+);/)[1])});
const seen=new Set();
for(const part of book.manifest.parts){
 const ids=new Set(JSON.parse(book.parts[part.file]).map(e=>e.id));
 const rows=entries.filter(e=>ids.has(e.id)||(part.file==='rules.json'&&e.id>=604));
 for(const e of rows){assert(!seen.has(e.id));seen.add(e.id)}
 const text=book.parts[part.file]=JSON.stringify(rows);
 Object.assign(part,{count:rows.length,bytes:Buffer.byteLength(text),sha256:hash(text)});
 put(dir+part.file,text);
}
assert.equal(seen.size,513);
put(dir+'manifest.json',dump(book.manifest));
put(prefix+'inline.json',dump(card));
put(prefix+'worldbook.json',dump(book));
