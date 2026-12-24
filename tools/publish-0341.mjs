import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {Script} from 'node:vm';
const [mode,ref]=process.argv.slice(2);
assert(['finish','verify'].includes(mode));
assert.match(ref,/^[a-f0-9]{40}$/);
const v='0.34.1',base='0.34.0',title='魔禁宇宙 '+v;
const prefix=n=>'cards/'+n+'/MoJinUniverse-'+n+'-';
const json=p=>JSON.parse(fs.readFileSync(p));
const sha=b=>createHash('sha256').update(b).digest('hex');
function pinned(path){
  const bytes=fs.readFileSync(path);
  assert(bytes.equals(execFileSync('git',['show',ref+':'+path],{maxBuffer:12000000})),path);
  return bytes;
}
function emit(path,obj,pretty=false){
  const text=JSON.stringify(obj,null,pretty?2:0)+'\n';
  if(mode==='verify')assert.equal(sha(fs.readFileSync(path)),sha(text),path);
  else fs.writeFileSync(path,text);
}
const inline=json(prefix(v)+'inline.json'),remote=structuredClone(inline);
const old=json(prefix(base)+'remote.json').data.extensions.tavern_helper.scripts;
const marker='\nvoid bootstrap(';
const [boot,tail]=old[0].content.split(marker);
const [m]=JSON.parse('['+tail.trim().slice(0,-2)+']');
assert.equal(m.version,base);
Object.assign(m,{version:v,cardVersion:v,worldbook:title,ref});
for(const n of m.modules){
  const path='dist/'+v+'/'+n+'.js',b=pinned(path);
  m.files[n]={path,bytes:b.length,sha256:sha(b)};
}
const dir='dist/book/'+v+'/',path=dir+'manifest.json',raw=pinned(path);
const book=json(prefix(v)+'worldbook.json');
assert.deepEqual(JSON.parse(raw),book.manifest);
for(const part of book.manifest.parts)assert.equal(pinned(dir+part.file).toString(),book.parts[part.file]);
const runtime=boot.replaceAll(base,v).replaceAll('STABLE0340','STABLE0341').replaceAll('FAST0340','FAST0341')
  .replace('新版建档、消息与技能卡面、地图、单次旅行和跳时结算。','创意工坊、建档与消息美化、地图和状态栏布局更新。');
old[0].content=runtime+marker+JSON.stringify(m)+',null);\n';
new Script(old[0].content);
remote.data.extensions.tavern_helper.scripts=old;
remote.data.creator_notes=inline.data.creator_notes.replace('正式内嵌版 '+v+'。','正式远程版 '+v+'。首次启动需要联网。');
emit(prefix(v)+'remote.json',remote);
emit('release-v2.json',m,true);
emit('book-release.json',{repository:m.repository,version:v,ref,path,sha256:sha(raw)},true);
console.log('0.34.1',mode,ref,m.modules.length,'modules',book.manifest.count,'entries');
