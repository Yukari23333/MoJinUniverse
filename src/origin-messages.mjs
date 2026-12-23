// Shared wire format for the opening, jump and both copies of the trip validator.
export function actionMessage(type,body){
  return '<MJUAction type="'+type+'">\n'+body+'\n</MJUAction>';
}

export function displayScripts(){
  const scripts=[];
  function add(name,source,html,user=false){
    scripts.push({
      id:'48cfbf07-a5b0-40ac-a6b7-315fd114c2'+String(10+scripts.length),
      scriptName:'MJU · '+name,findRegex:'/'+source+'/'+(user?'u':'gmu'),
      replaceString:html,trimStrings:[],placement:[user?1:2],
      disabled:false,markdownOnly:true,promptOnly:false,runOnEdit:true,
      substituteRegex:0,minDepth:null,maxDepth:null
    });
  }
  for(const [type,title,label,caption] of [
    ['opening','开局档案','序章开启','PROLOGUE'],['jump','跳时','时间流逝','TIME SHIFT'],
    ['fast','快速旅行','快速旅行','FAST TRAVEL'],['normal','普通旅行','旅行途中','IN TRANSIT']
  ])add(title+'提示','^<MJUAction type="'+type+'">'+String.raw`\r?\n[\s\S]+?\r?\n<\/MJUAction>$`,
    '<span class="mju-action mju-'+type+'"><span class="mju-scene" aria-hidden="true"></span>'+
    '<span class="mju-caption" aria-hidden="true">'+caption+'</span><span class="mju-title">'+label+'</span>'+
    '<span class="mju-trace" aria-hidden="true"></span></span>',true);

  // Keep delimiters in the display DOM until the floor validates the record.
  // All captures are text, never attributes or markup.
  const span=(cls,s)=>'<span class="'+cls+'">'+s+'</span>';
  const mark=s=>span('mju-mark',s);
  const line=(name,re,html)=>add(name,'^[ \\t]*'+re+'[ \\t]*$',html);
  line('对白',String.raw`(【[^【】：:\r\n<>{}]{1,40}】)([：:][ \t]*)([「『“"])([^\r\n<>{}]+)([」』”"])`,
    span('mju-speech',span('mju-who','$1')+mark('$2$3')+span('mju-words','$4')+mark('$5')));
  line('技能与术式',String.raw`(【(?:能力|术式)[：:][^【】→\r\n<>{}]{1,160}→)([^【】→｜|\r\n<>{}]{1,40})(】)`,
    span('mju-tech',mark('$1')+span('mju-toggle','$2')+mark('$3')+span('mju-stats','')));
  const name=String.raw`([^【】｜|\r\n<>{}]{1,48})`;
  const tail=String.raw`(\d{4}-\d\d-\d\d \d\d:\d\d)】([^\r\n<>{}]{1,1150}?)(〔(?:地点|约定)[｜|][^〔〕\r\n<>{}]{1,160}〕)?`;
  for(const group of [false,true]){
    const kind=group?'(群聊|论坛)':'(私信|动态|新闻)';
    const head='【'+kind+'[｜|]'+(group?name+'[｜|]':'')+name+'[｜|]';
    const meta=mark('【')+span('mju-note-kind',group?'$1｜$2':'$1')+mark('｜')+
      span('mju-note-author',group?'$3':'$2')+mark('｜')+
      span('mju-time',group?'$4':'$3')+mark('】');
    line(group?'群聊与论坛':'私信、动态与新闻',head+tail,
      span('mju-post',span('mju-note-main',span('mju-note-meta',meta)+
        span('mju-note-text',group?'$5':'$4')+span('mju-note-location',group?'$6':'$5'))));
  }
  return scripts;
}

// Only enhance nodes created by the card's display rules. Never rewrite chat data.
export function enhanceMessages(target,options){
  const {data,theme,showSkills,showAvatars,chip,parse,fields,resolve,abilityFields,speakerLabel}=options;
  const hero=data?.主角?.姓名,undo=[];
  for(const row of target.querySelectorAll('.mju-speech,.mju-tech,.mju-post')){
    if(row.closest('code,pre,blockquote,table,details,a,button,.edit_textarea'))continue;
    const part=cls=>row.querySelector('.mju-'+cls);
    function replace(el,value){
      const old=Array.from(el.childNodes);
      el.textContent=value;
      undo.push(()=>el.replaceChildren(...old));
    }
    function avatar(name){
      const face=chip(name,name===hero);
      face.className='mju-note-icon';
      row.prepend(face);
      undo.push(()=>face.remove());
    }
    if(row.classList.contains('mju-speech')){
      if(!showAvatars)continue;
      const name=speakerLabel(row.textContent);
      if(!name||!part('who')||!part('words'))continue;
      replace(part('who'),name);
      avatar(name);
      if(name===hero)row.classList.add('mju-self');
    }else if(row.classList.contains('mju-tech')){
      if(!showSkills)continue;
      const skill=resolve(row.textContent,data),toggle=part('toggle'),stats=part('stats');
      if(!skill||!toggle||!stats)continue;
      const magic=skill.value.体系==='魔法侧';
      row.dataset.school=magic?'magic':'science';
      const info=abilityFields(skill.name,skill.value);
      if(info.体系==='科学侧'||magic)delete info.体系;
      fields(stats,{施展者:skill.owner,[magic?'所属术式':'所属能力']:skill.name,...info});
      for(const label of stats.firstElementChild?.children??[]){
        if(label.tagName==='DT'&&['效果','描述'].includes(label.textContent))label.className='mju-effect';
      }
      toggle.setAttribute('role','button');
      toggle.tabIndex=0;
      const expand=value=>{stats.hidden=!value;toggle.setAttribute('aria-expanded',String(value))};
      const click=()=>expand(stats.hidden);
      const key=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();click()}};
      expand(false);
      toggle.addEventListener('click',click);
      toggle.addEventListener('keydown',key);
      undo.push(()=>{
        delete row.dataset.school;
        toggle.removeEventListener('click',click);toggle.removeEventListener('keydown',key);
        for(const attr of ['role','tabindex','aria-expanded'])toggle.removeAttribute(attr);
        stats.replaceChildren();stats.removeAttribute('hidden');
      });
    }else{
      const time=part('time'),location=part('note-location'),author=part('note-author'),kind=part('note-kind');
      if(!time||!location||!author||!kind||!part('note-text'))continue;
      const msg=parse(row.textContent);
      if(!msg)continue;
      replace(kind,kind.textContent.replace('｜',' · '));
      avatar(msg.from||msg.author);
      replace(time,msg.at.slice(5).replace('-','/'));
      replace(location,msg.place||'');
      row.classList.add('mju-note');
    }
    row.dataset.theme=theme;
    row.classList.add('mju-ready');
    undo.push(()=>{row.classList.remove('mju-ready','mju-note','mju-self');delete row.dataset.theme});
  }
  return ()=>{for(const reset of undo.reverse())reset()};
}
