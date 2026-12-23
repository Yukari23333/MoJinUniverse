const fs=require('node:fs'),assert=require('node:assert/strict');
module.exports=async({map,run,root,sleep,send,errors})=>{
 const dir='local-output/message-fix/review/';
 fs.mkdirSync(dir,{recursive:true});
 await run("document.body.style.padding='0';document.querySelector('footer').style.cssText='width:100%;padding:0';true");
 const metrics=[];
 for(const [width,height] of [[1520,990],[320,600],[900,680],[390,844]]){
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
  await sleep(250);
  for(const id of ['apps','profile','ability','relations','picture:0','calendar','settings','maintenance','inbox','mThread:0','actors','contact:1','mFeed:0','mFeed:1','mFeed:2','mSettings','mGroup','mPost']){
   const expr=id==='maintenance'?"document.getElementById('detailsPane').scrollTop=100000":['ability','relations'].includes(id)?"document.querySelector('[data-file=\""+(id==='ability'?1:2)+"\"]')?.click()":"terminal.dispatch("+JSON.stringify(id)+")";
   await map(expr+';true');await sleep(285);
   const data=await map(`(()=>{const q=s=>document.querySelector(s),p=q('#detailsPane'),r=p.getBoundingClientRect();
    return [terminal.state().view,innerWidth,innerHeight,p.scrollWidth-p.clientWidth,p.scrollHeight-p.clientHeight,
    [...p.querySelectorAll('button,input,select,textarea,div,section,article')].filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+3&&getComputedStyle(n).textOverflow!=='ellipsis').map(n=>[n.id||n.className||n.tagName,n.scrollWidth-n.clientWidth]).slice(0,8)]})()`);
   metrics.push([width,id,...data]);fs.writeFileSync(dir+'metrics.json',JSON.stringify(metrics));
   if(width===390&&!['picture:0','mGroup','mThread:0'].includes(id))continue; if(width===900&&!['actors','inbox','mThread:0','settings','mSettings'].includes(id))continue;const clip=await run(`(()=>{const r=${root}.querySelector('iframe').getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:Math.min(1,1000/r.width)}})()`);
   fs.writeFileSync(dir+width+'-'+id.replace(':','')+'.png',Buffer.from((await send('Page.captureScreenshot',{clip})).data,'base64'));
  }
 }
 verify(metrics);
 console.log('review',metrics.length,errors);assert.deepEqual(errors,[]);
};
function verify(metrics){
 assert.equal(metrics.length,72);
 for(const [width,id,view,,,overflow] of metrics){
   const expected={ability:'profile',relations:'profile',maintenance:'settings'}[id]||
     (id.startsWith('contact:')?id:id.split(':')[0]);
   assert.equal(view,expected,width+' '+id);
   assert(overflow<=1,width+' '+id+' horizontal overflow '+overflow);
 }
}
if(require.main===module)verify(require('../local-output/message-fix/review/metrics.json'));
