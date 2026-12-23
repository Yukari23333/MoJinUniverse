import {fadeDrawer,fadePatch} from './origin-fades.mjs';
import {mapPatch} from './origin-map-layout.mjs';
import assert from 'node:assert/strict';
import {splitCSS,splitEdits} from './origin-split.mjs';

// Runs in the phone frame. Keep the existing dispatcher, thread IDs, draft
// handling and unread receipts. Opening the list never reads a conversation.
function installConversationLayout(){
  const wide=matchMedia('(min-width: 860px)');
  let railTop=0;
  function mountRail(){
    const threadOpen=view==='mThread';
    if(!threadOpen&&view!=='inbox')return;
    const existing=$('conversationRail');
    if(!wide.matches){
      if(existing){
        if(!threadOpen){
          pane.before(existing.querySelector('.co-find'));
          pane.insertBefore($('mResults'),$('conversationBlank'));
          $('conversationBlank')?.remove();
        }
        existing.remove();
      }
      return;
    }
    if(existing)return;
    if(threadOpen)revealDetail($('acMessages'));
    const rail=document.createElement('aside');
    rail.id='conversationRail';
    rail.setAttribute('aria-label','会话列表');
    if(threadOpen){
      rail.innerHTML='<label class="co-find">'+ico('search',17)+'<input type="search" aria-label="搜索会话" placeholder="搜索联系人、群聊或消息" maxlength="80"></label><div id="mResults"></div>';
      const input=rail.querySelector('input'),list=rail.querySelector('#mResults');
      input.value=query;
      const fill=()=>{
        list.innerHTML=results();
        for(const b of list.querySelectorAll('[data-act]')){
          const [a,n]=b.dataset.act.split(':');
          const key=a==='mThread'||a==='mHit'?phone.rows[n]?.thread:
            a==='mCompose'?'私信｜'+directory[n]?.name:a==='mEmpty'?'群聊｜'+phone.groups[n]?.name:null;
          if(key===current?.key)b.setAttribute('aria-current','true');
        }
      };
      fill();
      input.oninput=()=>{query=input.value;fill();list.scrollTop=0};
      list.addEventListener('toggle',e=>{
        const group=e.target.dataset.chatGroup;
        if(group&&!normal(query)&&e.target.isConnected)folded711[e.target.open?'delete':'add'](group);
      },true);
    }else{
      const resultsNode=$('mResults');
      resultsNode.insertAdjacentHTML('afterend','<div id="conversationBlank">'+ico('mail',36)+'<strong>选择会话</strong><span>从左侧选择联系人或群聊</span></div>');
      rail.append($('mSearch').closest('.co-find'),resultsNode);
    }
    const nav=document.createElement('nav');
    nav.className='rail-tabs';
    nav.setAttribute('aria-label','消息导航');
    nav.innerHTML=[['inbox','消息','mail'],['actors','人物','people'],['mFeed:0','动态','feed']]
      .map(([action,title,icon],i)=>btn(action,title,null,'',ico(icon,16)+esc(title),i?'':'aria-current="page"')).join('');
    rail.append(nav);
    pane.prepend(rail);
    const list=$('mResults');
    list.scrollTop=railTop;
    list.onscroll=()=>{railTop=list.scrollTop};
    const selected=list.querySelector('[aria-current=true]');
    if(selected){
      const a=selected.getBoundingClientRect(),b=list.getBoundingClientRect();
      if(selected.closest('.co-line')===list.querySelector('.co-line'))list.scrollTop=0;
      else if(a.top<b.top||a.bottom>b.bottom)list.scrollTop+=a.top-b.top-(b.height-a.height)/2;
    }
  }
  wide.addEventListener('change',()=>{
    mountRail();
    if(view==='inbox')$('mResults').innerHTML=results();
  });
  return mountRail;
}

const css=`
@media(min-width:1241px){
 #mju.opened.ac-phone.ac-thread #sheet:not(:has(.launcher)){
   background:radial-gradient(var(--edge) .75px,transparent .85px) 0 0/14px 14px,
     linear-gradient(145deg,var(--wash),var(--paper) 76%)
 }
 #mju.ac-thread #sheet #detailsPane,#mju.ac-thread #sheet #acMessages{background:transparent}
}
#mju #sheet #detailsPane .portrait-tools .file-actions button{display:flex;flex-direction:row;align-items:center;justify-content:center;gap:7px;min-height:44px}
#mju #sheet #detailsPane .m-settings:has(#mName){max-width:620px;margin-inline:auto}
#mju #sheet #detailsPane .m-settings:has(#mName) label{padding:6px 12px;background:var(--panel711);border-bottom:1px solid var(--panel-border);cursor:pointer}
#mju #sheet #detailsPane .m-settings:has(#mName) label:has(:checked){background:var(--soft);color:var(--accent)}
#mju #sheet #detailsPane .m-settings:has(#mName)>.m-links{bottom:0;box-shadow:none;border:0;background:transparent;padding:12px 0;position:static}
#mju #sheet #detailsPane [data-act=mCreate]{width:100%;justify-content:center}
@media(max-width:370px){
 #mju.ac-thread #sheet #detailsPane .m-compose:has(#mInput){display:grid;grid-template-columns:1fr 1fr 1.45fr;gap:6px}
 #mju.ac-thread #sheet #detailsPane .m-compose #mInput{grid-column:1/-1;width:100%;min-width:0}
 #mju.ac-thread #sheet #detailsPane .m-compose button{min-height:38px;white-space:nowrap}
}
@media(min-width:720px){
 #mju #sheet #detailsPane .configuration .theme711{position:sticky;top:min(0px,calc(100dvh - 590px));max-height:none;overflow:visible}
 #mju #sheet #detailsPane .portrait-tools{display:grid;grid-template-columns:minmax(200px,36%) minmax(0,1fr);gap:12px 24px;align-items:center;margin:18px auto;max-width:760px}
 #mju #sheet #detailsPane .portrait-tools .photo-stage{grid-row:1/4;align-self:stretch;margin:0}
 #mju #sheet #detailsPane .portrait-tools .file-actions{display:flex;gap:10px}
 #mju #sheet #detailsPane .portrait-tools .file-actions button{flex:1}
 #mju.ac-phone #sheet #detailsPane .record{max-width:1080px;margin-inline:auto}
 #mju.ac-phone #sheet #detailsPane .configuration{max-width:1000px;margin-inline:auto}
 #mju.in-calendar #sheet .cal-shell{max-width:1160px;margin-inline:auto}
 #mju #sheet #desk711 .home711{max-width:1160px;margin-inline:auto}
 #mju.ac-phone #sheet #detailsPane:not(:has(.launcher,.record,.configuration,#conversationRail,#acMessages)){
   max-width:860px;width:100%;margin-inline:auto
 }
 #mju.ac-phone.co-main{--track711:min(740px,calc(100vw - 54px))}
}
@media(min-width:860px){
 #mju #sheet #detailsPane .mail711{display:grid;gap:14px;grid-template-columns:repeat(3,minmax(0,1fr));width:100%}
 #mju #sheet #detailsPane .mail711>div{margin:0}
 #mju #sheet #detailsPane .mail711>div:nth-child(n+4){grid-column:1/-1}
 #mju #sheet #detailsPane .mail711>div:nth-child(-n+3){padding:10px 12px;display:flex;flex-direction:column}
 #mju #sheet #detailsPane .mail711>div:nth-child(-n+3)>p{flex:1}
 #mju #sheet #detailsPane .mail711 label:has(>input[type=checkbox]){flex-wrap:nowrap;line-height:1.45}
 #mju #sheet #detailsPane .mail711 label:has(>input[type=checkbox]) input{flex:none}
 #mju #sheet #detailsPane .mail711 .cadence{gap:4px}
 #mju #sheet #detailsPane .mail711 .cadence input{flex-basis:58px}
 #mju.ac-phone #sheet:has(#conversationRail) #acNav{display:none}
 #mju #conversationRail .rail-tabs{flex:none;display:grid;grid-template-columns:repeat(3,1fr);gap:3px;padding:6px 0;border-top:1px solid var(--panel-border)}
 #mju #conversationRail .rail-tabs button{display:flex;align-items:center;justify-content:center;gap:5px;font-size:14px;min-height:40px;border-radius:10px}
 #mju #conversationRail .rail-tabs button:is(:hover,[aria-current]){color:var(--accent);background:var(--soft)}
 #mju.ac-thread #sheet:has(#conversationRail) #sheetTop>h2{margin-left:calc(max(0px,(100vw - 1240px)/2) + clamp(282px,29vw,360px) - 92px)}
 #mju.ac-thread #sheet:has(#conversationRail) #sheetTop>button:first-child{flex-basis:98px;width:98px;gap:12px}
 #mju.ac-thread #sheet:has(#conversationRail) #sheetTop>button:first-child::after{content:"返回";color:var(--title-color);font:600 15px var(--title-font)}
 #mju.ac-phone.opened #sheet #detailsPane:has(>#conversationRail){
   display:grid;grid-template-columns:clamp(282px,29vw,360px) minmax(0,1fr);
   grid-template-rows:minmax(0,1fr) auto;min-height:0;width:100%;max-width:1240px;
   margin-inline:auto;padding:0;overflow:hidden;scrollbar-gutter:auto;align-items:stretch
 }
 #mju #sheet #conversationRail{
   grid-area:1/1/3/2;display:flex;flex-direction:column;min-height:0;min-width:0;
   background:var(--panel711);border-right:1px solid var(--panel-border);padding:12px 8px 0
 }
 #mju #sheet #conversationRail .co-find{
   display:flex;align-items:center;position:relative;inset:auto;gap:8px;color:var(--muted);
   flex:none;width:100%;margin:0 0 6px;background:var(--soft);padding:0 12px;border-radius:12px;height:40px
 }
 #mju #sheet #conversationRail .co-find svg{position:static;flex:none}
 #mju #sheet #conversationRail input{min-width:0;flex:1;padding:0;margin:0;border:0;background:transparent;height:38px;font-size:14px;color:var(--fg)}
 #mju #sheet #conversationRail #mResults{
   min-height:0;flex:1;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;
   padding:0 4px;margin:0;width:100%;background:none;border:none;border-radius:0
 }
 #mju #sheet #conversationRail .co-line{padding:3px 8px;border:0;border-radius:10px}
 #mju #sheet #conversationRail .co-line:hover{background:var(--soft)}
 #mju #sheet #conversationRail :is(.co-line:has([aria-current=true]),button[aria-current=true]:not(.m-row)){
   background:color-mix(in srgb,var(--accent) 13%,transparent);box-shadow:inset 3px 0 var(--accent)
 }
 #mju #sheet #conversationBlank{grid-area:1/2;display:grid;place-content:center;justify-items:center;gap:10px;color:var(--muted);font-size:14px}
 #mju #sheet #detailsPane:has(>#conversationBlank)>:is(.empty,.m-links,small){grid-column:2;text-align:center}
 #mju #conversationBlank strong{color:var(--fg);font-size:18px}
 #mju #conversationBlank svg{color:var(--accent)}
 #mju #sheet #acMessages{grid-area:1/2;min-width:0;padding-inline:clamp(18px,3vw,40px)}
 #mju #sheet #detailsPane>.m-footer{grid-area:2/2;min-width:0;max-height:42vh;border-top:1px solid var(--panel-border);padding:10px 18px}
 #mju #sheet #detailsPane>.m-footer .m-compose button{padding-inline:12px}
 #mju #sheet #acMessages .m-msg>div{max-width:min(78%,36em)}
}
/* Both directories share row geometry even when their parent page changes. */
#mju.ac-phone #sheet #detailsPane :is(#mResults,#contactResults) summary{
 display:flex;align-items:center;gap:9px;list-style:none;min-height:42px;padding:0 8px;
 font:600 14px/1.5 var(--font,system-ui);color:var(--fg);border-bottom:1px solid var(--panel-border)
}
#mju #sheet #detailsPane :is(#mResults,#contactResults) summary small{margin-left:auto;font:500 13px/1.5 var(--font,system-ui);color:var(--muted)}
#mju #sheet #detailsPane :is(#mResults,#contactResults) summary::before{
 content:'';width:7px;height:7px;border:solid var(--accent);border-width:0 2px 2px 0;transform:rotate(-45deg)
}
#mju #sheet #detailsPane :is(#mResults,#contactResults) details[open]>summary::before{transform:rotate(45deg)}
#mju #sheet #detailsPane :is(#mResults,#contactResults) :is(.co-line,.co-person,.co-account){
 padding:0 8px;min-height:64px;gap:10px;border:none;border-radius:10px;margin:2px 0
}
#mju #sheet #detailsPane :is(#mResults,#contactResults) :is(.co-face,.co-person-name .id-pic,.co-face .id-pic,.m-mark,.co-news){
 width:40px;height:40px;min-height:40px;flex:none
}
#mju #sheet #detailsPane :is(#mResults,#contactResults) :is(.co-person-name,.m-row){padding:6px 0;min-height:60px;gap:10px}
#mju #sheet #detailsPane :is(#mResults,#contactResults) b{display:block;font:700 15px/1.45 var(--title711);color:var(--fg)}
#mju #sheet #detailsPane :is(#mResults,#contactResults) :is(.co-person-name,.m-row) small{font:400 13px/1.5 var(--font,system-ui);color:var(--muted);margin-top:2px}
@media(min-width:860px){
 #mju #sheet #detailsPane #conversationRail :is(#mResults,#contactResults,#coResults){scrollbar-gutter:stable}
 #mju #sheet #detailsPane #conversationRail .co-find{position:static;margin:0 0 6px;height:40px;min-height:40px}
 #mju #sheet #conversationRail .rail-tabs button{font:600 14px var(--font,system-ui)}
 #mju #sheet #conversationRail .rail-tabs svg{width:17px;height:17px}
 #mju #sheet #conversationRail :is(.co-person,.co-line,.co-account,.post-summary):hover{background:var(--soft)}
}
@media(prefers-reduced-motion:no-preference){
 body:not([data-effects=off]) #mju #conversationRail :is(.rail-tabs button,.co-person,.co-line,.co-account,.post-summary){transition:background-color .14s ease,color .14s ease}
}
`;

export function terminalWidths(source){
  source=fadeDrawer(source);
  source=source.replace('<small>消息</small>','<small>通讯</small>')
    .replace("const label='消息'+(unread?", "const label='通讯'+(unread?")
    .replace("const label=count?'消息 · '+count+' 条未读':'消息'", "const label=count?'通讯 · '+count+' 条未读':'通讯'");
  // Keep both buttons in the preview column, after its feedback and errors.
  const actions=/(data-j-error role="alert"><\/p>)(<\/div><\/div>)(['"]\+\s*['"]<div class="j-actions">[^\n]+?<\/button><\/div>)/g;
  assert.equal([...source.matchAll(actions)].length,1);
  source=source.replace(actions,'$1$3$2');
  const end='`;sh.append(styleNode);';
  const mount="frame.srcdoc=html.replace('__MJU_DATA_JSON__',";
  assert.equal(source.split(end).length,2);
  assert.equal(source.split(mount).length,2);
  const edits=[
    ...splitEdits,
    ["const apps=[['inbox','消息','mail']", "const apps=[['inbox','通讯','mail']"],
    ['</head>','<style>'+css+splitCSS+'</style></head>'],
    ['  function homePage(){\n    picking=false;', '  const layoutConversations=('+installConversationLayout+')();\n  function homePage(){\n    picking=false;'],
    ["$('mSearch').oninput=e=>{query=e.target.value;pane.scrollTop=0;$('mResults').innerHTML=results()};",
     "$('mSearch').oninput=e=>{query=e.target.value;pane.scrollTop=0;$('mResults').innerHTML=results();$('mResults').scrollTop=0};layoutConversations();"],
    ["const outbox=pane.querySelector('.m-outbox');","layoutConversations();const outbox=pane.querySelector('.m-outbox');"],
    ["(word||draft(key))&&normal(name+", "(word||draft(key)||innerWidth>=860)&&normal(name+"]
  ];
  const removeNewsList=[
    [/    const articles=\(phone\.feed\|\|\[\]\)\.filter[\s\S]*?(?=    phone\.groups\.forEach)/,''],
    [/  function vinylCover\(\)\{[\s\S]*?(?=function renderPost)/,''],
    [/const news=tab===2;[\s\S]*?(?=    function stream)/,''],
    [/const q=news\?normal\(feedQuery\):/,'const q='],
    [/news\?post.kind==='新闻':/,''],
    [/news\?normal\(post.text\+post.author\):/,''],
    [/if\(!news\)return renderPost\(post,i\);[\s\S]*?(?=      }\).join)/,'return twoPanes?feedSummary(post,i):renderPost(post,i);\n'],
    [/const blank=news\?'学都新闻暂时没有新报道。':/,'const blank='],
    [/const refresh=readonly\(\)\|\|locked\(\)\?'':[\s\S]*?(?=      return '<section class="sn co-stream")/,
      "const refresh=readonly()||locked()?'':(phone.socialEnabled?press('mRefresh','刷新好友动态','sn-action')+press('mRefresh:1','刷新公开动态','sn-action'):press('mSettings','开启动态','sn-action'))+(phone.newsEnabled?press('mRefresh:2','刷新报道','sn-action'):press('mSettings','开启新闻','sn-action'));\n"],
    [/const search=news\?.*?(?='<label class="co-find")/,'const search='],
    [/if\(!news\)\$\('coQuery'\)/,"$('coQuery')"]
  ];
  const patch=edits.map(([a,b])=>'.replace('+JSON.stringify(a)+',()=>'+JSON.stringify(b)+')').join('\n');
  const cleanup=removeNewsList.map(([pattern,value])=>'.replace('+pattern+',()=>'+JSON.stringify(value)+')').join('\n');
  // The drawer loses its ID before the exit animation. Its panel class stays.
  return source.replace(mount,()=>"frame.srcdoc="+fadePatch(mapPatch+patch+cleanup)+".replace('__MJU_DATA_JSON__',")
    .replace(end,()=>`
.ui .ac-panel>.jump-dialog{--jump-gutter:max(14px,calc((100% - 880px)/2))}
.ui .ac-panel>.jump-dialog>.j-sub{padding-inline:var(--jump-gutter)}
.ui .ac-panel>.jump-dialog .j-result>.j-actions{
  position:static;margin:16px 0 0;padding:0;border:0;background:none;gap:12px
}
.ui .ac-panel>.jump-dialog .j-actions [data-j-close]{flex:0 0 30%}
@container(min-width:920px){
  .ui .ac-panel>.jump-dialog>.j-body{padding-inline:max(20px,var(--jump-gutter))}
}
@container(min-width:860px){
  .ui #mju-story .readout{padding-inline:calc((100% - 820px)/2)}
}
`+end);
}
