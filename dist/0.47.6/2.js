const enc=new TextEncoder();
const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
const rotr=(x,n)=>(x>>>n)|(x<<(32-n));
function sha256Fallback(bytes){
 const padded=new Uint8Array(Math.ceil((bytes.length+9)/64)*64);padded.set(bytes);padded[bytes.length]=128;
 const view=new DataView(padded.buffer);view.setUint32(padded.length-8,Math.floor(bytes.length/0x20000000));view.setUint32(padded.length-4,bytes.length*8);
 const h=new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]),w=new Uint32Array(64);
 for(let off=0;off<padded.length;off+=64){
  for(let i=0;i<16;i++)w[i]=view.getUint32(off+i*4);
  for(let i=16;i<64;i++){const a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(rotr(a,7)^rotr(a,18)^(a>>>3))+w[i-7]+(rotr(b,17)^rotr(b,19)^(b>>>10)))>>>0;}
  let [a,b,c,d,e,f,g,j]=h;
  for(let i=0;i<64;i++){const t1=(j+(rotr(e,6)^rotr(e,11)^rotr(e,25))+((e&f)^(~e&g))+K[i]+w[i])>>>0;const t2=((rotr(a,2)^rotr(a,13)^rotr(a,22))+((a&b)^(a&c)^(b&c)))>>>0;j=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;}
  [a,b,c,d,e,f,g,j].forEach((x,i)=>h[i]=(h[i]+x)>>>0);
 }
 return [...h].map(x=>x.toString(16).padStart(8,'0')).join('');
}
async function digest(text,crypto=globalThis.crypto){const b=enc.encode(text);if(crypto?.subtle)try{return [...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(_){}return sha256Fallback(b);}
// Download and verify the pinned entry. Preload direct imports before executing
// any code. Never repeat module evaluation based on a thrown error message.
async function pinnedImport(label,primary,hash){
 const hosts=['testingcf.jsdelivr.net','cdn.jsdelivr.net'];
 const key='mojin:dependency:'+hash;
 let text='',last,preferred;
 try{text=localStorage.getItem(key)||'';preferred=localStorage.getItem(key+':host')}catch{}
 const order=h=>hosts.includes(h)?[h,...hosts.filter(x=>x!==h)]:hosts;
 if(!text||await digest(text)!==hash){
  text='';
  for(const host of order(preferred)){
   const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),15000);
   try{
    const r=await fetch(primary.replace(hosts[0],host),{credentials:'omit',signal:ac.signal});
    if(!r.ok)throw Error('HTTP '+r.status);
    const body=await r.text();
    if(await digest(body)!==hash)throw Error('文件校验失败');
    text=body;preferred=host;
    try{localStorage.setItem(key,text);localStorage.setItem(key+':host',host)}catch{}
    break;
   }catch(e){last=e}finally{clearTimeout(timer)}
  }
 }
 if(!text)throw Error(label+' 下载或校验失败：'+last?.message);
 const imports=/(\bfrom|\bimport)(\s*['"])(https:\/\/testingcf\.jsdelivr\.net\/npm\/[^'"]+)/g;
 const links=[...new Set([...text.matchAll(imports)].map(m=>m[3]))];
 const preload=url=>new Promise((resolve,reject)=>{
   const link=document.createElement('link');
   if(!link.relList.supports?.('modulepreload')){resolve();return}
   const done=ok=>{clearTimeout(timer);link.onload=link.onerror=null;link.remove();if(ok)resolve();else reject(Error(url))};
   const timer=setTimeout(()=>done(false),25000);
   link.rel='modulepreload';link.crossOrigin='anonymous';link.href=url;
   link.onload=()=>done(true);link.onerror=()=>done(false);
   document.head.append(link);
 });
 const selected=new Map();
 await Promise.all(links.map(async url=>{
  for(const host of order(preferred)){
   const target=url.replace(hosts[0],host);
   try{await preload(target);selected.set(url,target);return}catch{}
  }
  throw Error(label+' 下游依赖无法加载：'+url.split('/npm/')[1]);
 }));
 const code=text.replace(imports,(_,kind,quote,url)=>kind+quote+selected.get(url));
 const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
 try{return await import(url)}
 catch(e){throw Error(label+' 初始化失败，已停止重试：'+e.message)}
 finally{URL.revokeObjectURL(url)}
}

const {registerMvuSchema}=await pinnedImport("变量结构注册","https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource@a796a5da2cc5993182d2ed44ddefac156e11af1c/dist/util/mvu_zod.js","e540ab99589ad83de1495056a84693bda00af92f8848926bcb9a53b9263a0302");
const knownEvents=new Set(["ACF-621009-A","ACF-911231-A","ACF-911231-B","SIS-130101-A","SIS-130101-B","LAW-150101-A","END-160101-A","END-160101-B","END-160101-C","END-160101-D","IDX-170101-A","TRE-170101-A","DAI-170101-A","DAI-170101-B","MEN-170101-A","LEM-180101-A","LEM-180101-B","LEM-180101-C","ANG-180401-A","ANG-180401-B","DAI-180401-A","DAI-180401-B","DAI-180401-C","DAI-180401-D","DAI-180401-E","DAI-180401-F","DAI-180401-G","DAI-180401-H","MAY-180601-A","MAY-180601-B","IDX-180701-A","MEN-180701-A","MEN-180801-A","MEN-180801-B","MEN-180801-C","MEN-180801-D","MEN-180801-E","MEN-180801-F","MEN-180801-G","MEN-180801-H","MEN-180801-I","LEM-181001-A","LEM-181001-B","SIS-181201-A","SIS-181201-B","LEM-190401-A","LEM-190401-B","SIS-190511-A","SIS-190511-B","IDX-190617-A","IDX-190617-B","LEM-190623-A","ABL-190701-A","ABL-190705-A","BLD-190708-A","LEM-190711-A","LEM-190711-B","LEM-190711-C","IDX-190711-A","LEM-190712-A","LEM-190712-B","IDX-190712-A","LEM-190712-C","LEM-190712-D","LEM-190713-A","LEM-190713-B","IDX-190713-A","IDX-190714-A","LEM-190714-A","LEM-190714-B","LEM-190715-A","LEM-190715-B","IDX-190715-A","IDX-190715-B","IDX-190716-A","LEM-190716-A","LEM-190716-B","LEM-190717-A","LEM-190717-B","LEM-190717-C","LEM-190718-A","LEM-190718-B","LEM-190718-C","LEM-190718-D","LEM-190719-A","LEM-190719-B","LEM-190719-C","LEM-190719-D","IDX-190719-A","LEM-190720-A","IDX-190720-A","LEM-190720-B","LEM-190720-C","IDX-190720-B","IDX-190720-C","LEM-190721-A","LEM-190721-B","LEM-190722-A","LEM-190722-B","LEM-190722-C","LEM-190722-D","LEM-190723-A","LEM-190723-B","LEM-190723-C","LEM-190723-D","LEM-190723-E","LEM-190723-F","LEM-190723-G","IDX-190724-A","IDX-190724-B","LEM-190725-A","LEM-190725-B","IDX-190725-A","LEM-190726-A","IDX-190726-A","IDX-190727-A","IDX-190727-B","IDX-190728-A","IDX-190728-B","IDX-190728-C","LEM-190728-A","LEM-190729-A","LEM-190729-B","BSP-190730-A","BSP-190730-B","BSP-190730-C","BSP-190731-A","BSP-190731-B","BSP-190731-C","BSP-190801-A","BSP-190801-B","SIV-190801-A","SIV-190801-B","BSP-190802-A","BSP-190802-B","BSP-190802-C","BSP-190802-D","ENG-190803-A","ENG-190803-B","ENG-190803-C","ENG-190804-A","POL-190804-A","POL-190804-B","ENG-190804-B","POL-190805-A","POL-190805-B","POL-190805-C","POL-190806-A","POL-190806-B","POL-190806-C","BLD-190806-A","POL-190807-A","POL-190807-B","POL-190807-C","POL-190807-D","BLD-190807-A","BLD-190807-B","BLD-190807-C","POL-190808-A","POL-190808-B","POL-190808-C","BLD-190808-A","BLD-190808-B","POL-190809-A","POL-190809-B","SIS-190810-A","SIS-190810-B","SIS-190811-A","SIS-190812-A","SIS-190813-A","SIS-190813-B","SIS-190814-A","SIS-190815-A","SIS-190815-B","SIS-190816-A","SIS-190817-A","SIS-190818-A","SIS-190819-A","SIS-190819-B","SIS-190820-A","SIS-190820-B","SIS-190821-A","SIS-190821-B","SIS-190821-C","SIS-190822-A","SIS-190822-B","SIS-190822-C","SIS-190823-A","SIS-190824-A","SIS-190825-A","POL-190826-A","REV-190826-A","ANG-190826-A","ANG-190827-A","REV-190827-A","REV-190827-B","REV-190827-C","AUG-190827-A","REV-190828-A","ANG-190828-A","AUG-190828-A","REV-190829-A","ANG-190829-A","AUG-190829-A","REV-190830-A","REV-190830-B","ANG-190830-A","AUG-190830-A","AUG-190831-A","AUG-190831-B","AUG-190831-C","DAI-190901-A","HYO-190901-A","HYO-190901-B","NEC-190901-A","RIN-190902-A","ART-190902-A","NEC-190902-A","ART-190903-A","RIN-190903-A","NEC-190903-A","NEC-190904-A","ART-190904-A","RIN-190905-A","DAI-190905-A","NEC-190905-A","ART-190905-A","MAR-190906-A","LAW-190906-A","MAR-190907-A","LAW-190907-A","LAW-190908-A","LAW-190909-A","LAW-190910-A","END-190911-A","END-190911-B","END-190912-A","TRE-190913-A","END-190913-A","DAI-190914-A","TRE-190914-A","TRE-190914-B","TRE-190914-C","TRE-190914-D","END-190914-A","TRE-190915-A","END-190915-A","TRE-190916-A","END-190916-A","END-190917-A","END-190917-B","END-190917-C","END-190918-A","END-190918-B","END-190918-C","END-190918-D","END-190918-E","DAI-190919-A","CRS-190919-A","DAI-190920-A","DAI-190920-B","CRS-190920-A","DAI-190921-A","DAI-190921-B","DAI-190922-A","DAI-190922-B","DAI-190922-C","DAI-190922-D","DAI-190922-E","DAI-190922-F","DAI-190922-G","DAI-190923-A","DAI-190924-A","DAI-190925-A","DRM-190926-A","QUE-190926-A","QUE-190927-A","DRM-190927-A","DRM-190927-B","QUE-190928-A","DRM-190928-A","DRM-190928-B","DRM-190929-A","SEP-190929-A","SEP-190929-B","DRM-190930-A","SEP-190930-A","SEP-190930-B","SEP-190930-C","DRM-191001-A","BAT-191001-A","SEP-191001-A","DRM-191002-A","BAT-191002-A","DRM-191003-A","BAT-191003-A","DRM-191004-A","BAT-191005-A","DRM-191005-A","DRM-191005-B","BAT-191006-A","CWD-191006-A","CWD-191007-A","CWD-191007-B","BAT-191008-A","CWD-191008-A","BAT-191009-A","BAT-191009-B","BAT-191009-C","BAT-191009-D","BAT-191009-E","BAT-191009-F","BAT-191009-G","BAT-191009-H","DRM-191010-A","WAT-191010-A","DRM-191011-A","WAT-191011-A","WAT-191012-A","DRM-191012-A","WAT-191013-A","DRM-191013-A","GEM-191014-A","HAL-191014-A","GEM-191015-A","HAL-191015-A","HAL-191016-A","GEM-191016-A","HAL-191016-B","ESC-191017-A","ESC-191017-B","ESC-191018-A","ESC-191018-B","WWT-191019-A","WWT-191020-A","WWT-191020-B","WWT-191021-A","WWT-191022-A","WWT-191023-A","WWT-191024-A","WWT-191025-A","WWT-191025-B","WWT-191026-A","WWT-191026-B","WWT-191027-A","WWT-191028-A","WWT-191028-B","WWT-191029-A","WWT-191029-B","WWT-191030-A","WWT-191030-B","WWT-191030-C","NEW-191031-A","ESC-191031-A","NEW-191031-B","NEW-191101-A","NEW-191101-B","NEW-191102-A","NEW-191103-A","NEW-191103-B","NEW-191104-A","NEW-191105-A","NEW-191105-B","RAD-191106-A","RAD-191106-B","RAD-191107-A","RAD-191107-B","RAD-191107-C","RAD-191108-A","HAW-191109-A","HAW-191110-A","HAW-191110-B","HAW-191111-A","HAW-191111-B","BAG-191112-A","BAG-191113-A","BAG-191113-B","BAG-191114-A","BAG-191114-B","ICH-191115-A","ICH-191115-B","ICH-191115-C","ICH-191116-A","ICH-191116-B","ICH-191116-C","ICH-191117-A","ICH-191117-B","OTH-191118-A","OTH-191118-B","OTH-191118-C","OTH-191119-A","OTH-191119-B","OTH-191119-C","OTH-191120-A","OTH-191120-B","OTH-191121-A","OTH-191122-A","MEN-191122-A","HRS-191123-A","HRS-191123-B","HRS-191124-A","HRS-191124-B","RES-191125-A","RES-191125-B","RES-191126-A","RES-191126-B","RES-191127-A","RES-191127-B","RES-191128-A","RES-191129-A","RES-191129-B","MON-191130-A","RES-191130-A","MON-191201-A","GER-191201-A","GER-191201-B","MON-191202-A","KAM-191202-A","KAM-191202-B","MON-191203-A","KAM-191203-A","KAM-191204-A","KAM-191204-B","KAM-191205-A","KAM-191205-B","KAM-191206-A","KAM-191206-B","HOT-191207-A","HOT-191207-B","RET-191208-A","HOT-191208-A","RET-191209-A","RET-191210-A","HOT-191210-A","ALE-191210-A","ALE-191211-A","ALE-191211-B","ALE-191212-A","ALE-191212-B","CRO-191212-A","CRO-191213-A","ARM-191213-A","ARM-191214-A","CRO-191214-A","CRO-191214-B","CRO-191215-A","CRO-191215-B","CRO-191216-A","CRO-191216-B","CRO-191216-C","CRO-191217-A","CRO-191217-B","CRO-191217-C","CRO-191217-D","GOL-191218-A","GOL-191218-B","GOL-191219-A","DEM-191219-A","DEM-191219-B","DEM-191219-C","DEM-191220-A","DEM-191220-B","DEM-191221-A","DEM-191221-B","DIV-191221-A","DEM-191221-C","DIV-191222-A","DIV-191222-B","DIV-191223-A","DIV-191223-B","DIV-191223-C"]);
const canonChapters=new Set(["ACF","LEM","IDX","BSP","SIV","ENG","POL","BLD","SIS","REV","ANG","AUG","HYO","DAI","NEC","ART","RIN","MAR","LAW","END","TRE","CRS","QUE","DRM","SEP","BAT","CWD","WAT","GEM","HAL","ESC","WWT","NEW","RAD","HAW","BAG","ICH","OTH","MEN","HRS","RES","MON","GER","KAM","HOT","RET","ALE","CRO","ARM","GOL","DEM","DIV","MAY","ABL"]);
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
export function createSchema(z) {
 const str=z.string(), obj=x=>z.object(x).strict(), map=v=>z.record(str.min(1),v);
 const day=str.regex(/^\d{4}-\d{2}-\d{2}$/).refine(v=>{const d=new Date(v+'T00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===v});
 const clock=str.regex(/^([01]\d|2[0-3]):[0-5]\d$/),id=str.refine(k=>canonChapters.has(k));
 const abilityName=str.refine(name=>name.trim().length>0&&!['constructor','prototype','__proto__'].includes(name.trim()),'能力名须为非空且有效的名称');


 const ability=hero=>{
  const abilityData={效果:str.default('')};
  if(hero)abilityData.进度=z.number().int().nonnegative().default(0);
  return z.union([
   obj({体系:z.literal('科学侧'),等级:z.number().int().min(0).max(6).nullable(),...abilityData}),
   obj({体系:z.literal('魔法侧'),路径:z.enum(["Kabbalah","Qliphoth"]),层级:str,位阶:str,魔法名:str.default(""),...abilityData}),
   obj({体系:z.literal('其他'),...abilityData})
 ]);


 };
 function validNpc(n){
 return typeof n==='string'&&n===n.trim()&&/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ·・•’'&-]{0,39}$/u.test(n)&&
 !Object.hasOwn(Object.prototype,n)&&!['prototype','主角','玩家','我','未知','未知说话人','系统','旁白','能力','术式'].includes(n);
}
 const name=str.refine(n=>profiles.canon(n)||validNpc(n),'人物姓名格式无效');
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
 const eventList=z.array(str.refine(v=>knownEvents.has(v))).refine(a=>new Set(a).size===a.length);

 const line=obj({排除:eventList.optional(),已完成:eventList.default([]),中止:z.literal(true).optional()});
 const impact={实际时间:str.optional(),适用范围:eventList.optional(),持续约束:str.optional()};
 const fields={来源:str.trim().min(1),事实:str.trim().min(1),...impact};
 const change=obj({...fields,替代完成:z.literal(true).optional()});
 const eventId=str.refine(v=>knownEvents.has(v));
 function cleanTurnOperations(input, operation, warn) {
  if (!Array.isArray(input)) return input;
  const keep = [], rejected = [];
  for (const [i, raw] of input.entries()) {
    let item = raw;
    if (item && typeof item === 'object' && !Array.isArray(item) && Object.hasOwn(item, 'type')) {
      const {type, ...rest} = item;
      if (Object.hasOwn(rest, '类型') && rest.类型 !== type) {
        rejected.push([i + 1, '操作类型冲突']);
        continue;
      }
      item = {...rest, 类型: type};
    }
    const parsed = operation.safeParse(item);
    if (parsed.success) keep.push(parsed.data);
    else rejected.push([i + 1, '类型、编号或字段不合规']);
  }
  if (rejected.length) warn(rejected);
  return keep;
}
 const operation=z.union([

  obj({类型:z.literal('完成篇章'),篇章:z.array(id).min(1)}),
  obj({类型:z.enum(['批量完成','批量排除']),事件:z.array(eventId).min(1)}),
  obj({类型:z.literal('完成'),事件:eventId,实际结果:str.trim().min(1).optional(),...impact})
   .refine(op=>!!op.实际结果||(op.适用范围===undefined&&op.持续约束===undefined)),
  obj({类型:z.enum(['排除','恢复']),事件:eventId}),
  obj({类型:z.literal('更新篇章'),篇章:id,中止:z.literal(true).optional(),焦点:z.boolean().optional()}),
  obj({类型:z.literal('能力成长'),档次:z.enum(['无成长','有效练习','克服限制','重大成果']),满足突破:z.boolean()}),
  obj({类型:z.literal('新增世界线变动'),...fields}),
  obj({类型:z.enum(['归档人物','恢复人物','入场','离场']),姓名:str.min(1)})
 ]);
 // MVU attaches these two transient views before patch validation and removes them after the update.
 const transient=obj({display_data:z.unknown().optional(),delta_data:z.unknown().optional()});
 return obj({$internal:transient.optional(),本轮操作:z.preprocess(
   input=>cleanTurnOperations(input,operation,issues=>{
     console.warn('[MJU 本轮操作] 已跳过无效项（序号、原因）',issues);
     if(typeof window!=='undefined')window.parent?.toastr?.warning?.('本轮操作有 '+issues.length+' 项格式错误，已跳过。首项序号 '+issues[0][0]+'，'+issues[0][1]);
   }),z.array(operation).refine(items=>items.length<=100||(typeof window!=='undefined'&&window.parent?.__MJU_TIME_JUMP__?.active?.()===true),'普通回合最多100项')).default([]),时空:obj({日期:day.refine(date=>date>='1962-10-10','建档及剧情日期须在学园都市建立后'),时间:clock,地点:str}),
 篇章管理:obj({焦点篇章:id.nullable(),焦点模式:z.enum(['自动','手动']).optional(),篇章:z.record(id,line)}).strip(),
 世界线变动:z.record(str.regex(/^W\d{3,}$/),change),
 主角:hero,人物:z.record(name,person)})
 .refine(s=>Object.entries(s.篇章管理.篇章).every(([k,v])=>[...v.已完成,...(v.排除??[])].every(n=>n.split("-")[0]===k)&&!v.排除?.some(n=>v.已完成.includes(n))),"事件与篇章不符")
 
 .refine(s=>!s.篇章管理.焦点篇章||canonChapters.has(s.篇章管理.焦点篇章)||Object.hasOwn(s.篇章管理.篇章,s.篇章管理.焦点篇章),'焦点篇章不存在')
  .refine(s=>!Object.hasOwn(s.人物,s.主角.姓名),'主角不能重复建档');
}

export const Schema = createSchema(z).transform(data=>{const lines=data.篇章管理.篇章;const founding=lines.ACF??={已完成:[]};if(!founding.已完成.includes('ACF-621009-A'))founding.已完成.unshift('ACF-621009-A');return profiles.refresh(data);});
$(()=>registerMvuSchema(Schema));
