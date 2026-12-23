// Runs in the terminal's worldAtlas closure. Drive the globe's actual projection and
// keep the city camera intact unless the player explicitly chooses the city overview.
const palettes711=[
 ['#246ebf','#0b4086','#e0f8ff','#69bee0','#1056c4','#f5a733','#c4f1ff'],
 ['#997093','#563e70','#fff1cc','#edac86','#a53553','#fec860','#ffe4ba'],
 ['#543e81','#211940','#fff0bf','#b69ace','#ffda82','#cc98ff','#fff1c5'],
 ['#304967','#101d34','#c4e5f8','#66879a','#ff6476','#99d9ff','#b9d8ee']
];
const skin711=()=>Number(document.body.dataset.theme)||0;
const atlasColors=()=>palettes711[skin711()]||palettes711[0];
const animated711=()=>!motion.matches&&document.body.dataset.effects!=='off';
const duration711=()=>document.body.dataset.effects==='light'?320:880;
let edge711=0,leaving711=false,transitions711=[];
function stop711(){
 for(const anim of transitions711){anim.onfinish=null;anim.cancel()}
 transitions711=[];
 delete ui.dataset.crossing;
}
function animate711(node,frames,duration){
 const anim=node.animate(frames,{duration,fill:'both',easing:'linear'});
 transitions711.push(anim);
 return anim;
}
function cross711(outward){
 stop711();
 const duration=duration711(),light=duration<500;
 ui.dataset.crossing=outward?'out':'in';
 const cityLayer=document.getElementById(view3.active?'city3':'map');
 const shrink=[{transform:'scale(1)',opacity:1},{offset:.4,transform:'scale(.61)',opacity:0},{transform:'scale(.61)',opacity:0}];
 const blend=[{opacity:0},{offset:.16,opacity:1},{opacity:1}];
 const labels=[{opacity:0},{offset:.62,opacity:0},{opacity:1}];
 const frames=seq=>outward?seq:seq.toReversed().map(f=>({...f,...(f.offset==null?{}:{offset:1-f.offset})}));
 if(!light)animate711(cityLayer,frames(shrink),duration);
 // The globe fills the viewport at city scale. Reveal the sidebar and labels only
 // once the camera has room for them, without showing two sets of controls.
 const full=ui.getBoundingClientRect(),box=stage.getBoundingClientRect();
 const dx=full.left+full.width/2-box.left-box.width/2,dy=full.top+full.height/2-box.top-box.height/2;
 const cover='translate('+dx+'px,'+dy+'px) scale('+Math.max(full.width/box.width,full.height/box.height)+')';
 if(!light){
   const slide=transform=>frames([{transform},{offset:.21,transform},{offset:.74,transform:'none'},{transform:'none'}]);
   animate711(stage,slide(cover),duration);
   // Move the list along the receding edge of the map, including the bottom sheet on phones.
   animate711(el('.wa-index'),slide('translate('+2*dx+'px,'+2*dy+'px)'),duration);
 }
 for(const part of [pins,el('.wa-lines'),el('.wa-caption'),el('.wa-tools'),el('.wa-return'),el('.wa-switch')])animate711(part,frames(labels),duration);
 const cross=animate711(ui,frames(blend),duration);
 cross.onfinish=()=>{
   if(!outward){ui.close();leaving711=false}
   stop711();
 };
}
function enterWorld711(){
 stop711();leaving711=false;
 if(!ui.open)ui.showModal();
}
function pullback711(){
 if(!animated711()){overview(false);return}
 // At the first visible frame Japan is under the centre of the camera.
 move(...academy.point,duration711()<500?2.2:15,false);
 overview();
 if(flight)flight.duration711=duration711();
 cross711(true);
}
function leaveWorld711(immediate=false){
 if(leaving711&&!immediate)return;
 if(immediate||!animated711()){stop711();leaving711=false;ui.close();return}
 leaving711=true;
 move(...academy.point,duration711()<500?Math.max(camera.zoom,2.2):16);
 if(flight)flight.duration711=duration711();
 cross711(false);
}
function nearAcademy711(x,y){
 const [ax,ay,front]=project(academy.point);
 return front>0&&Math.hypot(x-ax,y-ay)<Math.min(88,Math.min(w,h)*.29);
}
function zoomWorld711(mult,x=w/2,y=h/2){
 if(leaving711||!r)return;
 if(mult>1&&camera.zoom>=10&&nearAcademy711(x,y)){city();return}
 const zoom=limit((flight?.goal711??camera.zoom)*mult,1,16);
 const before={...camera};
 scaleBy(zoom/camera.zoom,x,y);
 if(!animated711())return;
 const target={...camera};
 Object.assign(camera,before);constrain();
 move(target.lon,target.lat,target.zoom);
 if(flight){flight.duration711=180;flight.goal711=target.zoom}
}
function wheelWorld711(e){
 zoomWorld711(Math.exp(-limit(e.deltaY,-240,240)*.0019),...position(e));
}
