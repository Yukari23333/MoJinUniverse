const fs=require('node:fs'),assert=require('node:assert/strict');
module.exports=async({root,run,wait,send,contexts,sleep,size})=>{
 const dir='local-output/message-fix/';
 // Match the installed SillyTavern #send_form instead of the demo's 5px margin.
 await run("document.body.style.padding='0';document.querySelector('footer').style.cssText='width:100%;padding:0';document.querySelector('#send_form').style.cssText='width:100%;margin:0 auto';true");
 const act=id=>run(root+".querySelector('[data-app="+id+"]').click();true");
 async function closed(name,skin){
   await sleep(700);
   const info=await run(`(()=>{
     const sh=${root},row=sh.querySelector('.ui:not(.theme-out) .dock-row'),r=row.getBoundingClientRect(),s=getComputedStyle(row);
     const buttons=[...row.querySelectorAll('button')].map(b=>b.getBoundingClientRect()).filter(b=>b.width>0);
     const form=document.querySelector('#send_form').getBoundingClientRect();
     return {skin:row.dataset.skin,width:r.width,host:sh.host.clientWidth,form:form.width,aligned:Math.abs(form.left-r.left)<1&&Math.abs(form.right-r.right)<1,
       corners:[s.borderTopLeftRadius,s.borderTopRightRadius,s.borderBottomLeftRadius,s.borderBottomRightRadius],
       stale:sh.querySelectorAll('.ac-panel,.slot711,.ui[popover],[data-app][aria-expanded=true],.theme-out').length,
       clipped:buttons.some(b=>b.left<r.left-1||b.right>r.right+1||b.bottom>r.bottom+1||b.top<r.top-1),
       clip:{x:0,y:scrollY+r.top-14,width:innerWidth,height:r.height+42,scale:1}};
   })()`);
   console.log(name,info.skin,info.width,info.form,info.corners,info.stale,info.clipped);
   fs.writeFileSync(dir+'fold-'+name+'.png',Buffer.from((await send('Page.captureScreenshot',{clip:info.clip})).data,'base64'));
   assert.equal(info.stale,0);assert.equal(info.width,info.host);assert(!info.clipped);assert(info.aligned);
   if(name==='jump'||name==='map-1')assert(fs.readFileSync(dir+'fold-initial.png').equals(fs.readFileSync(dir+'fold-'+name+'.png')));
   assert(info.corners.every(x=>parseFloat(x)>0&&x===info.corners[0]));
   if(skin!=null)assert.equal(+info.skin,skin);
 }
 await size(1520);await closed('initial');
 async function jumpMotion(width,trigger){
   await size(width);await sleep(180);await act('jump');await sleep(400);
   const frames=await run(`(async()=>{
     const sh=${root},box=sh.querySelector('#mju-drawer'),body=box.querySelector('.j-body');
     if(${width}<=390)body.scrollTop=body.scrollHeight;
     const measure=()=>[getComputedStyle(body).paddingLeft,body.scrollTop,
       ...['.j-fields','.j-result','.j-actions','[data-j-confirm]'].flatMap(q=>{
         const el=box.querySelector(q),r=el.getBoundingClientRect();
         return [r.x,r.y,r.width,r.height,getComputedStyle(el).position];
       })];
     const frames=[measure()];
     sh.querySelector('${trigger}').click();
     const exit=box.getAnimations().find(a=>a.id==='drawer-close');
     if(!exit||!box.classList.contains('ac-leaving'))throw Error('missing close animation');
     const keys=exit.effect.getKeyframes();
     if(keys.some(k=>k.clipPath||k.transform||k.translate)||Number(keys.at(-1).opacity)!==0)throw Error('not a fade');
     exit.pause();
     for(const fraction of [0,.1,.25,.5,.75,.95]){
       exit.currentTime=exit.effect.getTiming().duration*fraction;
       await new Promise(requestAnimationFrame);
       frames.push(measure());
     }
     exit.finish();
     return frames;
   })()`);
   console.log('jump motion',width,frames.map(a=>[a[0],a[2],a[4],a[16]]));
   for(const frame of frames.slice(1))assert.deepEqual(frame,frames[0]);
 }
 await jumpMotion(1520,'[data-app=jump]');await closed('jump');
 for(let i=-1;i<4;i++){
   const id=i<0?'map':'apps';
   await act(id);
   let frame;
   await wait(async()=>{for(const ctx of [...contexts].reverse())if(await run("typeof terminal!=='undefined'&&!!terminal.state",ctx).catch(()=>false)){frame=ctx;return true}});
   await sleep(400);
   if(i>=0){
     await run("terminal.dispatch('settings');terminal.dispatch('theme:"+i+"');true",frame);await sleep(350);
   }
   await run("terminal.dispatch('fold');true",frame);
   await closed(id+i,i<0?null:i);
 }
 for(const w of [900,600,580,390,320]){
   await size(w);await closed(w);
 }
 await jumpMotion(900,'.j-head [data-j-close]');
 await jumpMotion(320,'.j-actions [data-j-close]');
};
