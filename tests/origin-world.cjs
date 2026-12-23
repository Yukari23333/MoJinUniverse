const fs=require('fs');
module.exports=async({map,send,dir,size,sleep,errors,assert,wait,frame,run,root})=>{
 if(process.argv.includes("--widths"))dir="local-output/message-fix/";
 const dispatch=a=>map("terminal.dispatch("+JSON.stringify(a)+");true");
 const click=a=>map("document.querySelector('[data-wa="+a+"]').click();true");
 const shot=async name=>fs.writeFileSync(dir+'world-'+name+'.png',Buffer.from((await send('Page.captureScreenshot')).data,'base64'));
 const open=()=>map("document.querySelector('#wa').open");
 const settled=()=>wait(()=>map("!document.querySelector('#wa').dataset.crossing"));
 const closed=()=>wait(async()=>!await open());
 const crossing=()=>map("document.querySelector('#wa').dataset.crossing");
 const reading=()=>map("document.querySelector('.wa-reading').textContent");
 const pin=()=>map("document.querySelector('.wa-home:not([hidden])').click();true");
 const wheel=delta=>map("(()=>{const el=document.querySelector('.wa-map'),b=el.getBoundingClientRect();el.dispatchEvent(new WheelEvent('wheel',{clientX:b.x+b.width/2,clientY:b.y+b.height/2,deltaY:"+delta+",cancelable:true}))})()");
 const overlap=()=>map("(()=>{const a=document.querySelector('.wa-return').getBoundingClientRect(),b=document.querySelector('.wa-switch').getBoundingClientRect();return a.right>b.left})()");
 await dispatch('acMap');await sleep(300);
 await dispatch('world');await wait(open);
 assert.equal(await crossing(),'out');
 const fade=process.argv.includes('--widths');
 const checkFade=async last=>{
   const keys=await map("document.querySelector('#wa').getAnimations().flatMap(a=>a.effect.getKeyframes())");
   assert(keys.length>=2&&keys.every(k=>k.opacity!=null&&!k.transform&&!k.translate&&!k.clipPath));
   assert.equal(Number(keys.at(-1).opacity),last);
 };
 if(fade)await checkFade(1);else await sleep(205);
 const near=await reading();
 await shot('pullback');
 await settled();const far=await reading();if(!fade)assert.notEqual(near,far);
 assert.equal(await map("document.querySelectorAll('#wa [data-wa=back],#wa [data-wa=city]').length"),1);
 await shot('phone');
 await click('back');assert.equal(await crossing(),'in');
 if(fade)await checkFade(0);else {await sleep(330);assert.notEqual(await reading(),far)}
 await closed();
 await dispatch('world');await sleep(120);await click('back');await closed();
 for(const [i,width] of [[1,320],[2,390],[3,1240],[0,1240]]){
   await size(width);await sleep(280);
   await dispatch('settings');await dispatch('theme:'+i);await dispatch('acMap');
   await dispatch('world');await wait(open);await settled();
   assert.equal(await map('document.body.dataset.theme'),String(i));
   assert(!await overlap(),'overlap '+width);
   await shot(i?'theme-'+i:'wide');
   if(i===1){
     await click('flat');await sleep(260);await shot('flat');
     await click('sphere');await sleep(260);
   }
   if(i===2){
     await pin();assert.equal(await crossing(),'in');await closed();
   }else{await click('back');await closed()}
 }
 await map("document.body.dataset.effects='off'");
 await dispatch('world');assert(await open());assert(!await crossing());
 await sleep(200);await click('back');assert(!await open());
 await map("document.body.dataset.effects='light'");
 await dispatch('world');assert.equal(await crossing(),'out');await settled();
 await click('back');await closed();
 await map("document.body.dataset.effects='full'");
 await dispatch('overview');await sleep(300);
 await map("document.querySelector('#viewportControls [data-act=minus]').click();true");
 await sleep(200);
 if(!await open())await map("document.querySelector('#viewportControls [data-act=minus]').click();true");
 await wait(open);await settled();
 await click('in');await sleep(280);await wheel(-190);await sleep(260);
 await click('reset');await sleep(650);
 await map("const search711=document.querySelector('#wa input');search711.value='学园都市';search711.dispatchEvent(new Event('input'));search711.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));true");
 await closed();
 await size(390);await sleep(300);
 await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
 const pinch=async(selector,distances)=>{
   const outer=await run(root+".querySelector('iframe').getBoundingClientRect().toJSON()");
   const box=await map("document.querySelector('"+selector+"').getBoundingClientRect().toJSON()");
   const x=outer.left+box.x+box.width/2,y=outer.top+box.y+box.height/2;
   for(const [i,r] of distances.entries()){
     await send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:x-r,y,id:1},{x:x+r,y,id:2}]});
     await sleep(42);
   }
   await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await sleep(140);
 };
 await dispatch('overview');await sleep(180);
 await pinch('#map',[78,63,40,20,10]); // settle at the minimum city scale
 if(!await open())await pinch('#map',[80,70,55,40]);
 assert(await open(),'pinching beyond city scale opens the globe');
 await settled();
 await map("document.querySelector('#wa input').value='';true");
 await click('back');await closed();
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]},frame[1]);
 await sleep(130);await dispatch('world');assert(!await crossing(),'reduced motion');
 await click('back');assert(!await open());
 assert.deepEqual(errors,[]);
 console.log('PASS world themes, one return control, both camera directions, reentry, motion preferences, map edge and search');
};
