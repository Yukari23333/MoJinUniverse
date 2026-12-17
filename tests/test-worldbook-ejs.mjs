import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ejs from 'ejs';
import {deriveChronologyView} from '../src/chronology.js';
const root=new URL('../',import.meta.url),json=p=>JSON.parse(readFileSync(new URL(p,root),'utf8'));
const book=json('worldbook/source.json'),db=json('data/chapters.json'),manifest=json('loaders/legacy-0316.json');
const code=readFileSync(new URL(manifest.files['plot-window'].path,root),'utf8');
const runtime=new Function(code.slice(0,code.indexOf('const win='))+'return {eventFlags,windowSelection,chapterStates};')();
const initial=JSON.parse(book.entries.find(e=>e.comment==='[InitVar]初始变量').content);
const templates=book.entries.filter(e=>e.content.includes('<%')).map(e=>({title:e.comment,render:ejs.compile(e.content,{filename:e.comment,rmWhitespace:false})}));
assert.equal(templates.length,445);
let total=0;
for(const date of ['1962-10-10','2019-07-11','2019-08-15','2020-01-10']){
 const s=structuredClone(initial);s.时空.日期=date;s.时空.时间='12:00';
 s.主角.姓名='测试角色';s.主角.能力={电磁:'测试能力·电磁'};
 s.人物归档={测试人物:{姓名:'测试人物',关系:{主角:'朋友'},能力:{秘密:'不得输出'},外貌:'不得输出'}};
 const before=JSON.stringify(s),flags=runtime.eventFlags(s),selection=runtime.windowSelection(s);
 globalThis.__MJU24_EVENT_STATE__={snapshot:()=>s,read:()=>({date,...flags,...selection,...deriveChronologyView(s,db.chronology)})};
 for(const t of templates){
  const output=t.render({});assert.equal(typeof output,'string');total++;
  if(t.title==='[变量]变量列表'){
    const v=JSON.parse(output.replace(/<\/?status_current_variables>/g,'').trim());
    assert.equal(v.本轮操作,undefined);assert.equal(v.篇章管理.篇章,undefined);assert.deepEqual(v.人物归档.测试人物,{姓名:'测试人物',关系:{主角:'朋友'}});assert.equal(v.主角.能力.电磁,'测试能力');
  }
 }
 assert.equal(JSON.stringify(s),before,'EJS mutated input');
}
delete globalThis.__MJU24_EVENT_STATE__;
console.log('PASS actual EJS engine:',templates.length,'templates,',total,'renders across four dates, variable projection and no mutation');
