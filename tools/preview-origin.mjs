import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {actionMessage} from '../src/origin-messages.mjs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const out='local-output/origin/';
mkdirSync(out,{recursive:true});
let js=read('dist/0.33.1/opening.js');
function edit(from,to){
  assert.equal(js.split(from).length,2,from);
  js=js.replace(from,()=>to);
}
edit('实际施展的能力与术式显示资料卡。','显示本次招式名，展开查看所属能力或术式。');
edit("sh.addEventListener('keydown',keyHandler)", "sh.addEventListener('keydown',e=>{e.stopPropagation();keyHandler(e)})");
const css=read('src/origin.css')+'\n'+read('src/origin-sky.css');
const titleStart=js.indexOf('<div class="cover index-cover">');
const titleEnd=js.indexOf('`;bindCoverActions(sh,',titleStart);
assert(titleStart>0&&titleEnd>titleStart);
edit(js.slice(titleStart,titleEnd),'${academyTitle(isStarted,ready,initial,id)}');
edit('function mount(){',read('src/origin-sky.js')+'\n'+read('src/origin-home-tools.js')+'\nfunction mount(){');
edit("const hint=info?.note||'世界书、版本与扩展';","const hint=info?.note||'游戏管理';");
edit('data-cover="module-hub" aria-label="管理世界书、版本和扩展"','data-cover="manage" aria-label="游戏管理"');
edit('管理与更新</button>','游戏管理</button>');
edit(js.slice(js.indexOf("  if(b.dataset.cover==='module-hub')"),js.indexOf("  if(b.dataset.cover==='card-manager')")),
  "  if(b.dataset.cover==='manage'){openHomeTools(sh);return}\n");
edit('function watchViewport(){',"function watchViewport(){cover?.setAttribute('data-paused','');");
edit('function unwatchViewport(){',"function unwatchViewport(){cover?.removeAttribute('data-paused');");
// A suspended compositor can delay animation events after the outgoing sheet has expired.
edit('a.onfinish=a.oncancel=()=>previousMain.remove();',`const dispose=()=>{
     if(previousMain.hasAttribute('data-outgoing'))previousMain.remove();
   };
   const deadline=W.setTimeout(dispose,timing.duration+40);
   a.onfinish=a.oncancel=()=>{W.clearTimeout(deadline);dispose()};`);
edit(' · 导航与消息修复版 v',' · v');
edit("variableRecord: draft.variableRecord === true","variableRecord: true");
edit(",variableRecord:false","");
edit(",['variableRecord','变量观测','在楼层底部折叠查看变量更新记录。']","");
for(const key of ['k','v'])edit("'readingLayout','variableRecord'].includes("+key+")","'readingLayout'].includes("+key+")");
assert(!css.includes('`')&&!css.includes('${'));
edit('\n`;','\n'+css+'\n`;');
edit('${previewPanel()}</div>', '<div class="record-slot"><details><summary>实时档案</summary></details>${previewPanel()}</div></div>');
edit('const summary=()=>',read('src/origin-view.js')+'\nconst summary=()=>');
edit('${awakeningPanel()}','${awakeningPanel()}${originRank()}');
edit("if(folioBefore===screen+':'+step){","if(folioBefore===screen+':'+step){originFeedback(a);");
edit('<div class="chapterlist">','<section class="arc-index"><div class="arc-title"><b>选择篇章</b><small>CHAPTER INDEX</small></div><div class="chapterlist">');
edit('<div class="sectiontitle">${esc(chapterTitle(ch))} · 选择具体日期</div>',
  '</section><div class="date-layout"><div class="date-column"><div class="date-head"><span>${esc(chapterTitle(ch)||"自由日期")}</span><time>${esc(state.date)}</time></div>');
edit('${daySynopsis(state.date,ch?.id)}','</div>${daySynopsis(state.date,ch?.id)}</div>');
edit('<div class="summary"><div class="micro">PERSONAL RECORD / CONFIDENTIAL</div>',
  '<div class="summary"><div class="record-head"><div class="micro">PERSONAL RECORD / CONFIDENTIAL</div><span>待确认</span></div>');
edit('<div class="fields">${field(\'姓名\'', '<div class="identity-block fields">${field(\'姓名\'');
edit("if(!overlay){lastFolio='';","if(!overlay){originOffsets.clear();lastFolio='';");
edit('if(previousMain)previousMain._oldScroll=prev;', 'if(previousMain){previousMain._oldScroll=prev;if(!steady)originOffsets.set(lastFolio,prev)}');
edit("if(keep||steady)overlay.querySelector('.main').scrollTop=prev;",
  "originRestore(overlay.querySelector('.main:not([data-outgoing])'),steady,prev);");
edit("status='';switch(a){","status='';if(['load','reset-draft','random-all','preset'].includes(a))originOffsets.clear();switch(a){");
edit('const timing={duration:280,easing:', 'const timing={duration:210,easing:');
edit("root.style.setProperty('bottom','auto','important');positionRelationPicker()", "root.style.setProperty('bottom','auto','important');originFit();positionRelationPicker()");
edit("if(!ranks().includes(state.rank)||!validAbilityName", "if(String(state.age??'').trim()&&!/^[0-9]{1,3}$/.test(String(state.age).trim()))return [2,'年龄请填写一至三位数字，或留空'];if(!ranks().includes(state.rank)||!validAbilityName");
edit("step=err[0];status=err[1];render();return","step=err[0];status=err[1];render();originInvalid();return");
const daysStart=js.indexOf('dayButtons=dates=>');
const daysEnd=js.indexOf(';return heading(1,',daysStart);
assert(daysStart>0&&daysEnd>daysStart);
edit(js.slice(daysStart,daysEnd),'dayButtons=originDays');
edit('<label style="grid-column:1/-1;display:flex;align-items:center;gap:8px"><input type="checkbox"',
  '<label class="presence-field"><input type="checkbox"');
edit("oldMain.replaceWith(next.querySelector('.main'));",
  "if(!originSyncPresets(oldMain,next))oldMain.replaceWith(next.querySelector('.main'));");
edit('function makeMessage(){',actionMessage+'\nfunction makeMessage(){return actionMessage("opening",openingBody())}\nfunction openingBody(){');
new Script(js);
writeFileSync(out+'opening.js',js);
// Only the standalone page lacks a chat composer. Leave the module unchanged.
edit("throw Error('找不到酒馆输入框')","throw Error('填写检查通过。本地预览不会写入酒馆或发送消息。')");
writeFileSync(out+'index.html',`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>命运建档 · 本地预览</title>
<body style="background:#e2f0fb;text-align:center;margin:0;color:#47617a;font:13px system-ui"><div id="chat" style="max-width:1024px;margin:clamp(8px,4vh,44px) auto 0;padding:0 8px"><div class="mes" mesid="0"><div class="mes_text"></div></div></div><p>本地预览 · 仅供试填，无法向酒馆发送</p>
<script>window.SillyTavern={getContext:()=>({characterId:0,characters:[{character_version:'0.33.0'}],chatId:'origin-preview',chat:[{mes:'<MJU建档>'}]})}</script>
<script>window.__MJU_RELEASE_STABLE0330__={summary:()=>({current:'0.33.1',channel:'本地预览',note:'仅供试填'})}</script>
<script>${js.replace(/<\/script/gi,'<\\/script')}</script></body></html>`);
