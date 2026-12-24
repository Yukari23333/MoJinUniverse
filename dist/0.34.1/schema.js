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
const knownEvents=new Set(["ACF-621009-A","ACF-911231-A","ACF-911231-B","SIS-130101-A","SIS-130101-B","LAW-150101-A","END-160101-A","END-160101-B","END-160101-C","END-160101-D","IDX-170101-A","TRE-170101-A","DAI-170101-A","DAI-170101-B","MEN-170101-A","LEM-180101-A","LEM-180101-B","LEM-180101-C","ANG-180401-A","ANG-180401-B","DAI-180401-A","DAI-180401-B","DAI-180401-C","DAI-180401-D","DAI-180401-E","DAI-180401-F","DAI-180401-G","DAI-180401-H","MAY-180601-A","MAY-180601-B","IDX-180701-A","MEN-180701-A","MEN-180801-A","MEN-180801-B","MEN-180801-C","MEN-180801-D","MEN-180801-E","MEN-180801-F","MEN-180801-G","MEN-180801-H","MEN-180801-I","LEM-181001-A","LEM-181001-B","SIS-181201-A","SIS-181201-B","LEM-190401-A","LEM-190401-B","SIS-190511-A","SIS-190511-B","IDX-190617-A","IDX-190617-B","LEM-190623-A","ABL-190701-A","ABL-190705-A","BLD-190708-A","LEM-190711-A","LEM-190711-B","LEM-190711-C","IDX-190711-A","LEM-190712-A","LEM-190712-B","LEM-190712-C","LEM-190712-D","IDX-190712-A","LEM-190713-A","LEM-190713-B","IDX-190713-A","LEM-190714-A","LEM-190714-B","IDX-190714-A","LEM-190715-A","LEM-190715-B","IDX-190715-A","IDX-190715-B","IDX-190716-A","LEM-190716-A","LEM-190716-B","LEM-190717-A","LEM-190717-B","LEM-190717-C","LEM-190718-A","LEM-190718-B","LEM-190718-C","LEM-190718-D","LEM-190719-A","LEM-190719-B","LEM-190719-C","LEM-190719-D","IDX-190719-A","IDX-190720-A","LEM-190720-A","LEM-190720-B","LEM-190720-C","IDX-190720-B","IDX-190720-C","LEM-190721-A","LEM-190721-B","LEM-190722-A","LEM-190722-B","LEM-190722-C","LEM-190722-D","LEM-190723-A","LEM-190723-B","LEM-190723-C","LEM-190723-D","LEM-190723-E","LEM-190723-F","LEM-190723-G","IDX-190724-A","IDX-190724-B","LEM-190725-A","LEM-190725-B","IDX-190725-A","LEM-190726-A","IDX-190726-A","IDX-190727-A","IDX-190727-B","IDX-190728-A","LEM-190728-A","IDX-190728-B","IDX-190728-C","LEM-190729-A","LEM-190729-B","BSP-190730-A","BSP-190730-B","BSP-190730-C","BSP-190731-A","BSP-190731-B","BSP-190731-C","BSP-190801-A","BSP-190801-B","SIV-190801-A","SIV-190801-B","BSP-190802-A","BSP-190802-B","BSP-190802-C","BSP-190802-D","ENG-190803-A","ENG-190803-B","ENG-190803-C","POL-190804-A","POL-190804-B","ENG-190804-A","ENG-190804-B","POL-190805-B","POL-190805-C","POL-190805-A","POL-190806-A","POL-190806-B","POL-190806-C","BLD-190806-A","POL-190807-A","POL-190807-B","POL-190807-C","POL-190807-D","BLD-190807-A","BLD-190807-B","BLD-190807-C","POL-190808-A","POL-190808-B","POL-190808-C","BLD-190808-B","BLD-190808-A","POL-190809-B","POL-190809-A","SIS-190810-A","SIS-190810-B","SIS-190811-A","SIS-190812-A","SIS-190813-A","SIS-190813-B","SIS-190814-A","SIS-190815-A","SIS-190815-B","SIS-190816-A","SIS-190817-A","SIS-190818-A","SIS-190819-A","SIS-190819-B","SIS-190820-A","SIS-190820-B","SIS-190821-A","SIS-190821-B","SIS-190821-C","SIS-190822-A","SIS-190822-B","SIS-190822-C","SIS-190823-A","SIS-190824-A","SIS-190825-A","POL-190826-A","REV-190826-A","ANG-190826-A","REV-190827-A","REV-190827-B","REV-190827-C","ANG-190827-A","AUG-190827-A","REV-190828-A","ANG-190828-A","AUG-190828-A","REV-190829-A","ANG-190829-A","AUG-190829-A","REV-190830-A","REV-190830-B","ANG-190830-A","AUG-190830-A","AUG-190831-C","AUG-190831-A","AUG-190831-B","DAI-190901-A","HYO-190901-A","HYO-190901-B","NEC-190901-A","RIN-190902-A","NEC-190902-A","ART-190902-A","RIN-190903-A","NEC-190903-A","ART-190903-A","NEC-190904-A","ART-190904-A","RIN-190905-A","DAI-190905-A","NEC-190905-A","ART-190905-A","MAR-190906-A","LAW-190906-A","MAR-190907-A","LAW-190907-A","LAW-190908-A","LAW-190909-A","LAW-190910-A","END-190911-A","END-190911-B","END-190912-A","TRE-190913-A","END-190913-A","DAI-190914-A","TRE-190914-A","TRE-190914-B","TRE-190914-C","TRE-190914-D","END-190914-A","TRE-190915-A","END-190915-A","TRE-190916-A","END-190916-A","END-190917-A","END-190917-B","END-190917-C","END-190918-A","END-190918-B","END-190918-C","END-190918-D","END-190918-E","CRS-190919-A","DAI-190919-A","DAI-190920-A","DAI-190920-B","CRS-190920-A","DAI-190921-A","DAI-190921-B","DAI-190922-A","DAI-190922-B","DAI-190922-C","DAI-190922-D","DAI-190922-E","DAI-190922-F","DAI-190922-G","DAI-190923-A","DAI-190924-A","DAI-190925-A","DRM-190926-A","QUE-190926-A","DRM-190927-A","DRM-190927-B","QUE-190927-A","DRM-190928-A","DRM-190928-B","QUE-190928-A","DRM-190929-A","SEP-190929-A","SEP-190929-B","SEP-190930-A","DRM-190930-A","SEP-190930-B","SEP-190930-C","DRM-191001-A","BAT-191001-A","SEP-191001-A","DRM-191002-A","BAT-191002-A","DRM-191003-A","BAT-191003-A","DRM-191004-A","DRM-191005-A","DRM-191005-B","BAT-191005-A","BAT-191006-A","CWD-191006-A","CWD-191007-A","CWD-191007-B","BAT-191008-A","CWD-191008-A","BAT-191009-A","BAT-191009-B","BAT-191009-C","BAT-191009-D","BAT-191009-E","BAT-191009-F","BAT-191009-G","BAT-191009-H","DRM-191010-A","WAT-191010-A","DRM-191011-A","WAT-191011-A","DRM-191012-A","WAT-191012-A","DRM-191013-A","WAT-191013-A","GEM-191014-A","HAL-191014-A","GEM-191015-A","HAL-191015-A","HAL-191016-A","GEM-191016-A","HAL-191016-B","ESC-191017-A","ESC-191017-B","ESC-191018-A","ESC-191018-B","WWT-191019-A","WWT-191020-A","WWT-191020-B","WWT-191021-A","WWT-191022-A","WWT-191023-A","WWT-191024-A","WWT-191025-A","WWT-191025-B","WWT-191026-A","WWT-191026-B","WWT-191027-A","WWT-191028-A","WWT-191028-B","WWT-191029-A","WWT-191029-B","WWT-191030-A","WWT-191030-B","WWT-191030-C","NEW-191031-A","ESC-191031-A","NEW-191031-B","NEW-191101-A","NEW-191101-B","NEW-191102-A","NEW-191103-A","NEW-191103-B","NEW-191104-A","NEW-191105-A","NEW-191105-B","RAD-191106-A","RAD-191106-B","RAD-191107-A","RAD-191107-B","RAD-191107-C","RAD-191108-A","HAW-191109-A","HAW-191110-A","HAW-191110-B","HAW-191111-A","HAW-191111-B","BAG-191112-A","BAG-191113-A","BAG-191113-B","BAG-191114-A","BAG-191114-B","ICH-191115-A","ICH-191115-B","ICH-191115-C","ICH-191116-A","ICH-191116-B","ICH-191116-C","ICH-191117-A","ICH-191117-B","OTH-191118-A","OTH-191118-B","OTH-191118-C","OTH-191119-A","OTH-191119-B","OTH-191119-C","OTH-191120-A","OTH-191120-B","OTH-191121-A","MEN-191122-A","OTH-191122-A","HRS-191123-A","HRS-191123-B","HRS-191124-A","HRS-191124-B","RES-191125-B","RES-191125-A","RES-191126-A","RES-191126-B","RES-191127-A","RES-191127-B","RES-191128-A","RES-191129-A","RES-191129-B","MON-191130-A","RES-191130-A","MON-191201-A","GER-191201-A","GER-191201-B","MON-191202-A","KAM-191202-A","KAM-191202-B","MON-191203-A","KAM-191203-A","KAM-191204-A","KAM-191204-B","KAM-191205-A","KAM-191205-B","KAM-191206-A","KAM-191206-B","HOT-191207-A","HOT-191207-B","RET-191208-A","HOT-191208-A","RET-191209-A","RET-191210-A","HOT-191210-A","ALE-191210-A","ALE-191211-A","ALE-191211-B","CRO-191212-A","ALE-191212-A","ALE-191212-B","CRO-191213-A","ARM-191213-A","CRO-191214-A","CRO-191214-B","ARM-191214-A","CRO-191215-A","CRO-191215-B","CRO-191216-A","CRO-191216-B","CRO-191216-C","CRO-191217-A","CRO-191217-B","CRO-191217-C","CRO-191217-D","GOL-191218-A","GOL-191218-B","DEM-191219-A","GOL-191219-A","DEM-191219-B","DEM-191219-C","DEM-191220-A","DEM-191220-B","DEM-191221-A","DEM-191221-B","DIV-191221-A","DEM-191221-C","DIV-191222-A","DIV-191222-B","DIV-191223-A","DIV-191223-B","DIV-191223-C"]);
const canonChapters=new Set(["ACF","LEM","IDX","BSP","SIV","ENG","POL","BLD","SIS","REV","ANG","AUG","HYO","DAI","NEC","ART","RIN","MAR","LAW","END","TRE","CRS","QUE","DRM","SEP","BAT","CWD","WAT","GEM","HAL","ESC","WWT","NEW","RAD","HAW","BAG","ICH","OTH","MEN","HRS","RES","MON","GER","KAM","HOT","RET","ALE","CRO","ARM","GOL","DEM","DIV","MAY","ABL"]);
export function createSchema(z) {
 const str=z.string(), obj=x=>z.object(x).strict(), map=v=>z.record(str.min(1),v);
 const day=str.regex(/^\d{4}-\d{2}-\d{2}$/).refine(v=>{const d=new Date(v+'T00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===v});
 const clock=str.regex(/^([01]\d|2[0-3]):[0-5]\d$/),id=str.regex(/^[A-Z]{3}$/);
 const abilityName=str.refine(name=>name.trim().length>0&&!['constructor','prototype','__proto__'].includes(name.trim()),'能力名须为非空且有效的名称');

 const abilityData={进度:z.number().int().nonnegative(),效果:str};
 const ability=z.union([
   obj({体系:z.literal('科学侧'),等级:z.number().int().min(0).max(6).nullable(),...abilityData}),
   obj({体系:z.literal('魔法侧'),路径:str,层级:str,位阶:str,魔法名:str,...abilityData}),
   obj({体系:z.literal('其他'),...abilityData})
 ]);

 const profile={性别:str.nullable(),年龄:z.number().int().nonnegative().nullable(),身份:str,外貌:str,能力:z.record(abilityName,ability),关系:map(str)};
 const hero=obj({姓名:str.min(1),...profile});
 const name=str.refine(k=>k===k.trim()&&k.length>0&&!['__proto__','prototype','constructor'].includes(k),'人物姓名无效');
 const person=obj({...profile,分组:z.enum(['在场','不在场','已归档']),地点:str,主角知情:z.boolean()});
 const eventList=z.array(str.refine(v=>knownEvents.has(v))).refine(a=>new Set(a).size===a.length);
 const line=obj({排除:eventList.transform(ids=>ids.filter(id=>id!=='ACF-621009-A')).optional(),已完成:eventList.default([]),状态:z.enum(['进行中','暂停','已结束','已中止']).optional(),中止:z.boolean().optional(),进展:str,参与:z.enum(['直接','间接','未参与']).optional(),名称:str.optional()});
 const change=obj({来源:str.min(1),事实:str.min(1),实际时间:str.optional(),待核对事件:eventList,适用范围:z.array(str).optional(),持续约束:str.optional()});

 const eventId=str.refine(v=>knownEvents.has(v));
 function cleanTurnOperations(input, operation, warn) {
  if (!Array.isArray(input) || input.length > 100) return input;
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
  obj({类型:z.literal('完成'),事件:eventId,依据:str.regex(/^W\d{3,}$/).optional()}),
  obj({类型:z.enum(['排除','恢复']),事件:eventId}),
  obj({类型:z.literal('更新篇章'),篇章:id,名称:str.optional(),状态:z.enum(['进行中','暂停','已结束','已中止']).optional(),进展:str.optional(),参与:z.enum(['直接','间接','未参与']).optional(),中止:z.boolean().optional(),焦点:z.boolean().optional()}),
  obj({类型:z.enum(['归档人物','恢复人物','入场','离场']),姓名:str.min(1)})
 ]);
 // MVU attaches these two transient views before patch validation and removes them after the update.
 const transient=obj({display_data:z.unknown().optional(),delta_data:z.unknown().optional()});
 return obj({$internal:transient.optional(),本轮操作:z.preprocess(
   input=>cleanTurnOperations(input,operation,issues=>{
     console.warn('[MJU 本轮操作] 已跳过无效项（序号、原因）',issues);
     if(typeof window!=='undefined')window.parent?.toastr?.warning?.('本轮操作有 '+issues.length+' 项格式错误，已跳过。首项序号 '+issues[0][0]+'，'+issues[0][1]);
   }),z.array(operation).max(100)).default([]),时空:obj({日期:day.refine(date=>date>='1962-10-10','建档及剧情日期须在学园都市建立后'),时间:clock,地点:str}),
 篇章管理:obj({焦点篇章:id.nullable(),焦点模式:z.enum(['自动','手动']).optional(),篇章:z.record(id,line)}).strip(),
 世界线变动:z.record(str.regex(/^W\d{3,}$/),change),
 主角:hero,人物:z.record(name,person)})
 .refine(s=>Object.entries(s.篇章管理.篇章).every(([k,v])=>[...v.已完成,...(v.排除??[])].every(n=>n.split("-")[0]===k)&&!v.排除?.some(n=>v.已完成.includes(n))),"事件与篇章不符")
 .refine(s=>Object.entries(s.篇章管理.篇章).every(([k,v])=>canonChapters.has(k)?v.名称===undefined&&v.状态===undefined:!!v.名称?.trim()&&v.状态!==undefined&&v.中止===undefined),'原作篇章仅保存中止标记；原创篇章须有名称与状态')
 .refine(s=>!s.篇章管理.焦点篇章||canonChapters.has(s.篇章管理.焦点篇章)||Object.hasOwn(s.篇章管理.篇章,s.篇章管理.焦点篇章),'焦点篇章不存在')
  .refine(s=>!Object.hasOwn(s.人物,s.主角.姓名),'主角不能重复建档');
}

export const Schema = createSchema(z).transform(data=>{const lines=data.篇章管理.篇章;const founding=lines.ACF??={进展:'学园都市已经建立。',已完成:[],参与:'未参与'};if(!founding.已完成.includes('ACF-621009-A'))founding.已完成.unshift('ACF-621009-A');return data;});
$(()=>registerMvuSchema(Schema));
