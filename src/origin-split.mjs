// Compiled into the terminal, beside the existing directory and feed renderers.
function revealDetail(node){
  if(innerWidth<860||display.effects==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  node.getAnimations().filter(a=>a.id==='detail').forEach(a=>a.cancel());
  node.animate([{opacity:.72},{opacity:1}],{id:'detail',duration:display.effects==='light'?95:155,easing:'ease-out'});
}
function splitReader(input,list,label){
  const rail=document.createElement('aside'),reader=document.createElement('div');
  rail.id='conversationRail';
  rail.setAttribute('aria-label',label);
  reader.className='split-reader';
  reader.setAttribute('role','region');
  reader.setAttribute('aria-label',label+'详情');
  reader.tabIndex=0;
  rail.append(input.closest('.co-find'),list);
  {
    const nav=$('acNav').cloneNode(true);
    nav.removeAttribute('id');
    nav.className='rail-tabs';
    rail.append(nav);
  }
  const note=pane.querySelector(':scope > .t-note');
  if(note)rail.prepend(note);
  pane.prepend(rail,reader);
  return reader;
}

function installPeople(){
  const wide=matchMedia('(min-width:860px)');
  const fileTabs=new Map();
  let selected,top=0;
  function refresh(){
    if(!wide.matches||view!=='actors')return;
    const list=$('contactResults'),reader=pane.querySelector('.split-reader')||splitReader($('contactQuery'),list,'人物');
    const buttons=[...list.querySelectorAll('.co-person-name,.co-account')];
    if($('contactQuery')===document.activeElement)top=0;
    const choose=b=>{
      for(const el of buttons)el.removeAttribute('aria-current');
      reader.scrollTop=0;
      if(document.activeElement!==$('contactQuery'))revealDetail(reader);
      if(!b){reader.innerHTML=empty('没有匹配的人物。');return}
      selected=b.dataset.act;
      b.setAttribute('aria-current','true');
      if(b.matches('.co-account')){
        b.scrollIntoView({block:'nearest'});
        reader.innerHTML=channelProfile(selected==='coPublisher:1');
        return;
      }
      b.closest('details').open=true;
      showFile(directory[Number(selected.split(':')[1])],'resume-list',reader);
      const bar=reader.querySelector('.fileTabs');
      if(bar){
        const key=b.dataset.act;
        // The optional ability tab changes the numeric index of relationships.
        const saved=fileTabs.get(key);
        if(saved)[...bar.children].find(tab=>tab.textContent===saved)?.click();
        bar.addEventListener('click',e=>{
          const tab=e.target.closest('[data-file]');
          if(tab)fileTabs.set(key,tab.textContent);
        });
      }
    };
    list.onclick=e=>{
      const b=e.target.closest('button[data-act^="contact:"],.co-account');
      if(!b)return;
      e.stopPropagation();
      choose(b.matches('.co-account')?b:b.closest('.co-person').querySelector('.co-person-name'));
    };
    list.onscroll=()=>{top=list.scrollTop};
    choose(buttons.find(b=>b.dataset.act===selected)||buttons[0]);
    list.scrollTop=top;
    const chosen=list.querySelector('[aria-current=true]');
    if(chosen?.offsetHeight)chosen.scrollIntoView({block:'nearest'});
  }
  wide.addEventListener('change',()=>{if(view==='actors')openDirectory()});
  return refresh;
}

function feedSummary(post,i){
  const news=post.kind==='新闻';
  const person=post.kind==='动态'&&byName.get(post.author);
  const avatar=news?newsFace():isLegend(post)?legendFace():person?face(person):'<span class="sn-avatar">'+ico(post.kind==='论坛'?'forum':'people',18)+'</span>';
  const info=isLegend(post)?'传闻未核实':news?(post.source==='正文'?'正文报道':'模拟报道'):post.kind==='论坛'?post.board||'匿名公开':'好友可见';
  return btn('mTopic:'+i,author(post)+' · '+post.text,null,'post-summary',
    avatar+'<span class="post-lines"><strong>'+esc(author(post))+'</strong><time>'+esc(fmt(post.at))+
    '</time><span>'+esc(post.text)+'</span><small>'+esc(info)+(news?'':'　·　'+post.comments.length+' 条评论')+'</small></span>');
}

function feedReader(scroll){
  const list=$('coResults'),input=$('coQuery');
  const target=splitReader(input,list,'动态');
  const draw=(top=0)=>{
    const buttons=[...list.querySelectorAll('.post-summary')];
    const index=b=>Number(b.dataset.act.split(':')[1]);
    const choose=(button,offset)=>{
      for(const b of buttons)b.removeAttribute('aria-current');
      if(!button){
        opened='';
        target.innerHTML='<div class="feed-empty">'+ico('feed',32)+'<b>'+
          (feedQuery?'没有匹配的动态':'还没有动态')+'</b>'+
          (!readonly()?press('mPost','发动态','sn-primary'):'')+'</div>';
        return;
      }
      button.setAttribute('aria-current','true');
      button.scrollIntoView({block:'nearest'});
      const post=feed()[index(button)];
      selectedPost=opened=post.id;
      tab=kinds.indexOf(post.kind);
      detail(offset,target);
      if(document.activeElement!==input)revealDetail(target);
    };
    list.onclick=e=>{
      const b=e.target.closest('.post-summary');
      if(!b)return;
      e.stopPropagation();choose(b,0);
    };
    const selected=buttons.find(b=>feed()[index(b)].id===(opened||selectedPost));
    choose(selected||buttons[0],selected?top:0);
  };
  list.onscroll=()=>{feedTop=list.scrollTop};
  const filter=input.oninput;
  input.oninput=e=>{filter(e);list.scrollTop=0;draw()};
  list.scrollTop=feedTop;
  draw(scroll);
}

function legendFace(){
  return '<span class="co-news legend-icon">'+ico('forum',23)+'</span>';
}
function isLegend(post){
  return post.kind==='论坛'&&post.board==='都市传说';
}
function channelProfile(legend){
  const title=legend?'都市传说':'学都新闻';
  const intro=legend?'收集学园都市里流传的怪谈和目击故事。匿名投稿，传闻尚未证实。':'关注学园都市的校园活动、街区见闻和出行提醒。';
  return '<article class="news-file">'+(legend?legendFace():newsFace())+'<h2>'+title+'</h2><small>'+
    (legend?'话题号':'新闻号')+'</small><p>'+intro+'</p></article>';
}
function channelRows(q){
  return ['学都新闻','都市传说'].map((name,i)=>q&&!wordKey(name).includes(q)?'':
    btn('coPublisher:'+i,name,null,'co-account',(i?legendFace():newsFace())+
      '<b>'+name+'</b><small>'+(i?'话题号':'新闻号')+'</small>'+ico('next'))).join('');
}

export const splitEdits=[
  ["const news=!q||wordKey('学都新闻').includes(q)?btn('mFeed:2','学都新闻',null,'co-account',newsFace()+'<b>学都新闻</b><small>新闻号</small>'+ico('next')):'';", "const news=channelRows(q);"],
  ["const icon=news?newsFace():person?", "const icon=news?newsFace():isLegend(p)?legendFace():person?"],
  ["const scope=news?", "const scope=isLegend(p)?(p.source==='我'?'我的匿名投稿':'匿名投稿')+' · 传闻未核实':news?"],
  ["case 'coPublisher':appPanel('mPublisher','联系人资料','<div class=\"co-publisher\">'+newsFace()+'<h2>学都新闻</h2><p>街区、校园和放学后的新鲜事</p>'+button('mFeed:2','查看报道','news')+'</div>','inbox');break;",
   "case 'coPublisher':appPanel('mPublisher',n===1?'话题号简介':'新闻号简介',channelProfile(n===1),'resume-list');break;"],
  [',groupRows=[],newsRows=[]',',groupRows=[]'],
  ["section711('群聊',groupRows,true)+\n      (newsRows.length?section711('服务',newsRows,false):'')","section711('群聊',groupRows,true)"],
  ["feedPage=view==='mFeed'&&inbox.channel()!==2","feedPage=view==='mFeed'"],
  ["appPanel('mFeed',titles[tab]", "appPanel('mFeed','动态'"],
  ["const author=p=>p.source", "const author=p=>p.kind==='新闻'?'学都新闻':isLegend(p)?'都市传说':p.source"],
  ["['动态','论坛'].includes(post.kind)","kinds.includes(post.kind)"],
  ["[author(post),post.text,post.place,post.board]","[author(post),post.author,post.text,post.place,post.board]"],
  ["const talk=tab<2;", "const talk=p.kind!=='新闻';"],
  ["if(tab<2)tab=n===1?1:0;request('refresh')","request('refresh',{kind:kinds[n]||kinds[0]})"],
  ["feedQuery=n===2?($('mSearch')?.value.trim()||''):'';\n      if(n===2&&normal('学都新闻').includes(normal(feedQuery)))feedQuery='';","feedQuery=n===2?'学都新闻':'';"],
  ['function directoryHeader()', [revealDetail,legendFace,isLegend,channelProfile,channelRows,splitReader,'const refreshPeople=('+installPeople+')();','function directoryHeader()'].join('\n')],
  ["result.innerHTML=sections+news||empty('没有找到匹配的人物。');","result.innerHTML=sections+news||empty('没有找到匹配的人物。');refreshPeople();"],
  ['function showFile(p,back){','function showFile(p,back,reader){'],
  ["appPanel(self?'profile':'contact:'+p.index,heading,html,back);","if(reader)reader.innerHTML=html;else appPanel(self?'profile':'contact:'+p.index,heading,html,back);"],
  ["handset.restoreFile(self?'profile':'contact:'+p.index);","if(!reader)handset.restoreFile(self?'profile':'contact:'+p.index);"],
  ['  function show(scroll=0){',feedSummary+'\n'+feedReader+`
  const splitFeed=matchMedia('(min-width:860px)');
  // A narrow list has no open detail. Keep its last wide selection separately.
  let selectedPost='';
  splitFeed.addEventListener('change',()=>{
    if(!['mFeed','mTopic'].includes(view))return;
    if(!splitFeed.matches)opened='';
    show(splitFeed.matches?0:feedTop);
  });
  function show(scroll=0){
    const twoPanes=splitFeed.matches;`],
  ["board=opened='';limit=15;feedTop=0;", "board=opened=selectedPost='';limit=15;feedTop=0;"],
  ["opened=post.id;posting=false;show(0);", "selectedPost=opened=post.id;posting=false;show(0);"],
  ["feedTop=view==='mFeed'?pane.scrollTop:0;", "feedTop=view==='mFeed'?($('coResults')?.closest('#conversationRail')?$('coResults'):pane).scrollTop:0;"],
  ["posting=false;opened='';show(feedTop);", "posting=false;opened='';show(splitFeed.matches?0:feedTop);"],
  ["if(opened&&active())return detail(scroll);\n    opened='';","if(!twoPanes&&opened&&active())return detail(scroll);\n    if(!twoPanes)opened='';"],
  ["    pane.scrollTop=scroll;\n  }\n  function detail(scroll){","    if(twoPanes)return feedReader(scroll);pane.scrollTop=scroll;\n  }\n  function detail(scroll,target){"],
  ["appPanel('mTopic',titles[tab],","const display=target?((id,title,body)=>{target.innerHTML=body}):appPanel;display('mTopic',titles[tab],"],
  ["pane.scrollTop=scroll===-1?pane.scrollHeight:scroll;","const area=target||pane;area.scrollTop=scroll===-1?area.scrollHeight:scroll;"],
  ["board:data.board,scroll:pane.scrollTop","board:data.board,scroll:(pane.querySelector('.split-reader')||pane).scrollTop"],
];

export const splitCSS=`
#mju #sheet .co-news.legend-icon{color:color-mix(in srgb,var(--accent) 45%,#a75ce5);background:color-mix(in srgb,#a75ce5 12%,var(--paper))}
#mju #sheet .co-account>svg{margin-left:auto}
#mju #sheet .co-account .co-news{display:grid;place-items:center}
#mju #sheet .news-file{text-align:center;max-width:440px;margin:clamp(16px,6vh,60px) auto;padding:24px 16px}
#mju #sheet .news-file .co-news{width:64px;height:64px;margin:auto;border-radius:18px}
#mju #sheet .news-file .co-news svg{width:34px;height:34px}
#mju #sheet .news-file h2{font:700 21px var(--title711);margin:14px 0 4px}
#mju #sheet .news-file small{color:var(--accent)}
#mju #sheet .news-file p{color:var(--muted);line-height:1.8;margin:14px auto;max-width:22em;text-wrap:balance}
@media(min-width:860px){
 #mju #sheet #contactResults .co-account{padding:9px 8px;border-radius:11px}
 #mju #sheet #conversationRail :is(#contactResults,#coResults){
   flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;
   margin:0;padding:0 4px;width:100%;background:transparent;border:none;border-radius:0
 }
 #mju #sheet #contactResults .co-person{padding:4px 8px;border:0;border-radius:11px;gap:4px}
 #mju #sheet #contactResults .co-person-name{overflow:hidden}
 #mju #sheet #contactResults .co-person-name span:not(.id-pic){overflow:hidden}
 #mju #sheet #contactResults .co-person-name :is(b,small){white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
 #mju #sheet #conversationRail #contactResults .co-person-name[aria-current]{box-shadow:none;background:transparent}
 #mju #sheet #contactResults .co-person:has([aria-current=true]),#mju #sheet #coResults .post-summary[aria-current=true]{
   background:color-mix(in srgb,var(--accent) 13%,transparent);box-shadow:inset 3px 0 var(--accent)
 }
 #mju #sheet #contactResults .co-person:hover,#mju #sheet #coResults .post-summary:hover{background:var(--soft)}
 #mju #sheet #detailsPane .split-reader{
   grid-area:1/2/3/3;overflow:auto;overscroll-behavior:contain;min-height:0;min-width:0;
   padding:clamp(14px,2vw,28px);scrollbar-width:thin;container-type:inline-size
 }
 #mju #sheet #detailsPane .split-reader .record{gap:20px;grid-template-columns:minmax(220px,38%) minmax(0,1fr)}
 @container(max-width:620px){
   #mju #sheet #detailsPane .split-reader .record{display:flex;flex-direction:column;align-items:stretch;gap:14px}
   #mju #sheet #detailsPane .split-reader .record .left711{position:static}
 }
 #mju #sheet #coResults .post-summary{display:flex;align-items:start;text-align:left;gap:10px;padding:13px 10px;width:100%;border-radius:12px;margin:3px 0}
 #mju #sheet .post-summary :is(.sn-avatar,.id-pic,.co-news){width:36px;height:36px;flex:none;border-radius:50%}
 #mju #sheet .post-lines{display:grid;grid-template-columns:1fr auto;flex:1;gap:6px;min-width:0}
 #mju #sheet .post-lines strong{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 #mju #sheet .post-lines :is(time,small){font:12px/1.5 var(--font,system-ui);color:var(--muted)}
 #mju #sheet .post-lines small{grid-column:1/-1;color:var(--accent)}
 #mju #sheet .post-lines>span{grid-column:1/-1;font:14px/1.55 var(--font,system-ui);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;white-space:normal}
 #mju #sheet .split-reader .sn{max-width:690px;margin:auto;padding:0;min-height:100%;display:flex;flex-direction:column}
 #mju #sheet .split-reader .sn-item{border:1px solid var(--panel-border);background:var(--panel711);border-radius:var(--corner711);padding:18px 22px}
 #mju #sheet .split-reader .sn-text{font-size:16px;line-height:1.85;margin-block:16px;white-space:pre-wrap}
 #mju #sheet .split-reader .sn-row{justify-content:flex-end;gap:8px}
 #mju #sheet .split-reader .sn-comment{position:static;margin-top:auto;padding:9px 12px;border:1px solid var(--panel-border);border-radius:14px;box-shadow:0 3px 14px #172b4d0d}
 #mju #sheet .split-reader .sn ul{margin:0 0 12px}
 #mju #sheet .split-reader .sn li{padding:8px 0}
 #mju #sheet .split-reader .sn h3{margin:12px 0 6px}
 @media(max-height:460px){
   #mju #sheet #detailsPane .split-reader{padding-block:12px}
   #mju #sheet .split-reader .sn-item{padding:10px 16px}
   #mju #sheet .split-reader .sn-text{margin:6px 0;line-height:1.65}
   #mju #sheet .split-reader .sn-row{margin:0}
   #mju #sheet .split-reader .sn-comment{padding:5px 8px}
   #mju #sheet .split-reader .sn li{padding:5px 0}
   #mju #sheet .split-reader .sn ul{margin-bottom:4px}
 }
 #mju #sheet .split-reader .sn-comment input{min-width:0}
 #mju #sheet .feed-empty{display:grid;justify-items:center;align-content:center;height:100%;gap:16px;color:var(--muted)}
}
`;
