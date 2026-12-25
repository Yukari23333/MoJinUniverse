const profiles=(function records(roster, birthdays, tracks) {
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
})({"上条当麻":true,"茵蒂克丝":true,"御坂美琴":true,"白井黑子":true,"一方通行":true,"最后之作":true,"御坂10032号":true,"埃斯特·罗森塔尔":true,"艾扎力":true,"爱华斯":true,"奥雷欧斯·伊萨德":true,"奥蕾·布鲁雪克":true,"奥索拉·阿奎纳":true,"贝积继敏":true,"彼亚吉欧·普索尼":true,"滨面仕上":true,"布束砥信":true,"菲布理":true,"珍妮":true,"操齿凉子":true,"潮岸":true,"初春饰利":true,"吹寄制理":true,"春上衿衣":true,"大圄":true,"迪翁·福春":true,"都市死神":true,"独角仙05":true,"多莉":true,"帆风润子":true,"番外个体":true,"饭栖莉泽":true,"芳川桔梗":true,"丰山琉华":true,"风斩冰华":true,"芙兰达·塞维伦":true,"芙蕾梅亚·塞维伦":true,"芙蕾丝":true,"芙蕾雅":true,"芙罗兰·克洛伊杜尼":true,"服部半藏":true,"杠林檎":true,"弓箭猎虎":true,"固法美伟":true,"光泽惠味":true,"国蝶舞结":true,"黑妻绵流":true,"黑夜海鸟":true,"后方之水":true,"化生院明日香":true,"黄泉川爱穗":true,"灰姑娘":true,"婚后光子":true,"获冴":true,"姬神秋沙":true,"加百列":true,"加纳神华":true,"加巳野昴":true,"建宫斋字":true,"结标淡希":true,"介旅初矢":true,"近江手裏":true,"警策看取":true,"绢旗最爱":true,"凯兹·诺克莱本":true,"口囃子早鸟":true,"蓝发耳环":true,"雷蒂丽·坦格洛德":true,"蕾薇妮雅·柏德蔚":true,"派翠西亚·柏德蔚":true,"利普":true,"莉莉丝":true,"恋查":true,"泷壶理后":true,"罗伯特·卡崔":true,"萝拉·斯图亚特&科隆尊":true,"马场芳郎":true,"玛丽安·斯琳格奈亚":true,"投掷之锤":true,"麦野沉利":true,"美山写影":true,"米娜·马瑟斯":true,"蜜蚁爱愉":true,"鸣护艾丽莎":true,"冥土追魂":true,"木山春生":true,"木原病理":true,"木原幻生":true,"木原加群":true,"木原乱数":true,"木原那由他":true,"木原脑干":true,"木原数多":true,"木原唯一":true,"木原相似":true,"木原圆周":true,"牧上小牧":true,"奈芙蒂斯":true,"逆源质拼图545":true,"娘娘":true,"欧雷尔斯":true,"席薇娅":true,"欧莉安娜·汤姆森":true,"欧提努斯":true,"泡浮万彬":true,"前方之风":true,"亲船最中":true,"清清太郎丸":true,"秋川未绘":true,"去鸣":true,"塞缪尔·利德尔·麦格雷戈·马瑟斯":true,"瑟廷德丝":true,"僧正":true,"砂皿致密":true,"莎芙莉·欧朋戴兹":true,"莎洛妮亚·A·以黎维卡":true,"莎特奥拉·塞克温茨雅":true,"莎夏·克洛伊洁芙":true,"上里翔流":true,"蛇谷次雄":true,"舍监":true,"神净讨魔":true,"神裂火织":true,"圣日耳曼":true,"食蜂操祈":true,"史提尔·马格努斯":true,"索绮特":true,"泰瑞丝缇娜·木原·莱夫雷恩":true,"提克帕托":true,"田妻暮亚":true,"土御门舞夏":true,"土御门元春":true,"托尔":true,"妥琪特莉":true,"瓦希莉莎":true,"湾内绢保":true,"亡本里藏":true,"威廉·韦恩·维斯考特":true,"微细乙爱":true,"乌特迦洛奇":true,"乌丸府兰":true,"五和":true,"削板军霸":true,"雅妮丝·桑提斯":true,"雅王院司":true,"亚雷斯塔·克劳利":true,"药丸医月":true,"药味久子":true,"银色十字":true,"有村绘恋":true,"有富春树":true,"右方之火":true,"狱彩海美":true,"御坂美铃":true,"御坂网络整体意识":true,"誉望万化":true,"垣根帝督":true,"月咏小萌":true,"云川鞠亚":true,"云川芹亚":true,"枝先绊理":true,"重福省帆":true,"左方之地":true,"佐天泪子":true,"作乐木鸣羽":true,"心理定规":true,"博士":true,"手盐惠未":true,"佐久辰彦":true,"山手":true,"铁网":true,"亲船素甘":true,"海原光贵":true,"木原合计":true,"雪莉·克伦威尔":true,"露琪亚":true,"安洁莉娜":true,"马太·里斯":true,"伊莉莎德":true,"莉梅亚":true,"凯莉莎":true,"薇莉安":true,"骑士团长":true,"尼古拉·托尔斯泰":true,"伊莉莎莉娜":true,"查乐":true,"克兰斯·R·察尔斯基":true},{"埃斯特·罗森塔尔":"2002-10-31","艾扎力":"2004-04-23","奥雷欧斯·伊萨德":"2000-08-31","奥蕾·布鲁雪克":"1979-08-29","奥索拉·阿奎纳":"1997-02-18","白井黑子":"2006-06-19","贝积继敏":"1956-02-08","彼亚吉欧·普索尼":"1976-05-31","滨面仕上":"2002-12-29","布束砥信":"2001-08-10","菲布理":"2019-06-23","珍妮":"2019-06-21","操齿凉子":"2005-04-05","潮岸":"1969-01-26","初春饰利":"2006-05-24","吹寄制理":"2003-05-01","春上衿衣":"2006-04-13","大圄":"1990-12-19","迪翁·福春":"1890-12-06","多莉":"2017-11-14","帆风润子":"2004-04-03","番外个体":"2019-10-08","饭栖莉泽":"2004-03-29","芳川桔梗":"1991-02-26","丰山琉华":"1998-06-29","风斩冰华":"2009-03-22","芙兰达·塞维伦":"2005-07-16","芙蕾梅亚·塞维伦":"2011-02-16","芙蕾丝":"1996-09-16","服部半藏":"1994-11-29","杠林檎":"2007-01-24","弓箭猎虎":"2003-10-04","固法美伟":"2003-05-08","光泽惠味":"2003-02-24","国蝶舞结":"2005-07-06","黑妻绵流":"1999-07-01","黑夜海鸟":"2006-10-19","后方之水":"1992-11-14","化生院明日香":"2004-05-14","黄泉川爱穗":"1990-09-11","灰姑娘":"2000-03-06","婚后光子":"2005-04-09","获冴":"2002-04-06","姬神秋沙":"2003-09-08","加纳神华":"2007-12-01","加巳野昴":"2005-04-26","建宫斋字":"1994-03-03","结标淡希":"2002-04-19","介旅初矢":"2004-08-16","近江手裏":"1982-05-06","警策看取":"2003-10-01","绢旗最爱":"2007-04-10","凯兹·诺克莱本":"1989-06-12","口囃子早鸟":"2004-04-04","蓝发耳环":"2003-05-09","雷蒂丽·坦格洛德":"1128-03-24","蕾薇妮雅·柏德蔚":"2006-08-03","派翠西亚·柏德蔚":"2007-06-17","利普":"1999-11-06","莉莉丝":"1904-07-28","泷壶理后":"2002-10-21","罗伯特·卡崔":"1973-06-06","马场芳郎":"2002-09-10","投掷之锤":"1995-08-28","麦野沉利":"2002-02-28","美山写影":"2008-09-05","蜜蚁爱愉":"2005-04-15","鸣护艾丽莎":"2016-01-01","冥土追魂":"1921-03-19","木山春生":"1992-08-09","木原病理":"1986-09-26","木原幻生":"1955-09-13","木原加群":"1989-03-05","木原乱数":"1992-05-27","木原那由他":"2006-09-03","木原脑干":"1982-05-29","木原数多":"1984-01-11","木原唯一":"1996-03-16","木原相似":"1994-07-14","木原圆周":"2006-12-09","牧上小牧":"2006-04-11","席薇娅":"1991-12-03","欧莉安娜·汤姆森":"2000-07-04","泡浮万彬":"2006-04-30","前方之风":"1994-03-14","亲船最中":"1962-12-12","清清太郎丸":"2004-01-14","秋川未绘":"2006-05-19","去鸣":"2007-03-27","塞缪尔·利德尔·麦格雷戈·马瑟斯":"1854-01-08","砂皿致密":"1976-10-11","莎芙莉·欧朋戴兹":"1998-12-27","莎洛妮亚·A·以黎维卡":"2004-03-11","莎特奥拉·塞克温茨雅":"2002-11-15","莎夏·克洛伊洁芙":"2005-07-24","上里翔流":"2002-12-07","上条当麻":"2004-01-28","蛇谷次雄":"1998-10-06","舍监":"1989-10-14","神裂火织":"2000-09-23","食蜂操祈":"2005-06-07","史提尔·马格努斯":"2005-03-13","索绮特":"2004-11-02","泰瑞丝缇娜·木原·莱夫雷恩":"1990-04-21","提克帕托":"1990-02-11","田妻暮亚":"2002-12-30","土御门舞夏":"2004-08-13","土御门元春":"2003-04-07","托尔":"2003-06-16","妥琪特莉":"2003-09-18","湾内绢保":"2006-06-01","亡本里藏":"1972-11-08","威廉·韦恩·维斯考特":"1848-12-17","微细乙爱":"2003-01-04","乌特迦洛奇":"1995-10-30","乌丸府兰":"2006-07-02","五和":"2004-05-21","削板军霸":"2002-11-01","雅妮丝·桑提斯":"2007-02-23","雅王院司":"2005-04-20","亚雷斯塔·克劳利":"1875-10-12","药丸医月":"2004-07-17","药味久子":"1944-04-18","一方通行":"2003-09-21","茵蒂克丝":"2005-10-03","银色十字":"1995-08-06","有村绘恋":"2006-09-24","有富春树":"1997-10-20","右方之火":"1998-06-22","狱彩海美":"2004-11-21","御坂10032号":"2019-06-08","御坂美铃":"1984-09-27","御坂美琴":"2005-05-02","誉望万化":"2002-01-16","垣根帝督":"1998-08-01","月咏小萌":"1986-02-27","云川鞠亚":"2005-06-11","云川芹亚":"2001-04-29","枝先绊理":"2006-07-19","重福省帆":"2005-10-17","最后之作":"2019-07-30","左方之地":"1987-06-05","佐天泪子":"2006-04-16","作乐木鸣羽":"2003-10-09","伊莉莎德":"1968-11-23","莉梅亚":"1988-03-06","凯莉莎":"1994-06-14","薇莉安":"1995-02-09","心理定规":"2004-11-21","博士":"1953-04-30","手盐惠未":"1990-04-13","佐久辰彦":"1982-09-03","山手":"1992-06-08","铁网":"2004-04-14","亲船素甘":"1994-02-21","海原光贵":"2002-05-26","木原合计":"1989-04-19","雪莉·克伦威尔":"1985-05-18","露琪亚":"2000-11-09","安洁莉娜":"2005-12-07","马太·里斯":"1948-07-07","骑士团长":"1985-11-11","尼古拉·托尔斯泰":"1964-01-09","伊莉莎莉娜":"1980-05-16","查乐":"2003-01-27","克兰斯·R·察尔斯基":"2004-07-05"},{"science":[{"cap":10,"trial":"在排除器材误差与他人代劳后，能主动重复触发微弱现象"},{"cap":25,"trial":"能主动启停，并控制至少一项参数"},{"cap":50,"trial":"脱离固定实验条件后，仍能独立解决一个实际问题"},{"cap":100,"trial":"规模、精度、复杂度或适用范围显著提高，困难条件下仍能稳定运用。"},{"cap":200,"trial":"个人现实、计算方式或能力原理取得质变，实际表现达到新层次，无需官方测定。"},{"cap":250,"trial":"主角选定世界级突破方案，真正跨越人类计算框架并稳定维持；超负荷、短暂接近或外部网络代算均不算完成"},{"cap":0,"trial":"停止等级增长。仍可发展适用方式、代价和限制"}],"Kabbalah":[{"layer":"物质世界","rank":"王国","cap":100,"trial":"说明并复现术式的构形。换一套合适媒介后仍能划出正确边界"},{"layer":"物质世界","rank":"宏伟","cap":100,"trial":"将明确意志稳定传入构形，情绪变化时仍能维持保护目标"},{"layer":"物质世界","rank":"胜利","cap":100,"trial":"跨层。建立精神意图与物质锚点的可靠联系。原有一处媒介损坏后能重建联系"},{"layer":"形成世界","rank":"基础","cap":200,"trial":"准确规定作用对象和排除条件，阻止侵入而不伤被保护者"},{"layer":"形成世界","rank":"严厉","cap":200,"trial":"控制释放与给予，能让救援者通过并承担明确消耗，不使整个结界失效"},{"layer":"形成世界","rank":"慈悲","cap":200,"trial":"跨层。在新的冲突里同时维持限制与救助，两种作用不互相破坏"},{"layer":"创造世界","rank":"美丽","cap":250,"trial":"从已有术式中提炼结构，换一个场地仍能重构，并说明失效边界"},{"layer":"创造世界","rank":"理解","cap":250,"trial":"从同一原理独立创出新构形，解决旧构形处理不了的问题并验证结果"},{"layer":"创造世界","rank":"智慧","cap":250,"trial":"终阶。完成世界级仪式，越过知识 Da'at。主角明确接受舍弃人性、魔法、记忆、形体与自我。无特定帮助时融入现世，不默认还能以原身份行动"},{"layer":"原型世界","rank":"王冠","cap":0,"trial":"按现世维护者的设定处理恢复与统一，不顺带获得魔神改变现世的权限"}],"Qliphoth":[{"layer":"大地","rank":"低语者","cap":100,"trial":"分清真实与人为假象，能主动制造并解除指定误导，不被自身幻象反噬"},{"layer":"大地","rank":"神弃","cap":100,"trial":"识破一个会改变自身判断的虚假前提，并独立拒绝其影响"},{"layer":"大地","rank":"污秽之物","cap":100,"trial":"跨层。把原本仅用于抗拒的边界转化为对指定物质的可控改变，证明不会无界扩散"},{"layer":"海洋之水","rank":"污染","cap":200,"trial":"集中破坏指定结构，能主动停止并保全无关目标"},{"layer":"海洋之水","rank":"焚烧之躯","cap":200,"trial":"将外部作用纳入自身术式，分辨能承受的范围，在越界前切断吞噬"},{"layer":"海洋之水","rank":"吞噬者","cap":200,"trial":"跨层。剥离吸收而来的外部意志，面对自身矛盾后仍能独立维持术式"},{"layer":"创造之水","rank":"叛神","cap":250,"trial":"切断外界对自身的定义或追踪，同时保有连续记忆与返回依据"},{"layer":"创造之水","rank":"神隐","cap":250,"trial":"指出领域里一项看似绝对的规则，在明确边界内否定它并承受可验证后果"},{"layer":"创造之水","rank":"质疑","cap":250,"trial":"终阶。完成世界级仪式，越过深渊 Abyss。完整坚定并保有人性、魔法、记忆、形体与自我，实际离开现世，进入自己构筑的相位"},{"layer":"哭泣之水","rank":"二元神","cap":0,"trial":"按魔神的存在条件处理。完整状态不容于现世，不默认原身体还能照常留在学园都市"}]});
// A name is the stable key. Changing scenes never copies the profile.
function movePerson(stat, op) {
  const people = stat.人物;
  if (!Object.hasOwn(people, op.姓名)) return false;
  const person = people[op.姓名];
  const target = {
    入场: {不在场: '在场',已归档:'在场'},
    离场: {在场: '不在场'},
    归档人物: {在场: '已归档', 不在场: '已归档'},
    恢复人物: {已归档: '不在场'}
  }[op.类型]?.[person.分组];
  if (typeof target !== 'string') return false;
  person.分组 = target;
  if(target!=='不在场')clearPosition(person);
  return true;
}

function clearPosition(person) {
  person.地点 = '';
  person.定位时间=null;
}

// Both opening and subsequent turns rank the same pending main events.
function chooseFocus(active, timeline, date, preEvents, flags, preferred) {
  const scores = new Map(active.map(k => [k, {k, next: '9999-12-31 23:59', today: 0}]));
  for (const [at, id] of timeline) {
    const row = scores.get(id.split('-')[0]);
    if (!row || flags.next[id] || flags.blocked[id]) continue;
    const day = at.slice(0, 10);
    if (day === date) row.today++;
    if (day >= date && !preEvents.has(id) && at < row.next) row.next = at;
  }
  if (preferred && scores.has(preferred)) return preferred;
  return [...scores.values()].sort((a,b) =>
    a.next.localeCompare(b.next) || b.today - a.today || a.k.localeCompare(b.k)
  )[0]?.k ?? null;
}
// With no reliable minute, only the end of the reference interval is a safe cutoff.
// Seeing an event on today's calendar does not confirm its outcome.
function canSettleAt([at,,,span], date, time) {
  const to = date + ' ' + time;
  return !span && at.endsWith(' 23:59') ? at < to : at <= to;
}
function grow(hero,base,op,rec,consent) {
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
function expandJumpOperations(stat,batch,reject){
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
function applyTurnOperations(stat,{knownEvents,chapterMeta,jump=false,batch,base,consent=()=>false}){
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
// Pure reference-window selection. Persisted MVU data is never mutated here.
function selectReferenceWindow(snapshot, flags, timeline, eventCast, preEvents, chapterStates) {
  const date = snapshot?.时空?.日期 ?? '';
  const first = Date.parse(date + 'T00:00:00Z');
  const pending = {}, completed = {}, chapters = {}, main = {};
  const days = new Set(), labels = new Set(), castByChapter = {};
  if (!Number.isFinite(first) || new Date(first).toISOString().slice(0,10) !== date)
    return {pending, completed, chapters, main, days: [], labels: [], castByChapter};
  const dayKey = day => day.slice(2).replaceAll('-', '');
  const cutoff = new Date(first + 2*86400000).toISOString().slice(0,10);
  const recent = new Date(first - 2*86400000).toISOString().slice(0,10);
  const lines = snapshot?.篇章管理?.篇章 ?? {};
  const focus = snapshot?.篇章管理?.焦点篇章;
  const add = (id, day) => {
    const k = id.split('-')[0];
    pending[id] = true;
    chapters[k] = true; if (!preEvents.has(id)) main[k] = true;
    days.add(dayKey(day));
    const cast = castByChapter[k] ??= new Set();
    for (const label of eventCast[id] ?? []) { labels.add(label); cast.add(label); }
  };
  for (const [at, id, pre, span, key] of timeline) {
    const day = at.slice(0,10), k = id.split('-')[0], status = chapterStates[k];

    if (flags.next[id]) {
     if(day===date){completed[id]=true;days.add(dayKey(day))}
     continue;
    }
    if(flags.excluded[id]||status==='已中止')continue;
    if(span ? span[0]<=cutoff && date<span[1] : day>=date&&day<=cutoff) add(id,key);
  }
  return {pending, completed, chapters, main, days: [...days].sort(), labels: [...labels].sort(), castByChapter: Object.fromEntries(Object.entries(castByChapter).map(([k,v])=>[k,[...v].sort()]))};
}

// Canon chapter names/statuses are projections; original chapters retain author-defined state.
function deriveChapterStates(snapshot, flags, timeline, chapterMeta, preEvents) {
  const date = snapshot?.时空?.日期 ?? '', lines = snapshot?.篇章管理?.篇章 ?? {};
  const focus = snapshot?.篇章管理?.焦点篇章;
  const result = {};
  if (!date) return result;
  const grouped = new Map();
  for (const row of timeline) {
    const k = row[1].split('-')[0];
    if (!grouped.has(k)) grouped.set(k, []);
    grouped.get(k).push(row);
  }
  for (const [k, meta] of Object.entries(chapterMeta)) {
    const rows = grouped.get(k) ?? [], line = lines[k];
    const matches = ([at,,,span]) => span ? span[0] <= date && date < span[1] : at.slice(0,10) === date;
    const today = k === 'ACF' || meta.start === meta.end ? rows.some(row => !preEvents.has(row[1]) && matches(row)) : date >= meta.start && date <= meta.end;
    const preToday = rows.some(row => preEvents.has(row[1]) && matches(row));
    if (!line && !today && !preToday) continue;
    const pending=rows.filter(([at,id,,span])=>!flags.next[id]&&!flags.excluded[id]&&(span?date<span[1]:date<=at.slice(0,10)));
    if (line?.中止 === true) result[k] = '已中止';
    else if (!pending.length) result[k] = '已结束';
    else if (today && pending.some(([,id]) => !preEvents.has(id))) result[k] = '进行中';
    else if (preToday || (date < meta.start && rows.some(([,id]) => preEvents.has(id) && flags.next[id]))) result[k] = '前史';
    else if (date < meta.start) result[k] = '未开始';
    else if (date > meta.end && snapshot?.篇章管理?.焦点模式==='手动' && focus === k && pending.some(([at]) => at.slice(0,10) <= date)) result[k] = '进行中';
    else result[k] = '暂停';
  }
  for (const [k,line] of Object.entries(lines)) if (!Object.hasOwn(chapterMeta,k)) result[k] = line.状态 ?? '暂停';
  return result;
}

const referenceDate=id=>{const d=id.includes('-')?id.split('-')[1]:id;const yy=Number(d.slice(0,2));return (yy>=60?'19':'20')+d.slice(0,2)+'-'+d.slice(2,4)+'-'+d.slice(4,6)};
const timeline=[["ACF-621009-A","23:59",[],null],["ACF-911231-A","23:59",[],["1991-01-01","1992-01-01"]],["ACF-911231-B","23:59",[],["1991-01-01","1992-01-01"]],["SIS-130101-A","23:59",["ACF-621009-A"],["2013-01-01","2014-01-01"]],["SIS-130101-B","23:59",["ACF-621009-A"],["2013-01-01","2014-01-01"]],["LAW-150101-A","23:59",[],["2015-01-01","2016-01-01"]],["END-160101-A","23:59",[],["2016-01-01","2017-01-01"]],["END-160101-B","23:59",["END-160101-A"],["2016-01-01","2017-01-01"]],["END-160101-C","23:59",["END-160101-B"],["2016-01-01","2017-01-01"]],["END-160101-D","23:59",["END-160101-B","END-160101-C"],["2016-01-01","2017-01-01"]],["IDX-170101-A","23:59",[],["2017-01-01","2018-01-01"]],["TRE-170101-A","23:59",[],["2017-01-01","2018-01-01"]],["DAI-170101-A","23:59",[],["2017-01-01","2018-01-01"]],["DAI-170101-B","23:59",["DAI-170101-A"],["2017-01-01","2018-01-01"]],["MEN-170101-A","23:59",["DAI-170101-A"],["2017-01-01","2018-01-01"]],["LEM-180101-A","23:59",[],["2018-01-01","2019-01-01"]],["LEM-180101-B","23:59",["LEM-180101-A"],["2018-01-01","2019-01-01"]],["LEM-180101-C","23:59",["LEM-180101-B"],["2018-01-01","2019-01-01"]],["ANG-180401-A","23:59",["ACF-621009-A"],["2018-04-01","2018-05-01"]],["ANG-180401-B","23:59",["ANG-180401-A"],["2018-04-01","2018-05-01"]],["DAI-180401-A","23:59",["SIS-130101-B"],["2018-04-01","2018-05-01"]],["DAI-180401-B","23:59",["DAI-180401-A"],["2018-04-01","2018-05-01"]],["DAI-180401-C","23:59",["DAI-170101-A","SIS-130101-B"],["2018-04-01","2018-05-01"]],["DAI-180401-D","23:59",["SIS-130101-B"],["2018-04-01","2018-05-01"]],["DAI-180401-E","23:59",["DAI-170101-A"],["2018-04-01","2018-05-01"]],["DAI-180401-F","23:59",["DAI-170101-B"],["2018-04-01","2018-05-01"]],["DAI-180401-G","23:59",["DAI-180401-F","DAI-180401-E"],["2018-04-01","2018-05-01"]],["DAI-180401-H","23:59",[],["2018-04-01","2018-05-01"]],["MAY-180601-A","23:59",[],["2018-06-01","2018-07-01"]],["MAY-180601-B","23:59",["MAY-180601-A"],["2018-06-01","2018-07-01"]],["IDX-180701-A","23:59",[],["2018-07-01","2018-08-01"]],["MEN-180701-A","23:59",["MEN-170101-A"],["2018-07-01","2018-08-01"]],["MEN-180801-A","23:59",[],["2018-08-01","2018-09-01"]],["MEN-180801-B","23:59",["MEN-180701-A","MEN-180801-A"],["2018-08-01","2018-09-01"]],["MEN-180801-C","23:59",["MEN-180801-B"],["2018-08-01","2018-09-01"]],["MEN-180801-D","23:59",["MEN-180801-A"],["2018-08-01","2018-09-01"]],["MEN-180801-E","23:59",["DAI-170101-A"],["2018-08-01","2018-09-01"]],["MEN-180801-F","23:59",["MEN-180801-E","MEN-180801-D"],["2018-08-01","2018-09-01"]],["MEN-180801-G","23:59",["MEN-180801-E"],["2018-08-01","2018-09-01"]],["MEN-180801-H","23:59",["MEN-180801-F"],["2018-08-01","2018-09-01"]],["MEN-180801-I","23:59",["MEN-180801-H"],["2018-08-01","2018-09-01"]],["LEM-181001-A","23:59",[],["2018-10-01","2018-11-01"]],["LEM-181001-B","23:59",["LEM-181001-A"],["2018-10-01","2018-11-01"]],["SIS-181201-A","23:59",["SIS-130101-B","SIS-130101-A"],["2018-12-01","2019-01-01"]],["SIS-181201-B","23:59",["SIS-181201-A"],["2018-12-01","2019-01-01"]],["LEM-190401-A","23:59",[],["2019-04-01","2019-05-01"]],["LEM-190401-B","23:59",["LEM-190401-A"],["2019-04-01","2019-05-01"]],["SIS-190511-A","23:59",["SIS-130101-B"],null],["SIS-190511-B","23:59",["SIS-190511-A","SIS-181201-A"],null],["IDX-190617-A","23:59",[],null],["IDX-190617-B","23:59",["IDX-190617-A"],null],["LEM-190623-A","23:59",["LEM-190401-A"],null],["ABL-190701-A","23:59",[],null],["ABL-190705-A","23:59",["ABL-190701-A"],null],["BLD-190708-A","23:59",[],null],["LEM-190711-A","23:59",[],null],["LEM-190711-B","23:59",[],null],["LEM-190711-C","23:59",[],null],["IDX-190711-A","23:59",[],null],["LEM-190712-A","23:59",[],null],["LEM-190712-B","23:59",[],null],["LEM-190712-C","23:59",[],null],["LEM-190712-D","23:59",[],null],["IDX-190712-A","23:59",[],null],["LEM-190713-A","23:59",[],null],["LEM-190713-B","23:59",[],null],["IDX-190713-A","23:59",[],null],["LEM-190714-A","23:59",[],null],["LEM-190714-B","23:59",["LEM-190713-A"],null],["IDX-190714-A","23:59",[],null],["LEM-190715-A","23:59",[],null],["LEM-190715-B","23:59",[],null],["IDX-190715-A","23:59",[],null],["IDX-190715-B","23:59",[],null],["IDX-190716-A","23:59",[],null],["LEM-190716-A","23:59",[],null],["LEM-190716-B","23:59",["LEM-190716-A"],null],["LEM-190717-A","23:59",[],null],["LEM-190717-B","23:59",[],null],["LEM-190717-C","23:59",[],null],["LEM-190718-A","23:59",[],null],["LEM-190718-B","23:59",[],null],["LEM-190718-C","23:59",[],null],["LEM-190718-D","23:59",[],null],["LEM-190719-A","23:59",["LEM-190718-D"],null],["LEM-190719-B","23:59",[],null],["LEM-190719-C","23:59",[],null],["LEM-190719-D","23:59",[],null],["IDX-190719-A","23:59",[],null],["IDX-190720-A","08:00",["IDX-190719-A"],null],["LEM-190720-A","23:59",[],null],["LEM-190720-B","23:59",[],null],["LEM-190720-C","23:59",[],null],["IDX-190720-B","23:59",["IDX-190720-A"],null],["IDX-190720-C","23:59",["IDX-190720-B"],null],["LEM-190721-A","16:00",["LEM-190719-D"],null],["LEM-190721-B","23:59",[],null],["LEM-190722-A","23:59",["LEM-190721-B"],null],["LEM-190722-B","23:59",["LEM-190721-A"],null],["LEM-190722-C","23:59",[],null],["LEM-190722-D","23:59",["LEM-190722-C"],null],["LEM-190723-A","23:59",[],null],["LEM-190723-B","23:59",[],null],["LEM-190723-C","23:59",["LEM-190722-D"],null],["LEM-190723-D","23:59",["LEM-190723-B","LEM-190723-C"],null],["LEM-190723-E","23:59",["LEM-190723-A"],null],["LEM-190723-F","23:59",["LEM-190722-B","LEM-190723-C"],null],["LEM-190723-G","23:59",[],null],["IDX-190724-A","23:59",["IDX-190720-C"],null],["IDX-190724-B","23:59",["IDX-190724-A"],null],["LEM-190725-A","23:59",[],null],["LEM-190725-B","23:59",[],null],["IDX-190725-A","23:59",["IDX-190724-B"],null],["LEM-190726-A","23:59",[],null],["IDX-190726-A","23:59",["IDX-190725-A"],null],["IDX-190727-A","23:59",[],null],["IDX-190727-B","23:59",[],null],["IDX-190728-A","01:00",["IDX-190727-B"],null],["LEM-190728-A","23:59",[],null],["IDX-190728-B","23:59",["IDX-190728-A"],null],["IDX-190728-C","23:59",["IDX-190728-A"],null],["LEM-190729-A","23:59",["LEM-190721-A"],null],["LEM-190729-B","23:59",[],null],["BSP-190730-A","23:59",[],null],["BSP-190730-B","23:59",[],null],["BSP-190730-C","23:59",[],null],["BSP-190731-A","23:59",[],null],["BSP-190731-B","23:59",[],null],["BSP-190731-C","23:59",[],null],["BSP-190801-A","23:59",[],null],["BSP-190801-B","23:59",[],null],["SIV-190801-A","23:59",[],null],["SIV-190801-B","23:59",["SIV-190801-A"],null],["BSP-190802-A","23:59",[],null],["BSP-190802-B","23:59",[],null],["BSP-190802-C","23:59",[],null],["BSP-190802-D","23:59",[],null],["ENG-190803-A","23:59",[],null],["ENG-190803-B","23:59",[],null],["ENG-190803-C","23:59",["ENG-190803-B"],null],["POL-190804-A","23:59",[],null],["POL-190804-B","23:59",[],null],["ENG-190804-A","23:59",[],null],["ENG-190804-B","23:59",["ENG-190803-C"],null],["POL-190805-B","23:59",[],null],["POL-190805-C","23:59",[],null],["POL-190805-A","23:59",[],null],["POL-190806-A","23:59",[],null],["POL-190806-B","23:59",[],null],["POL-190806-C","23:59",[],null],["BLD-190806-A","23:59",[],null],["POL-190807-A","23:59",[],null],["POL-190807-B","23:59",["LEM-190722-C"],null],["POL-190807-C","23:59",[],null],["POL-190807-D","23:59",[],null],["BLD-190807-A","23:59",[],null],["BLD-190807-B","23:59",[],null],["BLD-190807-C","23:59",[],null],["POL-190808-A","23:59",[],null],["POL-190808-B","23:59",[],null],["POL-190808-C","23:59",["POL-190807-D"],null],["BLD-190808-B","23:59",[],null],["BLD-190808-A","23:59",[],null],["POL-190809-B","23:59",[],null],["POL-190809-A","23:59",["POL-190808-C"],null],["SIS-190810-A","23:59",["SIS-130101-B"],null],["SIS-190810-B","23:59",["SIS-130101-B"],null],["SIS-190811-A","23:59",["SIS-130101-B"],null],["SIS-190812-A","23:59",["SIS-130101-B"],null],["SIS-190813-A","23:59",[],null],["SIS-190813-B","23:59",[],null],["SIS-190814-A","23:59",[],null],["SIS-190815-A","19:59",["SIS-190511-A"],null],["SIS-190815-B","20:00",["SIS-190815-A","SIS-181201-A"],null],["SIS-190816-A","01:00",["SIS-181201-A"],null],["SIS-190817-A","23:59",["SIS-181201-A"],null],["SIS-190818-A","23:59",["SIS-181201-A"],null],["SIS-190819-A","23:59",["SIS-181201-A"],null],["SIS-190819-B","23:59",["SIS-181201-A"],null],["SIS-190820-A","23:59",["SIS-181201-A"],null],["SIS-190820-B","23:59",["SIS-181201-A"],null],["SIS-190821-A","23:59",["IDX-190728-C","SIS-181201-A"],null],["SIS-190821-B","23:59",["SIS-181201-A"],null],["SIS-190821-C","23:59",[],null],["SIS-190822-A","01:00",["SIS-190821-B","SIS-181201-A"],null],["SIS-190822-B","23:59",["SIS-190822-A","SIS-181201-A"],null],["SIS-190822-C","23:59",["SIS-190822-B","SIS-181201-A"],null],["SIS-190823-A","23:59",["SIS-181201-A","SIS-190822-B"],null],["SIS-190824-A","23:59",[],null],["SIS-190825-A","23:59",[],null],["POL-190826-A","23:59",[],null],["REV-190826-A","23:59",[],null],["ANG-190826-A","23:59",[],null],["REV-190827-A","23:59",[],null],["REV-190827-B","23:59",[],null],["REV-190827-C","23:59",[],null],["ANG-190827-A","23:59",[],null],["AUG-190827-A","23:59",[],null],["REV-190828-A","23:59",[],null],["ANG-190828-A","23:59",[],null],["AUG-190828-A","23:59",[],null],["REV-190829-A","23:59",[],null],["ANG-190829-A","23:59",[],null],["AUG-190829-A","23:59",[],null],["REV-190830-A","23:59",[],null],["REV-190830-B","23:59",[],null],["ANG-190830-A","23:59",[],null],["AUG-190830-A","23:59",["AUG-190829-A"],null],["AUG-190831-C","23:59",[],null],["AUG-190831-A","23:59",[],null],["AUG-190831-B","23:59",[],null],["DAI-190901-A","23:59",[],null],["HYO-190901-A","23:59",["BLD-190808-A"],null],["HYO-190901-B","23:59",[],null],["NEC-190901-A","23:59",[],null],["RIN-190902-A","23:59",[],null],["NEC-190902-A","23:59",[],null],["ART-190902-A","23:59",[],null],["RIN-190903-A","23:59",[],null],["NEC-190903-A","23:59",[],null],["ART-190903-A","23:59",[],null],["NEC-190904-A","23:59",["NEC-190903-A"],null],["ART-190904-A","23:59",["ART-190903-A"],null],["RIN-190905-A","23:59",["RIN-190903-A"],null],["DAI-190905-A","23:59",[],null],["NEC-190905-A","23:59",["NEC-190904-A"],null],["ART-190905-A","23:59",["ART-190904-A"],null],["MAR-190906-A","23:59",[],null],["LAW-190906-A","23:59",[],null],["MAR-190907-A","01:00",["MAR-190906-A"],null],["LAW-190907-A","23:59",[],null],["LAW-190908-A","23:59",[],null],["LAW-190909-A","23:59",[],null],["LAW-190910-A","23:59",["LAW-190909-A"],null],["END-190911-A","23:59",["END-160101-B"],null],["END-190911-B","23:59",[],null],["END-190912-A","23:59",["END-160101-B"],null],["TRE-190913-A","23:59",[],null],["END-190913-A","23:59",["END-160101-B"],null],["DAI-190914-A","23:59",[],null],["TRE-190914-A","23:59",["IDX-190728-C"],null],["TRE-190914-B","23:59",["IDX-190728-C","TRE-190913-A"],null],["TRE-190914-C","23:59",["IDX-190728-C"],null],["TRE-190914-D","23:59",["TRE-190914-A"],null],["END-190914-A","23:59",["END-160101-B"],null],["TRE-190915-A","23:59",[],null],["END-190915-A","23:59",["END-160101-B"],null],["TRE-190916-A","23:59",[],null],["END-190916-A","23:59",["END-160101-B"],null],["END-190917-A","23:59",["END-160101-B"],null],["END-190917-B","23:59",["END-160101-B"],null],["END-190917-C","23:59",["END-190917-B","END-160101-A","END-160101-B","END-160101-D"],null],["END-190918-A","23:59",["END-160101-B"],null],["END-190918-B","23:59",["END-190917-C","END-190918-A","END-160101-B"],null],["END-190918-C","23:59",["END-190918-B","END-160101-B"],null],["END-190918-D","23:59",["END-190917-C","END-190918-B","END-160101-B"],null],["END-190918-E","23:59",["END-190918-B","END-190918-D","END-160101-B"],null],["CRS-190919-A","18:30",[],null],["DAI-190919-A","23:59",[],null],["DAI-190920-A","23:59",["SIS-130101-B"],null],["DAI-190920-B","23:59",[],null],["CRS-190920-A","23:59",[],null],["DAI-190921-A","23:59",["DAI-190920-A"],null],["DAI-190921-B","23:59",[],null],["DAI-190922-A","23:59",[],null],["DAI-190922-B","23:59",["DAI-190922-A"],null],["DAI-190922-C","23:59",["DAI-190920-A"],null],["DAI-190922-D","23:59",["DAI-190922-C","DAI-190922-A"],null],["DAI-190922-E","23:59",["DAI-190922-G"],null],["DAI-190922-F","23:59",["DAI-190922-B","DAI-190922-E","DAI-180401-D"],null],["DAI-190922-G","23:59",[],null],["DAI-190923-A","23:59",[],null],["DAI-190924-A","23:59",[],null],["DAI-190925-A","23:59",[],null],["DRM-190926-A","23:59",[],null],["QUE-190926-A","23:59",[],null],["DRM-190927-A","23:59",[],null],["DRM-190927-B","23:59",[],null],["QUE-190927-A","23:59",[],null],["DRM-190928-A","23:59",[],null],["DRM-190928-B","23:59",[],null],["QUE-190928-A","23:59",["QUE-190927-A"],null],["DRM-190929-A","23:59",[],null],["SEP-190929-A","23:59",[],null],["SEP-190929-B","23:59",[],null],["SEP-190930-A","18:33",[],null],["DRM-190930-A","23:59",[],null],["SEP-190930-B","23:59",[],null],["SEP-190930-C","23:59",[],null],["DRM-191001-A","23:59",[],null],["BAT-191001-A","23:59",[],null],["SEP-191001-A","23:59",[],null],["DRM-191002-A","23:59",[],null],["BAT-191002-A","23:59",[],null],["DRM-191003-A","23:59",[],null],["BAT-191003-A","23:59",[],null],["DRM-191004-A","23:59",[],null],["DRM-191005-A","23:59",["BAT-191005-A"],null],["DRM-191005-B","23:59",["DRM-191005-A"],null],["BAT-191005-A","23:59",[],null],["BAT-191006-A","23:59",["DRM-191005-B"],null],["CWD-191006-A","23:59",[],null],["CWD-191007-A","23:59",["CWD-191006-A"],null],["CWD-191007-B","23:59",[],null],["BAT-191008-A","23:59",[],null],["CWD-191008-A","23:59",[],null],["BAT-191009-A","23:59",[],null],["BAT-191009-B","23:59",["BAT-191009-F","BAT-191009-A"],null],["BAT-191009-C","23:59",[],null],["BAT-191009-D","23:59",["BAT-191009-C"],null],["BAT-191009-E","23:59",["BAT-191009-D"],null],["BAT-191009-F","23:59",["BAT-191009-E"],null],["BAT-191009-G","23:59",["BAT-191009-D"],null],["BAT-191009-H","23:59",[],null],["DRM-191010-A","23:59",[],null],["WAT-191010-A","23:59",[],null],["DRM-191011-A","23:59",[],null],["WAT-191011-A","23:59",[],null],["DRM-191012-A","23:59",[],null],["WAT-191012-A","23:59",[],null],["DRM-191013-A","23:59",[],null],["WAT-191013-A","23:59",["WAT-191012-A"],null],["GEM-191014-A","23:59",[],null],["HAL-191014-A","23:59",[],null],["GEM-191015-A","23:59",[],null],["HAL-191015-A","23:59",[],null],["HAL-191016-A","00:30",[],null],["GEM-191016-A","23:59",[],null],["HAL-191016-B","23:59",[],null],["ESC-191017-A","23:59",[],null],["ESC-191017-B","23:59",[],null],["ESC-191018-A","23:59",[],null],["ESC-191018-B","23:59",[],null],["WWT-191019-A","14:00",[],null],["WWT-191020-A","23:59",[],null],["WWT-191020-B","23:59",[],null],["WWT-191021-A","23:59",[],null],["WWT-191022-A","23:59",[],null],["WWT-191023-A","23:59",[],null],["WWT-191024-A","23:59",[],null],["WWT-191025-A","23:59",[],null],["WWT-191025-B","23:59",[],null],["WWT-191026-A","23:59",["BAT-191009-G"],null],["WWT-191026-B","23:59",[],null],["WWT-191027-A","23:59",[],null],["WWT-191028-A","23:59",[],null],["WWT-191028-B","23:59",[],null],["WWT-191029-A","23:59",[],null],["WWT-191029-B","23:59",[],null],["WWT-191030-A","23:59",[],null],["WWT-191030-B","23:59",[],null],["WWT-191030-C","23:59",[],null],["NEW-191031-A","23:59",[],null],["ESC-191031-A","23:59",[],null],["NEW-191031-B","23:59",[],null],["NEW-191101-A","23:59",[],null],["NEW-191101-B","23:59",["BAT-191009-F"],null],["NEW-191102-A","23:59",[],null],["NEW-191103-A","23:59",[],null],["NEW-191103-B","23:59",[],null],["NEW-191104-A","23:59",["NEW-191103-A"],null],["NEW-191105-A","23:59",[],null],["NEW-191105-B","23:59",[],null],["RAD-191106-A","02:00",[],null],["RAD-191106-B","23:59",[],null],["RAD-191107-A","23:59",[],null],["RAD-191107-B","23:59",["BAT-191009-F","RAD-191107-A"],null],["RAD-191107-C","23:59",[],null],["RAD-191108-A","23:59",[],null],["HAW-191109-A","23:59",[],null],["HAW-191110-A","23:59",[],null],["HAW-191110-B","23:59",[],null],["HAW-191111-A","23:59",[],null],["HAW-191111-B","23:59",[],null],["BAG-191112-A","23:59",[],null],["BAG-191113-A","23:59",[],null],["BAG-191113-B","23:59",[],null],["BAG-191114-A","23:59",[],null],["BAG-191114-B","23:59",[],null],["ICH-191115-A","23:59",[],null],["ICH-191115-B","23:59",[],null],["ICH-191115-C","23:59",[],null],["ICH-191116-A","23:59",[],null],["ICH-191116-B","23:59",[],null],["ICH-191116-C","23:59",[],null],["ICH-191117-A","23:59",[],null],["ICH-191117-B","23:59",[],null],["OTH-191118-A","23:59",[],null],["OTH-191118-B","23:59",[],null],["OTH-191118-C","23:59",[],null],["OTH-191119-A","23:59",["OTH-191118-C"],null],["OTH-191119-B","23:59",["OTH-191119-A"],null],["OTH-191119-C","23:59",["OTH-191119-B"],null],["OTH-191120-A","23:59",["OTH-191119-C"],null],["OTH-191120-B","23:59",["OTH-191120-A"],null],["OTH-191121-A","23:59",[],null],["MEN-191122-A","23:59",[],null],["OTH-191122-A","23:59",[],null],["HRS-191123-A","23:59",[],null],["HRS-191123-B","23:59",[],null],["HRS-191124-A","02:00",[],null],["HRS-191124-B","23:59",[],null],["RES-191125-B","23:59",[],null],["RES-191125-A","23:59",[],null],["RES-191126-A","23:59",[],null],["RES-191126-B","23:59",["BAT-191009-F","RES-191126-A"],null],["RES-191127-A","23:59",[],null],["RES-191127-B","23:59",["RES-191126-B","RES-191127-A"],null],["RES-191128-A","23:59",[],null],["RES-191129-A","23:59",[],null],["RES-191129-B","23:59",["RES-191127-B","RES-191129-A"],null],["MON-191130-A","23:59",[],null],["RES-191130-A","23:59",[],null],["MON-191201-A","23:59",[],null],["GER-191201-A","23:59",[],null],["GER-191201-B","23:59",["BAT-191009-F","GER-191201-A"],null],["MON-191202-A","23:59",[],null],["KAM-191202-A","23:59",[],null],["KAM-191202-B","23:59",[],null],["MON-191203-A","23:59",[],null],["KAM-191203-A","23:59",["KAM-191202-A"],null],["KAM-191204-A","23:59",[],null],["KAM-191204-B","23:59",["KAM-191202-B"],null],["KAM-191205-A","23:59",[],null],["KAM-191205-B","23:59",["KAM-191204-B"],null],["KAM-191206-A","23:59",[],null],["KAM-191206-B","23:59",[],null],["HOT-191207-A","03:00",[],null],["HOT-191207-B","23:59",["HOT-191207-A"],null],["RET-191208-A","23:59",[],null],["HOT-191208-A","23:59",["HOT-191207-A"],null],["RET-191209-A","01:00",["RET-191208-A"],null],["RET-191210-A","23:59",["RET-191208-A"],null],["HOT-191210-A","23:59",["HOT-191207-A"],null],["ALE-191210-A","23:59",[],null],["ALE-191211-A","23:59",[],null],["ALE-191211-B","23:59",["ALE-191211-A"],null],["CRO-191212-A","23:59",["ALE-191212-A"],null],["ALE-191212-A","23:59",["ALE-191211-B"],null],["ALE-191212-B","23:59",[],null],["CRO-191213-A","23:59",["CRO-191212-A"],null],["ARM-191213-A","23:59",[],null],["CRO-191214-A","23:59",["CRO-191213-A"],null],["CRO-191214-B","23:59",["CRO-191214-A"],null],["ARM-191214-A","23:59",["ARM-191213-A"],null],["CRO-191215-A","23:59",[],null],["CRO-191215-B","23:59",["CRO-191214-B"],null],["CRO-191216-A","23:59",["CRO-191215-A"],null],["CRO-191216-B","23:59",["CRO-191215-B"],null],["CRO-191216-C","23:59",["CRO-191216-B"],null],["CRO-191217-A","23:59",[],null],["CRO-191217-B","23:59",[],null],["CRO-191217-C","23:59",[],null],["CRO-191217-D","23:59",["CRO-191216-C"],null],["GOL-191218-A","23:59",[],null],["GOL-191218-B","23:59",[],null],["DEM-191219-A","23:59",[],null],["GOL-191219-A","23:59",["GOL-191218-A"],null],["DEM-191219-B","23:59",[],null],["DEM-191219-C","23:59",["GOL-191218-B","GOL-191219-A"],null],["DEM-191220-A","01:00",[],null],["DEM-191220-B","23:59",["DEM-191220-A","GOL-191219-A"],null],["DEM-191221-A","23:59",["DEM-191219-C","DEM-191220-A"],null],["DEM-191221-B","23:59",["CRO-191216-C","DEM-191220-A","DEM-191220-B"],null],["DIV-191221-A","23:59",["DEM-191221-B"],null],["DEM-191221-C","23:59",["DEM-191221-B"],null],["DIV-191222-A","23:59",["DIV-191221-A"],null],["DIV-191222-B","23:59",["DIV-191222-A"],null],["DIV-191223-A","23:59",["DIV-191222-A"],null],["DIV-191223-B","23:59",["DIV-191223-A"],null],["DIV-191223-C","23:59",["DIV-191223-B"],null]].map(([id,time='23:59',pre=[],span])=>{
 const key=referenceDate(id);
 return [span?span[1]+' 00:00':key+' '+time,id,pre,span,key];
}).sort((a,b)=>a[0].localeCompare(b[0]));
function restoreFounding(s){
 const lines=s?.篇章管理?.篇章;if(!lines||!s.时空?.日期||s.时空.日期<'1962-10-10')return;
 const l=lines['ACF']??={已完成:[]};
 l.已完成??=[];if(!l.已完成.includes('ACF-621009-A'))l.已完成.unshift('ACF-621009-A');
 if(l.排除?.includes('ACF-621009-A'))l.排除=l.排除.filter(id=>id!=='ACF-621009-A');
}
function chapterStates(s){return deriveChapterStates(s,eventFlags(s),timeline,ARC_META,PRE_EVENTS);}
function updateHistoryLine(s,before){
 const date=s?.时空?.日期,lines=s?.篇章管理?.篇章;if(!date||!lines)return;
 restoreFounding(s);const {next,blocked}=eventFlags(s),states=chapterStates(s);
 const active=Object.keys(states).filter(k=>states[k]==='进行中');
 const focus=s.篇章管理.焦点篇章, focusState=states[focus];
 const manual=s.篇章管理.焦点模式==='手动';
 if(!manual||!focus || (!Object.hasOwn(ARC_META,focus)&&!Object.hasOwn(lines,focus)) || ['已结束','已中止'].includes(focusState)){
  s.篇章管理.焦点模式='自动';
  const unchanged=before?.时空?.日期===date && before.篇章管理.焦点模式==='自动' &&
    before.篇章管理.焦点篇章===focus && JSON.stringify(before.篇章管理.篇章)===JSON.stringify(lines);
  s.篇章管理.焦点篇章=chooseFocus(active,timeline,date,PRE_EVENTS,{next,blocked},unchanged?focus:null);
 }
}
const knownEvents=new Set(timeline.map(row=>row[1]));

function computeEventFlags(snapshot){
 const lines=snapshot?.篇章管理?.篇章;
 const next={};
 for(const [key,line] of Object.entries(lines??{})){
  if(!Array.isArray(line?.已完成))continue;
  for(const id of line.已完成)if(!line.排除?.includes(id)&&knownEvents.has(id)&&id.split('-')[0]===key)next[id]=true;
 }
 if(snapshot?.时空?.日期>='1962-10-10')next['ACF-621009-A']=true;
 const excluded={};
 for(const [key,line] of Object.entries(lines??{})){
  for(const id of line?.排除??[])if(id!=='ACF-621009-A'&&knownEvents.has(id)&&id.split('-')[0]===key)excluded[id]=true;
 }
 const blocked={...excluded};
 let changed=true;
 while(changed){
  changed=false;
  for(const [,id,pre] of timeline){
   if(!next[id]&&!blocked[id]&&pre.some(p=>blocked[p])){
    blocked[id]=true;changed=true;
   }
  }
 }
 return {next,excluded,blocked};
}
let cachedEventKey=null,cachedEventFlags=null;
function eventFlags(snapshot){
 const lines=snapshot?.篇章管理?.篇章??{};
 const key=JSON.stringify([snapshot?.时空?.日期??'',Object.entries(lines).map(([k,l])=>[k,l?.已完成??[],l?.排除??[]])]);
 if(key!==cachedEventKey||!cachedEventFlags){
  const result=computeEventFlags(snapshot);
  cachedEventFlags=Object.freeze({next:Object.freeze(result.next),excluded:Object.freeze(result.excluded),blocked:Object.freeze(result.blocked)});
  cachedEventKey=key;
 }
 return cachedEventFlags;
}
function invalidateEventCache(){cachedEventKey=null;cachedEventFlags=null;}
const validator={safeParse(s){
 const a=s?.时空;
 return {success:!!a && !!s.主角 && !!s.篇章管理?.篇章 &&
   !!s.人物 && typeof s.人物==='object' && !Array.isArray(s.人物) && a.日期>='1962-10-10' && /^\d{4}-\d{2}-\d{2}$/.test(a.日期) && Number.isFinite(Date.parse(a.日期)) && new Date(a.日期).toISOString().slice(0,10)===a.日期 && /^([01]\d|2[0-3]):[0-5]\d$/.test(a.时间)};
}};

const ARC_META={"ACF":{"name":"学园都市创立篇","start":"1962-10-09","end":"1991-12-31","first":"1962-10-09","last":"1991-12-31"},"LEM":{"name":"幻想御手篇","start":"2019-07-11","end":"2019-07-29","first":"2018-01-01","last":"2019-07-29"},"IDX":{"name":"禁书目录篇","start":"2019-07-19","end":"2019-07-28","first":"2017-01-01","last":"2019-07-28"},"BSP":{"name":"大蜘蛛篇","start":"2019-07-30","end":"2019-08-02","first":"2019-07-30","last":"2019-08-02"},"SIV":{"name":"卫星诱导车篇","start":"2019-08-01","end":"2019-08-01","first":"2019-08-01","last":"2019-08-01"},"ENG":{"name":"工科标本篇","start":"2019-08-03","end":"2019-08-04","first":"2019-08-03","last":"2019-08-04"},"POL":{"name":"乱杂开放篇","start":"2019-08-04","end":"2019-08-26","first":"2019-08-04","last":"2019-08-26"},"BLD":{"name":"吸血杀手篇","start":"2019-08-06","end":"2019-08-08","first":"2019-07-08","last":"2019-08-08"},"SIS":{"name":"妹妹篇","start":"2019-08-10","end":"2019-08-25","first":"2013-01-01","last":"2019-08-25"},"REV":{"name":"革命未明篇","start":"2019-08-26","end":"2019-08-30","first":"2019-08-26","last":"2019-08-30"},"ANG":{"name":"天使坠落篇","start":"2019-08-26","end":"2019-08-30","first":"2018-04-01","last":"2019-08-30"},"AUG":{"name":"8月31日篇","start":"2019-08-27","end":"2019-08-31","first":"2019-08-27","last":"2019-08-31"},"HYO":{"name":"风斩冰华篇","start":"2019-09-01","end":"2019-09-01","first":"2019-09-01","last":"2019-09-01"},"DAI":{"name":"大霸星祭篇","start":"2019-09-01","end":"2019-09-25","first":"2017-01-01","last":"2019-09-25"},"NEC":{"name":"死灵术师篇","start":"2019-09-01","end":"2019-09-05","first":"2019-09-01","last":"2019-09-05"},"ART":{"name":"学艺都市篇","start":"2019-09-02","end":"2019-09-05","first":"2019-09-02","last":"2019-09-05"},"RIN":{"name":"杠林檎篇","start":"2019-09-02","end":"2019-09-05","first":"2019-09-02","last":"2019-09-05"},"MAR":{"name":"火星生物篇","start":"2019-09-06","end":"2019-09-07","first":"2019-09-06","last":"2019-09-07"},"LAW":{"name":"法之书篇","start":"2019-09-06","end":"2019-09-10","first":"2015-01-01","last":"2019-09-10"},"END":{"name":"恩底弥翁篇","start":"2019-09-11","end":"2019-09-18","first":"2016-01-01","last":"2019-09-18"},"TRE":{"name":"树状图残骸篇","start":"2019-09-13","end":"2019-09-16","first":"2017-01-01","last":"2019-09-16"},"CRS":{"name":"使徒十字篇","start":"2019-09-19","end":"2019-09-20","first":"2019-09-19","last":"2019-09-20"},"QUE":{"name":"女王舰队篇","start":"2019-09-26","end":"2019-09-28","first":"2019-09-26","last":"2019-09-28"},"DRM":{"name":"天赋梦路篇","start":"2019-09-26","end":"2019-10-13","first":"2019-09-26","last":"2019-10-13"},"SEP":{"name":"九三〇篇","start":"2019-09-29","end":"2019-10-01","first":"2019-09-29","last":"2019-10-01"},"BAT":{"name":"暗部大战篇","start":"2019-10-01","end":"2019-10-09","first":"2019-10-01","last":"2019-10-09"},"CWD":{"name":"C文书篇","start":"2019-10-06","end":"2019-10-08","first":"2019-10-06","last":"2019-10-08"},"WAT":{"name":"后方之水入侵篇","start":"2019-10-10","end":"2019-10-13","first":"2019-10-10","last":"2019-10-13"},"GEM":{"name":"原石拯救篇","start":"2019-10-14","end":"2019-10-16","first":"2019-10-14","last":"2019-10-16"},"HAL":{"name":"不列颠万圣夜篇","start":"2019-10-14","end":"2019-10-16","first":"2019-10-14","last":"2019-10-16"},"ESC":{"name":"暗部脱逃篇","start":"2019-10-17","end":"2019-10-31","first":"2019-10-17","last":"2019-10-31"},"WWT":{"name":"第三次世界大战篇","start":"2019-10-19","end":"2019-10-30","first":"2019-10-19","last":"2019-10-30"},"NEW":{"name":"新入生篇","start":"2019-10-31","end":"2019-11-05","first":"2019-10-31","last":"2019-11-05"},"RAD":{"name":"探空仪要塞篇","start":"2019-11-06","end":"2019-11-08","first":"2019-11-06","last":"2019-11-08"},"HAW":{"name":"夏威夷篇","start":"2019-11-09","end":"2019-11-11","first":"2019-11-09","last":"2019-11-11"},"BAG":{"name":"巴格吉城篇","start":"2019-11-12","end":"2019-11-14","first":"2019-11-12","last":"2019-11-14"},"ICH":{"name":"一端览祭篇","start":"2019-11-15","end":"2019-11-17","first":"2019-11-15","last":"2019-11-17"},"OTH":{"name":"欧提努斯篇","start":"2019-11-18","end":"2019-11-22","first":"2019-11-18","last":"2019-11-22"},"MEN":{"name":"心理掌握篇","start":"2019-11-22","end":"2019-11-22","first":"2017-01-01","last":"2019-11-22"},"HRS":{"name":"人力资源篇","start":"2019-11-23","end":"2019-11-24","first":"2019-11-23","last":"2019-11-24"},"RES":{"name":"回生者篇","start":"2019-11-25","end":"2019-11-30","first":"2019-11-25","last":"2019-11-30"},"MON":{"name":"魔神僧正篇","start":"2019-11-30","end":"2019-12-03","first":"2019-11-30","last":"2019-12-03"},"GER":{"name":"圣日耳曼篇","start":"2019-12-01","end":"2019-12-01","first":"2019-12-01","last":"2019-12-01"},"KAM":{"name":"上里翔流篇","start":"2019-12-02","end":"2019-12-06","first":"2019-12-02","last":"2019-12-06"},"HOT":{"name":"大热浪篇","start":"2019-12-07","end":"2019-12-10","first":"2019-12-07","last":"2019-12-10"},"RET":{"name":"上里归来篇","start":"2019-12-08","end":"2019-12-10","first":"2019-12-08","last":"2019-12-10"},"ALE":{"name":"亚雷斯塔篇","start":"2019-12-10","end":"2019-12-12","first":"2019-12-10","last":"2019-12-12"},"CRO":{"name":"克劳利灾潮篇","start":"2019-12-12","end":"2019-12-17","first":"2019-12-12","last":"2019-12-17"},"ARM":{"name":"演算战斗服篇","start":"2019-12-13","end":"2019-12-14","first":"2019-12-13","last":"2019-12-14"},"GOL":{"name":"黄金黎明篇","start":"2019-12-18","end":"2019-12-19","first":"2019-12-18","last":"2019-12-19"},"DEM":{"name":"大恶魔篇","start":"2019-12-19","end":"2019-12-21","first":"2019-12-19","last":"2019-12-21"},"DIV":{"name":"神净篇","start":"2019-12-21","end":"2019-12-23","first":"2019-12-21","last":"2019-12-23"},"MAY":{"name":"黑暗的五月篇","start":"2018-06-01","end":"2018-06-01","first":"2018-06-01","last":"2018-06-01"},"ABL":{"name":"能力实演篇","start":"2019-07-01","end":"2019-07-05","first":"2019-07-01","last":"2019-07-05"}};
const PRE_EVENTS=new Set(["SIS-130101-A","SIS-130101-B","LAW-150101-A","END-160101-A","END-160101-B","END-160101-C","END-160101-D","IDX-170101-A","TRE-170101-A","DAI-170101-A","DAI-170101-B","MEN-170101-A","LEM-180101-A","LEM-180101-B","LEM-180101-C","ANG-180401-A","ANG-180401-B","DAI-180401-A","DAI-180401-B","DAI-180401-C","DAI-180401-D","DAI-180401-E","DAI-180401-F","DAI-180401-G","DAI-180401-H","IDX-180701-A","MEN-180701-A","MEN-180801-A","MEN-180801-B","MEN-180801-C","MEN-180801-D","MEN-180801-E","MEN-180801-F","MEN-180801-G","MEN-180801-H","MEN-180801-I","LEM-181001-A","LEM-181001-B","SIS-181201-A","SIS-181201-B","LEM-190401-A","LEM-190401-B","SIS-190511-A","SIS-190511-B","IDX-190617-A","IDX-190617-B","LEM-190623-A","BLD-190708-A","IDX-190711-A","IDX-190712-A","IDX-190713-A","IDX-190714-A","IDX-190715-A","IDX-190715-B","IDX-190716-A"]);
const WINDOW_MARK='【MJU·世界书修订：stable-0.45.7】';
const LEGACY_WINDOW_MARK='【MJU·时点证据】';
const castLabel=x=>[x?.name,x?.comment].find(v=>typeof v==='string'&&v.startsWith('[人物]'))?.replace('[mvu_plot]','')||'';
const EVENT_CAST=Object.freeze({"ACF-621009-A":["[人物]亚雷斯塔·克劳利","[人物]冥土追魂"],"ACF-911231-A":[],"ACF-911231-B":[],"SIS-130101-A":["[人物]一方通行","[人物]木原数多"],"SIS-130101-B":["[人物]御坂美琴"],"LAW-150101-A":["[人物]奥索拉·阿奎纳"],"END-160101-A":["[人物]雷蒂丽·坦格洛德"],"END-160101-B":["[人物]莎特奥拉·塞克温茨雅"],"END-160101-C":["[人物]莎特奥拉·塞克温茨雅"],"END-160101-D":["[人物]鸣护艾丽莎"],"IDX-170101-A":["[人物]史提尔·马格努斯","[人物]神裂火织","[人物]茵蒂克丝"],"TRE-170101-A":["[人物]结标淡希"],"DAI-170101-A":["[人物]蜜蚁爱愉","[人物]食蜂操祈"],"DAI-170101-B":["[人物]蜜蚁爱愉","[人物]食蜂操祈"],"MEN-170101-A":["[人物]蜜蚁爱愉"],"LEM-180101-A":["[人物]木原幻生"],"LEM-180101-B":["[人物]木山春生"],"LEM-180101-C":["[人物]木原幻生","[人物]木山春生"],"ANG-180401-A":["[人物]土御门元春","[人物]土御门舞夏"],"ANG-180401-B":["[人物]土御门元春","[人物]土御门舞夏"],"DAI-180401-A":["[人物]多莉","[人物]警策看取"],"DAI-180401-B":["[人物]多莉","[人物]警策看取"],"DAI-180401-C":["[人物]多莉","[人物]食蜂操祈"],"DAI-180401-D":["[人物]多莉"],"DAI-180401-E":["[人物]食蜂操祈"],"DAI-180401-F":["[人物]食蜂操祈"],"DAI-180401-G":["[人物]食蜂操祈"],"DAI-180401-H":["[人物]食蜂操祈"],"MAY-180601-A":[],"MAY-180601-B":["[人物]绢旗最爱","[人物]麦野沉利"],"IDX-180701-A":["[人物]茵蒂克丝"],"MEN-180701-A":["[人物]上条当麻","[人物]蜜蚁爱愉","[人物]食蜂操祈"],"MEN-180801-A":["[人物]上条当麻","[人物]食蜂操祈"],"MEN-180801-B":["[人物]上条当麻","[人物]蜜蚁爱愉"],"MEN-180801-C":["[人物]上条当麻","[人物]蜜蚁爱愉"],"MEN-180801-D":["[人物]上条当麻","[人物]食蜂操祈"],"MEN-180801-E":["[人物]食蜂操祈"],"MEN-180801-F":["[人物]上条当麻","[人物]食蜂操祈"],"MEN-180801-G":[],"MEN-180801-H":["[人物]上条当麻","[人物]食蜂操祈"],"MEN-180801-I":["[人物]上条当麻","[人物]食蜂操祈"],"LEM-181001-A":["[人物]初春饰利","[人物]白井黑子"],"LEM-181001-B":["[人物]初春饰利","[人物]固法美伟","[人物]白井黑子"],"SIS-181201-A":["[人物]一方通行","[人物]御坂美琴"],"SIS-181201-B":["[人物]一方通行","[人物]御坂美琴"],"LEM-190401-A":["[人物]白井黑子"],"LEM-190401-B":["[人物]御坂美琴","[人物]白井黑子"],"SIS-190511-A":["[人物]御坂美琴"],"SIS-190511-B":["[人物]御坂美琴"],"IDX-190617-A":["[人物]上条当麻","[人物]御坂美琴"],"IDX-190617-B":["[人物]上条当麻","[人物]御坂美琴"],"LEM-190623-A":["[人物]御坂美琴","[人物]白井黑子"],"ABL-190701-A":["[人物]御坂美琴"],"ABL-190705-A":["[人物]御坂美琴"],"BLD-190708-A":["[人物]姬神秋沙"],"LEM-190711-A":[],"LEM-190711-B":[],"LEM-190711-C":["[人物]大圄"],"IDX-190711-A":["[人物]上条当麻","[人物]月咏小萌"],"LEM-190712-A":[],"LEM-190712-B":["[人物]佐天泪子","[人物]初春饰利","[人物]御坂美琴","[人物]白井黑子"],"LEM-190712-C":["[人物]御坂美琴","[人物]白井黑子"],"LEM-190712-D":["[人物]佐天泪子","[人物]初春饰利"],"IDX-190712-A":["[人物]上条当麻","[人物]土御门元春","[人物]蓝发耳环"],"LEM-190713-A":["[人物]佐天泪子","[人物]初春饰利","[人物]固法美伟","[人物]婚后光子","[人物]御坂美琴","[人物]白井黑子","[人物]重福省帆"],"LEM-190713-B":["[人物]牧上小牧","[人物]白井黑子"],"IDX-190713-A":["[人物]上条当麻"],"LEM-190714-A":["[人物]御坂美琴"],"LEM-190714-B":["[人物]佐天泪子","[人物]重福省帆"],"IDX-190714-A":["[人物]上条当麻"],"LEM-190715-A":["[人物]御坂美琴","[人物]白井黑子"],"LEM-190715-B":["[人物]佐天泪子","[人物]初春饰利"],"IDX-190715-A":["[人物]上条当麻","[人物]月咏小萌"],"IDX-190715-B":["[人物]上条当麻","[人物]吹寄制理","[人物]蓝发耳环"],"IDX-190716-A":["[人物]上条当麻","[人物]吹寄制理","[人物]土御门元春","[人物]蓝发耳环"],"LEM-190716-A":["[人物]初春饰利","[人物]御坂美琴","[人物]白井黑子"],"LEM-190716-B":["[人物]初春饰利","[人物]固法美伟","[人物]御坂美琴","[人物]白井黑子","[人物]舍监"],"LEM-190717-A":["[人物]介旅初矢"],"LEM-190717-B":["[人物]上条当麻","[人物]御坂美琴","[人物]月咏小萌","[人物]木山春生"],"LEM-190717-C":["[人物]上条当麻","[人物]御坂美琴","[人物]木山春生"],"LEM-190718-A":["[人物]初春饰利","[人物]固法美伟","[人物]白井黑子"],"LEM-190718-B":["[人物]上条当麻","[人物]介旅初矢","[人物]佐天泪子","[人物]初春饰利","[人物]御坂美琴","[人物]白井黑子"],"LEM-190718-C":["[人物]佐天泪子","[人物]初春饰利","[人物]固法美伟","[人物]御坂美琴","[人物]白井黑子"],"LEM-190718-D":["[人物]上条当麻","[人物]介旅初矢","[人物]初春饰利","[人物]御坂美琴","[人物]白井黑子"],"LEM-190719-A":["[人物]上条当麻","[人物]初春饰利","[人物]御坂美琴"],"LEM-190719-B":["[人物]介旅初矢","[人物]佐天泪子","[人物]初春饰利","[人物]御坂美琴","[人物]白井黑子"],"LEM-190719-C":["[人物]上条当麻","[人物]御坂美琴","[人物]白井黑子"],"LEM-190719-D":["[人物]佐天泪子"],"IDX-190719-A":["[人物]上条当麻","[人物]史提尔·马格努斯","[人物]神裂火织","[人物]茵蒂克丝"],"IDX-190720-A":["[人物]上条当麻","[人物]茵蒂克丝"],"LEM-190720-A":["[人物]初春饰利","[人物]御坂美琴","[人物]木山春生","[人物]白井黑子"],"LEM-190720-B":["[人物]佐天泪子","[人物]初春饰利","[人物]木山春生","[人物]白井黑子"],"LEM-190720-C":["[人物]佐天泪子","[人物]御坂美琴"],"IDX-190720-B":["[人物]上条当麻","[人物]史提尔·马格努斯","[人物]茵蒂克丝"],"IDX-190720-C":["[人物]上条当麻","[人物]月咏小萌","[人物]茵蒂克丝"],"LEM-190721-A":["[人物]佐天泪子","[人物]白井黑子"],"LEM-190721-B":["[人物]佐天泪子","[人物]白井黑子"],"LEM-190722-A":["[人物]初春饰利","[人物]御坂美琴","[人物]木山春生","[人物]白井黑子"],"LEM-190722-B":["[人物]佐天泪子","[人物]冥土追魂","[人物]初春饰利"],"LEM-190722-C":["[人物]佐天泪子","[人物]冥土追魂","[人物]初春饰利","[人物]御坂美琴","[人物]木山春生","[人物]白井黑子"],"LEM-190722-D":["[人物]初春饰利","[人物]木山春生"],"LEM-190723-A":["[人物]御坂美琴","[人物]木山春生","[人物]白井黑子"],"LEM-190723-B":["[人物]御坂美琴","[人物]木山春生"],"LEM-190723-C":["[人物]初春饰利","[人物]御坂美琴","[人物]木山春生","[人物]白井黑子"],"LEM-190723-D":["[人物]佐天泪子","[人物]御坂美琴"],"LEM-190723-E":["[人物]木山春生"],"LEM-190723-F":["[人物]佐天泪子","[人物]初春饰利","[人物]御坂美琴","[人物]白井黑子"],"LEM-190723-G":["[人物]御坂美琴","[人物]木原那由他","[人物]木山春生","[人物]枝先绊理"],"IDX-190724-A":["[人物]上条当麻","[人物]史提尔·马格努斯","[人物]神裂火织","[人物]茵蒂克丝"],"IDX-190724-B":["[人物]上条当麻","[人物]月咏小萌","[人物]神裂火织","[人物]茵蒂克丝"],"LEM-190725-A":["[人物]婚后光子","[人物]御坂美琴","[人物]白井黑子"],"LEM-190725-B":["[人物]佐天泪子","[人物]初春饰利","[人物]御坂美琴","[人物]白井黑子","[人物]舍监"],"IDX-190725-A":["[人物]上条当麻","[人物]茵蒂克丝"],"LEM-190726-A":["[人物]御坂美琴","[人物]泡浮万彬","[人物]湾内绢保","[人物]白井黑子","[人物]舍监"],"IDX-190726-A":["[人物]上条当麻"],"IDX-190727-A":["[人物]上条当麻","[人物]月咏小萌","[人物]茵蒂克丝"],"IDX-190727-B":["[人物]上条当麻","[人物]月咏小萌","[人物]茵蒂克丝"],"IDX-190728-A":["[人物]上条当麻","[人物]史提尔·马格努斯","[人物]神裂火织","[人物]茵蒂克丝"],"LEM-190728-A":["[人物]佐天泪子","[人物]初春饰利","[人物]婚后光子","[人物]御坂美琴","[人物]泡浮万彬","[人物]湾内绢保","[人物]白井黑子"],"IDX-190728-B":["[人物]上条当麻","[人物]史提尔·马格努斯","[人物]神裂火织","[人物]茵蒂克丝"],"IDX-190728-C":["[人物]上条当麻","[人物]茵蒂克丝"],"LEM-190729-A":["[人物]佐天泪子","[人物]初春饰利","[人物]御坂美琴","[人物]月咏小萌","[人物]白井黑子","[人物]重福省帆"],"LEM-190729-B":["[人物]佐天泪子","[人物]初春饰利","[人物]御坂美琴","[人物]月咏小萌","[人物]白井黑子","[人物]重福省帆","[人物]黄泉川爱穗"],"BSP-190730-A":["[人物]佐天泪子","[人物]初春饰利","[人物]固法美伟","[人物]婚后光子","[人物]御坂美琴","[人物]白井黑子","[人物]黑妻绵流"],"BSP-190730-B":["[人物]佐天泪子","[人物]固法美伟","[人物]御坂美琴","[人物]蛇谷次雄","[人物]黑妻绵流","[人物]白井黑子","[人物]初春饰利"],"BSP-190730-C":["[人物]固法美伟","[人物]御坂美琴","[人物]白井黑子","[人物]蛇谷次雄","[人物]黑妻绵流"],"BSP-190731-A":["[人物]佐天泪子","[人物]初春饰利","[人物]固法美伟","[人物]御坂美琴","[人物]白井黑子","[人物]黑妻绵流"],"BSP-190731-B":["[人物]固法美伟","[人物]御坂美琴","[人物]蛇谷次雄","[人物]黑妻绵流"],"BSP-190731-C":["[人物]蛇谷次雄","[人物]黑妻绵流"],"BSP-190801-A":["[人物]固法美伟","[人物]御坂美琴","[人物]白井黑子","[人物]蛇谷次雄","[人物]黑妻绵流"],"BSP-190801-B":["[人物]固法美伟","[人物]黑妻绵流"],"SIV-190801-A":["[人物]初春饰利","[人物]白井黑子","[人物]砂皿致密","[人物]黄泉川爱穗"],"SIV-190801-B":["[人物]初春饰利","[人物]御坂美琴","[人物]白井黑子"],"BSP-190802-A":["[人物]佐天泪子","[人物]初春饰利","[人物]土御门元春","[人物]土御门舞夏","[人物]婚后光子","[人物]御坂美琴","[人物]白井黑子"],"BSP-190802-B":["[人物]佐天泪子","[人物]初春饰利","[人物]固法美伟","[人物]土御门元春","[人物]土御门舞夏","[人物]婚后光子","[人物]御坂美琴","[人物]泡浮万彬","[人物]湾内绢保","[人物]白井黑子","[人物]茵蒂克丝"],"BSP-190802-C":["[人物]御坂美琴"],"BSP-190802-D":["[人物]上条当麻","[人物]土御门元春","[人物]土御门舞夏","[人物]御坂美琴","[人物]茵蒂克丝","[人物]蓝发耳环"],"ENG-190803-A":[],"ENG-190803-B":["[人物]食蜂操祈"],"ENG-190803-C":["[人物]食蜂操祈"],"POL-190804-A":["[人物]佐天泪子","[人物]初春饰利","[人物]婚后光子"],"POL-190804-B":["[人物]佐天泪子","[人物]初春饰利","[人物]大圄"],"ENG-190804-A":["[人物]食蜂操祈"],"ENG-190804-B":["[人物]食蜂操祈"],"POL-190805-B":["[人物]佐天泪子","[人物]初春饰利","[人物]大圄","[人物]御坂美琴","[人物]白井黑子","[人物]舍监"],"POL-190805-C":["[人物]佐天泪子","[人物]初春饰利","[人物]大圄","[人物]御坂美琴","[人物]白井黑子","[人物]舍监"],"POL-190805-A":["[人物]婚后光子"],"POL-190806-A":["[人物]佐天泪子","[人物]初春饰利","[人物]御坂美琴","[人物]春上衿衣","[人物]白井黑子"],"POL-190806-B":["[人物]佐天泪子","[人物]初春饰利","[人物]御坂美琴","[人物]春上衿衣","[人物]木山春生","[人物]泰瑞丝缇娜·木原·莱夫雷恩","[人物]白井黑子","[人物]固法美伟"],"POL-190806-C":["[人物]佐天泪子","[人物]初春饰利","[人物]春上衿衣"],"BLD-190806-A":["[人物]奥雷欧斯·伊萨德","[人物]姬神秋沙","[人物]茵蒂克丝"],"POL-190807-A":["[人物]佐天泪子","[人物]初春饰利","[人物]御坂美琴","[人物]春上衿衣","[人物]白井黑子"],"POL-190807-B":["[人物]初春饰利","[人物]御坂美琴","[人物]春上衿衣","[人物]木山春生","[人物]枝先绊理","[人物]泰瑞丝缇娜·木原·莱夫雷恩","[人物]白井黑子"],"POL-190807-C":["[人物]冥土追魂","[人物]初春饰利","[人物]御坂美琴","[人物]木山春生","[人物]泰瑞丝缇娜·木原·莱夫雷恩"],"POL-190807-D":["[人物]御坂美琴","[人物]木山春生","[人物]泰瑞丝缇娜·木原·莱夫雷恩"],"BLD-190807-A":["[人物]上条当麻","[人物]奥雷欧斯·伊萨德","[人物]姬神秋沙","[人物]茵蒂克丝"],"BLD-190807-B":["[人物]上条当麻","[人物]奥雷欧斯·伊萨德","[人物]姬神秋沙","[人物]茵蒂克丝"],"BLD-190807-C":["[人物]上条当麻","[人物]冥土追魂","[人物]姬神秋沙","[人物]茵蒂克丝"],"POL-190808-A":["[人物]佐天泪子","[人物]初春饰利","[人物]御坂美琴","[人物]春上衿衣","[人物]木山春生","[人物]枝先绊理","[人物]泰瑞丝缇娜·木原·莱夫雷恩","[人物]白井黑子"],"POL-190808-B":["[人物]佐天泪子","[人物]初春饰利","[人物]固法美伟","[人物]春上衿衣","[人物]木原幻生","[人物]木山春生","[人物]泰瑞丝缇娜·木原·莱夫雷恩","[人物]白井黑子"],"POL-190808-C":["[人物]佐天泪子","[人物]初春饰利","[人物]御坂美琴","[人物]泰瑞丝缇娜·木原·莱夫雷恩","[人物]白井黑子"],"BLD-190808-B":["[人物]上条当麻","[人物]土御门元春","[人物]茵蒂克丝","[人物]蓝发耳环"],"BLD-190808-A":["[人物]上条当麻","[人物]姬神秋沙","[人物]月咏小萌"],"POL-190809-B":["[人物]固法美伟","[人物]御坂美琴"],"POL-190809-A":["[人物]木山春生"],"SIS-190810-A":["[人物]佐天泪子","[人物]布束砥信","[人物]御坂美琴","[人物]白井黑子","[人物]初春饰利"],"SIS-190810-B":["[人物]布束砥信","[人物]御坂美琴"],"SIS-190811-A":["[人物]一方通行","[人物]布束砥信","[人物]御坂美琴"],"SIS-190812-A":["[人物]御坂美琴","[人物]白井黑子"],"SIS-190813-A":["[人物]佐天泪子","[人物]初春饰利","[人物]御坂美琴","[人物]春上衿衣"],"SIS-190813-B":["[人物]削板军霸","[人物]御坂美琴","[人物]木原那由他","[人物]舍监"],"SIS-190814-A":["[人物]佐天泪子","[人物]初春饰利","[人物]御坂美琴","[人物]白井黑子"],"SIS-190815-A":["[人物]御坂美琴"],"SIS-190815-B":["[人物]一方通行","[人物]御坂美琴"],"SIS-190816-A":["[人物]布束砥信","[人物]御坂美琴"],"SIS-190817-A":["[人物]御坂美琴"],"SIS-190818-A":["[人物]凯兹·诺克莱本","[人物]固法美伟","[人物]御坂美琴","[人物]白井黑子"],"SIS-190819-A":["[人物]布束砥信","[人物]御坂美琴","[人物]最后之作","[人物]绢旗最爱"],"SIS-190819-B":["[人物]御坂美琴","[人物]泷壶理后","[人物]绢旗最爱","[人物]芙兰达·塞维伦","[人物]麦野沉利"],"SIS-190820-A":["[人物]上条当麻","[人物]凯兹·诺克莱本","[人物]御坂美琴","[人物]白井黑子"],"SIS-190820-B":["[人物]上条当麻","[人物]土御门舞夏","[人物]御坂10032号","[人物]御坂美琴","[人物]茵蒂克丝"],"SIS-190821-A":["[人物]一方通行","[人物]御坂美琴"],"SIS-190821-B":["[人物]上条当麻","[人物]御坂10032号","[人物]御坂美琴","[人物]白井黑子","[人物]舍监"],"SIS-190821-C":["[人物]上条当麻","[人物]月咏小萌","[人物]茵蒂克丝"],"SIS-190822-A":["[人物]一方通行","[人物]上条当麻","[人物]御坂美琴"],"SIS-190822-B":["[人物]一方通行","[人物]上条当麻","[人物]冥土追魂","[人物]御坂10032号","[人物]御坂美琴"],"SIS-190822-C":["[人物]一方通行","[人物]御坂美琴"],"SIS-190823-A":["[人物]一方通行","[人物]上条当麻","[人物]冥土追魂","[人物]御坂10032号","[人物]御坂美琴"],"SIS-190824-A":["[人物]上条当麻","[人物]佐天泪子","[人物]初春饰利","[人物]御坂美琴","[人物]白井黑子","[人物]舍监"],"SIS-190825-A":["[人物]佐天泪子","[人物]初春饰利","[人物]婚后光子","[人物]御坂美琴","[人物]白井黑子","[人物]舍监","[人物]芙兰达·塞维伦","[人物]麦野沉利","[人物]春上衿衣"],"POL-190826-A":["[人物]佐天泪子","[人物]初春饰利","[人物]御坂美琴","[人物]春上衿衣","[人物]枝先绊理","[人物]白井黑子"],"REV-190826-A":["[人物]婚后光子","[人物]有富春树","[人物]泡浮万彬","[人物]湾内绢保"],"ANG-190826-A":["[人物]姬神秋沙","[人物]月咏小萌"],"REV-190827-A":["[人物]布束砥信","[人物]菲布理","[人物]珍妮","[人物]御坂美琴"],"REV-190827-B":["[人物]有富春树","[人物]木原幻生"],"REV-190827-C":["[人物]佐天泪子","[人物]初春饰利","[人物]菲布理","[人物]御坂美琴","[人物]春上衿衣","[人物]枝先绊理","[人物]白井黑子"],"ANG-190827-A":["[人物]一方通行","[人物]上条当麻","[人物]加百列","[人物]土御门元春","[人物]土御门舞夏","[人物]茵蒂克丝","[人物]莎夏·克洛伊洁芙"],"AUG-190827-A":["[人物]一方通行","[人物]御坂美琴","[人物]最后之作","[人物]芳川桔梗"],"REV-190828-A":["[人物]佐天泪子","[人物]初春饰利","[人物]固法美伟","[人物]菲布理","[人物]珍妮","[人物]御坂美琴","[人物]有富春树","[人物]白井黑子","[人物]舍监"],"ANG-190828-A":["[人物]上条当麻","[人物]加百列","[人物]土御门元春","[人物]御坂美琴","[人物]神裂火织","[人物]茵蒂克丝","[人物]莎夏·克洛伊洁芙","[人物]蓝发耳环"],"AUG-190828-A":["[人物]一方通行","[人物]最后之作","[人物]芳川桔梗"],"REV-190829-A":["[人物]布束砥信","[人物]菲布理","[人物]御坂美琴","[人物]有富春树"],"ANG-190829-A":["[人物]上条当麻","[人物]加百列","[人物]土御门元春","[人物]神裂火织","[人物]茵蒂克丝","[人物]莎夏·克洛伊洁芙"],"AUG-190829-A":["[人物]一方通行","[人物]御坂美琴","[人物]最后之作","[人物]芳川桔梗"],"REV-190830-A":["[人物]初春饰利","[人物]布束砥信","[人物]菲布理","[人物]珍妮","[人物]御坂美琴","[人物]有富春树"],"REV-190830-B":["[人物]佐天泪子","[人物]初春饰利","[人物]布束砥信","[人物]菲布理","[人物]珍妮","[人物]御坂美琴","[人物]白井黑子"],"ANG-190830-A":["[人物]上条当麻","[人物]土御门元春","[人物]土御门舞夏","[人物]茵蒂克丝"],"AUG-190830-A":["[人物]一方通行","[人物]冥土追魂","[人物]最后之作","[人物]芳川桔梗"],"AUG-190831-C":["[人物]上条当麻","[人物]茵蒂克丝"],"AUG-190831-A":["[人物]上条当麻","[人物]土御门元春","[人物]御坂美琴","[人物]艾扎力","[人物]茵蒂克丝","[人物]蓝发耳环"],"AUG-190831-B":["[人物]一方通行","[人物]冥土追魂","[人物]御坂美琴","[人物]最后之作"],"DAI-190901-A":[],"HYO-190901-A":["[人物]上条当麻","[人物]土御门舞夏","[人物]姬神秋沙","[人物]月咏小萌","[人物]茵蒂克丝"],"HYO-190901-B":["[人物]上条当麻","[人物]佐天泪子","[人物]初春饰利","[人物]御坂美琴","[人物]白井黑子","[人物]茵蒂克丝","[人物]风斩冰华"],"NEC-190901-A":["[人物]一方通行","[人物]冥土追魂","[人物]埃斯特·罗森塔尔"],"RIN-190902-A":["[人物]一方通行","[人物]垣根帝督","[人物]木原数多","[人物]木原相似","[人物]杠林檎","[人物]狱彩海美","[人物]誉望万化","[人物]黑夜海鸟"],"NEC-190902-A":["[人物]一方通行","[人物]埃斯特·罗森塔尔","[人物]最后之作"],"ART-190902-A":["[人物]佐天泪子","[人物]初春饰利","[人物]御坂美琴","[人物]白井黑子"],"RIN-190903-A":["[人物]一方通行","[人物]垣根帝督","[人物]木原相似","[人物]杠林檎","[人物]誉望万化"],"NEC-190903-A":["[人物]一方通行","[人物]冥土追魂","[人物]埃斯特·罗森塔尔","[人物]御坂美琴"],"ART-190903-A":["[人物]佐天泪子","[人物]妥琪特莉","[人物]御坂美琴","[人物]白井黑子","[人物]索绮特","[人物]初春饰利"],"NEC-190904-A":["[人物]一方通行","[人物]亡本里藏","[人物]埃斯特·罗森塔尔","[人物]御坂美琴","[人物]黄泉川爱穗"],"ART-190904-A":["[人物]佐天泪子","[人物]初春饰利","[人物]妥琪特莉","[人物]御坂美琴","[人物]白井黑子","[人物]索绮特"],"RIN-190905-A":["[人物]垣根帝督","[人物]木原相似","[人物]杠林檎","[人物]黑夜海鸟"],"DAI-190905-A":["[人物]一方通行","[人物]削板军霸","[人物]垣根帝督","[人物]御坂美琴","[人物]食蜂操祈","[人物]麦野沉利"],"NEC-190905-A":["[人物]一方通行","[人物]亡本里藏","[人物]冥土追魂","[人物]埃斯特·罗森塔尔"],"ART-190905-A":["[人物]佐天泪子","[人物]御坂美琴","[人物]索绮特"],"MAR-190906-A":["[人物]上条当麻","[人物]微细乙爱","[人物]芙蕾丝","[人物]茵蒂克丝"],"LAW-190906-A":["[人物]亚雷斯塔·克劳利","[人物]奥索拉·阿奎纳"],"MAR-190907-A":["[人物]上条当麻","[人物]微细乙爱","[人物]芙蕾丝","[人物]茵蒂克丝"],"LAW-190907-A":["[人物]上条当麻","[人物]奥索拉·阿奎纳","[人物]茵蒂克丝","[人物]雅妮丝·桑提斯"],"LAW-190908-A":["[人物]上条当麻","[人物]史提尔·马格努斯","[人物]奥索拉·阿奎纳","[人物]茵蒂克丝","[人物]雅妮丝·桑提斯"],"LAW-190909-A":["[人物]上条当麻","[人物]冥土追魂","[人物]奥索拉·阿奎纳","[人物]雅妮丝·桑提斯"],"LAW-190910-A":["[人物]上条当麻","[人物]土御门元春","[人物]奥索拉·阿奎纳","[人物]神裂火织","[人物]茵蒂克丝","[人物]雅妮丝·桑提斯"],"END-190911-A":["[人物]御坂美琴","[人物]鸣护艾丽莎"],"END-190911-B":["[人物]雷蒂丽·坦格洛德"],"END-190912-A":["[人物]上条当麻","[人物]茵蒂克丝","[人物]雷蒂丽·坦格洛德","[人物]鸣护艾丽莎"],"TRE-190913-A":["[人物]结标淡希"],"END-190913-A":["[人物]雷蒂丽·坦格洛德","[人物]鸣护艾丽莎"],"DAI-190914-A":["[人物]婚后光子","[人物]御坂美琴","[人物]白井黑子"],"TRE-190914-A":["[人物]白井黑子","[人物]结标淡希"],"TRE-190914-B":["[人物]冥土追魂","[人物]初春饰利","[人物]婚后光子","[人物]御坂美琴","[人物]白井黑子","[人物]结标淡希"],"TRE-190914-C":["[人物]一方通行","[人物]冥土追魂","[人物]埃斯特·罗森塔尔","[人物]御坂美琴","[人物]最后之作","[人物]结标淡希","[人物]黄泉川爱穗"],"TRE-190914-D":["[人物]一方通行","[人物]上条当麻","[人物]埃斯特·罗森塔尔","[人物]结标淡希"],"END-190914-A":["[人物]雷蒂丽·坦格洛德","[人物]鸣护艾丽莎"],"TRE-190915-A":["[人物]一方通行","[人物]冥土追魂","[人物]最后之作"],"END-190915-A":["[人物]上条当麻","[人物]史提尔·马格努斯","[人物]神裂火织","[人物]茵蒂克丝","[人物]莎特奥拉·塞克温茨雅","[人物]雷蒂丽·坦格洛德","[人物]鸣护艾丽莎"],"TRE-190916-A":["[人物]月咏小萌","[人物]结标淡希"],"END-190916-A":["[人物]上条当麻","[人物]茵蒂克丝","[人物]鸣护艾丽莎"],"END-190917-A":["[人物]上条当麻","[人物]史提尔·马格努斯","[人物]御坂美琴","[人物]茵蒂克丝","[人物]雷蒂丽·坦格洛德","[人物]鸣护艾丽莎"],"END-190917-B":["[人物]上条当麻","[人物]史提尔·马格努斯","[人物]婚后光子","[人物]茵蒂克丝","[人物]莎特奥拉·塞克温茨雅","[人物]雷蒂丽·坦格洛德","[人物]鸣护艾丽莎"],"END-190917-C":["[人物]莎特奥拉·塞克温茨雅","[人物]雷蒂丽·坦格洛德","[人物]鸣护艾丽莎"],"END-190918-A":["[人物]上条当麻","[人物]土御门元春","[人物]雷蒂丽·坦格洛德","[人物]鸣护艾丽莎"],"END-190918-B":["[人物]莎特奥拉·塞克温茨雅","[人物]雷蒂丽·坦格洛德"],"END-190918-C":["[人物]上条当麻","[人物]鸣护艾丽莎"],"END-190918-D":["[人物]上条当麻","[人物]莎特奥拉·塞克温茨雅","[人物]鸣护艾丽莎"],"END-190918-E":["[人物]亚雷斯塔·克劳利","[人物]雷蒂丽·坦格洛德"],"CRS-190919-A":["[人物]上条当麻","[人物]冥土追魂","[人物]史提尔·马格努斯","[人物]吹寄制理","[人物]土御门元春","[人物]土御门舞夏","[人物]姬神秋沙","[人物]月咏小萌","[人物]欧莉安娜·汤姆森","[人物]茵蒂克丝"],"DAI-190919-A":["[人物]上条当麻","[人物]佐天泪子","[人物]初春饰利","[人物]削板军霸","[人物]婚后光子","[人物]御坂美琴","[人物]白井黑子","[人物]结标淡希","[人物]食蜂操祈","[人物]御坂美铃"],"DAI-190920-A":["[人物]冥土追魂","[人物]御坂10032号","[人物]御坂美琴","[人物]木原幻生","[人物]警策看取","[人物]食蜂操祈","[人物]马场芳郎"],"DAI-190920-B":["[人物]佐天泪子","[人物]初春饰利","[人物]御坂美琴","[人物]白井黑子"],"CRS-190920-A":["[人物]上条当麻","[人物]冥土追魂","[人物]吹寄制理","[人物]姬神秋沙","[人物]月咏小萌","[人物]茵蒂克丝"],"DAI-190921-A":["[人物]冥土追魂","[人物]凯兹·诺克莱本","[人物]初春饰利","[人物]婚后光子","[人物]帆风润子","[人物]御坂10032号","[人物]御坂美琴","[人物]御坂美铃","[人物]木原幻生","[人物]泡浮万彬","[人物]湾内绢保","[人物]白井黑子","[人物]警策看取","[人物]食蜂操祈","[人物]马场芳郎"],"DAI-190921-B":["[人物]上条当麻","[人物]佐天泪子","[人物]初春饰利","[人物]御坂美琴","[人物]木原幻生","[人物]白井黑子","[人物]索绮特","[人物]警策看取"],"DAI-190922-A":["[人物]上条当麻","[人物]初春饰利","[人物]御坂10032号","[人物]御坂美琴","[人物]木原幻生","[人物]白井黑子","[人物]警策看取","[人物]食蜂操祈"],"DAI-190922-B":["[人物]木原幻生","[人物]食蜂操祈"],"DAI-190922-C":["[人物]上条当麻","[人物]削板军霸","[人物]御坂美琴","[人物]木原幻生","[人物]警策看取"],"DAI-190922-D":["[人物]上条当麻","[人物]佐天泪子","[人物]初春饰利","[人物]削板军霸","[人物]婚后光子","[人物]帆风润子","[人物]御坂美琴","[人物]木原幻生","[人物]白井黑子","[人物]食蜂操祈"],"DAI-190922-E":["[人物]警策看取","[人物]食蜂操祈"],"DAI-190922-F":["[人物]多莉","[人物]木原幻生","[人物]警策看取","[人物]食蜂操祈"],"DAI-190922-G":["[人物]初春饰利","[人物]多莉","[人物]御坂美琴","[人物]白井黑子","[人物]警策看取","[人物]食蜂操祈"],"DAI-190923-A":["[人物]上条当麻","[人物]吹寄制理","[人物]土御门元春","[人物]茵蒂克丝","[人物]蓝发耳环"],"DAI-190924-A":["[人物]上条当麻","[人物]削板军霸","[人物]婚后光子","[人物]御坂美琴","[人物]白井黑子","[人物]食蜂操祈"],"DAI-190925-A":["[人物]上条当麻","[人物]佐天泪子","[人物]土御门元春","[人物]土御门舞夏","[人物]御坂美琴","[人物]白井黑子","[人物]初春饰利"],"DRM-190926-A":["[人物]佐天泪子","[人物]帆风润子","[人物]御坂美琴","[人物]白井黑子","[人物]食蜂操祈"],"QUE-190926-A":["[人物]上条当麻"],"DRM-190927-A":["[人物]帆风润子","[人物]御坂美琴","[人物]食蜂操祈"],"DRM-190927-B":["[人物]佐天泪子","[人物]初春饰利","[人物]御坂美琴","[人物]白井黑子","[人物]美山写影"],"QUE-190927-A":["[人物]上条当麻","[人物]奥索拉·阿奎纳","[人物]茵蒂克丝"],"DRM-190928-A":["[人物]佐天泪子","[人物]初春饰利","[人物]婚后光子","[人物]白井黑子","[人物]美山写影"],"DRM-190928-B":["[人物]佐天泪子","[人物]芙兰达·塞维伦"],"QUE-190928-A":["[人物]上条当麻","[人物]冥土追魂","[人物]奥索拉·阿奎纳","[人物]彼亚吉欧·普索尼","[人物]茵蒂克丝","[人物]雅妮丝·桑提斯"],"DRM-190929-A":["[人物]初春饰利","[人物]白井黑子","[人物]结标淡希","[人物]美山写影"],"SEP-190929-A":["[人物]一方通行","[人物]冥土追魂","[人物]御坂10032号","[人物]御坂美琴","[人物]最后之作","[人物]月咏小萌","[人物]芳川桔梗","[人物]黄泉川爱穗"],"SEP-190929-B":["[人物]上条当麻","[人物]前方之风"],"SEP-190930-A":["[人物]一方通行","[人物]亚雷斯塔·克劳利","[人物]冥土追魂","[人物]前方之风","[人物]最后之作","[人物]木原数多","[人物]茵蒂克丝","[人物]风斩冰华","[人物]黄泉川爱穗"],"DRM-190930-A":["[人物]初春饰利","[人物]白井黑子","[人物]美山写影"],"SEP-190930-B":["[人物]一方通行","[人物]上条当麻","[人物]冥土追魂","[人物]前方之风","[人物]后方之水","[人物]最后之作","[人物]木原数多","[人物]茵蒂克丝","[人物]风斩冰华"],"SEP-190930-C":["[人物]前方之风","[人物]后方之水","[人物]土御门元春","[人物]风斩冰华"],"DRM-191001-A":["[人物]冥土追魂","[人物]固法美伟","[人物]白井黑子","[人物]美山写影"],"BAT-191001-A":["[人物]一方通行","[人物]土御门元春","[人物]结标淡希","[人物]艾扎力"],"SEP-191001-A":[],"DRM-191002-A":["[人物]冥土追魂","[人物]固法美伟","[人物]白井黑子","[人物]美山写影"],"BAT-191002-A":["[人物]滨面仕上"],"DRM-191003-A":["[人物]初春饰利","[人物]白井黑子","[人物]美山写影"],"BAT-191003-A":["[人物]上条当麻","[人物]御坂美琴","[人物]御坂美铃","[人物]泷壶理后","[人物]滨面仕上","[人物]绢旗最爱","[人物]芙兰达·塞维伦","[人物]麦野沉利"],"DRM-191004-A":["[人物]佐天泪子","[人物]御坂美琴","[人物]滨面仕上","[人物]绢旗最爱"],"DRM-191005-A":["[人物]佐天泪子","[人物]初春饰利","[人物]弓箭猎虎","[人物]滨面仕上","[人物]芙兰达·塞维伦","[人物]麦野沉利"],"DRM-191005-B":["[人物]弓箭猎虎","[人物]誉望万化"],"BAT-191005-A":["[人物]亚雷斯塔·克劳利","[人物]佐天泪子","[人物]垣根帝督","[人物]弓箭猎虎","[人物]芙兰达·塞维伦","[人物]誉望万化"],"BAT-191006-A":["[人物]垣根帝督","[人物]弓箭猎虎","[人物]滨面仕上","[人物]砂皿致密","[人物]芙兰达·塞维伦","[人物]誉望万化"],"CWD-191006-A":["[人物]上条当麻","[人物]亲船最中","[人物]土御门元春","[人物]左方之地"],"CWD-191007-A":["[人物]上条当麻","[人物]土御门元春","[人物]左方之地"],"CWD-191007-B":["[人物]潮岸"],"BAT-191008-A":["[人物]一方通行","[人物]亲船最中","[人物]土御门元春","[人物]砂皿致密","[人物]艾扎力","[人物]誉望万化"],"CWD-191008-A":["[人物]后方之水","[人物]左方之地"],"BAT-191009-A":["[人物]佐天泪子","[人物]芙兰达·塞维伦"],"BAT-191009-B":["[人物]佐天泪子","[人物]芙兰达·塞维伦"],"BAT-191009-C":["[人物]一方通行","[人物]亲船最中","[人物]垣根帝督","[人物]狱彩海美","[人物]砂皿致密","[人物]索绮特","[人物]结标淡希","[人物]艾扎力","[人物]誉望万化","[人物]马场芳郎"],"BAT-191009-D":["[人物]垣根帝督","[人物]弓箭猎虎","[人物]泷壶理后","[人物]滨面仕上","[人物]砂皿致密","[人物]绢旗最爱","[人物]誉望万化","[人物]麦野沉利"],"BAT-191009-E":["[人物]垣根帝督","[人物]芙兰达·塞维伦"],"BAT-191009-F":["[人物]垣根帝督","[人物]芙兰达·塞维伦","[人物]麦野沉利"],"BAT-191009-G":["[人物]垣根帝督","[人物]泷壶理后","[人物]滨面仕上","[人物]芙兰达·塞维伦","[人物]麦野沉利"],"BAT-191009-H":["[人物]一方通行","[人物]亚雷斯塔·克劳利","[人物]冥土追魂","[人物]垣根帝督","[人物]最后之作","[人物]木原唯一","[人物]木原病理","[人物]狱彩海美","[人物]麦野沉利","[人物]黄泉川爱穗"],"DRM-191010-A":["[人物]初春饰利","[人物]御坂美琴","[人物]白井黑子"],"WAT-191010-A":["[人物]上条当麻","[人物]后方之水","[人物]左方之地"],"DRM-191011-A":["[人物]御坂美琴","[人物]操齿凉子","[人物]食蜂操祈"],"WAT-191011-A":["[人物]上条当麻","[人物]亚雷斯塔·克劳利","[人物]神裂火织","[人物]萝拉·斯图亚特&科隆尊"],"DRM-191012-A":["[人物]御坂美琴","[人物]操齿凉子","[人物]食蜂操祈"],"WAT-191012-A":["[人物]上条当麻","[人物]五和","[人物]后方之水","[人物]建宫斋字","[人物]茵蒂克丝"],"DRM-191013-A":["[人物]作乐木鸣羽","[人物]御坂美琴","[人物]操齿凉子","[人物]清清太郎丸","[人物]药丸医月","[人物]食蜂操祈","[人物]饭栖莉泽"],"WAT-191013-A":["[人物]上条当麻","[人物]后方之水","[人物]神裂火织"],"GEM-191014-A":["[人物]冥土追魂","[人物]罗伯特·卡崔","[人物]贝积继敏"],"HAL-191014-A":["[人物]前方之风","[人物]右方之火","[人物]后方之水"],"GEM-191015-A":["[人物]御坂美琴","[人物]贝积继敏"],"HAL-191015-A":["[人物]上条当麻","[人物]神裂火织","[人物]茵蒂克丝"],"HAL-191016-A":["[人物]上条当麻","[人物]后方之水","[人物]神裂火织","[人物]茵蒂克丝","[人物]萝拉·斯图亚特&科隆尊"],"GEM-191016-A":["[人物]削板军霸","[人物]欧雷尔斯"],"HAL-191016-B":["[人物]上条当麻","[人物]史提尔·马格努斯","[人物]右方之火","[人物]后方之水","[人物]神裂火织","[人物]茵蒂克丝"],"ESC-191017-A":["[人物]泷壶理后","[人物]滨面仕上","[人物]绢旗最爱"],"ESC-191017-B":["[人物]一方通行","[人物]亲船最中","[人物]土御门元春","[人物]滨面仕上","[人物]潮岸","[人物]结标淡希","[人物]艾扎力","[人物]麦野沉利"],"ESC-191018-A":["[人物]泷壶理后","[人物]滨面仕上","[人物]绢旗最爱","[人物]麦野沉利"],"ESC-191018-B":["[人物]一方通行","[人物]亲船最中","[人物]土御门元春","[人物]妥琪特莉","[人物]提克帕托","[人物]最后之作","[人物]潮岸","[人物]爱华斯","[人物]结标淡希","[人物]艾扎力","[人物]黄泉川爱穗"],"WWT-191019-A":[],"WWT-191020-A":["[人物]史提尔·马格努斯","[人物]右方之火","[人物]神裂火织","[人物]茵蒂克丝","[人物]萝拉·斯图亚特&科隆尊"],"WWT-191020-B":[],"WWT-191021-A":["[人物]一方通行","[人物]上条当麻","[人物]御坂美琴","[人物]最后之作","[人物]番外个体"],"WWT-191022-A":["[人物]后方之水","[人物]泷壶理后","[人物]滨面仕上"],"WWT-191023-A":["[人物]上条当麻","[人物]前方之风","[人物]右方之火","[人物]托尔","[人物]瓦希莉莎","[人物]莎夏·克洛伊洁芙"],"WWT-191024-A":["[人物]上条当麻","[人物]前方之风","[人物]加百列","[人物]右方之火","[人物]莎夏·克洛伊洁芙"],"WWT-191025-A":["[人物]加百列","[人物]右方之火","[人物]托尔","[人物]莎夏·克洛伊洁芙"],"WWT-191025-B":["[人物]上条当麻","[人物]加百列","[人物]御坂美琴"],"WWT-191026-A":["[人物]泷壶理后","[人物]滨面仕上","[人物]麦野沉利"],"WWT-191026-B":["[人物]上条当麻","[人物]加百列","[人物]御坂10032号","[人物]御坂美琴"],"WWT-191027-A":["[人物]右方之火","[人物]托尔","[人物]瓦希莉莎","[人物]萝拉·斯图亚特&科隆尊"],"WWT-191028-A":["[人物]上条当麻","[人物]加百列","[人物]右方之火","[人物]莎夏·克洛伊洁芙"],"WWT-191028-B":["[人物]一方通行","[人物]上条当麻","[人物]加百列","[人物]右方之火","[人物]后方之水","[人物]泷壶理后","[人物]滨面仕上","[人物]爱华斯","[人物]莎夏·克洛伊洁芙","[人物]风斩冰华"],"WWT-191029-A":["[人物]上条当麻","[人物]加百列","[人物]右方之火","[人物]茵蒂克丝"],"WWT-191029-B":[],"WWT-191030-A":["[人物]上条当麻","[人物]亚雷斯塔·克劳利","[人物]右方之火","[人物]御坂10032号","[人物]御坂美琴","[人物]欧雷尔斯","[人物]席薇娅"],"WWT-191030-B":["[人物]一方通行","[人物]后方之水","[人物]最后之作","[人物]爱华斯","[人物]番外个体"],"WWT-191030-C":["[人物]瓦希莉莎"],"NEW-191031-A":["[人物]一方通行","[人物]滨面仕上","[人物]芙蕾梅亚·塞维伦","[人物]黑夜海鸟"],"ESC-191031-A":["[人物]一方通行","[人物]最后之作","[人物]泷壶理后","[人物]滨面仕上","[人物]番外个体","[人物]绢旗最爱","[人物]麦野沉利","[人物]黄泉川爱穗"],"NEW-191031-B":["[人物]上条当麻","[人物]蕾薇妮雅·柏德蔚"],"NEW-191101-A":["[人物]服部半藏","[人物]滨面仕上","[人物]芙蕾梅亚·塞维伦","[人物]绢旗最爱","[人物]麦野沉利"],"NEW-191101-B":["[人物]芙兰达·塞维伦"],"NEW-191102-A":["[人物]一方通行","[人物]最后之作","[人物]服部半藏","[人物]滨面仕上","[人物]番外个体","[人物]绢旗最爱","[人物]芙蕾梅亚·塞维伦","[人物]麦野沉利","[人物]黄泉川爱穗"],"NEW-191103-A":["[人物]一方通行","[人物]服部半藏","[人物]滨面仕上","[人物]番外个体","[人物]芙蕾梅亚·塞维伦","[人物]银色十字","[人物]黑夜海鸟"],"NEW-191103-B":["[人物]一方通行","[人物]服部半藏","[人物]滨面仕上","[人物]芙蕾梅亚·塞维伦","[人物]银色十字","[人物]黑夜海鸟"],"NEW-191104-A":["[人物]一方通行","[人物]服部半藏","[人物]滨面仕上","[人物]芙蕾梅亚·塞维伦","[人物]银色十字","[人物]黑夜海鸟"],"NEW-191105-A":["[人物]一方通行","[人物]上条当麻","[人物]服部半藏","[人物]滨面仕上","[人物]绢旗最爱","[人物]芙蕾梅亚·塞维伦","[人物]银色十字","[人物]黑夜海鸟"],"NEW-191105-B":["[人物]一方通行","[人物]上条当麻","[人物]滨面仕上","[人物]芙蕾梅亚·塞维伦","[人物]蕾薇妮雅·柏德蔚"],"RAD-191106-A":["[人物]一方通行","[人物]上条当麻","[人物]初春饰利","[人物]御坂美琴","[人物]滨面仕上","[人物]芙蕾梅亚·塞维伦","[人物]茵蒂克丝","[人物]蕾薇妮雅·柏德蔚"],"RAD-191106-B":["[人物]一方通行","[人物]上条当麻","[人物]滨面仕上","[人物]蕾薇妮雅·柏德蔚"],"RAD-191107-A":["[人物]上条当麻","[人物]泷壶理后","[人物]滨面仕上","[人物]绢旗最爱","[人物]芙蕾梅亚·塞维伦","[人物]麦野沉利"],"RAD-191107-B":["[人物]滨面仕上","[人物]麦野沉利","[人物]芙蕾梅亚·塞维伦"],"RAD-191107-C":["[人物]一方通行","[人物]上条当麻","[人物]土御门元春","[人物]滨面仕上","[人物]蕾薇妮雅·柏德蔚","[人物]派翠西亚·柏德蔚"],"RAD-191108-A":["[人物]一方通行","[人物]上条当麻","[人物]五和","[人物]御坂美琴","[人物]滨面仕上","[人物]神裂火织","[人物]蕾薇妮雅·柏德蔚","[人物]雅妮丝·桑提斯"],"HAW-191109-A":["[人物]上条当麻","[人物]奥蕾·布鲁雪克","[人物]灰姑娘","[人物]罗伯特·卡崔","[人物]莎洛妮亚·A·以黎维卡","[人物]蕾薇妮雅·柏德蔚"],"HAW-191110-A":["[人物]一方通行","[人物]上条当麻","[人物]御坂美琴","[人物]滨面仕上","[人物]灰姑娘","[人物]番外个体","[人物]罗伯特·卡崔","[人物]莎洛妮亚·A·以黎维卡","[人物]蕾薇妮雅·柏德蔚"],"HAW-191110-B":["[人物]一方通行","[人物]上条当麻","[人物]奥蕾·布鲁雪克","[人物]御坂美琴","[人物]滨面仕上","[人物]玛丽安·斯琳格奈亚","[人物]投掷之锤","[人物]番外个体","[人物]罗伯特·卡崔","[人物]莎洛妮亚·A·以黎维卡","[人物]蕾薇妮雅·柏德蔚"],"HAW-191111-A":["[人物]灰姑娘","[人物]玛丽安·斯琳格奈亚","[人物]投掷之锤","[人物]蕾薇妮雅·柏德蔚"],"HAW-191111-B":["[人物]一方通行","[人物]上条当麻","[人物]奥蕾·布鲁雪克","[人物]御坂美琴","[人物]滨面仕上","[人物]番外个体","[人物]罗伯特·卡崔","[人物]莎洛妮亚·A·以黎维卡","[人物]蕾薇妮雅·柏德蔚"],"BAG-191112-A":["[人物]上条当麻","[人物]乌特迦洛奇","[人物]木原加群","[人物]木原病理","[人物]玛丽安·斯琳格奈亚","[人物]投掷之锤","[人物]蕾薇妮雅·柏德蔚"],"BAG-191113-A":["[人物]上条当麻","[人物]云川鞠亚","[人物]木原加群","[人物]木原圆周","[人物]木原病理","[人物]玛丽安·斯琳格奈亚","[人物]近江手裏"],"BAG-191113-B":["[人物]上条当麻","[人物]乌特迦洛奇","[人物]云川鞠亚","[人物]木原乱数","[人物]木原圆周","[人物]木原病理","[人物]莎芙莉·欧朋戴兹","[人物]近江手裏"],"BAG-191114-A":["[人物]上条当麻","[人物]云川鞠亚","[人物]木原加群","[人物]木原圆周","[人物]木原病理","[人物]玛丽安·斯琳格奈亚","[人物]莎芙莉·欧朋戴兹","[人物]近江手裏"],"BAG-191114-B":["[人物]上条当麻","[人物]云川鞠亚","[人物]右方之火","[人物]木原加群","[人物]木原唯一","[人物]欧提努斯","[人物]欧雷尔斯","[人物]滨面仕上","[人物]灰姑娘","[人物]玛丽安·斯琳格奈亚"],"ICH-191115-A":["[人物]上条当麻","[人物]滨面仕上","[人物]灰姑娘","[人物]玛丽安·斯琳格奈亚","[人物]麦野沉利"],"ICH-191115-B":["[人物]最后之作","[人物]泷壶理后","[人物]滨面仕上","[人物]芙罗兰·克洛伊杜尼","[人物]芙蕾梅亚·塞维伦"],"ICH-191115-C":["[人物]上条当麻","[人物]吹寄制理","[人物]土御门元春","[人物]御坂美琴","[人物]托尔","[人物]月咏小萌","[人物]木原加群","[人物]欧提努斯","[人物]欧雷尔斯","[人物]玛丽安·斯琳格奈亚","[人物]投掷之锤","[人物]芙罗兰·克洛伊杜尼","[人物]蓝发耳环"],"ICH-191116-A":["[人物]上条当麻","[人物]垣根帝督","[人物]御坂美琴","[人物]托尔","[人物]最后之作","[人物]泷壶理后","[人物]滨面仕上","[人物]灰姑娘","[人物]独角仙05","[人物]芙罗兰·克洛伊杜尼","[人物]芙蕾梅亚·塞维伦","[人物]芳川桔梗","[人物]蕾薇妮雅·柏德蔚"],"ICH-191116-B":["[人物]托尔","[人物]欧提努斯","[人物]欧雷尔斯","[人物]玛丽安·斯琳格奈亚","[人物]投掷之锤","[人物]芙罗兰·克洛伊杜尼"],"ICH-191116-C":["[人物]一方通行","[人物]上条当麻","[人物]亚雷斯塔·克劳利","[人物]垣根帝督","[人物]御坂美琴","[人物]托尔","[人物]最后之作","[人物]木原唯一","[人物]欧提努斯","[人物]泷壶理后","[人物]滨面仕上","[人物]灰姑娘","[人物]独角仙05","[人物]玛丽安·斯琳格奈亚","[人物]芙罗兰·克洛伊杜尼","[人物]芙蕾梅亚·塞维伦","[人物]芳川桔梗","[人物]蕾薇妮雅·柏德蔚","[人物]麦野沉利"],"ICH-191117-A":["[人物]后方之水","[人物]垣根帝督","[人物]托尔","[人物]木原加群","[人物]欧提努斯","[人物]欧雷尔斯","[人物]玛丽安·斯琳格奈亚","[人物]投掷之锤","[人物]罗伯特·卡崔"],"ICH-191117-B":["[人物]一方通行","[人物]上条当麻","[人物]垣根帝督","[人物]御坂网络整体意识","[人物]托尔","[人物]最后之作","[人物]欧提努斯","[人物]爱华斯","[人物]茵蒂克丝","[人物]蕾薇妮雅·柏德蔚","[人物]黄泉川爱穗"],"OTH-191118-A":["[人物]上条当麻","[人物]云川鞠亚","[人物]垣根帝督","[人物]御坂美琴","[人物]木原加群","[人物]欧提努斯","[人物]玛丽安·斯琳格奈亚","[人物]罗伯特·卡崔","[人物]芙蕾雅","[人物]茵蒂克丝","[人物]蕾薇妮雅·柏德蔚"],"OTH-191118-B":["[人物]上条当麻","[人物]云川鞠亚","[人物]右方之火","[人物]御坂美琴","[人物]托尔","[人物]木原加群","[人物]欧提努斯","[人物]欧雷尔斯","[人物]茵蒂克丝","[人物]蕾薇妮雅·柏德蔚"],"OTH-191118-C":["[人物]欧提努斯"],"OTH-191119-A":["[人物]一方通行","[人物]上条当麻","[人物]云川鞠亚","[人物]史提尔·马格努斯","[人物]右方之火","[人物]吹寄制理","[人物]御坂网络整体意识","[人物]御坂美琴","[人物]木原加群","[人物]欧提努斯","[人物]欧雷尔斯","[人物]神裂火织","[人物]茵蒂克丝","[人物]蓝发耳环","[人物]蕾薇妮雅·柏德蔚","[人物]月咏小萌"],"OTH-191119-B":["[人物]上条当麻","[人物]右方之火","[人物]欧提努斯","[人物]茵蒂克丝"],"OTH-191119-C":["[人物]一方通行","[人物]上条当麻","[人物]御坂网络整体意识","[人物]御坂美琴","[人物]木原唯一","[人物]欧提努斯","[人物]瓦希莉莎","[人物]罗伯特·卡崔","[人物]茵蒂克丝","[人物]莎夏·克洛伊洁芙","[人物]蕾薇妮雅·柏德蔚","[人物]雅妮丝·桑提斯"],"OTH-191120-A":["[人物]上条当麻","[人物]后方之水","[人物]御坂美琴","[人物]托尔","[人物]欧提努斯","[人物]欧雷尔斯","[人物]玛丽安·斯琳格奈亚","[人物]投掷之锤","[人物]神裂火织","[人物]罗伯特·卡崔","[人物]茵蒂克丝","[人物]蕾薇妮雅·柏德蔚"],"OTH-191120-B":["[人物]上条当麻","[人物]亚雷斯塔·克劳利","[人物]僧正","[人物]欧提努斯"],"OTH-191121-A":["[人物]上条当麻","[人物]利普","[人物]土御门舞夏","[人物]御坂美琴","[人物]欧提努斯","[人物]白井黑子","[人物]茵蒂克丝","[人物]风斩冰华"],"MEN-191122-A":["[人物]光泽惠味","[人物]黑夜海鸟"],"OTH-191122-A":["[人物]上条当麻"],"HRS-191123-A":["[人物]芙蕾梅亚·塞维伦","[人物]药味久子"],"HRS-191123-B":["[人物]上条当麻","[人物]云川芹亚","[人物]土御门元春","[人物]土御门舞夏","[人物]恋查","[人物]芙蕾梅亚·塞维伦","[人物]茵蒂克丝","[人物]药味久子","[人物]贝积继敏","[人物]食蜂操祈"],"HRS-191124-A":["[人物]上条当麻","[人物]恋查","[人物]滨面仕上","[人物]独角仙05","[人物]绢旗最爱","[人物]芙蕾梅亚·塞维伦","[人物]药味久子","[人物]黑夜海鸟"],"HRS-191124-B":["[人物]一方通行","[人物]上条当麻","[人物]恋查","[人物]泷壶理后","[人物]滨面仕上","[人物]独角仙05","[人物]绢旗最爱","[人物]芙罗兰·克洛伊杜尼","[人物]芙蕾梅亚·塞维伦","[人物]药味久子","[人物]麦野沉利"],"RES-191125-B":["[人物]上条当麻","[人物]云川鞠亚","[人物]土御门舞夏","[人物]御坂10032号","[人物]御坂美琴","[人物]欧提努斯","[人物]茵蒂克丝"],"RES-191125-A":["[人物]上条当麻","[人物]欧提努斯","[人物]瑟廷德丝"],"RES-191126-A":["[人物]一方通行","[人物]上条当麻","[人物]御坂网络整体意识","[人物]托尔","[人物]最后之作","[人物]木原加群","[人物]欧提努斯","[人物]瑟廷德丝","[人物]茵蒂克丝","[人物]蕾薇妮雅·柏德蔚"],"RES-191126-B":["[人物]欧提努斯","[人物]瑟廷德丝","[人物]芙兰达·塞维伦"],"RES-191127-A":["[人物]一方通行","[人物]上条当麻","[人物]初春饰利","[人物]御坂10032号","[人物]御坂美琴","[人物]托尔","[人物]月咏小萌","[人物]欧提努斯","[人物]牧上小牧","[人物]瑟廷德丝","[人物]白井黑子","[人物]绢旗最爱","[人物]茵蒂克丝","[人物]蓝发耳环","[人物]蕾薇妮雅·柏德蔚","[人物]食蜂操祈","[人物]麦野沉利"],"RES-191127-B":["[人物]泷壶理后","[人物]滨面仕上","[人物]绢旗最爱","[人物]芙兰达·塞维伦","[人物]芙蕾梅亚·塞维伦","[人物]麦野沉利"],"RES-191128-A":["[人物]上条当麻","[人物]御坂美琴","[人物]托尔","[人物]蕾薇妮雅·柏德蔚","[人物]都市死神"],"RES-191129-A":["[人物]上条当麻","[人物]托尔","[人物]木原加群","[人物]瑟廷德丝","[人物]都市死神","[人物]蕾薇妮雅·柏德蔚"],"RES-191129-B":["[人物]佐天泪子","[人物]芙兰达·塞维伦","[人物]麦野沉利"],"MON-191130-A":["[人物]亚雷斯塔·克劳利","[人物]僧正","[人物]奈芙蒂斯","[人物]娘娘"],"RES-191130-A":["[人物]上条当麻","[人物]瑟廷德丝","[人物]都市死神"],"MON-191201-A":["[人物]上条当麻","[人物]亚雷斯塔·克劳利","[人物]僧正","[人物]奈芙蒂斯","[人物]娘娘","[人物]木原脑干"],"GER-191201-A":["[人物]上条当麻","[人物]加纳神华","[人物]圣日耳曼","[人物]欧提努斯","[人物]泷壶理后","[人物]滨面仕上","[人物]绢旗最爱","[人物]芙兰达·塞维伦","[人物]茵蒂克丝","[人物]麦野沉利"],"GER-191201-B":["[人物]上条当麻","[人物]加纳神华","[人物]圣日耳曼","[人物]滨面仕上","[人物]芙兰达·塞维伦","[人物]麦野沉利"],"MON-191202-A":["[人物]上条当麻","[人物]吹寄制理","[人物]土御门元春","[人物]御坂美琴","[人物]蓝发耳环"],"KAM-191202-A":["[人物]上里翔流","[人物]乌丸府兰"],"KAM-191202-B":["[人物]派翠西亚·柏德蔚"],"MON-191203-A":["[人物]上条当麻","[人物]僧正","[人物]右方之火","[人物]奈芙蒂斯","[人物]娘娘","[人物]御坂美琴","[人物]木原脑干"],"KAM-191203-A":["[人物]上里翔流","[人物]亚雷斯塔·克劳利","[人物]僧正","[人物]奈芙蒂斯","[人物]娘娘","[人物]木原脑干"],"KAM-191204-A":["[人物]上条当麻","[人物]上里翔流","[人物]僧正","[人物]奈芙蒂斯","[人物]娘娘","[人物]有村绘恋","[人物]欧提努斯","[人物]田妻暮亚","[人物]茵蒂克丝","[人物]获冴","[人物]蕾薇妮雅·柏德蔚","[人物]派翠西亚·柏德蔚"],"KAM-191204-B":["[人物]上条当麻","[人物]奈芙蒂斯","[人物]欧提努斯","[人物]茵蒂克丝","[人物]蕾薇妮雅·柏德蔚","[人物]派翠西亚·柏德蔚"],"KAM-191205-A":["[人物]上里翔流","[人物]亚雷斯塔·克劳利","[人物]垣根帝督","[人物]木原唯一","[人物]木原脑干","[人物]派翠西亚·柏德蔚"],"KAM-191205-B":["[人物]上条当麻","[人物]上里翔流","[人物]冥土追魂","[人物]土御门元春","[人物]奈芙蒂斯","[人物]欧提努斯","[人物]田妻暮亚","[人物]茵蒂克丝","[人物]获冴","[人物]蕾薇妮雅·柏德蔚","[人物]派翠西亚·柏德蔚"],"KAM-191206-A":["[人物]一方通行","[人物]上条当麻","[人物]上里翔流","[人物]乌丸府兰","[人物]僧正","[人物]化生院明日香","[人物]去鸣","[人物]圣日耳曼","[人物]御坂美琴","[人物]最后之作","[人物]有村绘恋","[人物]木原唯一","[人物]木原圆周","[人物]木原脑干","[人物]泷壶理后","[人物]滨面仕上","[人物]田妻暮亚","[人物]获冴"],"KAM-191206-B":["[人物]一方通行","[人物]上条当麻","[人物]上里翔流","[人物]化生院明日香","[人物]去鸣","[人物]圣日耳曼","[人物]御坂美琴","[人物]木原唯一","[人物]秋川未绘","[人物]蓝发耳环"],"HOT-191207-A":["[人物]上条当麻","[人物]上里翔流","[人物]乌丸府兰","[人物]亚雷斯塔·克劳利","[人物]去鸣","[人物]圣日耳曼","[人物]御坂美琴","[人物]木原唯一","[人物]木原脑干"],"HOT-191207-B":["[人物]上条当麻","[人物]吹寄制理","[人物]御坂美琴","[人物]欧提努斯","[人物]茵蒂克丝","[人物]蓝发耳环"],"RET-191208-A":["[人物]上条当麻","[人物]上里翔流","[人物]奈芙蒂斯","[人物]娘娘","[人物]木原唯一"],"HOT-191208-A":["[人物]上条当麻","[人物]上里翔流","[人物]乌丸府兰","[人物]御坂美琴","[人物]木原唯一","[人物]白井黑子","[人物]食蜂操祈"],"RET-191209-A":["[人物]上条当麻","[人物]上里翔流","[人物]丰山琉华","[人物]乌丸府兰","[人物]亚雷斯塔·克劳利","[人物]冥土追魂","[人物]去鸣","[人物]土御门元春","[人物]御坂美琴","[人物]木原唯一","[人物]木原脑干","[人物]欧提努斯","[人物]茵蒂克丝"],"RET-191210-A":["[人物]上条当麻","[人物]上里翔流","[人物]丰山琉华","[人物]乌丸府兰","[人物]冥土追魂","[人物]奈芙蒂斯","[人物]娘娘","[人物]木原唯一","[人物]欧提努斯","[人物]茵蒂克丝","[人物]派翠西亚·柏德蔚"],"HOT-191210-A":[],"ALE-191210-A":["[人物]乌丸府兰","[人物]亚雷斯塔·克劳利","[人物]土御门元春","[人物]土御门舞夏"],"ALE-191211-A":["[人物]上条当麻","[人物]乌丸府兰","[人物]亚雷斯塔·克劳利","[人物]土御门元春","[人物]土御门舞夏","[人物]欧提努斯"],"ALE-191211-B":["[人物]上条当麻","[人物]乌丸府兰","[人物]亚雷斯塔·克劳利","[人物]冥土追魂","[人物]土御门元春","[人物]土御门舞夏","[人物]塞缪尔·利德尔·麦格雷戈·马瑟斯","[人物]威廉·韦恩·维斯考特","[人物]欧提努斯","[人物]爱华斯","[人物]米娜·马瑟斯","[人物]茵蒂克丝","[人物]莉莉丝"],"CRO-191212-A":["[人物]上条当麻","[人物]乌丸府兰","[人物]亚雷斯塔·克劳利","[人物]土御门元春","[人物]土御门舞夏","[人物]塞缪尔·利德尔·麦格雷戈·马瑟斯","[人物]欧提努斯","[人物]爱华斯","[人物]米娜·马瑟斯","[人物]茵蒂克丝","[人物]萝拉·斯图亚特&科隆尊"],"ALE-191212-A":["[人物]上条当麻","[人物]乌丸府兰","[人物]亚雷斯塔·克劳利","[人物]土御门元春","[人物]土御门舞夏","[人物]欧提努斯","[人物]爱华斯","[人物]米娜·马瑟斯","[人物]茵蒂克丝","[人物]莉莉丝"],"ALE-191212-B":["[人物]上条当麻","[人物]御坂美琴","[人物]食蜂操祈"],"CRO-191213-A":["[人物]上条当麻","[人物]乌丸府兰","[人物]亚雷斯塔·克劳利","[人物]土御门元春","[人物]土御门舞夏","[人物]欧提努斯","[人物]爱华斯","[人物]米娜·马瑟斯","[人物]茵蒂克丝","[人物]莉莉丝","[人物]萝拉·斯图亚特&科隆尊"],"ARM-191213-A":["[人物]滨面仕上"],"CRO-191214-A":["[人物]一方通行","[人物]上条当麻","[人物]亚雷斯塔·克劳利","[人物]滨面仕上","[人物]爱华斯","[人物]米娜·马瑟斯","[人物]茵蒂克丝","[人物]萝拉·斯图亚特&科隆尊"],"CRO-191214-B":["[人物]一方通行","[人物]土御门元春","[人物]土御门舞夏","[人物]最后之作","[人物]泷壶理后","[人物]滨面仕上","[人物]番外个体","[人物]米娜·马瑟斯","[人物]绢旗最爱","[人物]芙蕾梅亚·塞维伦","[人物]芳川桔梗","[人物]莉莉丝","[人物]麦野沉利"],"ARM-191214-A":["[人物]上条当麻","[人物]乌丸府兰","[人物]亚雷斯塔·克劳利","[人物]泷壶理后","[人物]滨面仕上","[人物]莉莉丝"],"CRO-191215-A":["[人物]亚雷斯塔·克劳利","[人物]泷壶理后","[人物]滨面仕上","[人物]雅妮丝·桑提斯"],"CRO-191215-B":["[人物]一方通行","[人物]上条当麻","[人物]乌丸府兰","[人物]亚雷斯塔·克劳利","[人物]欧提努斯","[人物]泷壶理后","[人物]滨面仕上","[人物]茵蒂克丝","[人物]萝拉·斯图亚特&科隆尊"],"CRO-191216-A":["[人物]上条当麻","[人物]亚雷斯塔·克劳利","[人物]泷壶理后","[人物]滨面仕上","[人物]雅妮丝·桑提斯"],"CRO-191216-B":["[人物]上条当麻","[人物]亚雷斯塔·克劳利","[人物]史提尔·马格努斯","[人物]奥索拉·阿奎纳","[人物]欧提努斯","[人物]茵蒂克丝"],"CRO-191216-C":["[人物]一方通行","[人物]上条当麻","[人物]乌丸府兰","[人物]亚雷斯塔·克劳利","[人物]欧提努斯","[人物]神裂火织","[人物]茵蒂克丝","[人物]逆源质拼图545"],"CRO-191217-A":["[人物]亚雷斯塔·克劳利","[人物]奈芙蒂斯","[人物]奥索拉·阿奎纳","[人物]娘娘","[人物]泷壶理后","[人物]滨面仕上"],"CRO-191217-B":["[人物]上条当麻","[人物]乌丸府兰","[人物]亚雷斯塔·克劳利","[人物]奥索拉·阿奎纳","[人物]欧提努斯","[人物]茵蒂克丝"],"CRO-191217-C":["[人物]上条当麻","[人物]御坂美琴","[人物]食蜂操祈"],"CRO-191217-D":["[人物]一方通行","[人物]逆源质拼图545"],"GOL-191218-A":["[人物]一方通行","[人物]上条当麻","[人物]乌丸府兰","[人物]亚雷斯塔·克劳利","[人物]塞缪尔·利德尔·麦格雷戈·马瑟斯","[人物]奥索拉·阿奎纳","[人物]欧提努斯","[人物]茵蒂克丝","[人物]萝拉·斯图亚特&科隆尊","[人物]逆源质拼图545","[人物]御坂美琴","[人物]食蜂操祈"],"GOL-191218-B":["[人物]亚雷斯塔·克劳利","[人物]泷壶理后","[人物]滨面仕上","[人物]迪翁·福春"],"DEM-191219-A":["[人物]上条当麻","[人物]乌丸府兰","[人物]亚雷斯塔·克劳利","[人物]茵蒂克丝","[人物]萝拉·斯图亚特&科隆尊"],"GOL-191219-A":["[人物]一方通行","[人物]上条当麻","[人物]亚雷斯塔·克劳利","[人物]塞缪尔·利德尔·麦格雷戈·马瑟斯","[人物]御坂美琴","[人物]欧提努斯","[人物]萝拉·斯图亚特&科隆尊","[人物]逆源质拼图545","[人物]食蜂操祈"],"DEM-191219-B":["[人物]亚雷斯塔·克劳利","[人物]冥土追魂","[人物]塞缪尔·利德尔·麦格雷戈·马瑟斯","[人物]木原脑干","[人物]米娜·马瑟斯","[人物]莉莉丝","[人物]萝拉·斯图亚特&科隆尊"],"DEM-191219-C":["[人物]上条当麻","[人物]亚雷斯塔·克劳利","[人物]泷壶理后","[人物]滨面仕上","[人物]迪翁·福春"],"DEM-191220-A":["[人物]滨面仕上","[人物]萝拉·斯图亚特&科隆尊","[人物]迪翁·福春"],"DEM-191220-B":["[人物]上条当麻","[人物]乌丸府兰","[人物]亚雷斯塔·克劳利","[人物]冥土追魂","[人物]木原脑干","[人物]欧提努斯","[人物]泷壶理后","[人物]爱华斯","[人物]米娜·马瑟斯","[人物]茵蒂克丝","[人物]莉莉丝","[人物]萝拉·斯图亚特&科隆尊","[人物]食蜂操祈"],"DEM-191221-A":["[人物]泷壶理后","[人物]滨面仕上","[人物]萝拉·斯图亚特&科隆尊","[人物]迪翁·福春"],"DEM-191221-B":["[人物]一方通行","[人物]上条当麻","[人物]亚雷斯塔·克劳利","[人物]御坂美琴","[人物]滨面仕上","[人物]莉莉丝","[人物]萝拉·斯图亚特&科隆尊","[人物]迪翁·福春","[人物]逆源质拼图545"],"DIV-191221-A":["[人物]上条当麻","[人物]亚雷斯塔·克劳利","[人物]冥土追魂","[人物]木原脑干","[人物]米娜·马瑟斯","[人物]莉莉丝","[人物]萝拉·斯图亚特&科隆尊"],"DEM-191221-C":["[人物]一方通行","[人物]亚雷斯塔·克劳利","[人物]萝拉·斯图亚特&科隆尊"],"DIV-191222-A":["[人物]一方通行","[人物]上条当麻","[人物]御坂美琴","[人物]欧提努斯","[人物]泷壶理后","[人物]滨面仕上","[人物]神净讨魔","[人物]茵蒂克丝","[人物]萝拉·斯图亚特&科隆尊","[人物]迪翁·福春","[人物]逆源质拼图545","[人物]食蜂操祈"],"DIV-191222-B":["[人物]御坂美琴","[人物]神净讨魔","[人物]食蜂操祈"],"DIV-191223-A":["[人物]一方通行","[人物]上条当麻","[人物]史提尔·马格努斯","[人物]欧提努斯","[人物]泷壶理后","[人物]滨面仕上","[人物]神净讨魔","[人物]神裂火织","[人物]茵蒂克丝","[人物]迪翁·福春","[人物]逆源质拼图545","[人物]食蜂操祈"],"DIV-191223-B":["[人物]上条当麻","[人物]神净讨魔"],"DIV-191223-C":["[人物]一方通行","[人物]上条当麻","[人物]冥土追魂","[人物]御坂美琴","[人物]木原脑干","[人物]欧提努斯","[人物]米娜·马瑟斯","[人物]茵蒂克丝","[人物]莉莉丝","[人物]迪翁·福春","[人物]逆源质拼图545","[人物]食蜂操祈","[人物]滨面仕上","[人物]泷壶理后"]});
const EVENT_CAST_NAME_OVERRIDES=Object.freeze({"WAT-191011-A":["上条当麻","亚雷斯塔·克劳利","神裂火织","萝拉·斯图亚特"],"HAL-191016-A":["上条当麻","后方之水","神裂火织","茵蒂克丝","萝拉·斯图亚特"],"WWT-191020-A":["史提尔·马格努斯","右方之火","神裂火织","茵蒂克丝","萝拉·斯图亚特"],"WWT-191027-A":["右方之火","托尔","瓦希莉莎","萝拉·斯图亚特"],"CRO-191212-A":["上条当麻","乌丸府兰","亚雷斯塔·克劳利","土御门元春","土御门舞夏","塞缪尔·利德尔·麦格雷戈·马瑟斯","欧提努斯","爱华斯","米娜·马瑟斯","茵蒂克丝","萝拉·斯图亚特","科隆尊"],"CRO-191213-A":["上条当麻","乌丸府兰","亚雷斯塔·克劳利","土御门元春","土御门舞夏","欧提努斯","爱华斯","米娜·马瑟斯","茵蒂克丝","莉莉丝","科隆尊"],"CRO-191214-A":["一方通行","上条当麻","亚雷斯塔·克劳利","滨面仕上","爱华斯","米娜·马瑟斯","茵蒂克丝","科隆尊"],"CRO-191215-B":["一方通行","上条当麻","乌丸府兰","亚雷斯塔·克劳利","欧提努斯","泷壶理后","滨面仕上","茵蒂克丝","萝拉·斯图亚特","科隆尊"],"GOL-191218-A":["一方通行","上条当麻","乌丸府兰","亚雷斯塔·克劳利","塞缪尔·利德尔·麦格雷戈·马瑟斯","奥索拉·阿奎纳","欧提努斯","茵蒂克丝","萝拉·斯图亚特","科隆尊","逆源质拼图545","御坂美琴","食蜂操祈"],"DEM-191219-A":["上条当麻","乌丸府兰","亚雷斯塔·克劳利","茵蒂克丝","萝拉·斯图亚特","科隆尊"],"GOL-191219-A":["一方通行","上条当麻","亚雷斯塔·克劳利","塞缪尔·利德尔·麦格雷戈·马瑟斯","御坂美琴","欧提努斯","萝拉·斯图亚特","科隆尊","逆源质拼图545","食蜂操祈"],"DEM-191219-B":["亚雷斯塔·克劳利","冥土追魂","塞缪尔·利德尔·麦格雷戈·马瑟斯","木原脑干","米娜·马瑟斯","莉莉丝","科隆尊"],"DEM-191220-A":["滨面仕上","科隆尊","迪翁·福春"],"DEM-191220-B":["上条当麻","乌丸府兰","亚雷斯塔·克劳利","冥土追魂","木原脑干","欧提努斯","泷壶理后","爱华斯","米娜·马瑟斯","茵蒂克丝","莉莉丝","科隆尊","食蜂操祈"],"DEM-191221-A":["泷壶理后","滨面仕上","科隆尊","迪翁·福春"],"DEM-191221-B":["一方通行","上条当麻","亚雷斯塔·克劳利","御坂美琴","滨面仕上","莉莉丝","科隆尊","迪翁·福春","逆源质拼图545"],"DIV-191221-A":["上条当麻","亚雷斯塔·克劳利","冥土追魂","木原脑干","米娜·马瑟斯","莉莉丝","科隆尊"],"DEM-191221-C":["一方通行","亚雷斯塔·克劳利","科隆尊"],"DIV-191222-A":["一方通行","上条当麻","御坂美琴","欧提努斯","泷壶理后","滨面仕上","神净讨魔","茵蒂克丝","科隆尊","迪翁·福春","逆源质拼图545","食蜂操祈"]});
const EVENT_CAST_NAMES=Object.freeze(Object.fromEntries(Object.entries(EVENT_CAST).map(([id,labels])=>[id,EVENT_CAST_NAME_OVERRIDES[id]??labels.map(label=>label.slice(4))])));
let lastSelectionFlags=null,lastSelectionKey='',lastSelection=null;
function windowSelection(s){
 const flags=eventFlags(s),lines=s?.篇章管理?.篇章??{};
 const key=JSON.stringify([s?.时空?.日期,s?.篇章管理?.焦点篇章,s?.篇章管理?.焦点模式,Object.entries(lines).map(([k,l])=>[k,l?.中止,l?.状态])]);
 if(flags!==lastSelectionFlags||key!==lastSelectionKey||!lastSelection){
  const result=selectReferenceWindow(s,flags,timeline,EVENT_CAST,PRE_EVENTS,chapterStates(s));
  for(const k of ['pending','completed','chapters','main','days','labels','castByChapter'])Object.freeze(result[k]);
  for(const v of Object.values(result.castByChapter))Object.freeze(v);
  lastSelection=Object.freeze(result);lastSelectionKey=key;lastSelectionFlags=flags;
 }
 return lastSelection;
}
function castNames(s){
 if(!validator.safeParse(s).success)return [];
 const {blocked}=eventFlags(s);
 return [...new Set(Object.keys(windowSelection(s).pending).flatMap(id=>EVENT_CAST_NAMES[id]??[]).filter(Boolean))].filter(name=>name!=='鸣护艾丽莎'||!blocked['END-160101-B']);
}
const PROSE_RULES=Object.freeze({'[mvu_plot][规则]对白美化':'speakerAvatars','[mvu_plot][规则]技能美化':'abilityBeautify','[mvu_plot][规则]剧情模式':'storyMode','[mvu_plot][规则]沙盒模式':'sandboxMode'});
const proseSettings=()=>{try{const r=getVariables({type:'chat'})?.['MoJin建档'];const ready=r?.ready===true, sandbox=ready&&r.narrativeMode==='sandbox';return {speakerAvatars:ready&&r.speakerAvatars===true,abilityBeautify:ready&&r.abilityBeautify===true,storyMode:ready&&!sandbox,sandboxMode:sandbox}}catch(_){return {speakerAvatars:false,abilityBeautify:false,storyMode:false,sandboxMode:false}}};
const proseKey=()=>JSON.stringify(proseSettings());
const prosePick=(x,options)=>{const label=windowLabel(x);return Object.hasOwn(PROSE_RULES,label)?options[PROSE_RULES[label]]===true:null;};
const windowLabel=x=>[x?.name,x?.comment].find(v=>typeof v==='string'&&/^\[(?:\d{6}|篇章[A-Z]{3}|变量|规则|mvu_plot)\]/.test(v))||'';
const windowOwned=rows=>rows.some(x=>windowLabel(x)==='[变量]变量列表'&&x.content?.includes(WINDOW_MARK));
const legacyWindow=rows=>rows.some(x=>windowLabel(x)==='[变量]变量列表'&&x.content?.includes(LEGACY_WINDOW_MARK));
const requiredProfiles=["[人物]菲布理","[人物]珍妮","[人物]派翠西亚·柏德蔚","[人物]投掷之锤","[人物]席薇娅"];
const fullWindowOwned=rows=>windowOwned(rows)&&Object.keys(PROSE_RULES).every(label=>rows.filter(x=>windowLabel(x)===label).length===1)&&requiredProfiles.every(label=>rows.some(x=>castLabel(x)===label));
function windowPick(rows,s){
 if(!validator.safeParse(s).success)throw Error('剧情日期无效');
 const selection=windowSelection(s),days=new Set(selection.days);
 return x=>{const k=/^\[(\d{6}|篇章[A-Z]{3})\]/.exec(windowLabel(x))?.[1];return !k?null:k.startsWith('篇章')?!!selection.chapters[k.slice(2)]:days.has(k)};
}
function windowKey(scope,book,s){const w=windowSelection(s);return JSON.stringify([scope,book,w.days,Object.keys(w.chapters).sort()]);}
const WINDOW_BOOK="魔禁宇宙 0.45.7";
// Inserted into each independent script. The plot controller also tracks
// start/cancel events and in-flight MVU updates when it is available.
function assertMaintenanceIdle(host, context) {
  const c = context();
  const body = host.document?.body;
  const generating = typeof c.isGenerating === 'function' ? c.isGenerating() : c.isGenerating;
  if (generating === true || body?.dataset?.generating === 'true' ||
      body?.classList?.contains('generating')) throw Error('正在生成，请结束后重试');
  const gate = host.__MJU_EVENT_STATE__?.operationGate;
  gate?.assertIdle?.();
  const variables = typeof Mvu !== 'undefined' ? Mvu : host.Mvu;
  if (variables?.isDuringExtraAnalysis?.() || gate?.variableUpdateBusy?.()) {
    throw Error('变量正在更新，请完成后重试');
  }
}
// Scheduled sync (including a reload after rollback) never changes a binding.
async function resolveWindowBook(guard) {
  if (!guard()) throw Error('聊天已切换，取消同步');
  const name = getCharWorldbookNames('current')?.primary;
  if (!name) throw Error('尚未绑定主世界书。可在建档时确认绑定，或在世界书管理中选择配套书。');
  const rows = await getWorldbook(name);
  if (!Array.isArray(rows) || !fullWindowOwned(rows))
    throw Error('当前主世界书与本卡不匹配，已保留原绑定并暂停同步。');
  if (!guard() || getCharWorldbookNames('current')?.primary !== name)
    throw Error('世界书绑定已变化，取消同步');
  return {name, rows};
}

// An empty binding can also be intentional. Only the opening submit action
// can offer to bind the imported book. Read and validate before the first write.
async function prepareOpeningBook() {
  const scope = chatIdentity(), epoch = chatEpoch;
  const active = () => !dead && scope !== null && scope === chatIdentity() && epoch === chatEpoch;
  if (!active()) throw Error('聊天已切换，取消建档');
  const before = getCharWorldbookNames('current');
  if (before?.primary) return resolveWindowBook(active);
  if (!before || !Object.hasOwn(before, 'primary') || !Array.isArray(before.additional))
    throw Error('无法确认世界书绑定，已取消建档');
  const original = JSON.stringify(before);
  const rows = await getWorldbook(WINDOW_BOOK);
  if (!Array.isArray(rows) || !fullWindowOwned(rows))
    throw Error('请先导入本版随卡世界书');
  const check = () => {
    if (!active() || JSON.stringify(getCharWorldbookNames('current')) !== original)
      throw Error('聊天或世界书绑定已变化，取消建档');
    assertMaintenanceIdle(win, () => win.SillyTavern.getContext());
  };
  check();
  if (!win.confirm('当前没有主世界书。是否绑定已导入的「魔禁宇宙 0.45.7」并继续建档？取消会保留未绑定状态。'))
    throw Error('未绑定世界书，已取消建档');
  check();
  const next = {primary:WINDOW_BOOK, additional:before.additional.filter(n => n !== WINDOW_BOOK)};
  await rebindCharWorldbooks('current', next);
  const saved = active() && getCharWorldbookNames('current');
  if (saved?.primary !== next.primary || JSON.stringify(saved.additional) !== JSON.stringify(next.additional))
    throw Error('绑定未通过读回检查，请核对主世界书和附加书');
}
// Feature switches are chat settings; their synchronization never depends on MVU or dates.
async function writeProseWindow(guard){
 const {name,rows}=await resolveWindowBook(guard);
 const options=proseSettings(),optionKey=JSON.stringify(options);
 const check=()=>{if(!guard()||getCharWorldbookNames('current')?.primary!==name)throw Error('聊天已切换或世界书绑定已变化，取消同步');if(proseKey()!==optionKey)throw Error('叙事或正文美化设置已变化，取消同步');};
 const needs=x=>{const on=prosePick(x,options);return on!==null&&(x.enabled!==on||x.strategy?.type!=='constant');};
 check();
 if(rows.some(needs))await updateWorldbookWith(name,live=>{
  check();if(!fullWindowOwned(live))throw Error('世界书版本不符，取消同步');
  return live.map(x=>{const on=prosePick(x,options);return on===null?x:{...x,enabled:on,strategy:{...x.strategy,type:'constant'}};});
 },{render:'immediate'});
 const saved=await getWorldbook(name);check();
 if(!fullWindowOwned(saved)||saved.some(needs))throw Error('叙事与正文美化开关读回校验失败');
 return {name};
}
async function writeDateWindow(s,guard=()=>true){
 const {name,rows}=await resolveWindowBook(guard);
 const pick=windowPick(rows,s);
 const targets=rows.filter(x=>pick(x)===true);
 const expectedDays=new Set(timeline.map(row=>row[4].slice(2).replaceAll('-','')).filter(key=>pick({name:'['+key+']'})));
 if([...expectedDays].some(day=>!targets.some(x=>windowLabel(x).startsWith('['+day+']'))))throw Error('找不到对应日期剧情条目，请核对随卡世界书');
 const needs=x=>{const on=pick(x);return on!==null&&(x.enabled!==on||(on&&x.strategy?.type!=='constant'));};
 if(rows.some(needs)){
  await updateWorldbookWith(name,live=>{
   if(!guard()||getCharWorldbookNames('current')?.primary!==name||!fullWindowOwned(live))throw Error('聊天或世界书已变化，取消同步');
    const currentPick=windowPick(live,s);
   return live.map(x=>{
    const on=currentPick(x);if(on!==null)return {...x,enabled:on,strategy:{...x.strategy,type:'constant'}};
    return x;
   });
  },{render:'immediate'});
 }
 if(!guard())throw Error('聊天已切换，取消剧情窗口同步');
 const saved=await getWorldbook(name);if(!guard()||getCharWorldbookNames('current')?.primary!==name)throw Error('聊天已切换或世界书绑定已变化，取消剧情窗口同步');
 const verify=windowPick(saved,s),verifyCast=windowSelection(s).labels;
 if(!fullWindowOwned(saved)||saved.some(x=>{const on=verify(x);return on!==null&&(x.enabled!==on||(on&&x.strategy?.type!=='constant'));}))throw Error('剧情世界书开关读回校验失败');
 const missingCast=[...verifyCast].filter(label=>!saved.some(x=>castLabel(x)===label));
 if(missingCast.length)throw Error('随卡人物条目缺失：'+missingCast.join('、'));
 return {name,date:s.时空.日期,days:targets.filter(x=>/^\[\d{6}\]/.test(windowLabel(x))).length,lines:targets.filter(x=>/^\[篇章/.test(windowLabel(x))).length,people:verifyCast.length};
}

const win=(()=>{try{return window.parent.document?window.parent:window}catch(_){return window}})();
win.__MOJIN_PLOT_OWNER__?.destroy?.();
const PLOT_CARD_VERSION="0.45.7";
function activePlotContext(c){const card=c?.characters?.[c.characterId],versions=[card?.data?.character_version,card?.character_version].filter(v=>typeof v==='string'&&v.trim()).map(v=>v.trim());if(c?.characterId==null||c.groupId||!versions.length||!versions.every(v=>v===PLOT_CARD_VERSION)||!String(c.chat?.[0]?.mes??'').includes('<MJU建档>'))return null;return JSON.stringify([c.characterId,card?.avatar??'',c.getCurrentChatId?.()??c.chatId??'']);}
const chatIdentity=()=>activePlotContext(win.SillyTavern?.getContext?.()??{});
let chatEpoch=0;
function state(){
 if(!chatIdentity())return null;
 let last;try{last=getLastMessageId()}catch(_){return null}
 for(let i=last;i>=0;i--){
  let a=null,b=null;
  try{a=getVariables({type:'message',message_id:i})?.stat_data}catch(_){}
  if(validator.safeParse(a).success)return a;
  try{if(typeof Mvu!=='undefined')b=Mvu.getMvuData?.({type:'message',message_id:i})?.stat_data}catch(_){}
  if(validator.safeParse(b).success)return b;
  if(a?.主角||b?.主角)return null;
 }
 return null;
}
let queue=Promise.resolve(),lastKey='',dead=false,syncTimer=null;
const stops=[];
function listen(type,fn){if(dead||!type)return;const guarded=(...args)=>{if(!dead)return fn(...args)};const r=eventOn(type,guarded);stops.push(()=>{if(typeof r==='function')r();else if(r?.stop)r.stop();else if(typeof eventRemoveListener==='function')eventRemoveListener(type,guarded)});}
// Shared, read-only runtime facade. Never serialize derived event flags.
const CHRONOLOGY={"people":{"亚雷斯塔·克劳利":"1947-12-01","冥土追魂":"1947-12-01","一方通行":"2013-01-01","木原数多":"2013-01-01","御坂美琴":"2013-01-01","奥索拉·阿奎纳":"2015-01-01","雷蒂丽·坦格洛德":"2016-01-01","莎特奥拉·塞克温茨雅":"2016-01-01","鸣护艾丽莎":"2016-01-01","史提尔·马格努斯":"2017-01-01","神裂火织":"2017-01-01","茵蒂克丝":"2017-01-01","结标淡希":"2017-01-01","蜜蚁爱愉":"2017-01-01","食蜂操祈":"2017-01-01","木原幻生":"2018-01-01","木山春生":"2018-01-01","土御门元春":"2018-04-01","土御门舞夏":"2018-04-01","多莉":"2018-04-01","警策看取":"2018-04-01","绢旗最爱":"2018-06-01","麦野沉利":"2018-06-01","上条当麻":"2018-07-01","初春饰利":"2018-10-01","白井黑子":"2018-10-01","固法美伟":"2018-10-01","姬神秋沙":"2019-07-08","大圄":"2019-07-11","月咏小萌":"2019-07-11","佐天泪子":"2019-07-12","蓝发耳环":"2019-07-12","婚后光子":"2019-07-13","重福省帆":"2019-07-13","牧上小牧":"2019-07-13","吹寄制理":"2019-07-15","舍监":"2019-07-16","介旅初矢":"2019-07-17","木原那由他":"2019-07-23","枝先绊理":"2019-07-23","泡浮万彬":"2019-07-26","湾内绢保":"2019-07-26","黄泉川爱穗":"2019-07-29","黑妻绵流":"2019-07-30","蛇谷次雄":"2019-07-30","砂皿致密":"2019-08-01","春上衿衣":"2019-08-06","泰瑞丝缇娜·木原·莱夫雷恩":"2019-08-06","奥雷欧斯·伊萨德":"2019-08-06","布束砥信":"2019-08-10","菲布理":"2019-08-27","珍妮":"2019-08-27","削板军霸":"2019-08-13","凯兹·诺克莱本":"2019-08-18","最后之作":"2019-08-19","泷壶理后":"2019-08-19","芙兰达·塞维伦":"2019-08-19","御坂10032号":"2019-08-20","有富春树":"2019-08-26","加百列":"2019-08-27","莎夏·克洛伊洁芙":"2019-08-27","芳川桔梗":"2019-08-27","艾扎力":"2019-08-31","风斩冰华":"2019-09-01","埃斯特·罗森塔尔":"2019-09-01","垣根帝督":"2019-09-02","木原相似":"2019-09-02","杠林檎":"2019-09-02","狱彩海美":"2019-09-02","誉望万化":"2019-09-02","黑夜海鸟":"2019-09-02","妥琪特莉":"2019-09-03","索绮特":"2019-09-03","亡本里藏":"2019-09-04","微细乙爱":"2019-09-06","芙蕾丝":"2019-09-06","雅妮丝·桑提斯":"2019-09-07","欧莉安娜·汤姆森":"2019-09-19","马场芳郎":"2019-09-20","帆风润子":"2019-09-21","御坂美铃":"2019-09-19","美山写影":"2019-09-27","彼亚吉欧·普索尼":"2019-09-28","前方之风":"2019-09-29","后方之水":"2019-09-30","滨面仕上":"2019-10-02","弓箭猎虎":"2019-10-05","亲船最中":"2019-10-06","左方之地":"2019-10-06","潮岸":"2019-10-07","木原唯一":"2019-10-09","木原病理":"2019-10-09","操齿凉子":"2019-10-11","萝拉·斯图亚特":"2019-10-11","科隆尊":"2019-12-12","五和":"2019-10-12","建宫斋字":"2019-10-12","作乐木鸣羽":"2019-10-13","清清太郎丸":"2019-10-13","药丸医月":"2019-10-13","饭栖莉泽":"2019-10-13","罗伯特·卡崔":"2019-10-14","贝积继敏":"2019-10-14","右方之火":"2019-10-14","欧雷尔斯":"2019-10-16","席薇娅":"2019-10-30","提克帕托":"2019-10-18","爱华斯":"1904-01-01","番外个体":"2019-10-21","托尔":"2019-10-23","瓦希莉莎":"2019-10-23","芙蕾梅亚·塞维伦":"2019-10-31","蕾薇妮雅·柏德蔚":"2019-10-31","派翠西亚·柏德蔚":"2019-12-02","服部半藏":"2019-11-01","银色十字":"2019-11-03","奥蕾·布鲁雪克":"2019-11-09","灰姑娘":"2019-11-09","莎洛妮亚·A·以黎维卡":"2019-11-09","玛丽安·斯琳格奈亚":"2019-11-10","投掷之锤":"2019-11-10","乌特迦洛奇":"2019-11-12","木原加群":"2019-11-12","云川鞠亚":"2019-11-13","木原圆周":"2019-11-13","近江手裏":"2019-11-13","木原乱数":"2019-11-13","莎芙莉·欧朋戴兹":"2019-11-13","欧提努斯":"2019-11-14","芙罗兰·克洛伊杜尼":"2019-11-15","独角仙05":"2019-11-16","御坂网络整体意识":"2019-11-17","芙蕾雅":"2019-11-18","僧正":"2019-11-20","利普":"2019-11-21","光泽惠味":"2019-11-22","药味久子":"2019-11-23","云川芹亚":"2019-11-23","恋查":"2019-11-23","瑟廷德丝":"2019-11-25","都市死神":"2019-11-28","奈芙蒂斯":"2019-11-30","娘娘":"2019-11-30","木原脑干":"2019-12-01","加纳神华":"2019-12-01","圣日耳曼":"2019-12-01","上里翔流":"2019-12-02","乌丸府兰":"2019-12-02","有村绘恋":"2019-12-04","田妻暮亚":"2019-12-04","获冴":"2019-12-04","化生院明日香":"2019-12-06","去鸣":"2019-12-06","秋川未绘":"2019-12-06","丰山琉华":"2019-12-09","塞缪尔·利德尔·麦格雷戈·马瑟斯":"2019-12-11","威廉·韦恩·维斯考特":"2019-12-11","米娜·马瑟斯":"2019-12-11","莉莉丝":"2019-12-11","逆源质拼图545":"2019-12-16","迪翁·福春":"2019-12-18","神净讨魔":"2019-12-22"},"mainPeople":{"绢旗最爱":"2018-06-01","麦野沉利":"2018-06-01","御坂美琴":"2019-07-01","大圄":"2019-07-11","佐天泪子":"2019-07-12","初春饰利":"2019-07-12","白井黑子":"2019-07-12","固法美伟":"2019-07-13","婚后光子":"2019-07-13","重福省帆":"2019-07-13","牧上小牧":"2019-07-13","舍监":"2019-07-16","介旅初矢":"2019-07-17","上条当麻":"2019-07-17","月咏小萌":"2019-07-17","木山春生":"2019-07-17","史提尔·马格努斯":"2019-07-19","神裂火织":"2019-07-19","茵蒂克丝":"2019-07-19","冥土追魂":"2019-07-22","木原那由他":"2019-07-23","枝先绊理":"2019-07-23","泡浮万彬":"2019-07-26","湾内绢保":"2019-07-26","黄泉川爱穗":"2019-07-29","黑妻绵流":"2019-07-30","蛇谷次雄":"2019-07-30","砂皿致密":"2019-08-01","土御门元春":"2019-08-02","土御门舞夏":"2019-08-02","蓝发耳环":"2019-08-02","食蜂操祈":"2019-08-03","春上衿衣":"2019-08-06","泰瑞丝缇娜·木原·莱夫雷恩":"2019-08-06","奥雷欧斯·伊萨德":"2019-08-06","姬神秋沙":"2019-08-06","木原幻生":"2019-08-08","布束砥信":"2019-08-10","菲布理":"2019-08-27","珍妮":"2019-08-27","一方通行":"2019-08-11","削板军霸":"2019-08-13","凯兹·诺克莱本":"2019-08-18","最后之作":"2019-08-19","泷壶理后":"2019-08-19","芙兰达·塞维伦":"2019-08-19","御坂10032号":"2019-08-20","有富春树":"2019-08-26","加百列":"2019-08-27","莎夏·克洛伊洁芙":"2019-08-27","芳川桔梗":"2019-08-27","艾扎力":"2019-08-31","风斩冰华":"2019-09-01","埃斯特·罗森塔尔":"2019-09-01","垣根帝督":"2019-09-02","木原数多":"2019-09-02","木原相似":"2019-09-02","杠林檎":"2019-09-02","狱彩海美":"2019-09-02","誉望万化":"2019-09-02","黑夜海鸟":"2019-09-02","妥琪特莉":"2019-09-03","索绮特":"2019-09-03","亡本里藏":"2019-09-04","微细乙爱":"2019-09-06","芙蕾丝":"2019-09-06","亚雷斯塔·克劳利":"2019-09-06","奥索拉·阿奎纳":"2019-09-06","雅妮丝·桑提斯":"2019-09-07","鸣护艾丽莎":"2019-09-11","雷蒂丽·坦格洛德":"2019-09-11","结标淡希":"2019-09-13","莎特奥拉·塞克温茨雅":"2019-09-15","吹寄制理":"2019-09-19","欧莉安娜·汤姆森":"2019-09-19","警策看取":"2019-09-20","马场芳郎":"2019-09-20","帆风润子":"2019-09-21","御坂美铃":"2019-09-19","多莉":"2019-09-22","美山写影":"2019-09-27","彼亚吉欧·普索尼":"2019-09-28","前方之风":"2019-09-29","后方之水":"2019-09-30","滨面仕上":"2019-10-02","弓箭猎虎":"2019-10-05","亲船最中":"2019-10-06","左方之地":"2019-10-06","潮岸":"2019-10-07","木原唯一":"2019-10-09","木原病理":"2019-10-09","操齿凉子":"2019-10-11","萝拉·斯图亚特":"2019-10-11","科隆尊":"2019-12-12","五和":"2019-10-12","建宫斋字":"2019-10-12","作乐木鸣羽":"2019-10-13","清清太郎丸":"2019-10-13","药丸医月":"2019-10-13","饭栖莉泽":"2019-10-13","罗伯特·卡崔":"2019-10-14","贝积继敏":"2019-10-14","右方之火":"2019-10-14","欧雷尔斯":"2019-10-16","席薇娅":"2019-10-30","提克帕托":"2019-10-18","爱华斯":"2019-10-18","番外个体":"2019-10-21","托尔":"2019-10-23","瓦希莉莎":"2019-10-23","芙蕾梅亚·塞维伦":"2019-10-31","蕾薇妮雅·柏德蔚":"2019-10-31","派翠西亚·柏德蔚":"2019-12-02","服部半藏":"2019-11-01","银色十字":"2019-11-03","奥蕾·布鲁雪克":"2019-11-09","灰姑娘":"2019-11-09","莎洛妮亚·A·以黎维卡":"2019-11-09","玛丽安·斯琳格奈亚":"2019-11-10","投掷之锤":"2019-11-10","乌特迦洛奇":"2019-11-12","木原加群":"2019-11-12","云川鞠亚":"2019-11-13","木原圆周":"2019-11-13","近江手裏":"2019-11-13","木原乱数":"2019-11-13","莎芙莉·欧朋戴兹":"2019-11-13","欧提努斯":"2019-11-14","芙罗兰·克洛伊杜尼":"2019-11-15","独角仙05":"2019-11-16","御坂网络整体意识":"2019-11-17","芙蕾雅":"2019-11-18","僧正":"2019-11-20","利普":"2019-11-21","光泽惠味":"2019-11-22","药味久子":"2019-11-23","云川芹亚":"2019-11-23","恋查":"2019-11-23","瑟廷德丝":"2019-11-25","都市死神":"2019-11-28","奈芙蒂斯":"2019-11-30","娘娘":"2019-11-30","木原脑干":"2019-12-01","加纳神华":"2019-12-01","圣日耳曼":"2019-12-01","上里翔流":"2019-12-02","乌丸府兰":"2019-12-02","有村绘恋":"2019-12-04","田妻暮亚":"2019-12-04","获冴":"2019-12-04","化生院明日香":"2019-12-06","去鸣":"2019-12-06","秋川未绘":"2019-12-06","丰山琉华":"2019-12-09","塞缪尔·利德尔·麦格雷戈·马瑟斯":"2019-12-11","威廉·韦恩·维斯考特":"2019-12-11","米娜·马瑟斯":"2019-12-11","莉莉丝":"2019-12-11","逆源质拼图545":"2019-12-16","迪翁·福春":"2019-12-18","神净讨魔":"2019-12-22"},"places":{"LH中高一贯学校":"2019-12-04","M高中":"2019-09-01","上条当麻的宿舍":"2019-11-06","先进教育局":"2018-01-01","冥土追魂的医院":"2019-08-07","博览百科":"2019-11-24","学园都市":"1962-10-09","学园都市学生":"2013-01-01","学舍之园":"2019-07-13","少年感化院":"2019-09-21","巴格吉城":"2019-11-12","常盘台":"2018-04-01","常盘台中学":"2018-04-01","常盘台学生宿舍":"2019-06-23","恩底弥翁太空电梯":"2019-09-11","才人工房":"2017-01-01","暗部组织":"2018-06-01","栅川中学":"2019-07-11","没有窗户的大楼":"2019-09-18","治安组织":"2018-10-01","研究机构":"2013-01-01","第10学区":"2019-07-30","第11学区":"2019-09-30","第12学区":"2019-09-08","第13学区":"2019-08-04","第15学区":"2019-10-05","第177支部":"2018-10-01","第17学区":"2019-08-19","第18学区":"2019-08-04","第19学区":"2019-07-23","第1学区":"2019-10-09","第21学区":"2019-08-07","第22学区":"2019-09-30","第23学区":"2016-01-01","第2学区":"2019-09-22","第3学区":"2019-08-01","第4学区":"2019-07-30","第5学区":"2019-09-30","第7学区":"2019-07-31","第9学区":"2019-08-03","第七学区":"2019-12-13","类钻":"2019-10-05","统括理事会":"2019-08-01","缭乱家政女子学校":"2019-11-25","警备员":"2019-07-12","超级度假胜地安泰泉":"2019-09-30","雾秋女子学院":"2019-08-08","风纪委员":"2018-10-01","风纪委员第177支部":"2018-10-01"},"knownCreation":{"鸣护艾丽莎":"2016-01-01"},"precision":{"1962-10-09":"day","1991-12-31":"year","2013-01-01":"year","2015-01-01":"year","2016-01-01":"year","2017-01-01":"year","2018-01-01":"year","2018-04-01":"month","2018-06-01":"month","2018-07-01":"month","2018-08-01":"month","2018-10-01":"month","2018-12-01":"month","2019-04-01":"month","2019-05-11":"day","2019-06-17":"day","2019-06-23":"day","2019-07-01":"day","2019-07-05":"day","2019-07-08":"day","2019-07-11":"day","2019-07-12":"day","2019-07-13":"day","2019-07-14":"day","2019-07-15":"day","2019-07-16":"day","2019-07-17":"day","2019-07-18":"day","2019-07-19":"day","2019-07-20":"day","2019-07-21":"day","2019-07-22":"day","2019-07-23":"day","2019-07-24":"day","2019-07-25":"day","2019-07-26":"day","2019-07-27":"day","2019-07-28":"day","2019-07-29":"day","2019-07-30":"day","2019-07-31":"day","2019-08-01":"day","2019-08-02":"day","2019-08-03":"day","2019-08-04":"day","2019-08-05":"day","2019-08-06":"day","2019-08-07":"day","2019-08-08":"day","2019-08-09":"day","2019-08-10":"day","2019-08-11":"day","2019-08-12":"day","2019-08-13":"day","2019-08-14":"day","2019-08-15":"day","2019-08-16":"day","2019-08-17":"day","2019-08-18":"day","2019-08-19":"day","2019-08-20":"day","2019-08-21":"day","2019-08-22":"day","2019-08-23":"day","2019-08-24":"day","2019-08-25":"day","2019-08-26":"day","2019-08-27":"day","2019-08-28":"day","2019-08-29":"day","2019-08-30":"day","2019-08-31":"day","2019-09-01":"day","2019-09-02":"day","2019-09-03":"day","2019-09-04":"day","2019-09-05":"day","2019-09-06":"day","2019-09-07":"day","2019-09-08":"day","2019-09-09":"day","2019-09-10":"day","2019-09-11":"day","2019-09-12":"day","2019-09-13":"day","2019-09-14":"day","2019-09-15":"day","2019-09-16":"day","2019-09-17":"day","2019-09-18":"day","2019-09-19":"day","2019-09-20":"day","2019-09-21":"day","2019-09-22":"day","2019-09-23":"day","2019-09-24":"day","2019-09-25":"day","2019-09-26":"day","2019-09-27":"day","2019-09-28":"day","2019-09-29":"day","2019-09-30":"day","2019-10-01":"day","2019-10-02":"day","2019-10-03":"day","2019-10-04":"day","2019-10-05":"day","2019-10-06":"day","2019-10-07":"day","2019-10-08":"day","2019-10-09":"day","2019-10-10":"day","2019-10-11":"day","2019-10-12":"day","2019-10-13":"day","2019-10-14":"day","2019-10-15":"day","2019-10-16":"day","2019-10-17":"day","2019-10-18":"day","2019-10-19":"day","2019-10-20":"day","2019-10-21":"day","2019-10-22":"day","2019-10-23":"day","2019-10-24":"day","2019-10-25":"day","2019-10-26":"day","2019-10-27":"day","2019-10-28":"day","2019-10-29":"day","2019-10-30":"day","2019-10-31":"day","2019-11-01":"day","2019-11-02":"day","2019-11-03":"day","2019-11-04":"day","2019-11-05":"day","2019-11-06":"day","2019-11-07":"day","2019-11-08":"day","2019-11-09":"day","2019-11-10":"day","2019-11-11":"day","2019-11-12":"day","2019-11-13":"day","2019-11-14":"day","2019-11-15":"day","2019-11-16":"day","2019-11-17":"day","2019-11-18":"day","2019-11-19":"day","2019-11-20":"day","2019-11-21":"day","2019-11-22":"day","2019-11-23":"day","2019-11-24":"day","2019-11-25":"day","2019-11-26":"day","2019-11-27":"day","2019-11-28":"day","2019-11-29":"day","2019-11-30":"day","2019-12-01":"day","2019-12-02":"day","2019-12-03":"day","2019-12-04":"day","2019-12-05":"day","2019-12-06":"day","2019-12-07":"day","2019-12-08":"day","2019-12-09":"day","2019-12-10":"day","2019-12-11":"day","2019-12-12":"day","2019-12-13":"day","2019-12-14":"day","2019-12-15":"day","2019-12-16":"day","2019-12-17":"day","2019-12-18":"day","2019-12-19":"day","2019-12-20":"day","2019-12-21":"day","2019-12-22":"day","2019-12-23":"day"}};
// Dates are reference evidence, not inferred birth/founding dates.
function chronologyDateLabel(date, precision = 'day') {
  if (precision === 'year') return date.slice(0, 4) + '年';
  if (precision === 'month') return date.slice(0, 4) + '年' + Number(date.slice(5, 7)) + '月';
  return date.replaceAll('-', '/');
}
function earliestEvidence(index, name) {
  return Object.hasOwn(index, name) ? index[name] : null;
}
function evidenceStatus(index, name, date) {
  const since = earliestEvidence(index, name);
  return !since ? '未核实' : date >= since ? '已有依据' : '尚无同期依据';
}
function locationEvidence(index, text, date) {
  const parts = text.split('-').filter(Boolean), detail = parts.at(-1) || '';
  const matches = Object.keys(index).filter(name => detail.includes(name)).sort((a,b) => b.length-a.length);
  return matches.length ? evidenceStatus(index, matches[0], date) : '未核实';
}
function initialRelationAllowed(name, date, knownCreation = {}) {
  const since = earliestEvidence(knownCreation, name);
  return !since || date >= since;
}
function openingMetadata(draft) {
  return {version: 3, ready: true, preset: draft.preset, side: draft.side, avatar: draft.avatar || ''};
}
function mjuAcademicStage(date, referenceGrade) {
 if (!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isInteger(referenceGrade)||referenceGrade<1||referenceGrade>12)return '';
 const year=Number(date.slice(0,4))-(Number(date.slice(5,7))<4?1:0), grade=referenceGrade+year-2019;
 const names=['一','二','三','四','五','六'];
 if(grade<1)return '按通常学制推算尚未到小学阶段；具体入学情况未定';
 if(grade<=6)return '按通常学制推算为小学'+names[grade-1]+'年级；具体学校及实际学籍以同期事实为准';
 if(grade<=9)return '按通常学制推算为初中'+names[grade-7]+'年级；具体学校及实际学籍以同期事实为准';
 if(grade<=12)return '按通常学制推算为高中'+names[grade-10]+'年级；具体学校及实际学籍以同期事实为准';
 return '按通常学制推算已过高中阶段；是否毕业、升学或就业未定';
}
// Read only. A completed outcome can have a different cause, participants or location.
// Never infer a result from prose, the calendar, a scheduled event or a cast keyword.
function projectBookFacts(snapshot) {
  const {next,blocked}=eventFlags(snapshot);

  const replaced=new Set(), scoped=new Set();
  for(const change of Object.values(snapshot?.世界线变动??{})){
    if(change.替代完成===true)replaced.add(change.来源);
    for(const id of change.适用范围??[])scoped.add(id);
  }
  replaced.delete('ACF-621009-A');
  const done=id=>next[id]===true&&!blocked[id];
  const affected=id=>replaced.has(id)||(!done(id)&&scoped.has(id));
  const original=(...ids)=>ids.every(id=>done(id)&&!replaced.has(id));
  const identity=name=>{
    const p=snapshot?.人物?.[name];
    return p?.分组==='在场'||p?.分组==='不在场' ? String(p.身份??'').trim() : '';
  };
  const school=name=>{
    const title=identity(name);
    return /学籍|学生|年级|初[一二三]|高[一二三]|小学|初中|高中|学校|学院|中学|休学|毕业|退学|留级/.test(title)?title:'';
  };
  const date=snapshot?.时空?.日期||'';
  const referenceYear=date>='2019-04-01'&&date<'2020-04-01';
  const met=original('IDX-190719-A','IDX-190720-A');
  const home=met&&original('IDX-190727-B','IDX-190728-A','IDX-190728-B');
  const cat=original('BLD-190808-B');
  const joined=done('MAY-180601-B');
  const split=done('BAT-191009-G')&&!done('WWT-191026-A');
  const transferred=original('BLD-190808-A')&&!school('姬神秋沙');
  const mandate=done('DEM-191221-C');
  // DIV-191223-C includes other people returning home. It cannot confer office.
  const appointed=identity('一方通行').split(/[、，,；;/\n]/).some(t=>
    /^(?:现任|新任)?(?:学园都市)?(?:现任|新任)?统括理事长$/.test(t.trim()));
  const rescued=original('WWT-191030-A','NEW-191031-B');
  const reunion=original('DAI-180401-D','DAI-190922-E','DAI-190922-F');
  return {affected,done,original,school,referenceYear,met,home,cat,joined,split,transferred,
    mandate,appointed,rescued,reunion};
}
function deriveChronologyView(snapshot, chronology) {
  const date = snapshot?.时空?.日期 ?? '';
  const active = name => (Object.hasOwn(snapshot?.人物 ?? {}, name) && snapshot.人物[name].分组!=='已归档') || Object.hasOwn(snapshot?.主角?.关系 ?? {}, name);
  const profileReady = names => !!date && names.every(name => {
    if (!initialRelationAllowed(name, date, chronology.knownCreation)) return false;
    const main = earliestEvidence(chronology.mainPeople, name), first = earliestEvidence(chronology.people, name);
    return main ? date >= main : active(name) && (!first || date >= first);
  });
  // Match a named venue or a component of its address, not a mention in a sentence.
  const here=name=>{
    const normalize=value=>String(value??'').trim().replace(/雾丘/g,'雾秋').replace(/[Ｍｍ]/g,'M');
    const place=normalize(snapshot?.时空?.地点), target=normalize(name);
    if(!target||!place)return false;
    const parts=place.split(/[\s·,，、:：/\\>＞｜|→—\-()（）]+/);
    return parts.some(p=>p===target||(target==='雾秋女子学院'&&p==='雾秋'));
  };
  const placeReady = name => !!date && (evidenceStatus(chronology.places, name, date) === '已有依据' || here(name));
  const cityProfileReady = Object.keys(chronology.places).some(name => /^第[0-9一二三四五六七八九十]+学区$/.test(name) && evidenceStatus(chronology.places, name, date) === '已有依据');
  const basicProfileReady = names => !!date && names.every(name => initialRelationAllowed(name,date,chronology.knownCreation) && ((earliestEvidence(chronology.people,name)||'9999') <= date || active(name)));
  return {facts:projectBookFacts(snapshot), profileReady, basicProfileReady, placeReady, cityProfileReady, academicStage: grade=>mjuAcademicStage(date,grade)};
}

// Direct focus controls edit only the latest settled message, not the chat history.
// Shared operation gate: live host signals, bounded event leases and chat-scoped ownership.
const GEN_PREP_MS=3000, GEN_FALLBACK_MS=15000, MVU_LEASE_MS=30000;
let runState=null,runTimer=null;
const updateOwners=new WeakMap(),pendingUpdates=new Set();
function runtime(){
 const scope=chatIdentity();
 if(!runState||runState.scope!==scope||runState.epoch!==chatEpoch)runState={scope,epoch:chatEpoch,gen:null,updates:new Set(),lock:null};
 return runState;
}
function runtimeChanged(){if(dead)return;win.dispatchEvent(new win.Event('mju-focus-change'));}
function armRuntime(){
 clearTimeout(runTimer);runTimer=null;if(dead)return;
 const r=runtime(),now=Date.now(),due=[r.gen?.prep,r.gen?.until,r.markerUntil,...[...r.updates].map(x=>x.until)].filter(t=>t>now);
 if(due.length)runTimer=setTimeout(()=>{runTimer=null;runtimeChanged();armRuntime()},Math.max(1,Math.min(...due)-now));
}
function liveGeneration(){
 const c=win.SillyTavern?.getContext?.()??{},d=win.document;
 try{const v=typeof c.isGenerating==='function'?c.isGenerating():c.isGenerating;if(typeof v==='boolean')return {value:v,strong:true};}catch(_){}
 const stop=d?.querySelector?.('#mes_stop');
 if(stop)try{const style=win.getComputedStyle(stop);return {value:!stop.hidden&&style.display!=='none'&&style.visibility!=='hidden'&&stop.getClientRects().length>0,strong:true};}catch(_){}
 const marker=d?.body?.dataset?.generating;
 return {value:marker==='true'||d?.body?.classList?.contains('generating')?true:marker==='false'?false:null,strong:false};
}
function hostGenerationBusy(){
 const r=runtime(),now=Date.now(),live=liveGeneration(),g=r.gen;
 // A body marker alone can survive STOP. Do not renew the same marker forever.
 const body=win.document?.body;
 const marker=body?.dataset?.generating==='true'||body?.classList?.contains('generating');
 if(!marker)r.markerUntil=null;
 else if(r.markerUntil==null){r.markerUntil=now+GEN_FALLBACK_MS;armRuntime()}
 if(marker&&r.markerUntil>now)return true;
 if(g&&!g.seen&&now<g.prep){if(live.strong&&live.value)g.seen=true;return true;} // START precedes the host's actual state transition.
 if(live.strong){if(live.value){if(g)g.seen=true;return true;}r.gen=null;return false;}
 if(g&&now<g.until)return true;
 // A weak DOM marker or unmatched START cannot keep a permanent lock.
 r.gen=null;return false;
}
function extraAnalysisBusy(){try{return (typeof Mvu!=='undefined'?Mvu:win.Mvu)?.isDuringExtraAnalysis?.()===true;}catch(_){return false;}}
function pruneUpdates(){const now=Date.now();for(const x of pendingUpdates)if(x.until<=now){x.owner.updates.delete(x);pendingUpdates.delete(x);}}
function variableUpdateBusy(){pruneUpdates();return extraAnalysisBusy()||runtime().updates.size>0;}
function busyReason(own=null){const r=runtime();if(hostGenerationBusy())return 'generation';if(variableUpdateBusy())return 'variables';if(r.lock&&r.lock!==own)return r.lock.kind;return null;}
const busyText={phone:'正在等待手机回复，请稍候',travel:'正在发送旅行请求，请稍候',generation:'正文正在生成，请结束生成后再操作',variables:'MVU 正在更新变量，请更新完成后再操作',focus:'正在保存焦点，请勿重复操作',jump:'正在提交跳时，请勿重复操作'};
function assertIdle(own=null){const reason=busyReason(own);if(reason)throw Error(busyText[reason]);}
function acquireOperation(kind){assertIdle();const r=runtime();if(!r.scope)throw Error('当前聊天不可操作');const token={kind,scope:r.scope,epoch:r.epoch};r.lock=token;runtimeChanged();return token;}
function releaseOperation(token){const r=runtime();if(r.lock===token){r.lock=null;runtimeChanged();}}
function ownsOperation(token){return !!token&&runtime().lock===token;}
function markGeneration(type,options,dryRun){
 if(dryRun===true||options?.dryRun===true||options?.dry_run===true||type?.dryRun===true||type?.dry_run===true)return false;
 const kind=typeof type==='string'?type:type?.type;
 return kind==null||['normal','regenerate','swipe','continue','impersonate'].includes(kind);
}
function generationStarted(type,options,dryRun){if(!markGeneration(type,options,dryRun))return;const r=runtime();if(!r.scope)return;const now=Date.now();r.markerUntil=null;r.gen={prep:now+GEN_PREP_MS,until:now+GEN_FALLBACK_MS,seen:false};armRuntime();runtimeChanged();}
function generationEnded(){const r=runtime();r.gen=null;r.markerUntil=0;armRuntime();runtimeChanged();}
// An update begun on a different swipe must never be treated as a new
// ordinary turn, even if both swipes happened to start from the same state.
function selectedReply(){
 const c=win.SillyTavern?.getContext?.()??{},id=getLastMessageId(),m=c.chat?.[id];
 if(!m||m.is_system||m.is_user)return null;
 return JSON.stringify([id,m.swipe_id??0,m.mes??'',m.send_date??'']);
}
function retainSelected(v,old,readCurrent=true){
 if(!v?.stat_data)return;
 let live;
 try{if(readCurrent&&selectedReply())live=Mvu.getMvuData({type:'message',message_id:getLastMessageId()})}catch{}
 const safe=live?.stat_data?live:old;
 if(safe?.stat_data)v.stat_data=structuredClone(safe.stat_data);

}
function updateStarted(v){
 const r=runtime();if(!r.scope)return;pruneUpdates();const token={owner:r,reply:selectedReply(),jump:win.__MJU_TIME_JUMP__?.updateToken(),until:Date.now()+MVU_LEASE_MS,before:focusStable(v?.stat_data)};
 r.updates.add(token);pendingUpdates.add(token);if(v&&typeof v==='object')updateOwners.set(v,token);armRuntime();runtimeChanged();
}
function updateOwner(v,old){
 const direct=(v&&typeof v==='object'?updateOwners.get(v):null)||(old&&typeof old==='object'?updateOwners.get(old):null);if(direct)return direct;
 const before=focusStable(old?.stat_data);if(!before)return null;
 const matches=[...pendingUpdates].filter(t=>t.before===before);return matches.length===1?matches[0]:matches.length>1?{ambiguous:true}:null;
}
function updateFinished(v,owner){if(owner&&!owner.ambiguous){owner.owner.updates.delete(owner);pendingUpdates.delete(owner);if(v&&typeof v==='object')updateOwners.delete(v);}armRuntime();runtimeChanged();}

const operationGate=Object.freeze({reason:busyReason,assertIdle,acquire:acquireOperation,release:releaseOperation,owns:ownsOperation,variableUpdateBusy});
const focusStable=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
function focusContext(own=null){
 const scope=chatIdentity(),c=win.SillyTavern?.getContext?.()??{},doc=win.document;
 if(dead||!scope||!getVariables({type:'chat'})?.MoJin建档?.ready||win.__MOJIN_FLOOR_UI__?.history?.())throw Error('请在已建档的当前聊天中设置焦点');
 assertIdle(own);
 if(typeof Mvu==='undefined')throw Error('MVU 尚未就绪');
 if(!Mvu.getMvuData||!Mvu.replaceMvuData)throw Error('MVU 尚未就绪');
 const id=getLastMessageId(),m=c.chat?.[id];
 if(!Number.isSafeInteger(id)||id<0||!m||m.is_user||m.is_system)throw Error('请等待当前剧情回复完成');
 const opt={type:'message',message_id:id},old=structuredClone(Mvu.getMvuData(opt)??{}),s=old.stat_data;
 if(!validator.safeParse(s).success||focusStable(s)!==focusStable(state())||s.本轮操作?.length)throw Error('最新楼层变量尚未结算，请稍后再试');
 const stamp=focusStable([scope,chatEpoch,id,m.swipe_id??0,m.mes??'',s]);
 return {scope,epoch:chatEpoch,id,opt,old,stamp};
}
function focusStamp(){try{return focusContext().stamp}catch(_){return null}}
function changeFocus(s,target){
 const manager=s.篇章管理,states=chapterStates(s);
 if(target===null){manager.焦点模式='自动';manager.焦点篇章=null;}
 else{
  if(typeof target!=='string'||!Object.hasOwn(states,target)||['已结束','已中止'].includes(states[target]))throw Error('该篇章不可设为焦点');
  if(!Object.hasOwn(manager.篇章,target)){
   if(!Object.hasOwn(ARC_META,target))throw Error('篇章不存在');
   manager.篇章[target]={已完成:[]};
  }
  manager.焦点模式='手动';manager.焦点篇章=target;
 }
 updateHistoryLine(s);
 return s;
}
async function setFocus(target,stamp){
 const base=focusContext();if(!stamp||stamp!==base.stamp)throw Error('聊天或剧情已变化，请重新选择焦点');
 const next=structuredClone(base.old);changeFocus(next.stat_data,target);
 if(!validator.safeParse(next.stat_data).success)throw Error('焦点数据校验失败');
 const sameChat=()=>!dead&&chatEpoch===base.epoch&&chatIdentity()===base.scope;
 const token=acquireOperation('focus');
 try{
  if(!sameChat()||!ownsOperation(token)||focusContext(token).stamp!==stamp)throw Error('聊天或剧情已变化，取消焦点设置');
  await Mvu.replaceMvuData(next,base.opt);
  if(!sameChat()||getLastMessageId()!==base.id)throw Error('聊天或楼层已切换，请返回原聊天核对焦点');
  if(focusStable(Mvu.getMvuData(base.opt)?.stat_data)!==focusStable(next.stat_data))throw Error('焦点写入未通过读回核对，请刷新后核对');
  let synced=false;
  try{synced=!!(await syncWindow(null,true));}catch(e){console.warn('[MJU 焦点同步]',e);}
  if(!sameChat())throw Error('聊天已切换，请返回原聊天核对焦点');
  return {focus:next.stat_data.篇章管理.焦点篇章,mode:next.stat_data.篇章管理.焦点模式,synced};
 }finally{releaseOperation(token);}
}
const storyTitles={"ACF-621009-A":"学园都市建立","ACF-911231-A":"美国计划失败","ACF-911231-B":"苏联计划失败","SIS-130101-A":"一方通行特别班","SIS-130101-B":"御坂美琴交出DNA图谱","LAW-150101-A":"奥索拉教堂","END-160101-A":"猎户座号事故","END-160101-B":"愿望与奇迹","END-160101-C":"88人的奇迹","END-160101-D":"鸣护艾丽莎获收留","IDX-170101-A":"茵蒂克丝的监护人","TRE-170101-A":"结标淡希的能力测试","DAI-170101-A":"才人工房研究","DAI-170101-B":"Level 5晋升机会","MEN-170101-A":"蜜蚁爱愉逃离","LEM-180101-A":"能力体结晶开发","LEM-180101-B":"木山的学生受害","LEM-180101-C":"木山申请救治遭拒","ANG-180401-A":"土御门进入学园都市","ANG-180401-B":"土御门成为双面间谍","DAI-180401-A":"警策与多莉相识","DAI-180401-B":"警策看取被带走","DAI-180401-C":"食蜂与多莉相识","DAI-180401-D":"多莉死亡","DAI-180401-E":"食蜂得知处决安排","DAI-180401-F":"食蜂晋升Level 5","DAI-180401-G":"食蜂接管才人工房","DAI-180401-H":"食蜂入读常盘台","MAY-180601-A":"黑暗的五月计划失败","MAY-180601-B":"绢旗加入ITEM","IDX-180701-A":"茵蒂克丝失忆与逃亡","MEN-180701-A":"上条与蜜蚁相遇","MEN-180801-A":"上条与食蜂相遇","MEN-180801-B":"蜜蚁的短信未被看到","MEN-180801-C":"蜜蚁爱愉陷入危机","MEN-180801-D":"上条与食蜂成为好友","MEN-180801-E":"蠢动俊三追捕食蜂","MEN-180801-F":"上条为保护食蜂受重伤","MEN-180801-G":"蠢动俊三死亡","MEN-180801-H":"食蜂救活上条","MEN-180801-I":"上条无法形成食蜂的长期记忆","LEM-181001-A":"加入177支部","LEM-181001-B":"177支部办案","SIS-181201-A":"绝对能力进化实验开始","SIS-181201-B":"御坂00001号死亡","LEM-190401-A":"白井入读常盘台","LEM-190401-B":"白井与美琴相识","SIS-190511-A":"御坂9982号诞生","SIS-190511-B":"御坂9982号处理遗体","IDX-190617-A":"上条与美琴相遇","IDX-190617-B":"美琴视上条为对手","LEM-190623-A":"黑子成为美琴的室友","ABL-190701-A":"美琴赴俄罗斯演习","ABL-190705-A":"美琴返回学园都市","BLD-190708-A":"姬神秋沙进入三泽塾","LEM-190711-A":"能力开发课","LEM-190711-B":"常盘台的课堂","LEM-190711-C":"大圄的课堂","IDX-190711-A":"小萌老师的课堂","LEM-190712-A":"各校能力检查","LEM-190712-B":"四人初识与街头救援","LEM-190712-C":"黑子的失落","LEM-190712-D":"佐天找初春求安慰","IDX-190712-A":"土御门想找妹妹","LEM-190713-A":"粗眉毛事件","LEM-190713-B":"第177支部邀约","IDX-190713-A":"游戏厅邀约","LEM-190714-A":"贩卖机前的美琴","LEM-190714-B":"墨水的有效期","IDX-190714-A":"被小狗追的上条","LEM-190715-A":"呱太图案","LEM-190715-B":"试卷变成折扣券","IDX-190715-A":"借作业被撞见","IDX-190715-B":"肩部按摩仪","IDX-190716-A":"吹寄的误会","LEM-190716-A":"六花亭遗落袖章","LEM-190716-B":"美琴代班","LEM-190717-A":"调查方向错位","LEM-190717-B":"帮木山找车","LEM-190717-C":"哔哩哔哩的由来","LEM-190718-A":"支部复查","LEM-190718-B":"佐天谈起传闻","LEM-190718-C":"初春接到警告","LEM-190718-D":"商场救援与结案","LEM-190719-A":"虚空爆破事件后续","LEM-190719-B":"幻想御手调查","LEM-190719-C":"学园都市大停电","LEM-190719-D":"佐天取得幻想御手","IDX-190719-A":"进入学园都市","IDX-190720-A":"阳台相遇","LEM-190720-A":"首批使用者昏迷","LEM-190720-B":"餐厅会面","LEM-190720-C":"佐天的犹豫","IDX-190720-B":"史提尔来袭","IDX-190720-C":"月咏小萌协助治疗","LEM-190721-A":"佐天使用幻想御手","LEM-190721-B":"幻想御手交易","LEM-190722-A":"听觉与通感","LEM-190722-B":"佐天昏迷","LEM-190722-C":"木山身份暴露","LEM-190722-D":"卸载程序交给初春","LEM-190723-A":"路口拦截","LEM-190723-B":"幻想猛兽出现","LEM-190723-C":"全市播放卸载程序","LEM-190723-D":"核心摧毁","LEM-190723-E":"木山被捕","LEM-190723-F":"佐天苏醒","LEM-190723-G":"那由他的质疑","IDX-190724-A":"神裂说明记忆清除","IDX-190724-B":"上条落败昏迷","LEM-190725-A":"婚后转学","LEM-190725-B":"宿舍纪念日","IDX-190725-A":"上条尚未苏醒","LEM-190726-A":"泳池清扫","IDX-190726-A":"伤后休养","IDX-190727-A":"记忆容量的疑点","IDX-190727-B":"返回宿舍","IDX-190728-A":"自动书记启动","LEM-190728-A":"游泳社摄影","IDX-190728-B":"史提尔与神裂转而相助","IDX-190728-C":"树状图设计者坠毁","LEM-190729-A":"与重福分享便当","LEM-190729-B":"特别补习的目的","BSP-190730-A":"婚后遇袭","BSP-190730-B":"追查大蜘蛛","BSP-190730-C":"黑妻揭穿冒名者","BSP-190731-A":"固法的过去","BSP-190731-B":"黑妻的决定","BSP-190731-C":"蛇谷追查黑妻","BSP-190801-A":"固法重戴臂章","BSP-190801-B":"黑妻自首","SIV-190801-A":"诱导车失控","SIV-190801-B":"初春跳伞救援","BSP-190802-A":"美琴带客参观","BSP-190802-B":"甜品与拍卖","BSP-190802-C":"美琴登台","BSP-190802-D":"上条一行到访","ENG-190803-A":"工科标本的来历","ENG-190803-B":"小祈求救","ENG-190803-C":"博士背叛","POL-190804-A":"追查都市传说","POL-190804-B":"罗汉柏园邀约","ENG-190804-A":"公园追踪","ENG-190804-B":"集成都市破碎","POL-190805-B":"跟踪舍监","POL-190805-C":"求婚误会","POL-190805-A":"深夜地震","POL-190806-A":"春上转学","POL-190806-B":"花火大会地震","POL-190806-C":"宿舍里的西瓜","BLD-190806-A":"奥雷欧斯控制三泽塾","POL-190807-A":"自然公园地震","POL-190807-B":"枝先的求救","POL-190807-C":"木山获保释的消息","POL-190807-D":"孩子被带走","BLD-190807-A":"姬神偶遇上条","BLD-190807-B":"三泽塾对决","BLD-190807-C":"姬神恢复与能力封印","POL-190808-A":"木山决定提交资料","POL-190808-B":"第23学区的线索","POL-190808-C":"救出孩子","BLD-190808-B":"收养斯芬克斯","BLD-190808-A":"姬神转学","POL-190809-B":"澡堂招徕顾客","POL-190809-A":"学生苏醒与生日祝福","SIS-190810-A":"现金卡寻宝","SIS-190810-B":"布束称美琴为原型","SIS-190811-A":"樋口制药的记录","SIS-190812-A":"黑子辨认美琴","SIS-190813-A":"克隆人传闻","SIS-190813-B":"那由他挑战美琴","SIS-190814-A":"两道视线的来源","SIS-190815-A":"赠送呱太勋章","SIS-190815-B":"9982号死亡","SIS-190816-A":"布束透露实验进展","SIS-190817-A":"美琴追查研究设施","SIS-190818-A":"研究方委托ITEM","SIS-190819-A":"布束被捕","SIS-190819-B":"美琴独闯设施","SIS-190820-A":"10031号现身","SIS-190820-B":"上条遇见10032号","SIS-190821-A":"美琴发现树状图设计者已毁","SIS-190821-B":"上条获悉实验内容","SIS-190821-C":"茵蒂克丝请教超能力","SIS-190822-A":"铁桥劝阻","SIS-190822-B":"上条击败一方通行","SIS-190822-C":"妹妹们获安置","SIS-190823-A":"美琴承诺承担责任","SIS-190824-A":"没送出的饼干","SIS-190825-A":"火锅学习会","POL-190826-A":"枝先出院安排","REV-190826-A":"有富质疑能力崇拜","ANG-190826-A":"姬神买汉堡","REV-190827-A":"布束试图救人","REV-190827-B":"有富推动计划","REV-190827-C":"邂逅菲布理","ANG-190827-A":"海边旅行","AUG-190827-A":"最后之作留宿","REV-190828-A":"研究展览与发病","ANG-190828-A":"身份错位","AUG-190828-A":"芳川解释身份","REV-190829-A":"假配方","ANG-190829-A":"住宅被毁","AUG-190829-A":"天井的企图","REV-190830-A":"珍妮苏醒","REV-190830-B":"海外调养","ANG-190830-A":"土御门说明原委","AUG-190830-A":"一方通行重伤","AUG-190831-C":"诅咒与暑假作业","AUG-190831-A":"假海原的约定","AUG-190831-B":"项圈式电极","DAI-190901-A":"委员会成立","HYO-190901-A":"姬神到班","HYO-190901-B":"风斩现身与消散","NEC-190901-A":"埃斯特求助","RIN-190902-A":"垣根保护林檎","NEC-190902-A":"埃斯特与最后之作","ART-190902-A":"初探学艺都市","RIN-190903-A":"林檎之死","NEC-190903-A":"10046号被带走","ART-190903-A":"佐天失联","NEC-190904-A":"三方冲突与救回妹妹","ART-190904-A":"索绮特救下佐天","RIN-190905-A":"追查木原相似","DAI-190905-A":"确认宣誓人选","NEC-190905-A":"全餐落网","ART-190905-A":"园区善后与返航","MAR-190906-A":"天文台遇险","LAW-190906-A":"奥索拉求助","MAR-190907-A":"救出茵蒂克丝","LAW-190907-A":"奥索拉独自出走","LAW-190908-A":"奥索拉被交给雅妮丝","LAW-190909-A":"教堂救援","LAW-190910-A":"解读错误与阵营转移","END-190911-A":"美琴结识艾丽莎","END-190911-B":"雷蒂丽的愿望","END-190912-A":"街头相识与选拔安排","TRE-190913-A":"科学结社委托","END-190913-A":"艾丽莎优胜","DAI-190914-A":"婚后放弃派阀","TRE-190914-A":"核心部件被夺","TRE-190914-B":"黑子追击与重伤","TRE-190914-C":"残骸调查与警备行动","TRE-190914-D":"残骸销毁","END-190914-A":"演出通知","TRE-190915-A":"病房夜话","END-190915-A":"黑鸦与清教争夺歌手","TRE-190916-A":"小萌收留结标","END-190916-A":"决定登台","END-190917-A":"宣传演出事故","END-190917-B":"黑鸦带走艾丽莎与婚后报信","END-190917-C":"雷蒂丽暴露意图","END-190918-A":"空间站演唱","END-190918-B":"莎特奥拉复仇","END-190918-C":"空间站疏散","END-190918-D":"和解与合体","END-190918-E":"雷蒂丽被关押","CRS-190919-A":"使徒十字计划告破","DAI-190919-A":"开幕宣誓","DAI-190920-A":"10032号卷入追踪","DAI-190920-B":"佐天调查传闻","CRS-190920-A":"探望姬神","DAI-190921-A":"记忆异常与婚后受伤","DAI-190921-B":"警策的目标","DAI-190922-A":"外装代脑自毁","DAI-190922-B":"木原幻生死亡","DAI-190922-C":"美琴失控与上条、削板合战","DAI-190922-D":"美琴脱离控制与获救","DAI-190922-E":"食蜂与警策相见","DAI-190922-F":"多莉重逢","DAI-190922-G":"液化人影之谜","DAI-190923-A":"面包比赛与阵型溃散","DAI-190924-A":"水灾预防计划","DAI-190925-A":"意大利旅行奖与闭幕","DRM-190926-A":"呱太梦境卡","QUE-190926-A":"异常顺利的手续","DRM-190927-A":"帆风询问体验","DRM-190927-B":"美山验证预知","QUE-190927-A":"冰船出现","DRM-190928-A":"第21学区查证","DRM-190928-B":"鲭鱼之约","QUE-190928-A":"雅妮丝获救","DRM-190929-A":"结标与美山","SEP-190929-A":"一方通行出院","SEP-190929-B":"前方之风施压","SEP-190930-A":"前方之风入城","DRM-190930-A":"预警处置","SEP-190930-B":"人工天使恢复意识","SEP-190930-C":"土御门昏迷","DRM-191001-A":"舞花公园预警","BAT-191001-A":"GROUP成立","SEP-191001-A":"城市恢复秩序","DRM-191002-A":"佩罗获救","BAT-191002-A":"滨面接手余部","DRM-191003-A":"佩罗获收养","BAT-191003-A":"美铃获救与滨面加入","DRM-191004-A":"美琴与绢旗争卡","DRM-191005-A":"芙兰达营救佐天","DRM-191005-B":"弓箭猎虎毁容","BAT-191005-A":"SCHOOL追查佐天","BAT-191006-A":"SCHOOL补员","CWD-191006-A":"赴法调查","CWD-191007-A":"C文书被毁","CWD-191007-B":"阵营对立加深","BAT-191008-A":"中介落网与灭口","CWD-191008-A":"左方之地身亡","BAT-191009-A":"鲭鱼之约的消息","BAT-191009-B":"芙兰达无法回信","BAT-191009-C":"镊子争夺","BAT-191009-D":"ITEM与SCHOOL交战","BAT-191009-E":"芙兰达被俘与泄露情报","BAT-191009-F":"芙兰达死亡","BAT-191009-G":"ITEM决裂与麦野重伤","BAT-191009-H":"垣根落败","DRM-191010-A":"梦境卡调查与噩梦","WAT-191010-A":"后方之水的判断","DRM-191011-A":"操齿凉子的分身","WAT-191011-A":"英国清教调援","DRM-191012-A":"分身出逃","WAT-191012-A":"上条负伤","DRM-191013-A":"分身的选择","WAT-191013-A":"后方之水撤退","GEM-191014-A":"原石研究介入","HAL-191014-A":"教皇受伤","GEM-191015-A":"海外行动","HAL-191015-A":"召回茵蒂克丝","HAL-191016-A":"凯莉莎政变失败","GEM-191016-A":"欧雷尔斯警告","HAL-191016-B":"茵蒂克丝昏迷","ESC-191017-A":"泷壶出院","ESC-191017-B":"追查潮岸","ESC-191018-A":"滨面携泷壶出逃","ESC-191018-B":"爱华斯现身","WWT-191019-A":"全面开战","WWT-191020-A":"魔法知识被提取","WWT-191020-B":"海上补给","WWT-191021-A":"番外个体与黑翼","WWT-191022-A":"边境村落获救","WWT-191023-A":"莎夏逃亡","WWT-191024-A":"伯利恒之星升空","WWT-191025-A":"战争升级","WWT-191025-B":"美琴赴俄","WWT-191026-A":"滨面与麦野和解","WWT-191026-B":"美琴与10032号会合","WWT-191027-A":"三教联合","WWT-191028-A":"上条找到莎夏","WWT-191028-B":"加百列退场","WWT-191029-A":"右方之火败北","WWT-191029-B":"要塞解体","WWT-191030-A":"北冰洋坠落","WWT-191030-B":"白翼觉醒","WWT-191030-C":"终战宣言","NEW-191031-A":"新入生成立","ESC-191031-A":"战后返城","NEW-191031-B":"上条获救","NEW-191101-A":"护送芙蕾梅亚","NEW-191101-B":"祭拜芙兰达","NEW-191102-A":"两路追查","NEW-191103-A":"银色十字带走女孩","NEW-191103-B":"两人联手","NEW-191104-A":"救回芙蕾梅亚","NEW-191105-A":"废弃大楼危机","NEW-191105-B":"上条归来","RAD-191106-A":"宿舍重逢","RAD-191106-B":"魔法侧说明会","RAD-191107-A":"滨面的决定","RAD-191107-B":"麦野提及芙兰达之死","RAD-191107-C":"格雷姆林威胁","RAD-191108-A":"要塞偏航","HAW-191109-A":"夏威夷之行","HAW-191110-A":"总统失联","HAW-191110-B":"珍珠港会合","HAW-191111-A":"灰姑娘被带走","HAW-191111-B":"考艾岛收束","BAG-191112-A":"巴格吉城成为焦点","BAG-191113-A":"加群现身","BAG-191113-B":"供暖停摆","BAG-191114-A":"加群复仇","BAG-191114-B":"城市脱险","ICH-191115-A":"灰姑娘重组","ICH-191115-B":"芙蕾梅亚与芙罗兰","ICH-191115-C":"欧雷尔斯的交易","ICH-191116-A":"替代品救下两人","ICH-191116-B":"假托尔疑云","ICH-191116-C":"垣根再现与独角仙05","ICH-191117-A":"假情报","ICH-191117-B":"托尔告别","OTH-191118-A":"定位船之墓场","OTH-191118-B":"妖精化反转","OTH-191118-C":"世界毁灭","OTH-191119-A":"世界重组","OTH-191119-B":"保护欧提努斯","OTH-191119-C":"丹麦追捕","OTH-191120-A":"雪地告别","OTH-191120-B":"病房重逢","OTH-191121-A":"利普与遗忘的礼物","MEN-191122-A":"黑夜接到电话","OTH-191122-A":"上条出院","HRS-191123-A":"浓淡计算机","HRS-191123-B":"舞夏死讯与追查","HRS-191124-A":"芙蕾梅亚逃离","HRS-191124-B":"英雄聚集与计划失败","RES-191125-B":"清扫活动开幕","RES-191125-A":"瑟廷德丝入城","RES-191126-A":"亡者出现","RES-191126-B":"芙兰达回生者出现","RES-191127-A":"回生者调查","RES-191127-B":"芙兰达回生者与ITEM重逢","RES-191128-A":"网络失稳与都市死神","RES-191129-A":"加群提出第三条路","RES-191129-B":"芙兰达回生者终结","MON-191130-A":"魔神入城","RES-191130-A":"回生者退出视野","MON-191201-A":"魔神再度削弱","GER-191201-A":"类钻封锁","GER-191201-B":"加纳神华与死亡录像","MON-191202-A":"天台来信","KAM-191202-A":"上里入城","KAM-191202-B":"派翠西亚求助","MON-191203-A":"僧正追逐","KAM-191203-A":"放逐魔神","KAM-191204-A":"上条与上里相遇","KAM-191204-B":"姐妹困局","KAM-191205-A":"木原脑干重伤","KAM-191205-B":"派翠西亚获救","KAM-191206-A":"去鸣求助","KAM-191206-B":"木原唯一夺走右手","HOT-191207-A":"元素出现","HOT-191207-B":"高温与缺水","RET-191208-A":"上里被放逐","HOT-191208-A":"水晶塔诱饵","RET-191209-A":"府兰坦白","RET-191210-A":"上里归来","HOT-191210-A":"热浪消退","ALE-191210-A":"府兰与土御门被通缉","ALE-191211-A":"舞夏受咒","ALE-191211-B":"大楼迷途","CRO-191212-A":"亚雷斯塔形态更替","ALE-191212-A":"顶层对峙","ALE-191212-B":"驱动铠失去动力","CRO-191213-A":"科隆尊受困","ARM-191213-A":"书库离线","CRO-191214-A":"全城停摆","CRO-191214-B":"众人离城","ARM-191214-A":"莉莉丝发烧与书库恢复","CRO-191215-A":"接应修女","CRO-191215-B":"登陆与伦敦结界","CRO-191216-A":"魔神软禁","CRO-191216-B":"伦敦塔脱身","CRO-191216-C":"与545缔约","CRO-191217-A":"寻找出路","CRO-191217-B":"奥索拉打碎灵装","CRO-191217-C":"巴厘岛启程准备","CRO-191217-D":"骑士派情报","GOL-191218-A":"黄金黎明再现","GOL-191218-B":"福春报恩","DEM-191219-A":"身世真相","GOL-191219-A":"科隆尊重创上条","DEM-191219-B":"莉莉丝的奇迹","DEM-191219-C":"福春失去人形","DEM-191220-A":"爱尔兰海仪式","DEM-191220-B":"拒绝牺牲莉莉丝","DEM-191221-A":"福春复活","DEM-191221-B":"人造之树与仪式中断","DIV-191221-A":"上条失踪","DEM-191221-C":"理事长权限移交","DIV-191222-A":"龙形上条与冒名者","DIV-191222-B":"美琴唤醒食蜂","DIV-191223-A":"温莎城堡决战","DIV-191223-B":"幻想杀手归位","DIV-191223-C":"战后归途"};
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
 const local=["心理定规","博士","手盐惠未","佐久辰彦","山手","铁网","亲船素甘","海原光贵","木原合计","雪莉·克伦威尔","露琪亚","安洁莉娜","马太·里斯","骑士团长","尼古拉·托尔斯泰","伊莉莎莉娜","查乐","克兰斯·R·察尔斯基"].filter(n=>snapshot.人物?.[n]?.出生日期&&snapshot.人物[n].分组!=='已归档');
 return {出生日期为卡内自设的人物:local.length?local:undefined,突破:r?.cap?{上限:r.cap,条件:r.trial}:undefined,参考事件_编号标题时段前提:events};
}
const eventStateController=Object.freeze({
 ordinary:ordinaryView,focusStamp,setFocus,focusBusy:()=>runtime().lock?.kind==='focus',hostGenerationBusy,extraAnalysisBusy,operationGate,
 derive: snapshot=>eventFlags(snapshot),
 chapterStates: snapshot=>chapterStates(snapshot),
 snapshot: ()=>state(),
 read: ()=>{const snapshot=state(), date=snapshot?.时空?.日期??'';
  return {date,...eventFlags(snapshot),...windowSelection(snapshot),...deriveChronologyView(snapshot,CHRONOLOGY)};}

});
win.__MJU_EVENT_STATE__=eventStateController;
win.dispatchEvent(new win.Event('mju-event-state-ready'));
let castInjection=null,castKey='';
function clearCast(){const old=castInjection;castInjection=null;castKey='';if(old)try{old.uninject()}catch(e){console.warn('[MoJin cast cleanup]',e)}}
function syncCast(s){
 if(dead||!chatIdentity()||!validator.safeParse(s).success){clearCast();return;}
 const names=castNames(s),scope=chatIdentity(),epoch=chatEpoch,key=JSON.stringify([scope,epoch,names]);
 if(key===castKey)return;
 clearCast();if(!names.length)return;
 // Scan-only injection: ordinary green-light matching, no message/history edits.
 castInjection=injectPrompts([{id:'MJU-cast-keywords',position:'none',depth:0,role:'system',content:names.join('、'),should_scan:true,filter:()=>!dead&&chatEpoch===epoch&&chatIdentity()===scope}],{once:false});
 castKey=key;
}
function syncWindow(snapshot,force=false){
 const scope=chatIdentity(),epoch=chatEpoch;
 const guard=()=>!dead&&scope!==null&&chatEpoch===epoch&&chatIdentity()===scope;
 const job=queue.catch(()=>{}).then(async()=>{
  if(!guard())return null;
  // Keep cast timing and contents unchanged, even if feature synchronization fails.
  const s=snapshot??state(),valid=validator.safeParse(s).success;
  if(valid)syncCast(s);else clearCast();
  await writeProseWindow(guard);
  if(!guard()||!valid)return null;
  const key=windowKey(scope,getCharWorldbookNames('current')?.primary,s);
  if(!force&&key===lastKey)return null;
  const result=await writeDateWindow(s,guard);
  if(guard())lastKey=windowKey(scope,result.name,s);
  return result;
 });queue=job;return job;
}
const controller=Object.freeze({prepareOpeningBook,sync:(s)=>syncWindow(s,true),jumpSource:Object.freeze({identity:chatIdentity,state,validate:s=>validator.safeParse(s).success,flags:eventFlags,facts:projectBookFacts,timeline:()=>structuredClone(timeline),chapters:()=>structuredClone(ARC_META),resolveBook:resolveWindowBook,label:windowLabel})});
win.__MJU_DATE_WINDOW__=controller;
let warning='';
function schedule(force=false){if(dead)return Promise.resolve();clearTimeout(syncTimer);syncTimer=null;return syncWindow(null,force).then(r=>{if(r)warning='';return r}).catch(e=>{
 const msg=String(e?.message||e);if(msg!==warning){warning=msg;console.warn('[MJU 日期窗口]',msg);if(!msg.includes('聊天已切换'))win.toastr?.warning?.(msg)}
 });}
for(const e of ['CHAT_CHANGED','MESSAGE_SWIPED','MESSAGE_DELETED','CHARACTER_MESSAGE_RENDERED','MESSAGE_UPDATED','MESSAGE_EDITED','GENERATION_ENDED']){
 if(tavern_events[e])listen(tavern_events[e],()=>{if(e==='CHAT_CHANGED'){chatEpoch++;runState=null;armRuntime();runtimeChanged();lastKey='';clearCast();invalidateEventCache();return schedule(true)}if(syncTimer===null)syncTimer=setTimeout(()=>{syncTimer=null;void schedule()},50)});
}
// Defense in depth: still gate each actual scan, including when EJS or a cache changes entry shape.
if(tavern_events.WORLDINFO_ENTRIES_LOADED)listen(tavern_events.WORLDINFO_ENTRIES_LOADED,lores=>{
 if(!chatIdentity())return;
 const name=getCharWorldbookNames('current')?.primary;if(!name)return;
 const s=state();
 const groups=Object.values(lores??{}).filter(Array.isArray);
 const all=groups.flat();
 for(const world of new Set(all.map(x=>x.world).filter(Boolean))){const group=all.filter(x=>x.world===world);if(legacyWindow(group)&&(world!==name||!windowOwned(group)))for(const x of group)x.disable=true;}
 const rows=all.filter(x=>x.world===name);
 if(!windowOwned(rows)){for(const x of rows)if(Object.hasOwn(PROSE_RULES,windowLabel(x)))x.disable=true;return;}
 const options=proseSettings(),valid=validator.safeParse(s).success;
 const pick=valid?windowPick(rows,s):x=>/^\[(\d{6}|篇章[A-Z]{3})\]/.test(windowLabel(x))?false:null;
 for(const x of rows){const rule=prosePick(x,options),on=rule===null?pick(x):(rows.filter(row=>windowLabel(row)===windowLabel(x)).length===1&&rule);if(on===null)continue;
  x.constant=true;x.disable=!on;
  const date=/^\[(\d{6})\]/.exec(windowLabel(x))?.[1];
  if(on&&date&&s)x.order=40;
 }
});
if(tavern_events.GENERATION_STARTED)listen(tavern_events.GENERATION_STARTED,(type,options,dryRun)=>{generationStarted(type,options,dryRun);return schedule()});
for(const e of ['GENERATION_ENDED','GENERATION_STOPPED','GENERATION_CANCELLED'])listen(tavern_events[e],generationEnded);
// Documented pre-generation hook, before the world-info keyword scan.
if(tavern_events.GENERATION_AFTER_COMMANDS)listen(tavern_events.GENERATION_AFTER_COMMANDS,async()=>{syncCast(state());await schedule(true)});
win.addEventListener('mojin-opening-ready',scheduleReady);
function scheduleReady(){return schedule()}
function destroy(){if(dead)return;dead=true;clearTimeout(runTimer);runTimer=null;runState=null;pendingUpdates.clear();clearTimeout(syncTimer);syncTimer=null;for(const stop of stops.splice(0))try{stop()}catch(_){}clearCast();win.removeEventListener('mojin-opening-ready',scheduleReady);window.removeEventListener('pagehide',destroy);if(win.__MJU_DATE_WINDOW__===controller)delete win.__MJU_DATE_WINDOW__;if(win.__MJU_EVENT_STATE__===eventStateController)delete win.__MJU_EVENT_STATE__;if(win.__MOJIN_PLOT_OWNER__?.destroy===destroy)delete win.__MOJIN_PLOT_OWNER__;}
win.__MOJIN_PLOT_OWNER__={destroy};window.addEventListener('pagehide',destroy,{once:true});
schedule();
waitGlobalInitialized('Mvu').then(()=>{
 if(dead)return;
 if(Mvu.events.VARIABLE_INITIALIZED)listen(Mvu.events.VARIABLE_INITIALIZED,()=>schedule());
 listen(Mvu.events.VARIABLE_UPDATE_STARTED,updateStarted);
 listen(Mvu.events.VARIABLE_UPDATE_ENDED,async(v,old)=>{
  const owner=updateOwner(v,old);
  try{
  if(!chatIdentity())return;
  if(owner&&(owner.ambiguous||owner.owner!==runtime())){
    retainSelected(v,old,false);return;
  }
  if(owner?.reply!=null&&owner.reply!==selectedReply()){retainSelected(v,old);return}
  const jump=win.__MJU_TIME_JUMP__;
  function finish(v,old){
  if(!validator.safeParse(v?.stat_data).success)return false;
  const settled=jump?.applyTarget(v,old);
  if(!settled && validator.safeParse(old?.stat_data).success)
    v.stat_data.篇章管理=structuredClone(old.stat_data.篇章管理);
  if(v?.stat_data?.篇章管理){
   const report=applyTurnOperations(v.stat_data,{knownEvents,chapterMeta:ARC_META,jump:!!settled,batch:settled?.batch,base:old?.stat_data,
    consent:next=>win.confirm('确认晋升至'+(next.rank||'Level 6')+'？'+(next.rank==='王冠'?'将舍弃记忆、形体和自我。':next.rank==='二元神'?'将离开现世进入自建相位。':'将永久改变能力层次。')+'取消则保留满进度。')});
   if(report.rejected.length){
     console.warn('[MJU 本轮操作]',report.rejected);
     win.toastr?.warning?.('有 '+report.rejected.length+' 项操作未生效。'+report.rejected[0].reason);
   }
  }
  if(v?.stat_data)updateHistoryLine(v.stat_data,old?.stat_data);
  if(settled)jump?.markSettled(v,settled);
   return !!settled;
  }
  if(jump?.holdUpdate(v,old,owner?.jump,finish))return;
  finish(v,old);
  if(v?.stat_data)await syncWindow(v.stat_data).catch(e=>console.warn('[MJU 日期窗口]',e));
  }finally{updateFinished(v,owner);}
 });
 schedule();
}).catch(e=>{if(!dead)console.warn('[MoJin MVU initialization]',e)});
