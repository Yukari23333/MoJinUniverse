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

// Character-local component updater. Never touches chat, MVU, global/preset scripts or worldbook.
const CONFIG={"loader":{"ref":"9f0ea474e0e1865aa9e06a1ea55d81539cab7a33","sha256":"12c20e763a00b3539c0c05ef580f1423a3566fa57472011defaba6bd6a19d41b","metadata":{"type":"script","id":"d002a2dc-2aed-54b1-b5cf-82a6879de5c5","name":"MJU · 远程加载","info":"整包校验、缓存优先、双渠道及诊断","enabled":true,"button":{"enabled":false,"buttons":[]},"data":{},"export_with":{"data":false,"button":false}}},"regexes":[{"id":"60212f3a-05d8-4c88-9c4d-18d14bccbcfa","script_name":"MJU · 折叠世界演化记录","enabled":true,"run_on_edit":true,"scope":"character","find_regex":"/<世界演化>[\\s\\S]*?(?:<\\/世界演化>|$)/g","trim_strings":"","replace_string":"<details class=\"mju-evolution\"><summary>世界演化记录</summary><div></div><button type=\"button\" hidden>全知 · 查看幕后</button></details>","source":{"user_input":false,"ai_output":true,"slash_command":false,"world_info":false,"reasoning":false},"destination":{"display":true,"prompt":false},"min_depth":null,"max_depth":null},{"id":"29d7ba4a-9ab7-4974-ba42-3aa9775cd131","script_name":"MJU · 过滤历史变量块","enabled":true,"run_on_edit":true,"scope":"character","find_regex":"/<UpdateVariable(?:\\s[^<>]*)?>[\\s\\S]*?<\\/UpdateVariable\\s*>|<Analysis(?:\\s[^<>]*)?>[\\s\\S]*?<\\/Analysis\\s*>|<StatusPlaceHolderImpl\\s*\\/\\s*>/gi","trim_strings":"","replace_string":"","source":{"user_input":false,"ai_output":true,"slash_command":false,"world_info":false,"reasoning":false},"destination":{"display":false,"prompt":true},"min_depth":null,"max_depth":null},{"id":"7c4e91a2-5b8d-4f31-9e60-1d2c3b4a5e6f","script_name":"MJU · 过滤截断历史变量块","enabled":true,"run_on_edit":true,"scope":"character","find_regex":"/<UpdateVariable(?:\\s[^<>]*)?>(?:(?!<\\/UpdateVariable\\s*>)[\\s\\S])*$|<Analysis(?:\\s[^<>]*)?>(?:(?!<\\/Analysis\\s*>)[\\s\\S])*$/gi","trim_strings":"","replace_string":"","source":{"user_input":false,"ai_output":true,"slash_command":false,"world_info":false,"reasoning":false},"destination":{"display":false,"prompt":true},"min_depth":1,"max_depth":null},{"id":"4e81c3a9-2f74-4d1b-8a65-9c0d2e3f4a5b","script_name":"MJU · 隐藏变量更新块","enabled":true,"run_on_edit":true,"scope":"character","find_regex":"/<UpdateVariable(?:\\s[^<>]*)?>(?:[\\s\\S]*?<\\/UpdateVariable\\s*>|(?:(?!<\\/UpdateVariable\\s*>)[\\s\\S])*$)/gi","trim_strings":"","replace_string":"","source":{"user_input":false,"ai_output":true,"slash_command":false,"world_info":false,"reasoning":false},"destination":{"display":true,"prompt":false},"min_depth":null,"max_depth":null},{"id":"dfbcedca-f3e3-4c7b-b1c3-4677b71ff5b7","script_name":"MJU · 隐藏状态占位符","enabled":true,"run_on_edit":true,"scope":"character","find_regex":"/<StatusPlaceHolderImpl\\s*\\/\\s*>/gi","trim_strings":"","replace_string":"","source":{"user_input":false,"ai_output":true,"slash_command":false,"world_info":false,"reasoning":false},"destination":{"display":true,"prompt":false},"min_depth":null,"max_depth":null},{"id":"48cfbf07-a5b0-40ac-a6b7-315fd114c210","script_name":"MJU · 开局档案提示","enabled":true,"run_on_edit":true,"scope":"character","find_regex":"/^<MJUAction type=\"opening\">\\r?\\n[\\s\\S]+?\\r?\\n<\\/MJUAction>$/u","trim_strings":"","replace_string":"<span class=\"mju-action mju-opening\"><span class=\"mju-scene\" aria-hidden=\"true\"></span><span class=\"mju-caption\" aria-hidden=\"true\">PROLOGUE</span><span class=\"mju-title\">序章开启</span><span class=\"mju-trace\" aria-hidden=\"true\"></span></span>","source":{"user_input":true,"ai_output":false,"slash_command":false,"world_info":false,"reasoning":false},"destination":{"display":true,"prompt":false},"min_depth":null,"max_depth":null},{"id":"48cfbf07-a5b0-40ac-a6b7-315fd114c211","script_name":"MJU · 跳时提示","enabled":true,"run_on_edit":true,"scope":"character","find_regex":"/^<MJUAction type=\"jump\">\\r?\\n[\\s\\S]+?\\r?\\n<\\/MJUAction>$/u","trim_strings":"","replace_string":"<span class=\"mju-action mju-jump\"><span class=\"mju-scene\" aria-hidden=\"true\"></span><span class=\"mju-caption\" aria-hidden=\"true\">TIME SHIFT</span><span class=\"mju-title\">时间流逝</span><span class=\"mju-trace\" aria-hidden=\"true\"></span></span>","source":{"user_input":true,"ai_output":false,"slash_command":false,"world_info":false,"reasoning":false},"destination":{"display":true,"prompt":false},"min_depth":null,"max_depth":null},{"id":"48cfbf07-a5b0-40ac-a6b7-315fd114c212","script_name":"MJU · 快速旅行提示","enabled":true,"run_on_edit":true,"scope":"character","find_regex":"/^<MJUAction type=\"fast\">\\r?\\n[\\s\\S]+?\\r?\\n<\\/MJUAction>$/u","trim_strings":"","replace_string":"<span class=\"mju-action mju-fast\"><span class=\"mju-scene\" aria-hidden=\"true\"></span><span class=\"mju-caption\" aria-hidden=\"true\">FAST TRAVEL</span><span class=\"mju-title\">快速旅行</span><span class=\"mju-trace\" aria-hidden=\"true\"></span></span>","source":{"user_input":true,"ai_output":false,"slash_command":false,"world_info":false,"reasoning":false},"destination":{"display":true,"prompt":false},"min_depth":null,"max_depth":null},{"id":"48cfbf07-a5b0-40ac-a6b7-315fd114c213","script_name":"MJU · 普通旅行提示","enabled":true,"run_on_edit":true,"scope":"character","find_regex":"/^<MJUAction type=\"normal\">\\r?\\n[\\s\\S]+?\\r?\\n<\\/MJUAction>$/u","trim_strings":"","replace_string":"<span class=\"mju-action mju-normal\"><span class=\"mju-scene\" aria-hidden=\"true\"></span><span class=\"mju-caption\" aria-hidden=\"true\">IN TRANSIT</span><span class=\"mju-title\">旅行途中</span><span class=\"mju-trace\" aria-hidden=\"true\"></span></span>","source":{"user_input":true,"ai_output":false,"slash_command":false,"world_info":false,"reasoning":false},"destination":{"display":true,"prompt":false},"min_depth":null,"max_depth":null},{"id":"48cfbf07-a5b0-40ac-a6b7-315fd114c214","script_name":"MJU · 对白","enabled":true,"run_on_edit":true,"scope":"character","find_regex":"/^[ \\t]*(【[^【】：:\\r\\n<>{}]{1,40}】)([：:][ \\t]*)([「『“\"])([^\\r\\n<>{}]+)([」』”\"])[ \\t]*$/gmu","trim_strings":"","replace_string":"<span class=\"mju-speech\"><span class=\"mju-who\">$1</span><span class=\"mju-mark\">$2$3</span><span class=\"mju-words\">$4</span><span class=\"mju-mark\">$5</span></span>","source":{"user_input":false,"ai_output":true,"slash_command":false,"world_info":false,"reasoning":false},"destination":{"display":true,"prompt":false},"min_depth":null,"max_depth":null},{"id":"48cfbf07-a5b0-40ac-a6b7-315fd114c215","script_name":"MJU · 技能与术式","enabled":true,"run_on_edit":true,"scope":"character","find_regex":"/^[ \\t]*(【(?:能力|术式)[：:][^【】→\\r\\n<>{}]{1,160}→)([^【】→｜|\\r\\n<>{}]{1,40})(】)[ \\t]*$/gmu","trim_strings":"","replace_string":"<span class=\"mju-tech\"><span class=\"mju-mark\">$1</span><span class=\"mju-toggle\">$2</span><span class=\"mju-mark\">$3</span><span class=\"mju-stats\"></span></span>","source":{"user_input":false,"ai_output":true,"slash_command":false,"world_info":false,"reasoning":false},"destination":{"display":true,"prompt":false},"min_depth":null,"max_depth":null},{"id":"48cfbf07-a5b0-40ac-a6b7-315fd114c216","script_name":"MJU · 私信、动态与新闻","enabled":true,"run_on_edit":true,"scope":"character","find_regex":"/^[ \\t]*【(私信|动态|新闻)[｜|]([^【】｜|\\r\\n<>{}]{1,48})[｜|](\\d{4}-\\d\\d-\\d\\d \\d\\d:\\d\\d)】([^\\r\\n<>{}]{1,1150}?)(〔(?:地点|约定)[｜|][^〔〕\\r\\n<>{}]{1,160}〕)?[ \\t]*$/gmu","trim_strings":"","replace_string":"<span class=\"mju-post\"><span class=\"mju-note-main\"><span class=\"mju-note-meta\"><span class=\"mju-mark\">【</span><span class=\"mju-note-kind\">$1</span><span class=\"mju-mark\">｜</span><span class=\"mju-note-author\">$2</span><span class=\"mju-mark\">｜</span><span class=\"mju-time\">$3</span><span class=\"mju-mark\">】</span></span><span class=\"mju-note-text\">$4</span><span class=\"mju-note-location\">$5</span></span></span>","source":{"user_input":false,"ai_output":true,"slash_command":false,"world_info":false,"reasoning":false},"destination":{"display":true,"prompt":false},"min_depth":null,"max_depth":null},{"id":"48cfbf07-a5b0-40ac-a6b7-315fd114c217","script_name":"MJU · 群聊与论坛","enabled":true,"run_on_edit":true,"scope":"character","find_regex":"/^[ \\t]*【(群聊|论坛)[｜|]([^【】｜|\\r\\n<>{}]{1,48})[｜|]([^【】｜|\\r\\n<>{}]{1,48})[｜|](\\d{4}-\\d\\d-\\d\\d \\d\\d:\\d\\d)】([^\\r\\n<>{}]{1,1150}?)(〔(?:地点|约定)[｜|][^〔〕\\r\\n<>{}]{1,160}〕)?[ \\t]*$/gmu","trim_strings":"","replace_string":"<span class=\"mju-post\"><span class=\"mju-note-main\"><span class=\"mju-note-meta\"><span class=\"mju-mark\">【</span><span class=\"mju-note-kind\">$1｜$2</span><span class=\"mju-mark\">｜</span><span class=\"mju-note-author\">$3</span><span class=\"mju-mark\">｜</span><span class=\"mju-time\">$4</span><span class=\"mju-mark\">】</span></span><span class=\"mju-note-text\">$5</span><span class=\"mju-note-location\">$6</span></span></span>","source":{"user_input":false,"ai_output":true,"slash_command":false,"world_info":false,"reasoning":false},"destination":{"display":true,"prompt":false},"min_depth":null,"max_depth":null}],"baselines":{"script":[{"id":"d002a2dc-2aed-54b1-b5cf-82a6879de5c5","hash":"90f20ee44245f9a306ac9c72acecad96ef75c0d02da600c7845d67e8fb81bc17","equivalent":false},{"id":"d002a2dc-2aed-54b1-b5cf-82a6879de5c5","hash":"12c20e763a00b3539c0c05ef580f1423a3566fa57472011defaba6bd6a19d41b","equivalent":true},{"id":"d002a2dc-2aed-54b1-b5cf-82a6879de5c5","hash":"00fc1ea3931dd80db156f9f715fe55e263ba8f5a89c1d41c77a1657bdb38998a","equivalent":true},{"id":"d002a2dc-2aed-54b1-b5cf-82a6879de5c5","hash":"6f132cb7954f9a5ec1b0606e59b0db59c52da1120585bce7aaa8394203cee6fa","equivalent":true}],"regex":[{"id":"60212f3a-05d8-4c88-9c4d-18d14bccbcfa","hash":"79f6a866fcfe40da5a633b2c8015d74dd08d412ffa5ebe8ef020bab54f77d1db"},{"id":"29d7ba4a-9ab7-4974-ba42-3aa9775cd131","hash":"561fe49c577d1a38b42c78abd3d19e13be470d3059530577c5f06ed761645717"},{"id":"7c4e91a2-5b8d-4f31-9e60-1d2c3b4a5e6f","hash":"e763525ced911879bb2de588f831ab17a0e8b3e30a57bc759461f31773b47c26"},{"id":"4e81c3a9-2f74-4d1b-8a65-9c0d2e3f4a5b","hash":"64edb27c2acddb204d9a87efb8e27124009436c3d90cfa50508beb26ef6c1473"},{"id":"dfbcedca-f3e3-4c7b-b1c3-4677b71ff5b7","hash":"3220904625ec3c0c43b7d006dc5050cecffb34964761a04d8d72af775a3b1fbd"},{"id":"29d7ba4a-9ab7-4974-ba42-3aa9775cd131","hash":"a6b7570169c53ef10d0d242ab68d4ccab42847645c07bf16ee88cef6013ed425"},{"id":"7c4e91a2-5b8d-4f31-9e60-1d2c3b4a5e6f","hash":"f82d34baad234156b6f65ebdcd938351f5861b3f9bd736f50dad36feb044ef74"},{"id":"4e81c3a9-2f74-4d1b-8a65-9c0d2e3f4a5b","hash":"2a4d20aa108d83e61a5372072ddbcbd8abc7048256ca66f71963325e972948f8"},{"id":"dfbcedca-f3e3-4c7b-b1c3-4677b71ff5b7","hash":"d09372263c900a88cb82b7c1c44ea3d1983ea2543c9e26f2009f343a0ea1983a"}]},"notes":[{"version":"0.47.0","text":"世界演化记录界面更新。请绑定同名世界书并新开聊天。"},{"version":"0.34.1","text":"创意工坊、建档档案、消息美化、地图和状态栏布局更新。沿用 0.34.0 剧情与变量规则。"},{"version":"0.34.0","text":"全新建档、世界地图、单次旅行、技能与消息卡面、跳时结算。请重新导入配套卡和世界书，新建聊天。"},{"version":"0.32.1","text":"正式版，包含 r20 修复。已通过自动化及模拟浏览器测试，真实酒馆尚未实测。首次联网加载，请绑定随卡世界书，关闭旧版脚本与重复世界书后新开聊天。"},{"version":"0.31.4","text":"统一 MJU 脚本、正则及世界书显示名称；旧版协议和组件 ID 不变，兼容旧世界书。"},{"version":"0.31.0","text":"第二轮开发收官候选：世界书源文件和分类包入库、完整角色卡可复现构建、EJS 和界面回归。世界线演算仍暂缓。"},{"version":"0.30.3","text":"可选功能本机开关、失败重试、宿主事件订阅和发布验收机制完善。存档及世界书协议不变。"},{"version":"0.30.2","text":"综合复审：打包、剧情归属、模块生命周期、楼层渲染优化。"},{"version":"0.30.1","text":"原生 JSONL 存档迁移、自定义头像恢复、独立头像资源库。"},{"version":"0.30.0","text":"新增可信模块注册中心、生命周期与功能入口；世界线演算暂缓。"},{"version":"0.28.1","text":"沉浸阅读、明确对白头像、能力资料、变量块折叠及历史状态栏联动。原文和存档结构不变。"},{"version":"0.28.0","text":"独立楼层显示、小说排版、场景信息及只读历史快照。保持聊天原文和存档结构不变。"},{"version":"0.27.1","text":"角色卡局部组件同步、更新中心、备份恢复。世界书仍使用本地包。"},{"version":"0.27.0","text":"世界书分类包、差异预览及独立新书绑定。"},{"version":"0.26.1","text":"生命周期清理及移动端适配。"},{"version":"0.26.0","text":"缓存优先、双渠道及诊断。"},{"version":"0.25.5","text":"统一远程发布体系。"}],"inlineIds":["430ce622-09c6-56fb-b3a3-eea593b26c60","060e5136-7b74-5da0-9716-236cfb415bd8","a4f4dc86-f066-44e0-a374-ccc19e8ac121","a4f4dc86-f066-44e0-a374-ccc19e8ac122","2b6c04a2-5e57-4bbd-8b3b-08fd170bc272","b1967a2f-5092-4208-a6e1-a95542d6ad71","ba947c53-b619-4bb1-bd4d-72132cb6abf1","b2ef0b2b-cc99-4b80-b03e-e72941b3e57a"]};
const VERSION="0.47.0";
const cp=x=>JSON.parse(JSON.stringify(x));
const canon=x=>JSON.stringify(sort(x));
function sort(x){if(Array.isArray(x))return x.map(sort);if(x&&typeof x==='object')return Object.fromEntries(Object.keys(x).sort().map(k=>[k,sort(x[k])]));return x;}
const name=(k,x)=>k==='script'?x.name:x.script_name;
function items(k,rows){return k==='script'?rows.flatMap(x=>x.type==='folder'?x.scripts:[x]):rows;}
function fingerprint(k,x){if(k==='script')return x.content;const r=cp(x);delete r.id;delete r.enabled;delete r.scope;return canon(r);}
export async function planComponents(k,local,official,bases,digest,restore=false){
 if(!['script','regex'].includes(k)||!Array.isArray(local)||!Array.isArray(official)||!Array.isArray(bases))throw Error('组件格式无效');
 const next=cp(local),flat=items(k,next),changes=[],seen=new Set();
 const targets=new Set();for(const n of official){if(!n.id||!name(k,n)||targets.has(n.id))throw Error('官方组件标识重复或无效');targets.add(n.id);}
 for(const n of official){const aliases=k==='script'&&n.name==='MJU · 远程加载'?['魔禁宇宙 · 远程加载 V2']:k==='regex'&&n.script_name.startsWith('MJU · ')?[n.script_name.slice(6)]:[];const matches=flat.filter(x=>x.id===n.id||name(k,x)===name(k,n)||aliases.includes(name(k,x)));if(matches.length>1||matches.some(x=>seen.has(x))){changes.push({name:name(k,n),type:'conflict'});continue;}
  if(!matches.length){changes.push({name:name(k,n),type:restore?'add':'missing'});if(restore)next.push(cp(n));continue;}
  const c=matches[0];seen.add(c);if(k==='script'&&c.type!=='script'){changes.push({name:name(k,n),type:'conflict'});continue;}
  const old=await digest(fingerprint(k,c)),want=await digest(fingerprint(k,n));
  if(old===want){const rename=k==='script'&&aliases.includes(c.name);if(rename)c.name=n.name;changes.push({name:name(k,n),type:rename?'update':'same'});continue;}
  // A different pinned baseline with the same verified loader implementation is not a reason to rewrite it.
  if(k==='script'&&bases.some(b=>b.id===n.id&&b.hash===old&&b.equivalent)){const rename=aliases.includes(c.name);if(rename)c.name=n.name;changes.push({name:name(k,n),type:rename?'update':'same'});continue;}
  if(!bases.some(b=>b.id===n.id&&b.hash===old)){changes.push({name:name(k,n),type:'conflict'});continue;}
  if(k==='script'){c.content=n.content;if(aliases.includes(c.name))c.name=n.name;}else {const id=c.id,enabled=c.enabled,scope=c.scope;Object.assign(c,cp(n),{id,enabled});if(scope!==undefined)c.scope=scope;else delete c.scope;}
  changes.push({name:name(k,n),type:'update'});
 }
 // Do not automatically delete discontinued components or re-enable disabled items.
 return {next,changes,changed:changes.some(x=>['add','update'].includes(x.type))};
}
export function createCardManager(W,api,config=CONFIG){const D=W.document;let dead=false,dialog=null,busy=false,preview=null,releaseListener=null;const ctx=()=>W.SillyTavern?.getContext?.()??{};
 // Inserted into each independent script. The plot controller also tracks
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
  if (!versions.length || versions.some(v => v !== VERSION) ||
      !String(c.chat?.[0]?.mes ?? '').includes('<MJU建档>'))
    throw Error('角色版本或首楼建档标记不匹配，请核对当前卡');
  if (W.__MOJIN_CARD_UI_STABLE04700__ && W.__MOJIN_CARD_UI_STABLE04700__ !== instance) throw Error('管理器已切换，请重新预览');
  return {avatar, chat, character:c.characterId, versions, registered:W.__MOJIN_CARD_UI_STABLE04700__ === instance};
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
const opt=(k,s)=>k==='script'?{type:'character'}:{type:'character',name:s.avatar};
 const read=(k,s)=>cp(api(k==='script'?'getScriptTrees':'getTavernRegexes')(opt(k,s)));
 const write=(k,s,v)=>api(k==='script'?'replaceScriptTrees':'replaceTavernRegexes')(cp(v),opt(k,s));
 const digest=async t=>{const svc=W.__MOJIN_STARTUP_V2_STABLE04700__;if(svc?.digest)return svc.digest(t);if(!W.crypto?.subtle)throw Error('当前环境缺少完整性校验能力，请使用远程版');return [...new Uint8Array(await W.crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(x=>x.toString(16).padStart(2,'0')).join('');};
 const key=(s,k)=>'mojin:card-backup:v1:'+s.avatar+':'+k;
 async function loadScript(){const q=config.loader;let last;for(const base of [`https://raw.githubusercontent.com/Yukari23333/MoJinUniverse/${q.ref}/`,`https://cdn.jsdelivr.net/gh/Yukari23333/MoJinUniverse@${q.ref}/`,`https://testingcf.jsdelivr.net/gh/Yukari23333/MoJinUniverse@${q.ref}/`]){const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),10000);try{const [a,b]=await Promise.all(['loaders/bootstrap-v2.mjs','release-v2.json'].map(async p=>{const r=await W.fetch(base+p,{signal:ac.signal,credentials:'omit'});if(!r.ok)throw Error('HTTP '+r.status);return r.text();}));const content=a.replace(/^export /gm,'')+'\nvoid bootstrap('+JSON.stringify(JSON.parse(b))+');\n';if(await digest(content)!==q.sha256)throw Error('引导器校验不一致');return [{...q.metadata,content}];}catch(e){last=e;}finally{clearTimeout(timer);}}throw Error('引导器下载失败：'+last?.message);}
 async function prepare(k,restore=false){preview=null;const scope=identity();guard(scope);const old=read(k,scope);if(k==='script'&&items(k,old).some(x=>config.inlineIds.includes(x.id)))throw Error('内嵌卡不允许补装远程引导器，以免重复启动；请重新导入同版本地内嵌卡');if(k==='script')throw Error('0.47.0 请重新导入同版本地内嵌卡恢复脚本；正则可独立同步。');const official=config.regexes;guard(scope);const p=await planComponents(k,old,official,config.baselines[k],digest,restore);guard(scope);preview={scope,k,old,p};return p;}
 function backup(scope,k,before,after){const data=JSON.stringify({format:'mojin-component-backup-v1',avatar:scope.avatar,kind:k,before,after,at:Date.now()});W.localStorage.setItem(key(scope,k),data);if(W.localStorage.getItem(key(scope,k))!==data)throw Error('备份写入失败，已取消更新');}
 async function apply(){if(!preview)throw Error('请先预览');const {scope,k,old,p}=preview;guard(scope);if(canon(read(k,scope))!==canon(old))throw Error('本地组件已改变，请重新预览');if(!p.changed)return '没有需要应用的改动。';backup(scope,k,old,p.next);guard(scope);preview=null;await write(k,scope,p.next);if(dead)return '已请求保存；请刷新后核对。';guard(scope);if(canon(read(k,scope))!==canon(p.next))throw Error('读回不一致；保留备份，请核对或恢复');return '组件已更新；建议刷新酒馆。';}
 async function rollback(k){const s=identity();guard(s);const b=JSON.parse(W.localStorage.getItem(key(s,k))||'null');if(b?.format!=='mojin-component-backup-v1'||b.avatar!==s.avatar||b.kind!==k||!Array.isArray(b.before)||canon(read(k,s))!==canon(b.after))throw Error('没有匹配的备份，或更新后组件已被修改');await write(k,s,b.before);if(dead)return '已请求恢复，请刷新后核对。';guard(s);if(canon(read(k,s))!==canon(b.before))throw Error('恢复读回不一致');preview=null;return '已恢复更新前组件。';}
 function exportBackup(k){const s=identity();guard(s);const raw=W.localStorage.getItem(key(s,k));if(!raw)throw Error('没有该组件备份');const blob=new W.Blob([raw],{type:'application/json'}),url=W.URL.createObjectURL(blob),a=D.createElement('a');a.href=url;a.download='MoJin-'+k+'-backup.json';D.body.append(a);a.click();a.remove();W.setTimeout(()=>W.URL.revokeObjectURL(url),1000);return '已发起备份文件下载。';}
 function close(){if(releaseListener){W.removeEventListener('mojin-version-ui-change',releaseListener);releaseListener=null;}dialog?.remove();dialog=null;preview=null;}
 function open(){
  if(dead)return;if(dialog){dialog.focus();return;}
  const box=D.createElement('dialog');dialog=box;box.className='mju-maintenance';
  const {node,controls,action:makeButton,group,row}=managerLayout(box,'MAINTENANCE','维护终端',close,()=>busy,W);
  const runtime=group('01 / RUNTIME','运行维护',window.parent.__MJU046?.updates?'检查远程版本或复制诊断信息，聊天和存档保持不变。':'');
  const runtimeSlot=node('div');runtime.append(runtimeSlot);
  function renderRuntime(){if(dialog!==box)return;const ui=window.parent.__MJU046?.updates;runtimeSlot.replaceChildren();if(!ui?.markup){runtimeSlot.append(node('p','本地变量测试卡 '+VERSION+' · 内嵌脚本','mj-tip'));return;}runtimeSlot.innerHTML=ui.markup();for(const b of runtimeSlot.querySelectorAll('[data-command]')){b.onclick=()=>{if(busy)return;const action={'check-version':'check','install-version':'install','toggle-channel':'toggleChannel','copy-diagnostics':'copyDiagnostics','fast-clear':'clearCache','fast-route':'route'}[b.dataset.command];if(action)ui[action]?.();};}}
  releaseListener=renderRuntime;W.addEventListener('mojin-version-ui-change',releaseListener);renderRuntime();
  const component=group('02 / LOCAL COMPONENTS','本卡组件','先预览，再应用；保留玩家改动、启用状态与备份。仅同步本卡正则。');
  const checks=row(component),repair=row(component),recover=group('03 / RECOVERY','恢复与备份','仅作用于当前单人角色的组件，不触碰聊天或世界书。'),recovery=row(recover);
  const log=group('04 / REPORT','维护记录','预览结果、处理反馈及版本记录在此显示。');
  const list=node('pre');list.setAttribute('role','status');log.append(list);const logRow=row(log);let applyButton;
  const notices=()=>{preview=null;if(applyButton)applyButton.disabled=true;list.textContent='本地变量测试卡 '+VERSION+' · 世界书协议 2\n\n'+config.notes.map(n=>n.version+' · '+n.text).join('\n\n');};
  const run=async f=>{if(busy)return;busy=true;list.dataset.error='false';for(const b of controls)b.disabled=true;try{const v=await f();if(dialog===box){if(typeof v==='string')list.textContent=v;else{log.scrollIntoView({block:'nearest'});const counts={update:0,add:0,conflict:0,missing:0,same:0};for(const x of v.changes)counts[x.type]++;list.textContent='待更新 '+counts.update+' · 待补装 '+counts.add+' · 保留 '+counts.conflict+' · 缺失 '+counts.missing+' · 不变 '+counts.same+'\n\n'+v.changes.map(x=>({same:'不变',update:'更新',add:'补装',missing:'缺失（未补装）',conflict:'保留玩家修改或冲突'})[x.type]+' · '+x.name).join('\n');}}}catch(e){if(dialog===box){list.dataset.error='true';list.textContent='未完成：'+e.message;}}finally{busy=false;if(dialog===box){for(const b of controls)b.disabled=false;applyButton.disabled=!preview?.p.changed;}}};
  makeButton(checks,'预览正则同步',()=>run(()=>prepare('regex')));
  makeButton(repair,'预览缺失正则补装',()=>run(()=>prepare('regex',true)));repair.append(node('p','内嵌脚本损坏时，请重新导入同版本地变量测试卡。','mj-tip'));
  applyButton=makeButton(logRow,'应用预览',()=>{if(W.confirm('确认仅更新当前角色的预览组件？'))void run(apply);});
  makeButton(recovery,'恢复正则备份',()=>{if(W.confirm('确认恢复上次正则备份？'))void run(async()=>{preview=null;return rollback('regex');});});makeButton(recovery,'恢复脚本备份',()=>{if(W.confirm('确认恢复上次脚本备份？'))void run(async()=>{preview=null;return rollback('script');});});
  makeButton(recovery,'导出正则备份',()=>run(()=>exportBackup('regex')));makeButton(recovery,'导出脚本备份',()=>run(()=>exportBackup('script')));
  makeButton(logRow,'更新公告',()=>{if(!busy)notices();});makeButton(logRow,'世界书管理',()=>{if(!busy){close();W.__MOJIN_BOOK_UI_STABLE04700__?.open?.();}});
  applyButton.className='mj-primary';list.textContent='未执行维护操作。';applyButton.disabled=true;box.addEventListener('cancel',e=>{e.preventDefault();if(!busy)close();});D.body.append(box);box.showModal();
 }
 return instance={open,prepare,apply,rollback,destroy(){dead=true;close();}};}
function ownsManagerSlot(W){
 const c=W.SillyTavern?.getContext?.(),card=c?.characters?.[c?.characterId];
 const versions=[card?.data?.character_version,card?.character_version].filter(v=>typeof v==='string'&&v.trim());
 return c?.characterId!=null&&!c.groupId&&versions.length>0&&versions.every(v=>v.trim()==="0.47.0");
}
if(typeof window!=='undefined'&&window.parent?.document&&ownsManagerSlot(window.parent)){const W=window.parent;W.__MOJIN_CARD_UI_STABLE04700__?.destroy?.();const api=n=>{const f=({getScriptTrees:typeof getScriptTrees==='function'?getScriptTrees:null,replaceScriptTrees:typeof replaceScriptTrees==='function'?replaceScriptTrees:null,getTavernRegexes:typeof getTavernRegexes==='function'?getTavernRegexes:null,replaceTavernRegexes:typeof replaceTavernRegexes==='function'?replaceTavernRegexes:null})[n]??W.TavernHelper?.[n];if(typeof f!=='function')throw Error('缺少酒馆助手接口：'+n);return f;};const ui=createCardManager(W,api);W.__MOJIN_CARD_UI_STABLE04700__=ui;window.addEventListener('pagehide',()=>{ui.destroy();if(W.__MOJIN_CARD_UI_STABLE04700__===ui)delete W.__MOJIN_CARD_UI_STABLE04700__;},{once:true});}
