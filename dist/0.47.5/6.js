// Shared, scoped dialog components. User-provided content is rendered as text.
function managerLayout(box,label,title,close,busy,W){
 const doc=box.ownerDocument;
 function node(tag,text,cls){
   const e=doc.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;
 }
 const controls=[];
 function action(parent,label,fn,cls){
   const b=node('button',label,cls);b.type='button';b.onclick=fn;parent.append(b);controls.push(b);return b;
 }
 box.classList.add('mj-console');box.setAttribute('aria-label',title);
 const style=node('style',`
dialog.mj-console{box-sizing:border-box;width:min(560px,94vw);max-width:94vw;max-height:89dvh;overflow:auto;overscroll-behavior:contain;border:1px solid #d1e0ea;border-radius:20px;background:#f1f6fa;color:#16354d;box-shadow:0 28px 85px #0a1c3559;padding:0 0 15px;margin:auto;font:14px/1.55 system-ui;text-align:left;overflow-wrap:anywhere;color-scheme:light}
dialog.mj-console::backdrop{background:#061c35a1;backdrop-filter:blur(5px)}
.mj-console *{box-sizing:border-box}
.mj-console :is(h2,h3,p,pre){margin:0;color:inherit}
.mj-console header{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:8px;padding:18px 20px;background:radial-gradient(circle at 85% -65%,#35939b,transparent 57%),linear-gradient(110deg,#102a48,#164766);color:white}
.mj-console header div{flex:1;outline:none}
.mj-console header small{font:700 10px/1.5 system-ui;letter-spacing:2px;color:#9de5de}
.mj-console h2{font:700 22px/1.45 system-ui;margin:2px 0 0}
.mj-console button,.mj-console input::file-selector-button{border:1px solid #c2d8e6;background:#f7fbfe;color:#205274;border-radius:10px;min-height:40px;padding:8px 11px;cursor:pointer;font:600 13px/1.4 system-ui;white-space:normal;box-shadow:none;margin:0}
.mj-console header button{background:#ffffff14;color:white;border-color:#ffffff52}
.mj-console button.mj-primary,.mj-console input::file-selector-button,.mj-console button[data-command="check-version"]{background:#1b5576;border-color:#1b5576;color:white}
.mj-console input::file-selector-button{margin-right:10px}
.mj-console button:not(:disabled):hover{filter:brightness(.94);box-shadow:0 2px 6px #12284622}
.mj-console button:disabled{background:#eaf0f4;color:#748a9b;border-color:#dae4eb;cursor:default}
.mj-console button:focus-visible,.mj-console input:focus-visible{outline:3px solid #ce8820;outline-offset:2px}
.mj-console section{min-width:0;margin:12px 16px 0;padding:15px;border:1px solid #d9e5ed;background:#fff;border-radius:14px;box-shadow:0 2px 5px #213c5d06}
.mj-console section>small{color:#17736e;font:700 10px/1.6 system-ui;letter-spacing:1.2px}
.mj-console h3{font-size:16px;margin:2px 0 3px}
.mj-console section p,.mj-console .version-note{font:13px/1.6 system-ui;color:#516a7d;margin:4px 0 10px}
.mj-console .mj-row,.mj-console .version-actions,.mj-console .version-values{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:7px}
.mj-console .mj-row button:last-child:nth-child(odd){grid-column:1/-1}
.mj-console .version-values>div{display:grid;padding:9px 12px;border-radius:10px;background:#eff6fa}
.mj-console .version-values strong{font-size:16px}
.mj-console .version-note{margin:8px 0 0}
.mj-console .mj-source{display:flex;align-items:center;gap:10px;padding:10px;border:1px dashed #9ebdce;background:#f4f9fc;border-radius:11px}
.mj-console .mj-source input{width:100%;min-width:0;font:12px system-ui;color:#526c7e}
.mj-console pre{white-space:pre-wrap;max-height:27dvh;overflow:auto;overflow-wrap:anywhere;border:0;border-radius:10px;font:13px/1.75 system-ui;background:#f0f6fa;color:#244b63;padding:12px;box-shadow:inset 3px 0 #4a9c9a}
.mj-console pre[data-error=true]{box-shadow:inset 3px 0 #b65641;background:#fff4ee;color:#903e2c}
.mj-console .mj-tip{padding:9px 10px;background:#eaf6f3;color:#266c63;border-radius:9px;font-size:12px}
@media(max-width:420px){.mj-console header{padding:14px}.mj-console section{margin:10px 10px 0;padding:12px}.mj-console button{padding:8px 6px;font-size:12px;min-height:42px}}
`);
 const head=node('header'),brand=node('div');
 brand.append(node('small','MJU   /   '+label),node('h2',title));brand.tabIndex=-1;brand.setAttribute('autofocus','');head.append(brand);
 if(W.__MOJIN_MODULE_HUB_STABLE04700__?.open)action(head,'返回',()=>{if(!busy()){close();W.__MOJIN_MODULE_HUB_STABLE04700__?.open()}});
 action(head,'关闭',()=>{if(!busy())close()});
 box.append(style,head);
 function group(code,title,desc){
   const section=node('section');section.append(node('small',code),node('h3',title));
   if(desc)section.append(node('p',desc));box.append(section);return section;
 }
 function row(section){const r=node('div',null,'mj-row');section.append(r);return r;}
 return {node,controls,action,group,row};
}

// Worldbook package and non-destructive, copy-on-write updates. No MVU writes.
const BOOK_CONTRACT={"events":{"ABL-190701-A":"190701","ABL-190705-A":"190705","ACF-621009-A":"621009","ACF-911231-A":"911231","ACF-911231-B":"911231","ALE-191210-A":"191210","ALE-191211-A":"191211","ALE-191211-B":"191211","ALE-191212-A":"191212","ALE-191212-B":"191212","ANG-180401-A":"180401","ANG-180401-B":"180401","ANG-190826-A":"190826","ANG-190827-A":"190827","ANG-190828-A":"190828","ANG-190829-A":"190829","ANG-190830-A":"190830","ARM-191213-A":"191213","ARM-191214-A":"191214","ART-190902-A":"190902","ART-190903-A":"190903","ART-190904-A":"190904","ART-190905-A":"190905","AUG-190827-A":"190827","AUG-190828-A":"190828","AUG-190829-A":"190829","AUG-190830-A":"190830","AUG-190831-A":"190831","AUG-190831-B":"190831","AUG-190831-C":"190831","BAG-191112-A":"191112","BAG-191113-B":"191113","BAG-191113-A":"191113","BAG-191114-A":"191114","BAG-191114-B":"191114","BAT-191001-A":"191001","BAT-191002-A":"191002","BAT-191003-A":"191003","BAT-191005-A":"191005","BAT-191006-A":"191006","BAT-191008-A":"191008","BAT-191009-G":"191009","BAT-191009-H":"191009","BAT-191009-A":"191009","BAT-191009-B":"191009","BAT-191009-C":"191009","BAT-191009-D":"191009","BAT-191009-E":"191009","BAT-191009-F":"191009","BLD-190708-A":"190708","BLD-190806-A":"190806","BLD-190807-A":"190807","BLD-190807-B":"190807","BLD-190807-C":"190807","BLD-190808-A":"190808","BLD-190808-B":"190808","BSP-190730-A":"190730","BSP-190730-B":"190730","BSP-190730-C":"190730","BSP-190731-A":"190731","BSP-190731-B":"190731","BSP-190731-C":"190731","BSP-190801-A":"190801","BSP-190801-B":"190801","BSP-190802-A":"190802","BSP-190802-B":"190802","BSP-190802-D":"190802","BSP-190802-C":"190802","CRO-191212-A":"191212","CRO-191213-A":"191213","CRO-191214-A":"191214","CRO-191214-B":"191214","CRO-191215-A":"191215","CRO-191215-B":"191215","CRO-191216-A":"191216","CRO-191216-B":"191216","CRO-191216-C":"191216","CRO-191217-A":"191217","CRO-191217-B":"191217","CRO-191217-C":"191217","CRO-191217-D":"191217","CRS-190919-A":"190919","CRS-190920-A":"190920","CWD-191006-A":"191006","CWD-191007-A":"191007","CWD-191007-B":"191007","CWD-191008-A":"191008","DAI-170101-A":"170101","DAI-170101-B":"170101","DAI-180401-A":"180401","DAI-180401-B":"180401","DAI-180401-C":"180401","DAI-180401-D":"180401","DAI-180401-E":"180401","DAI-180401-F":"180401","DAI-180401-G":"180401","DAI-180401-H":"180401","DAI-190901-A":"190901","DAI-190905-A":"190905","DAI-190914-A":"190914","DAI-190919-A":"190919","DAI-190920-A":"190920","DAI-190920-B":"190920","DAI-190921-A":"190921","DAI-190921-B":"190921","DAI-190922-A":"190922","DAI-190922-B":"190922","DAI-190922-C":"190922","DAI-190922-D":"190922","DAI-190922-F":"190922","DAI-190922-G":"190922","DAI-190922-E":"190922","DAI-190923-A":"190923","DAI-190924-A":"190924","DAI-190925-A":"190925","DEM-191219-A":"191219","DEM-191219-B":"191219","DEM-191219-C":"191219","DEM-191220-A":"191220","DEM-191220-B":"191220","DEM-191221-A":"191221","DEM-191221-B":"191221","DEM-191221-C":"191221","DIV-191221-A":"191221","DIV-191222-A":"191222","DIV-191222-B":"191222","DIV-191223-A":"191223","DIV-191223-B":"191223","DIV-191223-C":"191223","DRM-190926-A":"190926","DRM-190927-B":"190927","DRM-190927-A":"190927","DRM-190928-A":"190928","DRM-190928-B":"190928","DRM-190929-A":"190929","DRM-190930-A":"190930","DRM-191001-A":"191001","DRM-191002-A":"191002","DRM-191003-A":"191003","DRM-191004-A":"191004","DRM-191005-A":"191005","DRM-191005-B":"191005","DRM-191010-A":"191010","DRM-191011-A":"191011","DRM-191012-A":"191012","DRM-191013-A":"191013","END-160101-A":"160101","END-160101-B":"160101","END-160101-C":"160101","END-160101-D":"160101","END-190911-A":"190911","END-190911-B":"190911","END-190912-A":"190912","END-190913-A":"190913","END-190914-A":"190914","END-190915-A":"190915","END-190916-A":"190916","END-190917-A":"190917","END-190917-B":"190917","END-190917-C":"190917","END-190918-A":"190918","END-190918-B":"190918","END-190918-C":"190918","END-190918-D":"190918","END-190918-E":"190918","ENG-190803-A":"190803","ENG-190803-B":"190803","ENG-190803-C":"190803","ENG-190804-A":"190804","ENG-190804-B":"190804","ESC-191017-A":"191017","ESC-191017-B":"191017","ESC-191018-A":"191018","ESC-191018-B":"191018","ESC-191031-A":"191031","GEM-191014-A":"191014","GEM-191015-A":"191015","GEM-191016-A":"191016","GER-191201-A":"191201","GER-191201-B":"191201","GOL-191218-A":"191218","GOL-191218-B":"191218","GOL-191219-A":"191219","HAL-191014-A":"191014","HAL-191015-A":"191015","HAL-191016-A":"191016","HAL-191016-B":"191016","HAW-191109-A":"191109","HAW-191110-A":"191110","HAW-191110-B":"191110","HAW-191111-B":"191111","HAW-191111-A":"191111","HOT-191207-A":"191207","HOT-191207-B":"191207","HOT-191208-A":"191208","HOT-191210-A":"191210","HRS-191123-A":"191123","HRS-191123-B":"191123","HRS-191124-A":"191124","HRS-191124-B":"191124","HYO-190901-A":"190901","HYO-190901-B":"190901","ICH-191115-A":"191115","ICH-191115-B":"191115","ICH-191115-C":"191115","ICH-191116-B":"191116","ICH-191116-C":"191116","ICH-191116-A":"191116","ICH-191117-A":"191117","ICH-191117-B":"191117","IDX-170101-A":"170101","IDX-180701-A":"180701","IDX-190617-A":"190617","IDX-190617-B":"190617","IDX-190711-A":"190711","IDX-190712-A":"190712","IDX-190713-A":"190713","IDX-190714-A":"190714","IDX-190715-A":"190715","IDX-190715-B":"190715","IDX-190716-A":"190716","IDX-190719-A":"190719","IDX-190720-A":"190720","IDX-190720-B":"190720","IDX-190720-C":"190720","IDX-190724-A":"190724","IDX-190724-B":"190724","IDX-190725-A":"190725","IDX-190726-A":"190726","IDX-190727-A":"190727","IDX-190727-B":"190727","IDX-190728-A":"190728","IDX-190728-B":"190728","IDX-190728-C":"190728","KAM-191202-A":"191202","KAM-191202-B":"191202","KAM-191203-A":"191203","KAM-191204-A":"191204","KAM-191204-B":"191204","KAM-191205-B":"191205","KAM-191205-A":"191205","KAM-191206-A":"191206","KAM-191206-B":"191206","LAW-150101-A":"150101","LAW-190906-A":"190906","LAW-190907-A":"190907","LAW-190908-A":"190908","LAW-190909-A":"190909","LAW-190910-A":"190910","LEM-180101-A":"180101","LEM-180101-B":"180101","LEM-180101-C":"180101","LEM-181001-A":"181001","LEM-181001-B":"181001","LEM-190401-A":"190401","LEM-190401-B":"190401","LEM-190623-A":"190623","LEM-190711-A":"190711","LEM-190711-B":"190711","LEM-190711-C":"190711","LEM-190712-A":"190712","LEM-190712-D":"190712","LEM-190712-C":"190712","LEM-190712-B":"190712","LEM-190713-B":"190713","LEM-190713-A":"190713","LEM-190714-A":"190714","LEM-190714-B":"190714","LEM-190715-A":"190715","LEM-190715-B":"190715","LEM-190716-A":"190716","LEM-190716-B":"190716","LEM-190717-A":"190717","LEM-190717-B":"190717","LEM-190717-C":"190717","LEM-190718-A":"190718","LEM-190718-B":"190718","LEM-190718-C":"190718","LEM-190718-D":"190718","LEM-190719-A":"190719","LEM-190719-B":"190719","LEM-190719-C":"190719","LEM-190719-D":"190719","LEM-190720-A":"190720","LEM-190720-B":"190720","LEM-190720-C":"190720","LEM-190721-B":"190721","LEM-190721-A":"190721","LEM-190722-A":"190722","LEM-190722-B":"190722","LEM-190722-C":"190722","LEM-190722-D":"190722","LEM-190723-A":"190723","LEM-190723-B":"190723","LEM-190723-C":"190723","LEM-190723-D":"190723","LEM-190723-E":"190723","LEM-190723-F":"190723","LEM-190723-G":"190723","LEM-190725-A":"190725","LEM-190725-B":"190725","LEM-190726-A":"190726","LEM-190728-A":"190728","LEM-190729-A":"190729","LEM-190729-B":"190729","MAR-190906-A":"190906","MAR-190907-A":"190907","MAY-180601-A":"180601","MAY-180601-B":"180601","MEN-170101-A":"170101","MEN-180701-A":"180701","MEN-180801-A":"180801","MEN-180801-B":"180801","MEN-180801-C":"180801","MEN-180801-D":"180801","MEN-180801-E":"180801","MEN-180801-F":"180801","MEN-180801-G":"180801","MEN-180801-H":"180801","MEN-180801-I":"180801","MEN-191122-A":"191122","MON-191130-A":"191130","MON-191201-A":"191201","MON-191202-A":"191202","MON-191203-A":"191203","NEC-190901-A":"190901","NEC-190902-A":"190902","NEC-190903-A":"190903","NEC-190904-A":"190904","NEC-190905-A":"190905","NEW-191031-B":"191031","NEW-191031-A":"191031","NEW-191101-A":"191101","NEW-191101-B":"191101","NEW-191102-A":"191102","NEW-191103-A":"191103","NEW-191103-B":"191103","NEW-191104-A":"191104","NEW-191105-A":"191105","NEW-191105-B":"191105","OTH-191118-A":"191118","OTH-191118-B":"191118","OTH-191118-C":"191118","OTH-191119-A":"191119","OTH-191119-B":"191119","OTH-191119-C":"191119","OTH-191120-A":"191120","OTH-191120-B":"191120","OTH-191121-A":"191121","OTH-191122-A":"191122","POL-190804-A":"190804","POL-190804-B":"190804","POL-190805-C":"190805","POL-190805-A":"190805","POL-190805-B":"190805","POL-190806-A":"190806","POL-190806-B":"190806","POL-190806-C":"190806","POL-190807-A":"190807","POL-190807-B":"190807","POL-190807-C":"190807","POL-190807-D":"190807","POL-190808-A":"190808","POL-190808-B":"190808","POL-190808-C":"190808","POL-190809-A":"190809","POL-190809-B":"190809","POL-190826-A":"190826","QUE-190926-A":"190926","QUE-190927-A":"190927","QUE-190928-A":"190928","RAD-191106-A":"191106","RAD-191106-B":"191106","RAD-191107-B":"191107","RAD-191107-C":"191107","RAD-191107-A":"191107","RAD-191108-A":"191108","RES-191125-B":"191125","RES-191125-A":"191125","RES-191126-A":"191126","RES-191126-B":"191126","RES-191127-A":"191127","RES-191127-B":"191127","RES-191128-A":"191128","RES-191129-A":"191129","RES-191129-B":"191129","RES-191130-A":"191130","RET-191208-A":"191208","RET-191209-A":"191209","RET-191210-A":"191210","REV-190826-A":"190826","REV-190827-A":"190827","REV-190827-B":"190827","REV-190827-C":"190827","REV-190828-A":"190828","REV-190829-A":"190829","REV-190830-A":"190830","REV-190830-B":"190830","RIN-190902-A":"190902","RIN-190903-A":"190903","RIN-190905-A":"190905","SEP-190929-A":"190929","SEP-190929-B":"190929","SEP-190930-A":"190930","SEP-190930-B":"190930","SEP-190930-C":"190930","SEP-191001-A":"191001","SIS-130101-A":"130101","SIS-130101-B":"130101","SIS-181201-A":"181201","SIS-181201-B":"181201","SIS-190511-A":"190511","SIS-190511-B":"190511","SIS-190810-A":"190810","SIS-190810-B":"190810","SIS-190811-A":"190811","SIS-190812-A":"190812","SIS-190813-A":"190813","SIS-190813-B":"190813","SIS-190814-A":"190814","SIS-190815-A":"190815","SIS-190815-B":"190815","SIS-190816-A":"190816","SIS-190817-A":"190817","SIS-190818-A":"190818","SIS-190819-A":"190819","SIS-190819-B":"190819","SIS-190820-A":"190820","SIS-190820-B":"190820","SIS-190821-A":"190821","SIS-190821-B":"190821","SIS-190821-C":"190821","SIS-190822-A":"190822","SIS-190822-B":"190822","SIS-190822-C":"190822","SIS-190823-A":"190823","SIS-190824-A":"190824","SIS-190825-A":"190825","SIV-190801-A":"190801","SIV-190801-B":"190801","TRE-170101-A":"170101","TRE-190913-A":"190913","TRE-190914-A":"190914","TRE-190914-C":"190914","TRE-190914-B":"190914","TRE-190914-D":"190914","TRE-190915-A":"190915","TRE-190916-A":"190916","WAT-191010-A":"191010","WAT-191011-A":"191011","WAT-191012-A":"191012","WAT-191013-A":"191013","WWT-191019-A":"191019","WWT-191020-A":"191020","WWT-191020-B":"191020","WWT-191021-A":"191021","WWT-191022-A":"191022","WWT-191023-A":"191023","WWT-191024-A":"191024","WWT-191025-A":"191025","WWT-191025-B":"191025","WWT-191026-A":"191026","WWT-191026-B":"191026","WWT-191027-A":"191027","WWT-191028-A":"191028","WWT-191028-B":"191028","WWT-191029-A":"191029","WWT-191029-B":"191029","WWT-191030-C":"191030","WWT-191030-A":"191030","WWT-191030-B":"191030"},"chapters":["ABL","ACF","ALE","ANG","ARM","ART","AUG","BAG","BAT","BLD","BSP","CRO","CRS","CWD","DAI","DEM","DIV","DRM","END","ENG","ESC","GEM","GER","GOL","HAL","HAW","HOT","HRS","HYO","ICH","IDX","KAM","LAW","LEM","MAR","MAY","MEN","MON","NEC","NEW","OTH","POL","QUE","RAD","RES","RET","REV","RIN","SEP","SIS","SIV","TRE","WAT","WWT"],"rules":["[mvu_plot][规则]剧情模式","[mvu_plot][规则]对白美化","[mvu_plot][规则]技能美化","[mvu_plot][规则]正文叙事与消息","[mvu_plot][规则]沙盒模式","[mvu_update][变量]人物更新","[mvu_update][变量]剧情更新","[mvu_update][变量]变量更新总则","[mvu_update][变量]变量输出格式","[mvu_update][变量]时空更新","[mvu_update][变量]能力更新","[mvu_update][变量]跳时结算","[变量][InitVar]初始变量","[变量]变量列表","[规则]世界运行与认知边界"]};
const BOOK_NAME="魔禁宇宙 0.47.0 · b7e6b6e4edf617d4";
const CARD_VERSION="0.47.0";
const REPO='Yukari23333/MoJinUniverse';
const enc=new TextEncoder();
const copy=x=>JSON.parse(JSON.stringify(x));
const semver=v=>typeof v==='string'&&/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(v);
const canonical=x=>JSON.stringify(sort(x));
function sort(x){if(Array.isArray(x))return x.map(sort);if(x&&typeof x==='object')return Object.fromEntries(Object.keys(x).sort().map(k=>[k,sort(x[k])]));return x;}
const isWindow=t=>/^\[(\d{6}|篇章[A-Z]{3})\]/.test(t);
const isCritical=t=>isWindow(t)||requiredProfiles.includes(t)||/^\[(InitVar|mvu_update|mvu_plot|变量|规则)\]/.test(t);
const legacyMarker=e=>e.comment==='[变量]变量列表'&&e.content.includes('【MJU·时点证据】');
const marker=e=>legacyMarker(e)&&e.content.includes('【MJU·世界书修订：stable-0.47.0】');
const requiredProfiles=["[人物]菲布理","[人物]珍妮","[人物]派翠西亚·柏德蔚","[人物]投掷之锤","[人物]席薇娅"];
function indexRows(rows){const ids=new Map(),names=new Map();for(const e of rows){if(!e||!Number.isSafeInteger(e.id)||e.id<0||e.id>2147483647||typeof e.comment!=='string'||!e.comment||typeof e.content!=='string'||!Array.isArray(e.keys)||ids.has(e.id)||names.has(e.comment))throw Error('世界书条目编号、标题或格式重复/无效');ids.set(e.id,e);names.set(e.comment,e);}return {ids,names};}
function validateContract(rows,expected){const events={},chapters=[],rules=[];for(const e of rows){const day=/^\[(\d{6})\]/.exec(e.comment),chapter=/^\[篇章([A-Z]{3})\]/.exec(e.comment);if(day)for(const m of e.content.matchAll(/^  - 事件: ([A-Z]{3}-\d{6}-[A-Z]+)\s*·/gm)){if(Object.hasOwn(events,m[1]))throw Error('重复事件：'+m[1]);events[m[1]]=day[1];}if(chapter)chapters.push(chapter[1]);if(/^\[(InitVar|mvu_update|mvu_plot|变量|规则)\]/.test(e.comment))rules.push(e.comment);}if(canonical({events,chapters:chapters.sort(),rules:rules.sort()})!==canonical(expected)||!rows.some(marker)||!requiredProfiles.every(label=>rows.some(e=>e.comment===label)))throw Error('世界书与当前剧情/存档协议不匹配，需配套角色卡');}
export function validateManifest(m){if(!m||m.format!=='mojin-book-v1'||m.repository!==REPO||!semver(m.version)||m.book!==BOOK_NAME||m.cardVersion!==CARD_VERSION||m.bookProtocol!==2||m.saveProtocol!==1||canonical(m.contract)!==canonical(BOOK_CONTRACT)||!Number.isInteger(m.count)||m.count<1||m.count>5000||!Number.isInteger(m.baselines)||m.baselines<0||m.baselines>5||!Array.isArray(m.parts)||m.parts.length<1||m.parts.length>60)throw Error('世界书清单不兼容');const seen=new Set();let total=0;for(const f of m.parts){if(!/^(?:base-\d{2}-)?(?:events|chapters|rules|characters|locations|organizations|concepts|worldview|markers)\.json$/.test(f.file)||seen.has(f.file)||!Number.isInteger(f.count)||f.count<1||f.count>5000||!Number.isInteger(f.bytes)||f.bytes<1||f.bytes>4000000||!/^[0-9a-f]{64}$/.test(f.sha256))throw Error('分片清单无效');seen.add(f.file);total+=f.bytes;}if(total>24000000)throw Error('世界书包过大');return m;}
export async function verifyPackage(pack,digest){const m=validateManifest(pack?.manifest);if(!pack.parts||Object.keys(pack.parts).length!==m.parts.length)throw Error('分片缺失');const current=[],bases=Array.from({length:m.baselines},()=>[]);for(const f of m.parts){const t=pack.parts[f.file];if(typeof t!=='string'||enc.encode(t).length!==f.bytes||await digest(t)!==f.sha256)throw Error('分片校验失败：'+f.file);const rows=JSON.parse(t);if(!Array.isArray(rows)||rows.length!==f.count)throw Error('分片条数错误');const b=/^base-(\d{2})-/.exec(f.file);if(b&&(!bases[Number(b[1])-1]))throw Error('历史基线无效');(b?bases[Number(b[1])-1]:current).push(...rows);}if(current.length!==m.count)throw Error('总条数错误');indexRows(current);validateContract(current,BOOK_CONTRACT);for(const base of bases){if(!base.length)throw Error('缺少历史基线');indexRows(base);}return {manifest:m,current,bases};}
// Compare native entries using the same host converter on the official baselines. Ignore only UI order and runtime enable/constant toggles.
function fingerprint(row){const r=copy(row);delete r.uid;delete r.displayIndex;delete r.disable;if(isWindow(r.comment))delete r.constant;if(r.extensions){delete r.extensions.display_index;}return canonical(r);}
function nativeRows(convert,rows){const obj=convert({name:BOOK_NAME,entries:copy(rows)});if(!obj?.entries||typeof obj.entries!=='object')throw Error('酒馆世界书转换接口异常');const out=new Map();for(const e of rows){const r=obj.entries[e.id];if(!r||r.comment!==e.comment||r.content!==e.content||r.uid!==e.id)throw Error('转换后条目不一致：'+e.comment);out.set(e.id,r);}return out;}
export function planUpdate(local,verified,convert){const {current,bases,manifest}=verified;const next=nativeRows(convert,current),known=new Map();for(const rows of [...bases,current])for(const [id,r] of nativeRows(convert,rows)){if(!known.has(id))known.set(id,[]);known.get(id).push(r);}const labelsToId=new Map();for(const [id,variants] of known)for(const v of variants){if(labelsToId.has(v.comment)&&labelsToId.get(v.comment)!==id)throw Error('历史版本复用了官方标题：'+v.comment);labelsToId.set(v.comment,id);}const localEntries=local?.entries??{};const existing=Object.values(localEntries);if(existing.some(r=>!r||!Number.isSafeInteger(r.uid)||r.uid<0||typeof r.comment!=='string'||typeof r.content!=='string'||!Object.hasOwn(localEntries,String(r.uid))))throw Error('本地条目格式异常');const result=copy(localEntries),byTitle=new Map(),used=new Set(),changes=[],critical=[],disabled=[];let nextUid=Math.max(-1,...existing.map(r=>r.uid),...next.keys())+1;
 for(const r of existing){if(!byTitle.has(r.comment))byTitle.set(r.comment,[]);byTitle.get(r.comment).push(r);}
 const add=(type,title,detail='',blocking=false)=>{changes.push({type,title,detail});if(blocking)critical.push(title);};
 const match=(id,variants)=>{const labels=new Set(variants.map(x=>x.comment));const matches=[...labels].flatMap(t=>byTitle.get(t)??[]);return matches;};
 // Every existing official ID is matched by a known title, never overwritten by UID alone.
 for(const [id,variants] of known){const incoming=next.get(id),title=incoming?.comment??variants[0].comment,matched=match(id,variants),blocking=variants.some(v=>isCritical(v.comment));if(matched.length>1||matched.some(r=>used.has(r.uid))){matched.forEach(r=>used.add(r.uid));add('conflict',title,'标题重复或历史标识冲突',blocking);continue;}const localRow=matched[0];if(!localRow){if(!incoming)continue;if(Object.hasOwn(localEntries,String(id))){add('conflict',title,'原编号被其他条目占用，需人工核对',blocking);continue;}const uid=Object.hasOwn(result,String(id))?nextUid++:id;result[uid]={...copy(incoming),uid,displayIndex:incoming.displayIndex??uid};add('add',title,'新增或补回');continue;}used.add(localRow.uid);
 if(localRow.disable && incoming && !incoming.disable && /^\[(mvu_update|mvu_plot|变量|规则)\]/.test(title))
   disabled.push(title);
 const untouched=variants.some(v=>fingerprint(v)===fingerprint(localRow));if(!untouched){add('conflict',title,'本地条目已修改，原样保留',blocking);continue;}if(!incoming){delete result[localRow.uid];add('remove',title,'官方已移除');continue;}if(fingerprint(incoming)===fingerprint(localRow)&&incoming.displayIndex===localRow.displayIndex){add('same',title);continue;}const r={...copy(incoming),uid:localRow.uid,displayIndex:incoming.displayIndex??localRow.displayIndex,disable:localRow.disable??incoming.disable};if(isWindow(title))r.constant=localRow.constant??incoming.constant;result[r.uid]=r;add('update',title);}
 for(const r of existing)if(!used.has(r.uid))add('custom',r.comment,'玩家自定义，原样保留');
 // Refuse ambiguous official labels or a removed/missing required protocol entry.
 const final=Object.values(result);for(const e of current.filter(x=>isCritical(x.comment)))if(final.filter(r=>r.comment===e.comment).length!==1)critical.push(e.comment);
 const stats={};for(const c of changes)stats[c.type]=(stats[c.type]??0)+1;
 // Native world-info entries are authoritative; preserve additional top-level metadata, not stale imported originalData.
 const book={...copy(local??{}),entries:result};delete book.originalData;
 return {book,changes,stats,disabled,critical:[...new Set(critical)],version:manifest.version};
}
export function previewText(plan){const map={add:'新增',update:'更新',remove:'删除',same:'内容不变',conflict:'冲突保留',custom:'自定义保留'};return Object.keys(map).map(k=>map[k]+' '+(plan.stats[k]??0)).join(' · ')+'\n'+(plan.critical.length?'关键条目冲突，禁止自动应用：'+plan.critical.join('、'):'旧世界书保持原样。')+(plan.disabled.length?
 '\n关键规则已停用 '+plan.disabled.length+' 项，可能影响变量、剧情或认知边界。保留当前开关，请自行核对。\n'+plan.disabled.join('、'):'');}
export function createBookManager(W,api){const D=W.document;let dead=false,dialog=null,busy=false,preview=null,sessionRollback=null;const ctx=()=>W.SillyTavern?.getContext?.()??{};const bind=avatar=>api('getCharWorldbookNames')(avatar);const names=()=>api('getWorldbookNames')();// Inserted into each independent script. The plot controller also tracks
// start/cancel events and in-flight MVU updates when it is available.
function assertMaintenanceIdle(host, context) {
  const shared=host.__MJU_EVENT_STATE__?.operationGate;
  if(typeof shared?.assertIdle==='function'){
    shared.assertIdle();
    if(typeof Mvu!=='undefined'&&Mvu.isDuringExtraAnalysis?.())throw Error('变量正在更新，请完成后重试');
    return;
  }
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
let instance;
function identity() {
  const c = ctx(), card = c.characters?.[c.characterId];
  const avatar = card?.avatar, chat = String(c.getCurrentChatId?.() ?? c.chatId ?? '');
  if (c.characterId == null || c.groupId || typeof avatar !== 'string' || !avatar || !chat)
    throw Error('仅支持当前单人角色聊天');
  const versions = [card.data?.character_version, card.character_version]
    .filter(v => typeof v === 'string' && v.trim()).map(v => v.trim());
  if (!versions.length || versions.some(v => v !== CARD_VERSION) ||
      !String(c.chat?.[0]?.mes ?? '').includes('<MJU建档>'))
    throw Error('角色版本或首楼建档标记不匹配，请核对当前卡');
  if (W.__MOJIN_BOOK_UI_STABLE04700__ && W.__MOJIN_BOOK_UI_STABLE04700__ !== instance) throw Error('管理器已切换，请重新预览');
  return {avatar, chat, character:c.characterId, versions, registered:W.__MOJIN_BOOK_UI_STABLE04700__ === instance};
}
function guard(scope) {
  try {
    if (dead || JSON.stringify(scope) !== JSON.stringify(identity()))
      throw Error('角色或聊天已切换，请重新预览');
  } catch (error) {
    preview = null;
    throw error;
  }
  assertMaintenanceIdle(W, ctx);
}
function host(){const c=ctx();for(const n of ['convertCharacterBook','loadWorldInfo','saveWorldInfo','updateWorldInfoList'])if(typeof c[n]!=='function')throw Error('缺少酒馆接口：'+n);return c;}
 const digest=async text=>{const svc=W.__MOJIN_STARTUP_V2_STABLE04700__;if(svc?.digest)return svc.digest(text,W.crypto);if(!W.crypto?.subtle)throw Error('当前环境无 SHA-256，请使用远程版或 HTTPS/localhost');return [...new Uint8Array(await W.crypto.subtle.digest('SHA-256',enc.encode(text)))].map(x=>x.toString(16).padStart(2,'0')).join('');};
 const rollbackKey = avatar => 'mojin:book:rollback:' + avatar;
function getRollback(avatar) {
  let saved;
  try { saved = JSON.parse(W.localStorage.getItem(rollbackKey(avatar)) || 'null'); } catch {}
  const current = canonical(bind(avatar));
  return [sessionRollback, saved].filter(x => x?.avatar === avatar && x.from &&
    canonical(x.to) === current).sort((a,b) => b.at - a.at)[0];
}
function remember(record) {
  sessionRollback = record;
  try {
    const key = rollbackKey(record.avatar), text = JSON.stringify(record);
    W.localStorage.setItem(key, text);
    return W.localStorage.getItem(key) === text;
  } catch { return false; }
}
async function prepare(pack, scope = identity()) {
  preview = null;
  guard(scope);
  const verified = await verifyPackage(pack, digest);
  guard(scope);
  const c = host(), binding = copy(bind(scope.avatar));
  if (!binding || !Object.hasOwn(binding, 'primary') || !Array.isArray(binding.additional))
    throw Error('无法读取当前绑定，已暂停更新');
  const boundVersion = /^(?:MoJinUniverse-|魔禁宇宙 · )(\d+\.\d+\.\d+)(?:-| · )/.exec(binding.primary ?? '')?.[1];
  if (boundVersion) {
    const a = boundVersion.split('.').map(Number), b = verified.manifest.version.split('.').map(Number);
    if ((a[0]-b[0] || a[1]-b[1] || a[2]-b[2]) > 0) throw Error('不允许用旧版更新包降级，请使用回滚绑定。');
  }
  let old = null;
  if (binding.primary) {
    if (!names().includes(binding.primary)) throw Error('无法确认主世界书，请刷新后重试');
    old = copy(await c.loadWorldInfo(binding.primary));
    if (!old?.entries || !Object.values(old.entries).some(legacyMarker))
      throw Error('当前主世界书不是兼容的魔禁世界书，已保留原绑定');
  }
  guard(scope);
  const plan = planUpdate(old, verified, c.convertCharacterBook.bind(c));
  preview = {scope, binding, old, plan};
  return plan;
}
async function apply() {
  if (!preview) throw Error('请先预览');
  const task = preview, {scope, binding, old, plan} = task;
  const check = () => {
    guard(scope);
    if (task !== preview || canonical(bind(scope.avatar)) !== canonical(binding))
      throw Error('预览或绑定已变化，请重新预览');
  };
  check();
  if (plan.critical.length) throw Error('存在关键条目冲突');
  const c = host();
  async function checkBook() {
    if (old && canonical(await c.loadWorldInfo(binding.primary)) !== canonical(old))
      throw Error('原书已变化，请重新预览');
    check();
  }
  await checkBook();
  check();
  if (old && !(plan.stats.add || plan.stats.update || plan.stats.remove))
    return '没有需要应用的官方改动，原书未修改。';
  const target = !names().includes(BOOK_NAME) ? BOOK_NAME : BOOK_NAME+' · '+plan.version+' · '+Date.now().toString(36);
  if (names().includes(target)) throw Error('新书名称冲突，请重试');
  await c.saveWorldInfo(target, plan.book, true);
  check();
  await c.updateWorldInfoList();
  check();
  const saved = await c.loadWorldInfo(target);
  if (canonical(saved?.entries) !== canonical(plan.book.entries))
    throw Error('新书读回失败，旧书未切换');
  await checkBook();
  check();
  const next = {primary:target, additional:binding.additional.filter(x => x !== target && x !== binding.primary)};
  const matches = () => canonical(bind(scope.avatar)) === canonical(next);
  try {
    await api('rebindCharWorldbooks')(scope.avatar, next);
    if (!matches()) throw Error('新书绑定校验失败');
  } catch (e) {
    // A host can throw after committing. Never undo another user's newer choice.
    try {
      guard(scope);
      if (matches()) await api('rebindCharWorldbooks')(scope.avatar, binding);
      if (canonical(bind(scope.avatar)) !== canonical(binding)) throw Error('原绑定未恢复');
    } catch {
      throw Error('绑定异常，请手动核对主书和附加书。上次回滚记录保留。'+e.message);
    }
    throw Error('绑定失败，原绑定与上次回滚记录保留。'+e.message);
  }
  const durable = remember({avatar:scope.avatar, from:binding, to:next, at:Date.now()});
  preview = null;
  return '已绑定 '+target+(durable ? '，旧书保留，可回滚绑定。' :
    '。回滚记录未能持久保存，仅本次会话可回滚。刷新前请记下原主书 '+(binding.primary || '未绑定')+
    '，附加书 '+(binding.additional.join('、') || '无')+'。');
}
async function rollback() {
  const scope = identity();
  guard(scope);
  const r = getRollback(scope.avatar);
  if (!r) throw Error('无匹配的上次更新记录');
  if (r.from.primary && !names().includes(r.from.primary)) throw Error('原世界书不存在，请手动恢复');
  guard(scope);
  await api('rebindCharWorldbooks')(scope.avatar, r.from);
  if (canonical(bind(scope.avatar)) !== canonical(r.from)) throw Error('回滚绑定校验失败');
  preview = null;
  return '已恢复原世界书绑定，新书也保留，未删除任何数据。';
}
async function fetchText(url,max){const ac=new AbortController(),t=setTimeout(()=>ac.abort(),45000);try{const r=await W.fetch(url,{signal:ac.signal,cache:'no-store',credentials:'omit'});if(!r.ok)throw Error('HTTP '+r.status);const text=await r.text();if(enc.encode(text).length>max)throw Error('下载文件过大');return text;}finally{clearTimeout(t);}}
 const urls=(ref,path)=>[`https://raw.githubusercontent.com/${REPO}/${ref}/${path}`,`https://cdn.jsdelivr.net/gh/${REPO}@${ref}/${path}`,`https://testingcf.jsdelivr.net/gh/${REPO}@${ref}/${path}`];
 async function remote(){preview=null;const scope=identity();guard(scope);let pointer=null;const attempts=await Promise.allSettled(urls('main','book-release.json').map(async u=>{const p=JSON.parse(await fetchText(u+'?t='+Date.now(),200000));if(!p||p.repository!==REPO||!semver(p.version)||!/^[a-f0-9]{40}$/.test(p.ref)||p.path!==`dist/book/${p.version}/manifest.json`||!/^[a-f0-9]{64}$/.test(p.sha256))throw Error('远程指针无效');return p;}));const ok=attempts.filter(x=>x.status==='fulfilled').map(x=>x.value);if(!ok.length)throw Error('未找到公开世界书发布；请使用本地更新包');ok.sort((a,b)=>{const x=a.version.split('.').map(Number),y=b.version.split('.').map(Number);return y[0]-x[0]||y[1]-x[1]||y[2]-x[2];});pointer=ok[0];if(ok.some(x=>x.version===pointer.version&&canonical(x)!==canonical(pointer)))throw Error('远程版本指针冲突');async function checked(path,hash,max){for(const u of urls(pointer.ref,path))try{const t=await fetchText(u,max);if(await digest(t)===hash)return t;}catch(_){}throw Error('远程文件校验失败：'+path);}const m=validateManifest(JSON.parse(await checked(pointer.path,pointer.sha256,2000000)));if(m.version!==pointer.version)throw Error('远程版本不一致');const parts={};for(const f of m.parts){guard(scope);parts[f.file]=await checked(`dist/book/${m.version}/${f.file}`,f.sha256,f.bytes);}guard(scope);return prepare({manifest:m,parts},scope);}
 function close(){dialog?.remove();dialog=null;preview=null;}
 function open(){if(dead)return;if(dialog){dialog.focus();return;}const box=D.createElement('dialog');dialog=box;const {node,controls:buttons,group,action,row}=managerLayout(box,'LIBRARY','世界书管理',close,()=>busy,W);
 const source=group('01 / SOURCE','选择更新来源','请选择可信的世界书包。文件内可能包含可执行模板。');
 const file=node('div',null,'mj-source'),input=node('input');input.type='file';input.accept='.json,application/json';input.setAttribute('aria-label','本地世界书包');file.append(input);source.append(file);
 const remoteRow=row(source);
 const result=group('02 / PREVIEW','更新预览','预览不会修改当前世界书。');
 const status=node('pre','等待选择本地文件或检查远程发布。');status.setAttribute('role','status');result.append(status);
 const bindGroup=group('03 / BINDING','绑定与恢复','应用时创建并绑定新书，原书会保留。');
 const actions=row(bindGroup);
 const button=(label,fn)=>action(label==='检查远程发布'?remoteRow:actions,label,fn,label==='应用并绑定新书'?'mj-primary':'');
 let applyButton;async function run(fn,format=x=>String(x)){if(busy)return;busy=true;buttons.forEach(b=>b.disabled=true);input.disabled=true;status.dataset.error='false';status.textContent='正在处理…';try{const result=await fn();if(dialog===box)status.textContent=format(result);}catch(e){if(dialog===box){status.dataset.error='true';status.textContent='未完成：'+e.message;}}finally{busy=false;if(dialog===box){buttons.forEach(b=>b.disabled=false);input.disabled=false;applyButton.disabled=!preview||!!preview.plan.critical.length;}}}const format=p=>previewText(p)+'\n\n'+p.changes.filter(c=>!['same','custom'].includes(c.type)).map(c=>({add:'新增',update:'更新',remove:'移除',conflict:'保留冲突'}[c.type]||c.type)+' · '+c.title+(c.detail?' — '+c.detail:'')).join('\n');input.addEventListener('change',()=>{preview=null;applyButton.disabled=true;const f=input.files?.[0];if(f)void run(async()=>{if(f.size>30000000)throw Error('更新包过大');const scope=identity();return prepare(JSON.parse(await f.text()),scope);},format);});button('检查远程发布',()=>{preview=null;void run(remote,format);});applyButton=button('应用并绑定新书',()=>{if(W.confirm('确认创建并绑定新版世界书？原世界书不会被覆盖。'))void run(apply);});applyButton.disabled=true;button('恢复上次绑定',()=>{if(W.confirm('确认恢复上次更新前的世界书绑定？'))void run(rollback);});box.addEventListener('cancel',e=>{e.preventDefault();if(!busy)close();});D.body.append(box);box.showModal();}
 return instance={open,prepare,apply,rollback,remote,destroy(){dead=true;close();}};}
function ownsManagerSlot(W){
 const c=W.SillyTavern?.getContext?.(),card=c?.characters?.[c?.characterId];
 const versions=[card?.data?.character_version,card?.character_version].filter(v=>typeof v==='string'&&v.trim());
 return c?.characterId!=null&&!c.groupId&&versions.length>0&&versions.every(v=>v.trim()==="0.47.0");
}
if(typeof window!=='undefined'&&window.parent?.document&&ownsManagerSlot(window.parent)){const W=window.parent;W.__MOJIN_BOOK_UI_STABLE04700__?.destroy?.();const api=n=>{const f=({getCharWorldbookNames:typeof getCharWorldbookNames==='function'?getCharWorldbookNames:null,getWorldbookNames:typeof getWorldbookNames==='function'?getWorldbookNames:null,rebindCharWorldbooks:typeof rebindCharWorldbooks==='function'?rebindCharWorldbooks:null})[n]??W.TavernHelper?.[n];if(typeof f!=='function')throw Error('缺少酒馆助手接口：'+n);return f;};const ui=createBookManager(W,api);W.__MOJIN_BOOK_UI_STABLE04700__=ui;window.addEventListener('pagehide',()=>{ui.destroy();if(W.__MOJIN_BOOK_UI_STABLE04700__===ui)delete W.__MOJIN_BOOK_UI_STABLE04700__;},{once:true});}
