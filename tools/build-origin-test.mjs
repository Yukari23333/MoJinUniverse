import './preview-origin.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
import {gunzipSync} from 'node:zlib';
const dir='local-output/origin/';
const card=JSON.parse(fs.readFileSync('cards/0.33.1/MoJinUniverse-0.33.1-remote.json'));
const data=card.data,loader=data.extensions.tavern_helper.scripts[0];
const marker='\nvoid bootstrap(';
const [prefix,tail]=loader.content.split(marker);
const [manifest,original]=JSON.parse('['+tail.trim().slice(0,-2)+']');
assert.equal(original,null);
assert.equal(manifest.version,'0.33.1');
const opening=fs.readFileSync(dir+'opening.js','utf8');
assert(!opening.includes('填写检查通过。本地预览'));
const base=n=>fs.readFileSync(manifest.files[n].path,'utf8').replaceAll('\r\n','\n');
function change(source,from,to){
  assert.equal(source.split(from).length,2,from);
  return source.replace(from,()=>to);
}
let floor=change(base('floor'),"variables:typeof r.variableRecord==='boolean'?r.variableRecord:null","variables:true");
floor=change(floor,",variables=opt.variables??(mode!=='original');if(mode==='original'&&!avatars&&!skills&&!variables){if(decorations.has(el)){undecorate(el);extra.replaceChildren();}return;}",";");
floor=change(floor,'showSkills,variables,m.mes','showSkills,m.mes');
floor=change(floor,'if(variables&&state)','if(state)');
let bar=change(base('status-bar'),"'variableRecord','places'","'places'");
bar=change(bar,"'abilityBeautify','variableRecord']","'abilityBeautify']");
bar=change(bar,',\n    variableRecord:prefs.variableRecord??v.variableRecord??(v.readingLayout===true)','');
bar=change(bar,',variableRecord:v.variableRecord??(v.readingLayout===true)','');
// Keep the pinned terminal payload remote. Remove the control before its template runs.
const toggle="${togglePref('variableRecord','楼层变量记录')}";
const template=gunzipSync(Buffer.from(base('terminal-data').slice(2),'base64')).toString();
assert(!/variableRecord|楼层变量记录/.test(change(template,toggle,'')));
bar=change(bar,'const html=template711;', 'const html=template711.replace('+JSON.stringify(toggle)+',"");');
const inline={opening,floor,'status-bar':bar};
for(const [n,text] of Object.entries(inline)){
  const entry=manifest.files[n];
  entry.bytes=Buffer.byteLength(text);
  entry.sha256=createHash('sha256').update(text).digest('hex');
  fs.writeFileSync(dir+n+'.js',text);
}
// The v3 base already hosts split terminal data. Only the older adapter needs extraction.
const condition="else if(bridge&&m.ref===bridge.ref&&n==='terminal-data')";
assert.equal(prefix.split(condition).length,2);
const adapter={version:manifest.version,ref:manifest.ref,inline};
loader.content=prefix.replace(condition,"else if(bridge?.original&&m.ref===bridge.ref&&n==='terminal-data')")+marker+JSON.stringify(manifest)+','+JSON.stringify(adapter)+');\n';
new Script(loader.content);
data.name=data.character_book.name=data.extensions.world='魔禁宇宙 0.33.0 建档测试';
data.creator_notes='本地建档测试卡。内含建档页、楼层和状态栏，变量观测常开。其他资源沿用远程 0.33.1，首次需联网。仅供新聊天测试，请单独绑定随卡世界书，勿与正式卡同时启用。';
assert.equal(data.character_book.entries.length,508);
fs.writeFileSync(dir+'MoJinUniverse-origin-test.json',JSON.stringify(card)+'\n');
console.log(data.name,Object.keys(inline));
