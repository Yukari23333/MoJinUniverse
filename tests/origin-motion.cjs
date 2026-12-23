const assert=require('node:assert/strict');
const fs=require('node:fs');
module.exports=async({root,run,map,send,sleep,errors,size})=>{
  const dir='local-output/message-fix/motion/';
  fs.mkdirSync(dir,{recursive:true});
  const failures=[];
  await run("document.body.style.padding='0';document.querySelector('footer').style.cssText='width:100%;padding:0';true");
  await size(process.argv.includes('--phone')?390:1440);await sleep(600);
  const shot=async name=>fs.writeFileSync(dir+name+'.png',Buffer.from((await send('Page.captureScreenshot')).data,'base64'));
  const trace=async(name,steps,end,delay=450)=>{
    const log=await run(`(async()=>{
      const sh=${root},q=s=>sh.querySelector(s),frames=[];
      let done=false;
      function sample(){
        const drawer=q('.ac-panel'),jump=q('.jump-dialog'),frame=q('iframe');
        const rect=n=>n?.getBoundingClientRect();
        const opacity=n=>n&&getComputedStyle(n).visibility==='visible'?+getComputedStyle(n).opacity:0;
        const page=jump||frame;
        const pos=rect(q('.dock-row'));
        const row=[q('[data-app][aria-expanded=true]')?.dataset.app||'-',drawer?.inert?'exit':drawer?'open':'closed',
          jump?'jump':frame?'frame':'-',drawer?+getComputedStyle(drawer).opacity:0,Math.max(opacity(jump),opacity(frame)),
          Math.round(pos.y),Math.round(pos.width),Math.round(rect(page)?.y||0),sh.querySelectorAll('.ac-panel').length];
        frames.push(row);
        if(!done)requestAnimationFrame(sample);
      }
      sample();
      for(const [id,ms] of ${JSON.stringify(steps)}){
        const b=q('[data-app='+id+']');b.click();
        if(ms)await new Promise(resolve=>setTimeout(resolve,ms));
      }
      await new Promise(resolve=>setTimeout(resolve,${delay}));done=true;sample();return frames
    })()`);
    fs.writeFileSync(dir+name+'.json',JSON.stringify(log));
    const last=log.at(-1),issue=reason=>failures.push(name+' '+reason);
    console.log(name,last.slice(0,3),log.length,'frames');
    if(last[0]!==end||last[8]!==Number(end!=='-'))issue('wrong destination '+last.slice(0,3));
    if(log.some(r=>r[8]>1||Math.abs(r[5]-last[5])>1||r[6]!==last[6]))issue('dock moved or double panel');
    if(name.startsWith('switch')&&log.some(r=>r[3]*r[4]<.05))issue('blank frame');
    if(name.startsWith('switch')&&name!=='switch-standalone'){
      const actual=await map('terminal.state().view');
      if(actual!==(end==='map'?'':end))issue('visible page '+actual);
    }
    if(name.startsWith('close')){
      const exits=log.filter(r=>r[1]==='exit');
      if(exits.some((r,i)=>i&&r[3]>exits[i-1][3]+.01))issue('exit reversed');
      if(exits.some(r=>r[7]!==log[0][7]))issue('exit shifted');
    }
  };
  const go=async id=>{await map('terminal.dispatch('+JSON.stringify(id)+');true');await sleep(220)};
  for(const id of ['profile','calendar','inbox','mThread:0','actors','mFeed:0','mSettings','mGroup','mPost','settings','picture:0','acMap','saved','cat:food','search','site:44','apps']){
    await go(id);
    const data=await map(`(()=>{const el=document.querySelector('#sheet');return [terminal.state().view,el.scrollWidth-el.clientWidth,document.documentElement.scrollWidth-innerWidth]})()`);
    console.log(id,data);
    if(data[2]>1)failures.push(id+' overflow');
  }
  await trace('switch-fast',[['profile',35],['calendar',35],['map',30],['inbox',35],['apps',20],['profile',0]],'profile',750);
  await trace('switch-jump',[['jump',300],['calendar',0]],'calendar',650);
  await trace('switch-reopen',[['calendar',0],['map',0]],'map',850);
  await shot('after-reopen');
  await trace('switch-mid-exit',[['map',80],['inbox',0]],'inbox',600);
  await trace('switch-storm',[['profile',80],['inbox',45],['calendar',50],['map',35],['apps',0]],'apps',750);
  await trace('close-apps',[['apps',0]],'-');
  await trace('reopen',[['profile',30],['profile',40],['inbox',0]],'inbox',1500);
  await trace('close-inbox',[['inbox',0]],'-');
  await trace('open-jump',[['jump',0]],'jump');
  await trace('close-jump',[['jump',0]],'-');
  await trace('open-again',[['jump',0]],'jump');
  await trace('switch-standalone',[['profile',0]],'profile',1600);
  await trace('close-profile',[['profile',0]],'-');
  console.log('motion issues',failures,errors);
  assert.deepEqual(failures,[]);assert.deepEqual(errors,[]);
};
