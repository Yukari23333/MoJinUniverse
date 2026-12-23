import {readFileSync} from 'node:fs';
const source=file=>readFileSync('src/origin-world.'+file,'utf8').replaceAll('\r\n','\n');

export function worldEdits(template){
  const from=template.indexOf('let edge711=0,crossing711=null');
  const config=template.indexOf('const config={"terminal":true',from);
  if(from<0||config<from)throw Error('世界地图模板不匹配');
  const section=(start,end)=>{
    const i=template.indexOf(start,config),j=template.indexOf(end,i);
    if(i<0||j<i)throw Error(start);
    return template.slice(i,j);
  };
  const layout=JSON.parse(template.slice(config+13,template.indexOf('\n',config))).layout;
  const city=layout.match(/<button data-wa="city"[\s\S]*?<\/button>/)[0];
  const edits=[
    [template.slice(from,config),source('js')+'\n'],
    [JSON.stringify(city).slice(1,-1),''],
    ["action('city').onclick=city","const cityQuery=()=>search.value.trim()&&norm('学园都市 日本 东京西部').includes(norm(search.value))"],
    ["action('city').hidden=!!p||!!subset||!norm('学园都市 日本 东京西部').includes(norm(search.value))",''],
    ["if(!action('city').hidden&&search.value.trim())city()","if(cityQuery())city()"],
    ["||'<p>没有匹配的剧情地点。试试「伦敦」或「欧提努斯」。</p>'","||(cityQuery()?'<p>按回车或搜索键进入学园都市。</p>':'<p>没有匹配的剧情地点。试试「伦敦」或「欧提努斯」。</p>')"],
    [';document.head.append(style)',[';style.textContent+=',JSON.stringify(source('css')),';document.head.append(style)'].join('')],
    [section(" ctx.fillStyle=gradient([[0,'#235577'",' return img\n}'),` const [sea,deep,ice,landColor,,,rim]=atlasColors();
 ctx.fillStyle=gradient([[0,sea],[.56,deep],[1,sea]]);
 ctx.fillRect(0,0,360,180);
 for(const [line,alpha] of [[2.8,'18'],[1.2,'2a'],[.5,'49']]){
   ctx.lineWidth=line;ctx.strokeStyle=rim+alpha;ctx.stroke(land);
 }
 ctx.fillStyle=gradient([[0,ice],[.22,landColor],[.56,landColor],[.92,ice],[1,ice]]);
 ctx.fill(land,'evenodd');
 ctx.strokeStyle=deep+'aa';ctx.lineWidth=.14;ctx.stroke(boundaries);
 ctx.lineWidth=.18;ctx.strokeStyle=ice;ctx.stroke(land);
`],
    ['const img=coastline(Math.min(4096,gl?.getParameter(gl.MAX_TEXTURE_SIZE)||4096))','let paintedSkin=skin711(),img=coastline(Math.min(4096,gl?.getParameter(gl.MAX_TEXTURE_SIZE)||4096))'],
    ['paint(c,r*scale,c.zoom<2?15:c.zoom<5?5:2)',`if(paintedSkin!==skin711()){
    paintedSkin=skin711();img=coastline(img.width);
    if(gl&&gl.canvas===canvas){
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
      gl.generateMipmap(gl.TEXTURE_2D);
    }else paint=flatCanvas(canvas,img);
  }
  paint(c,r*scale,c.zoom<2?15:c.zoom<5?5:2)`],
    ['col+=vec3(.34,.71,.88)*.19','col+=vec3(.78,.89,1.)*.12'],
    ['col+=vec3(.10,.45,.69)*pow','col+=vec3(.16,.22,.29)*pow'],
    ['col+=vec3(.52,.84,.96)*smoothstep','col+=vec3(.48,.52,.56)*smoothstep'],
    [section(' let seed=1938','\n}\nfunction baseSize()'),` const ink=atlasColors()[4];
 sky.strokeStyle=ink+'29';sky.lineWidth=.8;
 for(const scale of [1.13,1.34,1.62]){
   sky.beginPath();sky.arc(w/2,h/2,baseSize()*scale,0,2*Math.PI);sky.stroke();
 }
 sky.fillStyle=ink+'28';
 for(let y=10;y<h;y+=19)for(let x=10;x<w;x+=19)sky.fillRect(x,y,1.2,1.2);`],
    ["home?'#82ffeb':'#ffbf68'","home?atlasColors()[4]:atlasColors()[5]"],
    ["home?'#91ffeb':'#ffbd60'","home?atlasColors()[4]:atlasColors()[5]"],
    ["lines.strokeStyle='#07162699'","lines.strokeStyle=atlasColors()[1]+'99'"],
    ["if(animate&&!motion.matches){","if(animate&&animated711()){"],
    ['else {listing();overview(false)}','else {listing();pullback711()}'],
    ['function close(){\n fingers.clear();flight=null;leaveWorld711()', 'function close(immediate=false){\n fingers.clear();flight=null;leaveWorld711(immediate===true)'],
    ['dismiss:()=>{if(ui.open)close()}','dismiss:()=>{if(ui.open)close(true)}'],
    ["action('in').disabled=camera.zoom>=15.999","action('in').disabled=camera.zoom>=15.999&&!nearAcademy711(w/2,h/2)"],
    ["action('in').onclick=()=>scaleBy(1.5)","action('in').onclick=()=>zoomWorld711(1.5)"],
    ["action('out').onclick=()=>scaleBy(1/1.5)","action('out').onclick=()=>zoomWorld711(1/1.5)"],
    ["scaleBy(e.key==='-'?1/1.5:1.5)","zoomWorld711(e.key==='-'?1/1.5:1.5)"],
    ['scaleBy(1.85,...position(e))','zoomWorld711(1.85,...position(e))'],
    ['if(d>3&&n>3)scaleBy(n/d,u,v)',`if(d>3&&n>3){
    if(n>d&&camera.zoom>=10&&nearAcademy711(u,v)){city();return}
    scaleBy(n/d,u,v)
  }`],
    ['k=Math.max(Math.min(W,H)/900,Math.min(102,pinch.z*dist(a,b)/pinch.l))',`const ratio=dist(a,b)/pinch.l;
   if(pinch.z<=Math.min(W,H)/900+.00001&&ratio<.78){
     pointers.clear();pinch=null;drag=null;worldAtlas.open();return
   }
   k=Math.max(Math.min(W,H)/900,Math.min(102,pinch.z*ratio))`],
    ['k=clamp(k*dist(a,b)/Math.max(1,dist(...old)),Math.min(W,H)/980,450)',`const ratio=dist(a,b)/Math.max(1,dist(...old));
   if(k<=Math.min(W,H)/980+.00001){
     gesture.outward=(gesture.outward||1)*ratio;
     if(gesture.outward<.78){pointers3.clear();gesture=null;worldAtlas.open();return}
   }else gesture.outward=1;
   k=clamp(k*ratio,Math.min(W,H)/980,450)`]
  ];
  return edits;
}
