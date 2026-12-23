// Apply to the embedded city and atlas templates only, leaving the released card intact.
function worldTitle(){
  const header=document.createElement('header'),back=ui.querySelector('.wa-return');
  header.className='atlas-title';
  back.setAttribute('aria-label','返回学园都市');
  back.title='返回学园都市';
  back.replaceChildren((document.querySelector('#mapTitle svg')||back.querySelector('svg')).cloneNode(true));
  const title=document.createElement('h2');
  title.textContent='世界地图';
  header.append(back,title,ui.querySelector('.wa-switch'));
  ui.prepend(header);
  ui.querySelector('.wa-heading')?.remove();
}

const styles=`
#mju.opened.map-results:not(.inStreet):not(.ac-phone) #finder{inset:0 0 auto;max-width:none;width:100%;z-index:8}
#mju.map-results #finder #lookup{max-width:calc(100% - 20px)}
#mju.map-results #finder #filters button.on{background:var(--accent);color:var(--paper)}
#mju.map-results #sheet{top:150px;bottom:auto;height:auto;max-height:calc(100% - 162px)}
#mju.map-results #sheet #detailsPane{min-height:0;flex:0 1 auto;padding-block:8px 12px}
#mju.map-results #sheet #sheetTop{min-height:44px;height:44px;flex-basis:44px}
#mju.map-results #sheet #sheetTop h2{font-size:15px;letter-spacing:0}
#mju.map-results #locbar{display:none}
#mju.map-results #detailsPane .co-empty{display:flex;align-items:center;gap:8px;margin:6px 0;line-height:1.5}
#mju.map-results #detailsPane .co-empty svg{flex:none;width:17px;height:17px}
@media(max-width:760px) and (min-height:501px),(max-width:500px){
 #mju.map-results #sheet,#mju.map-results #sheet.tall{
   top:auto;bottom:var(--keyboard-gap,0px);height:var(--sheet-height,47%);max-height:calc(100% - 150px - var(--keyboard-gap,0px))
 }
 #mju.map-results #sheet:not(.pulling):not([data-snap=peek]):has(#detailsPane>.co-empty:only-child){height:auto}
}
@media(max-height:500px) and (min-width:501px){
 #mju.map-results #sheet{border-radius:var(--corner711)}
}
/* Keep the search field and its results on the same track. */
@media(min-width:900px){
 #mju:is(:not(.opened),.map-results):not(.inStreet){
   --map-field:clamp(290px,32vw,410px);
   --map-inset:clamp(12px,1.35vw,22px)
 }
 #mju:is(:not(.opened),.map-results):not(.inStreet) #finder{
   display:grid;grid-template-columns:var(--map-inset) var(--map-field) minmax(0,1fr) var(--map-inset);
   grid-template-rows:48px 40px;row-gap:12px
 }
 #mju:is(:not(.opened),.map-results):not(.inStreet) #finder #mapTitle{grid-area:1/1/2/-1}
 #mju:is(:not(.opened),.map-results):not(.inStreet) #finder #lookup{
   grid-area:2/2;margin:0;width:100%;max-width:none
 }
 #mju:is(:not(.opened),.map-results):not(.inStreet) #finder #filters:not(:empty){
   grid-area:2/3;justify-content:safe flex-end;gap:clamp(4px,.6vw,10px);
   width:calc(100% - 12px);margin:0 0 0 12px;padding:6px 0
 }
 #mju:is(:not(.opened),.map-results):not(.inStreet) #finder #filters button{
   height:40px;padding-inline:clamp(7px,calc(2vw - 11px),16px);gap:5px
 }
 #mju.map-results #sheet{
   inset:110px auto auto var(--map-inset);max-height:calc(100% - 124px);
   width:var(--map-field);border-radius:var(--corner711)
 }
}
@media(max-height:420px){
 #mju.map-results #viewportControls{max-height:calc(100% - 158px);overflow:auto;scrollbar-width:none;bottom:8px}
}
body #wa#wa{box-sizing:border-box;padding-top:48px}
body #wa#wa .atlas-title{position:absolute;inset:0 0 auto;z-index:5}
body #wa#wa .atlas-title .wa-return{position:static;padding:0;border:none;box-shadow:none;background:none;color:var(--accent)}
body #wa#wa .atlas-title .wa-switch{position:static;box-shadow:none;margin-left:auto;padding:2px;gap:2px;background:var(--soft);border:0}
body #wa#wa .atlas-title .wa-switch button{height:34px;min-height:34px;padding:0 10px}
body #wa#wa .wa-index{padding-top:12px}
@media(max-width:370px){body #wa#wa .atlas-title .wa-switch button{padding-inline:7px;font-size:13px}}
`;

function mapLayout(html,worldTitle,styles){
  const title='#mju:not(.opened):not(.inStreet) #finder #mapTitle{';
  const finder='#mju:not(.opened):not(.inStreet) #finder';
  const start=html.indexOf(title);
  if(start<0)return html;
  html=html.slice(0,start)+html.slice(start)
    .replace(title,'body #wa#wa .atlas-title,\n'+title)
    .replaceAll(finder,'#mju:is(:not(.opened),.map-results):not(.inStreet) #finder');
  return html
    .replace("ui.classList.toggle('opened',!!view);",
      "ui.classList.toggle('opened',!!view);ui.classList.toggle('map-results',/^(cat:|search$|saved$|near)/.test(view));"+
      "if(!streetOrigin)$('filters').querySelector('button.on')?.scrollIntoView({block:'nearest',inline:'nearest'});")
    .replace("button('saved','收藏','save')","button('saved','收藏','save',view==='saved'?'on':'')")
    .replace('top=portrait?146:107;', "top=ui.classList.contains('map-results')?$('finder').offsetHeight+12:portrait?146:107;")
    .replace("case 'saved':listing('收藏地点',[...saved].map(id=>byId.get(id)),a);break;",
      "case 'saved':listing('收藏地点',[...saved].map(id=>byId.get(id)),a);if(!saved.size)pane.innerHTML='<p class=\"quiet co-empty\">'+ico('save',18)+'打开地点详情，点「收藏」即可添加。</p>';break;")
    .replace('ui.innerHTML=config.layout',()=> 'ui.innerHTML=config.layout;('+worldTitle+')();')
    .replace(",el('.wa-return'),el('.wa-switch')","")
    .replace('</head>',()=>'<style>'+styles+'</style></head>');
}

export const mapPatch='('+mapLayout+')(html,'+worldTitle+','+JSON.stringify(styles)+')';
