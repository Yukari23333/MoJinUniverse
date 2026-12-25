import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {writeBirthdays} from '../src/profile-birthdays.mjs';
import {expandJumpOperations,applyTurnOperations,grow,records,terminalPositions} from '../src/ordinary-runtime.mjs';
import {rules,sharedRules} from '../src/ordinary-rules.mjs';
import {jumpBatches,jumpReferences,jumpPrompt,jumpRule,installJumpView} from '../src/ordinary-jump.mjs';

const V='0.45.7',label='魔禁宇宙 '+V,dir='local-output/ordinary/';
const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r\n','\n');
const hash=x=>createHash('sha256').update(x).digest('hex');
const raw=fs.readFileSync('cards/0.34.1/MoJinUniverse-0.34.1-inline.json');
assert.equal(hash(raw),'ad33597b7dcf65951edcef957db6d1767822269d91cd5792aafba9752c86f1da');
const card=JSON.parse(raw),d=card.data,book=d.character_book,entries=book.entries,entry=id=>entries.find(x=>x.id===id);
d.name=book.name=d.extensions.world=label;
d.character_version=V;
d.creator_notes='本地内嵌测试版。旧存档不兼容，请新建聊天。'+d.creator_notes.slice(d.creator_notes.indexOf('请绑定'));
const scripts=d.extensions.tavern_helper.scripts;
const [m,s,p,o,b,h,u,f,e,a,t,c]=scripts;
const rep=(target,from,to)=>{
 const next=target.content.replace(from,()=>to);
 assert.notEqual(next,target.content,String(from).slice(0,90));target.content=next;
};
const section=(target,left,right,to)=>{
 const i=target.content.indexOf(left),j=target.content.indexOf(right,i+left.length);
 assert(i>=0&&j>i,left);target.content=target.content.slice(0,i)+to+target.content.slice(j);
};

const suffix=V.replaceAll('.','');
for(const x of scripts)x.content=x.content.replaceAll('0.34.1',V).replaceAll('STABLE0341','STABLE'+suffix).replaceAll('stable0341','stable'+suffix).replaceAll('FAST0341','FAST'+suffix);
const config=u.content.split('const CONFIG=')[1].split(';\n')[0],cfg=JSON.parse(config);
cfg.notes[0].version='0.34.1';
cfg.notes.unshift({version:V,text:'本地变量测试卡，使用随卡世界书并新开聊天，不支持旧档。'});
rep(u,config,JSON.stringify(cfg));
u.content=u.content.replaceAll('导航与消息修复卡','本地变量测试卡')
 .replace('请使用配套远程卡','请重新导入同版本地内嵌卡')
 .replace('请重新导入配套远程角色卡修复引导器','请重新导入同版本地内嵌卡恢复脚本');
const dates=JSON.parse(read('src/profile-birthdays.json'));
const roster=Object.fromEntries(Object.values(JSON.parse(read('src/cast-index.json'))).map(name=>[name,true]));
const birthdays={};
for(const person of entries.filter(x=>x.comment.startsWith('[人物]'))){
 const n=person.comment.slice(4).split('[')[0],date=dates[n];
 assert(roster[n]&&date,n);
 if(date.length===10){
  const age=person.content.match(/2019年参考年龄：(\d+)岁/);
  if(age)assert.equal(records({}, {}, {}).age('2019-07-19',date),+age[1],n);
  birthdays[n]=date;
 }
}
writeBirthdays(entries,dates);
Object.assign(birthdays,{伊莉莎德:'1968-11-23',莉梅亚:'1988-03-06',凯莉莎:'1994-06-14',薇莉安:'1995-02-09'});
// Local continuity only. The roster contains names without standalone biographies.
// Age estimates refer to 2019-07-19. Month and day were drawn once and frozen.
const localBirthdays={
 心理定规:birthdays.狱彩海美,博士:'1953-04-30',手盐惠未:'1990-04-13',佐久辰彦:'1982-09-03',
 山手:'1992-06-08',铁网:'2004-04-14',亲船素甘:'1994-02-21',海原光贵:'2002-05-26',
 木原合计:'1989-04-19','雪莉·克伦威尔':'1985-05-18',露琪亚:'2000-11-09',安洁莉娜:'2005-12-07',
 '马太·里斯':'1948-07-07',骑士团长:'1985-11-11','尼古拉·托尔斯泰':'1964-01-09',
 伊莉莎莉娜:'1980-05-16',查乐:'2003-01-27','克兰斯·R·察尔斯基':'2004-07-05'
};
for(const [name,birth] of Object.entries(localBirthdays)){
 assert(roster[name]&&!dates[name]&&!birthdays[name],name);
 assert.equal(new Date(birth+'T00:00Z').toISOString().slice(0,10),birth);
 birthdays[name]=birth;
}
// Specific original scenes require an unaltered route. Core milestones still use done/hit.
for(const e of entries)if(e.comment.startsWith('[人物]')&&e.content.includes('histDoneMJU[')){
 e.content=e.content.replace(/histDoneMJU\['([A-Z]{3}-\d{6}-[A-Z]+)'\]===true/g,"__mjuEvent.facts.original('$1')");
 assert(!e.content.includes('histDoneMJU['));
 e.content=e.content.replace('const histDoneMJU=__mjuEvent.next||{}; ','');
}

const growth=read('src/ordinary-growth.txt');
const rows=growth.split('\n').filter(x=>/^\| (?:[0-6] |[^|]+ · [^|]+ \| (?:100|200|250|封顶) \|)/.test(x)).map(x=>x.split('|').slice(1).map(y=>y.trim()));
const tracks={science:[],Kabbalah:[],Qliphoth:[]};
for(const [name,cap,req,detail] of rows){
 if(/^[0-6] /.test(name))tracks.science.push({cap:Number(cap)||0,trial:req});
 else{
  const [layer,rank]=name.split(' · ');
  (tracks.Kabbalah.length<10?tracks.Kabbalah:tracks.Qliphoth).push({layer,rank,cap:Number(cap)||0,trial:detail.replaceAll('**','')});
 }
}
assert.deepEqual(Object.values(tracks).map(x=>x.length),[7,10,10]);
for(const path of [tracks.Kabbalah,tracks.Qliphoth])assert.equal(new Set(path.map(x=>x.rank)).size,path.length);

tracks.science[3].trial='规模、精度、复杂度或适用范围显著提高，困难条件下仍能稳定运用。';
tracks.science[4].trial='个人现实、计算方式或能力原理取得质变，实际表现达到新层次，无需官方测定。';
const profileCode='const profiles=('+records+')('+[roster,birthdays,tracks].map(x=>JSON.stringify(x)).join(',')+');\n';
const init=JSON.parse(entry(0).content);
Object.assign(init.主角,{身份:[],出生日期:null,常住地点:''});
init.篇章管理.篇章.ACF={已完成:['ACF-621009-A']};
entry(0).content=JSON.stringify(init,null,2);

// Registered schema and default profile values.
rep(s,'export function createSchema(z)',profileCode+'export function createSchema(z)');
rep(s,'id=str.regex(/^[A-Z]{3}$/)','id=str.refine(k=>canonChapters.has(k))');
rep(s,' const abilityData={进度:z.number().int().nonnegative(),效果:str};\n const ability=z.union([',`
 const ability=hero=>{
  const abilityData={效果:str.default('')};
  if(hero)abilityData.进度=z.number().int().nonnegative().default(0);
  return z.union([`);
rep(s,'路径:str,层级:str,位阶:str,魔法名:str','路径:z.enum(["Kabbalah","Qliphoth"]),层级:str,位阶:str,魔法名:str.default("")');
section(s,' const profile=', ' const eventList=',`
 };
 const name=str.refine(profiles.canon,'只收录原作人物');
 const rel=obj({结识日期:day.nullable().default(null),当前关系:z.array(str.min(1))});
 const profile={
  性别:str.nullable().default(null),年龄:z.number().int().nonnegative().nullable().default(null),
  身份:z.array(str.min(1)).default([]),外貌:str.default(''),常住地点:str.default(''),
  出生日期:day.nullable().or(str.refine(v=>v.length===5&&day.safeParse("2000-"+v).success)).default(null)
 };
 const power=isHero=>z.record(abilityName,ability(isHero)).refine(a=>Object.keys(a).length<=1&&Object.values(a).every(x=>{
   if(x.体系==='其他'||x.体系==='科学侧'&&x.等级===null)return !isHero||x.进度===0;
   const row=profiles.row(x);return !!row&&(!isHero||x.进度<=row.cap);
  }),'只能有一项有效核心能力').default({});
 const hero=obj({姓名:str.min(1),...profile,能力:power(true),关系:z.record(name,rel).default({})});
 const moment=str.refine(x=>x.length===16&&x[10]===' '&&day.safeParse(x.slice(0,10)).success&&clock.safeParse(x.slice(11)).success);
 const person=obj({...profile,能力:power(false),分组:z.enum(['在场','不在场','已归档']).default('不在场'),地点:str.default(''),定位时间:moment.or(z.literal('当前')).nullable().default(null)});
`);
section(s,' const line=obj(', ' const eventId=',`
 const line=obj({排除:eventList.optional(),已完成:eventList.default([]),中止:z.literal(true).optional()});
 const impact={实际时间:str.optional(),适用范围:eventList.optional(),持续约束:str.optional()};
 const fields={来源:str.trim().min(1),事实:str.trim().min(1),...impact};
 const change=obj({...fields,替代完成:z.literal(true).optional()});
`);
section(s,'  obj({类型:z.literal(\'完成\')','  obj({类型:z.enum([\'归档人物\'',`
  obj({类型:z.literal('完成篇章'),篇章:z.array(id).min(1)}),
  obj({类型:z.enum(['批量完成','批量排除']),事件:z.array(eventId).min(1)}),
  obj({类型:z.literal('完成'),事件:eventId,实际结果:str.trim().min(1).optional(),...impact})
   .refine(op=>!!op.实际结果||(op.适用范围===undefined&&op.持续约束===undefined)),
  obj({类型:z.enum(['排除','恢复']),事件:eventId}),
  obj({类型:z.literal('更新篇章'),篇章:id,中止:z.literal(true).optional(),焦点:z.boolean().optional()}),
  obj({类型:z.literal('能力成长'),档次:z.enum(['无成长','有效练习','克服限制','重大成果']),满足突破:z.boolean()}),
  obj({类型:z.literal('新增世界线变动'),...fields}),
`);
rep(s,/\.refine\(s=>Object\.entries.*原创篇章须有名称与状态'\)/,'');
rep(s,"{进展:'学园都市已经建立。',已完成:[],参与:'未参与'}","{已完成:[]}");
rep(s,'return data;});','return profiles.refresh(data);});');

// Opening and local workshop forms.
o.content=profileCode+o.content.replaceAll('大地 · 神"','大地 · 神弃"');
// Keep the workshop model and UI on the same index ranges.
rep(o,'const LEVELS=[','const LEVELS=["Level 0 · 无能力者","Level 1 · 低能力者","Level 2 · 异能力者",');
o.content=o.content.replace(/(levels|LEVELS)\.slice\((0,4|4,14|14,24|14)\)/g,(_,v,k)=>v+'.slice('+({'0,4':'0,7','4,14':'7,17','14,24':'17,27','14':'17'})[k]+')');
rep(o,'rank:LEVELS[0]','rank:LEVELS[3]');
rep(o,'maxProgress=r=>','maxProgress=r=>/^Level 0/.test(r)?10:/^Level 1/.test(r)?25:/^Level 2/.test(r)?50:');
rep(o,'LEVELS[tier]','LEVELS[tier===0?Math.floor(Math.random()*4):tier+3]');
rep(o,"'Kabbalah'?4:14","'Kabbalah'?7:17");
rep(o,"身份: '', 外貌: '', 能力: {}, 关系: {}","身份: [], 出生日期:null, 常住地点:'', 定位时间:null, 外貌: '', 能力: {}");
rep(o,", 主角知情: false","");
rep(o,"age:'',identity:''","age:'',birthday:'',residence:'',identity:''");
rep(o,"例如 学园都市研究员、独立魔法师'})}", "多项用分号分开，如 学生；风纪委员'})}${field('出生日期（可选）','birthday',{placeholder:'YYYY-MM-DD 或 MM-DD'})}${field('常住地点（可选）','residence',{placeholder:'不填则保持未知'})}");
rep(o,"['身份',state.identity||'尚未设定']", "['身份',state.identity||'尚未设定'],['出生日期',state.birthday||'未知'],['常住地点',state.residence||'未知']");
rep(o,'function validate(){enforcePreset(state);',String.raw`function fullBirthday(d){
 return /^\d{4}-\d\d-\d\d$/.test(d.birthday?.trim()||'');
}
function birthInfo(d){
 const b=d.birthday?.trim()||null;
 if(b){
  const full=fullBirthday(d),iso=full?b:'2000-'+b;
  if(!/^\d{4}-\d\d-\d\d$/.test(iso)||!Number.isFinite(Date.parse(iso))||new Date(iso).toISOString().slice(0,10)!==iso)return null;
  if(full){
   if(b.startsWith('0000')||!validOpeningDate(d.date)||b>d.date)return null;
   return {b,age:Number(d.date.slice(0,4))-Number(b.slice(0,4))-Number(d.date.slice(5)<b.slice(5))};
  }
 }
 const age=String(d.age??'').trim();
 return /^\d{0,3}$/.test(age)?{b,age:age?Number(age):null}:null;
}
function syncAge(d){
 if(fullBirthday(d))d.age=String(birthInfo(d)?.age??'');
 return d;
}
function validate(){enforcePreset(state);`);
rep(o,"if(!state.name.trim()||!state.identity.trim())", "if(!birthInfo(state))return [2,!birthInfo({...state,age:''})?'出生日期请填有效的 YYYY-MM-DD 或 MM-DD，不能晚于开局日期。':'年龄请填写一至三位数字，或留空。'];if(!state.name.trim()||!state.identity.trim())");
section(o,"if(String(state.age??'').trim()","if(!ranks().includes(state.rank)","");
rep(o,"d.preset='CUSTOM';return d;","d.preset='CUSTOM';return syncAge(d);");
rep(o,"if(p.gender)d.gender=p.gender;return d;", "if(p.gender)d.gender=p.gender;return syncAge(d);");
rep(o,"state.age=String(p?pick(AGE_HINTS())","if(!fullBirthday(state))state.age=String(p?pick(AGE_HINTS())");
rep(o,"if(presetLocked(k))control=",`if(k==='age'&&fullBirthday(state))control=control.replace('<input ','<input readonly ');if(presetLocked(k))control=`);
rep(o,"!state.identity.trim()?'identity':'age'", "!state.identity.trim()?'identity':!birthInfo({...state,age:''})?'birthday':'age'");
rep(o,"生成姓名、年龄、出身、外貌、性格与背景；剧情锁定项不变。","生成姓名、出身、外貌、性格与背景。保留剧情锁定项和完整生日。");
rep(o,"生成姓名、年龄、性别、身份、出身、外貌、性格与背景。","生成个人档案。已有完整生日时保留生日，年龄随开局日期计算。");
rep(o,"field('年龄','age',{placeholder:'例如 18'})","field('年龄','age',{placeholder:'可留空',hint:'完整生日自动计算周岁'})");
rep(o,"state[k]=k==='progress'?Number(t.value):t.value;",`state[k]=k==='progress'?Number(t.value):t.value;
 if(k==='birthday'||k==='date'){
  syncAge(state);
  const age=t.closest('.main')?.querySelector('[data-field=age]');
  if(age){age.readOnly=fullBirthday(state);age.value=state.age??''}
 }`);
rep(o,"['性别 / 年龄',[state.gender,state.age]", "['出生日期',state.birthday||'未知'],['性别 / 年龄',[state.gender,state.age]");
rep(o,"['出生日期',state.birthday||'未知'],['常住地点'", "['出生日期',state.birthday||'未知'],['年龄',state.age?state.age+' 岁':'未知'],['常住地点'");
section(o," const a=state,age=String(a.age", " if(a.relations.some", ` const a=state,birth=birthInfo(a),when=a.date+' '+a.time;
 if(!birth)throw Error('请核对出生日期和年龄。');
`);
rep(o,'年龄:age?Number(age):null,身份:a.identity.trim()', "年龄:birth.age,身份:[...new Set(a.identity.split(/[;；]/).map(s=>s.trim()).filter(Boolean))],出生日期:birth.b,常住地点:a.residence?.trim()||''");


rep(o,'r.relation.trim()+"（"+r.date+" 结识）"',"{结识日期:r.date||null,当前关系:[...new Set(r.relation.split(/[,，、;；]/).map(t=>t.trim()).filter(Boolean))]}");
rep(o,'出生日期:birth.b,','出生日期:profiles.birthdayFor(a.date,birth.age,birth.b),');
rep(o,'if(done.length)lines[k]={进展:\'\',已完成:done,参与:\'未参与\'};', 'if(done.length)lines[k]={已完成:done};');
rep(o,'return {本轮操作:[],时空:', 'return profiles.refresh({本轮操作:[],时空:');
rep(o,'人物:contacts(a.relations)};', '人物:contacts(a.relations)});');
rep(o,'if(!r.name.trim()||!r.relation.trim()', "if(!profiles.canon(r.name.trim())||r.name.trim()===state.name.trim())return [4,'初始关系仅可选择名单中的原作人物，且不能与主角同名。'];if(!r.name.trim()||!r.relation.trim()");
rep(o,'||!/^\\d{4}-\\d{2}-\\d{2}$/.test(r.date)||!Number.isFinite(Date.parse(r.date))||r.date>state.date||ns.has', '||r.date&&(!Number.isFinite(Date.parse(r.date))||r.date>state.date)||ns.has');
rep(o,'if(!historicalRelationAllowed(r.name.trim(),r.date))','if(!historicalRelationAllowed(r.name.trim(),r.date||state.date))');
rep(o,'return initialRelationAllowed(name,met,CHRONOLOGY.knownCreation);',
 'return profiles.bornBy(name,met)&&initialRelationAllowed(name,met,CHRONOLOGY.knownCreation);');
rep(o,'在所填结识日期早于已知形成时间，请调整日期或关系。','在结识时尚未出生或形成。日期留空时按开局日检查，请调整日期或关系。');
rep(o,' const {lines,focus}=openingHistory(when,a.preset,a.chapterCode);',`
 for(const r of a.relations)if(!historicalRelationAllowed(r.name.trim(),r.date||a.date))
  throw Error('「'+r.name.trim()+'」在结识时尚未出生或形成。');
 const {lines,focus}=openingHistory(when,a.preset,a.chapterCode);`);
rep(o,'if(a.relations.some(r=>!Number.isFinite(Date.parse(r.date))','if(a.relations.some(r=>r.date&&(!Number.isFinite(Date.parse(r.date))');
rep(o,'r.date>a.date))','r.date>a.date)))');
rep(o,"'relation':!Number.isFinite(Date.parse(r.date))||r.date>state.date||!historicalRelationAllowed(n,r.date)?","'relation':r.date&&(!Number.isFinite(Date.parse(r.date))||r.date>state.date||!historicalRelationAllowed(n,r.date))?");
rep(o,'for(const r of state.relations){if(!','for(const r of state.relations){if(!r.date)continue;if(!');
rep(o,'?r.date:d.date','?r.date:""');
rep(o,'<span>结识日期</span>','<span>结识日期（可空）</span>');
rep(o,'选择或输入姓名','原作人物姓名');
o.content=o.content.replace(/^const (CHARACTER_INDEX|CANON_RELATIONS)=.+$/gm,l=>l.replaceAll('"御坂妹妹"','"御坂10032号"').replace(/"(?:科隆尊|萝拉·斯图亚特)"/g,'"萝拉·斯图亚特&科隆尊"').replaceAll('"萝拉·斯图亚特&科隆尊","萝拉·斯图亚特&科隆尊"','"萝拉·斯图亚特&科隆尊"'));
o.content=o.content.replace('不代替玩家行动，','')
 .replace('未命名术式','未命名魔法能力')
 .replaceAll('能力 / 术式名称','核心能力名称').replace('能力或术式名称','核心能力名称')
 .replaceAll('术式名称','核心魔法能力名称').replace('填写术式本身的名称','例如 北欧符文魔法')
 .replace('魔法术式与成神路径','核心魔法能力与成神路径')
 .replace('随机获得能力或术式及初始层级','随机获得一项核心能力及初始层级')
 .replace('能力 / 术式详细设定',"核心能力设定")
 .replace('描述能力表现、原理、范围、擅长的用法等。','描述原理、范围和用法。魔法侧在这里合写已掌握的各项术式。')
 .replace('展开查看所属能力或术式','展开查看所属核心能力');

// Events explicitly adjudicated by the model. No inferred or replayed results.
p.content=profileCode+p.content;
rep(p,"入场: {不在场: '在场'}","入场: {不在场: '在场',已归档:'在场'}");
rep(p,"if (op.类型 !== '离场') clearPosition(person);","if(target!=='不在场')clearPosition(person);");
rep(p,"person.主角知情 = false;","person.定位时间=null;");
section(p,'function cleanPositions','// Both opening','');
section(p,'// Keep the same conflict','// Pure reference-window',grow.toString()+'\n'+expandJumpOperations.toString()+'\n'+applyTurnOperations.toString()+'\n');
rep(p,'const report=applyTurnOperations(v.stat_data,{knownEvents,chapterMeta:ARC_META,jump:!!settled});', `const report=applyTurnOperations(v.stat_data,{knownEvents,chapterMeta:ARC_META,jump:!!settled,batch:settled?.batch,base:old?.stat_data,
    consent:next=>win.confirm('确认晋升至'+(next.rank||'Level 6')+'？'+(next.rank==='王冠'?'将舍弃记忆、形体和自我。':next.rank==='二元神'?'将离开现世进入自建相位。':'将永久改变能力层次。')+'取消则保留满进度。')});`);
section(p,'  const tracked = new Set','  const add = (id,','');
section(p,'    if (span) {','  return {pending, completed, overdue, chapters, main, days: [...days]',`
    if (flags.next[id]) {
     if(day===date){completed[id]=true;days.add(dayKey(day))}
     continue;
    }
    if(flags.excluded[id]||status==='已中止')continue;
    if(span ? span[0]<=cutoff && date<span[1] : day>=date&&day<=cutoff) add(id,key);
  }
`);
p.content=p.content.replaceAll("overdue = {}, ","").replaceAll("overdue, ","").replaceAll("'overdue',","")
 .replace(', delayed = false','').replace(' if (delayed) overdue[id] = true;','')
 .replace(/,Object.values\(s\?\.世界线变动.*?\.待核对事件\?\?\[\]\)/,'')
 .replace("进展:'学园都市已经建立。',已完成:[],参与:'未参与'","已完成:[]")
 .replace("进展:'',参与:'未参与',已完成:[]","已完成:[]");
// A past intervention is not proof of a different outcome. Scope only guides
// pending decisions. Once settled, the actual outcome determines the history.
section(p,'  const changed=new Set(), pending=new Set();','  const identity=name=>',`
  const replaced=new Set(), scoped=new Set();
  for(const change of Object.values(snapshot?.世界线变动??{})){
    if(change.替代完成===true)replaced.add(change.来源);
    for(const id of change.适用范围??[])scoped.add(id);
  }
  replaced.delete('ACF-621009-A');
  const done=id=>next[id]===true&&!blocked[id];
  const affected=id=>replaced.has(id)||(!done(id)&&scoped.has(id));
  const original=(...ids)=>ids.every(id=>done(id)&&!replaced.has(id));
`);
rep(p,"const pending = rows.filter(([,id]) => !flags.next[id] && !flags.blocked[id]);","const pending=rows.filter(([at,id,,span])=>!flags.next[id]&&!flags.excluded[id]&&(span?date<span[1]:date<=at.slice(0,10)));");
rep(p,"focusStamp,setFocus,focusBusy:","ordinary:ordinaryView,focusStamp,setFocus,focusBusy:");
const titles=JSON.parse(f.content.match(/const EVENT_TITLES=(\{.*?\});/)[1]);
assert.equal(Object.keys(titles).length,471);
rep(p,'const eventStateController=Object.freeze({',`const storyTitles=${JSON.stringify(titles)};
function ordinaryView(snapshot){
 const day=snapshot?.时空?.日期;if(!day)return {};
 const power=Object.values(snapshot.主角?.能力||{})[0],r=profiles.row(power);
 const end=new Date(Date.parse(day+'T00:00Z')+172800000).toISOString().slice(0,10);
 const flags=eventFlags(snapshot),events=[];
 for(const [at,id,parents,span,date] of timeline){
  if(flags.next[id]||flags.excluded[id]||snapshot.篇章管理.篇章[id.split('-')[0]]?.中止)continue;
  if(span?span[0]>end||day>=span[1]:date<day||date>end)continue;
  events.push([id,storyTitles[id],span?span[0]+' 至 '+span[1]+' 前':at.endsWith(' 23:59')?date+' 日内':at,
    parents.map(k=>k+(flags.next[k]?' 已成立':flags.blocked[k]?' 受阻':' 未确认'))]);
 }
 const local=${JSON.stringify(Object.keys(localBirthdays))}.filter(n=>snapshot.人物?.[n]?.出生日期&&snapshot.人物[n].分组!=='已归档');
 return {出生日期为卡内自设的人物:local.length?local:undefined,突破:r?.cap?{上限:r.cap,条件:r.trial}:undefined,参考事件_编号标题时段前提:events};
}
const eventStateController=Object.freeze({`);
// One variable list for both generation modes, with the current trial and calendar context.
rep(entry(1),'stable-0.34.1','stable-'+V);
section(entry(1),'  if (view.篇章管理','_%>\n当前变量:',`  view.人物=Object.fromEntries(Object.entries(source.人物||{}).map(([n,p])=>[n,p.分组==='已归档'?{分组:p.分组}:p]));
  const info=globalThis.__MJU_EVENT_STATE__.ordinary(source);
_%>
全知推演资料，仅供核对，勿写入存档或直接公开。原作姓名名单：${Object.keys(roster).join('、')}
<%- JSON.stringify(info) %>
<%_
`);
const narrative=entry(427),shared=structuredClone(narrative);
const messages=narrative.content.indexOf('  剧情消息:');
assert(messages>0);
shared.id=608;shared.comment='[规则]世界运行与认知边界';shared.insertion_order=11;
shared.content=sharedRules+`
城市、组织、学校、职位和人物资料应符合当时的年代。档案中的学籍、制服、年龄、排名、住所与关系只描述参考时期。学籍时段按2019学年及4月分界推算，不证明入学或毕业。无同期证据不套用未来资料，不虚构学校、生日、等级或职务。
前史不代表篇章主体开始。仅有年月的事件不擅定日期，编号不代表发生日。焦点篇章和参考资料不证明人物出场或主角参与。按本局前因独立判定到期事件，条件未变则正常发生，已完成或排除的事件不补演。干预记录不等于改线，替代完成按实际结果判断，不照搬原作参与者、后果和知情范围。持续影响按有效约束和范围判断。`;
narrative.comment='[规则]正文叙事与消息';
narrative.content=`正文叙事与消息:
  叙事原则:
    - 以主角实际经历为中心，只按当前视角叙事，不额外输出平行剧情。未知称谓、身份、事件编号和未来走向不写入人物视角，不借预感暗示未来。
    - 跨日写明日期，学区用阿拉伯数字。口癖适量，使用能力时不喊招式名，不随意增加副作用。正文不报成长点数，不提前宣布晋升或强制终阶后果。
`+narrative.content.slice(messages);
entry(599).content=entry(599).content.replace('、替玩家行动','');
entry(600).content=entry(600).content.replace('不替玩家行动，','');
for(const [i,[id,text]] of rules.entries()){
 const item=entry(id)||structuredClone(entry(2));
 if(!entry(id))entries.push(item);
 item.id=id;item.comment='[mvu_update]'+text.split('\n')[0];item.content=text;
 item.insertion_order=126-i;
}
const proseIds=[427,599,600,601,602];
entry(0).comment='[变量][InitVar]初始变量';
for(const item of entries){
 item.comment=item.comment.replaceAll('[mvu_plot]','').replace(/^\[mvu_update\]/,'[mvu_update][变量]');
 if(proseIds.includes(item.id))item.comment='[mvu_plot]'+item.comment;
}
entries.push(shared);
// Keep the editor's directory order independent of prompt insertion priorities.
const front=[shared.id,...proseIds,...rules.map(([id])=>id),603,0,1];
const frontOrder=new Map(front.map((id,i)=>[id,i]));
const displayOrder=item=>frontOrder.get(item.id)??(front.length+item.extensions.display_index);
entries.sort((a,b)=>displayOrder(a)-displayOrder(b));
entries.forEach((item,i)=>{item.extensions.display_index=i});
// Use the exported names for every lookup, including prose switches and phone presets.
p.content=p.content.replaceAll("'[规则]","'[mvu_plot][规则]");
rep(p,'|变量|规则)\\]','|变量|规则|mvu_plot)\\]');
rep(b,"titles.get('[规则]技能美化')","titles.get('[mvu_plot][规则]技能美化')");
h.content=h.content.replaceAll('[mvu_plot]','').replaceAll('mvu_update|变量|规则','mvu_update|mvu_plot|变量|规则');
const phoneTitles=Object.fromEntries(entries.map(x=>[x.id,x.comment]));
rep(c,/const bookTitles=.+;/,'const bookTitles='+JSON.stringify(phoneTitles)+';');
const oldRuleRow='[427,"叙事与认知边界"]',newRuleRows='[608,"世界运行与认知边界"],[427,"正文叙事与消息"]';
rep(c,oldRuleRow,newRuleRows);
rep(c,'ids.length<=508','ids.length<=Object.keys(bookTitles).length');
entry(603).content=jumpRule;
rep(entry(3),'最多100项','普通回合最多100项');
rep(s,' || input.length > 100','');
rep(s,'z.array(operation).max(100)',"z.array(operation).refine(items=>items.length<=100||(typeof window!=='undefined'&&window.parent?.__MJU_TIME_JUMP__?.active?.()===true),'普通回合最多100项')");
rep(t,'Object.freeze({travelAccess','Object.freeze({active:()=>!!settlementContext(),travelAccess');
// MVU appends its status marker and, in extra mode, the generated patch after parsing.
rep(t,"jumpStable([slot.swipe,m?.mes??''])",String.raw`jumpStable([slot.swipe,String(m?.mes??'')
 .replace(/\s*<StatusPlaceHolderImpl\s*\/>\s*$/i,'')
 .replace(/(<\/世界演化>)\s*<UpdateVariable>\s*<Analyze>[\s\S]*?<\/UpdateVariable>\s*$/,'$1').trimEnd()])`);
rep(t," t.phase='complete';",` const body=String(win.SillyTavern.getContext().chat[slot.id].mes).split('<UpdateVariable')[0];
 const record=body.match(/<世界演化>([\\s\\S]*?)<\\/世界演化>/);
 if(!record||!record[1].trim().startsWith(q.r.fromDate+' '+q.r.fromTime+'→'+q.r.date+' '+q.r.time)){
   abortTurn();win.toastr?.warning?.('世界演化记录不完整或起止时间不符，未推进时间，请重新生成。');return;
 }
 t.batch=jumpBatches(record[1],t.review);
 t.phase='complete';`);
section(t,' // Carry forward a bounded',' const seen=new Set();function dependencies','');
rep(t,'tracked:tracked.has(id)','tracked:false');
section(t,' const priority=x=>',' const meta=source().chapters()','');
section(t,'function jumpReferences','async function prepareJumpInjection',[jumpBatches,jumpReferences,jumpPrompt].join('\n')+'\n');
// Exact times include the target minute. Date-only rows close at midnight.
for(const mod of [p,t])rep(mod,'return span ? at <= to : at < to;', "return !span && at.endsWith(' 23:59') ? at < to : at <= to;");
// Re-read only for original-route context. Never change the save or settlement flags.
rep(t,'function jumpDetails(rows,s){','function jumpDetails(rows,s,reference=false){');
rep(t,'flags=eventFlags(s),found=new Map();','flags=reference?{...eventFlags(s),blocked:{}}:eventFlags(s),found=new Map();');
rep(t,'if(cond)stack.push(jumpCondition(cond[1],facts,flags));',`if(cond){
          const eventGate=reference&&cond[1].startsWith("(__window.pending[")&&cond[1].includes('&& !(');
          stack.push(eventGate||jumpCondition(cond[1],facts,flags));
        }`);
rep(t,'blocked:!!flags.blocked[id],stopped:', 'blocked:!!flags.blocked[id],excluded:!!flags.excluded[id],stopped:');
rep(t,'!x.blocked&&!x.stopped&&!x.done','!x.excluded&&!x.stopped&&!x.done');
rep(t,'请依据当前世界线合理衔接至目标时点，并从该时点继续剧情。','仅记录期间世界演化，停在目标时刻。');
rep(t,'请核对正文衔接','请核对演化记录');
rep(b,'确认后将由 AI 续写。参考事件不会自动结算，原楼层会保留。','确认后将生成世界演化记录并更新存档，停在目标时刻。跨度过长可能超出模型容量。');
const regexes=d.extensions.regex_scripts;
regexes.unshift({...regexes.find(x=>x.scriptName==='MJU · 隐藏变量更新块'),
 id:'60212f3a-05d8-4c88-9c4d-18d14bccbcfa',scriptName:'MJU · 折叠世界演化记录',
 findRegex:String(/<世界演化>[\s\S]*?(?:<\/世界演化>|$)/g),
 replaceString:'<details class="mju-evolution"><summary>世界演化记录</summary><div></div><button type="button" hidden>全知 · 查看幕后</button></details>'});
t.content+='\n'+installJumpView.toString()+'\ninstallJumpView(win,stops);\n';
t.content=t.content.replace(/ const tracked=new Set\(Object.values\(s.世界线变动.*\n/,'')
 .replace(/ +if\(tracked.has\(id\).*\n/g,'\n').replace('v.待核对事件?.includes(x.id)||','')
 .replace('待核对和受阻事件','受阻事件');
// Phone context and read-only historical positions.
rep(c,"Object.hasOwn(s.人物,name)&&s.人物[name]?.分组!=='已归档'","Object.hasOwn(s.人物,name)");
rep(c,'clean(a.关系?.主角)',"clean(s.主角.关系?.[n]?.当前关系?.join('、'))");
rep(c,"已知地点:a.分组==='不在场'&&a.主角知情===true?clean(a.地点)",
 "本人所在地点:names.size===1&&a.分组==='不在场'&&a.定位时间===s.时空.日期+' '+s.时空.时间?clean(a.地点)");
rep(c,"if(blocked.has(row.name))","if(blocked.has(row.name)||row.name?.startsWith('[mvu_update]'))");
c.content=c.content.replace('[2,"变量更新规则"]','[2,"变量更新总则"]')
 .replace('正文仅作背景，角色只知道亲历或听说的事。','资料仅供推演，发信人只知道亲历或实际获知的内容。私信和群聊不得跨渠道自动共享。');
for(const mod of [t,b])rep(mod,"p.主角知情===true&&!!p.地点?.trim()","p.定位时间===s.时空.日期+' '+s.时空.时间&&!!p.地点?.trim()&&travelPlace(p.地点)?.[0]===travelPlace(group.place)?.[0]");
rep(f,'进展:v.进展,参与:v.参与,','');
rep(f,'const {分组,地点,主角知情,...profile}=person;', 'const {分组,地点,定位时间,...profile}=person;');
rep(f,"&&主角知情===true&&地点)profile.地点=地点;","&&地点){profile.地点=地点;profile.定位时间=定位时间;}");
rep(b,"o.参与==='直接'?1:2","2");
rep(b,"progress=o.进展,","");
rep(b,"(progress&&progress!==caption(ids.at(-1))?'<p>'+safe(progress)+'</p>':'')+","");
rep(b,"text:lines[code]?.进展||'',","");
rep(b,"if(pos.older)current+='<div class=\"event-position-note\">另有 '+pos.older+' 项较早的事件尚待核对。</div>';","");
rep(b,"'往期待核对'","'未登记'");
rep(b,/    const pending=\(o\.待核对事件.*\n/,'');
rep(b,"(pending?'<p><small>待核对：'+pending+'</small></p>':'')+","");
rep(b,"pending:observe?c.待核对事件||[]:[],","alternative:c.替代完成===true,");
rep(b,"safe(o.事实)+(o.持续约束?", "(o.替代完成?'<small>替代完成</small>':'')+safe(o.事实)+(o.持续约束?");
rep(b,"return {name,性别,年龄,身份,外貌,能力,关系,分组,index,",`const relations=Object.fromEntries(entries(关系).map(([k,v])=>[k,[v.当前关系.join('、')||'曾相识',v.结识日期&&v.结识日期+' 结识'].filter(Boolean).join(' · ')]));
    return {name,性别,年龄,身份:(身份||[]).join('、'),外貌,能力,关系:relations,分组,index,
      birthday:index&&p.出生日期&&${JSON.stringify(Object.keys(localBirthdays))}.includes(name)?p.出生日期+'（卡内自设）':p.出生日期,home:p.常住地点,` .replace('entries(关系)','entries(关系||{})'));
const assembly=b.content.split('\n').find(l=>l.includes('const html=[template711'));
const template=gunzipSync(Buffer.from(b.content.match(/try\{payload="([^"]+)/)[1],'base64')).toString();
const before=Function('template711',assembly+'return html;')(template);
const atlas=JSON.parse(before.match(/<script id="data" type="application\/json">(.*)<\/script>/)[1]);
const points=Object.fromEntries(atlas.items.map(x=>[x.id,x.pt]));
assert(atlas.items.every(x=>x.pt?.length===2&&x.pt.every(Number.isFinite)));
section(b,'function terminalPositions(s,all){','// Only the host',
 'const mapPoints='+JSON.stringify(points)+';\n'+terminalPositions.toString()+'\n');
const edits=[
 [oldRuleRow,newRuleRows],
 ["n===504?'全部 504 项已选':n?'已选 '+n+' / 504'","n===505?'全部 505 项已选':n?'已选 '+n+' / 505'"],
 ["byName.has(n)&&byName.get(n).分组!=='已归档'","byName.has(n)"],
 ["const eligible=p=>p?.index&&p.分组!=='已归档';","const eligible=p=>!!p?.index;"],
 ["[2,\"变量更新规则\"]","[2,\"变量更新总则\"]"],
 ["hero.关系?.[p.name]||p.关系?.主角||''","hero.关系?.[p.name]||''"],
 ["${c.text?'<details><summary>本局进展</summary><div>'+esc(c.text)+'</div></details>':''}",""],
 ["r.pending.includes(x.id)","r.scope.includes(x.id)"],
 ["pair('实际结果',esc(r.title))+pair('待核对',links(r.pending))","pair(r.alternative?'替代结果':'事实',esc(r.title))"],
 ["c.pending.includes(r.id)||",""],
 ["byId.has(p.site)&&(all||p.known)","byId.has(p.site)"],
 ["if(!p.known||p.present||p.site==null","if(p.historical||p.present||p.site==null"],
 ["return {label:a.place,id:a.site,private:!a.known}","return {label:a.place+(a.historical?' · '+(a.observed||'时间未知')+' 记录':''),id:a.site}"],
 ["where?.private?'全知位置 · 主角未知':",""],
 ["全知只显示本轮剧情中有明确位置的人物。","沉浸显示主角直线 300 米内的人物定位，全知不限距离。旧定位标注时间，不代表本人仍在当地。"],
 ["沉浸 · 主角已知其位置的人物","沉浸 · 主角直线 300 米内的人物定位"],
 ["pp.length>1?pp[0].name+'等 '+pp.length+' 人':pp[0].name,pp);",
  "(pp.length>1?pp[0].name+'等 '+pp.length+' 人':pp[0].name)+(pp.some(p=>p.historical)?(pp.length>1?' · 含旧定位':' · 旧定位'):''),pp);"],
 ["byId.get(p.site)?.name||'位置未知','person',photo(p)", "(byId.get(p.site)?.name||'位置未知')+(p.historical?' · 旧定位 '+(p.observed||'时间未知'):''),'person',photo(p)"],
 ["const max=/Level 3|物质世界|^大地/","const max=/Level 0/.test(rank)?10:/Level 1/.test(rank)?25:/Level 2/.test(rank)?50:/Level 3|物质世界|^大地/"],
 ["const overview=pin+dateRow+","const overview=pin+dateRow+infoRow('出生日期',p.birthday)+infoRow('常住地点',p.home)+"],
 ["'已知位置'","'记录位置'"]
];
for(const [from] of edits)assert(before.includes(from),from);
rep(b,assembly,assembly.slice(0,-1)+edits.map(([from,to])=>'.replaceAll('+JSON.stringify(from)+','+JSON.stringify(to)+')').join('')+';');
const contract=JSON.parse(h.content.match(/const BOOK_CONTRACT=(.+);/)[1]);
contract.rules=entries.filter(x=>/^\[(InitVar|mvu_update|mvu_plot|变量|规则)\]/.test(x.comment)).map(x=>x.comment).sort();
rep(h,/const BOOK_CONTRACT=.+;/,'const BOOK_CONTRACT='+JSON.stringify(contract)+';');
const hashes=entries.map(x=>[x.comment,x.content.trim()?hash(x.content.trim()):'']);
rep(b,/expectedTitles=new Map\(.+\);/,'expectedTitles=new Map('+JSON.stringify(hashes)+');');
assert.equal(new Set(entries.map(x=>x.id)).size,513);
assert.equal(new Set(entries.map(x=>x.comment)).size,513);
fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(dir+'MoJinUniverse-'+V+'-inline.json',JSON.stringify(card)+'\n');
console.log('Built',label,entries.length,scripts.length);
