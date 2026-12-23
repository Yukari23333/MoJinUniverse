const assert=require('node:assert/strict'),fs=require('node:fs');
module.exports=async({map,run,root,size,sleep,send,errors})=>{
  await run("document.body.style.padding='0';document.querySelector('footer').style.cssText='width:100%;padding:0';true");
  const shot=async name=>fs.writeFileSync('local-output/message-fix/map-'+name+'.png',Buffer.from((await send('Page.captureScreenshot')).data,'base64'));
  await size(1226);await run(root+".querySelector('[data-app=map]').click();true");await sleep(750);
  const click=async q=>{await map('document.querySelector('+JSON.stringify(q)+').click();true');await sleep(470)};
  const measure=()=>map(`(()=>{
    const q=s=>document.querySelector(s),r=s=>q(s).getBoundingClientRect();
    const title=q('#wa[open]')?'.atlas-title':'#mapTitle',h=r(title),font=getComputedStyle(q(title+' h2'));
    return {bar:[h.left,h.top,Math.round(h.width-innerWidth)||0,h.height,r(title+' h2').left,font.fontSize,font.fontWeight],
      view:terminal.state().view,screen:[innerWidth,innerHeight],bottom:r('#finder').bottom,
      aligned:innerWidth<900||[Math.abs(r('#lookup').top-r('#filters button').top),Math.abs(r('#lookup').left-r('#sheet').left),Math.abs(r('#lookup').width-r('#sheet').width)].every(n=>n<1)&&q('#filters').scrollWidth<=q('#filters').clientWidth+1,
      clear:['#lookup',...Array.from({length:7},(_,i)=>'#filters button:nth-child('+(i+1)+')')].every(sel=>r(sel).bottom<=r('#sheet').top||r(sel).left>=r('#sheet').right),
      active:q('#filters button.on')&&r('#filters button.on').left>=r('#filters').left-1&&r('#filters button.on').right<=r('#filters').right+1,
      sheet:[r('#sheet').top,r('#sheet').height],world:r('.wa-map').top,overflow:document.documentElement.scrollWidth-innerWidth};
  })()`);
  for(const w of (process.argv.includes('--zoom-check')?[1226]:[1680,940,768,600,320])){
    await size(w);await sleep(700);
    if(w===1226){await send('Emulation.setDeviceMetricsOverride',{width:w,height:954,deviceScaleFactor:1.25,mobile:false});await sleep(1200)}
    const first=await measure();console.log(w,first);
    const host=await run(root+".querySelector('iframe').getBoundingClientRect().width");
    assert(Math.abs(host-first.screen[0])<1,'map frame size mismatch '+host+' vs '+first.screen[0]);
    await shot(w+'-city');
    const count=await map("document.querySelectorAll('#filters button').length");
    assert.equal(count,7);
    for(let i=1;i<=count;i++){
      await click('#filters button:nth-child('+i+')');
      const a=await measure();
      if(i===1){await shot(w+'-saved');assert(a.sheet[1]<166,JSON.stringify(a))}
      assert(a.aligned,JSON.stringify(a));
      if(i===2){await shot(w+'-category');console.log('category',a)}
      assert.deepEqual(a.bar,first.bar);assert(a.clear&&a.active&&a.sheet[1]>80&&!a.overflow,JSON.stringify(a));
    }
    await map("(()=>{const input=document.querySelector('#query');input.focus();input.value='便利店';input.dispatchEvent(new Event('input'));return true})()");
    await sleep(380);await shot(w+'-search');
    const a=await measure();console.log('search',a);assert.deepEqual(a.bar,first.bar);assert(a.clear&&a.sheet[1]>80);
    await map("document.querySelector('#query').blur();terminal.dispatch('world');true");await sleep(1250);
    await shot(w+'-world');const b=await measure();console.log('world',b);
    assert.deepEqual(b.bar,first.bar);assert.equal(b.world,48);
    await click('.wa-return');await sleep(1100);
    assert.equal((await measure()).view,'search');
    await click('#sheetTop [data-act=back]');await sleep(240);
  }
  assert.deepEqual(errors,[]);
};
