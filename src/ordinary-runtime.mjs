// Embedded in the three independent Tavern Helper frames. Keep these functions self-contained.
export function records(roster, birthdays, tracks) {
 const canon = n => Object.hasOwn(roster,n);
 const age = (d,b) => +d.slice(0,4)-Number(b.slice(0,4))-Number(d.slice(5)<b.slice(5));
 function refresh(s){
  for(const [name,p] of [['',s.主角],...Object.entries(s.人物)]){
   if(name)p.出生日期=birthdays[name]||null;
   if(p.出生日期?.length===10)p.年龄=p.出生日期<=s.时空.日期?age(s.时空.日期,p.出生日期):null;
  }
  return s;
 }
 function row(a){
  if(a?.体系==='科学侧')return tracks.science[a.等级];
  if(a?.体系==='魔法侧')return tracks[a.路径]?.find(r=>r.rank===a.位阶&&r.layer===a.层级);
 }
 function birthdayFor(day,years,partial){
  if(partial?.length===10||years==null)return partial||null;
  const candidate=partial||new Date(Date.UTC(2001,0,1+Math.floor(Math.random()*365))).toISOString().slice(5,10);
  const y=Number(day.slice(0,4))-years-Number(day.slice(5)<candidate);
  const b=String(y).padStart(4,'0')+'-'+candidate;
  return new Date(b+'T00:00Z').toISOString().slice(0,10)===b?b:partial||null;
 }
 const bornBy=(name,date)=>!Object.hasOwn(birthdays,name)||date>=birthdays[name];
 return {canon,refresh,row,birthdayFor,age,tracks,bornBy};
}

export function grow(hero,base,op,rec,consent) {
 const prev=Object.values(base.能力)[0], a=Object.values(hero.能力)[0];
 const r=rec.row(prev);
 if(!r?.cap||!a||a.体系!==prev.体系)return '没有可成长的核心能力';
 const science=a.体系==='科学侧',path=science?rec.tracks.science:rec.tracks[prev.路径];
 const points=[0,5,10,20][['无成长','有效练习','克服限制','重大成果'].indexOf(op.档次)];
 if(points===undefined)return '未知的成长档次';
 a.进度=Math.min(r.cap,prev.进度+points*(science?1:3));
 if(a.进度!==r.cap||!op.满足突破)return;
 const next=path[path.indexOf(r)+1];
 if(!next.cap&&!consent(next))return '未确认终阶，保留满进度';
 if(science)a.等级=prev.等级+1;
 else {a.层级=next.layer;a.位阶=next.rank}
 a.进度=0;
}

// Same 0.04555 km per map unit as the transit network, independent of pan and zoom.
export function terminalPositions(s,all){
 const point=place=>mapPoints[travelPlace(place)?.[0]];
 const origin=point(s.时空.地点),now=s.时空.日期+' '+s.时空.时间;
 return Object.entries(s.人物).flatMap(([name,p])=>{
  if(p.分组==='在场')return [{name,present:true,place:'',historical:false}];
  if(p.分组!=='不在场'||!p.地点?.trim())return [];
  const historical=p.定位时间!==now;
  if(!all){
   const site=point(p.地点);
   if(!origin||!site)return [];
   const metres=Math.hypot(origin[0]-site[0],origin[1]-site[1])*45.55;
   if(metres>300+1e-8)return [];
  }
  return [{name,present:false,place:p.地点,observed:p.定位时间||'',historical}];
 });
}

// Direct state edits are already applied. The model supplies results, never computed levels.
// Expand only record-backed jump operations. Stage whole chapters before writing any event.
export function expandJumpOperations(stat,batch,reject){
 const input=stat.本轮操作??[],ops=[],requested=new Set(),seen=new Set();
 const rows=new Map(timeline.map(row=>[row[1],row])),flags=eventFlags(stat);
 const {日期,时间}=stat.时空;
 const due=id=>batch?.due.has(id)&&rows.has(id)&&!flags.excluded[id]&&!flags.next[id]&&
  !stat.篇章管理.篇章[id.split('-')[0]]?.中止&&canSettleAt(rows.get(id),日期,时间);
 for(const op of input){
  const kind=op.类型;
  if(!['完成篇章','批量完成','批量排除'].includes(kind)){ops.push(op);continue}
  if(!batch){reject(op,'批量操作仅限已验证跳时');continue}
  if(kind==='完成篇章'){for(const k of op.篇章)requested.add(k);continue}
  const complete=kind==='批量完成',type=complete?'完成':'排除';
  for(const id of op.事件){
   if(seen.has(type+id))continue;
   seen.add(type+id);
   if(!due(id)||batch.exceptions.has(id)||!(complete?batch.已完成事件:batch.已排除事件).has(id)){
    reject({类型:type,事件:id},'事件未到期、已关闭或与跳时记录不符');continue;
   }
   ops.push({类型:type,事件:id});
  }
 }
 if(!requested.size)return ops;
 const stops=new Set(ops.filter(o=>o.类型==='更新篇章'&&o.中止).map(o=>o.篇章));
 const excluded=new Set(ops.filter(o=>o.类型==='排除').map(o=>o.事件));
 const conflicts=new Set([...batch.exceptions,...batch.已排除事件,...batch.已完成事件,
  ...ops.filter(o=>o.事件).map(o=>o.事件)]);
 for(const v of [...Object.values(stat.世界线变动),...ops.filter(o=>o.类型==='新增世界线变动')]){
  if(v.替代完成||v.持续约束||v.类型==='新增世界线变动')conflicts.add(v.来源);
  for(const id of v.适用范围||[])conflicts.add(id);
 }
 const groups=new Map();
 for(const k of requested){
  const all=timeline.filter(row=>row[1].split('-')[0]===k);
  const remaining=all.filter(([,id])=>!flags.next[id]);
  if(!batch.chapters.has(k)||!batch.已完成篇章.has(k)||stops.has(k)||!remaining.length||
    all.some(([,id])=>conflicts.has(id))||remaining.some(([,id])=>!due(id))){
   reject({类型:'完成篇章',篇章:k},'篇章未全部到期、存在例外或记录不符');continue;
  }
  groups.set(k,remaining);
 }
 // A rejected group may have supplied a prerequisite for another group.
 while(groups.size){
  const possible=new Set(Object.keys(flags.next));
  const pending=ops.filter(o=>o.类型==='完成'&&due(o.事件)&&!excluded.has(o.事件)&&!stops.has(o.事件.split('-')[0]))
   .map(o=>[o.事件,o.实际结果?[]:rows.get(o.事件)[2]]);
  for(const group of groups.values())for(const [,id,pre] of group)pending.push([id,pre]);
  let before;
  do{
   before=possible.size;
   for(const [id,pre] of pending)if(pre.every(p=>possible.has(p)))possible.add(id);
  }while(possible.size!==before);
  const count=groups.size;
  for(const [k,group] of groups)if(group.some(([,id])=>!possible.has(id))){
   groups.delete(k);reject({类型:'完成篇章',篇章:k},'篇章缺少必要前提');
  }
  if(groups.size===count)break;
 }
 for(const group of groups.values())for(const [,事件] of group)ops.push({类型:'完成',事件});
 return ops;
}

export function applyTurnOperations(stat,{knownEvents,chapterMeta,jump=false,batch,base,consent=()=>false}){
 const lines=stat.篇章管理.篇章,changes=stat.世界线变动;
 const report={applied:0,rejected:[]};
 const reject=(op,reason)=>report.rejected.push({op,reason});
 const ops=expandJumpOperations(stat,jump?batch:null,reject);
 const when=stat.时空.日期+' '+stat.时空.时间;
 const oldAbility=Object.values(base?.主角?.能力??{})[0],ability=Object.values(stat.主角.能力)[0];
 if(oldAbility){
  if(!ability||ability.体系!==oldAbility.体系)stat.主角.能力=structuredClone(base.主角.能力);
  else{
   ability.进度=oldAbility.进度;
   if(oldAbility.等级!=null)ability.等级=oldAbility.等级;
   if(oldAbility.体系==='魔法侧')for(const k of ['路径','层级','位阶'])ability[k]=oldAbility[k];
  }
 }else if(ability&&base){
  ability.进度=0;
  if(ability.体系==='科学侧')ability.等级=0;
  if(ability.体系==='魔法侧'){
   const start=profiles.tracks[ability.路径][0];ability.层级=start.layer;ability.位阶=start.rank;
  }
 }
 let serial=Math.max(0,...Object.keys(changes).map(k=>Number(k.slice(1))));
 const put=(item)=>{
  const found=Object.keys(changes).find(k=>changes[k].来源===item.来源&&changes[k].事实===item.事实);
  if(found)return found;
  const id='W'+String(++serial).padStart(3,'0');
  changes[id]=item;return id;
 };
 const ensure=k=>lines[k]??={已完成:[]};
 const rows=new Map(timeline.map(x=>[x[1],x]));
 const exclude=new Set(ops.filter(x=>x.类型==='排除').map(x=>x.事件));
 const stops=new Set(ops.filter(x=>x.类型==='更新篇章'&&x.中止).map(x=>x.篇章));
 const completed=[];
 let awarded=false;
 for(const op of ops){
  const type=op.类型,id=op.事件;
  if(type==='能力成长'){
   if(awarded){reject(op,'同轮只结算一次成长');continue}
   awarded=true;
   const err=base?grow(stat.主角,base.主角,op,profiles,consent):'缺少成长前存档';
   if(err){reject(op,err);continue}
  }else if(type==='新增世界线变动'){
   const {类型,...item}=op;put(item);
  }else if(['入场','离场','归档人物','恢复人物'].includes(type)){
   if(!movePerson(stat,op)){reject(op,'人物不存在或分组不符');continue}

  }else if(type==='更新篇章'){
   const k=op.篇章;
   if(!Object.hasOwn(chapterMeta,k)){reject(op,'未知篇章');continue}
   const line=ensure(k);
   if(op.中止)line.中止=true;
   if(!jump&&op.焦点===true&&!line.中止&&!stops.has(k)){
    stat.篇章管理.焦点模式='手动';stat.篇章管理.焦点篇章=k;
   }else if(!jump&&op.焦点===false&&stat.篇章管理.焦点篇章===k){
    stat.篇章管理.焦点模式='自动';stat.篇章管理.焦点篇章=null;
   }
  }else if(knownEvents.has(id)&&id!=='ACF-621009-A'){
   const k=id.split('-')[0],row=rows.get(id),line=lines[k];
   if(stops.has(k)||line?.中止){reject(op,'篇章已中止');continue}
   if(type==='完成'){
    if(line?.已完成.includes(id))continue;
    if(exclude.has(id)){reject(op,'同轮排除优先');continue}
    const [at,,,span,day]=row;
    const early=span?stat.时空.日期<span[0]:at.endsWith(' 23:59')?stat.时空.日期<day:when<at;
    // The ordinary reference time applies to the original route.
    if(jump?!canSettleAt(row,stat.时空.日期,stat.时空.时间):early&&!op.实际结果){
     reject(op,'尚未到达事件时点');continue
    }
    completed.push(op);continue;
   }
   if(type==='排除'){
    if(line?.已完成.includes(id)){reject(op,'不能取消已发生的事实');continue}
    const list=ensure(k).排除??=[];if(!list.includes(id))list.push(id);
   }else if(type==='恢复'){

    if(exclude.has(id)||canSettleAt(row,stat.时空.日期,stat.时空.时间)){reject(op,'仅可解除未到期事件的预先排除');continue}
    if(line?.排除){line.排除=line.排除.filter(x=>x!==id);if(!line.排除.length)delete line.排除}
   }else {reject(op,'未知事件操作');continue}
  }else{reject(op,'未知操作或固定前史');continue}
  report.applied++;
 }
 const accepted=new Set(Object.keys(eventFlags(stat).next));
 while(completed.length){
  const before=completed.length;
  for(let i=0;i<completed.length;){
   const op=completed[i],id=op.事件,k=id.split('-')[0];
   if(accepted.has(id)){completed.splice(i,1);continue}
   if(lines[k]?.排除?.includes(id)){reject(op,'已排除');completed.splice(i,1);continue}
   if(!op.实际结果&&!rows.get(id)[2].every(x=>accepted.has(x))){i++;continue}
   if(op.实际结果){
    const result=changes[put({来源:id,事实:op.实际结果})];
    // An explicit alternative stays historical even after all ongoing effects end.
    result.替代完成=true;
    for(const field of ['实际时间','持续约束','适用范围'])
     if(op[field]!==undefined)result[field]=op[field];
   }
   accepted.add(id);ensure(k).已完成.push(id);report.applied++;completed.splice(i,1);
  }
  if(completed.length===before){for(const op of completed)reject(op,'缺少前提或替代结果');break}
 }
 for(const [name,p] of Object.entries(stat.人物)){
  const prev=base?.人物?.[name];
  if(p.分组!=='不在场'||!p.地点?.trim()){clearPosition(p);continue}
  if(p.定位时间==='当前')p.定位时间=when;
  if(prev?.定位时间&&p.定位时间&&p.定位时间<prev.定位时间)
   for(const k of ['地点','定位时间'])p[k]=prev[k];
 }
 profiles.refresh(stat);
 stat.本轮操作=[];
 return report;
}
