// Replace both branches of the old 2019-only age template at build time.
const oldAgeBlock=/<% if \(__mjuEvent\.date && __mjuEvent\.date\.slice\(0,4\)!=='2019'\) \{ %>\n *- 2019年参考年龄：\d+岁；当前年龄依同期记录，不能直接沿用\n<% \} else \{ %>\n *- \d+岁\n<% \} %>\n/g;
const labels={
 御坂美琴:'官方月日，年份为卡内自设',
 '亚雷斯塔·克劳利':'原卡明载',
 '雷蒂丽·坦格洛德':'原卡年份，月日为卡内自设'
};
const memorial=new Set([261,293,297,322,383,385,400,413,415,419]);
const artificial=new Set([305,306,316,342,350,594,595]);
// Historical ages, dialogue and descriptions of physical development stay in context.
const descriptions={
 292:['年龄成谜，但拥有着成熟的气质','气质成熟'],
 391:['被学园都市开发制造，年龄未知，看起来16岁左右','由学园都市开发制造，外貌如高中生'],
 368:['本质上就是个12岁的小孩','仍有孩子气的一面'],
 350:['外表年龄约为初中生','外表如初中生'],
 342:['生理年龄20岁','身体发育已达成年阶段'],
 385:['0岁，未出产的胎儿','尚未出生的胎儿'],
 347:['30岁成年男性','成年男性'],
 389:['改造人，年龄未知','改造人'],
 383:['外貌18岁，实际年龄不明','外貌如年轻女性'],
 316:['16岁(外表)','外表如高中生'],
 314:['经历了无数岁月，年龄超过千岁','经历了漫长的岁月'],
 417:['50岁左右的中年人','中年人'],
 376:['被魔法组织开发制造，年龄未知，看起来20岁左右','由魔法组织开发制造，外貌如年轻成人'],
 315:['已经29岁了还一直处于单身状态','一直处于单身状态'],
 343:['真实年龄极大，算得上是个老太婆；外表年龄25~30岁','实际经历的岁月远超外表所示'],
 418:['60岁左右的老人','老人'],
 356:['外表年龄看起来非常年轻','外表非常年轻'],
 306:['生理年龄10岁','身体尚处于儿童发育阶段']
};
export function writeBirthdays(entries,dates){
 const seen=new Set();
 for(const e of entries){
  if(!e.comment.startsWith('[人物]'))continue;
  const name=e.comment.replace(/^\[人物\]|\[mvu_plot\]$/g,''),date=dates[name];
  if(!date||seen.has(name))throw Error('生日表与人物不匹配 '+name);
  seen.add(name);
  const full=date.length===10,iso=full?date:'2000-'+date;
  if(new Date(iso).toISOString().slice(0,10)!==iso)throw Error('生日无效 '+name);
  const note=labels[name]??(memorial.has(e.id)?'卡内自设纪念日，不作出生日期':artificial.has(e.id)?'卡内自设，按诞生日计':'卡内自设');
  let text=e.content.replace(oldAgeBlock,'').replace(/^ *- (?:50岁上下|数百岁|年龄未知|100岁以上|超过4000岁|年龄未知，但超过千岁|约300岁|年近30岁|15岁左右|70岁以上|年龄不明，但绝对超过30岁)\n/gm,'');
  if(e.id===385)text=text.replaceAll('      - 母亲:\n          - 基础:', '      - 母亲:\n<% if (__mjuEvent.date >= \'2000-03-21\') { %>\n          - 生日: 2000-03-21（卡内自设）\n<% } %>\n          - 基础:');
  if(descriptions[e.id])text=text.replaceAll(...descriptions[e.id]);
  text=text.replaceAll('外貌18岁','外貌如年轻人').replaceAll('外貌16岁','外貌如高中生');
  // Use the original profile visibility gate, including both identities of entry 383.
  e.content=text.replace(/^( +)- 档案时点: .*$/gm,(line,pad)=>{
   const birthday=pad+'- 生日: '+date+'（'+note+'）';
   return line+'\n'+(full?"<% if (__mjuEvent.date >= '"+date+"') { %>\n"+birthday+"\n<% } %>":birthday);
  });
  if(!e.content.includes('- 生日: ')||e.content.includes('参考年龄'))throw Error('未替换生日 '+name);
 }
 if(seen.size!==Object.keys(dates).length)throw Error('生日表存在未使用人物');
 const uk=entries.find(x=>x.id===472);
 for(const [age,date] of [['年龄50岁左右，但','1968-11-23'],['30岁出头，','1988-03-06'],['25岁，','1994-06-14'],['24岁，','1995-02-09']]){
  uk.content=uk.content.replace('- '+age,"<% if (__mjuEvent.date >= '"+date+"') { %>\n              - 生日: "+date+'（卡内自设）\n<% } %>\n              - ');
 }
}
