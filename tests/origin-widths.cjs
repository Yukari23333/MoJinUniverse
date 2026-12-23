const assert=require('node:assert/strict'),fs=require('node:fs');
module.exports=async({map,run,root,size,sleep,send,errors})=>{
  await run("document.body.style.padding='0';document.querySelector('footer').style.cssText='width:100%;padding:0';true");
  const select=async id=>{await run(root+".querySelector('[data-app="+id+"]').click()");await sleep(550)};
  const capture=async id=>fs.writeFileSync('local-output/message-fix/width-'+id+'.png',Buffer.from((await send('Page.captureScreenshot')).data,'base64'));
  async function checkJump(){
    const geometry=await run(`(()=>{
      const dialog=${root}.querySelector('.jump-dialog'),rect=q=>dialog.querySelector(q).getBoundingClientRect();
      const body=rect('.j-body'),head=rect('.j-head'),actions=rect('.j-result>.j-actions');
      const fields=rect('.j-fields'),result=rect('.j-result');
      const scroller=dialog.querySelector('.j-body'),start=scroller.scrollTop;
      scroller.scrollTop=scroller.scrollHeight;
      const after=rect('.j-actions'),moved=scroller.scrollTop-start;
      scroller.scrollTop=start;
      return [body.left-head.left,body.right-head.right,actions.left-result.left,actions.right-result.right,
        result.right-fields.left,actions.top-rect('.j-note').bottom,
        actions.top-after.top-moved,scroller.scrollWidth-scroller.clientWidth,after.bottom-body.bottom];
    })()`);
    assert(geometry.slice(0,4).every(x=>Math.abs(x)<1),'jump background clipped '+geometry);
    assert(geometry[4]<=881&&geometry[7]<=1,'jump form overflow '+geometry);
    assert(geometry[5]>=0&&Math.abs(geometry[6])<1&&geometry[8]<=1,'jump actions not in flow '+geometry);
  }
  const limits={apps:['.home711',1160],profile:['.record',1080],calendar:['.cal-shell',1160],inbox:['#detailsPane',1240],map:[],jump:[]};
  let current='apps';
  for(const width of [1680,768,320]){
    await size(width);await sleep(300);
    for(const [id,[selector,limit]] of Object.entries(limits)){
      if(current!==id)await select(id);
      current=id;
      const metrics=await run(`(()=>{
        const sh=${root},rect=q=>sh.querySelector(q)?.getBoundingClientRect();
        const dock=rect('.dock-row'),panel=rect('#mju-drawer'),page=rect('${id==='jump'?'.jump-dialog':'iframe'}');
        return [sh.host.clientWidth,dock.width,panel?.width,page?.width,page?.left+page?.width/2-dock.x-dock.width/2,sh.querySelector('.ac-dock [aria-expanded=true]')?.dataset.app]
      })()`);
      const [host,dock,panel,page,offset,section]=metrics;
      console.log(width,id,metrics);
      assert.equal(dock,host);assert.equal(panel,dock);
      if(id!=='jump')assert.equal(section,id);
      assert(Math.abs(offset)<1);
      assert.equal(page,host-(host>590?20:14));
      if(width===1680&&selector){
        const inner=await map("document.querySelector('"+selector+"')?.offsetWidth");
        console.log(selector,inner);
        assert(inner>0&&inner<=limit);
      }
      if(id!=='jump')assert(await map('document.documentElement.scrollWidth<=innerWidth+1'));
      else await checkJump();
      if(id==='inbox'){
        assert.equal(await run(root+".querySelector('[data-app=inbox] small').textContent"),'通讯');
        assert.equal(await map("!!document.querySelector('#conversationRail')"),width>=860);
        assert(await map("!/学都新闻|都市传说/.test(document.querySelector('#mResults').innerText)&&!document.querySelector('[data-chat-group=服务]')"));
        if(width<860){
          await map("terminal.dispatch('mFeed:0');true");await sleep(280);
          assert(await map("document.querySelectorAll('.co-stream .sn-item').length===5"));
          await map("document.querySelectorAll('.co-stream .sn-item')[1].querySelector('.co-text').click();true");await sleep(300);
          assert(await map("document.querySelector('.sn-text').textContent.includes('借还书')&&!document.querySelector('#snReply')"));
          await map("document.querySelector('#sheetTop [data-act=back]').click();true");await sleep(310);
          assert(await map("document.querySelectorAll('.co-stream .sn-item').length===5"));
          if(width===320)await capture('feed-mobile');
          await map("terminal.dispatch('actors');true");await sleep(250);
          await map("document.querySelector('.co-account').click();true");await sleep(300);
          assert(await map("!!document.querySelector('.news-file p')&&!document.querySelector('.news-file button')"));
          await map("document.querySelector('#sheetTop [data-act=back]').click();true");await sleep(280);
          assert(await map("!!document.querySelector('#contactResults')"));
          await map("terminal.dispatch('inbox');true");await sleep(280);
        }
        await map("document.querySelector('[data-act=\"mThread:0\"]').click();true");await sleep(360);
        assert(await map("document.querySelector('#acMessages').textContent.includes('冰淇淋')"));
        if(width>=860){
          await map("document.querySelector('[data-act=\"mThread:1\"]').click();true");await sleep(360);
          assert(await map("document.querySelector('#acMessages').textContent.includes('图书馆')"));
        }
      }
      if(width===1680&&id!=='map'){
        await capture(id);
      }
      if(width===1680&&id==='jump'){
        await send('Emulation.setDeviceMetricsOverride',{width:1226,height:954,deviceScaleFactor:1.25,mobile:false});
        await sleep(350);
        await run(`window.jumpPanel=${root}.querySelector('.jump-dialog');jumpPanel.querySelector('.j-sub').textContent='';true`);
        for(const skin of [0,1,2,3]){
          await run("jumpPanel.dataset.skin='"+skin+"';true");await sleep(160);
          await checkJump();
          const clip=await run("(()=>{const r=jumpPanel.getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()");
          fs.writeFileSync('local-output/message-fix/jump-theme-'+skin+'.png',Buffer.from((await send('Page.captureScreenshot',{clip})).data,'base64'));
        }
      }
      if(width===1680&&id==='apps'){
        await map("terminal.dispatch('settings');true");await sleep(300);
        assert(await map("document.querySelector('.configuration').offsetWidth<=1000"));
        await map("document.getElementById('detailsPane').scrollTop=100000;true");await sleep(200);await capture('settings');
        await map("terminal.dispatch('apps');true");await sleep(300);
      }
      if(width===1680&&id==='inbox'){
        await map("(()=>{const i=document.querySelector('#mInput');i.value='草稿保留';i.dispatchEvent(new Event('input'));return true})()");
        await size(768);await sleep(400);
        assert(await map("!document.querySelector('#conversationRail')&&document.querySelector('#mInput').value==='草稿保留'"));
        await size(1680);await sleep(400);
        assert(await map("!!document.querySelector('#conversationRail')&&document.querySelector('#mInput').value==='草稿保留'"));
        assert(await map("document.querySelector('#sheetTop h2').getBoundingClientRect().left>=document.querySelector('#conversationRail').getBoundingClientRect().right"));
        const geometry=()=>map(`(()=>{const q=s=>document.querySelector(s),summary=q('#conversationRail summary'),row=summary.nextElementSibling;
          const style=getComputedStyle(summary),rect=n=>{const r=n.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)};
          return [style.fontSize,style.fontWeight,rect(q('#conversationRail .co-find')),rect(q('.rail-tabs')),rect(summary),rect(row),rect(row.querySelector('.id-pic'))]})()`);
        const chatLayout=await geometry();
        const frames=await map(`(async()=>{
          const sample=()=>['#conversationRail','.rail-tabs','.co-find'].flatMap(sel=>{
            const r=document.querySelector(sel).getBoundingClientRect();return [r.left,r.top,r.width,r.height]
          });
          const all=[sample()];
          document.querySelector('.rail-tabs [data-act=actors]').click();
          for(let i=0;i<12;i++){await new Promise(requestAnimationFrame);all.push(sample())}
          return all;
        })()`);
        for(const frame of frames)assert.deepEqual(frame,frames[0]);
        await sleep(180);
        assert(await map("!!document.querySelector('#contactResults')&&document.documentElement.scrollWidth<=innerWidth+1"));
        assert(await map("document.querySelector('#contactResults').getBoundingClientRect().right<=document.querySelector('.split-reader .record').getBoundingClientRect().left"));
        const personLayout=await geometry();
        console.log('rail',chatLayout,personLayout);assert.deepEqual(personLayout,chatLayout);
        await capture('people');
        const returnFrom=async action=>{
          await map("terminal.dispatch("+JSON.stringify(action)+");true");await sleep(150);
          assert.equal(await map("terminal.state().view"),action);
          await map("document.querySelector('#sheetTop [data-act=back]').click();true");await sleep(180);
        };
        await map("document.querySelector('.split-reader [data-file=\"1\"]').click();true");
        await returnFrom('mSettings');
        assert(await map("document.querySelector('.split-reader [data-file][aria-pressed=true]').textContent==='人际关系'&&!!document.querySelector('.split-reader [data-group=\"1\"]:not([hidden])')"));
        await map("document.querySelectorAll('.co-person-name')[1].click();true");
        assert(await map("!document.querySelector('.split-reader [data-file]:not([data-file=\"0\"])[aria-pressed=true]')"));
        await map("document.querySelector('.co-person-name').click();true");
        assert.equal(await map("document.querySelector('.split-reader [data-file][aria-pressed=true]').textContent"),'人际关系');
        await map("document.querySelector('.co-account').click();true");
        assert(await map("!!document.querySelector('#contactResults')&&document.querySelector('.news-file p').innerText.includes('校园活动')&&!document.querySelector('.news-file button,.news-headline')"));
        await sleep(220);await capture('publisher');
        assert(await map("document.querySelector('.co-account').getBoundingClientRect().bottom<=document.querySelector('#contactResults').getBoundingClientRect().bottom+1"));
        await map("document.querySelectorAll('.co-person-name')[1].click();true");
        assert(await map("document.querySelector('.split-reader').innerText.includes(document.querySelectorAll('.co-person-name b')[1].innerText)"));
        const search=async (q,v)=>map("(()=>{const i=document.querySelector("+JSON.stringify(q)+");i.value="+JSON.stringify(v)+";i.dispatchEvent(new Event('input'));return true})()");
        await search('#contactQuery','都市传说');
        assert(await map("document.querySelectorAll('.co-account').length===1&&document.querySelector('.news-file h2').innerText==='都市传说'"));
        await search('#contactQuery','');
        await map("document.querySelectorAll('.co-account')[1].click();true");await sleep(240);
        await capture('legend');
        await search('#contactQuery','佐天');
        assert(await map("document.querySelectorAll('.co-person-name').length===1&&document.querySelector('.split-reader').innerText.includes('佐天')"));
        await search('#contactQuery','');
        await size(900);await sleep(260);
        assert(await map("document.querySelector('.split-reader').scrollWidth<=document.querySelector('.split-reader').clientWidth+1"));
        await size(768);await sleep(260);
        assert(await map("!document.querySelector('#conversationRail')&&!!document.querySelector('#contactResults')"));
        await size(1680);await sleep(350);
        await map("document.querySelector('.rail-tabs [data-act^=mFeed]').click();true");await sleep(380);
        await capture('feed');
        assert(await map("document.querySelectorAll('.post-summary').length===5&&document.querySelector('.split-reader').innerText.includes('马上就到')"));
        assert(await map("document.querySelector('.sn-comment').getBoundingClientRect().top>=document.querySelector('.split-reader li').getBoundingClientRect().bottom"));
        await map("document.querySelectorAll('.post-summary')[1].click();true");await sleep(200);
        assert(await map("document.querySelector('.sn-text').innerText.includes('借还书')&&!document.querySelector('#snReply')&&!!document.querySelector('.rail-tabs')"));
        await capture('news');
        await search('#coQuery','学都新闻');
        assert(await map("document.querySelectorAll('.post-summary').length===2"));
        await search('#coQuery','都市传说');
        assert(await map("document.querySelectorAll('.post-summary').length===1&&document.querySelector('.sn-source b').innerText==='都市传说'&&!!document.querySelector('#snReply')"));
        await capture('legend-feed');
        await search('#coQuery','向日葵');
        assert(await map("document.querySelectorAll('.post-summary').length===1&&document.querySelector('.sn-text').textContent.includes('向日葵')"));
        await search('#coQuery','');
        await map("document.querySelector('.post-summary').click();true");
        await map("const reply=document.querySelector('#snReply');reply.value='评论草稿';reply.dispatchEvent(new Event('input'));document.querySelectorAll('.post-summary')[1].click();true");
        assert(await map("document.querySelector('.split-reader').innerText.includes('阅览室')"));
        await map("document.querySelector('.post-summary').click();true");
        assert(await map("document.querySelector('#snReply').value==='评论草稿'"));
        await map("document.querySelector('[data-act=\"mTopic:1\"]').click();true");
        await search('#snReply','原帖评论');
        const samePost=()=>map(`document.querySelector('.post-summary[aria-current=true]')?.dataset.act==='mTopic:1'&&
          document.querySelector('.sn-text')?.textContent.includes('阅览室')&&document.querySelector('#snReply')?.value==='原帖评论'`);
        for(const action of ['mSettings','mGroup','mPost']){
          await returnFrom(action);
          assert(await samePost(),'lost selection or draft after '+action);
        }
        await size(768);await sleep(350);
        assert(await map("!document.querySelector('.split-reader')&&!!document.querySelector('.co-stream .sn-item')"));
        await size(1680);await sleep(350);
        assert(await samePost(),'lost selection or draft after resize');
        console.log('PASS profile tab, feed selection after settings/group/post and resize, separate drafts');
        assert(await map("!!document.querySelector('.split-reader .sn-item')"));
        await map("terminal.dispatch('mSettings');true");await sleep(250);
        assert(await map("!!document.querySelector('.mail711')&&document.documentElement.scrollWidth<=innerWidth+1"));
        await capture('mail');
      }
      if(width===320&&id==='jump'){
        await run(root+".querySelector('.j-body').scrollTo(0,10000);true");await sleep(150);
      }
      if(width===320&&['inbox','jump'].includes(id))await capture(id+'-mobile');
    }
  }
  assert.deepEqual(errors,[]);
};
