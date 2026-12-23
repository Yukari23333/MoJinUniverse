import assert from 'node:assert/strict';

// Keep the host's focus, cancellation and teardown handlers intact.
export function fadeDrawer(source){
  const edits=[
    [/@keyframes ac-rise\{from\{[^}]+\}to\{[^}]+\}\}/,'@keyframes ac-rise{from{opacity:0}to{opacity:1}}'],
    [/ const panelHidden=.*\n const panelShown=.*/, ' const panelHidden={opacity:0},panelShown={opacity:1};'],
    [/ const slide=\(el,dir\)=>.*\n const slideOut=.*/, ` const slide=el=>animate(el,[panelHidden,panelShown],180);
 const slideOut=(el,dir,from)=>{
   const opacity=from?.opacity??W.getComputedStyle(el).opacity;
   el.getAnimations().forEach(a=>a.cancel());
   discard(el,animate(el,[{opacity},panelHidden],180,'forwards'));
 };`],
    [/const current=W\.getComputedStyle\(title\)\.transform;/,'const current=W.getComputedStyle(title).opacity;'],
    [/animate\(nextTitle,.*\n     discard\(title,animate\(title,.*/, "animate(nextTitle,[panelHidden,panelShown],180);\n     discard(title,animate(title,[{opacity:current},panelHidden],180,'forwards'));"],
    [/box\.animate\?\.\(\[\{clipPath:[^;]+;/,"box.animate?.([{opacity:0},{opacity:1}],{id:'drawer-open',duration:180,easing:'ease-out'});"],
    [/const leave=box\.animate\(\[\{clipPath:[^;]+;/,`const opacity=W.getComputedStyle(box).opacity;
    box.getAnimations().filter(a=>a.id==='drawer-open').forEach(a=>a.cancel());
    const leave=box.animate([{opacity},{opacity:0}],{id:'drawer-close',duration:180,easing:'ease-in-out',fill:'forwards'});`],
    // Leave the live frame visible underneath the jump form, but inert.
    [/\.ui \.ac-panel\.jump-active iframe\{visibility:hidden\}/,'.ui .ac-panel.jump-active iframe{pointer-events:none}'],
    [/      if\(prefs.effects!=='off'&&!W.matchMedia\('[^']+'\).matches\)\s+frame\.animate\?\.\(\[\{opacity:\.55,translate:.*;\s+markDock\(session.entry\);\s+frame.focus\(\{preventScroll:true\}\);/,
      `      markDock(session.entry);
      frame.focus({preventScroll:true});
      if(drawerMotion()){
        retireJump(dialog);
        return true;
      }`],
    [/function toggleDock\(entry\)\{/, `function drawerMotion(){
  return prefs.effects!=='off'&&!W.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
function retireJump(dialog){
  dialog.inert=true;
  const opacity=W.getComputedStyle(dialog).opacity;
  dialog.getAnimations().forEach(a=>a.cancel());
  const exit=dialog.animate([{opacity},{opacity:0}],{duration:170,easing:'ease-in',fill:'forwards'});
  exit.oncancel=exit.onfinish=()=>dialog.remove();
}
function toggleDock(entry){
  const restoring=liveMap&&(liveMap.closing||liveMap.folding);
  if(restoring){
    const session=liveMap,box=session.dialog;
    session.folding=false;
    if(session.closing){
      const opacity=W.getComputedStyle(box).opacity;
      session.closing.onfinish=null;
      session.closing.cancel();session.closing=null;
      box.inert=false;
      box.animate([{opacity},{opacity:1}],{id:'drawer-open',duration:150,easing:'ease-out'});
    }
    markDock(session.entry);
    if(entry===session.entry||entry==='jump'){
      if(session.replies)session.navigate(session.entry);
      if(entry===session.entry)return;
    }
  }`],
    [/session.navigate=id=>send\(\{action:'dock',entry:id\}\);/, `session.sequence=0;
  session.navigate=id=>{
    session.folding=id==='fold';
    send({action:'dock',entry:id,sequence:++session.sequence});
  };`],
    [/if\(m.action==='dockView'\)\{session.select\(m.entry\);return\}/,`if(m.action==='dockFold'){
      if(session.folding&&m.sequence===session.sequence)closeLiveMap(true);
      return;
    }
    if(m.action==='dockView'){
      if(m.sequence===session.sequence&&!session.closing&&!session.folding&&!jumpDialog)session.select(m.entry);
      return;
    }`],
    [/  const old=liveMap;\s+if\(!old\)return;\s+liveMap=null;/,`  const old=liveMap;
  if(!old)return;
  // Keep the same session through the fade. A new click can reverse it
  // without tearing down the frame or losing its temporary drafts.
  if(animated===true&&drawerMotion()){
    if(old.closing)return;
    const box=old.dialog,opacity=W.getComputedStyle(box).opacity;
    box.getAnimations().filter(a=>a.id==='drawer-open').forEach(a=>a.cancel());
    if(box.contains(sh.activeElement))sh.querySelector('[data-app][aria-expanded=true]')?.focus({preventScroll:true});
    box.inert=true;markDock('');
    const exit=old.closing=box.animate([{opacity},{opacity:0}],{id:'drawer-close',duration:180,easing:'ease-in-out',fill:'forwards'});
    exit.onfinish=()=>{if(liveMap===old&&old.closing===exit)closeLiveMap(false)};
    return;
  }
  liveMap=null;`],
    [/  app.querySelector\('\.ac-leaving'\)\?\.remove\(\);/,`  const outgoing=app.querySelector('.ac-leaving');
  const cover=outgoing?.querySelector('.jump-dialog');
  if(cover&&box.querySelector('iframe')){
    cover.inert=true;
    box.append(cover);
    session.cover=cover;
  }
  outgoing?.remove();`],
    [/    box.animate\?\.\(\[\{opacity:0\},\{opacity:1\}\],\{id:'drawer-open'/,"    if(!session.cover)box.animate?.([{opacity:0},{opacity:1}],{id:'drawer-open'"],
    [/clearTimeout\(session.timeout\);dialog.classList.add\('ready'\);/,`clearTimeout(session.timeout);dialog.classList.add('ready');
      if(session.cover){
        retireJump(session.cover);session.cover=null;
      }`],
    [/content\.animate\(\[\{height:currentHeight.*?\],/,"content.animate([{opacity:currentOpacity},{opacity:opening?1:0}],"]
  ];
  for(const [pattern,value] of edits){
    assert(pattern.test(source),String(pattern));
    source=source.replace(pattern,()=>value);
  }
  return source.replaceAll("transform:style.transform==='none'?'translateX(0)':style.transform,",'')
    .replace('opacity:current.opacity,transform:current.transform','opacity:current.opacity');
}

function fadePage(change){
  const token=fadePage.token={};
  fadePage.current?.skipTransition();
  if(!document.startViewTransition||display.effects==='off'||reduced.matches)return change();
  const transition=document.startViewTransition(()=>{
    if(token!==fadePage.token)return;
    fadePage.rendering=true;
    try{change()}finally{fadePage.rendering=false}
  });
  fadePage.current=transition;
  // A resize may invalidate the browser's snapshot. Navigation still runs
  // once. Fade the live content if that page is still current.
  transition.ready.catch(error=>{
    if(error.name==='AbortError')return;
    if(error.name!=='InvalidStateError')throw error;
    if(fadePage.current===transition&&!reduced.matches&&display.effects!=='off'&&pane.isConnected)
      pane.animate([{opacity:.5},{opacity:1}],{duration:120,easing:'ease-out'});
  });
  transition.finished.finally(()=>{if(fadePage.current===transition)fadePage.current=null});
}

function animatePanel(previous,next){
  animatePanel.current?.cancel();
  if(starting711||fadePage.rendering||display.effects==='off'||reduced.matches||previous===next)return;
  if(innerWidth>=860&&/^(actors|mThread|mFeed)$/.test(next))return;
  animatePanel.current=pane.animate?.([{opacity:0},{opacity:1}],{duration:display.effects==='light'?100:180,easing:'ease-out'});
}

function cross711(outward){
  const opacity=ui.dataset.crossing?Number(getComputedStyle(ui).opacity):outward?0:1;
  stop711();
  ui.dataset.crossing=outward?'out':'in';
  const cross=animate711(ui,[{opacity},{opacity:outward?1:0}],duration711());
  cross.onfinish=()=>{
    if(!outward){ui.close();leaving711=false}
    stop711();
  };
}

function fadeLayout(html,fadePage,animatePanel,cross711){
  return html.replace(/function animatePanel\(previous,next\)\{[\s\S]*?\n\}/,()=>fadePage+'\n'+animatePanel)
    .replace("let lastSection='';","let lastSection='',dockSequence=0;")
    .replace("notifyHost('dockView',{entry})","notifyHost('dockView',{entry,sequence:dockSequence})")
    .replace("if(m.entry==='fold'){reading();return}",`dockSequence=m.sequence;
      if(m.entry==='fold'){
        inbox.stash();
        notifyHost('dockFold',{sequence:dockSequence});
        return;
      }`)
    .replace('handset.dockEntry(m.entry);','fadePage(()=>{handset.dockEntry(m.entry);')
    .replace("dispatch(m.entry==='map'?'acMap':m.entry);","dispatch(m.entry==='map'?'acMap':m.entry);});")
    .replace('if(el)dispatch(el.dataset.act)',`if(el){
      const action=el.dataset.act;
      if(/^(apps|profile|actors|calendar|settings|acMap|inbox|mFeed|mSettings|mGroup|mPost|back|coExit|calExit|picture|contact|site|cat|saved)(:|$)/.test(action))
        fadePage(()=>dispatch(action));
      else dispatch(action);
    }`)
    .replace('if(innerWidth<860||display.effects', 'if(fadePage.rendering||innerWidth<860||display.effects')
    .replace("const duration711=()=>document.body.dataset.effects==='light'?320:880;","const duration711=()=>document.body.dataset.effects==='light'?100:180;")
    .replace(/function cross711\(outward\)\{[\s\S]*?\n\}/,()=>String(cross711))
    .replace(/function pullback711\(\)\{[\s\S]*?\n\}/,'function pullback711(){overview(false);if(animated711())cross711(true)}')
    .replace(/ leaving711=true;\s+move\(\.\.\.academy\.point,[\s\S]*?cross711\(false\);/,' leaving711=true;cross711(false);')
    .replace(/  sheetAnimation=sheet.animate\(.*\n  controlAnimation=.*/, '  sheetAnimation=sheet.animate([{opacity:.25},{opacity:1}],timing);')
    .replace('if(animate&&!reduced.matches&&Math.abs(start-end)>1)',"if(animate&&display.effects!=='off'&&!reduced.matches&&Math.abs(start-end)>1)")
    .replace("{height:from+'px',opacity},{height:to+'px',opacity:open?1:0}",'{opacity},{opacity:open?1:0}')
    .replace('</head>',`<style>
      ::view-transition-group(root){animation:none}
      ::view-transition-old(root),::view-transition-new(root){animation-duration:180ms;animation-timing-function:ease-in-out}
      :root:has(body[data-effects=light])::view-transition-old(root),:root:has(body[data-effects=light])::view-transition-new(root){animation-duration:100ms}
    </style></head>`);
}
export const fadePatch=template=>'('+fadeLayout+')('+template+','+fadePage+','+animatePanel+','+cross711+')';
