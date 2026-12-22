function originDays(dates){
 const groups=[];
 for(const d of dates){
  const precision=CHRONOLOGY.precision[d]||'day';
  const key=precision==='day'?d.slice(0,7):'';
  if(groups.at(-1)?.[0]!==key)groups.push([key,[]]);
  groups.at(-1)[1].push(d);
 }
 return [...groups].map(([month,list])=>`<div class="day-group">${month?'<b>'+month.replace('-',' / ')+'</b>':''}<div class="days ${month?'numbered':''}">${list.map(d=>{
  const label=chronologyDateLabel(d,CHRONOLOGY.precision[d]||'day'),on=inPeriod(d,state.date);
  return `<button type="button" data-act="day" data-value="${d}" aria-label="${label}" title="${label}" class="${on?'selected':''}" aria-pressed="${on}">${month?d.slice(8):label}</button>`;
 }).join('')}</div></div>`).join('');
}
function originRank(){
 const options=ranks(),index=options.indexOf(state.rank);
 return `<div class="rank-display"><div><span>初始层级</span><strong>${esc(clean(state.rank))}</strong></div>
 <div class="rank-scale" role="group" aria-label="选择初始层级">${options.map((r,i)=>`<button type="button" data-rank="${i}" title="${esc(clean(r))}" aria-label="${esc(clean(r))}" aria-pressed="${i===index}"><span class="${i===index?'current':i<index?'past':''}">${state.side==='science'?r.split(' · ')[0]:String(i+1).padStart(2,'0')}</span></button>`).join('')}</div></div>`;
}
function originFeedback(action){
 const main=overlay?.querySelector('.main:not([data-outgoing])');
 if(!main)return;
 const next=action==='add-rel'||action==='relation-inspire'?[...main.querySelectorAll('.person-row')].at(-1):null;
 if(next){next.open=true;next.scrollIntoView({block:'nearest',behavior:'instant'})}
 if(action==='pick-location')main.querySelector('.location-fold')?.scrollIntoView({block:'nearest',behavior:'instant'});
 if(W.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 const animate=(el,frames,duration,delay=0)=>el?.animate?.(frames,{duration,delay,easing:'cubic-bezier(.2,.7,.2,1)'});
 const pop=[{opacity:.35,transform:'translateY(7px)'},{opacity:1,transform:'none'}];
 if(action==='awaken'||action==='side'){
  originBurst(main,action==='awaken');
 }
 if(action==='day'||action==='chapter')animate(main.querySelector('.day-synopsis'),pop,200);
 if(action.startsWith('random-'))main.querySelectorAll('.fields input,.fields textarea,.fields select,.date-head,.location-fold').forEach((el,i)=>{
  if(!el.disabled)animate(el,[{backgroundColor:'#ffedb8'},{backgroundColor:'transparent'}],310,Math.min(i,5)*35);
 });
 animate(next,pop,240);
}
// Per-dialog navigation, never stored in the draft.
const originOffsets=new Map();
function originRestore(main,steady,previous){
 originPolish(main,steady);
 const drawer=overlay.querySelector('.record-slot details');
 if(!steady)drawer.open=false;
 main.scrollTop=steady?previous:originOffsets.get(lastFolio)||0;
}
function originFit(){
 const main=overlay?.querySelector('.main:not([data-outgoing])');
 if(!main)return;
 const active=main.getRootNode().activeElement;
 if(!active?.matches('input,textarea,select')||!main.contains(active))return;
 const field=active.getBoundingClientRect(),box=main.getBoundingClientRect();
 if(field.bottom>box.bottom||field.top<box.top)active.scrollIntoView({block:'center',behavior:'instant'});
}
function originInvalid(){
 const main=overlay.querySelector('.main:not([data-outgoing])');
 const key=step===1?(!validOpeningDate(state.date)?'date':'time'):
  step===2?(!state.name.trim()?'name':!state.identity.trim()?'identity':'age'):
  step===3?'ability':'location';
 let input=main.querySelector('[data-field="'+key+'"]');
 if(step===4&&state.location.trim()&&historicalLocationAllowed(state.location,state.date)){
  const names=new Set();
  for(const [i,r] of state.relations.entries()){
   const n=r.name.trim();
   const col=!n||names.has(n)||['__proto__','prototype','constructor'].includes(n)?'name':
    !r.relation.trim()?'relation':!Number.isFinite(Date.parse(r.date))||r.date>state.date||!historicalRelationAllowed(n,r.date)?'date':'';
   if(col){input=main.querySelector('[data-rel="'+i+'"][data-col="'+col+'"]');break}
   names.add(n);
  }
 }
 const error=D.createElement('div');
 error.className='origin-error';error.id='origin-error';error.textContent=status;
 const fold=input?.closest('.person-row,.location-fold');if(fold)fold.open=true;
 const anchor=input?.closest('.field,.relrow');
 if(anchor)anchor.before(error);else main.prepend(error);
 overlay.querySelector('.record-slot details').open=false;
 if(input){
  input.setAttribute('aria-invalid','true');
  input.setAttribute('aria-describedby',error.id);
  input.focus({preventScroll:true});
  input.addEventListener('input',()=>{
   error.remove();input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby');
   overlay.querySelector('.status').textContent='请在落笔页重新确认';
  },{once:true});
 }
 (input||error).scrollIntoView({block:'center',behavior:'instant'});
}

// Preserve the hovered button across selection, including the first paint.
function originSyncPresets(main,next){
 if(!main.querySelector('.quick-start')||!next.querySelector('.preset-picker'))return false;
 for(const button of main.querySelectorAll('[data-act=preset]')){
  const fresh=next.querySelector('[data-act=preset][data-value="'+button.dataset.value+'"]');
  button.className=fresh.className;
  button.setAttribute('aria-pressed',fresh.getAttribute('aria-pressed'));
  if(button.dataset.value==='CUSTOM')button.querySelector('.route-choice').textContent=fresh.querySelector('.route-choice').textContent;
 }
 main.querySelector('.preset-lock-note').replaceWith(next.querySelector('.preset-lock-note'));
 return true;
}
function originPolish(main,steady){
 if(screen!=='wizard')return;
 main.dataset.page=step;
 const get=s=>main.querySelector(s);
 const element=(tag,cls,text='')=>{const e=D.createElement(tag);e.className=cls;e.textContent=text;return e};
 if(steady)main.classList.add('same-page');
 if(step===-1){
  const grid=get('.preset-grid');
  if(!get('.quick-start')){
   const choices=element('div','quick-start');
   grid.before(choices);choices.append(get('.preset-custom'),get('.preset-random'));
  }
  for(const card of grid.children){
   const label=card.querySelector('.route-choice');
   label.textContent=card.classList.contains('selected')?'✓':'';
   label.setAttribute('aria-hidden','true');
  }
 }
 if(step===2){
  const gender=get('[data-field=gender]').closest('label');
  get('[data-field=origin]').closest('label').after(gender);
 }
 if(step===3){
  const select=get('[data-field=rank]'),progress=get('[data-field=progress]'),max=maxProgress(state.rank);
  select.closest('label').hidden=true;
  main.querySelectorAll('[data-rank]').forEach(b=>{
   b.disabled=select.disabled;
   b.onclick=()=>{
    if(select.disabled||select.selectedIndex===Number(b.dataset.rank))return;
    select.selectedIndex=Number(b.dataset.rank);
    for(const ev of ['input','change'])select.dispatchEvent(new W.Event(ev,{bubbles:true}));
    overlay.querySelector('.main:not([data-outgoing]) [aria-pressed=true][data-rank]')?.focus({preventScroll:true});
   };
  });
  const label=progress.closest('label');label.classList.add('wide','progress-field');
  const bar=element('progress','origin-progress'),note=element('span','progress-note');
  bar.max=max||1;bar.setAttribute('aria-label','层级提升进度');bar.hidden=!max;
  label.append(bar,note);
  const sync=()=>{bar.value=Math.min(max,Math.max(0,Number(progress.value)||0));note.textContent=max?bar.value+' / '+max:'已达最高层级'};
  sync();progress.addEventListener('input',sync);main.addEventListener('change',()=>queueMicrotask(sync));
 }
 if(step===4){
  const loc=get('.locpicker');
  if(loc){
   const fold=element('details','location-fold wide'),title=element('summary','');
   const path=element('strong','',state.location.split('-').join(' › ')||'请选择开局地点');
   title.append(element('small','','开局地点'),path,element('b','','更换地点'));
   loc.before(fold);fold.append(title,loc);
   loc.querySelector('[data-field=location]').addEventListener('input',e=>path.textContent=e.target.value.split('-').join(' › ')||'请选择开局地点');
  }
  main.querySelectorAll('.relrow').forEach((row,i)=>{
   const fold=element('details','person-row'),title=element('summary','');
   const update=()=>{const r=state.relations[i];if(!r)return;
    title.replaceChildren(element('i','',Array.from(r.name||'＋')[0]),element('strong','',r.name||'新人物'),element('b','',r.relation||'编辑关系'),element('small','',(r.date||'未填日期')+(r.present?' · 在场':'')));
   };
   update();fold.addEventListener('toggle',update);row.addEventListener('input',()=>queueMicrotask(update));
   row.before(fold);fold.append(title,row);fold.open=!state.relations[i].name;
  });
 }
 if(step===5){
  const summary=get('.summary'),name=summary.querySelector('h3'),hero=element('div','profile-line');
  const img=element('img','');img.alt='';img.src=state.avatar||ART[state.side];
  name.before(hero);hero.append(img,name,element('small','',[state.identity,clean(state.rank)].filter(Boolean).join(' · ')));
  for(const dt of summary.querySelectorAll('dt')){
   const key=dt.textContent,dd=dt.nextElementSibling;
   if(key==='能力 / 术式名称')dt.textContent=state.side==='science'?'能力名称':'术式名称';
   if(['人际关系','外貌','性格','背景','能力设定','开局情境','魔法名'].includes(key))dt.classList.add('long-label');
   if(key==='人际关系'&&state.relations.some(r=>r.name)){
    dd.replaceChildren(...state.relations.filter(r=>r.name).map(r=>element('span','person-chip',r.name+' · '+r.relation)));
   }
  }
  const tools=element('div','review-links');
  for(const [i,t] of ['阵营','时点','身份','能力','因缘'].entries()){
   const b=element('button','',t);b.type='button';b.setAttribute('aria-label','返回修改'+t);
   b.onclick=()=>overlay.querySelector('.rail [data-i="'+i+'"]').click();tools.append(b);
  }
  tools.prepend(element('small','','返回修改'));summary.append(tools);
 }
}



// Effects live only on the active card. The artwork remains the release image.
function originBurst(main,awakening){
 const magic=state.side==='magic';
 const host=main.querySelector(awakening?'.awaken-art':'.world.selected');
 const badge=host?.querySelector('img');
 if(!badge||!badge.animate)return;
 const ms=awakening?1120:820;
 const fx=D.createElement('div');
 fx.className='emblem-fx '+(magic?'arcane':'electric');
 fx.setAttribute('aria-hidden','true');
 const size=Math.min(badge.offsetHeight,badge.offsetWidth)*(awakening?1.84:1.34);
 fx.style.cssText='width:'+size+'px;height:'+size+'px;top:'+(badge.offsetTop+badge.offsetHeight/2)+'px;left:'+(badge.offsetLeft+badge.offsetWidth/2)+'px';
 const radial=(n,markup)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+360*i/n+')">'+markup+'</g>').join('');
 const array=magic?
   '<path d="M0 -93L80 46.5H-80Z M0 93L80 -46.5H-80Z"/>'+radial(12,'<path d="M0 -103L4 -94 0 -85 -4 -94Z" fill="currentColor"/>'):
   radial(3,'<path d="M-82 -35A89 89 0 0 1 56 -69" stroke-width="4"/><path d="M-73 -33L-56 -46H-39"/><circle cx="-39" cy="-46" r="3" fill="currentColor"/>');
 const rays=magic?radial(8,'<path d="M0 -119L3 -95 10 -92 3 -89 0 -63 -3 -89 -10 -92 -3 -95Z" fill="#fff3bd"/>'):
  radial(5,'<path d="M5 -36L-10 -62 -3 -61 -16 -83 3 -78 -4 -98 10 -115" stroke-width="3"/><path d="M-16 -83L-30 -90 -26 -95 -42 -103"/>');
 fx.innerHTML=`<svg viewBox="-125 -125 250 250" fill="none" stroke="currentColor" stroke-width="1.2">
  <g class="outer"><circle r="100" stroke-dasharray="2 6.73" stroke-width="6"/><circle r="108" stroke-dasharray="81 32.1"/>${array}</g>
  <g class="inner"><circle r="79" stroke-dasharray="28 3" stroke-width="2"/>${radial(6,'<path d="M-7 -87L0 -76 7 -87Z" fill="white"/>')}</g>
  <g class="rays">${rays}</g><circle class="wave" r="66" stroke-width="4"/>
  </svg>`;
 host.append(fx);
 const play=(el,frames,duration=ms,delay=0,easing='linear')=>el.animate(frames,{duration,delay,easing,fill:'both'});
 const part=s=>fx.querySelector(s);
 const hit=ms*.38;
 const lifecycle=play(fx,[{opacity:0},{opacity:1,offset:.16},{opacity:1,offset:.65},{opacity:0}]);
 play(part('.outer'),[{transform:'scale(1.2) rotate(-85deg)'},{transform:'scale(.85) rotate(0)',offset:.37},{transform:'scale(1.03) rotate(80deg)'}]);
 play(part('.inner'),[{transform:'scale(.65) rotate(160deg)'},{transform:'scale(1.1) rotate(-65deg)'}]);
 play(part('.rays'),[{opacity:0,transform:'scale(.35)'},{opacity:1,transform:'scale(.92)',offset:.33},{opacity:0,transform:'scale(1.2) rotate(12deg)'}],ms*.47,hit*.73);
 play(part('.wave'),[{opacity:.95,transform:'scale(.35)'},{opacity:0,transform:'scale(1.95)'}],ms*.48,hit,'ease-out');
 const pulse=play(badge,[{transform:'scale(1)'},{transform:'scale(.8) rotate(-12deg)',offset:.32},{transform:'scale(1.09) rotate(4deg)',offset:.48},{transform:'scale(1)',offset:1}],ms*.86);
 pulse.onfinish=()=>pulse.cancel();
 const count=awakening?18:12;
 for(let i=0;i<count;i++){
  const particle=D.createElement('i');
  fx.append(particle);
  const angle=i*2*Math.PI/count,dist=size*(.42+.12*(i%3));
  const move=r=>'translate('+Math.cos(angle)*r+'px,'+Math.sin(angle)*r+'px) rotate(45deg)';
  play(particle,[{opacity:0,transform:move(size*.18)},{opacity:1,offset:.22},{opacity:0,transform:move(dist)}],ms*.42,hit+15*(i%5),'ease-out');
 }
 lifecycle.onfinish=()=>fx.remove();
 if(awakening){
  main.querySelectorAll('.rank-scale span').forEach((el,i)=>el.animate([{opacity:.35},{opacity:1,boxShadow:'inset 0 3px #ffe19a'},{opacity:1}],{duration:310,delay:hit+i*26}));
  main.querySelector('.rank-display strong')?.animate([{opacity:.2,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:300,delay:hit,fill:'backwards'});
  const beam=D.createElement('div');beam.className='awakening-sweep';host.parentElement.append(beam);
  play(beam,[{transform:'translateX(-120%) skew(-20deg)'},{transform:'translateX(450%) skew(-20deg)'}],530,hit*.85).onfinish=()=>beam.remove();
 }
}
