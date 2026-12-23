// Build-time edits for the pinned terminal. The live map only knows this departure.
export function tripEdits(template){
  const cut=(start,end,replacement='')=>{
    const i=template.indexOf(start),j=template.indexOf(end,i+start.length);
    if(i<0||j<i)throw Error(start);
    return [template.slice(i,j),replacement];
  };
  return [
    cut('#mju .j-path{','#sheet:has(.ends):not(:has(.trips))'),
    cut('#mju .j-actions:has(>:nth-child(4))','</style>'),
    ...template.split('\n').filter(l=>l.includes(':has(.ends,.j-actions)')).map(l=>[l,l.replace('.ends,.j-actions','.ends')]),
    cut('if(me==null&&trips.point())','if(me!=null&&(!route'),
    ["['journey','redirect'].includes(view)?(H<410?.78:.62):",''],
    ["if(trips.active())trips.open();else home();","home();"],
    ["trips.active()?'未完行程':'路线','route',trips.active()?'go j-resume':'go'","'路线','route','go'"],
    cut('function tailOfLine(', '// Only a walk has reliable',`function streetSite(plan,minute){
  const wait=plan.delay||0;
  if(minute<=wait||minute>=plan.mins||!plan.total)return null;
  const f=(minute-wait)/(plan.mins-wait),pt=plan.at(f);
  const near=plan.passed.filter(p=>Math.abs(p.distance-plan.total*f)<=3&&dist(pt,byId.get(p.id).pt)<=9)
    .sort((a,b)=>Math.abs(a.distance-plan.total*f)-Math.abs(b.distance-plan.total*f))[0];
  return near?.id;
}
function stopLabel(id){
  const site=byId.get(id);
  return mapLabel(site.n,site.name);
}
`),
    cut('    const at=roadMoment(plan,minute);','    bySite.delete(p.id);',`    if(streetSite(plan,minute)!==p.id)continue;
    contacts.push({minute,place:stopLabel(p.id),names:[...names]});
`),
    cut('function rollEncounter(', '// Journey controls',`function rollEncounter(plan,a,b,people,random){
  const wait=plan.delay||0,duration=plan.mins-wait;
  if(!plan.total||duration<2||random()>=Math.min(.60,plan.total*.005))return null;
  const target=wait+duration*(.25+random()*.5);
  const stops=[];
  function add(id,minute){
    if(id!==a&&id!==b&&byId.has(id)&&minute>wait&&minute<plan.mins)
      stops.push({minute,place:stopLabel(id)});
  }
  if(plan.parts){
    let elapsed=0;
    for(const part of plan.parts){
      elapsed+=part.duration;
      if(part.to)add(locate(part.to),elapsed);
    }
  }else{
    for(const p of plan.passed||[]){
      const minute=wait+Math.round(duration*p.distance/plan.total);
      if(streetSite(plan,minute)===p.id)add(p.id,minute);
    }
  }
  if(!stops.length)return null;
  const stop=stops.sort((x,y)=>Math.abs(x.minute-target)-Math.abs(y.minute-target))[0];
  return {...stop,candidates:routeCandidates(plan,people)};
}
`),
    cut('  const record=config.previous;', '  function notice(){'),
    cut('    const tip=previous?', "    return '<p class=\"quiet\">'+tip", "    const tip='快速旅行直接抵达。普通旅行若遇剧情，本次旅行在遭遇地点结束。';\n"),
    ['if(me==null&&!remaining)', 'if(me==null)'],
    ['const origin=remaining?.line[0]||byId.get(me).pt;', 'const origin=byId.get(me).pt;'],
    ['esc(me==null?live.place:label(me))','esc(label(me))'],
    cut('  function pending(){\n    const q=previous;', '    const {a,b,index,ways}=route',`  function preview(mode){
    if(!canGo||!route||me==null||route.a!==me||view!=='trip'||!['fast','normal'].includes(mode))return;
`),
    ['if(!p||!byId.has(b)||b===me||me==null&&!remaining)return;', 'if(!p||!byId.has(b)||b===me)return;'],
    ['const from=me==null?live.place:label(me),to=label(b);','const from=label(me),to=label(b);'],
    ['rollEncounter(p,byId.get(a).name,byId.get(b).name,','rollEncounter(p,a,b,'],
    ['vehicle:p.name,...(a==null?{anchor}:{}),','vehicle:p.name,'],
    ['request:{mapNames:true,carry:false','request:{carry:false'],
    ["services,viaStop:p.viaStop||'',signature:p.signature||'',date:stamp()","services,date:stamp()"],
    ["case 'directions':if(previous)pending();else if(","case 'directions':if("],
    cut("      case 'journey':pending();","      case 'trip':"),
    cut('        else if(me==null){if(previous?.b===id)', '        else trip(me,id);',"        else if(me==null)toast('请先在正文中确定当前位置');\n"),
    cut("      case 'endTrip':",'      default:return false;'),
    cut("    if(e.data.action!=='tripForgotten')", '})();\nfunction trip(a,b,index,variant)', '  });\n  return {controls,handle};\n'),
    cut('else if(trips.active())trips.open();','replies.port1.start();')
  ];
}
