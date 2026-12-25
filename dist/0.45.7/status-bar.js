// Stored names are keys. Derived science ranks and UI labels never enter the effect.
function initialAbility(a){
 const common={进度:Number(a.progress||0),效果:String(a.detail||'').trim()};
 if(a.side==='science'){
   const level=/^Level\s*([0-6])\b/i.exec(a.rank);
   if(!level)throw Error('科学侧等级无效');
   return {体系:'科学侧',等级:Number(level[1]),...common};
 }
 const [层级,...parts]=a.rank.split(/\s*·\s*/);
 return {体系:'魔法侧',路径:a.path,层级,位阶:parts.join(' · '),魔法名:String(a.magicName||'').trim(),...common};
}
function abilityFields(name,value){
 const data={...value};
 if(data.体系==='科学侧' && Number.isInteger(data.等级)){
   const titles=['无能力者','低能力者','异能力者','强能力者','大能力者','超能力者','绝对能力者'];
   data.等级='Level '+data.等级+' · '+titles[data.等级];
 }
 return data;
}

(()=>{
const W=window.parent,D=W.document,ctx=()=>W.SillyTavern?.getContext?.()||{},host=D.createElement('div'),sh=host.attachShadow({mode:'open'});
sh.addEventListener('keydown',e=>{
  if(e.target.closest?.('input,textarea,select,[contenteditable=true],.mju-trip-confirm,[data-j-close]')||jumpDialog?.contains(e.target))e.stopPropagation();
});
W.__MOJIN_STATUS_OWNER__?.destroy?.();
host.id='mojin-status-bar';host.style.cssText='width:100%;min-width:0;flex:none';
const BUNDLE_VERSION="0.45.7";
const themes=['academy','tokiwadai','arcana','dark'],names=['学园都市','常盘台','魔法秘仪','暗部档案'];
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let page='',theme=0,prev='',key='',scroll=0,dead=false,historyMode=null,beforeHistory=null,appearanceRevision=0;
const labels=['剧情'],en=['STORY'];const plotViews=['main','changes'];let view='main';
const paths=['M12 13a5 5 0 1 0 0-10 5 5 0 1 0 0 10M3 22a9 8 0 0 1 18 0','M9 12a4 4 0 1 0 0-8 4 4 0 1 0 0 8M2 21a7 7 0 0 1 14 0M16 4q7 4 0 8m2 3q4 1 4 6','M3 4h18v5H3zM5 9v11h14V9M10 13h4','M5 5h12a4 4 0 0 1 0 8H7a3 3 0 0 0 0 6h11M2 5h3M18 17l3 2-3 2','M12 12C-4-9 2 18 7 14c-7 7 3 10 5-2Zm0 0c16-21 10 6 5 2 7 7-3 10-5-2ZM9 3l3 6 3-6','M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4M13 21h8','M12 2 3 6v6q1 7 9 10 8-3 9-10V6zM8 11h8m-4-4v8','M12 22s8-8 8-13a8 8 0 0 0-16 0c0 5 8 13 8 13M12 12a3 3 0 1 0 0-6 3 3 0 1 0 0 6','M5 15l7-7 7 7','M4 12a8 8 0 1 0 16 0 8 8 0 0 0-16 0M12 4v16M4 12h16','M10 2h4l.7 3 2.2 1.3 3-.9 2 3.5-2.3 2v2.2l2.3 2-2 3.5-3-.9-2.2 1.3-.7 3h-4l-.7-3-2.2-1.3-3 .9-2-3.5 2.3-2v-2.2l-2.3-2 2-3.5 3 .9L9.3 5zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0'];
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>';
const entries=o=>Object.entries(o||{}),safe=v=>esc(String(v??'').replace(/<rt>.*?<\/rt>|<\/?ruby>/gi,''));
const art='<svg class="orbit" viewBox="-128 -128 256 256" fill="none" stroke="currentColor"><g stroke-width=".75"><circle r="117"/><circle r="111" stroke-dasharray="1 3"/><circle r="87"/><circle r="53" stroke-dasharray="2 6"/><path d="M0-121 105 60H-105ZM0 121 105-60H-105ZM-128 0H128M0-128V128"/><ellipse rx="123" ry="38" transform="rotate(-31)"/><ellipse rx="123" ry="38" transform="rotate(31)"/></g><circle r="6" fill="currentColor"/></svg>';
const petals='<svg class="orbit" viewBox="-110 -110 220 220">'+[0,72,144,216,288].map(n=>'<path transform="rotate('+n+')" d="M0 0 Q-56 -54 -17 -93 L0 -86 17 -93 Q56 -54 0 0 M0 0V-66"/>').join('')+'<circle r="102"/><circle r="97" stroke-dasharray="2 5"/></svg>';
const blocks='<svg class="orbit" viewBox="0 0 220 220">'+Array.from({length:30},(_,i)=>'<path stroke-width="'+(i%4+1)+'" d="M'+(i*6+16)+' 55v105"/>').join('')+'</svg>';
const city='<svg class="orbit" viewBox="0 0 260 160"><circle cx="152" cy="72" r="67"/><circle cx="152" cy="72" r="60" stroke-dasharray="2 6"/><path d="M0 142H260M12 132H244M165 118V15M162 44H168M161 59H169M162 53L153 125H177L168 53ZM145 118H185M23 130V97H34V79H55V116H64V54H75V43H81V54H92V103H101V86H121V111H131V99H143V124M188 125V83H206V111H215V61H238V124"/><path stroke-dasharray="1 6" stroke-width="5" d="M74 68V120M83 68V120M40 87V112M197 91V115M224 70V122"/></svg>';

const css=":host{display:block;position:relative;container-type:inline-size;isolation:isolate;z-index:12;margin:4px 0;font:calc(14px * var(--text-scale,1))/1.55 \"Microsoft Yahei\",sans-serif;text-align:left}\n*{box-sizing:border-box;min-width:0}\n.ui{--bg:#0a1727;--card:#10233a;--ink:#e5f4ff;--soft:#9cb5ca;--a:#6ee9e2;--b:#428af5;--rad:12px;--edge:color-mix(in srgb,var(--a) 19%,var(--bg));--tint:color-mix(in srgb,var(--a) 10%,var(--card));color:var(--ink);color-scheme:dark}\n.tokiwadai{--bg:#fffaf3;--card:#fffefd;--ink:#512f3c;--soft:#846472;--a:#a44162;--b:#d59d68;--rad:18px;color-scheme:light;font-family:\"Songti SC\",SimSun,serif}\n.arcana{--bg:#191425;--card:#29203c;--ink:#fff4e4;--soft:#c2aecb;--a:#efc787;--b:#a775eb;--rad:5px;font-family:Georgia,\"Songti SC\",serif}\n.dark{--bg:#121416;--card:#1f2226;--ink:#f4eee9;--soft:#bab4ad;--a:#ff8873;--b:#a5342c;--rad:1px}\nbutton,input{font:inherit;color:inherit;border:none;background:none}button,summary{cursor:pointer;transition:background .16s,color .16s}button:focus-visible,summary:focus-visible,input:focus{outline:2px solid var(--a);outline-offset:-2px}\nsvg{width:17px;height:17px;flex:none;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round;vertical-align:middle}\nsmall,label,time{color:var(--soft);font:calc(11px * var(--text-scale,1))/1.5 'Cascadia Mono',Consolas,monospace;letter-spacing:.04em}\n.dock,.panel{border:1px solid var(--edge);border-radius:var(--rad);background:var(--bg);box-shadow:0 6px 22px #0002;overflow:hidden}\n.dock{width:100%;padding:9px 14px;display:grid;grid-template-columns:40px auto 1fr auto 18px;align-items:center;gap:14px;text-align:left;background:linear-gradient(110deg,color-mix(in srgb,var(--b) 21%,var(--bg)),var(--bg) 49%,var(--card));position:relative}\n.dock:before,.panel:before{content:'';position:absolute;top:0;left:0;width:100%;height:2px;background:linear-gradient(90deg,var(--a),var(--b) 40%,transparent 78%)}\n.dock:hover{border-color:var(--a)}.dock small,.dock b,summary b,summary small,.rank{display:block;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}\n.dock small{font-size:calc(11px * var(--text-scale,1));margin-top:3px}.clock{font:600 calc(22px * var(--text-scale,1))/1.1 Consolas,monospace;letter-spacing:.03em}.loc{border-left:1px solid var(--edge);padding-left:14px}.loc svg{margin-right:5px;width:14px}.rank{max-width:140px;text-align:right;font-weight:600}.rank,.dock svg,header svg,.step time,h3 small,.hero small{color:var(--a)}\n.face{display:grid;place-items:center;flex:none;width:38px;height:38px;border:1px solid var(--a);border-radius:50%;font:600 calc(18px * var(--text-scale,1)) Georgia,serif;color:var(--a);background:linear-gradient(145deg,var(--tint),var(--bg));outline:1px solid var(--edge);outline-offset:3px;overflow:hidden}\n.face img{width:100%;height:100%;object-fit:cover}\n.panel{position:absolute;bottom:calc(100% + 5px);left:0;right:0;box-shadow:0 14px 50px #0005}\n\nheader,nav,nav button,h3,.hero,summary,.step{display:flex;align-items:center;gap:10px}header{padding:12px 15px;background:linear-gradient(105deg,var(--card),var(--bg))}header b{letter-spacing:.12em}header small{font-size:calc(10px * var(--text-scale,1));letter-spacing:.12em}header button{padding:5px 9px;border-radius:6px}header button:first-of-type{margin-left:auto;color:var(--a);background:var(--tint);font-size:calc(12px * var(--text-scale,1))}\nnav{gap:0;border-block:1px solid var(--edge)}nav button{flex:1;justify-content:center;gap:5px;padding:11px 0;color:var(--soft);font-size:calc(13px * var(--text-scale,1));white-space:nowrap}\nnav [aria-pressed=true]{color:var(--a);background:linear-gradient(transparent,var(--tint));box-shadow:inset 0 -2px var(--a)}\nnav button:hover,summary:hover,header button:hover{background:var(--tint)}\n.readout{max-height:min(49dvh,470px);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--edge) transparent;padding:14px;overflow-wrap:anywhere}\n.hero,article,details,input{border:1px solid var(--edge);border-radius:var(--rad);background:var(--card)}\n.hero{isolation:isolate;position:relative;overflow:hidden;gap:20px;padding:22px 24px;color:var(--soft);font-size:calc(13px * var(--text-scale,1));background:radial-gradient(ellipse at 90% 15%,color-mix(in srgb,var(--b) 27%,transparent),transparent 70%),linear-gradient(90deg,var(--card),transparent),repeating-linear-gradient(90deg,transparent 0 21px,var(--edge) 22px),repeating-linear-gradient(transparent 0 21px,var(--edge) 22px)}\n.hero .face{width:68px;height:68px;font-size:calc(32px * var(--text-scale,1));outline-offset:5px}.orbit{position:absolute;width:220px;height:220px;right:-12px;top:-44px;opacity:.35;color:var(--a);z-index:-1}\n.tokiwadai .hero{background:linear-gradient(115deg,#fff,#f6e1df)}.dark .face{border-radius:3px}.dark .orbit{transform:rotate(45deg)}.arcana .hero{border-style:double;border-width:3px}\nh2{color:var(--ink);margin:2px 0;font-size:calc(23px * var(--text-scale,1));letter-spacing:.09em}\n.bio{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:10px;margin-top:10px}\narticle{padding:14px}h3{margin:0 0 6px;font-size:calc(14px * var(--text-scale,1))}h3:before{content:'';width:3px;height:14px;background:var(--a)}h3 small{margin-left:auto;font-size:calc(10px * var(--text-scale,1));letter-spacing:.13em}\n.field{padding:8px 0;white-space:pre-wrap}.field+.field,.step{border-top:1px solid var(--edge)}label{display:block;font-size:calc(12px * var(--text-scale,1));margin-bottom:3px;color:var(--a)}\ninput{width:100%;padding:9px 12px}details{margin-top:9px;overflow:hidden}summary{padding:12px 15px;list-style:none}summary::-webkit-details-marker{display:none}summary .face{width:29px;height:29px;font-size:calc(14px * var(--text-scale,1));margin-right:5px}summary div{flex:1}em{font:calc(12px * var(--text-scale,1)) sans-serif;color:var(--a);background:var(--tint);padding:5px 9px;border-radius:6px;max-width:32%;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}em:empty{display:none}\ndetails:not([open]) summary svg,.dock:has(.dock-toggle[aria-expanded=true])>svg{transform:rotate(180deg)}.in{padding:0 12px 10px}.step{padding:9px 0}.step small{margin-left:auto}.empty{display:grid;justify-items:center;gap:10px;padding:36px 0;color:var(--soft)}.empty svg{width:32px;height:32px;color:var(--a)}\n@container(max-width:690px){nav button{flex-direction:column;font-size:calc(11px * var(--text-scale,1));padding:8px 0}.bio{grid-template-columns:1fr}.rank{max-width:88px}}\n@container(max-width:490px){header small,.rank{display:none}.dock{grid-template-columns:34px auto 1fr 16px;padding:9px;gap:8px}.clock{font-size:calc(17px * var(--text-scale,1))}.dock small{font-size:calc(10px * var(--text-scale,1))}.face{width:30px;height:30px}.loc{padding-left:8px}.hero{padding:18px;gap:15px}.hero .face{width:46px;height:46px}.orbit{right:-70px;opacity:.22}.readout{padding:9px}nav button{letter-spacing:-.04em;font-size:calc(10px * var(--text-scale,1))}.step{flex-wrap:wrap;gap:6px}.step small{font-size:calc(10px * var(--text-scale,1))}.step span{flex:1}.hero h2{font-size:calc(19px * var(--text-scale,1))}}\n@media(prefers-reduced-motion:reduce){.panel{animation:none}}\r\n.academy .orbit{height:100%;width:44%;top:0;right:0;stroke-width:1.3}.tokiwadai .orbit{stroke-width:1;opacity:.22}.dark .orbit{transform:none;opacity:.2}.dark h2{font-family:monospace}.arcana h3{letter-spacing:.12em}\n@container(max-width:490px){.academy .orbit{opacity:.18}.hero{font-size:calc(12px * var(--text-scale,1))}header{padding:8px}header button{font-size:calc(12px * var(--text-scale,1))}.readout{max-height:42dvh}}\n@media(max-height:540px){.readout{max-height:32dvh}header{padding:3px 8px}nav button{padding:5px 0}}\r\n\n.switch{display:flex;gap:4px;padding:4px;background:var(--card);border:1px solid var(--edge);border-radius:var(--rad)}\n.switch button{flex:1;color:var(--soft);font-size:calc(13px * var(--text-scale,1));padding:10px 0;border-radius:calc(var(--rad)*.7)}\n.switch [aria-pressed=true]{background:var(--tint);color:var(--a);font-weight:bold}\n.route{--tone:var(--a);border-inline-start:3px solid var(--tone)}\n.hot{background:linear-gradient(110deg,color-mix(in srgb,var(--a) 12%,var(--card)),var(--card) 72%)}\n.route>summary small,.point time{color:var(--tone);letter-spacing:.06em}\n.route>summary b{font-size:calc(18px * var(--text-scale,1));margin-top:3px;white-space:normal}\n.route p{margin:0 2px 12px;line-height:1.75}\n.trail{padding:10px 3px 0;border-top:1px solid var(--edge)}\n.point{display:grid;grid-template-columns:56px 1fr;position:relative;padding:8px 0;font-size:calc(13px * var(--text-scale,1))}\n.point time{font:calc(12px * var(--text-scale,1))/1.7 monospace}\n.point div{padding-left:14px}\n.point:before,.point:after{content:\"\";position:absolute;left:54px;top:0;bottom:0;width:1px;background:var(--edge)}\n.point:after{left:51px;top:15px;width:7px;height:7px;border-radius:50%;background:var(--tone)}\n.point:last-child:before{bottom:calc(100% - 18px)}\n.more{background:transparent;border:none;margin-top:4px}.more summary{padding:7px 0;font-size:calc(12px * var(--text-scale,1));color:var(--soft)}.more .in{padding:0}\n.jump{display:flex;align-items:center;gap:6px;color:var(--a);padding:6px 9px;background:var(--tint);border-radius:9px;margin-top:5px;font-size:calc(12px * var(--text-scale,1))}\n.change{margin-top:10px;line-height:1.8}.change h3{flex-wrap:wrap}.change.mark{border-color:var(--a);background:var(--tint)}\n.readout>h3{margin:16px 3px 4px}\n@container(max-width:490px){nav button{font-size:calc(12px * var(--text-scale,1))}.route>summary b{font-size:calc(16px * var(--text-scale,1))}.switch button{font-size:calc(12px * var(--text-scale,1))}}\r\n.face{position:relative;overflow:hidden}.face img{position:absolute;inset:0}\n.hero .face{width:calc(68px * var(--pc,1));height:calc(68px * var(--pc,1))}\nsummary .face{width:calc(36px * var(--npc,1));height:calc(36px * var(--npc,1))}\n.prefs{display:grid;gap:10px}.prefs label,.tools{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 0}\n.prefs select,.prefs button{font:inherit;color:var(--ink);border:1px solid var(--edge);background:var(--bg);border-radius:9px;padding:8px}\n.prefs select{width:61%}.prefs p,.prefs small{text-align:center;color:var(--a);margin:6px 0}.prefs input[hidden]{display:none}\n.tools{justify-content:flex-start;flex-wrap:wrap}.tools .face{width:54px;height:54px}.tools button{font-size:calc(13px * var(--text-scale,1))}\n@container(max-width:490px){.hero .face{width:calc(46px * var(--pc,1));height:calc(46px * var(--pc,1))}}\r\n.panel{animation:none;height:min(62dvh,580px);display:flex;flex-direction:column}\n.panel>header,.panel>nav{flex:none}\n.readout{flex:1;min-height:0;max-height:none;scrollbar-gutter:stable;overflow-x:hidden}\n@container(max-width:490px){.panel{height:min(57dvh,520px)}}\n@media(max-height:540px){.ui .panel{height:54dvh}}\n.faction summary b{white-space:normal;line-height:1.6}\n.faction summary{padding-block:15px}\n.faction[open]>summary{color:var(--a)}\n.faction .in{border-top:1px solid var(--edge)}\ndetails[open]>summary>svg{transform:none}\ndetails>summary>svg{transition:transform 205ms cubic-bezier(.22,.8,.25,1)}\n@supports (interpolate-size:allow-keywords){\n details::details-content{interpolate-size:allow-keywords;height:0;opacity:0;overflow:clip;transition:height 220ms cubic-bezier(.22,.8,.25,1),opacity 155ms ease,content-visibility 220ms allow-discrete}\n details[open]::details-content{height:auto;opacity:1}\n}\n@media(prefers-reduced-motion:reduce){*,details::details-content{transition:none!important;animation:none!important}}\r\n\n/* Local geometry and appearance controls */\nsummary>div{min-width:0;flex:1 1 auto}summary>svg{flex:0 0 17px;margin-inline-start:auto}\n.route>summary small{white-space:normal;overflow-wrap:anywhere;line-height:1.5}\n.route>summary b{overflow-wrap:anywhere;line-height:1.45}\ndetails:not([open])>summary>svg{transform:rotate(180deg)}\n.point{grid-template-columns:max-content minmax(0,1fr);column-gap:8px;align-items:stretch;padding:0}\n.point:before,.point:after{display:none}\n.point time{width:6ch;white-space:nowrap;padding-block:8px;letter-spacing:0;line-height:1.7;font-variant-numeric:tabular-nums}\n.route.history .point time{width:11ch}\n.point>div{position:relative;padding:8px 0 8px 13px;border-inline-start:1px solid var(--edge);overflow-wrap:anywhere;line-height:1.7}\n.point>div:before{content:'';position:absolute;inset-inline-start:-4px;top:calc(8px + .65em);width:7px;height:7px;border-radius:50%;background:var(--tone);box-shadow:0 0 0 2px var(--card);pointer-events:none}\n.point:last-child>div{border-image:linear-gradient(to bottom,var(--edge) 0 calc(8px + .65em),transparent calc(8px + .65em)) 1}\n.switch button{min-width:0;white-space:normal;overflow-wrap:anywhere;padding:9px 5px;line-height:1.4;transition:background .16s,color .16s,box-shadow .16s}\n.switch [aria-pressed=true]{box-shadow:inset 0 -2px var(--a)}\n.change h3:before,h3:before{flex:0 0 3px}.change h3 svg{flex:0 0 17px}.change h3 small{max-width:100%;overflow-wrap:anywhere}\n.hero>div{position:relative;flex:1;overflow-wrap:anywhere}.hero h2{overflow-wrap:anywhere}.orbit{pointer-events:none;opacity:.18;mask-image:linear-gradient(90deg,transparent,#000 60%)}\nheader{flex-wrap:wrap;gap:6px 10px}header b{flex:0 1 auto}header small{flex:1 1 auto}header button{flex:none}nav button{white-space:normal;line-height:1.35}\n.prefs{gap:12px}.prefs article{padding:15px;box-shadow:0 3px 14px #0001}.prefs h3{margin-bottom:12px;flex-wrap:wrap;gap:7px}.prefs h3 small{margin:0 0 0 auto;color:var(--soft);text-align:right}\n.prefs .appearance-intro{position:relative;isolation:isolate;overflow:hidden;padding:16px 17px;border:1px solid var(--edge);border-radius:var(--rad);background:linear-gradient(115deg,var(--card),var(--tint));display:grid;gap:4px}\n.appearance-intro>.orbit{width:48%;height:100%;top:0;right:0;opacity:.22}.appearance-intro>div{position:relative;max-width:100%}.appearance-intro .overline{font:calc(10px * var(--text-scale,1))/1.4 Consolas,monospace;letter-spacing:.15em;color:var(--a)}.appearance-intro strong{display:block;font-size:calc(19px * var(--text-scale,1));line-height:1.45;margin-block:3px}.appearance-intro p{margin:0;text-align:left;color:var(--soft);font-size:calc(12px * var(--text-scale,1));line-height:1.65;max-width:80%}\n.prefs .theme-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,115px),1fr));gap:8px;margin-bottom:13px}\n.prefs .theme-choice{position:relative;display:grid;gap:7px;text-align:left;min-height:70px;padding:9px;border:1px solid var(--edge);border-radius:calc(var(--rad)*.7);background:var(--bg);color:var(--ink);transition:border-color .18s,background .18s,box-shadow .18s}\n.prefs .theme-choice[aria-pressed=true]{border-color:var(--a);background:var(--tint);box-shadow:inset 0 0 0 1px var(--a)}.prefs .theme-choice:hover{border-color:var(--a)}\n.theme-choice .swatch{display:flex;gap:4px;align-items:center;min-height:15px}.swatch i{display:block;width:17px;height:12px;border-radius:3px;border:1px solid #8885;background:var(--chip)}.theme-choice .theme-name{font-size:calc(12px * var(--text-scale,1));font-weight:600;line-height:1.4;overflow-wrap:anywhere}.theme-choice .check{position:absolute;right:7px;top:7px;font-size:calc(10px * var(--text-scale,1));color:var(--a)}\n.prefs .pref-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);align-items:center;gap:10px;padding:10px 0;margin:0;border-top:1px solid var(--edge)}.prefs .pref-row>span{display:grid;gap:3px;line-height:1.4;color:var(--ink);font-family:inherit}.prefs .pref-row small{margin:0;text-align:left;color:var(--soft);font-size:calc(10px * var(--text-scale,1));letter-spacing:0;line-height:1.5}.prefs select{width:100%;min-width:0;font:inherit;font-size:calc(13px * var(--text-scale,1));min-height:35px;padding:7px 9px;background:var(--bg);border-color:var(--edge);border-radius:calc(var(--rad)*.7)}.prefs select:focus{outline:1px solid var(--a)}\n.prefs .avatar-preview{display:flex;align-items:center;gap:13px;flex-wrap:wrap;padding:12px;margin:0 0 9px;border:1px solid var(--edge);border-radius:var(--rad);background:var(--bg)}.prefs .avatar-preview .face{width:56px;height:56px;flex:none}.avatar-preview .avatar-copy{flex:1;min-width:90px}.avatar-copy b{display:block;overflow-wrap:anywhere;font-size:calc(14px * var(--text-scale,1))}.avatar-copy small{display:block;text-align:left;color:var(--soft);margin:2px 0;font-size:calc(10px * var(--text-scale,1))}.prefs .tools{padding:0;justify-content:flex-start;gap:6px}.prefs button[data-action]{font-size:calc(12px * var(--text-scale,1));border-radius:calc(var(--rad)*.7);padding:8px 11px;line-height:1.4}.prefs button[data-action]:hover{border-color:var(--a);color:var(--a)}.prefs button[data-action=upload]{background:var(--tint);color:var(--a)}.prefs .prefs-footer{display:flex;align-items:center;gap:9px;flex-wrap:wrap;justify-content:space-between}.prefs-footer small{flex:1;text-align:left;overflow-wrap:anywhere;color:var(--soft)}\n@container(max-width:490px){.prefs article{padding:11px}.prefs .theme-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.prefs .pref-row{grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:6px}.prefs .appearance-intro p{max-width:100%}.appearance-intro>.orbit{opacity:.12}.hero .orbit{opacity:.1}.route>summary{padding:10px 9px}.point{column-gap:5px}.point>div{padding-inline-start:10px}.panel>header{gap:5px}.panel>header b{letter-spacing:0}.panel>header button{padding:5px 6px}}\n@container(max-width:310px){.prefs .pref-row{grid-template-columns:1fr}.switch button{padding-inline:3px}.dock{gap:5px;padding:7px}.clock{letter-spacing:0}.route.history .point{grid-template-columns:1fr;gap:0}.route.history .point time{padding:5px 0 0}.route.history .point>div{margin-inline-start:4px;padding-top:3px}.route.history .point>div:before{top:.8em}}\n@media(prefers-reduced-motion:reduce){.prefs *, .switch button{transition:none!important}}\n\n/* Dock stays mounted; restrained press. The page and title slide, while the indicator glides independently. */\n.ui .dock{transform:scale(1);scale:1;transform-origin:center;transition:transform .12s ease-out,border-color .16s ease;animation:none!important;flex-shrink:0}\n.ui .dock:active{transform:scale(.99)!important;scale:1!important}\n.ui nav{position:relative;--tab-index:0;--tab-visible:0;--tab-count:4;display:grid;grid-template-columns:repeat(var(--tab-count),minmax(0,1fr));align-items:stretch;overflow:hidden}\n.ui nav button{transform:none!important;scale:1!important;animation:none!important}\n.ui nav [aria-pressed=true]{box-shadow:none}\n.ui nav::after{content:'';position:absolute;pointer-events:none;height:2px;bottom:0;left:0;width:calc(100% / var(--tab-count));background:var(--a);transform:translateX(calc(var(--tab-index) * 100%));opacity:var(--tab-visible);transition:transform .24s cubic-bezier(.22,.8,.25,1),opacity .14s ease}\n.ui .panel>header{overflow:hidden}\n.ui .panel>header small{min-width:0;overflow-wrap:anywhere}\n.ui .readout.outgoing{position:absolute;pointer-events:none;z-index:2;overflow:hidden;background:var(--bg);margin:0}\n@media(prefers-reduced-motion:reduce){.ui .dock,.ui nav::after{transition:none!important}.ui .dock:active{transform:none!important}}\n\n/* Five equal tabs, independently moving English title, and local story transitions. */\n.ui .panel>header{flex-wrap:nowrap;gap:8px}\n.ui .panel>header .terminal-title{display:flex;flex:0 1 auto;align-items:center;white-space:nowrap;overflow:visible;gap:0;line-height:1.5;letter-spacing:.10em}\n.terminal-title .title-fixed{flex:none;white-space:pre}\n.terminal-title .title-slot{display:inline-grid;grid-template-columns:1fr;grid-template-rows:1fr;align-items:center;overflow:hidden;width:9.5ch;flex:none;line-height:1.5;white-space:nowrap}\n.title-slot .title-word{grid-area:1/1;display:block;white-space:nowrap;line-height:1.5;letter-spacing:inherit}\n.title-slot .title-out{pointer-events:none}\n.ui .panel>header [data-tab=toggle]{margin-left:auto;flex:none;background:transparent;color:var(--soft)}\n.ui .panel>header [data-tab=toggle]:hover{background:var(--tint);color:var(--a)}\n.ui .panel.closing{pointer-events:none}\n.ui nav button{flex:1 1 0;min-width:0}\n.switch{position:relative;--sub-index:0;overflow:hidden}\n.switch button{flex:1 1 0;box-shadow:none!important}\n.switch:after{content:'';position:absolute;left:4px;bottom:4px;height:2px;width:calc((100% - 12px)/2);background:var(--a);border-radius:2px;pointer-events:none;transform:translateX(calc(var(--sub-index) * (100% + 4px)));transition:transform 240ms cubic-bezier(.22,.8,.25,1)}\n.story-stage{position:relative;isolation:isolate;overflow:hidden;display:flow-root}\n.story-body{display:flow-root;min-width:0}\n.story-stage .story-body.outgoing{position:absolute;inset:0 0 auto;pointer-events:none;z-index:2;background:var(--bg)}\n.prefs .avatar-preview{flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px;padding:17px 12px}\n.prefs .avatar-preview .face{width:68px;height:68px}\n.prefs .avatar-copy{flex:none;width:100%;min-width:0;text-align:center}\n.prefs .avatar-copy b{text-align:center}\n.prefs .avatar-preview .tools{justify-content:center}\n@container(max-width:490px){.ui .panel>header{gap:5px}.ui .panel>header .terminal-title{display:flex;font-size:calc(9px * var(--text-scale,1));letter-spacing:.02em}.terminal-title .title-slot{width:8.8ch}.ui nav button{padding-inline:2px}}\n@container(max-width:340px){.ui .panel>header{flex-wrap:wrap}.ui .panel>header .terminal-title{order:3;flex-basis:100%;margin-left:22px}.ui .panel>header [data-tab=toggle]{margin-left:auto}}\n@media(prefers-reduced-motion:reduce){.switch:after{transition:none!important}}\n.faction summary{gap:12px;padding:12px 15px}\n.faction summary .face{border-radius:30%;font-weight:600;background:linear-gradient(135deg,var(--tint),var(--card));box-shadow:inset 0 0 0 3px var(--card);transition:border-radius .25s,transform .25s}\n.faction[open] summary .face{border-radius:50%;transform:scale(1.05)}\n@keyframes ink24{from{transform:scaleX(.15);opacity:.3}}\n@keyframes mark24{from{box-shadow:inset 0 0 0 1px var(--a),0 0 14px var(--edge)}}\n@keyframes reveal24{from{opacity:.2;transform:translateY(4px)}}\n@media(prefers-reduced-motion:no-preference){\n .ui nav [aria-pressed=true]{position:relative;box-shadow:none}\n .ui nav [aria-pressed=true]:after{content:'';position:absolute;bottom:0;left:0;right:0;height:2px;background:var(--a);animation:ink24 .25s ease-out}\n .ui details[open]>.in{animation:reveal24 .22s ease-out}\n .ui .change.mark{animation:mark24 .8s ease-out}\n .ui button:active{transform:scale(.98)}\n .ui .face img{animation:reveal24 .2s ease-out}\n .ui .switch button{transition:background-color .2s,color .2s}\n}\n@media(prefers-reduced-motion:reduce){.faction summary .face{transition:none}}\r\n\n.prefs .avatar-preview{display:flex;flex-direction:row;flex-wrap:nowrap;align-items:center;justify-content:center;text-align:left;gap:13px;padding:17px 12px}\n.prefs .avatar-preview .face{width:68px;height:68px;flex:0 0 68px}\n.prefs .avatar-preview .avatar-copy{flex:0 1 auto;width:max-content;min-width:0;max-width:calc(100% - 81px);text-align:left}\n.prefs .avatar-preview .avatar-copy b{text-align:left}\n.prefs .avatar-preview .tools{justify-content:flex-start;flex-wrap:wrap}\n@container(max-width:340px){.prefs .avatar-preview{gap:9px;padding:12px 8px}.prefs .avatar-preview .face{width:54px;height:54px;flex-basis:54px}.prefs .avatar-preview .avatar-copy{max-width:calc(100% - 63px)}.prefs .avatar-preview .tools button{padding:6px 8px}}\n.ui.theme-out{position:absolute;inset:0;z-index:8;pointer-events:none!important;user-select:none}\n.ui.theme-out *{pointer-events:none!important}\n\n.ui{font-size:calc(14px * var(--text-scale,1))}\n/* The single navigation indicator replaces the legacy per-button line. */\n.ui nav [aria-pressed=true]:after{content:none!important;animation:none!important}\n.ui .face img,.ui details[open]>.in{animation:none!important}\n.ui .readout{contain:layout paint;scrollbar-gutter:stable}\n.ui .readout.outgoing{overflow:auto;overscroll-behavior:none;contain:strict;pointer-events:none;scrollbar-gutter:stable}\n.ui .panel{isolation:isolate}\n.ui .panel .readout[data-departing]{z-index:2}\n.prefs .avatar-preview{flex-wrap:nowrap;gap:14px}\n.prefs .avatar-copy{flex:0 1 250px;width:250px;max-width:calc(100% - 82px);min-width:0;display:grid;gap:8px}\n.prefs .avatar-selector{position:relative;min-width:0;width:100%}\n.prefs .avatar-selector select{appearance:none;width:100%;font-weight:600;font-size:calc(14px * var(--text-scale,1));color:var(--ink);background:var(--tint);border:1px solid var(--edge);padding:8px 29px 8px 10px;text-overflow:ellipsis;cursor:pointer}\n.prefs .avatar-selector select:hover{border-color:var(--a)}\n.prefs .avatar-selector:after{content:'';position:absolute;right:12px;top:50%;width:7px;height:7px;border-right:1.5px solid var(--a);border-bottom:1.5px solid var(--a);transform:translateY(-70%) rotate(45deg);pointer-events:none}\n.prefs .avatar-copy .tools{gap:6px;flex-wrap:wrap}\n.prefs .avatar-copy .tools button{padding:7px 9px;white-space:normal}\n@container(max-width:340px){.prefs .avatar-preview{gap:9px}.prefs .avatar-copy{max-width:calc(100% - 63px)}.prefs .avatar-copy .tools button{padding:6px 7px}}\n@container(max-width:430px){.ui .panel>header .terminal-title{font-size:calc(9px * var(--text-scale,1));letter-spacing:0}.terminal-title .title-slot{width:10ch}}\n\n/* Timeline: a stable, compact archive control and subtle event feedback. */\n.ui .more{margin:6px 0 4px;border:0;background:transparent;border-radius:0;overflow:visible;overflow-anchor:none}\n.ui .more>summary{gap:8px;padding:7px 9px;min-height:36px;border:1px solid var(--edge);border-radius:6px;background:color-mix(in srgb,var(--tone) 4%,var(--card));color:var(--soft);transition:background-color 180ms,border-color 180ms,color 180ms;line-height:1.4}\n.ui .more>summary>div{display:flex;align-items:center;gap:7px;flex-wrap:wrap}\n.ui .more>summary .archive-count{display:inline-flex;align-items:center;padding:2px 6px;border-radius:4px;background:color-mix(in srgb,var(--tone) 12%,var(--card));color:var(--tone);font-size:0.9em;font-variant-numeric:tabular-nums}\n.ui .more>summary>svg{color:var(--tone);transition:transform 240ms cubic-bezier(.22,.8,.25,1)}\n.ui .more:not([open])>summary>svg,.ui .more.is-closing>summary>svg{transform:rotate(180deg)}\n.ui .more[open]:not(.is-closing)>summary>svg{transform:none}\n.ui .more .archive-close,.ui .more[open]:not(.is-closing) .archive-open{display:none}\n.ui .more[open]:not(.is-closing) .archive-close{display:inline}\n.ui .more[open]:not(.is-closing)>summary,.ui .more>summary:focus-visible{color:var(--tone);border-color:color-mix(in srgb,var(--tone) 45%,var(--edge))}\n.ui .more>.in{padding:0;display:flow-root}\n.ui .more.is-animating>.in{overflow:hidden;pointer-events:none}\n/* The archive has its own measured-height transition; avoid nested native transitions. */\n.ui details.more::details-content{transition:none!important;interpolate-size:numeric-only;overflow:visible}\n.ui details.more[open]::details-content{height:auto;opacity:1}\n.ui .point{border-radius:5px;transition:background-color 180ms ease}\n.ui .point time{transition:color 180ms ease}\n.ui .point>div:before{transition:transform 190ms cubic-bezier(.22,.8,.25,1),box-shadow 190ms ease;transform-origin:center}\n@media(hover:hover) and (pointer:fine){\n .ui .more>summary:hover{background:color-mix(in srgb,var(--tone) 9%,var(--card));color:var(--tone);border-color:color-mix(in srgb,var(--tone) 50%,var(--edge))}\n .ui .point:hover{background:color-mix(in srgb,var(--tone) 7%,transparent)}\n .ui .point:hover>div:before{transform:scale(1.35);box-shadow:0 0 0 3px color-mix(in srgb,var(--tone) 23%,var(--card))}\n}\n.ui .point:focus-within{background:color-mix(in srgb,var(--tone) 7%,transparent)}\n@media(prefers-reduced-motion:reduce){.ui .point,.ui .point>div:before,.ui .more>summary,.ui .more>summary>svg{transition:none!important}.ui .point:hover>div:before{transform:none}}\n\n/* Full reference dates must occupy their intrinsic width, independent of theme/font scale. */\n.ui .route .point,.ui .route.history .point{grid-template-columns:7.5em minmax(0,1fr);column-gap:8px;align-items:stretch;padding:0}\n.ui .route .point time,.ui .route.history .point time{width:auto;min-width:0;white-space:nowrap;letter-spacing:0;font-variant-numeric:tabular-nums;padding:8px 0;line-height:1.7}\n.ui .route .point>div,.ui .route.history .point>div{min-width:0;margin-inline-start:0;padding:8px 0 8px 14px;overflow-wrap:anywhere}\n.ui .route .point>div:before,.ui .route.history .point>div:before{top:calc(8px + .65em)}\n.ui .route .point.latest>div:before{box-shadow:0 0 0 3px color-mix(in srgb,var(--tone) 25%,var(--card))}\n.ui .route .point.latest .latest-badge{display:inline-block;margin-inline-start:6px;font-size:10px;line-height:1.4;color:var(--tone);white-space:nowrap;font-weight:600}\n.ui .event-position{display:grid;gap:8px;margin:2px 0 12px;padding:11px 12px;border:1px solid var(--edge);border-radius:var(--rad,6px);background:color-mix(in srgb,var(--tone) 5%,var(--card));min-width:0}\n.ui .event-position-head{display:flex;gap:8px;align-items:center;justify-content:space-between;color:var(--soft);font-size:calc(11px * var(--text-scale,1));flex-wrap:wrap}\n.ui .event-position-head b{color:var(--tone);font-weight:600}.ui .event-position-track{height:3px;background:var(--edge);border-radius:5px;overflow:hidden}.ui .event-position-track i{display:block;height:100%;background:var(--tone);border-radius:5px;transition:width 220ms ease}\n.ui .event-position-row{display:grid;grid-template-columns:minmax(0,1fr) max-content;align-items:start;gap:6px 10px;min-width:0}.ui .event-position-row small{grid-column:1/-1;color:var(--soft);font-size:calc(10px * var(--text-scale,1));letter-spacing:0}.ui .event-position-row strong{min-width:0;font-weight:600;font-size:calc(13px * var(--text-scale,1));overflow-wrap:anywhere}.ui .event-position-row time{font-size:calc(11px * var(--text-scale,1));color:var(--soft);white-space:nowrap;font-variant-numeric:tabular-nums}.ui .event-position-row.current strong{color:var(--tone)}.ui .event-position-note{font-size:calc(11px * var(--text-scale,1));color:var(--soft);overflow-wrap:anywhere;line-height:1.6}\n@container(max-width:440px){.ui .route .point,.ui .route.history .point{column-gap:5px}.ui .route .point>div,.ui .route.history .point>div{padding-inline-start:10px}.ui .event-position-row{grid-template-columns:minmax(0,1fr)}.ui .event-position-row time{white-space:normal}.ui .event-position-row small{grid-column:auto}}\n@media(prefers-reduced-motion:reduce){.ui .event-position-track i{transition:none}}\n",arcs={"ACF":"学园都市创立篇","LEM":"幻想御手篇","IDX":"禁书目录篇","BSP":"大蜘蛛篇","SIV":"卫星诱导车篇","ENG":"工科标本篇","POL":"乱杂开放篇","BLD":"吸血杀手篇","SIS":"妹妹篇","REV":"革命未明篇","ANG":"天使坠落篇","AUG":"8月31日篇","HYO":"风斩冰华篇","DAI":"大霸星祭篇","NEC":"死灵术师篇","ART":"学艺都市篇","RIN":"杠林檎篇","MAR":"火星生物篇","LAW":"法之书篇","END":"恩底弥翁篇","TRE":"树状图残骸篇","CRS":"使徒十字篇","QUE":"女王舰队篇","DRM":"天赋梦路篇","SEP":"九三〇篇","BAT":"暗部大战篇","CWD":"C文书篇","WAT":"后方之水入侵篇","GEM":"原石拯救篇","HAL":"不列颠万圣夜篇","ESC":"暗部脱逃篇","WWT":"第三次世界大战篇","NEW":"新入生篇","RAD":"探空仪要塞篇","HAW":"夏威夷篇","BAG":"巴格吉城篇","ICH":"一端览祭篇","OTH":"欧提努斯篇","MEN":"心理掌握篇","HRS":"人力资源篇","RES":"回生者篇","MON":"魔神僧正篇","GER":"圣日耳曼篇","KAM":"上里翔流篇","HOT":"大热浪篇","RET":"上里归来篇","ALE":"亚雷斯塔篇","CRO":"克劳利灾潮篇","ARM":"演算战斗服篇","GOL":"黄金黎明篇","DEM":"大恶魔篇","DIV":"神净篇","MAY":"黑暗的五月篇","ABL":"能力实演篇"},events={"ACF-621009-A":"学园都市建立","ACF-911231-A":"美国计划失败","ACF-911231-B":"苏联计划失败","SIS-130101-A":"一方通行特别班","SIS-130101-B":"御坂美琴交出DNA图谱","LAW-150101-A":"奥索拉教堂","END-160101-A":"猎户座号事故","END-160101-B":"愿望与奇迹","END-160101-C":"88人的奇迹","END-160101-D":"鸣护艾丽莎获收留","IDX-170101-A":"茵蒂克丝的监护人","TRE-170101-A":"结标淡希的能力测试","DAI-170101-A":"才人工房研究","DAI-170101-B":"Level 5晋升机会","MEN-170101-A":"蜜蚁爱愉逃离","LEM-180101-A":"能力体结晶开发","LEM-180101-B":"木山的学生受害","LEM-180101-C":"木山申请救治遭拒","ANG-180401-A":"土御门进入学园都市","ANG-180401-B":"土御门成为双面间谍","DAI-180401-A":"警策与多莉相识","DAI-180401-B":"警策看取被带走","DAI-180401-C":"食蜂与多莉相识","DAI-180401-D":"多莉死亡","DAI-180401-E":"食蜂得知处决安排","DAI-180401-F":"食蜂晋升Level 5","DAI-180401-G":"食蜂接管才人工房","DAI-180401-H":"食蜂入读常盘台","MAY-180601-A":"黑暗的五月计划失败","MAY-180601-B":"绢旗加入ITEM","IDX-180701-A":"茵蒂克丝失忆与逃亡","MEN-180701-A":"上条与蜜蚁相遇","MEN-180801-A":"上条与食蜂相遇","MEN-180801-B":"蜜蚁的短信未被看到","MEN-180801-C":"蜜蚁爱愉陷入危机","MEN-180801-D":"上条与食蜂成为好友","MEN-180801-E":"蠢动俊三追捕食蜂","MEN-180801-F":"上条为保护食蜂受重伤","MEN-180801-G":"蠢动俊三死亡","MEN-180801-H":"食蜂救活上条","MEN-180801-I":"上条无法形成食蜂的长期记忆","LEM-181001-A":"加入177支部","LEM-181001-B":"177支部办案","SIS-181201-A":"绝对能力进化实验开始","SIS-181201-B":"御坂00001号死亡","LEM-190401-A":"白井入读常盘台","LEM-190401-B":"白井与美琴相识","SIS-190511-A":"御坂9982号诞生","SIS-190511-B":"御坂9982号处理遗体","IDX-190617-A":"上条与美琴相遇","IDX-190617-B":"美琴视上条为对手","LEM-190623-A":"黑子成为美琴的室友","ABL-190701-A":"美琴赴俄罗斯演习","ABL-190705-A":"美琴返回学园都市","BLD-190708-A":"姬神秋沙进入三泽塾","LEM-190711-A":"能力开发课","LEM-190711-B":"常盘台的课堂","LEM-190711-C":"大圄的课堂","IDX-190711-A":"小萌老师的课堂","LEM-190712-A":"各校能力检查","LEM-190712-B":"四人初识与街头救援","LEM-190712-C":"黑子的失落","LEM-190712-D":"佐天找初春求安慰","IDX-190712-A":"土御门想找妹妹","LEM-190713-A":"粗眉毛事件","LEM-190713-B":"第177支部邀约","IDX-190713-A":"游戏厅邀约","LEM-190714-A":"贩卖机前的美琴","LEM-190714-B":"墨水的有效期","IDX-190714-A":"被小狗追的上条","LEM-190715-A":"呱太图案","LEM-190715-B":"试卷变成折扣券","IDX-190715-A":"借作业被撞见","IDX-190715-B":"肩部按摩仪","IDX-190716-A":"吹寄的误会","LEM-190716-A":"六花亭遗落袖章","LEM-190716-B":"美琴代班","LEM-190717-A":"调查方向错位","LEM-190717-B":"帮木山找车","LEM-190717-C":"哔哩哔哩的由来","LEM-190718-A":"支部复查","LEM-190718-B":"佐天谈起传闻","LEM-190718-C":"初春接到警告","LEM-190718-D":"商场救援与结案","LEM-190719-A":"虚空爆破事件后续","LEM-190719-B":"幻想御手调查","LEM-190719-C":"学园都市大停电","LEM-190719-D":"佐天取得幻想御手","IDX-190719-A":"进入学园都市","IDX-190720-A":"阳台相遇","LEM-190720-A":"首批使用者昏迷","LEM-190720-B":"餐厅会面","LEM-190720-C":"佐天的犹豫","IDX-190720-B":"史提尔来袭","IDX-190720-C":"月咏小萌协助治疗","LEM-190721-A":"佐天使用幻想御手","LEM-190721-B":"幻想御手交易","LEM-190722-A":"听觉与通感","LEM-190722-B":"佐天昏迷","LEM-190722-C":"木山身份暴露","LEM-190722-D":"卸载程序交给初春","LEM-190723-A":"路口拦截","LEM-190723-B":"幻想猛兽出现","LEM-190723-C":"全市播放卸载程序","LEM-190723-D":"核心摧毁","LEM-190723-E":"木山被捕","LEM-190723-F":"佐天苏醒","LEM-190723-G":"那由他的质疑","IDX-190724-A":"神裂说明记忆清除","IDX-190724-B":"上条落败昏迷","LEM-190725-A":"婚后转学","LEM-190725-B":"宿舍纪念日","IDX-190725-A":"上条尚未苏醒","LEM-190726-A":"泳池清扫","IDX-190726-A":"伤后休养","IDX-190727-A":"记忆容量的疑点","IDX-190727-B":"返回宿舍","IDX-190728-A":"自动书记启动","LEM-190728-A":"游泳社摄影","IDX-190728-B":"史提尔与神裂转而相助","IDX-190728-C":"树状图设计者坠毁","LEM-190729-A":"与重福分享便当","LEM-190729-B":"特别补习的目的","BSP-190730-A":"婚后遇袭","BSP-190730-B":"追查大蜘蛛","BSP-190730-C":"黑妻揭穿冒名者","BSP-190731-A":"固法的过去","BSP-190731-B":"黑妻的决定","BSP-190731-C":"蛇谷追查黑妻","BSP-190801-A":"固法重戴臂章","BSP-190801-B":"黑妻自首","SIV-190801-A":"诱导车失控","SIV-190801-B":"初春跳伞救援","BSP-190802-A":"美琴带客参观","BSP-190802-B":"甜品与拍卖","BSP-190802-C":"美琴登台","BSP-190802-D":"上条一行到访","ENG-190803-A":"工科标本的来历","ENG-190803-B":"小祈求救","ENG-190803-C":"博士背叛","POL-190804-A":"追查都市传说","POL-190804-B":"罗汉柏园邀约","ENG-190804-A":"公园追踪","ENG-190804-B":"集成都市破碎","POL-190805-B":"跟踪舍监","POL-190805-C":"求婚误会","POL-190805-A":"深夜地震","POL-190806-A":"春上转学","POL-190806-B":"花火大会地震","POL-190806-C":"宿舍里的西瓜","BLD-190806-A":"奥雷欧斯控制三泽塾","POL-190807-A":"自然公园地震","POL-190807-B":"枝先的求救","POL-190807-C":"木山获保释的消息","POL-190807-D":"孩子被带走","BLD-190807-A":"姬神偶遇上条","BLD-190807-B":"三泽塾对决","BLD-190807-C":"姬神恢复与能力封印","POL-190808-A":"木山决定提交资料","POL-190808-B":"第23学区的线索","POL-190808-C":"救出孩子","BLD-190808-B":"收养斯芬克斯","BLD-190808-A":"姬神转学","POL-190809-B":"澡堂招徕顾客","POL-190809-A":"学生苏醒与生日祝福","SIS-190810-A":"现金卡寻宝","SIS-190810-B":"布束称美琴为原型","SIS-190811-A":"樋口制药的记录","SIS-190812-A":"黑子辨认美琴","SIS-190813-A":"克隆人传闻","SIS-190813-B":"那由他挑战美琴","SIS-190814-A":"两道视线的来源","SIS-190815-A":"赠送呱太勋章","SIS-190815-B":"9982号死亡","SIS-190816-A":"布束透露实验进展","SIS-190817-A":"美琴追查研究设施","SIS-190818-A":"研究方委托ITEM","SIS-190819-A":"布束被捕","SIS-190819-B":"美琴独闯设施","SIS-190820-A":"10031号现身","SIS-190820-B":"上条遇见10032号","SIS-190821-A":"美琴发现树状图设计者已毁","SIS-190821-B":"上条获悉实验内容","SIS-190821-C":"茵蒂克丝请教超能力","SIS-190822-A":"铁桥劝阻","SIS-190822-B":"上条击败一方通行","SIS-190822-C":"妹妹们获安置","SIS-190823-A":"美琴承诺承担责任","SIS-190824-A":"没送出的饼干","SIS-190825-A":"火锅学习会","POL-190826-A":"枝先出院安排","REV-190826-A":"有富质疑能力崇拜","ANG-190826-A":"姬神买汉堡","REV-190827-A":"布束试图救人","REV-190827-B":"有富推动计划","REV-190827-C":"邂逅菲布理","ANG-190827-A":"海边旅行","AUG-190827-A":"最后之作留宿","REV-190828-A":"研究展览与发病","ANG-190828-A":"身份错位","AUG-190828-A":"芳川解释身份","REV-190829-A":"假配方","ANG-190829-A":"住宅被毁","AUG-190829-A":"天井的企图","REV-190830-A":"珍妮苏醒","REV-190830-B":"海外调养","ANG-190830-A":"土御门说明原委","AUG-190830-A":"一方通行重伤","AUG-190831-C":"诅咒与暑假作业","AUG-190831-A":"假海原的约定","AUG-190831-B":"项圈式电极","DAI-190901-A":"委员会成立","HYO-190901-A":"姬神到班","HYO-190901-B":"风斩现身与消散","NEC-190901-A":"埃斯特求助","RIN-190902-A":"垣根保护林檎","NEC-190902-A":"埃斯特与最后之作","ART-190902-A":"初探学艺都市","RIN-190903-A":"林檎之死","NEC-190903-A":"10046号被带走","ART-190903-A":"佐天失联","NEC-190904-A":"三方冲突与救回妹妹","ART-190904-A":"索绮特救下佐天","RIN-190905-A":"追查木原相似","DAI-190905-A":"确认宣誓人选","NEC-190905-A":"全餐落网","ART-190905-A":"园区善后与返航","MAR-190906-A":"天文台遇险","LAW-190906-A":"奥索拉求助","MAR-190907-A":"救出茵蒂克丝","LAW-190907-A":"奥索拉独自出走","LAW-190908-A":"奥索拉被交给雅妮丝","LAW-190909-A":"教堂救援","LAW-190910-A":"解读错误与阵营转移","END-190911-A":"美琴结识艾丽莎","END-190911-B":"雷蒂丽的愿望","END-190912-A":"街头相识与选拔安排","TRE-190913-A":"科学结社委托","END-190913-A":"艾丽莎优胜","DAI-190914-A":"婚后放弃派阀","TRE-190914-A":"核心部件被夺","TRE-190914-B":"黑子追击与重伤","TRE-190914-C":"残骸调查与警备行动","TRE-190914-D":"残骸销毁","END-190914-A":"演出通知","TRE-190915-A":"病房夜话","END-190915-A":"黑鸦与清教争夺歌手","TRE-190916-A":"小萌收留结标","END-190916-A":"决定登台","END-190917-A":"宣传演出事故","END-190917-B":"黑鸦带走艾丽莎与婚后报信","END-190917-C":"雷蒂丽暴露意图","END-190918-A":"空间站演唱","END-190918-B":"莎特奥拉复仇","END-190918-C":"空间站疏散","END-190918-D":"和解与合体","END-190918-E":"雷蒂丽被关押","CRS-190919-A":"使徒十字计划告破","DAI-190919-A":"开幕宣誓","DAI-190920-A":"10032号卷入追踪","DAI-190920-B":"佐天调查传闻","CRS-190920-A":"探望姬神","DAI-190921-A":"记忆异常与婚后受伤","DAI-190921-B":"警策的目标","DAI-190922-A":"外装代脑自毁","DAI-190922-B":"木原幻生死亡","DAI-190922-C":"美琴失控与上条、削板合战","DAI-190922-D":"美琴脱离控制与获救","DAI-190922-E":"食蜂与警策相见","DAI-190922-F":"多莉重逢","DAI-190922-G":"液化人影之谜","DAI-190923-A":"面包比赛与阵型溃散","DAI-190924-A":"水灾预防计划","DAI-190925-A":"意大利旅行奖与闭幕","DRM-190926-A":"呱太梦境卡","QUE-190926-A":"异常顺利的手续","DRM-190927-A":"帆风询问体验","DRM-190927-B":"美山验证预知","QUE-190927-A":"冰船出现","DRM-190928-A":"第21学区查证","DRM-190928-B":"鲭鱼之约","QUE-190928-A":"雅妮丝获救","DRM-190929-A":"结标与美山","SEP-190929-A":"一方通行出院","SEP-190929-B":"前方之风施压","SEP-190930-A":"前方之风入城","DRM-190930-A":"预警处置","SEP-190930-B":"人工天使恢复意识","SEP-190930-C":"土御门昏迷","DRM-191001-A":"舞花公园预警","BAT-191001-A":"GROUP成立","SEP-191001-A":"城市恢复秩序","DRM-191002-A":"佩罗获救","BAT-191002-A":"滨面接手余部","DRM-191003-A":"佩罗获收养","BAT-191003-A":"美铃获救与滨面加入","DRM-191004-A":"美琴与绢旗争卡","DRM-191005-A":"芙兰达营救佐天","DRM-191005-B":"弓箭猎虎毁容","BAT-191005-A":"SCHOOL追查佐天","BAT-191006-A":"SCHOOL补员","CWD-191006-A":"赴法调查","CWD-191007-A":"C文书被毁","CWD-191007-B":"阵营对立加深","BAT-191008-A":"中介落网与灭口","CWD-191008-A":"左方之地身亡","BAT-191009-A":"鲭鱼之约的消息","BAT-191009-B":"芙兰达无法回信","BAT-191009-C":"镊子争夺","BAT-191009-D":"ITEM与SCHOOL交战","BAT-191009-E":"芙兰达被俘与泄露情报","BAT-191009-F":"芙兰达死亡","BAT-191009-G":"ITEM决裂与麦野重伤","BAT-191009-H":"垣根落败","DRM-191010-A":"梦境卡调查与噩梦","WAT-191010-A":"后方之水的判断","DRM-191011-A":"操齿凉子的分身","WAT-191011-A":"英国清教调援","DRM-191012-A":"分身出逃","WAT-191012-A":"上条负伤","DRM-191013-A":"分身的选择","WAT-191013-A":"后方之水撤退","GEM-191014-A":"原石研究介入","HAL-191014-A":"教皇受伤","GEM-191015-A":"海外行动","HAL-191015-A":"召回茵蒂克丝","HAL-191016-A":"凯莉莎政变失败","GEM-191016-A":"欧雷尔斯警告","HAL-191016-B":"茵蒂克丝昏迷","ESC-191017-A":"泷壶出院","ESC-191017-B":"追查潮岸","ESC-191018-A":"滨面携泷壶出逃","ESC-191018-B":"爱华斯现身","WWT-191019-A":"全面开战","WWT-191020-A":"魔法知识被提取","WWT-191020-B":"海上补给","WWT-191021-A":"番外个体与黑翼","WWT-191022-A":"边境村落获救","WWT-191023-A":"莎夏逃亡","WWT-191024-A":"伯利恒之星升空","WWT-191025-A":"战争升级","WWT-191025-B":"美琴赴俄","WWT-191026-A":"滨面与麦野和解","WWT-191026-B":"美琴与10032号会合","WWT-191027-A":"三教联合","WWT-191028-A":"上条找到莎夏","WWT-191028-B":"加百列退场","WWT-191029-A":"右方之火败北","WWT-191029-B":"要塞解体","WWT-191030-A":"北冰洋坠落","WWT-191030-B":"白翼觉醒","WWT-191030-C":"终战宣言","NEW-191031-A":"新入生成立","ESC-191031-A":"战后返城","NEW-191031-B":"上条获救","NEW-191101-A":"护送芙蕾梅亚","NEW-191101-B":"祭拜芙兰达","NEW-191102-A":"两路追查","NEW-191103-A":"银色十字带走女孩","NEW-191103-B":"两人联手","NEW-191104-A":"救回芙蕾梅亚","NEW-191105-A":"废弃大楼危机","NEW-191105-B":"上条归来","RAD-191106-A":"宿舍重逢","RAD-191106-B":"魔法侧说明会","RAD-191107-A":"滨面的决定","RAD-191107-B":"麦野提及芙兰达之死","RAD-191107-C":"格雷姆林威胁","RAD-191108-A":"要塞偏航","HAW-191109-A":"夏威夷之行","HAW-191110-A":"总统失联","HAW-191110-B":"珍珠港会合","HAW-191111-A":"灰姑娘被带走","HAW-191111-B":"考艾岛收束","BAG-191112-A":"巴格吉城成为焦点","BAG-191113-A":"加群现身","BAG-191113-B":"供暖停摆","BAG-191114-A":"加群复仇","BAG-191114-B":"城市脱险","ICH-191115-A":"灰姑娘重组","ICH-191115-B":"芙蕾梅亚与芙罗兰","ICH-191115-C":"欧雷尔斯的交易","ICH-191116-A":"替代品救下两人","ICH-191116-B":"假托尔疑云","ICH-191116-C":"垣根再现与独角仙05","ICH-191117-A":"假情报","ICH-191117-B":"托尔告别","OTH-191118-A":"定位船之墓场","OTH-191118-B":"妖精化反转","OTH-191118-C":"世界毁灭","OTH-191119-A":"世界重组","OTH-191119-B":"保护欧提努斯","OTH-191119-C":"丹麦追捕","OTH-191120-A":"雪地告别","OTH-191120-B":"病房重逢","OTH-191121-A":"利普与遗忘的礼物","MEN-191122-A":"黑夜接到电话","OTH-191122-A":"上条出院","HRS-191123-A":"浓淡计算机","HRS-191123-B":"舞夏死讯与追查","HRS-191124-A":"芙蕾梅亚逃离","HRS-191124-B":"英雄聚集与计划失败","RES-191125-B":"清扫活动开幕","RES-191125-A":"瑟廷德丝入城","RES-191126-A":"亡者出现","RES-191126-B":"芙兰达回生者出现","RES-191127-A":"回生者调查","RES-191127-B":"芙兰达回生者与ITEM重逢","RES-191128-A":"网络失稳与都市死神","RES-191129-A":"加群提出第三条路","RES-191129-B":"芙兰达回生者终结","MON-191130-A":"魔神入城","RES-191130-A":"回生者退出视野","MON-191201-A":"魔神再度削弱","GER-191201-A":"类钻封锁","GER-191201-B":"加纳神华与死亡录像","MON-191202-A":"天台来信","KAM-191202-A":"上里入城","KAM-191202-B":"派翠西亚求助","MON-191203-A":"僧正追逐","KAM-191203-A":"放逐魔神","KAM-191204-A":"上条与上里相遇","KAM-191204-B":"姐妹困局","KAM-191205-A":"木原脑干重伤","KAM-191205-B":"派翠西亚获救","KAM-191206-A":"去鸣求助","KAM-191206-B":"木原唯一夺走右手","HOT-191207-A":"元素出现","HOT-191207-B":"高温与缺水","RET-191208-A":"上里被放逐","HOT-191208-A":"水晶塔诱饵","RET-191209-A":"府兰坦白","RET-191210-A":"上里归来","HOT-191210-A":"热浪消退","ALE-191210-A":"府兰与土御门被通缉","ALE-191211-A":"舞夏受咒","ALE-191211-B":"大楼迷途","CRO-191212-A":"亚雷斯塔形态更替","ALE-191212-A":"顶层对峙","ALE-191212-B":"驱动铠失去动力","CRO-191213-A":"科隆尊受困","ARM-191213-A":"书库离线","CRO-191214-A":"全城停摆","CRO-191214-B":"众人离城","ARM-191214-A":"莉莉丝发烧与书库恢复","CRO-191215-A":"接应修女","CRO-191215-B":"登陆与伦敦结界","CRO-191216-A":"魔神软禁","CRO-191216-B":"伦敦塔脱身","CRO-191216-C":"与545缔约","CRO-191217-A":"寻找出路","CRO-191217-B":"奥索拉打碎灵装","CRO-191217-C":"巴厘岛启程准备","CRO-191217-D":"骑士派情报","GOL-191218-A":"黄金黎明再现","GOL-191218-B":"福春报恩","DEM-191219-A":"身世真相","GOL-191219-A":"科隆尊重创上条","DEM-191219-B":"莉莉丝的奇迹","DEM-191219-C":"福春失去人形","DEM-191220-A":"爱尔兰海仪式","DEM-191220-B":"拒绝牺牲莉莉丝","DEM-191221-A":"福春复活","DEM-191221-B":"人造之树与仪式中断","DIV-191221-A":"上条失踪","DEM-191221-C":"理事长权限移交","DIV-191222-A":"龙形上条与冒名者","DIV-191222-B":"美琴唤醒食蜂","DIV-191223-A":"温莎城堡决战","DIV-191223-B":"幻想杀手归位","DIV-191223-C":"战后归途"};
const versionCss='.version-values{display:grid;grid-template-columns:1fr 1fr;gap:8px}.version-values small,.version-values strong{display:block;overflow-wrap:anywhere}.version-actions{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.version-actions button{flex:1;min-width:100px;min-height:36px;color:inherit;background:transparent;border:1px solid currentColor;border-radius:4px;cursor:pointer}.version-actions button:disabled{opacity:.45;cursor:default}.version-note{font-size:.85em;opacity:.8;margin-top:6px;overflow-wrap:anywhere}';
// UI state belongs to this chat. Never borrow portraits from other cards or chats.
const clean=x=>String(x||'').replace(/<rt>.*?<\/rt>|<\/?ruby>/gi,'');
let choice='auto',prefsKey='',prefs;
const family={
  auto:['跟随主题',''],sans:['现代黑体','"Microsoft YaHei","PingFang SC",sans-serif'],
  serif:['雅致宋体','"Songti SC",SimSun,serif'],round:['圆润字体','"YouYuan","Yuanti SC",sans-serif'],
  mono:['终端等宽','Consolas,monospace']
};
const FONTS=family;
const sizes=[75,90,100,110,125,150],values={
  effects:['full','light','off'],choice:['auto',...themes],font:Object.keys(family),scale:[90,100,110,120],
  playerPortraitScale:sizes,portraitScale:sizes,reading:['original','novel','immersive']
};
const switches=['hidePreview','places','district','people','rail','bus','motion','saved'];
const defaults={hidePreview:false,effects:'full',choice:'auto',font:'auto',scale:100,portraitScale:100,playerPortraitScale:100,
  places:true,district:true,people:true,rail:false,bus:false,saved:true};
const allowed=(k,x)=>Object.hasOwn(values,k)?values[k].includes(x):switches.includes(k)&&typeof x==='boolean';
const portraitData=x=>typeof x==='string' && x.length<400000 && /^data:image\/(?:jpeg|png|webp);base64,[a-zA-Z0-9+/]+={0,2}$/.test(x) && x.slice(x.indexOf(',')+1).length%4===0;
// Keep existing localStorage entries readable. If the browser refuses a write,
// keep that key in IndexedDB from then on, so stale localStorage cannot win.
// Load just this chat, never the entire origin or another card's portraits.
const device=(()=>{
  let active;
  const database=new Promise(resolve=>{
    let finished=false;
    const finish=db=>{
      if(finished){db?.close();return}
      finished=true;clearTimeout(timeout);resolve(db);
    };
    const timeout=setTimeout(()=>finish(null),3000);
    try{
      const open=W.indexedDB.open('mju-terminal-local-v1',1);
      open.onupgradeneeded=()=>open.result.createObjectStore('items');
      open.onerror=open.onblocked=()=>finish(null);
      open.onsuccess=()=>{
        const db=open.result;
        db.onversionchange=()=>db.close();
        finish(db);
      };
    }catch{finish(null)}
  });
  function ready(scope){
    if(active?.scope===scope)return active.loaded;
    const state=active={scope,loaded:false,items:new Map()};
    database.then(db=>{
      function done(rows=[]){
        for(const row of rows)state.items.set(row.name,row.value);
        state.loaded=true;
        if(!dead&&active===state)schedule();
      }
      if(!db)return done();
      try{
        const range=W.IDBKeyRange.bound([scope],[scope,[]]);
        const list=db.transaction('items').objectStore('items').getAll(range);
        list.onsuccess=()=>done(list.result);
        list.onerror=()=>done();
      }catch{done()}
    });
    return false;
  }
  function get(name){
    if(active?.items.has(name))return active.items.get(name);
    try{return W.localStorage.getItem(name)}catch{return null}
  }
  async function put(name,value){
    const state=active;
    if(!state?.loaded||state.scope!==key||currentScope()!==key||dead||historyMode)return false;
    if(!state.items.has(name)){
      try{
        if(value===null)W.localStorage.removeItem(name);
        else W.localStorage.setItem(name,value);
        return true;
      }catch{}
    }
    const prior=state.items.get(name);
    state.items.set(name,value);
    const db=await database;
    const ok=db&&await new Promise(resolve=>{
      try{
        const tx=db.transaction('items','readwrite');
        tx.oncomplete=()=>resolve(true);
        tx.onabort=()=>resolve(false);
        tx.objectStore('items').put({name,value},[state.scope,name]);
      }catch{resolve(false)}
    });
    if(!ok&&state.items.get(name)===value){
      if(prior===undefined)state.items.delete(name);
      else state.items.set(name,prior);
    }
    return !!ok;
  }
  return {ready,get,put};
})();

// Only the phone's own read flags and calendar pins cross this boundary.
function phoneMark(name,value){
  if(!name.startsWith('mju:phone6:')||dead||key!==currentScope())return false;
  if(value===undefined)return device.get(name)==='1';
  return device.put(name,value?'1':null);
}

const remembered=new Map();
function loadDisplay(scope){
  prefsKey='mju:terminal2:'+scope;
  let saved=remembered.get(scope);
  try{saved??=JSON.parse(device.get(prefsKey)||'{}')}catch{}
  prefs={...defaults,portraits:{}};
  for(const [k,x] of entries(saved))if(allowed(k,x))prefs[k]=x;
  for(const [k,x] of entries(saved?.portraits)){
    if((k==='@player'||/^(npc|org):[^\x00-\x1f]{1,160}$/.test(k))&&portraitData(x))prefs.portraits[k]=x;
  }
  choice=prefs.choice;
  appearanceRevision++;
}
prefs={...defaults,portraits:{}};
async function savePrefs(){
  const scope=key,copy=prefs;
  remembered.set(scope,copy);
  const saved=await device.put(prefsKey,JSON.stringify(copy));
  if(saved&&remembered.get(scope)===copy)remembered.delete(scope);
  return saved;
}
function currentScope(){
  const c=ctx(),card=c.characters?.[c.characterId];
  return JSON.stringify([c.characterId??'',card?.avatar??'',c.getCurrentChatId?.()||c.chatId||'']);
}
function readingOptions(){
  if(dead||!key||key!==currentScope()||!snapshot)return {};
  const v=snapshot.v;
  return {reading:prefs.reading};
}
function rememberReading(mode){
  if(!snapshot||currentScope()!==key||dead||historyMode||!allowed('reading',mode))return;
  prefs.reading=mode;
  savePrefs().then(ok=>{if(!ok&&!dead)W.toastr?.warning?.('当前阅读方式仅在本次会话保留。')});
  announceAppearance();
}
function announceAppearance(){appearanceRevision++;W.dispatchEvent(new W.Event('mojin-status-appearance-change'))}
function refresh(){announceAppearance();prev='';render(true)}
// The outer rim and the isolated app draw the same landscape, at the same scale.
// Cache only the active theme. The cropped bottom edge stays visible when folded.
const frameArt711=(()=>{
  // All artwork is generated locally, once per theme and layout. No animation loop.
function illustrate(theme, phone) {
  const W=phone?420:1200, H=phone?850:720, X=phone?290:596, Y=phone?305:430;
  let state=1013+theme;
  const rand=()=> (state=state*16807%2147483647)/2147483647;
  const n=v=>+v.toFixed(2), between=(a,b)=>n(a+(b-a)*rand()), pick=a=>a[Math.floor(rand()*a.length)];
  const repeat=(l,fn)=>Array.from({length:l},(_,i)=>fn(i)).join('');
  const fill=c=>c.startsWith('@')?'url(#'+c.slice(1)+')':c;
  const box=(x,y,w,h,c,a=1)=>`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill(c)}" opacity="${n(a)}"/>`;
  const dot=(x,y,r,c,a=1)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill(c)}" opacity="${n(a)}"/>`;
  const path=(d,c,a=1)=>`<path d="${d}" fill="${fill(c)}" opacity="${n(a)}"/>`;
  const stroke=(d,c,w=1,a=1)=>`<path d="${d}" fill="none" stroke="${fill(c)}" stroke-width="${w}" opacity="${n(a)}"/>`;
  const at=(x,y,s,b,r=0,a=1)=>`<g transform="translate(${n(x)} ${n(y)}) rotate(${n(r)}) scale(${n(s)})" opacity="${n(a)}">${b}</g>`;
  const use=id=>`<use href="#${id}"/>`;
  let defs='', out='';
  function gradient(id,colors,horiz=false) {
    defs+=`<linearGradient id="${id}" x2="${+horiz}" y2="${+!horiz}">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  }
  function light(id,c) {
    defs+=`<radialGradient id="${id}"><stop stop-color="${c}"/><stop offset=".42" stop-color="${c}" stop-opacity=".42"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  }
  function sky(colors,h) {
    gradient('sky',colors);
    out+=box(0,0,W,H,colors.at(-1))+box(0,0,W,h,'@sky');
  }
  const sparkle=(x,y,s,c)=>at(x,y,s,path('M0 -12Q1 -1 8 0Q1 1 0 12Q-1 1 -8 0Q-1 -1 0 -12',c));
  light('sun','#fff7cb');
  light('shine','#ffffff');
  // Layers of sunlit cumulus, with a separate rim and tufts.
  function cloud(x,y,s,base,lit) {
    let body='',edge='';
    for(let i=0;i<26;i++){
      const u=i/25, r=between(10,30)*(.2+Math.sin(u*Math.PI)), dx=i*14, dy=-Math.sin(u*Math.PI)*20-r*between(.6,1.35);
      body+=dot(dx,dy,r,base)+box(dx-r*.73,dy,1.5*r,-dy,base);
      edge+=dot(dx-2,dy-5,r+1,lit)+dot(dx+r*.67,dy-r*.64,r*.47,lit);
    }
    return at(x,y,s,edge+body+path('M-40 0Q124 -18 357 -2L300 4L87 8Z',base)+repeat(18,()=>at(between(-70,330),between(-12,26),between(.15,.83),path('M-39 0Q0 -4 48 0L-20 2Z',lit,.75))));
  }
  function skyline(dark) {
    const shades=dark?['#a84a5e','#532e48','#282438','#101827','#060f1c']:['#95d1ef','#67add8','#477fbc','#255794','#112e65'];
    gradient('win',dark?['#a8d3fc','#ed818b','#492445']:['#fffcf1','#b4e2fd','#518fda']);
    for(let j=0;j<5;j++){
      const factor=(phone?.68:1)*(.54+j*.22), base=Y+j*(phone?54:53);
      let row='';
      for(let x=-30;x<W;){
        let w=between(29,79), h=between(60,148), y=n(base-h*factor);
        let c=shades[j], side=dark?'#060c19':'#143f79', rim=dark?'#ff6854':'#ecfbff';
        let b=box(0,0,w,720,c)+box(0,0,w*.25,720,side,.45)+box(w-2,0,2,h,rim,.75);
        if(rand()>.37)b+=box(5,-7,w*.4,7,c)+box(10,-11,6,4,c);
        if(rand()>.58) {
          let top=-between(18,52);
          b+=stroke('M9 0V'+top+'M13 -6V-22',c,1.5)+dot(9,top,1.6,dark?'#ff313c':rim);
          if(dark)b+=dot(9,top,9,'@red');
        }
        const band=rand()>.5;
        if(!dark||band) b+=repeat(18,i=>box(w*.25+3,4+i*8,w*.75-6,band?3.4:1,'@win',between(.14,.74)));
        else b+=repeat(24,i=>rand()>.3?box(between(3,w*.56),5+i*6,between(3,w*.36),between(1,3),pick(['#ffe2a4','#fff','#a8cfff','#ff5558']),between(.13,.85)):'');
        b+=repeat(Math.floor(w/10),i=>box(w-7-i*7,1,band?1:3,144,band?c:'@win',band?.9:.45));
        row+=at(x,y,factor,b);
        x+=(w+between(0,6))*factor;
      }
      out+=row;
      if(j===1)out+=dot(X,Y,440,dark?'@red':'@sun',dark?.56:.18);
    }
  }
  function turbine(x,y,s,rot) {
    gradient('blade'+s,['#fff','#e9f9ff','#83b3e9'],true);
    const blade=path('M-5 -4L-11 -43L-8 -72L-2 -175L1 -186L4 -81L6 -46L4 -14L3 -5Z','#fffeff')
      +path('M-5 -4L-11 -43L-8 -72L1 -186L-4 -55L0 -7Z','#abcfee')
      +path('M-3 -156L-2 -169L1 -169L2 -156Z','#ff8065')+stroke('M-7 -63L0 -176','#d9eeff',1.25);
    return at(x,y,s,path('M-5 0L-13 382H12L5 0Z','@blade'+s)+stroke('M-5 0L-13 382','#6694cd',1.1)
      +box(-8,141,15,2,'#9ac6e1')+box(-9,194,18,2,'#9ac6e1')
      +at(0,0,1,box(-7,-9,35,22,'@blade'+s)+dot(23,2,11,'@blade'+s),-8)
      +repeat(3,i=>at(0,0,1,blade,i*120+rot))+dot(-1,1,11,'#bcd8ea')+dot(0,-1,10,'@blade'+s)+dot(3,-3,5,'#fff'));
  }
  function train() {
    // Skew and taper each carriage towards a common vanishing point.
    gradient('glass',['#183777','#4681b9','#78a9d6']);
    gradient('bridge',['#b3dae7','#7c9bb6','#283d70','#122653']);
    const van=phone?-52:60, vy=phone?417:607, max=phone?.76:1.27, slope=phone?.155:.115;
    function proj(x,y){return [n(van+x),n(vy-x*slope+y*x*max/(W-van))].join(' ')}
    function rect(x,y,w,h,c,a=1){return path('M'+proj(x,y)+'L'+proj(x+w,y)+'L'+proj(x+w,y+h)+'L'+proj(x,y+h)+'Z',c,a)}
    const len=W-van+60;
    let b='';
    for(let u=len;u>40;u*=.64) {
      b+=rect(.81*u,15,.039*u,460,'#243c64')+rect(.84*u,20,.012*u,460,'#627fa8')+rect(.8*u,12,.065*u,18,'#14274d');
      let x=.643*u, w=.352*u;
      b+=rect(x,-60,w,55,'#e7f8ff')+rect(x,-67,w,7,'#93bddc')+rect(x,-64,w,4,'white')
        +rect(x,-22,w,7,'#008de3')+rect(x,-26,w,2,'#00c4ea')+rect(x,-11,w,6,'#446997')
        +rect(x+w*.15,-71,w*.34,4,'#cedeea');
      for(let i=0;i<12;i++){
        let a=x+w*(.011+i/12);
        if(i%4===1)b+=rect(a,-57,w*.073,48,'#7094af')+rect(a+w*.004,-56,w*.065,46,'#c7e4f6')+rect(a,-22,w*.072,7,'#0099de')+rect(a+w*.035,-56,w*.003,47,'#5a7898');
        b+=rect(a+w*.005,-51,w*.06,20,'@glass')+rect(a+w*.009,-49,w*.05,2,'#d9fdff',.54);
      }
      b+=rect(x+w,-53,.006*u,43,'#1a3563');
    }
    b+=rect(1,-5,len,30,'@bridge')+rect(1,-6,len,3,'#fdf9ed')+rect(1,7,len,2,'#395685')+rect(1,19,len,6,'#142649');
    for(let u=len;u>32;u*=.81){
      b+=rect(u,-93,u*.004,93,'#2e5482')+rect(u*.975,-88,u*.03,3,'#304778');
    }
    return b+stroke('M'+proj(1,-86)+'L'+proj(len,-86)+'M'+proj(1,-77)+'L'+proj(len,-77),'#304778',1.1);
  }
  function city() {
    sky(['#0050aa','#0787e7','#16b4fa','#9be6ff','#fff6df'],Y+62);
    out+=dot(W*.81,92,290,'@shine',.27)+dot(X-12,Y,phone?102:226,'@shine',.68);
    out+=stroke(phone?'M-20 348L405 74':'M30 431L834 0','white',1,.75)+
      path(phone?'M-10 357L382 89L12 351Z':'M56 437L774 32L70 437Z','white',.63);
    out+=cloud(-120,Y-7,phone?.52:1.08,'#d1edff','#fff')+cloud(X-180,Y-35,phone?.46:.69,'#e4f3ff','#fff')
      +cloud(X-24,Y-50,phone?.76:1.18,'#d6f2ff','#fff')+cloud(W-(phone?86:210),Y-90,phone?.72:1.5,'#c8edff','#fff');
    if(!phone)out+=cloud(966,139,.94,'#c7ecfd','#fff')+cloud(-224,240,.72,'#c7ecfd','#fff');
    out+=repeat(28,()=>at(between(phone?253:405,W),between(Y-180,Y),between(.1,1.1),path('M-75 1Q-30 -6 0 -3L73 0L12 2Z','white',.58),-4));
    gradient('blimp',['#fff','#f3fbff','#99cbef','#4174b6']);
    const airship=path('M-55 1Q-19 -29 53 -6L65 -16V14L52 7Q-22 26 -55 1Z','@blimp')
      +path('M-55 1Q-16 3 57 -1L73 1L57 3Q-11 7 -55 1Z','#3980ba')+box(-17,13,27,5,'#477ba7')+path('M51 -5L63 -14V-4Z','#1462ac');
    out+=at(phone?238:510,phone?85:110,phone?.44:.76,airship,-9);
    if(!phone)out+=turbine(47,373,.43,-7)+turbine(1082,340,.6,21);
    out+=turbine(phone?43:764,phone?297:337,phone?.26:.48,21);
    skyline(false);
    out+=turbine(X,phone?203:256,phone?.6:1.04,phone?-10:15)+train();
    out+=dot(phone?177:267,phone?361:479,phone?72:220,'@sun',.66);
    out+=repeat(phone?6:10,i=>at(X+between(-110,120),between(125,300),between(.25,.8),path('M-15 -4Q-3 -3 0 0Q6 -7 17 -7Q8 -6 0 4Z','#fff'),between(-20,20)));
    if(phone)out+=box(0,485,W,H-485,'#082457',.47);
  }
  function school(){
    sky(['#743858','#bf6377','#ffae87','#ffe6aa','#fff2d9'],Y+43);
    gradient('roof',['#87495d','#592e4b','#683753']);
    gradient('brick',['#b8685a','#dd8b70','#ac5455','#713247']);
    gradient('glass',['#6b3b57','#aa5664','#ffce91']);
    gradient('spire',['#e89a78','#9b4b58','#612c48','#3f2543'],true);
    gradient('tower',['#fff2b5','#ffd79a','#ee9574','#a44854'],true);
    const cream='#ffe2b0', wine='#783448', gold='#ffbd7b';
    light('pink','#ff99ad');
    out+=dot(X-64,Y-81,phone?150:340,'@sun')+dot(X-81,Y-78,phone?32:64,'#fff8d7')+
      cloud(-64,Y,1.42,'#ffd39f','#fff0b8')+cloud(W-324,Y-24,1.2,'#ffdca8','#fff4c5');
    out+=repeat(47,()=>at(between(0,W),between(103,Y-50),between(.24,1.12),path('M-116 0L-7 -4L46 -3L130 0L-12 2Z','#ffe9bf',between(.09,.36)),-6));
    out+=repeat(7,()=>at(X-between(43,phone?93:150),between(Y-204,Y-113),between(.27,.77),stroke('M-12 -3Q-5 -4 0 1Q7 -6 15 -6',wine,2.4),between(-17,10)));
    defs+=`<pattern id="masonry" width="20" height="10" patternUnits="userSpaceOnUse"><path d="M0 0H20M0 5H20M6 0V5M16 5V10" stroke="#682e42" opacity=".25" fill="none"/></pattern>
      <g id="arch">${path('M-11 0V-29A11 11 0 0 1 11 -29V0Z','@glass')+stroke('M-11 0V-29A11 11 0 0 1 11 -29V0ZM0 0V-40M-11 -27H11M-11 -14H11M-14 0H14',cream,2.5)+stroke('M-14 -25V-29A14 14 0 0 1 14 -29V-25',gold,2)+box(-3,-45,6,7,cream)+box(-14,1,28,3,wine)}</g>`;
    let facade=path('M-650 0L-616 -60H616L650 0Z','@roof')+box(-626,-63,1252,4,gold)
      +repeat(25,i=>at((i-12)*51,-6,.83,path('M-18 0V-30L0 -56L18 -30V0Z','#c77664')+use('arch')+stroke('M-22 -26L0 -55L22 -26',cream,3)))
      +box(-650,0,1300,490,'@brick')+box(-650,0,1300,402,'@masonry')
      +repeat(4,j=>at(0,j*69,1,box(-650,0,1300,6,cream)+box(-650,6,1300,5,wine,.79)
        +repeat(31,i=>at((i-15)*42,60,1,use('arch')+box(-22,-50,3,50,gold)))));
    const roof=path('M-55 -163C-16 -210 -10 -265 0 -318C10 -265 16 -210 55 -163Z','@spire')
      +stroke('M-55 -163Q-20 -199 0 -318Q20 -199 55 -163M-31 -160L0 -318L31 -160M0 -286V-160',gold,1.6)
      +stroke('M0 -300V-361M-11 -345H11',wine,2.7)+dot(0,-315,6,gold)+sparkle(0,-317,1.1,cream)
      +path('M-15 -162L0 -204L15 -162Z',cream)+dot(0,-177,6,wine);
    const clock=dot(0,0,37,wine)+dot(0,0,34,cream)+dot(0,0,31,'#fff2cc')+
      repeat(60,i=>at(0,0,1,box(-.7,-30,1.4,i%5?2:5,wine),i*6))
      +stroke('M13 14L0 0L-5 23','#55273b',3.1)+dot(0,0,3.6,wine);
    const portico=path('M-123 8L0 -83L123 8Z','@roof')+path('M-113 10L0 -63L113 10Z',cream)
      +path('M-90 3L0 -55L90 3Z','#cd7963')+dot(0,-21,17,cream)+dot(0,-21,12,wine)+dot(0,-21,7,gold)
      +stroke('M-123 1L0 -85L123 1',cream,4)+box(-112,10,224,264,'@brick')+box(-108,20,216,238,wine)
      +repeat(5,i=>at((i-2)*41,86,1.35,use('arch')+at(0,60,1,use('arch'))))
      +repeat(6,i=>at((i-2.5)*41,13,1,box(-8,0,16,264,'@tower')+box(-12,0,24,6,gold)+box(-10,7,20,4,cream)))
      +box(-119,10,238,6,gold)+box(-120,8,240,3,cream);
    const tower=box(-48,-162,96,192,'@tower')+roof+box(-56,-163,112,7,cream)+box(-51,-156,102,6,wine)
      +at(0,-114,.89,clock)+box(-52,-71,104,5,cream)+portico;
    out+=at(X,phone?334:462,phone?.72:1.06,facade+tower);
    out+=dot(X-92,Y-48,phone?83:166,'@sun',.76)+dot(X-101,Y-48,63,'@shine',.44);
    // Foreground framing. Each branch tapers into smaller clusters of five-petal blossoms.
    defs+='<g id="flower">'+repeat(5,i=>at(0,0,1,'<path d="M0 0C-4 -2 -6 -8 -2 -10L0 -8L2 -10C6 -8 5 -3 0 0Z"/>',i*72))
      +dot(0,0,2.3,'#ed7e86')+repeat(5,i=>at(0,0,1,dot(0,-3,.72,'#ffd995'),i*72))+'</g>';
    function flowers(x,y,sz) {
      return at(x,y,sz,repeat(14,i=>at(between(-30,30),between(-24,24),between(.42,1.38),
        '<g fill="'+pick(i<7?['#d36480','#f4959c','#b44160']:['#fff2d6','#ffdbce','#ffebda','#ffb2b1'])+'">'+use('flower')+'</g>',between(0,72))));
    }
    function bough(x,y,r,s){
      let branch=path('M0 0Q107 29 221 -18Q130 37 81 29L0 41Z','#52203c')+stroke('M19 12Q139 40 219 -18','#9c4556',3);
      for(let i=0;i<8;i++){
        let a=38+i*21, b=a+between(32,110), end=between(-42,88);
        branch+=stroke('M'+a+' 12Q'+(b-40)+' 22 '+b+' '+end,'#53213c',3.2)+flowers(b,end,between(.6,1.31));
      }
      return at(x,y,s,branch+flowers(35,0,1.45)+flowers(88,15,1.46),r);
    }
    const floor=phone?463:584;
    out+=box(0,floor,W,400,'#56263e')+box(0,floor,W,4,cream)+repeat(Math.ceil(W/10),i=>dot(i*10,floor+between(1,12),between(13,26),pick(['#8a344a','#722442','#a44557'])));
    out+=repeat(phone?135:420,()=>at(between(0,W),floor+between(-22,19),between(.24,1.16),path('M0 0Q-8 -6 -3 -10Q3 -8 0 0',pick(['#ae3b50','#ff9d82','#d96364','#fcbd8a']),.61),between(-85,85)));
    if(phone)out+=bough(468,92,173,.53)+bough(-49,418,-39,.69)+bough(483,513,213,.83);
    else out+=bough(1252,74,177,1.37)+bough(-125,0,44,.79)+bough(-96,519,-15,1.23)+bough(1274,566,199,1.36);
    out+=repeat(phone?48:112,()=>at(between(0,W),between(0,H),between(.24,1.4),path('M0 0Q-9 -9 -2 -12L0 -10L2 -12Q7 -5 0 0','#ffebd9'),between(0,360),between(.4,.98)));
    out+=dot(X-34,Y-133,233,'@pink',.23);
  }
  function arcana(){
    const gold='#ffcf80', ivory='#fff0c8', lilac='#d4baff', V=phone?225:278, scale=phone?.448:.778;
    light('amethyst','#725dd0');light('aura','#ffa762');light('violet','#edd1ff');
    sky(['#090e2b','#1d1844','#503979','#ad668f','#fbb88a'],Y+144);
    out+=dot(X,V,342,'@amethyst',.64);
    out+=repeat(69,()=>{
      const x=between(-60,W+50),y=Y-x*.31+between(-100,106);
      return dot(x,y,between(24,145),pick(['@violet','@amethyst','@amethyst']),between(.08,.34));
    });
    out+=repeat(phone?365:770,()=>dot(rand()*W,rand()*(Y+140),between(.14,1.27),pick([ivory,lilac,'#fff']),between(.21,1)));
    out+=repeat(23,()=>{
      const x=between(0,W),y=between(0,Y+60),s=between(.15,.84);
      return dot(x,y,s*18,'@violet',.63)+sparkle(x,y,s,ivory);
    });
    const ring=(r,w=.95,a=1,c=gold)=>`<circle r="${r}" stroke="${c}" stroke-width="${w}" opacity="${a}" fill="none"/>`;
    const poly=(count,r,skip,angle=0)=>stroke('M'+repeat(count,i=>{
      let rad=Math.PI*(2*i*skip/count+angle/180-.5);
      return [n(r*Math.cos(rad)),n(r*Math.sin(rad))].join(' ')+' ';
    })+'Z',gold,1.1,.88);
    const mark=path('M0 -20L6 -1L0 20L-6 -1Z','#422958')+stroke('M0 -20L6 -1L0 20L-6 -1ZM0 -14V14',ivory,1.35)+dot(0,0,2,gold);
    const rim=ring(216,1,.75)+ring(211,1.6)+ring(194,.95)+ring(189,.9)+ring(169,1.5)+ring(166,1)+ring(137,1.4)+ring(131)
      +repeat(90,i=>at(0,0,1,stroke('M0 -211V-'+(i%15===0?194:i%5===0?199:205),ivory,i%5===0?1.7:.85),i*4))
      +repeat(24,i=>at(0,0,1,stroke('M-20 -174Q0 -201 20 -174L0 -168Z',gold,.9,.9)+dot(0,-181,2.3,ivory),i*15))
      +repeat(12,i=>at(0,0,1,at(0,-214,i%3?.65:1.38,mark)+at(0,-197,.7,sparkle(0,0,1,ivory))+dot(0,-222,15,'@sun',.78),i*30));
    const dial=rim+poly(8,166,3,22.5)+ring(104,1.4)+ring(97)+ring(77,2,.85)
      +repeat(8,i=>at(0,0,1,at(0,-139,.8,mark)+dot(0,-167,4,ivory)+dot(0,-167,24,'@sun',.63),i*45))
      +repeat(36,i=>at(0,0,1,stroke(i%2?'M-4 -93L0 -86L4 -93M0 -95V-86':'M-4 -87L4 -93M-4 -93L4 -87',ivory,.96),i*10));
    const moon=dot(0,0,142,'@aura',.72)+dot(-11,2,84,'@sun',.63)
      +path('M24 -48A54 54 0 1 0 37 40A47 47 0 0 1 24 -48Z','#fff4bb')+sparkle(16,-6,2.43,ivory)+dot(16,-6,31,'@sun',.61)+sparkle(40,5,.72,ivory);
    const orbits=repeat(2,i=>at(0,0,1,'<ellipse rx="'+(552+21*i)+'" ry="'+(138+23*i)+'" fill="none" stroke="'+(i===1?ivory:lilac)+'" stroke-width=".81"/>',-20,.42));
    out+=at(X,V,scale,orbits+ring(275,1,.53)+ring(281,1,.48)+ring(383,1,.55)+ring(388,1,.54)+
      repeat(48,i=>at(0,0,1,stroke('M0 -275V-292',lilac,.87)+dot(0,-281,i%4?1.7:4,gold),i*7.5))
      +dot(0,0,194,'#25144f',.45)+at(0,0,1,dial,0,.75)+dot(0,0,77,'#34255c',.98)+at(0,0,1.16,moon));
    const lake=Y+(phone?99:112);
    for(let j=0;j<3;j++){
      const ridge=repeat(126,i=>{
        const x=W*i/125, y=lake-(2-j)*(phone?21:29)-Math.abs(X-x)/W*113+Math.sin(i*.22+j*4)*(phone?10:15)-between(2,phone?9:15);
        return 'L'+n(x)+' '+n(y);
      });
      out+=path('M0 '+lake+ridge+'V'+(lake+16)+'H0Z',['#663f83','#422759','#221733'][j]);
    }
    gradient('water',['#df84a7','#573077','#18122f','#0e0d23']);
    out+=box(0,lake,W,H-lake,'@water')+repeat(146,()=>box(X+between(-198,175),lake+between(0,106),between(1,74),between(.4,2.4),ivory,between(.15,.85)));
    const spire=path('M-14 0V-56L-10 -58L-1 -109L0 -135L2 -101L11 -60L16 -55V0Z','#130f29')+box(-4,-48,2,12,gold)+box(4,-48,2,12,gold);
    for(let j=0;j<2;j++)out+=repeat(38,i=>{
      let x=j?W-i*W*.011:i*W*.011;
      return at(x,lake+12,between(.22,.97)*(1.36-i*.021),spire)+box(x,lake-5,W*.012,between(16,22),'#171029');
    });
    out+=repeat(2,z=>repeat(phone?1:2,i=>at(z?W-10-i*18:10+i*18,0,phone?.56:.87,
      stroke('M0 0V'+(145-i*25),gold,1,.83)+at(0,145-i*25,.74,mark)+dot(0,172-i*25,2,ivory))));
    out+=repeat(38,()=>sparkle(rand()*W,between(lake,H),between(.2,.73),gold));
  }

  function archive(){
    light('red','#ff243e');light('blue','#168bfd');
    sky(['#060e1c','#101d35','#34273c','#bb2b45','#ff7348'],Y-24);
    out+=dot(X+8,Y,phone?200:373,'@red',.72)+dot(X+62,Y-96,phone?34:65,'#ff695b');
    out+=repeat(82,()=>box(between(-70,W),between(Y-209,Y-35),between(35,W*.6),between(.4,3),pick(['#ff7366','#111831']),between(.08,.4)));
    skyline(true);
    const beacon=(x,y,s)=>dot(x,y,s*24,'@red')+dot(x,y,s*5,'#ff111a')+dot(x,y,s*2.3,'#ffd7c3')+box(x-19*s,y-.6,s*38,1.2,'#ff3333',.69);
    let relay=box(-38,0,77,407,'#081224')+box(27,0,14,407,'#040916')+box(-28,-24,56,24,'#09101e')
      +path('M-20 -24L-12 -68L10 -72L24 -24Z','#0e1121')+box(-17,-95,14,69,'#081324')
      +stroke('M-9 -87V-184M8 -40V-137M23 -23V-90M-28 0V-56M-10 -151H0M-22 -81H12','#040b17',2.5)
      +stroke('M-39 255V0H38M-28 -24H28M-16 -94V-54M27 5V135','#ff4a43',1.9)
      +repeat(31,i=>box(-33,8+i*9,51,3,i%6?'#203259':'#f23e46')+box(-15,8+i*9,5,3,'#0e1223'))
      +beacon(-9,-184,1)+beacon(8,-137,.45)+beacon(27,-25,.45)+beacon(-37,0,.34);
    out+=at(X,phone?249:298,phone?.79:1.18,relay);
    const deck=phone?405:528;
    out+=stroke('M-2 '+(deck+44)+'L'+W+' '+(deck-75),'#070f1f',56)+
      repeat(13,i=>stroke('M0 '+(deck+17+between(0,29))+'L'+W+' '+(deck-101+between(0,24)),i%3?'#ff2641':'#ffbbaf',between(.64,3.1),between(.4,.91)))+
      repeat(7,i=>dot(W*i/7,deck+25-i*16,between(18,64),'@red',.72));
    out+=stroke('M0 -30Q'+n(W*.5)+' 242 '+W+' 24M0 6Q'+n(W*.39)+' 187 '+W+' -12M0 66Q'+n(W*.55)+' 210 '+W+' 30','#030c18',1.7,.92);
    out+=repeat(35,()=>beacon(rand()*W,between(Y-46,Y+112),between(.14,.48)))+dot(0,566,300,'@blue',.27);
    out+=repeat(2,i=>at(i?W-15:15,phone?263:314,1,repeat(23,j=>box(0,j*6,j%5?4:9,1,'#e4efff',.76)),i?180:0));
    out+=repeat(2,i=>at(X,phone?233:265,phone?.69:1,stroke('M-103 -77V-98H-82M82 -98H103V-77','#ff6c66',2.1)+stroke('M-108 0H-88M88 0H108','#ff6c66',1.5),i*180));
  }
  [city,school,arcana,archive][theme]();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs>${defs}</defs>${out}</svg>`;
}

  let last=-1,desk,phone;
  return ui=>{
    const i=Number(ui.querySelector('.dock-row')?.dataset.skin);
    if(!themes[i])return;
    if(i!==last){
      const source=small=>'url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent(illustrate(i,small))+'")';
      desk=source(false);phone=source(true);last=i;
    }
    if(ui.dataset.scene===String(i))return;
    ui.dataset.scene=i;
    ui.style.setProperty('--desk-art',desk);
    ui.style.setProperty('--phone-art',phone);
  };
})();
function applyStyle(){
 const ui=sh.querySelector('.ui:not(.theme-out)');if(!ui)return;
 frameArt711(ui);
 ui.style.setProperty('--pc',prefs.playerPortraitScale/100);
 ui.style.setProperty('--npc',prefs.portraitScale/100);
 ui.style.setProperty('--text-scale',prefs.scale/100);
 ui.style.fontFamily=prefs.font==='auto'?'':FONTS[prefs.font][1];
}
sh.addEventListener('error',e=>{const img=e.target;if(img.tagName!=='IMG')return;if(img.dataset.alt){img.src=img.dataset.alt;delete img.dataset.alt}else img.remove()},true);

sh.addEventListener('click',e=>{
 const b=e.composedPath().find(n=>n?.dataset?.app||n?.dataset?.action);
 if(!b)return;
 e.preventDefault();e.stopPropagation();
 if(b.dataset.app)return toggleDock(b.dataset.app);
 const k=b.dataset.action;
 if(k==='exit-history')return W.__MOJIN_FLOOR_UI__?.exitHistory?.();
 if(historyMode)return;
 if(k==='time-jump')return openTimeJump();
 if(k==='set-focus')return changeChapterFocus(b.dataset.chapter||null);
});
  const NPC_AVATAR_NAMES=new Set(["一方通行","上条当麻","五和","亚雷斯塔·克劳利","亲船最中","亲船素甘","伊莉莎德","伊莉莎莉娜","佐久辰彦","佐天泪子","作乐木鸣羽","克兰斯·R·察尔斯基","冥土追魂","凯兹·诺克莱本","凯莉莎","初春饰利","削板军霸","前方之风","博士","史提尔·马格努斯","右方之火","后方之水","吹寄制理","固法美伟","土御门元春","土御门舞夏","垣根帝督","埃斯特·罗森塔尔","多莉","奥索拉·阿奎纳","姬神秋沙","婚后光子","安洁莉娜","尼古拉·托尔斯泰","山手","左方之地","布束砥信","帆风润子","建宫斋字","弓箭猎虎","彼亚吉欧·普索尼","御坂妹妹","御坂美琴","心理定规","手盐惠未","操齿凉子","最后之作","月咏小萌","木原幻生","木山春生","查乐","欧提努斯","欧莉安娜·汤姆森","欧雷尔斯","泡浮万彬","泷壶理后","海原光贵","清清太郎丸","湾内绢保","滨面仕上","爱华斯","瓦希莉莎","番外个体","白井黑子","砂皿致密","神裂火织","索绮特","结标淡希","绢旗最爱","美山写影","芙兰达·塞维伦","芳川桔梗","茵蒂克丝","药丸医月","莉梅亚","莎夏·克洛伊洁芙","莎特奥拉·塞克温茨雅","萝拉·斯图亚特","蓝发耳环","蕾薇妮雅·柏德蔚","薇莉安","誉望万化","警策看取","铁网","雅妮丝·桑提斯","雪莉·克伦威尔","雷蒂丽·坦格洛德","露琪亚","风斩冰华","食蜂操祈","饭栖莉泽","马场芳郎","马太·里斯","骑士团长","鸣护艾丽莎","麦野沉利","黄泉川爱穗"]);
  const AVATAR_BASES=["https://cdn.jsdelivr.net/gh/Yukari23333/MoJinUniverse@c1ca422eeb043ea0a57370c52e73c9128b4e69fd/assets/avatars/v1/","https://raw.githubusercontent.com/Yukari23333/MoJinUniverse/c1ca422eeb043ea0a57370c52e73c9128b4e69fd/assets/avatars/v1/"];
  const portraitKey=n=>'npc:'+String(n);
  const npcPortraitName=n=>{let v=clean(n).replace(/\s+/g,'');const aliases={'最后之作(打止)':'最后之作','最后之作（打止）':'最后之作','打止':'最后之作','LastOrder':'最后之作','御坂10032号':'御坂妹妹'};v=aliases[v]||v;return NPC_AVATAR_NAMES.has(v)?v:null;};

let query='',fold=new Set();

// Dates are reference evidence, not inferred birth/founding dates.
function chronologyDateLabel(date, precision = 'day') {
  if (precision === 'year') return date.slice(0, 4) + '年';
  if (precision === 'month') return date.slice(0, 4) + '年' + Number(date.slice(5, 7)) + '月';
  return date.replaceAll('-', '/');
}
function earliestEvidence(index, name) {
  return Object.hasOwn(index, name) ? index[name] : null;
}
function evidenceStatus(index, name, date) {
  const since = earliestEvidence(index, name);
  return !since ? '未核实' : date >= since ? '已有依据' : '尚无同期依据';
}
function locationEvidence(index, text, date) {
  const parts = text.split('-').filter(Boolean), detail = parts.at(-1) || '';
  const matches = Object.keys(index).filter(name => detail.includes(name)).sort((a,b) => b.length-a.length);
  return matches.length ? evidenceStatus(index, matches[0], date) : '未核实';
}
function initialRelationAllowed(name, date, knownCreation = {}) {
  const since = earliestEvidence(knownCreation, name);
  return !since || date >= since;
}
function openingMetadata(draft) {
  return {version: 3, ready: true, preset: draft.preset, side: draft.side, avatar: draft.avatar || ''};
}
function deriveChronologyView(snapshot, chronology) {
  const date = snapshot?.时空?.日期 ?? '';
  const active = name => (Object.hasOwn(snapshot?.人物 ?? {}, name) && snapshot.人物[name].分组!=='已归档') || Object.hasOwn(snapshot?.主角?.关系 ?? {}, name);
  const profileReady = names => !!date && names.every(name => {
    if (!initialRelationAllowed(name, date, chronology.knownCreation)) return false;
    const main = earliestEvidence(chronology.mainPeople, name), first = earliestEvidence(chronology.people, name);
    return main ? date >= main : active(name) && (!first || date >= first);
  });
  const placeReady = name => !!date && (evidenceStatus(chronology.places, name, date) === '已有依据' || String(snapshot?.时空?.地点 ?? '').includes(name));
  const cityProfileReady = Object.keys(chronology.places).some(name => /^第[0-9一二三四五六七八九十]+学区$/.test(name) && evidenceStatus(chronology.places, name, date) === '已有依据');
  const basicProfileReady = names => !!date && names.every(name => initialRelationAllowed(name,date,chronology.knownCreation) && ((earliestEvidence(chronology.people,name)||'9999') <= date || active(name)));
  return {profileReady, basicProfileReady, placeReady, cityProfileReady};
}

const eventOrder=[["ACF-621009-A","1962-10-09",[],"23:59","day","boundary",null],["ACF-911231-A","1991-12-31",[],"23:59","year","boundary",["1991-01-01","1992-01-01"]],["ACF-911231-B","1991-12-31",[],"23:59","year","boundary",["1991-01-01","1992-01-01"]],["SIS-130101-A","2013-01-01",["ACF-621009-A"],"23:59","year","boundary",["2013-01-01","2014-01-01"]],["SIS-130101-B","2013-01-01",["ACF-621009-A"],"23:59","year","boundary",["2013-01-01","2014-01-01"]],["LAW-150101-A","2015-01-01",[],"23:59","year","boundary",["2015-01-01","2016-01-01"]],["END-160101-A","2016-01-01",[],"23:59","year","boundary",["2016-01-01","2017-01-01"]],["END-160101-B","2016-01-01",["END-160101-A"],"23:59","year","boundary",["2016-01-01","2017-01-01"]],["END-160101-C","2016-01-01",["END-160101-B"],"23:59","year","boundary",["2016-01-01","2017-01-01"]],["END-160101-D","2016-01-01",["END-160101-B","END-160101-C"],"23:59","year","boundary",["2016-01-01","2017-01-01"]],["IDX-170101-A","2017-01-01",[],"23:59","year","boundary",["2017-01-01","2018-01-01"]],["TRE-170101-A","2017-01-01",[],"23:59","year","boundary",["2017-01-01","2018-01-01"]],["DAI-170101-A","2017-01-01",[],"23:59","year","boundary",["2017-01-01","2018-01-01"]],["DAI-170101-B","2017-01-01",["DAI-170101-A"],"23:59","year","boundary",["2017-01-01","2018-01-01"]],["MEN-170101-A","2017-01-01",["DAI-170101-A"],"23:59","year","boundary",["2017-01-01","2018-01-01"]],["LEM-180101-A","2018-01-01",[],"23:59","year","boundary",["2018-01-01","2019-01-01"]],["LEM-180101-B","2018-01-01",["LEM-180101-A"],"23:59","year","boundary",["2018-01-01","2019-01-01"]],["LEM-180101-C","2018-01-01",["LEM-180101-B"],"23:59","year","boundary",["2018-01-01","2019-01-01"]],["ANG-180401-A","2018-04-01",["ACF-621009-A"],"23:59","month","boundary",["2018-04-01","2018-05-01"]],["ANG-180401-B","2018-04-01",["ANG-180401-A"],"23:59","month","boundary",["2018-04-01","2018-05-01"]],["DAI-180401-A","2018-04-01",["SIS-130101-B"],"23:59","month","boundary",["2018-04-01","2018-05-01"]],["DAI-180401-B","2018-04-01",["DAI-180401-A"],"23:59","month","boundary",["2018-04-01","2018-05-01"]],["DAI-180401-C","2018-04-01",["DAI-170101-A","SIS-130101-B"],"23:59","month","boundary",["2018-04-01","2018-05-01"]],["DAI-180401-D","2018-04-01",["SIS-130101-B"],"23:59","month","boundary",["2018-04-01","2018-05-01"]],["DAI-180401-E","2018-04-01",["DAI-170101-A"],"23:59","month","boundary",["2018-04-01","2018-05-01"]],["DAI-180401-F","2018-04-01",["DAI-170101-B"],"23:59","month","boundary",["2018-04-01","2018-05-01"]],["DAI-180401-G","2018-04-01",["DAI-180401-F","DAI-180401-E"],"23:59","month","boundary",["2018-04-01","2018-05-01"]],["DAI-180401-H","2018-04-01",[],"23:59","month","boundary",["2018-04-01","2018-05-01"]],["MAY-180601-A","2018-06-01",[],"23:59","month","boundary",["2018-06-01","2018-07-01"]],["MAY-180601-B","2018-06-01",["MAY-180601-A"],"23:59","month","boundary",["2018-06-01","2018-07-01"]],["IDX-180701-A","2018-07-01",[],"23:59","month","boundary",["2018-07-01","2018-08-01"]],["MEN-180701-A","2018-07-01",["MEN-170101-A"],"23:59","month","boundary",["2018-07-01","2018-08-01"]],["MEN-180801-A","2018-08-01",[],"23:59","month","boundary",["2018-08-01","2018-09-01"]],["MEN-180801-B","2018-08-01",["MEN-180701-A","MEN-180801-A"],"23:59","month","boundary",["2018-08-01","2018-09-01"]],["MEN-180801-C","2018-08-01",["MEN-180801-B"],"23:59","month","boundary",["2018-08-01","2018-09-01"]],["MEN-180801-D","2018-08-01",["MEN-180801-A"],"23:59","month","boundary",["2018-08-01","2018-09-01"]],["MEN-180801-E","2018-08-01",["DAI-170101-A"],"23:59","month","boundary",["2018-08-01","2018-09-01"]],["MEN-180801-F","2018-08-01",["MEN-180801-E","MEN-180801-D"],"23:59","month","boundary",["2018-08-01","2018-09-01"]],["MEN-180801-G","2018-08-01",["MEN-180801-E"],"23:59","month","boundary",["2018-08-01","2018-09-01"]],["MEN-180801-H","2018-08-01",["MEN-180801-F"],"23:59","month","boundary",["2018-08-01","2018-09-01"]],["MEN-180801-I","2018-08-01",["MEN-180801-H"],"23:59","month","boundary",["2018-08-01","2018-09-01"]],["LEM-181001-A","2018-10-01",[],"23:59","month","boundary",["2018-10-01","2018-11-01"]],["LEM-181001-B","2018-10-01",["LEM-181001-A"],"23:59","month","boundary",["2018-10-01","2018-11-01"]],["SIS-181201-A","2018-12-01",["SIS-130101-B","SIS-130101-A"],"23:59","month","boundary",["2018-12-01","2019-01-01"]],["SIS-181201-B","2018-12-01",["SIS-181201-A"],"23:59","month","boundary",["2018-12-01","2019-01-01"]],["LEM-190401-A","2019-04-01",[],"23:59","month","boundary",["2019-04-01","2019-05-01"]],["LEM-190401-B","2019-04-01",["LEM-190401-A"],"23:59","month","boundary",["2019-04-01","2019-05-01"]],["SIS-190511-A","2019-05-11",["SIS-130101-B"],"23:59","day","boundary",null],["SIS-190511-B","2019-05-11",["SIS-190511-A","SIS-181201-A"],"23:59","day","boundary",null],["IDX-190617-A","2019-06-17",[],"23:59","day","boundary",null],["IDX-190617-B","2019-06-17",["IDX-190617-A"],"23:59","day","boundary",null],["LEM-190623-A","2019-06-23",["LEM-190401-A"],"23:59","day","boundary",null],["ABL-190701-A","2019-07-01",[],"23:59","day","boundary",null],["ABL-190705-A","2019-07-05",["ABL-190701-A"],"23:59","day","boundary",null],["BLD-190708-A","2019-07-08",[],"23:59","day","boundary",null],["LEM-190711-A","2019-07-11",[],"23:59","day","boundary",null],["LEM-190711-B","2019-07-11",[],"23:59","day","boundary",null],["LEM-190711-C","2019-07-11",[],"23:59","day","boundary",null],["IDX-190711-A","2019-07-11",[],"23:59","day","boundary",null],["LEM-190712-A","2019-07-12",[],"23:59","day","boundary",null],["LEM-190712-B","2019-07-12",[],"23:59","day","boundary",null],["LEM-190712-C","2019-07-12",[],"23:59","day","boundary",null],["LEM-190712-D","2019-07-12",[],"23:59","day","boundary",null],["IDX-190712-A","2019-07-12",[],"23:59","day","boundary",null],["LEM-190713-A","2019-07-13",[],"23:59","day","boundary",null],["LEM-190713-B","2019-07-13",[],"23:59","day","boundary",null],["IDX-190713-A","2019-07-13",[],"23:59","day","boundary",null],["LEM-190714-A","2019-07-14",[],"23:59","day","boundary",null],["LEM-190714-B","2019-07-14",["LEM-190713-A"],"23:59","day","boundary",null],["IDX-190714-A","2019-07-14",[],"23:59","day","boundary",null],["LEM-190715-A","2019-07-15",[],"23:59","day","boundary",null],["LEM-190715-B","2019-07-15",[],"23:59","day","boundary",null],["IDX-190715-A","2019-07-15",[],"23:59","day","boundary",null],["IDX-190715-B","2019-07-15",[],"23:59","day","boundary",null],["IDX-190716-A","2019-07-16",[],"23:59","day","boundary",null],["LEM-190716-A","2019-07-16",[],"23:59","day","boundary",null],["LEM-190716-B","2019-07-16",["LEM-190716-A"],"23:59","day","boundary",null],["LEM-190717-A","2019-07-17",[],"23:59","day","boundary",null],["LEM-190717-B","2019-07-17",[],"23:59","day","boundary",null],["LEM-190717-C","2019-07-17",[],"23:59","day","boundary",null],["LEM-190718-A","2019-07-18",[],"23:59","day","boundary",null],["LEM-190718-B","2019-07-18",[],"23:59","day","boundary",null],["LEM-190718-C","2019-07-18",[],"23:59","day","boundary",null],["LEM-190718-D","2019-07-18",[],"23:59","day","boundary",null],["LEM-190719-A","2019-07-19",["LEM-190718-D"],"23:59","day","boundary",null],["LEM-190719-B","2019-07-19",[],"23:59","day","boundary",null],["LEM-190719-C","2019-07-19",[],"23:59","day","boundary",null],["LEM-190719-D","2019-07-19",[],"23:59","day","boundary",null],["IDX-190719-A","2019-07-19",[],"23:59","day","boundary",null],["IDX-190720-A","2019-07-20",["IDX-190719-A"],"08:00","day","reference",null],["LEM-190720-A","2019-07-20",[],"23:59","day","boundary",null],["LEM-190720-B","2019-07-20",[],"23:59","day","boundary",null],["LEM-190720-C","2019-07-20",[],"23:59","day","boundary",null],["IDX-190720-B","2019-07-20",["IDX-190720-A"],"23:59","day","boundary",null],["IDX-190720-C","2019-07-20",["IDX-190720-B"],"23:59","day","boundary",null],["LEM-190721-A","2019-07-21",["LEM-190719-D"],"16:00","day","reference",null],["LEM-190721-B","2019-07-21",[],"23:59","day","boundary",null],["LEM-190722-A","2019-07-22",["LEM-190721-B"],"23:59","day","boundary",null],["LEM-190722-B","2019-07-22",["LEM-190721-A"],"23:59","day","boundary",null],["LEM-190722-C","2019-07-22",[],"23:59","day","boundary",null],["LEM-190722-D","2019-07-22",["LEM-190722-C"],"23:59","day","boundary",null],["LEM-190723-A","2019-07-23",[],"23:59","day","boundary",null],["LEM-190723-B","2019-07-23",[],"23:59","day","boundary",null],["LEM-190723-C","2019-07-23",["LEM-190722-D"],"23:59","day","boundary",null],["LEM-190723-D","2019-07-23",["LEM-190723-B","LEM-190723-C"],"23:59","day","boundary",null],["LEM-190723-E","2019-07-23",["LEM-190723-A"],"23:59","day","boundary",null],["LEM-190723-F","2019-07-23",["LEM-190722-B","LEM-190723-C"],"23:59","day","boundary",null],["LEM-190723-G","2019-07-23",[],"23:59","day","boundary",null],["IDX-190724-A","2019-07-24",["IDX-190720-C"],"23:59","day","boundary",null],["IDX-190724-B","2019-07-24",["IDX-190724-A"],"23:59","day","boundary",null],["LEM-190725-A","2019-07-25",[],"23:59","day","boundary",null],["LEM-190725-B","2019-07-25",[],"23:59","day","boundary",null],["IDX-190725-A","2019-07-25",["IDX-190724-B"],"23:59","day","boundary",null],["LEM-190726-A","2019-07-26",[],"23:59","day","boundary",null],["IDX-190726-A","2019-07-26",["IDX-190725-A"],"23:59","day","boundary",null],["IDX-190727-A","2019-07-27",[],"23:59","day","boundary",null],["IDX-190727-B","2019-07-27",[],"23:59","day","boundary",null],["IDX-190728-A","2019-07-28",["IDX-190727-B"],"01:00","day","reference",null],["LEM-190728-A","2019-07-28",[],"23:59","day","boundary",null],["IDX-190728-B","2019-07-28",["IDX-190728-A"],"23:59","day","boundary",null],["IDX-190728-C","2019-07-28",["IDX-190728-A"],"23:59","day","boundary",null],["LEM-190729-A","2019-07-29",["LEM-190721-A"],"23:59","day","boundary",null],["LEM-190729-B","2019-07-29",[],"23:59","day","boundary",null],["BSP-190730-A","2019-07-30",[],"23:59","day","boundary",null],["BSP-190730-B","2019-07-30",[],"23:59","day","boundary",null],["BSP-190730-C","2019-07-30",[],"23:59","day","boundary",null],["BSP-190731-A","2019-07-31",[],"23:59","day","boundary",null],["BSP-190731-B","2019-07-31",[],"23:59","day","boundary",null],["BSP-190731-C","2019-07-31",[],"23:59","day","boundary",null],["BSP-190801-A","2019-08-01",[],"23:59","day","boundary",null],["BSP-190801-B","2019-08-01",[],"23:59","day","boundary",null],["SIV-190801-A","2019-08-01",[],"23:59","day","boundary",null],["SIV-190801-B","2019-08-01",["SIV-190801-A"],"23:59","day","boundary",null],["BSP-190802-A","2019-08-02",[],"23:59","day","boundary",null],["BSP-190802-B","2019-08-02",[],"23:59","day","boundary",null],["BSP-190802-C","2019-08-02",[],"23:59","day","boundary",null],["BSP-190802-D","2019-08-02",[],"23:59","day","boundary",null],["ENG-190803-A","2019-08-03",[],"23:59","day","boundary",null],["ENG-190803-B","2019-08-03",[],"23:59","day","boundary",null],["ENG-190803-C","2019-08-03",["ENG-190803-B"],"23:59","day","boundary",null],["POL-190804-A","2019-08-04",[],"23:59","day","boundary",null],["POL-190804-B","2019-08-04",[],"23:59","day","boundary",null],["ENG-190804-A","2019-08-04",[],"23:59","day","boundary",null],["ENG-190804-B","2019-08-04",["ENG-190803-C"],"23:59","day","boundary",null],["POL-190805-B","2019-08-05",[],"23:59","day","boundary",null],["POL-190805-C","2019-08-05",[],"23:59","day","boundary",null],["POL-190805-A","2019-08-05",[],"23:59","day","boundary",null],["POL-190806-A","2019-08-06",[],"23:59","day","boundary",null],["POL-190806-B","2019-08-06",[],"23:59","day","boundary",null],["POL-190806-C","2019-08-06",[],"23:59","day","boundary",null],["BLD-190806-A","2019-08-06",[],"23:59","day","boundary",null],["POL-190807-A","2019-08-07",[],"23:59","day","boundary",null],["POL-190807-B","2019-08-07",["LEM-190722-C"],"23:59","day","boundary",null],["POL-190807-C","2019-08-07",[],"23:59","day","boundary",null],["POL-190807-D","2019-08-07",[],"23:59","day","boundary",null],["BLD-190807-A","2019-08-07",[],"23:59","day","boundary",null],["BLD-190807-B","2019-08-07",[],"23:59","day","boundary",null],["BLD-190807-C","2019-08-07",[],"23:59","day","boundary",null],["POL-190808-A","2019-08-08",[],"23:59","day","boundary",null],["POL-190808-B","2019-08-08",[],"23:59","day","boundary",null],["POL-190808-C","2019-08-08",["POL-190807-D"],"23:59","day","boundary",null],["BLD-190808-B","2019-08-08",[],"23:59","day","boundary",null],["BLD-190808-A","2019-08-08",[],"23:59","day","boundary",null],["POL-190809-B","2019-08-09",[],"23:59","day","boundary",null],["POL-190809-A","2019-08-09",["POL-190808-C"],"23:59","day","boundary",null],["SIS-190810-A","2019-08-10",["SIS-130101-B"],"23:59","day","boundary",null],["SIS-190810-B","2019-08-10",["SIS-130101-B"],"23:59","day","boundary",null],["SIS-190811-A","2019-08-11",["SIS-130101-B"],"23:59","day","boundary",null],["SIS-190812-A","2019-08-12",["SIS-130101-B"],"23:59","day","boundary",null],["SIS-190813-A","2019-08-13",[],"23:59","day","boundary",null],["SIS-190813-B","2019-08-13",[],"23:59","day","boundary",null],["SIS-190814-A","2019-08-14",[],"23:59","day","boundary",null],["SIS-190815-A","2019-08-15",["SIS-190511-A"],"19:59","day","reference",null],["SIS-190815-B","2019-08-15",["SIS-190815-A","SIS-181201-A"],"20:00","day","reference",null],["SIS-190816-A","2019-08-16",["SIS-181201-A"],"01:00","day","reference",null],["SIS-190817-A","2019-08-17",["SIS-181201-A"],"23:59","day","boundary",null],["SIS-190818-A","2019-08-18",["SIS-181201-A"],"23:59","day","boundary",null],["SIS-190819-A","2019-08-19",["SIS-181201-A"],"23:59","day","boundary",null],["SIS-190819-B","2019-08-19",["SIS-181201-A"],"23:59","day","boundary",null],["SIS-190820-A","2019-08-20",["SIS-181201-A"],"23:59","day","boundary",null],["SIS-190820-B","2019-08-20",["SIS-181201-A"],"23:59","day","boundary",null],["SIS-190821-A","2019-08-21",["IDX-190728-C","SIS-181201-A"],"23:59","day","boundary",null],["SIS-190821-B","2019-08-21",["SIS-181201-A"],"23:59","day","boundary",null],["SIS-190821-C","2019-08-21",[],"23:59","day","boundary",null],["SIS-190822-A","2019-08-22",["SIS-190821-B","SIS-181201-A"],"01:00","day","reference",null],["SIS-190822-B","2019-08-22",["SIS-190822-A","SIS-181201-A"],"23:59","day","boundary",null],["SIS-190822-C","2019-08-22",["SIS-190822-B","SIS-181201-A"],"23:59","day","boundary",null],["SIS-190823-A","2019-08-23",["SIS-181201-A","SIS-190822-B"],"23:59","day","boundary",null],["SIS-190824-A","2019-08-24",[],"23:59","day","boundary",null],["SIS-190825-A","2019-08-25",[],"23:59","day","boundary",null],["POL-190826-A","2019-08-26",[],"23:59","day","boundary",null],["REV-190826-A","2019-08-26",[],"23:59","day","boundary",null],["ANG-190826-A","2019-08-26",[],"23:59","day","boundary",null],["REV-190827-A","2019-08-27",[],"23:59","day","boundary",null],["REV-190827-B","2019-08-27",[],"23:59","day","boundary",null],["REV-190827-C","2019-08-27",[],"23:59","day","boundary",null],["ANG-190827-A","2019-08-27",[],"23:59","day","boundary",null],["AUG-190827-A","2019-08-27",[],"23:59","day","boundary",null],["REV-190828-A","2019-08-28",[],"23:59","day","boundary",null],["ANG-190828-A","2019-08-28",[],"23:59","day","boundary",null],["AUG-190828-A","2019-08-28",[],"23:59","day","boundary",null],["REV-190829-A","2019-08-29",[],"23:59","day","boundary",null],["ANG-190829-A","2019-08-29",[],"23:59","day","boundary",null],["AUG-190829-A","2019-08-29",[],"23:59","day","boundary",null],["REV-190830-A","2019-08-30",[],"23:59","day","boundary",null],["REV-190830-B","2019-08-30",[],"23:59","day","boundary",null],["ANG-190830-A","2019-08-30",[],"23:59","day","boundary",null],["AUG-190830-A","2019-08-30",["AUG-190829-A"],"23:59","day","boundary",null],["AUG-190831-C","2019-08-31",[],"23:59","day","boundary",null],["AUG-190831-A","2019-08-31",[],"23:59","day","boundary",null],["AUG-190831-B","2019-08-31",[],"23:59","day","boundary",null],["DAI-190901-A","2019-09-01",[],"23:59","day","boundary",null],["HYO-190901-A","2019-09-01",["BLD-190808-A"],"23:59","day","boundary",null],["HYO-190901-B","2019-09-01",[],"23:59","day","boundary",null],["NEC-190901-A","2019-09-01",[],"23:59","day","boundary",null],["RIN-190902-A","2019-09-02",[],"23:59","day","boundary",null],["NEC-190902-A","2019-09-02",[],"23:59","day","boundary",null],["ART-190902-A","2019-09-02",[],"23:59","day","boundary",null],["RIN-190903-A","2019-09-03",[],"23:59","day","boundary",null],["NEC-190903-A","2019-09-03",[],"23:59","day","boundary",null],["ART-190903-A","2019-09-03",[],"23:59","day","boundary",null],["NEC-190904-A","2019-09-04",["NEC-190903-A"],"23:59","day","boundary",null],["ART-190904-A","2019-09-04",["ART-190903-A"],"23:59","day","boundary",null],["RIN-190905-A","2019-09-05",["RIN-190903-A"],"23:59","day","boundary",null],["DAI-190905-A","2019-09-05",[],"23:59","day","boundary",null],["NEC-190905-A","2019-09-05",["NEC-190904-A"],"23:59","day","boundary",null],["ART-190905-A","2019-09-05",["ART-190904-A"],"23:59","day","boundary",null],["MAR-190906-A","2019-09-06",[],"23:59","day","boundary",null],["LAW-190906-A","2019-09-06",[],"23:59","day","boundary",null],["MAR-190907-A","2019-09-07",["MAR-190906-A"],"01:00","day","reference",null],["LAW-190907-A","2019-09-07",[],"23:59","day","boundary",null],["LAW-190908-A","2019-09-08",[],"23:59","day","boundary",null],["LAW-190909-A","2019-09-09",[],"23:59","day","boundary",null],["LAW-190910-A","2019-09-10",["LAW-190909-A"],"23:59","day","boundary",null],["END-190911-A","2019-09-11",["END-160101-B"],"23:59","day","boundary",null],["END-190911-B","2019-09-11",[],"23:59","day","boundary",null],["END-190912-A","2019-09-12",["END-160101-B"],"23:59","day","boundary",null],["TRE-190913-A","2019-09-13",[],"23:59","day","boundary",null],["END-190913-A","2019-09-13",["END-160101-B"],"23:59","day","boundary",null],["DAI-190914-A","2019-09-14",[],"23:59","day","boundary",null],["TRE-190914-A","2019-09-14",["IDX-190728-C"],"23:59","day","boundary",null],["TRE-190914-B","2019-09-14",["IDX-190728-C","TRE-190913-A"],"23:59","day","boundary",null],["TRE-190914-C","2019-09-14",["IDX-190728-C"],"23:59","day","boundary",null],["TRE-190914-D","2019-09-14",["TRE-190914-A"],"23:59","day","boundary",null],["END-190914-A","2019-09-14",["END-160101-B"],"23:59","day","boundary",null],["TRE-190915-A","2019-09-15",[],"23:59","day","boundary",null],["END-190915-A","2019-09-15",["END-160101-B"],"23:59","day","boundary",null],["TRE-190916-A","2019-09-16",[],"23:59","day","boundary",null],["END-190916-A","2019-09-16",["END-160101-B"],"23:59","day","boundary",null],["END-190917-A","2019-09-17",["END-160101-B"],"23:59","day","boundary",null],["END-190917-B","2019-09-17",["END-160101-B"],"23:59","day","boundary",null],["END-190917-C","2019-09-17",["END-190917-B","END-160101-A","END-160101-B","END-160101-D"],"23:59","day","boundary",null],["END-190918-A","2019-09-18",["END-160101-B"],"23:59","day","boundary",null],["END-190918-B","2019-09-18",["END-190917-C","END-190918-A","END-160101-B"],"23:59","day","boundary",null],["END-190918-C","2019-09-18",["END-190918-B","END-160101-B"],"23:59","day","boundary",null],["END-190918-D","2019-09-18",["END-190917-C","END-190918-B","END-160101-B"],"23:59","day","boundary",null],["END-190918-E","2019-09-18",["END-190918-B","END-190918-D","END-160101-B"],"23:59","day","boundary",null],["CRS-190919-A","2019-09-19",[],"18:30","day","reference",null],["DAI-190919-A","2019-09-19",[],"23:59","day","boundary",null],["DAI-190920-A","2019-09-20",["SIS-130101-B"],"23:59","day","boundary",null],["DAI-190920-B","2019-09-20",[],"23:59","day","boundary",null],["CRS-190920-A","2019-09-20",[],"23:59","day","boundary",null],["DAI-190921-A","2019-09-21",["DAI-190920-A"],"23:59","day","boundary",null],["DAI-190921-B","2019-09-21",[],"23:59","day","boundary",null],["DAI-190922-A","2019-09-22",[],"23:59","day","boundary",null],["DAI-190922-B","2019-09-22",["DAI-190922-A"],"23:59","day","boundary",null],["DAI-190922-C","2019-09-22",["DAI-190920-A"],"23:59","day","boundary",null],["DAI-190922-D","2019-09-22",["DAI-190922-C","DAI-190922-A"],"23:59","day","boundary",null],["DAI-190922-E","2019-09-22",["DAI-190922-G"],"23:59","day","boundary",null],["DAI-190922-F","2019-09-22",["DAI-190922-B","DAI-190922-E","DAI-180401-D"],"23:59","day","boundary",null],["DAI-190922-G","2019-09-22",[],"23:59","day","boundary",null],["DAI-190923-A","2019-09-23",[],"23:59","day","boundary",null],["DAI-190924-A","2019-09-24",[],"23:59","day","boundary",null],["DAI-190925-A","2019-09-25",[],"23:59","day","boundary",null],["DRM-190926-A","2019-09-26",[],"23:59","day","boundary",null],["QUE-190926-A","2019-09-26",[],"23:59","day","boundary",null],["DRM-190927-A","2019-09-27",[],"23:59","day","boundary",null],["DRM-190927-B","2019-09-27",[],"23:59","day","boundary",null],["QUE-190927-A","2019-09-27",[],"23:59","day","boundary",null],["DRM-190928-A","2019-09-28",[],"23:59","day","boundary",null],["DRM-190928-B","2019-09-28",[],"23:59","day","boundary",null],["QUE-190928-A","2019-09-28",["QUE-190927-A"],"23:59","day","boundary",null],["DRM-190929-A","2019-09-29",[],"23:59","day","boundary",null],["SEP-190929-A","2019-09-29",[],"23:59","day","boundary",null],["SEP-190929-B","2019-09-29",[],"23:59","day","boundary",null],["SEP-190930-A","2019-09-30",[],"18:33","day","reference",null],["DRM-190930-A","2019-09-30",[],"23:59","day","boundary",null],["SEP-190930-B","2019-09-30",[],"23:59","day","boundary",null],["SEP-190930-C","2019-09-30",[],"23:59","day","boundary",null],["DRM-191001-A","2019-10-01",[],"23:59","day","boundary",null],["BAT-191001-A","2019-10-01",[],"23:59","day","boundary",null],["SEP-191001-A","2019-10-01",[],"23:59","day","boundary",null],["DRM-191002-A","2019-10-02",[],"23:59","day","boundary",null],["BAT-191002-A","2019-10-02",[],"23:59","day","boundary",null],["DRM-191003-A","2019-10-03",[],"23:59","day","boundary",null],["BAT-191003-A","2019-10-03",[],"23:59","day","boundary",null],["DRM-191004-A","2019-10-04",[],"23:59","day","boundary",null],["DRM-191005-A","2019-10-05",["BAT-191005-A"],"23:59","day","boundary",null],["DRM-191005-B","2019-10-05",["DRM-191005-A"],"23:59","day","boundary",null],["BAT-191005-A","2019-10-05",[],"23:59","day","boundary",null],["BAT-191006-A","2019-10-06",["DRM-191005-B"],"23:59","day","boundary",null],["CWD-191006-A","2019-10-06",[],"23:59","day","boundary",null],["CWD-191007-A","2019-10-07",["CWD-191006-A"],"23:59","day","boundary",null],["CWD-191007-B","2019-10-07",[],"23:59","day","boundary",null],["BAT-191008-A","2019-10-08",[],"23:59","day","boundary",null],["CWD-191008-A","2019-10-08",[],"23:59","day","boundary",null],["BAT-191009-A","2019-10-09",[],"23:59","day","boundary",null],["BAT-191009-B","2019-10-09",["BAT-191009-F","BAT-191009-A"],"23:59","day","boundary",null],["BAT-191009-C","2019-10-09",[],"23:59","day","boundary",null],["BAT-191009-D","2019-10-09",["BAT-191009-C"],"23:59","day","boundary",null],["BAT-191009-E","2019-10-09",["BAT-191009-D"],"23:59","day","boundary",null],["BAT-191009-F","2019-10-09",["BAT-191009-E"],"23:59","day","boundary",null],["BAT-191009-G","2019-10-09",["BAT-191009-D"],"23:59","day","boundary",null],["BAT-191009-H","2019-10-09",[],"23:59","day","boundary",null],["DRM-191010-A","2019-10-10",[],"23:59","day","boundary",null],["WAT-191010-A","2019-10-10",[],"23:59","day","boundary",null],["DRM-191011-A","2019-10-11",[],"23:59","day","boundary",null],["WAT-191011-A","2019-10-11",[],"23:59","day","boundary",null],["DRM-191012-A","2019-10-12",[],"23:59","day","boundary",null],["WAT-191012-A","2019-10-12",[],"23:59","day","boundary",null],["DRM-191013-A","2019-10-13",[],"23:59","day","boundary",null],["WAT-191013-A","2019-10-13",["WAT-191012-A"],"23:59","day","boundary",null],["GEM-191014-A","2019-10-14",[],"23:59","day","boundary",null],["HAL-191014-A","2019-10-14",[],"23:59","day","boundary",null],["GEM-191015-A","2019-10-15",[],"23:59","day","boundary",null],["HAL-191015-A","2019-10-15",[],"23:59","day","boundary",null],["HAL-191016-A","2019-10-16",[],"00:30","day","reference",null],["GEM-191016-A","2019-10-16",[],"23:59","day","boundary",null],["HAL-191016-B","2019-10-16",[],"23:59","day","boundary",null],["ESC-191017-A","2019-10-17",[],"23:59","day","boundary",null],["ESC-191017-B","2019-10-17",[],"23:59","day","boundary",null],["ESC-191018-A","2019-10-18",[],"23:59","day","boundary",null],["ESC-191018-B","2019-10-18",[],"23:59","day","boundary",null],["WWT-191019-A","2019-10-19",[],"14:00","day","reference",null],["WWT-191020-A","2019-10-20",[],"23:59","day","boundary",null],["WWT-191020-B","2019-10-20",[],"23:59","day","boundary",null],["WWT-191021-A","2019-10-21",[],"23:59","day","boundary",null],["WWT-191022-A","2019-10-22",[],"23:59","day","boundary",null],["WWT-191023-A","2019-10-23",[],"23:59","day","boundary",null],["WWT-191024-A","2019-10-24",[],"23:59","day","boundary",null],["WWT-191025-A","2019-10-25",[],"23:59","day","boundary",null],["WWT-191025-B","2019-10-25",[],"23:59","day","boundary",null],["WWT-191026-A","2019-10-26",["BAT-191009-G"],"23:59","day","boundary",null],["WWT-191026-B","2019-10-26",[],"23:59","day","boundary",null],["WWT-191027-A","2019-10-27",[],"23:59","day","boundary",null],["WWT-191028-A","2019-10-28",[],"23:59","day","boundary",null],["WWT-191028-B","2019-10-28",[],"23:59","day","boundary",null],["WWT-191029-A","2019-10-29",[],"23:59","day","boundary",null],["WWT-191029-B","2019-10-29",[],"23:59","day","boundary",null],["WWT-191030-A","2019-10-30",[],"23:59","day","boundary",null],["WWT-191030-B","2019-10-30",[],"23:59","day","boundary",null],["WWT-191030-C","2019-10-30",[],"23:59","day","boundary",null],["NEW-191031-A","2019-10-31",[],"23:59","day","boundary",null],["ESC-191031-A","2019-10-31",[],"23:59","day","boundary",null],["NEW-191031-B","2019-10-31",[],"23:59","day","boundary",null],["NEW-191101-A","2019-11-01",[],"23:59","day","boundary",null],["NEW-191101-B","2019-11-01",["BAT-191009-F"],"23:59","day","boundary",null],["NEW-191102-A","2019-11-02",[],"23:59","day","boundary",null],["NEW-191103-A","2019-11-03",[],"23:59","day","boundary",null],["NEW-191103-B","2019-11-03",[],"23:59","day","boundary",null],["NEW-191104-A","2019-11-04",["NEW-191103-A"],"23:59","day","boundary",null],["NEW-191105-A","2019-11-05",[],"23:59","day","boundary",null],["NEW-191105-B","2019-11-05",[],"23:59","day","boundary",null],["RAD-191106-A","2019-11-06",[],"02:00","day","reference",null],["RAD-191106-B","2019-11-06",[],"23:59","day","boundary",null],["RAD-191107-A","2019-11-07",[],"23:59","day","boundary",null],["RAD-191107-B","2019-11-07",["BAT-191009-F","RAD-191107-A"],"23:59","day","boundary",null],["RAD-191107-C","2019-11-07",[],"23:59","day","boundary",null],["RAD-191108-A","2019-11-08",[],"23:59","day","boundary",null],["HAW-191109-A","2019-11-09",[],"23:59","day","boundary",null],["HAW-191110-A","2019-11-10",[],"23:59","day","boundary",null],["HAW-191110-B","2019-11-10",[],"23:59","day","boundary",null],["HAW-191111-A","2019-11-11",[],"23:59","day","boundary",null],["HAW-191111-B","2019-11-11",[],"23:59","day","boundary",null],["BAG-191112-A","2019-11-12",[],"23:59","day","boundary",null],["BAG-191113-A","2019-11-13",[],"23:59","day","boundary",null],["BAG-191113-B","2019-11-13",[],"23:59","day","boundary",null],["BAG-191114-A","2019-11-14",[],"23:59","day","boundary",null],["BAG-191114-B","2019-11-14",[],"23:59","day","boundary",null],["ICH-191115-A","2019-11-15",[],"23:59","day","boundary",null],["ICH-191115-B","2019-11-15",[],"23:59","day","boundary",null],["ICH-191115-C","2019-11-15",[],"23:59","day","boundary",null],["ICH-191116-A","2019-11-16",[],"23:59","day","boundary",null],["ICH-191116-B","2019-11-16",[],"23:59","day","boundary",null],["ICH-191116-C","2019-11-16",[],"23:59","day","boundary",null],["ICH-191117-A","2019-11-17",[],"23:59","day","boundary",null],["ICH-191117-B","2019-11-17",[],"23:59","day","boundary",null],["OTH-191118-A","2019-11-18",[],"23:59","day","boundary",null],["OTH-191118-B","2019-11-18",[],"23:59","day","boundary",null],["OTH-191118-C","2019-11-18",[],"23:59","day","boundary",null],["OTH-191119-A","2019-11-19",["OTH-191118-C"],"23:59","day","boundary",null],["OTH-191119-B","2019-11-19",["OTH-191119-A"],"23:59","day","boundary",null],["OTH-191119-C","2019-11-19",["OTH-191119-B"],"23:59","day","boundary",null],["OTH-191120-A","2019-11-20",["OTH-191119-C"],"23:59","day","boundary",null],["OTH-191120-B","2019-11-20",["OTH-191120-A"],"23:59","day","boundary",null],["OTH-191121-A","2019-11-21",[],"23:59","day","boundary",null],["MEN-191122-A","2019-11-22",[],"23:59","day","boundary",null],["OTH-191122-A","2019-11-22",[],"23:59","day","boundary",null],["HRS-191123-A","2019-11-23",[],"23:59","day","boundary",null],["HRS-191123-B","2019-11-23",[],"23:59","day","boundary",null],["HRS-191124-A","2019-11-24",[],"02:00","day","reference",null],["HRS-191124-B","2019-11-24",[],"23:59","day","boundary",null],["RES-191125-B","2019-11-25",[],"23:59","day","boundary",null],["RES-191125-A","2019-11-25",[],"23:59","day","boundary",null],["RES-191126-A","2019-11-26",[],"23:59","day","boundary",null],["RES-191126-B","2019-11-26",["BAT-191009-F","RES-191126-A"],"23:59","day","boundary",null],["RES-191127-A","2019-11-27",[],"23:59","day","boundary",null],["RES-191127-B","2019-11-27",["RES-191126-B","RES-191127-A"],"23:59","day","boundary",null],["RES-191128-A","2019-11-28",[],"23:59","day","boundary",null],["RES-191129-A","2019-11-29",[],"23:59","day","boundary",null],["RES-191129-B","2019-11-29",["RES-191127-B","RES-191129-A"],"23:59","day","boundary",null],["MON-191130-A","2019-11-30",[],"23:59","day","boundary",null],["RES-191130-A","2019-11-30",[],"23:59","day","boundary",null],["MON-191201-A","2019-12-01",[],"23:59","day","boundary",null],["GER-191201-A","2019-12-01",[],"23:59","day","boundary",null],["GER-191201-B","2019-12-01",["BAT-191009-F","GER-191201-A"],"23:59","day","boundary",null],["MON-191202-A","2019-12-02",[],"23:59","day","boundary",null],["KAM-191202-A","2019-12-02",[],"23:59","day","boundary",null],["KAM-191202-B","2019-12-02",[],"23:59","day","boundary",null],["MON-191203-A","2019-12-03",[],"23:59","day","boundary",null],["KAM-191203-A","2019-12-03",["KAM-191202-A"],"23:59","day","boundary",null],["KAM-191204-A","2019-12-04",[],"23:59","day","boundary",null],["KAM-191204-B","2019-12-04",["KAM-191202-B"],"23:59","day","boundary",null],["KAM-191205-A","2019-12-05",[],"23:59","day","boundary",null],["KAM-191205-B","2019-12-05",["KAM-191204-B"],"23:59","day","boundary",null],["KAM-191206-A","2019-12-06",[],"23:59","day","boundary",null],["KAM-191206-B","2019-12-06",[],"23:59","day","boundary",null],["HOT-191207-A","2019-12-07",[],"03:00","day","reference",null],["HOT-191207-B","2019-12-07",["HOT-191207-A"],"23:59","day","boundary",null],["RET-191208-A","2019-12-08",[],"23:59","day","boundary",null],["HOT-191208-A","2019-12-08",["HOT-191207-A"],"23:59","day","boundary",null],["RET-191209-A","2019-12-09",["RET-191208-A"],"01:00","day","reference",null],["RET-191210-A","2019-12-10",["RET-191208-A"],"23:59","day","boundary",null],["HOT-191210-A","2019-12-10",["HOT-191207-A"],"23:59","day","boundary",null],["ALE-191210-A","2019-12-10",[],"23:59","day","boundary",null],["ALE-191211-A","2019-12-11",[],"23:59","day","boundary",null],["ALE-191211-B","2019-12-11",["ALE-191211-A"],"23:59","day","boundary",null],["CRO-191212-A","2019-12-12",["ALE-191212-A"],"23:59","day","boundary",null],["ALE-191212-A","2019-12-12",["ALE-191211-B"],"23:59","day","boundary",null],["ALE-191212-B","2019-12-12",[],"23:59","day","boundary",null],["CRO-191213-A","2019-12-13",["CRO-191212-A"],"23:59","day","boundary",null],["ARM-191213-A","2019-12-13",[],"23:59","day","boundary",null],["CRO-191214-A","2019-12-14",["CRO-191213-A"],"23:59","day","boundary",null],["CRO-191214-B","2019-12-14",["CRO-191214-A"],"23:59","day","boundary",null],["ARM-191214-A","2019-12-14",["ARM-191213-A"],"23:59","day","boundary",null],["CRO-191215-A","2019-12-15",[],"23:59","day","boundary",null],["CRO-191215-B","2019-12-15",["CRO-191214-B"],"23:59","day","boundary",null],["CRO-191216-A","2019-12-16",["CRO-191215-A"],"23:59","day","boundary",null],["CRO-191216-B","2019-12-16",["CRO-191215-B"],"23:59","day","boundary",null],["CRO-191216-C","2019-12-16",["CRO-191216-B"],"23:59","day","boundary",null],["CRO-191217-A","2019-12-17",[],"23:59","day","boundary",null],["CRO-191217-B","2019-12-17",[],"23:59","day","boundary",null],["CRO-191217-C","2019-12-17",[],"23:59","day","boundary",null],["CRO-191217-D","2019-12-17",["CRO-191216-C"],"23:59","day","boundary",null],["GOL-191218-A","2019-12-18",[],"23:59","day","boundary",null],["GOL-191218-B","2019-12-18",[],"23:59","day","boundary",null],["DEM-191219-A","2019-12-19",[],"23:59","day","boundary",null],["GOL-191219-A","2019-12-19",["GOL-191218-A"],"23:59","day","boundary",null],["DEM-191219-B","2019-12-19",[],"23:59","day","boundary",null],["DEM-191219-C","2019-12-19",["GOL-191218-B","GOL-191219-A"],"23:59","day","boundary",null],["DEM-191220-A","2019-12-20",[],"01:00","day","reference",null],["DEM-191220-B","2019-12-20",["DEM-191220-A","GOL-191219-A"],"23:59","day","boundary",null],["DEM-191221-A","2019-12-21",["DEM-191219-C","DEM-191220-A"],"23:59","day","boundary",null],["DEM-191221-B","2019-12-21",["CRO-191216-C","DEM-191220-A","DEM-191220-B"],"23:59","day","boundary",null],["DIV-191221-A","2019-12-21",["DEM-191221-B"],"23:59","day","boundary",null],["DEM-191221-C","2019-12-21",["DEM-191221-B"],"23:59","day","boundary",null],["DIV-191222-A","2019-12-22",["DIV-191221-A"],"23:59","day","boundary",null],["DIV-191222-B","2019-12-22",["DIV-191222-A"],"23:59","day","boundary",null],["DIV-191223-A","2019-12-23",["DIV-191222-A"],"23:59","day","boundary",null],["DIV-191223-B","2019-12-23",["DIV-191223-A"],"23:59","day","boundary",null],["DIV-191223-C","2019-12-23",["DIV-191223-B"],"23:59","day","boundary",null]];
const calendarSynopsis={"ACF-621009-A":"冥土追魂协助亚雷斯塔筹建学园都市。亚雷斯塔收购东京西区，学园都市正式建立。","ACF-911231-A":"美国开展星门计划以研究超能力，最终因指导理论错误而失败。","ACF-911231-B":"苏联开展许珀尔珀瑞亚计划以研究超能力，最终因指导理论错误而失败。","SIS-130101-A":"一方通行被送入特别班级。木原数多等研究员开始研究其晋升Level 6的途径。","SIS-130101-B":"研究员向御坂美琴索取DNA图谱，以欺骗手段使她同意交出资料。研究员掌握了美琴的身体资料，但美琴并不因此得知资料的真实用途。","LAW-150101-A":"罗马正教因奥索拉·阿奎纳的传教功绩，特许她在学园都市附近建造以其命名的教堂。奥索拉因此在日本居住。","END-160101-A":"载有88人的猎户座号太空穿梭机上，雷蒂丽·坦格洛德试图借魔法结束自己的永生。术式导致飞船受损，乘客面临危机。","END-160101-B":"莎特奥拉·塞克温茨雅的愿望与其他乘客的求生欲共同改变了术式。莎特奥拉的一部分人格分离，形成另一名女孩。","END-160101-C":"奇迹打破因果律，猎户座号在学园都市第23学区成功迫降。莎特奥拉的飞行员父亲丧生，其余乘客幸存。","END-160101-D":"由分离人格形成的女孩被学园都市收留，获得鸣护艾丽莎这一名字。她没有迫降前的记忆，随后逐渐投身演艺活动。","IDX-170101-A":"史提尔·马格努斯与神裂火织成为茵蒂克丝的监护人，开始承担照顾和保护她的职责。","TRE-170101-A":"结标淡希接受能力测试时发生事故，误将自己的脚传送进墙壁。事故给她留下心理阴影，影响此后对自身能力的使用。","DAI-170101-A":"食蜂操祈与蜜蚁爱愉进入才人工房，接受有关能力开发的研究。","DAI-170101-B":"研究方选择食蜂操祈作为晋升Level 5的对象，蜜蚁爱愉未能获得同样的机会。蜜蚁因此对食蜂心生怨恨。","MEN-170101-A":"蜜蚁爱愉逃出才人工房，离开研究方的控制。","LEM-180101-A":"木原幻生在先进教育局开发出能力体结晶，开展相关研究。","LEM-180101-B":"能力体结晶相关实验使木山春生的学生陷入植物人状态。木山面对学生的处境，开始寻求救治方法。","LEM-180101-C":"木山春生申请调用树状图设计者，计算救治学生的方法。学园都市高层多次驳回申请。","ANG-180401-A":"土御门元春以必要之恶教会间谍的身份进入学园都市。他收养土御门舞夏为义妹。","ANG-180401-B":"学园都市方面发现土御门元春的间谍活动。土御门被迫在必要之恶教会与学园都市之间充当双面间谍。","DAI-180401-A":"警策看取在才人工房接触多莉，两人逐渐成为朋友。","DAI-180401-B":"警策看取得知多莉的寿命即将耗尽，试图替她伸张正义。研究方将警策带走，使她与多莉分离。","DAI-180401-C":"研究员安排食蜂操祈接触多莉。两人在才人工房逐渐建立友谊。","DAI-180401-D":"多莉的身体受到克隆体寿命限制，状况逐渐恶化。","DAI-180401-E":"食蜂操祈得知研究方计划在实验结束后将她处决。","DAI-180401-F":"食蜂操祈的能力晋升至Level 5。","DAI-180401-G":"食蜂操祈利用晋升后的能力洗脑才人工房的人员，接管研究设施。","DAI-180401-H":"食蜂操祈入读常盘台中学。","MAY-180601-A":"学园都市高层指派暗部组织ITEM摧毁黑暗的五月计划的研究设施。设施遭到破坏，黑暗的五月计划失败。","MAY-180601-B":"麦野沉利在行动后唤醒绢旗最爱，将她作为ITEM的新成员带走。","IDX-180701-A":"茵蒂克丝的记忆被消除。魔法师开始追捕她，她不得不逃亡。","MEN-180701-A":"上条当麻与蜜蚁爱愉相遇。蠢动俊三仍在追捕蜜蚁，原路线中他未被食蜂操祈洗脑。","MEN-180801-A":"上条当麻撞到食蜂操祈，意外丢失手机。两人由此相识。","MEN-180801-B":"蜜蚁爱愉向上条当麻发送求助短信。上条因手机丢失，没有看到短信。","MEN-180801-C":"蜜蚁爱愉未能等到上条的帮助，陷入危机。","MEN-180801-D":"上条当麻与食蜂操祈在相识后逐渐熟悉彼此，成为好友。","MEN-180801-E":"蠢动俊三决定抓捕食蜂操祈，并着手追捕她。","MEN-180801-F":"追捕冲突中，上条当麻为保护食蜂操祈而身受重伤。","MEN-180801-G":"蠢动俊三在追捕冲突中死亡。","MEN-180801-H":"面对重伤的上条当麻，食蜂操祈使用自己的能力进行紧急救治，使他活了下来。","MEN-180801-I":"原路线中的救治使上条当麻脑部受损，此后无法形成关于食蜂操祈的长期记忆。","LEM-181001-A":"白井黑子与初春饰利加入风纪委员第177支部。两人在共同工作中逐渐成为好友。","LEM-181001-B":"在负责人固法美伟带领下，白井黑子和初春饰利参与支部的案件调查，解决一些案件。","SIS-181201-A":"绝对能力者进化实验启动，一方通行开始参与实验。原路线的实验以御坂美琴DNA图谱衍生的克隆体为对象。","SIS-181201-B":"实验开始后，一方通行首次击杀御坂00001号。","LEM-190401-A":"白井黑子入读常盘台中学，开始新的校园生活。","LEM-190401-B":"白井黑子在常盘台结识御坂美琴。","SIS-190511-A":"御坂9982号在研究所诞生。","SIS-190511-B":"研究方指派御坂9982号处理数名御坂妹妹的遗体。","IDX-190617-A":"上条当麻发现御坂美琴与几名小混混发生冲突，误以为她受到威胁，上前介入。美琴使用能力电倒了除上条以外的人。","IDX-190617-B":"发现上条当麻能够抵挡自己的攻击后，美琴将他视为对手，开始尝试战胜他。","LEM-190623-A":"御坂美琴原来的室友搬离宿舍。白井黑子搬入美琴的房间，成为她唯一的室友。","ABL-190701-A":"御坂美琴作为学园都市代表前往俄罗斯，参加能力作战演习。","ABL-190705-A":"御坂美琴结束俄罗斯行程，返回学园都市。","BLD-190708-A":"姬神秋沙进入三泽塾学习。","LEM-190711-A":"下午，各校能力开发课讲解超能力的本质。量子力学型能力改变事件发生的概率。","LEM-190711-B":"常盘台同期开课，授课教师讲解两类能力的理论基础。","LEM-190711-C":"下午，大圄老师在栅川中学讲授能力开发课。","IDX-190711-A":"下午，月咏小萌给上条当麻所在的班级讲解超能力的本质。","LEM-190712-A":"学园都市的所有学校都在进行学生们的能力等级检查，一直持续到下午放学时间。","LEM-190712-B":"初春带佐天去见黑子并结识美琴，四人首次一同见面。银行劫案突发，佐天保护人质，美琴与黑子协助制服劫匪。","LEM-190712-C":"检查结束后，白井黑子扑到御坂美琴的身上，要求姐姐大人安慰没有升级到Level 5不能保护姐姐大人的自己。","LEM-190712-D":"检查后，佐天泪子心情低落，缠着初春饰利求安慰。初春本想安慰她，反被她的玩笑吓得大叫。","IDX-190712-A":"检查结束后，土御门元春嚷嚷着要去找妹妹安慰自己受伤的心灵，然后被羡慕嫉妒恨的上条当麻与蓝发耳环锤了一顿。","LEM-190713-A":"佐天表示要去洗手间也暂时离场，随后佐天在洗手间被重福省帆用电击棒偷袭昏迷，眉毛被特制墨水画成两条粗眉毛。作案者不明，但受害者都被画了两条粗眉毛。","LEM-190713-B":"白井黑子与牧上小牧准备去风纪委员第177支部工作。","IDX-190713-A":"放学后，上条当麻邀同学去游戏厅。玩家若与他相熟且在场，也会收到邀请。","LEM-190714-A":"下午，御坂美琴在路边踢自动贩卖机，想让饮料掉下来，玩家路过时可能撞见。","LEM-190714-B":"佐天泪子得知被重福省帆用特殊墨水画的眉毛至少要一星期才能褪色，气急败坏。","IDX-190714-A":"周日上午，上条当麻被小狗追着跑过街头，路过的玩家可能遇见他。","LEM-190715-A":"早间，白井黑子与御坂美琴一起上学。上学途中，黑子凑近美琴，身上带着的呱太图案私人物品露了馅。","LEM-190715-B":"早间，佐天泪子容光焕发的来到教室，说自己这个周末的试卷完成的非常好，终于可以不用抄作业了，结果却发现自己忘记带试卷到学校，初春饰利表示泪子十有八九又忘记写作业了，佐天泪流满面的反驳。初春表示试卷说不定夹在书本里，佐天从书本里找到一张纸，满心欢喜的拿出来后却发现是超市打折券。","IDX-190715-A":"早间，上条当麻来到教室，偷偷摸摸的找玩家借周末作业，并表示他的作业被老鼠啃坏了。上条刚开始抄作业，就被班主任月咏小萌逮了个正着。","IDX-190715-B":"下午，上条当麻与蓝发耳环讨论着有关肌肉恢复的话题，正巧前排的吹寄制理桌子上有个肩部按摩仪。蓝发耳环向吹寄制理借肩部按摩仪，措辞暧昧惹她误会，挨了一顿打。","IDX-190716-A":"早上，蓝发耳环在教室里向上条当麻与土御门元春展示\"地板手冲\"的技巧，也就是所谓的脸朝下趴在地上然后把男人的那个东西夹在自己的身体和地板之间来回磨蹭。吹寄制理正巧进教室，还以为蓝发耳环正在做俯卧撑，于是表扬了蓝发耳环两句。","LEM-190716-A":"美琴独自约了初春饰利去六花亭吃甜点，并吐槽黑子\"和老妈一样\"。初春的芭菲刚上桌就被黑子逮住去加班了，只留下了她的风纪委员袖章。","LEM-190716-B":"拿着袖章来到风纪委员177支部的御坂美琴被固法美伟误认为是来支援的新人，美琴正巧也想体验一下风纪委员的生活干脆认下。美琴体会到风纪委员的工作不仅仅是处理各种大案，还有处理生活中的各种小事。","LEM-190717-A":"白天，\"虚空爆破\"的始作俑者介旅初矢使用能力量子变速制造的炸弹重伤了一名风纪委员。但由于风纪委员与警备员都在调查Level 4，他一直逍遥法外。","LEM-190717-B":"中午，上条当麻遇见了在停车场里找车的木山春生，由于上条需要去月咏小萌家补习，所以便拉来了一旁路过的御坂美琴，让她一起帮忙。最终，精疲力尽的美琴终于帮木山找到了车。","LEM-190717-C":"木山离开后，御坂美琴遇到了购买特价鸡蛋但因为全摔在地上报废而哀嚎的上条当麻。决斗后，上条给美琴起了一个外号\"哔哩哔哩\"，并假装自己失败而认输，结果反而激怒美琴，于是被暴怒的美琴追杀了一晚上。","LEM-190718-A":"\"虚空爆破\"的威力和范围逐渐扩大，风纪委员找不到线索，在线上开会讨论，固法美伟认为必须与警备员互相协助。风纪委员177支部中，由于爆炸威力较大，风纪委员都认为犯人一定是Level 4，然而书库中却没有对应的能力者，白井黑子与初春饰利只好反复检查现场遗留物。","LEM-190718-B":"下午放学后，御坂美琴遇到了佐天泪子。佐天感到周围的朋友(白井黑子、初春、美琴)都很厉害，只有自己派不上什么用场，表示如果有幻想御手也许能够成为Level 5。","LEM-190718-C":"黑子紧急打电话给初春；初春刚得知地点是Seventh Mist就挂断电话去协助疏散，没能听到犯人的目标是她自己。初春将情况转告佐天泪子与御坂美琴，让她们帮助疏散人群。","LEM-190718-D":"此时，介旅初矢让附近的小孩拿着青蛙玩偶递给初春，随后蹲在角落里观看。炸弹即将爆炸，初春急忙把青蛙玩偶扔向一边。","LEM-190719-A":"早上，御坂美琴在上学路上拦住上条当麻，担心他四处宣扬昨日救人的功劳。上条说人没事就好，随即离开。","LEM-190719-B":"美琴想起佐天提过的幻想御手。黑子在书库里查到多起能力等级与破坏力不符的案件，怀疑幻想御手确实存在。","LEM-190719-C":"下午，两人前往 jonaGarden。她的攻击伤不到上条，却因出力过大导致学园都市停电一整夜。","LEM-190719-D":"深夜，佐天搜索幻想御手，意外从冷门论坛取得音频文件。这是她唯一一次取得音频。","IDX-190719-A":"深夜，茵蒂克丝为躲避史提尔·马格努斯与神裂火织追捕，首次进入学园都市。城内仍因铁桥冲突停电。","IDX-190720-A":"08:00，上条当麻起床晒被子，发现茵蒂克丝挂在阳台栏杆上。抱她下来时，右手的幻想杀手破坏了她身上的移动教会，修道服随之散开。","LEM-190720-A":"清晨，学园都市恢复供电。首批幻想御手使用者开始昏迷。","LEM-190720-B":"美琴、黑子和木山与佐天、初春在餐厅碰面，谈起幻想御手的副作用及调查安排；仍持有音频的佐天因此犹豫。","LEM-190720-C":"散场后，若佐天仍持有音频，她不甘心，想亲自试用幻想御手。美琴察觉异样，折返回来询问；佐天藏起音频时失手碰落护身符。","IDX-190720-B":"史提尔·马格努斯追到宿舍。上条打赢了他，茵蒂克丝却受波及重伤，史提尔逃走。","IDX-190720-C":"为免无关人员发现茵蒂克丝和魔法的存在，上条没有报警，转而带她向月咏小萌求助。茵蒂克丝指导小萌用日常器具布置魔法阵，施展治疗术式。","LEM-190721-A":"16:00，佐天和明美、小睦、真子决定一同使用幻想御手，能力暂时升至 Level 1。","LEM-190721-B":"佐天挺身保护钢盾，黑子及时制服混混并取得幻想御手音频，佐天对自身能力不足可能更加介怀。","LEM-190722-A":"木山说学习装置或许能提升能力等级，但需要调动五感，音频却只作用于听觉。美琴提出“通感”的可能。","LEM-190722-B":"下午，明美因使用幻想御手昏迷。初春在电话里安慰佐天，赶到宿舍时却发现她已昏迷，随即把她送到冥土追魂所在的医院。","LEM-190722-C":"初春可因佐天昏迷求助；若佐天未昏迷，仍可因其他使用者昏迷或风纪委员调查接触木山。冥土追魂帮美琴和黑子确认木山的身份及初春被绑架的事实，两人仍不知她们身在何处。","LEM-190722-D":"深夜，木山在废弃建筑中向初春讲起自己的过去和昏迷的学生。她将卸载程序交给初春，保证事后恢复原状。","LEM-190723-A":"早上，白井黑子通过风纪委员的渠道，让警备员在各个路口设卡，检查来往车辆。中午，警备员在第19学区的路口拦下木山春生的车。","LEM-190723-B":"大量能力者的 AIM 扩散力场被强制同步，失稳后凝聚成幻想猛兽。木山解释猛兽的成因，提出卸载幻想御手，切断使用者与网络的连接。","LEM-190723-C":"黑子用空间移动带初春和卸载程序去找警备员，美琴留下牵制猛兽。初春在警备员协助下向全市播放卸载程序。","LEM-190723-D":"美琴听见幻想御手使用者的心声。美琴用电流灼烧猛兽体表，找到核心，以超电磁炮摧毁它。","LEM-190723-E":"木山被捕，关进特殊犯罪者成人矫正刑务所。她表示，即使身在狱中也会继续设法救学生。","LEM-190723-F":"初春、美琴与黑子赶到医院，见到已恢复正常的佐天。","LEM-190723-G":"木原那由他得知经过，明白木山并未背叛枝先绊理等人，反而开始怀疑阻止木山的美琴是否配得上众人憧憬的 Level 5。","IDX-190724-A":"上条当麻带着茵蒂克丝去澡堂。上条在男澡堂内被神裂火织袭击，在战斗中知道了茵蒂克丝的记忆清除以及她和神裂与史提尔之间的关系。","IDX-190724-B":"上条当麻试图劝说神裂火织放弃对茵蒂克丝的控制，但被神裂击败。被击败的上条在月咏小萌家昏迷至07月27日。","LEM-190725-A":"上午，婚后光子正式转学到常盘台中学，但在找宿舍时迷路了。婚后初遇闲逛的白井黑子，带路的黑子由于身材问题被婚后当作了小学生，两人吵吵闹闹。","LEM-190725-B":"常盘台宿舍举行纪念活动，人物之间因快递及物品引发一系列误会。","IDX-190725-A":"承接 24 日。上条尚未醒来，茵蒂克丝当天动向未明。","LEM-190726-A":"众人参与泳池清扫，意外的药物事件引发骚乱。","IDX-190726-A":"承接 24 日。上条仍在昏迷。","IDX-190727-A":"当麻向小萌询问了有关人体记忆力极限的问题，小萌表示人体的记忆力极限非常大。当麻推断出教会高层为了约束茵蒂克丝，才每年对她进行一次记忆清除。","IDX-190727-B":"当麻带着茵蒂克丝告别月咏小萌，回到了自己的家里。","IDX-190728-A":"01:00，史提尔·马格努斯和神裂火织潜入上条当麻家对茵蒂克丝执行记忆消除。战斗中，上条触发了茵蒂克丝的自动书记模式，茵蒂克丝开始暴走并无差别攻击。","LEM-190728-A":"游泳社邀请众人参加写真拍摄，利用固态光量子科技模拟环境；意外的药物事件使摄影现场陷入混乱。","IDX-190728-B":"上条当麻告知史提尔与神裂火织二人，茵蒂克丝不需要进行记忆消除也可以正常生活，二人明白自己被教会欺骗。上条与史提尔与神裂三人合力对抗暴走的茵蒂克丝。","IDX-190728-C":"上条用右手偏转茵蒂克丝的攻击。余波击中树状图设计者，残骸坠入第19学区。","LEM-190729-A":"上午的理论课结束后，佐天发愁去哪吃饭时遇到了带着便当的重福省帆。二人分享了便当后冰释前嫌，并约定了书信往来。","LEM-190729-B":"特别补习结束，佐天与前来迎接她的朋友重新会合。","BSP-190730-A":"上午，一群混混在小巷内围住婚后光子。听闻婚后遇袭，美琴与佐天十分愤慨，想要亲自揍他们一顿。","BSP-190730-B":"在第177支部，固法美伟介绍近期实施多起由Level 0袭击能力者事件的武装无能力集团大蜘蛛:\"大蜘蛛\"在两年前突然开始扩张势力，并购入走私枪械，十分危险。由于固法状态不好，美琴便代替她和白井一起前往\"大蜘蛛\"位于第10学区的据点\"Strange\"打探消息。","BSP-190730-C":"在蛇谷次雄即将对二人下手之时，真正的黑妻绵流拿着牛奶突然现身。在黑妻打倒一部分\"大蜘蛛\"成员，并说出这个所谓的黑妻真名叫做蛇谷次雄后，蛇谷惊恐地带领残余部下逃离。","BSP-190731-A":"佐天决定直接去问固法，但得知固法今天请假没来第177支部，于是众人一同前往固法的宿舍一探究竟。固法的室友柳迫碧美告知众人固法此时不在，随后热情招待了众人。","BSP-190731-B":"美琴认为固法身为风纪委员却要将镇压的消息通报给黑妻，固法则讲述了当年蛇谷设计导致黑妻消失的事件。此时黑妻绵流出现，并说明自己两年间的动向，并表示\"大蜘蛛\"是自己一手建立的，因此他决定独自一人亲手捣毁\"大蜘蛛\"。","BSP-190731-C":"另一边，由于蛇谷次雄被黑妻绵流曝出真名，\"大蜘蛛\"的成员开始怀疑蛇谷假扮了黑妻。蛇谷气急败坏，让部下立刻去找出并解决掉黑妻。","BSP-190801-A":"上午，警备员即将展开行动镇压\"大蜘蛛\"，御坂美琴与白井在路上截住固法，并为她戴上落下的风纪委员臂章，固法美伟终于还是决定承担起作为风纪委员的责任。蛇谷次雄打算仗着枪械与人数的优势将独自前来的黑妻绵流杀死，但作为增援力量的固法与白井黑子与美琴赶到。","BSP-190801-B":"黑妻绵流主动向固法美伟自首，表示无论自己过去做的事情出发点是什么，但终究都是违法的。黑妻坦然的接受了警备员的逮捕，临行前，黑妻与固法放开心结，异口同声地夸赞起武藏野牛奶。","SIV-190801-A":"普通司机山岳扬子驾驶卫星诱导车运送人造卫星，在驶入第7学区时，某个无政府主义恐怖组织远程劫持了卫星诱导车，要求山岳扬子开车前往第3学区。警备员发现卫星诱导车路线改变后立刻与山岳扬子通话，得知远程劫持的消息。","SIV-190801-B":"初春饰利哆嗦着跳伞来到卫星诱导车的车顶，让山岳扬子只管刹车，自己会打开降落伞提供额外空气阻力。白井黑子带着御坂美琴赶到高架桥废墟，美琴控制磁力协助卫星诱导车刹车与避免翻车。","BSP-190802-A":"常盘台中学举办盛夏祭，御坂美琴邀请初春饰利与佐天泪子前去参观。而美琴带着初春与佐天参观。","BSP-190802-B":"中午，初春与佐天泪子看完展览后去吃甜品，初春看见佐天为蛋糕过于漂亮不忍心下刀，于是过去干净利落的将其切成几块。美琴离开去准备小提琴表演，初春与佐天听到了外面叫价的声音，发现正在举办排卖会，并看见了熟人固法美伟也正一脸期待的参加拍卖。","BSP-190802-C":"下午，心情平复后的御坂美琴表演了精彩的小提琴独奏。","BSP-190802-D":"土御门舞夏作为缭乱家政学校的学生应邀来到常盘台中学辅助布置盛夏祭，她邀请了哥哥土御门元春和自己一起前去。元春拉上自己的好友上条当麻与蓝发耳环一块出发，上条又叫上了茵蒂克丝一起。","ENG-190803-A":"由于高等级能力者的产生极具偶然性且不可再生，学园都市在过去推进了大量保存高等级能力者的研究项目，其中一项为工科标本。根据技术开发路线的差异，不同工科标本的思考组件不同:有些工科标本采用了仿生学思考组件，因此具有人类的思考能力与情感。","ENG-190803-B":"人偶说自己是由\"博士\"老婆婆制作的工科标本，名为\"小祈\"。在解释了工科标本是什么之后，小祈请求食蜂救出被关押在学园都市某处的秘密设施的博士。","ENG-190803-C":"然而，食蜂操祈不知道的是，博士从一开始制造小祈，就是为了有朝一日能够利用小祈的善良引诱真正的食蜂来救出自己。被救出的博士借助自己在监狱内安排的内鬼使用橡胶弹射击食蜂，导致食蜂晕倒，准备抛弃小祈、带上自己真正的杰作集成都市逃离学园都市。","POL-190804-A":"下午，初春饰利与佐天泪子在HARBS甜点屋里闲聊。佐天聊起之前听说过的都市传说，特别是UFO与外星人，婚后表示这可能只是学园都市开发的飞行器在进行测试。","POL-190804-B":"大圄老师发给佐天泪子与初春消息，安排初春与佐天08月05日前往第13学区的儿童养护设施罗汉柏园(一处孤儿院)做志愿者。","ENG-190804-A":"食蜂对这种随意践踏他人心灵的家伙非常生气，决定追踪博士。食蜂通过大范围的记忆读取，最终和小祈在第18学区的一处公园找到了博士。","ENG-190804-B":"博士说自己制作的集成都市通过演算，得出食蜂操祈与学园都市都会被毁灭的结论，因此她必须借助小祈这个人偶逃出学园都市。食蜂愤怒的夺走并摔碎了集成都市。","POL-190805-B":"为了掌握舍监的把柄，御坂美琴与白井黑子决定跟踪这阵子每次休假都会出门的舍监，最后发现舍监前往的地方是第13学区的罗汉柏园。看到舍监担任义工温柔的照顾孤儿们，感动的黑子对自己以前说舍监是老处女的发言而感到羞愧。","POL-190805-C":"虽然过程艰辛，但舍监在大圄老师心中的好感度不断的上升。大圄老师感谢后，直接向罗汉柏园院长求婚去了。","POL-190805-A":"深夜，因为乱杂开放现象，学园都市各处出现地震现象，婚后光子在其宿舍内被突如其来的地震导致被她收集的玩偶撞致昏迷，连夜送到医院。","POL-190806-A":"上午，栅川中学初一2班(初春饰利与佐天泪子隔壁班)突然来了一名转学生，名为春上衿衣，从第19学区转学过来的她，成为了初春的室友。白井黑子、佐天等人协助她整理好行李之后，御坂美琴提议大家一起出游增进感情，但黑子与初春作为风纪委员需要去开会讨论最近频繁发生的地震，美琴与佐天与春上只能在会议场所之外等待。","POL-190806-B":"晚上，御坂美琴与白井黑子与初春与佐天泪子与春上一起参加花火大会。游玩途中，花火大会会场突然发生了地震，在初春与春上差点被一根灯柱砸到的时候，一台驱动铠挡住了落下的灯杆。","POL-190806-C":"佐天泪子送初春与春上衿衣回到寝室，顺道买了个昂贵的西瓜用以安抚初春。初春安慰了春上，并和她一起享用了佐天带来的西瓜。","BLD-190806-A":"奥雷欧斯·伊萨德潜入学园都市，盯上了拥有\"吸血杀手\"能力的原石，姬神秋沙。奥雷欧斯·伊萨德通过一系列布置，控制了姬神与整个三泽塾的所有学生。","POL-190807-A":"上午，初春饰利带春上衿衣前往第21学区的自然公园散心，这让来到初春宿舍想找初春玩的佐天泪子扑了个空。可春上的情绪愈发激动，与此同时她们所在的自然公园又出现了因为乱杂开放而产生的地震现象。","POL-190807-B":"众人随后来到病房看望春上，春上说出了自己被家里人送来学园都市后就被抛弃，成为了抛弃物，一直辗转在各个研究所，并认识了朋友枝先绊理，并拿出了枝先绊理的照片。虽然枝先在小时候就转送到其他设施，但最近春上听到了枝先通过精神感应向春上求救的声音，因此自己一直在寻找朋友。","POL-190807-C":"泰瑞丝缇娜表示木山春生已被保释出狱，同时初春搜索到一篇关于乱杂开放的论文，其中提到了AIM基础场诱爆实验的研究所地址。晚上，乔装打扮的美琴潜入了研究所，碰到了前来研究所寻找资料的木山。","POL-190807-D":"面对泰瑞丝缇娜要带走孩子们的要求，木山无法接受并想阻止她们。但美琴站出来阻止了木山的行动；木山只能眼睁睁的看着泰瑞丝缇娜带走孩子们。","BLD-190807-A":"姬神在学园都市逛了一整天都没有什么收获，她来到快餐店吃汉堡，遇见了上条当麻与茵蒂克丝。姬神回到三泽塾后告知了奥雷欧斯有关上条与茵蒂克丝的事情，奥雷欧斯认为上条是新的监视茵蒂克丝的恶人。","BLD-190807-B":"夜间，奥雷欧斯在三泽塾成功发动黄金炼成，通过扭曲空间，将正在上条当麻家里睡觉的茵蒂克丝传送到了三泽塾。姬神秋沙决定告诉上条，茵蒂克丝被传送到了三泽塾。","BLD-190807-C":"上条当麻在昏迷前用右手触碰姬神秋沙化作的黄金雕像，幻想杀手让姬神重新变回人类。姬神与茵蒂克丝将上条送去冥土追魂的医院，茵蒂克丝送给了姬神一个十字架，封印了她的吸血杀手能力。","POL-190808-A":"佐天拉着初春打算去看望春上，却在路上遇到了失落的木山春生。在初春与佐天的引导下，木山决定带着这些数据去先进状况救助队研究所。","POL-190808-B":"初春与佐天泪子与木山来到先进状况救助队研究所，木山春生把存储有资料的硬盘交给了泰瑞丝缇娜。受到批评的初春重新打起了精神，开始了搜查，最终发现抛弃物孩子们被转移到了第23学区的秘密研究所。","POL-190808-C":"正当一行人想破坏实验设备救出孩子们时，泰瑞丝缇娜将安置在大楼内的能力下降装置打开。佐天将设备破坏，美琴等人恢复了能力，救出了抛弃物孩子们。","BLD-190808-B":"回去的时候，在路上遇见了被人遗弃在纸箱子里等待被收养的三色猫。回去后，茵蒂克丝将这只三色猫命名为\"斯芬克斯\"。","BLD-190808-A":"被封印吸血杀手的姬神秋沙，被雾丘女学院判定为无能力而遭到退学。小萌了解了姬神的情况后，让姬神住在自己家，并让姬神完成了转学手续，成为了上条当麻的同班同学，只需要等到开学就可以前去报道了。","POL-190809-B":"固法美伟经常去的澡堂因为经营不善即将倒闭。固法通过发传单，最终以御坂美琴曾经来过这里为卖点，成功吸引了一大批顾客前来泡澡。","POL-190809-A":"木山春生的学生们苏醒，正逢木山生日，孩子们用学园都市的空艇录制了一段视频祝木山老师生日快乐。","SIS-190810-A":"近段时间，为了妨碍超电磁炮量产计划进行，布束砥信在偏僻的小路里散布现金储值卡，引得谣言四起，造成大量人员来此寻宝。中午，黑子回到风纪委员第177支部后，初春解释最近在小巷中发现现金卡的数量逐渐增多，有越来越多的人进行寻宝。","SIS-190810-B":"围观了全过程的御坂美琴出面，询问布束砥信为什么要这么做，却因没有掌握好辈分关系而被布束砥信回旋踢。布束砥信表示她散布现金卡的目的是为了破坏在学园都市阴暗面的神秘计划，并称呼美琴为\"原型\"。","SIS-190811-A":"御坂美琴查明了布束砥信的真实身份:幼年时期的布束砥信就在生物学与精神医学领域崭露头角，目前作为高三学生与副研究员在山下大学附属医院与樋口制药公司协助研究，而樋口制药公司正是美琴幼时捐赠DNA图谱…深夜，美琴换装准备潜入樋口制药公司调查。","SIS-190812-A":"御坂美琴在08月11日得知克隆人一事只是虚惊一场后，情绪变得莫名兴奋，就连购买饮料都没有回旋踢自动贩卖机，而是老实地投币，对待白井黑子也没有往常那么粗暴，这让黑子怀疑自己面前的姐姐大人是否是\"伪…","SIS-190813-A":"上午，佐天泪子来到初春饰利的宿舍。佐天兴奋地向春上衿衣炫耀自己今天找到的几张现金卡，不料春上拿出了一大叠现金卡，让佐天很是眼红。","SIS-190813-B":"下午，木原那由他跟踪观察御坂美琴，目击到美琴脚踢自动贩卖机意图盗取罐装果汁的罪行，借此挑起战斗。木原那由他通过逆向解析美琴AIM扩散力场与之周旋，但被中途插手的削板军霸打断，随后惊讶于美琴与削板的强大，因混乱与疲劳而失去意识，被舍监带离。","SIS-190814-A":"下午，美琴准备利用纵横交叉的小巷揭穿目光的真身，却发现目光来源是两位正在巡逻的警备员，顿时认为是自己错怪对方了。晚上，御坂带黑子与佐天与初春前往烤肉店犒劳她们，却在初春的无心之言中得知另一股让人浑身不舒服的目光来源正是黑子。","SIS-190815-A":"下午，御坂美琴在寻找稀有呱太玩偶时见到了御坂9982号，并尝试追上对方(御坂妹妹第一次正式露面)。为了套出克隆人计划的信息，美琴一路跟随御坂9982号，并和她度过了一段愉快的时光，还把自己费尽千辛万苦抽到的呱太勋章送给了御坂妹妹。","SIS-190815-B":"20:00，超电磁炮量产计划第9982次实验开始，御坂美琴目睹御坂9982号被一方通行杀死。情绪失控的美琴攻击一方通行，一方通行完全没有搭理美琴，仅凭自身能力便隔绝了美琴的所有攻击。","SIS-190816-A":"01:00，陷入绝望的御坂美琴遇到了布束砥信。布束砥信向美琴讲述了自己和御坂妹妹们的经历，看到御坂妹妹有了感受世界的行为后，她就不再觉得她们只是被制造的产品，因此希望通过散步现金卡的方式，阻碍超电磁炮量产计划的进行。","SIS-190817-A":"美琴潜入多个研究设施，发现实验的详细资料，她决定通过破坏所有相关设施来阻止计划。美琴在夜间变装行动，摧毁了数个研究所。","SIS-190818-A":"白天，固法美伟跟白井黑子等人提起最近各处研究设施发生不明火灾，但对方并没有向风纪委员求援。在一家研究所听取报告的凯兹·诺克莱本推断袭击研究所的很可能是电磁系能力者，如果是御坂美琴的话，靠他们自己的实力几乎不可能对抗，因此委托暗部ITEM进行护卫以争取迁移设备与数据的时间。","SIS-190819-A":"上午，布束砥信准备给御坂妹妹们输入情感程序，让她们获得情感产生恐惧与厌战情绪。布束砥信被ITEM的绢旗最爱逮个正着，布束砥信尝试用手枪吓退绢旗最爱，子弹却被绢旗的氮气装甲挡住。","SIS-190819-B":"下午，御坂美琴潜入位于第17学区的S处理器公司，遭遇ITEM的芙兰达·塞维伦，两人在设施内激战。美琴即将获胜时，同属ITEM的麦野沉利加入战局，芙兰达与绢旗最爱与泷壶理后撤离。","SIS-190820-A":"美琴继续与上条聊天时遇见御坂10031号。美琴不再理会抱着十多罐饮料的上条，拉走御坂10031号后经过询问，得知超电磁炮量产计划依旧在进行。","SIS-190820-B":"御坂10032号出现，主动帮上条拾起饮料并搬回宿舍。御坂10032号在上条宿舍门口遇见了正准备出来丢垃圾的土御门舞夏，土御门舞夏表示上条与茵蒂克丝同住在宿舍。","SIS-190821-A":"上午，御坂美琴前往树状图设计者信息接收中心，虽然树状图设计者坠毁在第19学区，但这里仍承接了大量的数据交换功能。来到交换机终端区，美琴发现这里已被摧毁，而这意味着所有的实验信息已被分布式存储到了每一个超电磁炮量产计划承接设施。","SIS-190821-B":"上条当麻刚好路过，在御坂10032号的威胁下上条只好临时照看黑猫。上条从床底的玩偶里找到了美琴记录的有关超电磁炮量产计划的内容，上条跳窗离开，开始寻找美琴。","SIS-190821-C":"茵蒂克丝被上条当麻独自留在家里。傍晚，因为上条一直没有回家，饥饿的茵蒂克丝前往月咏小萌的住所吃晚饭并向小萌请教了有关超能力的问题。","SIS-190822-A":"01:00，上条当麻通过远处受到波动电磁场影响而自行转动的风力发电机扇叶确定御坂美琴的行踪，找到了在铁桥旁哭泣的美琴。美琴十分自责，认为御坂妹妹们的死亡都是自己导致的，表示她要牺牲自己来避免其他御坂妹妹的牺牲。","SIS-190822-B":"上条当麻拖着痉挛的身体和御坂美琴一同前往实验地点，发现一方通行正在虐待御坂10032号。上条突破一方通行的防御，但很快被一方通行的全方位攻击打飞。","SIS-190822-C":"以一方通行作为中心的超电磁炮量产计划被终止，因此研究员天井亚雄背叛了学园都市。剩余的御坂妹妹获得自由，小部分御坂妹妹留在学园都市，大部分被分配在全球各处的学园都市协力机关。","SIS-190823-A":"御坂美琴与御坂10032号前来探病。美琴则表示会对存活的御坂妹妹们负起责任。","SIS-190824-A":"上午，御坂美琴前往佐天泪子的宿舍，借用烤箱打算自己做曲奇。最终，美琴因自己的不坦率，还是未能送出饼干。","SIS-190825-A":"白井黑子准备上街买食材，事实上今天的学习会是火锅派对。晚上，在佐天的宿舍天台上，名为学习会实际上是火锅派对终于开始。","POL-190826-A":"御坂美琴与白井黑子与佐天泪子与初春饰利与春上衿衣一同来看望将于08月27日出院的枝先绊理。她们得知枝先绊理需要搬家，而春上衿衣也会离开初春的宿舍，搬去和枝先绊理同住。","REV-190826-A":"见义勇为的光子运用能力制服了抢劫犯，赢得路人的一致好评。然而路过的有富春树却谴责了光子的行为，认为她滥用能力，并表示人类站到食物链顶端靠的不是什么超能力，而是智慧。","ANG-190826-A":"姬神来到一处汉堡店，她认为那里的汉堡很好吃，决定将所有的汉堡全部买下。姬神买下所有汉堡后，将一大袋子的汉堡搬回了月咏小萌家里。","REV-190827-A":"布束砥信发现人造人菲布理与珍妮的一部分大脑底层代码，是基于她早年的理论成果所开发的，这让她倍感自责，试图解救她们。布束砥信送走了菲布理之后，继续留在STUDY Corporation公司，试图找到解毒药的配方。","REV-190827-B":"有富春树外出将自己的\"生化智能计划\"投送给木原一族，结果被木原幻生嗤之以鼻的评价为\"小学生的学生的暑假作业\"。有富春树对此气愤不已，认为学园都市的研究者把能力等级当成了唯一的研究标准，因此决心自己推动\"生化智能计划\"。","REV-190827-C":"傍晚，菲布理在一片花丛中睡着，被结束聚餐的美琴与佐天与初春与黑子发现。苏醒的菲布理认出了美琴，随后说出了自己的名字，但除此之外菲布理就什么都不知道了。","ANG-190827-A":"上午，上条当麻的父亲，身为普通人的上条刀夜从国外出差回来，回到了在冲绳的海边别墅\"海神\"。下午，上条带着茵蒂克丝来到冲绳的海边别墅\"海神\"，准备和父亲上条刀夜与母亲上条诗菜住一段时间。","AUG-190827-A":"一方通行在便利商店买完咖啡后，在回宿舍的路上遇见了仅披着蓝色毛毯的最后之作，一方通行以为她是普通的御坂妹妹便没有在意。最后之作跟着一方通行回到了他的宿舍，在大桌上睡了一晚上。","REV-190828-A":"这一天是学园都市研究展览大会，简称学究会，是第3学区的一项内部技术交流活动。不仅是很多研究者被邀请参加，也有很多学生前往参观。","ANG-190828-A":"上午，上条当麻却发现世界大变样:世界上一些人的\"内在\"与\"外表\"都被替换了。因为天使坠落术式，茵蒂克丝变成了蓝发耳环的样子，龙神乙姬变成了御坂美琴的样子，上条的母亲上条诗菜变成了茵蒂克丝的样子。","AUG-190828-A":"最后之作没有换洗衣物，一方通行只好前往研究所找芳川桔梗，拜托她协助购买小女孩的换洗衣物。在购物途中，一方通行从芳川桔梗那里得知最后之作的身份信息。","REV-190829-A":"布束砥信找到了解毒药的配方，通过网络联系上了御坂美琴，告知了有关菲布理的信息，两人在第17学区的一处废弃工厂会面。布束砥信将解毒药配方交给美琴，但有富春树突然现身。","ANG-190829-A":"为了不看到父亲上条刀夜与\"茵蒂克丝外貌\"的母亲上条诗菜亲热，上条当麻整晚盯着刀夜没睡，坚持到上条诗菜醒来。上午，上条与土御门元春与神裂火织与米夏·克洛伊洁芙一起调查天使坠落术式背后的真相。","AUG-190829-A":"芳川桔梗经过对剩余数据的分析，发现最后之作被前研究员天井亚雄植入病毒，一方通行决定拯救最后之作这个\"家人\"。天井亚雄趁一方通行离开的时候，前往餐厅劫持了失去意识的最后之作。","REV-190830-A":"清晨，御坂美琴苏醒，发现自己的身下有布束砥信偷偷留下的U盘。不甘失败的有富春树负隅顽抗，在众人攻入总控室的前一刻，强制令珍妮进入暴走状态并朝学园都市发射导弹，随后有富春树便被逮捕。","REV-190830-B":"下午，受国外研究机构邀请，布束砥信带着菲布理与珍妮准备乘坐第23学区的专机离开学园都市，由其他国家的实验室负责调整菲布理与珍妮的身体机能。在第23学区，御坂美琴，白井黑子，佐天泪子，初春饰利前来践行。","ANG-190830-A":"上条当麻带着茵蒂克丝回到学园都市。土御门元春前来看望因为海边别墅被夷为平地而失魂落魄的上条，顺便从妹妹土御门舞夏那里把小猫\"斯芬克斯\"带来了。","AUG-190830-A":"一方通行与芳川桔梗找到最后之作，并轻易击败天井亚雄。一方通行全力使用自己的能力清除了最后之作脑中的病毒，但因此无力维持自身防护，被天井亚雄使用特制手枪射中头部而昏迷。","AUG-190831-C":"下午，上条当麻在宿舍不断和暑假作业搏斗，却因为茵蒂克丝的突然靠近，上条不慎打翻书架导致古文作业混在了书堆里。于是上条在安顿好茵蒂克丝后，和男人跑了一趟去解决诅咒，随后熬了一整夜用来补暑假作业。","AUG-190831-A":"上午，艾扎力伪装成海原光贵与御坂美琴搭话。上条击败艾扎力，明白了艾扎力对美琴的感情，双方定下了\"守护美琴和她周遭的世界\"的约定。","AUG-190831-B":"一方通行在医院治疗头部中弹的伤口时，冥土追魂为他开发了项圈式电极。电极通过改变一方通行的脑电波波长，有限度地连接御坂网络，从而暂时性恢复计算力和语言能力。","DAI-190901-A":"暑假结束，第二学期开始，上午是各个学校的开学典礼。大霸星祭营运委员会成立，开始筹划大霸星祭。","HYO-190901-A":"上午，上条当麻前往某中学参加开学典礼。小萌将乱入的茵蒂克丝与土御门舞夏赶出教室后，正式介绍真正的转学生姬神秋沙。","HYO-190901-B":"中午，在M高中，AIM扩散力场稳定凝聚态在接触到茵蒂克丝后变为了实体\"风斩冰华\"并与茵蒂克丝成为了朋友，但此时并没有人知道风斩冰华不是人类。风斩冰华使用力量过度，无法继续维持实体，暂时性的消散。","NEC-190901-A":"一方通行在冥土追魂的医院病房见到了被惩戒处分追杀的埃斯特·罗森塔尔。一方通行击退了惩戒处分的追杀者，随后立刻使用能力将埃斯特压在墙壁上逼问来由。","RIN-190902-A":"垣根将杠林檎带到大楼外的车上，简要的说明自己的来意——调查黑暗的五月计划的幸存者，由此来调查一方通行的计算方式，希望杠林檎能配合。回到藏身地后，垣根与狱彩海美与誉望万化一起整理现有的情报，之后誉望万化负责照顾杠林檎，狱彩海美负责调查一方通行是否大脑受损。","NEC-190902-A":"上午，埃斯特·罗森塔尔来到一方通行的病房看望他，和最后之作成为好朋友。中午，由于最后之作不喜欢一方通行买来的便当，她任性的要求去餐厅，于是一方通行带着埃斯特与最后之作来到羅宴粤式餐厅。","ART-190902-A":"早上，佐天泪子与初春饰利与白井黑子与御坂美琴作为学园都市\"广域社会参观\"活动的成员，来到美国西海岸的电影主题乐园:人工岛学艺都市，这里所有人全天穿着泳装。下午，学艺都市的拉维塞飞行队驾驶着F-22猛禽战斗机进行飞行表演。","RIN-190903-A":"垣根让杠林檎好好休息，但她坚持说出自己恢复的记忆：在黑暗的五月计划中，杠林檎被植入了一方通行的执着心。","NEC-190903-A":"路人被救下，但御坂10046号被惩戒处分成员击败抓走。埃斯特受伤严重，一方通行头部中弹的伤口崩裂失血过多，二人无力追击，只能眼睁睁的看着御坂10046号被抓走。","ART-190903-A":"佐天泪子去买果汁时，在一处热带景观中被索绮特挟持。索绮特要求佐天帮她买泳衣以便混入游客，并在佐天耳中放入可远程启动的微型炸药。","NEC-190904-A":"埃斯特使用魔法仪式追踪到了逃跑的Disciplinary Action成员，勉强治疗止血的一方通行与其前往追击。惩戒处分，一方通行，食尸部队形成三方混战的局面。","ART-190904-A":"美琴用超电磁炮连续击落三架太阳之蛇，准备攻击第四架时，索绮特驾驶云海之蛇进行干扰。索绮特见状驾驶云海之蛇冲过去，用机体护住佐天。","RIN-190905-A":"黑夜海鸟找到了木原相似的实验室，并从地下室里找到了大量的改造人的手用于武装自己。在SCHOOL的总部里，垣根帝督得知杠林檎的自毁程序是学园都市高层加入的。","DAI-190905-A":"大霸星祭运营委员会问访7位Level 5，邀请他们担当宣誓选手的工作。最终宣誓选手由食蜂操祈与削板军霸担任。","NEC-190905-A":"一方通行击败了暗部组织全餐，并发动能力摧毁了亡本里藏所处的武装地下列车，逼迫其自首。全餐成员被逮捕，亡本里藏失去学园都市理事会身份。","ART-190905-A":"学艺都市对外宣称此次事件为游击队袭击，真相被掩盖。广域社会参观提前结束。","MAR-190906-A":"晚饭后，茵蒂克丝提出想看星星，上条带她前往第21学区的山地天文台。魔法师芙蕾丝在天文台搜索研究设施的位置时被警备员发现，上条与茵蒂克丝被误认为芙蕾丝的同伙并遭到围捕。","LAW-190906-A":"奥索拉·阿奎纳决定亲自解读《法之书》。由于担心自己被其他觊觎这份力量的人攻击，位于日本的奥索拉·阿奎纳找到天草式十字凄教并请他们保护自己解读《法之书》。","MAR-190907-A":"上条理解她的愿望，但说自己首先要救出茵蒂克丝，芙蕾丝同意。上条与芙蕾丝根据茵蒂克丝留下的信息追踪到微细乙爱并交战，最终击败微细乙爱并救出茵蒂克丝。","LAW-190907-A":"由于奥索拉与异端天草式十字凄教合作，罗马正教将其认定为异端并派遣雅妮丝部队，一支由雅妮丝·桑提斯率领的罗马正教修女组成的战斗部队，前往日本抓捕奥索拉。奥索拉为了避免更多伤亡独自趁乱逃走。","LAW-190908-A":"中午，史提尔·马格努斯与茵蒂克丝让上条带着奥索拉·阿奎纳前往学园都市之外，与雅妮丝·桑提斯会面。上条与史提尔·马格努斯与茵蒂克丝带着奥索拉·阿奎纳离开了学园都市，来到一处废弃游乐园，准备将奥索拉·阿奎纳交给雅妮丝·桑提斯。","LAW-190909-A":"雅妮丝·桑提斯率领雅妮丝部队带着奥索拉·阿奎纳来到位于学园都市之外的奥索拉教堂。在奥索拉教堂内，上条等人击败雅妮丝部队，救出了奥索拉。","LAW-190910-A":"茵蒂克丝与奥索拉·阿奎纳在上条当麻家中一同分析了《法之书》的解读内容后，发现这是错误的解答内容。神裂火织来到病房看望上条，土御门元春闯入病房，煽动神裂做些羞耻的事情以报答上条，不过很快被神裂踹了出去。","END-190911-A":"鸣护艾丽莎进行街头演唱会，被武装无能力集团的混混骚扰。路过的御坂美琴电翻了混混，鸣护艾丽莎非常感谢美琴，双方互留手机号并约定有时间一起逛街。","END-190911-B":"雷蒂丽·坦格洛德通过\"星轨之门公司\"为学园都市设计的恩底弥翁太空电梯完工。只有雷蒂丽·坦格洛德知道的是，恩底弥翁实际上是科学与魔法的融合产物，这种超常规的产物有可能帮助她实现真正的死亡。","END-190912-A":"鸣护艾丽莎进行街头演唱会，正在逛街的上条当麻与茵蒂克丝被她的歌声吸引。雷蒂丽·坦格洛德命令星轨之门公司进行选拔，将选出一名歌者为恩底弥翁的竣工进行宣传。","TRE-190913-A":"学园都市的外部敌对势力\"科学结社\"，联系结标淡希，希望能够取得坠毁在第19学区的树状图设计者残骸的核心部件，以此了解学园都市的秘密。结标淡希在收取了一大笔佣金后，答应了科学结社的请求。","END-190913-A":"鸣护艾丽莎为能在更广阔的舞台演唱，报名参加了恩底弥翁宣传活动的选拔比赛。雷蒂丽·坦格洛德通过一系列复杂手续，让鸣护艾丽莎成功通过选拔，成为最后的优胜者。","DAI-190914-A":"上午，婚后光子在常盘台中学的选修科目上邀请白井黑子加入由自己创建的派阀，但黑子说自己永远属于姐姐大人。婚后被美琴的真诚所打动成为真正的朋友，她重新审视了朋友的意义，明白了只要有为人着想的心，不断磨炼自己，自然会遇到合适的朋友，因此她放弃组建派阀。","TRE-190914-A":"中午，结标淡希将数十名科学结社的武装成员传送进学园都市边缘地区，其中10人立刻行动前往第19学区的树状图设计者残骸取走了一部分核心部件。结标淡希在黑子与劫匪交战后抢走核心部件。","TRE-190914-B":"傍晚，黑子处理伤势后回到风纪委员第177支部，根据初春的指引追击结标淡希。由于被黑子戳穿了结标淡希\"永远都会是个会伤害他人的人\"的本质，结标淡希精神受到刺激，开枪重伤黑子，决定扭曲空间压垮大楼杀死重伤无法移动的黑子。","TRE-190914-C":"下午，一方通行在冥土追魂的医院内养病，黄泉川爱穗表示要去执行警备员的任务，让他给最后之作洗澡。最后之作通过链接御坂网络，发现科学结社试图夺取树状图设计者残骸核心部件。","TRE-190914-D":"深夜，一方通行与埃斯特·罗森塔尔在学园都市边缘地区拦住了携带着树状图设计者残骸核心部件的结标淡希。一方通行击败了结标淡希，并将树状图设计者残骸核心部件彻底摧毁。","END-190914-A":"鸣护艾丽莎被通知，她成功通过了选拔，她将会在09月17日参加正式的恩底弥翁宣传活动。雷蒂丽·坦格洛德开始暗中为鸣护艾丽莎造势，让更多的人了解鸣护艾丽莎，以此提升鸣护艾丽莎那奇迹之力的强度。","TRE-190915-A":"凌晨，一方通行回到冥土追魂的医院准备睡觉，但精力旺盛的最后之作一直问东问西，实在受不了的一方通行和最后之作打闹起来。","END-190915-A":"中午，雷蒂丽·坦格洛德意识到英国清教意图干涉自己的计划，派出莎特奥拉·塞克温茨雅领导的黑鸦部队保护鸣护艾丽莎。中午，英国清教得到情报，有人打算袭击鸣护艾丽莎，以此挑起科学与魔法之间的战争。","TRE-190916-A":"结标淡希在街道上浑浑噩噩地游荡，被月咏小萌发现并收留在家中。只有此前实际住院，才写作出院后的相遇。","END-190916-A":"在上条当麻与茵蒂克丝的鼓励下，鸣护艾丽莎决定依旧要参加恩底弥翁宣传活动。","END-190917-A":"上条当麻这一整天都有事，让御坂美琴与茵蒂克丝和她们的朋友，陪同鸣护艾丽莎参加恩底弥翁宣传活动。活动在恩底弥翁太空电梯底部的巨型会场内开始，鸣护艾丽莎在会场中央演唱。","END-190917-B":"莎特奥拉·塞克温茨雅领导的黑鸦部队击退史提尔·马格努斯与三个女徒弟，将鸣护艾丽莎带到了雷蒂丽·坦格洛德的面前。婚后光子目击了史提尔·马格努斯的徒弟们针对鸣护艾丽莎进行的绑架行动，帮助茵蒂克丝找到上条当麻说明了情况。","END-190917-C":"愤怒的莎特奥拉·塞克温茨雅用匕首捅穿了雷蒂丽·坦格洛德，却被对方的自动人偶制服，作为不死者的雷蒂丽·坦格洛德很快便恢复了。","END-190918-A":"恩底弥翁太空电梯正式开放运行，无数人涌入其中，乘坐太空电梯舱进入了空间站。在空间站，鸣护艾丽莎在璀璨群星之下的会场内开始演唱。","END-190918-B":"莎特奥拉·塞克温茨雅为了向雷蒂丽·坦格洛德复仇，使用稀土扩张攻击雷蒂丽·坦格洛德，导致恩底弥翁太空电梯失去平衡而逐渐崩溃。雷蒂丽·坦格洛德虽然被炸飞进宇宙空间，但她的终极术式已发动，莎特奥拉·塞克温茨雅的复仇失败了。","END-190918-C":"鸣护艾丽莎在残破的舞台上继续歌唱，奇迹之力让空间站暂时停止崩塌，观众得以有序撤离。上条等人终于到来顶端空间站，鸣护艾丽莎为了让所有观众全部撤离，选择继续歌唱。","END-190918-D":"愤怒的莎特奥拉·塞克温茨雅迁怒于人，决定杀死那个带来一切不幸的鸣护艾丽莎。上条当麻等人与莎特奥拉·塞克温茨雅战斗，莎特奥拉·塞克温茨雅愤怒的表示世间根本不存在所谓的奇迹，一切都是被人所忽视的努力与规则所造就。","END-190918-E":"坠落回地表的雷蒂丽·坦格洛德被亚雷斯塔·克劳利回收并关押到没有窗户的大楼。","CRS-190919-A":"罗马正教雇佣欧莉安娜·汤姆森，让她运送使徒十字，并将使徒十字放置在学园都市内。使徒十字是罗马正教所拥有的最高等级灵装。","DAI-190919-A":"大霸星祭开幕，选手代表宣誓，御坂美铃也在同期剧情中登场。","DAI-190920-A":"早上，御坂10032号前来观战，由于被误认为是美琴，常盘台中学的老师把御坂10032号拉去参加\"气球猎手\"比赛。在\"气球猎手\"比赛中，御坂10032号凭借御坂网络中庞大的战斗记忆，轻松躲过了对手的攻击，并通过抛出石子打破了众多对手的气球。","DAI-190920-B":"初春留在风纪委员第177支部搜索有关不在金属的资料，佐天前往位于第18学区的雾丘女学院运动场调查，那里的能力者种类非常多，最有可能出现不在金属。初春一边和美琴与黑子聊天，一边通过电话向佐天开玩笑的表示可能存在追杀调查不在金属的人的神秘组织。","CRS-190920-A":"茵蒂克丝与上条当麻与吹寄制理来到冥土追魂的医院，探望姬神秋沙。下午出院后，姬神与吹寄制理前往超市买晚餐材料。","DAI-190921-A":"食蜂经过大范围的记忆提取，推理出是木原幻生试图往御坂网络中注入病毒进行实验，但具体的实验内容她并不清楚。美琴与帆风润子走在街上，美琴看到受伤的婚后正被湾内绢保与泡浮万彬送上救护车。","DAI-190921-B":"原来MEMBER首领\"博士\"暗中对警策看取展开调查，发现警策只是利用中间人的立场让MEMBER成员执行她与木原幻生的目标行动。索绮特嘴上说着烦，但还是告诉她警策看取与木原幻生的目标是美琴。","DAI-190922-A":"食蜂与美琴来到外装代脑所在之处，食蜂向美琴坦白了自己的过去与外装代脑的作用。外装代脑自毁，原有控制连接被切断。","DAI-190922-B":"趁食蜂昏迷夺取外装代脑大部分控制权的木原幻生遭受反噬而亡。","DAI-190922-C":"赶来的上条当麻尝试用右手触碰美琴以解除对方的暴走状态，但被美琴自动反击而被打飞。削板与上条都觉得对方很有趣，于是一起对抗暴走的美琴。","DAI-190922-D":"美琴暴走的力量积蓄在一起，形成了一团三大基本力统一的能量团。美琴想要呼喊，这股能量团是她想摧毁都市中一切不好的存在才呼唤出来的东西，但美琴根本没法控制自己的身体。","DAI-190922-E":"当警策看取苏醒时，发现一个身影向她走近。来者是食蜂操祈，食蜂直接叫出警策的名字:\"小取\"。","DAI-190922-F":"食蜂告诉警策，她通过读取死亡的木原幻生的大脑，得知一件事:还存在一个与多莉同时期的个体，正沉睡在某个研究所。食蜂与警策一同前往那个研究所，释放出沉睡中的多莉。","DAI-190922-G":"初春传来消息，在一栋大楼发现液化人影。黑子空间转移至大楼内，却被潜藏的液化人影击中右肩与侧腹。","DAI-190923-A":"上午，吃面包比赛中，茵蒂克丝跟着上条当麻来到比赛场地。结果因为上条倒霉的踩中了一块松动的草皮摔了一跤，导致整个阵型溃散，M高中的比赛失败。","DAI-190924-A":"清晨，学园都市启动夏季都市水灾预防计划。深夜，夏季都市水灾预防计划结束，河水被排出，学园都市恢复干燥。","DAI-190925-A":"白天，上条当麻参加入场者编号活动，获得了一等奖，奖励是北意大利七天五夜游。大霸星祭正式宣告结束，以一场盛大的花火晚会作为闭幕式。","DRM-190926-A":"下午，常盘台放学后，御坂美琴与帆风润子热烈的讨论着即将发售的呱太手机吊饰。晚上，美琴睡觉的时候使用了帆风润子给她的印第安扑克，她在梦境内和巨型呱太玩偶一起玩耍，这让她感到心满意足。","QUE-190926-A":"在这一整天里，上条的运气似乎非常好，没有遇见任何一件倒霉事，甚至买饮料连中了三次再来一瓶，就连麻烦的护照都莫名顺利的办好了。实际上，上条能够获得前往北意大利的一等奖，是学园都市高层与英国清教进行的操作。","DRM-190927-A":"下午，帆风润子向御坂美琴询问印第安扑克的使用感想，美琴实在没脸说出自己梦到了食蜂操祈还给人家当牛做马。帆风润子看着愤怒的美琴与食蜂，尴尬的想要转移话题，询问二人是否会梦到自己喜欢的人。","DRM-190927-B":"初春为了验证APP是否真的可以预测未来，便叫上黑子一起前往下一个事故发生的地点，一个马路边上的自动贩卖机。美山写影说明了自己的能力，但他希望黑子与初春能够保密，因为他不是普通的念写能力者，而是能够进行预知的念写能力者，而且自己预知的事故无法被避免，但今天却被黑子扭转了事故的结局。","QUE-190927-A":"上午，上条当麻与茵蒂克丝一起来到第23学区，一边看着恢弘的恩底弥翁太空电梯，一边登上了飞机，前往了北意大利。下午，上条与茵蒂克丝乘坐的民航飞机抵达了威尼斯马可波罗机场，这座机场坐落于水都威尼斯的北方，与威尼斯隔海相望。","DRM-190928-A":"上午，在风纪委员第177支部，美山写影念写出一张新的预知照片，上面显示在第21学区的一处山林内出现了动物伤人事件。中午，白井黑子带着初春饰利与美山写影乘车来到第21学区。","DRM-190928-B":"中午，佐天泪子听说鲭鱼有美容的功效，于是前往超市买了两罐鲭鱼罐头。在结账的时候，佐天发现这是超市里最后两罐鲭鱼罐头，而一旁的芙兰达·塞维伦因为没有买到罐头而发出悲鸣。","QUE-190928-A":"上条与奥索拉·阿奎纳所处的船舱门被打开，走进来的是雅妮丝·桑提斯。雅妮丝·桑提斯正准备发动攻击，但在奥索拉的劝说下，雅妮丝暂时停下了攻击。","DRM-190929-A":"黑子立刻上前随时准备发动能力将美山写影与初春带走，但结标淡希只是盯着美山写影。结标淡希说自己已不再想继续搞那些无聊的事情了，随后结标淡希说自己有很多好看的小学男生书包想要送给美山写影，但美山写影拒绝了。","SEP-190929-A":"上午，经过长时间的治疗，冥土追魂终于宣布一方通行可以出院。一方通行决定完全与过去的生活脱离关系，自愿放弃了学校与宿舍。","SEP-190929-B":"在梵蒂冈的圣彼得大教堂，前方之风强迫罗马教皇马太·利斯签署调查和抹杀上条当麻的命令。","SEP-190930-A":"下午18:33，罗马正教内部的秘密组织——神之右席，其成员前方之风独自一人攻入学园都市东侧第11学区联通外界的第三大门。大批罗马正教的部队在学园都市外围待命，准备在前方之风完全瓦解学园都市防御力量后，用大规模攻击术式一次性毁灭整个学园都市。","DRM-190930-A":"上午，在风纪委员第177支部，美山写影念写出一张照片，照片上显示在第22学区地下第三层的超级度假胜地安泰泉的某处发生了两名男生斗殴的流血事件。白井黑子表示安泰泉是票价很贵的综合娱乐澡堂，但为了贯彻风纪委员的正义，她可以自费带着大家一起去那里阻止流血事件。","SEP-190930-B":"逃离的最后之作被木原数多抓住，并在她的脑中输入的病毒，从而成功展开虚数学区压制魔法师的魔法与将风斩冰华转化成人工天使\"保险丝·风斩\"。魔力失控的前方之风一边吐血一边攻击着人工天使\"保险丝·风斩\"这个亵渎的造物。","SEP-190930-C":"学园都市进入警戒状态之后，土御门元春通过英国清教的途径获知了罗马正教进攻学园都市的事实。最终，后方之水带着昏迷的前方之风来到这里，召回了剩余的罗马正教部队。","DRM-191001-A":"上午，在风纪委员第177支部，美山写影念写出一张照片，发现在10月2日的中午，第7学区的舞花公园将会发生严重的火灾，而舞花公园正是美山写影的好朋友流浪狗佩罗生活的地方。黑子与固法美伟来到舞花公园，但没有找到任何可疑的起火位点，只好作罢。","BAT-191001-A":"在第19学区的43号研究所中，一方通行，土御门元春，结标淡希，艾扎力被聚集到一起。他们被告知，以后这里就是他们的据点，他们将被组建为一支暗部组织Group。","SEP-191001-A":"罗马正教与学园都市之间的敌对关系彻底公开化，学园都市正式承认魔法的存在。风纪委员与警备员大量出动，维护学园都市的秩序，让学园都市从昨天的混乱中稳定下来。","DRM-191002-A":"中午，美山写影梦见自己的好朋友流浪狗佩罗被大火烧死在舞花公园。美山写影说自己无论如何也要救出自己的朋友流浪狗佩罗。","BAT-191002-A":"Group接到了来自高层的第一个任务:消灭第10学区的武装无能力集团。滨面仕上成为了剩余的武装无能力集团成员的首领。","DRM-191003-A":"上午，美山写影出院，他带着佩罗坐在河堤上，思索着不管怎么样都要说服学校的老师收养佩罗。初春饰利与白井黑子来到美山写影身边，这时却不见佩罗的身影。","BAT-191003-A":"为了避免被彻底剿灭，滨面仕上接受了学园都市高层暗杀御坂美铃的委托。御坂美铃来到第5学区的断崖大学，准备和学园都市的高层会谈，但此时滨面带领武装无能力集团进攻准备杀死御坂美铃。","DRM-191004-A":"美琴与绢旗在同一个印第安扑克小贩那里发现有一张S级卡片巨乳御手，两人都想买这张卡片，却不慎将所有卡片打翻混合在一起，就连\"巨乳御手\"这张卡片也分不清了。美琴与绢旗同时想开了，她们只是想要\"巨乳御手\"的技术，所以可以一个人学完之后教给另一个人。","DRM-191005-A":"芙兰达叫来滨面仕上开车带她追击，一直追到了第15学区的一处高架桥附近，芙兰达用线控导弹炸毁了高架桥封锁了弓箭猎虎的车辆，芙兰达趁机救出了泪子。芙兰达认为泪子已安全，便带着她打算去附近的类钻逛街。","DRM-191005-B":"弓箭猎虎被炸弹毁容，被赶来的誉望万化救下。","BAT-191005-A":"誉望万化通过数据分析发现佐天泪子很有可能知晓\"镊子\"的情报，于是他联系SCHOOL的狙击手弓箭猎虎前往抓捕佐天。弓箭猎虎抓住了正在第7学区街上闲逛的佐天并将其带上车辆带走，但被恰巧也在同一条街上闲逛的芙兰达·塞维伦看见了。","BAT-191006-A":"被芙兰达·塞维伦的炸弹毁容的弓箭猎虎认为自己和芙兰达形成了\"友谊\"，于是独自追踪芙兰达准备向这个自己单方面认为的\"朋友\"复仇。弓箭猎虎虽然追踪到了芙兰达，但此时的芙兰达与其他ITEM成员在一起，ITEM的成员轻易的就将弓箭猎虎击败并杀死了。","CWD-191006-A":"由于罗马正教声称学园都市进行违反十字教教义的亵渎研究，世界各地爆发了罗马正教教徒的反科学示威游行。学园都市为了对抗罗马正教带来的压力与缓解学园都市居民的不安情绪，开办迎击兵器展，在学园都市各处展示了各种尖端武器，包括驱动铠、电磁步枪、HsAFH-11无人攻击直升机\"六翼\"、电驱坦克、超音速战…","CWD-191007-A":"凌晨，上条当麻与土御门元春得知左方之地将会在阿维尼翁的教廷宫殿使用C文书。左方之地逃跑，上条使用幻想杀手摧毁了C文书。","CWD-191007-B":"由于战斗场面激烈，大量阿维尼翁的罗马正教信徒认为是学园都市发动了袭击，因此爆发了反对学园都市的游行。至此，\"罗马正教·俄罗斯成教\"与\"学园都市·英国清教\"之间的对立局面已然形成。","BAT-191008-A":"上午，暗部组织BLOCK通过黑市商人\"人才派遣\"招募人手，学园都市上层要求暗部组织GROUP调查此事。铁网与下属握手读心时遭遇爆炸，两人手指重伤。","CWD-191008-A":"左方之地逃回梵蒂冈。左方之地为了调整光之处刑术式的准头，将罗马附近的异教徒与无信者作为实验品进行测试。","BAT-191009-A":"晚上，若佐天已与芙兰达约好再见，从177支部回到宿舍的佐天泪子给芙兰达发消息，询问她什么时候能来一起吃鲭鱼罐头。","BAT-191009-B":"佐天尚不知失约原因；她等不到原本的芙兰达回复。","BAT-191009-C":"SCHOOL的垣根帝督、狱彩海美、誉望万化前往第18学区的基础粒子工学研究所夺取\"镊子\"。超微粒物体干涉用吸附式操作器(简称\"镊子\")是一种可以用于抓取纳米级别的物体的装置。","BAT-191009-D":"ITEM的麦野沉利认为弓箭猎虎的攻击是SCHOOL向ITEM的宣战，于是她让泷壶理后通过能力追踪垣根帝督来到第18学区的基础粒子工学研究所，伏击夺取了\"镊子\"准备撤离的SCHOOL成员。由于麦野低估了垣根的战斗力，ITEM战斗失利，麦野与绢旗最爱只来得及杀死了SCHOOL的誉望万化，便被迫撤离。","BAT-191009-E":"芙兰达·塞维伦被SCHOOL的垣根抓住，在胁迫下说出了ITEM的各种情报。","BAT-191009-F":"垣根离开后，芙兰达被暗中观察的麦野发现出卖组织，麦野将芙兰达杀死并腰斩。","BAT-191009-G":"麦野回到ITEM据点，要求泷壶服用体晶继续追踪垣根。麦野被打败，彻底昏迷；滨面通知ITEM下级成员回收麦野，并将泷壶送去医院。","BAT-191009-H":"垣根帝督与狱彩海美回到SCHOOL的据点。垣根使用\"镊子\"，从滞空回线中获知了如何与亚雷斯塔·克劳利交涉。","DRM-191010-A":"初春饰利与白井黑子参加风纪委员大型线上会议，有人提出最近学舍之园内部学校的很多秘密信息被泄露出去，可能是依靠印第安扑克的共享功能导致的。虽然学舍之园强行收购并终止了生产\"制造印第安扑克的机械\"的厂商，但网络上已流传有使用几种简单的脑波读取玩具制作印第安扑克的方法。","WAT-191010-A":"后方之水在仔细复盘了左方之地作战失利的经历后，认定上条当麻所拥有的幻想杀手，是引发一切动乱的元凶。后方之水向英国清教与学园都市高层递交挑战书，宣布自己将会把幻想杀手夺走，以恢复世界的平衡。","DRM-191011-A":"食蜂滔滔不绝的说自己发现印第安扑克和才人工房有关，而经过调查她发现印第安扑克的设计者是品倥大脑研究所的操齿凉子，而操齿凉子同时也是改造人实验的研究员。接下来就像是忒修斯之船一样，逐渐的将一个操齿凉子的肉体转移到另一个操齿凉子身上，最终形成一个完全由肉体组成的操齿凉子与一个完全由机械组成的操齿凉…","WAT-191011-A":"为了应对神之右席，英国清教最高主教萝拉·斯图亚特与学园都市理事长亚雷斯塔·克劳利达成协议。英国清教派遣天草式十字凄教前来保护上条当麻。","DRM-191012-A":"美琴飞过外墙落地后，发现人影已消失不见，于是她意识到那个体重惊人的人影可能就是完全由机械组成的操齿凉子，也就是操齿凉子的分身。在其他人都不知道的时候，品倥大脑研究所的所长发现操齿凉子分身逃走，于是他决定雇佣暗部回收分身。","WAT-191012-A":"中午，建宫斋字与五和找到上条当麻，向他说明了当前的情况，表示天草式十字凄教会暂时保护上条一段时间。建宫斋字恶趣味的表示五和将会贴身保护上条。","DRM-191013-A":"中午，饭栖莉泽通过自己的能力锁定了分身的位置，并告诫因为保释而正在嬉戏打闹的药丸医月与作乐木鸣羽，如果这次的任务再被搞砸，那他们就彻底完蛋了。清清太郎丸与药丸医月分工协作，降低分身的摩擦力，并使用制冷剂冻住了分身。","WAT-191013-A":"上午，由于后方之水在第22学区的攻击引发了警报，大量自律兵器出动阻拦，但被后方之水使用魔法操纵水体尽数摧毁。中午，上条勉强恢复，天草式众人要求他继续养伤，但上条坚持要和后方之水战斗。","GEM-191014-A":"乔治·金顿试图抓捕世界各地的原石，利用美军遍布全球的生物实验室，重启对超能力的研究。贝积继敏质问对方，为何美军重启了对原石的研究。","HAL-191014-A":"后方之水逃回梵蒂冈后，右方之火击伤罗马教皇马太·利斯，真正支配罗马正教。右方之火通过一系列政治操作与魔法影响，使得除英国外所有欧洲国家加入罗马正教联盟。","GEM-191015-A":"御坂妹妹们摧毁了世界各地的美军生物实验室，顺便将其中不愿投降的敌人尽数剿灭。至此，乔治·金顿重启超能力研究的计划彻底失败，他在CIA的手下也被全部剿灭。","HAL-191015-A":"英国清教发布禁书目录召回令，召回茵蒂克丝协助调查爆炸事故，上条当麻作为监护人一同前往。下午，上条与茵蒂克丝乘坐空客A380前往英国。","HAL-191016-A":"为了保持国家尊严与国民幸福，英国第二公主凯莉莎决心发动政变，意图通过军事独裁与卡提纳作为对抗法国与罗马正教的王牌。凯莉莎政变失败，被关押进墓地深处。","GEM-191016-A":"魔法师欧雷尔斯虽然认为学园都市收容这些原石无可厚非，但由于担心这些原石同样被当成研究材料进行过分的研究，他决定通过打败学园都市的原石——削板军霸——的方法，警告学园都市。欧雷尔斯潜入学园都市第11学区，找到了正在试图通过搬运货车锻炼骨气的削板军霸，并向他提出决斗。","HAL-191016-B":"右方之火趁着众人欢呼庆祝胜利的时候突袭，夺走王室派的自动书记远程控制灵装后逃离，导致茵蒂克丝失去意识昏迷。上条当麻为了拯救茵蒂克丝，而决定根据后方之水给出的信息，独自前往伊莉莎莉娜独立国同盟。","ESC-191017-A":"上午，泷壶理后出院，滨面仕上与绢旗最爱准备在第3学区的私人沙龙大厦为泷壶办一场出院派对。泷壶只得独自在私人沙龙大厦等候。","ESC-191017-B":"GROUP收到理事会成员潮岸的信息，要求解决叛变的暗部组织\"迎电部队\"——他们占领了第23学区的环状粒子加速器呼啦圈，并绑架30余名小学生与老师作为人质。GROUP四人向理事会成员潮岸进行通报，一方通行询问\"DRAGON\"，潮岸敷衍搪塞。","ESC-191018-A":"清晨，滨面仕上与泷壶理后来到第23学区，却被麦野沉利追击。麦野轻易将滨面炸飞，并抓住了虚弱的泷壶。","ESC-191018-B":"\"DRAGON\"自称为爱华斯，是过去将知识传授给魔法师克劳利之人。一方通行认为只要把爱华斯杀死，亚雷斯塔的计划就会彻底覆灭，所有人都会安全。","WWT-191019-A":"俄罗斯联邦总统索吉耶·I·克莱尼柯夫发布宣战公告，要求学园都市在莫斯科时间10月19日14:00之前向全世界公开所有科学技术，否则就会对学园都市宣战。14:00，第三次世界大战全面爆发。","WWT-191020-A":"但时间已晚，右方之火已解析了自动书记远程控制灵装，茵蒂克丝脑中的魔法知识被右方之火提取，茵蒂克丝被强制进入自动书记模式。茵蒂克丝脑中的魔法知识已被右方之火完全提取，茵蒂克丝依旧处于昏迷状态。","WWT-191020-B":"大量俄罗斯潜艇自太平洋迂回至印度尼西亚近海，企图从海上截断送往学园都市的物资补给。学园都市运用最新型潜艇运送物资，俄方始终一无所获。","WWT-191021-A":"一方通行带着最后之作离开列车，来到一处废弃的城镇，却遭到了前来击杀自己的番外个体。一方通行本不想再像之前那样对御坂美琴的克隆体出手，但番外个体却试图攻击最后之作，这让一方通行不得不出手，重伤了番外个体。","WWT-191022-A":"一支私掠船小队袭击了滨面仕上与泷壶理后藏身的伊莉莎莉娜独立国同盟边陲村落。\"私掠船\"部队是俄罗斯军方通过暗网募集的雇佣兵部队，这是一支不存在于官方文件上的部队。","WWT-191023-A":"俄罗斯成教司教尼古拉·托尔斯泰与罗马正教勾结，准备把莎夏·克洛伊洁芙交给右方之火，以此换取右方之火获得的大量魔法知识。而右方之火同样需要莎夏·克洛伊洁芙作为计划的一部分。","WWT-191024-A":"这座军事基地与附近的大片地区在仪式场的作用下升入平流层，形成了一座半径100km的十字形空中要塞——伯利恒之星。右方之火使用莎夏·克洛伊洁芙的圣人身体召唤出大天使加百列，利用伯利恒之星形成的术式结构控制了加百列。","WWT-191025-A":"俄罗斯空军与学园都市空军在日本海与鄂霍次克海上空展开交战。学园都市使用时速最高7000km的高超音速战机HsF-00轻易击败了俄罗斯空军，夺取了整个远东的制空权。","WWT-191025-B":"身处学园都市的御坂美琴无意间在有关第三次世界大战的报道中发现一个身影，那正是上条当麻在伊莉莎莉娜独立国同盟的影像。同时，美琴通过黑客手段在学园都市的电磁信号中发现学园都市对上条，或者说幻想杀手的处置方式——一旦确认幻想杀手落入敌对势力，则立刻使用武力抹除幻想杀手。","WWT-191026-A":"这个地方的确是\"克里姆林计划\"的实施地点，但滨面与泷壶准备潜入实施破坏行动时，学园都市派出击杀滨面的追兵麦野沉利袭来。学园都市解析此处是\"克里姆林计划\"实施地点而进行轰炸，猛烈的气流直接将麦野与滨面与泷壶都远远吹飞，导致麦野还没来得及使用能力，就因为服用体晶而力竭倒地。","WWT-191026-B":"御坂美琴在冰天雪地的俄罗斯秋明州遇见了手持AEK-971突击步枪、身穿厚重俄罗斯军装的御坂10032号，得知对方被学园都市派遣进入俄罗斯执行情报收集任务。虽然美琴与10032号赶到了\"克里姆林计划\"的实施地点，但她们只来得及击毁了细菌兵器散步装置，战略核弹已发射升空。","WWT-191027-A":"在地下图书馆，马太·利斯察觉伯利恒之星同时运用了三大十字教的术式，判断需要三方联合方可将其瓦解。三大十字教联合正式完成，共同分析伯利恒之星的构成术式，准备联合反击。","WWT-191028-A":"在伯利恒之星上，上条当麻经过数日的探索与俄罗斯成教魔法师的战斗，发现同样在战斗的莎夏·克洛伊洁芙。莎夏·克洛伊洁芙告知上条，召唤大天使加百列的仪式场位于伯利恒之星最右端。","WWT-191028-B":"右方之火通过加百列作为天使的超凡感知力，找到了计划的最后一部分——羊皮纸，这份羊皮纸正好就在一方通行的手中。爱华斯诱导风斩冰华从虚数学区中现身，并让风斩冰华前往伊莉莎莉娜独立国同盟阻止加百列的行动。","WWT-191029-A":"上条当麻认为加百列消失，右方之火没有办法继续实现他的计划，准备离开伯利恒之星。但右方之火突然飞到上条的面前开始了得意洋洋的解释:第三次世界大战的作用是激发人类的恶意，以此为伯利恒之星与神圣之右提供能源。","WWT-191029-B":"深夜，伯利恒之星被解体，其中蕴含的庞大的人类恶意开始向地面倾泻，这样庞大的恶意足以将整个欧亚大陆彻底吞噬粉碎。","WWT-191030-A":"位于伯利恒之星的上条当麻明白，这座位于平流层的半径100km的空中要塞一旦坠落至地面，一定会产生毁灭性的冲击。最终，上条与伯利恒之星一同坠落进北冰洋。","WWT-191030-B":"一方通行从后方之水处学习到了足够的魔法知识，尝试将魔法与科学融合，从而能够通过矢量操控来发动魔法。至此，一方通行的精神与能力发生了蜕变，魔法与科学的融合让黑翼变为了散发着纯白光芒的白翼，头顶也出现了天使一般的光环。","WWT-191030-C":"在歼灭白书首领瓦希莉莎的授意下，俄罗斯成教总大主教克兰斯·R·札尔斯基宣布投降，发表了终战宣言。至此，第三次世界大战彻底结束。","NEW-191031-A":"黑夜海鸟组建暗部组织Freshmen，目的是为了煽动学园都市高层追捕那些离开暗部，但又掌握着大量情报信息的所谓暗部\"毕业生\"。Freshmen试图通过袭击芙蕾梅亚·塞维伦，从而促使滨面仕上与一方通行的联手，进而煽动学园都市将滨面与一方通行定位为\"无法估量的膨胀势力\"，并以此作为借口消灭他们。","ESC-191031-A":"一方通行与学园都市高层交涉，强硬要求解散暗部组织。学园都市所有暗部组织在明面上被解散。","NEW-191031-B":"上条当麻与伯利恒之星一同坠落进北冰洋。蕾薇妮雅·柏德蔚率领的黎明晨光救起上条，并将其带回学园都市的秘密据点。","NEW-191101-A":"滨面通过曾经暗部的情报渠道得知，服部半藏正在保护死去的武装无能力集团首领的守护对象芙蕾梅亚·塞维伦，并因此被追杀、命悬一线。滨面赶去与服部半藏会合，正式加入保护芙蕾梅亚的行动。","NEW-191101-B":"下午，ITEM众人前往第10学区墓地祭拜芙兰达·塞维伦。","NEW-191102-A":"上午，滨面仕上外出为服部半藏与芙蕾梅亚·塞维伦购置生活用品。追兵锁定芙蕾梅亚·塞维伦，自律型驱动铠破敌式攻入第7学区地下街。","NEW-191103-A":"深夜，Freshmen成员银色十字使用侦查无人机刃蜂找到芙蕾梅亚·塞维伦。黑夜海鸟立刻前往滨面仕上与芙蕾梅亚·塞维伦所在的第3学区沙龙大楼，同时指示银色十字驾驶高速猎豹从另一个方向前往捕捉芙蕾梅亚。","NEW-191103-B":"追击银色十字的滨面仕上与服部半藏遇见了正在和黑夜海鸟战斗的一方通行。一方通行得知滨面与芙蕾梅亚的关系之后与滨面正式联手。","NEW-191104-A":"银色十字脱离损坏的高速猎豹，依靠生命装甲逃离，而芙蕾梅亚·塞维伦被留在高速猎豹之内。滨面救出芙蕾梅亚后，将其交给赶来的服部半藏。","NEW-191105-A":"深夜，一直搜索滨面仕上的绢旗最爱来到滨面所在的第19学区废弃大楼楼顶，撞见了同为黑暗的五月计划幸存者的黑夜海鸟。黑夜海鸟攻入废弃大楼内部。","NEW-191105-B":"深夜时分，上条当麻挥手道:\"好久不见。上条表示Freshmen只是准备的一环，真正的战争并没有结束，世界上存在能引起超自然现象的法则——魔法，某个能操纵魔法的组织正在世界各处暗中活动，而学园都市正增强军备以备应战。","RAD-191106-A":"下午，醉醺醺的上条带着一方通行与滨面与蕾薇妮雅·柏德蔚与芙蕾梅亚·塞维伦摇摇晃晃的前往自己的宿舍，不过其他人的酒量显然比上条好得多，只有上条喝醉了。晚上，在上条的宿舍内，茵蒂克丝决定请求英国清教寻找上条时，醉醺醺的上条突然回来了，一并回来的还有一方通行与滨面与蕾薇妮雅。","RAD-191106-B":"蕾薇妮雅开始讲解魔法：魔法是\"让没有才能的人追赶上有才能者(原石)\"的技术。","RAD-191107-A":"中午，滨面仕上带着芙蕾梅亚·塞维伦离开上条当麻的宿舍，来到一处便利店准备买点吃的。泷壶理后与麦野沉利与绢旗最爱闯入便利店，麦野一脚踹翻失踪了好多天的滨面。","RAD-191107-B":"麦野直言自己是杀死芙兰达的人，但专心挑选零食的芙蕾梅亚完全没有听到麦野说的话，吓了一跳的滨面赶紧把麦野拖走。","RAD-191107-C":"因此，格雷姆林能聚集多名强力魔法师，必然拥有某种足以团结全员的巨大目标。蕾薇妮雅向上条当麻与一方通行与滨面说明，这可能是格雷姆林用来宣告自身存在的装置。","RAD-191108-A":"早上，英国清教确认高空不明构造体为一座纵横超过二十公里、身处25000米高空的巨型要塞，并将其命名为\"无线电探空仪要塞\"。根据雅妮丝·桑提斯的分析，若无线电探空仪要塞坠落地表，极有可能引发全球性气候异常。","HAW-191109-A":"为此，蕾薇妮雅需要将上条当麻等人引向夏威夷，组成足以影响世界局势的\"上条势力\"，引出格雷姆林核心成员。因此，蕾薇妮雅并未向任何人完全说明自己的真实目的，她只是表示众人需要前往夏威夷阻击格雷姆林。","HAW-191110-A":"记者会结束后，美国总统罗伯特·卡崔避开特工处的视线，独自向附近一对母女借用摄像机，通过网络渠道公开表明有外部势力干涉美国政府与军方。莎洛妮亚察觉蕾薇妮雅与\"上条势力\"已成为计划的威胁，开始准备同时杀死美国总统罗伯特·卡崔与上条一行人。","HAW-191110-B":"下午，上条当麻、御坂美琴、罗伯特·卡崔进入珍珠港的一架货机调查起爆剂，一方通行与蕾薇妮雅·柏德蔚调查其他货机。珍珠港成为三叉戟与格雷姆林的重点攻击目标，在集束炸弹、雇佣兵、魔法师的联合进攻下迅速陷落。","HAW-191111-A":"被蕾薇妮雅俘虏的灰姑娘趁着驻夏威夷美军部队向诺希利角的三叉戟指挥部发动反击的机会逃离。愤怒的灰姑娘试图攻击玛丽安·斯琳格奈亚，但被投掷之锤击败，随后玛丽安·斯琳格奈亚将灰姑娘改造成桌子带走了。","HAW-191111-B":"早上，上条当麻一行人在考艾岛东南海岸登陆，分成3队行动:上条与御坂美琴沿着考艾岛海岸线顺时针前进。滨面仕上与蕾薇妮雅·柏德蔚与罗伯特·卡崔沿着考艾岛海岸线逆时针前进。","BAG-191112-A":"科学守护者买下巴格吉城，公开举办\"天择者\"格斗大会，宣称要寻找能够取代学园都市超能力开发的全球标准。学园都市判断巴格吉城已成为反学园都市阵营的危险据点，决定发动军事镇压。","BAG-191113-A":"中午，作为参赛者来到巴格吉城的近江手裏遇到来自学园都市、正在寻找木原加群的云川鞠亚。一名戴头盔、穿大衣的男子(木原加群)将木原圆周击退，男子表示要想逃离巴格吉城就去寻找上条当麻，随后离开。","BAG-191113-B":"使用HsB-07超音速轰炸机、FIVE_Over等新式兵器巴格吉城攻击机场、发电厂、供暖设施等军事与城市基础设施。巴格吉城基础设施迅速瘫痪，城市供暖系统停摆，整座城市的气温迅速骤降至-20℃。","BAG-191114-A":"木原加群痛恨木原病理，也痛恨杀死少年的自己，因此他选择以复仇的形式与病理同归于尽。木原加群完成了对木原病理的复仇，也完成了对自己的复仇。","BAG-191114-B":"巴格吉城的扭曲导致了空间错乱，上条当麻因为幻想杀手而与其他人分离开，只能独自寻找解决办法。上条从悲痛的云川鞠亚口中得知一旁死去的男人正是引导他来到巴格吉城的木原加群，并为自己没能更早阻止悲剧而自责。","ICH-191115-A":"早上，在滨面仕上的公寓里，麦野沉利收到装有灰姑娘身体材料的包裹，麦野以为这是自己订的料理材料，于是依照说明将一大堆明显不是用来吃的人体组织重新组装成人形。被组装好的灰姑娘站起身，但因为麦野没有按照说明的份量做，整个人的缩水变成了12岁的模样。","ICH-191115-B":"晚上，在第4学区吃撑了的最后之作与芙蕾梅亚遇见芙罗兰·克洛伊杜尼。最后之作与芙蕾梅亚很高兴的把芙罗兰看作朋友，芙蕾梅亚将装有GPS的警报器送给芙罗兰。","ICH-191115-C":"欧雷尔斯找到了格雷姆林的成员托尔，提出一项交易：欧雷尔斯将自己伪装成托尔，潜入格雷姆林，以此找到欧提努斯的大本营。","ICH-191116-A":"中午，芳川桔梗与最后之作与滨面仕上与泷壶理后与芙蕾梅亚·塞维伦落入地铁隧道，但隧道内居然还有5只白色独角仙。地铁隧道中的独角仙接到杀死众人的命令，但独角仙05受到泷壶的能力影响，对命令产生不同的理解。","ICH-191116-B":"伪装成托尔的欧雷尔斯为了避免欧提努斯获得芙罗兰作为铸造主神之枪的材料，出手击昏玛丽安。投掷之锤愤怒的质问\"托尔\"在干什么。","ICH-191116-C":"事件中途：垣根以未元物质重构身体后，独角仙05起初仍是他的造物，继承了他善良的一面。独角仙05在最后之作与芙蕾梅亚的影响下，身体自内而外彻底崩溃重组为了完整的独立人格与人形外表，夺走垣根对未元物质这一能力的控制权。","ICH-191117-A":"欧雷尔斯借口查看玛丽安笔记本，通过魔法术式向英国清教送出船之墓场所在处的情报。但笔记本上早已被欧提努斯做了手脚，送出的是假情报。","ICH-191117-B":"晚上，上条为准备离开的托尔送行。托尔表示想在离别前与上条打一场，最终在上条的放水之下托尔获胜，二人就此道别。","OTH-191118-A":"早上，经由对卫星识别到的全世界所有船之墓场的情报汇总分析，联合国总部掌握格雷姆林大本营的真正位置:日本，东京湾正中央。早上，蕾薇妮雅·柏德蔚接到电话，得知船之墓场就在邻近学园都市的东京湾中央。","OTH-191118-B":"另一边，船之墓场内，欧雷尔斯不再继续伪装成托尔，使用\"妖精化\"打入欧提努斯体内，然而\"妖精化\"却被欧提努斯接住并反手打入欧雷尔斯体内。右方之火成功将改良后的\"妖精化\"打入欧提努斯体内。","OTH-191118-C":"欧提努斯从空洞的右眼眼窝中拔出主神之枪，如此宣告:\"小场面战斗什么的太麻烦了，就让我令世界终结吧！这个世界真的被毁灭了。","OTH-191119-A":"欧提努斯反复重组世界，试图摧毁上条的意志。上条在御坂网络整体意识的鼓励下决定面对她，最终使她理解自己的真正愿望，世界恢复原状。","OTH-191119-B":"上条当麻无视了茵蒂克丝等人的呼喊，急忙向着欧提努斯追了过去。欧提努斯自嘲的向上条表示，右方之火打入自己体内的\"妖精化\"将自己导入了\"100%失败\"的绝对魔神属性，但主神之枪的使用破坏了这种属性，导致自己的魔神之躯正在逐渐龟裂消散，即使是幻想杀手也无能为力。","OTH-191119-C":"罗马正教、英国清教、俄罗斯成教等组织的精锐部队前往丹麦撒网布防。S5对准欧提努斯与上条所在的丹麦荒原发射，轰击产生直径15公里的环形山。","OTH-191120-A":"早上，上条当麻在浮空移动要塞\"架空宾馆\"中苏醒，被后方之水、二公主凯莉莎、骑士团长、神裂火织等英国清教高端战力包围。上条通过众人对话得知欧提努斯位于地面，挥拳砸塌依靠魔术运转的甲板，众人从高空坠落。","OTH-191120-B":"被接回学园都市的上条当麻在病床上醒了过来，悲伤的埋怨自己没能救下欧提努斯。但一旁冒出来一个只有15厘米高的欧提努斯，说自己才没有死，剩下的1%的身体残渣不知为何重组成了新身体，虽然失去了魔神之力，但……","OTH-191121-A":"茵蒂克丝带着小猫斯芬克斯离开医院，打算拿着上条当麻交给她的英国清教赔偿金给待在医院的上条买礼物。茵蒂克丝向土御门舞夏感谢与道别后，带着斯芬克斯来到一处小巷，然后要求一直附身在斯芬克斯身上的埃及魔法师\"利普\"现身。","MEN-191122-A":"刚坐下的黑夜海鸟接到了一个电话，电话那头的人声称黑夜海鸟的手机马上就要爆炸，询问黑夜海鸟在死之前想要做些什么。黑夜海鸟意识到电话那头的人就是想要看她恐惧绝望的样子，可惜黑夜海鸟是改造人，身体强度很高。","OTH-191122-A":"上条出院。","HRS-191123-A":"松定博士提出浓淡计算机的原理:以电力让构成溶液的胶体移动，借此进行各种演算。学园都市统括理事药味久子借助浓淡计算机的原理，在统括理事的会议上提出人力资源计划：","HRS-191123-B":"同时为了避免妹妹土御门舞夏被波及，元春将土御门舞夏送去上条的宿舍，让妹妹和茵蒂克丝呆在一块，然后在妹妹的宿舍里纵火，伪造妹妹舞夏死于火灾的假象，并以复仇为掩护开始进行调查。贝积继敏揭穿了土御门舞夏死于火灾的谎言，并指明了元春的行为并不是保护自己的妹妹，而是将妹妹拉入学园都市的黑暗。","HRS-191124-A":"02:00，芙蕾梅亚·塞维伦正在宿舍里准备睡觉，贴身保护芙蕾梅亚的独角仙05对未元物质的控制被恋查夺取，独角仙05被控制着告知芙蕾梅亚宿舍发生火灾需要立刻逃离。芙蕾梅亚离开宿舍，恋查试图杀死芙蕾梅亚并栽赃到位于附近的黑夜海鸟身上。","HRS-191124-B":"麦野沉利应滨面仕上的要求，和绢旗最爱与泷壶理后一起来到博览百科寻找芙蕾梅亚·塞维伦，打倒了大量\"英雄\"。药味久子的人力资源计划计划彻底失败，受影响的\"英雄\"恢复正常。","RES-191125-B":"学园都市举办为期6天的美化祭典，市民捡拾街道垃圾送往街道各处的回收箱，即可在手机中获得积分用于消费。上条当麻带着茵蒂克丝与欧提努斯一起出门捡垃圾赚钱，但刚出门的上条被好几个清洁机器人围住并判定为垃圾，上条为此发出了不幸的哀嚎。","RES-191125-A":"自称死神的魔法师瑟廷德丝潜入学园都市，开始调查上条当麻周边的一切。她的目标是杀死失去魔神之力、被学园都市保管的欧提努斯，以此证明即使没有魔神级别的力量，人类依然拥有能够杀死魔神的手段。","RES-191126-A":"瑟廷德丝完全无法理解这些本应死去的人怎么还会出现，亡者复生这种术式又不是什么烂大街的东西。托尔委托蕾薇妮雅·柏德蔚领导的黎明晨光势力进入学园都市，尝试调查瑟廷德丝以及学园都市出现的亡者复生。","RES-191126-B":"在当日上午救援上条时，芙兰达的回生者也参与对瑟廷德丝的战斗。本应死亡的芙兰达·塞维伦出现，嘲讽的表示一切活着的生物伤不到她，但自己就是例外。","RES-191127-A":"上条带着茵蒂克丝与欧提努斯准备寻找那些复生的亡者\"回生者\"，希望确认他们究竟是原本的亡者，还是某种替代品。上条继续带着茵蒂克丝与欧提努斯寻找回生者，遇见了一脸怒气的麦野沉利与绢旗最爱。","RES-191127-B":"芙兰达·塞维伦和其他回生者开始调查自身复生的原因，但一无所获。芙兰达感慨自己的存在或许会打破平衡，明明是被最尊敬的麦野给撕成两半，现在要是回去的话大概就像把好不容易结的疤一举撕开。","RES-191128-A":"最终，上条与都市死神逃到了学园都市的西侧学区，但此时他们发现整个学园都市已乱套了：但现在上条与都市死神被困在了回生者一侧，只能在混乱的街区中寻找出路。","RES-191129-A":"上条遇见了木原加群，对方说自己也在调查回生者的真相，并表示回生者似乎并不是真正的复生。因此，木原加群提出了另一种可能，既然回生者无法重新成为真正的人类，那就选择一条不同于生者与亡者的第三条道路。","RES-191129-B":"芙兰达的回生者不愿意以替代品的形态存在，于是在术式引发的恐惧之中选择让麦野沉利结束自己的生命。在死之前，ITEM的众人询问芙兰达还有什么想要传达的话。","MON-191130-A":"由于亚雷斯塔在11月20日第三次世界大战结束时，以全身三分之一烧伤的代价破坏了魔神们所在的\"隐世\"。魔神们被迫通过无限镜等分术式将自身的力量重重削弱，从而降临现世。","RES-191130-A":"学园都市恢复正常，回生者彻底消失在生者的社会之中。上条当麻不清楚那些改变生命形态的回生者会怎么样，但他明白，无论经历了多少冲突与错误的选择，他们最终都找到了继续存在下去的方法。","MON-191201-A":"另一边，旁观了整个事件的魔神僧正、娘娘、奈芙蒂斯正在讨论上条当麻。亚雷斯塔·克劳利远程插入魔神的对话，表示魔神僵尸已被消灭(驾驶对魔法式驱动铠并连接有亚雷斯塔意志的木原脑干杀死了僵尸)，并通过术式再次削弱了魔神们的力量。","GER-191201-A":"下午，上条带着欧提努斯与茵蒂克丝来到第15学区的类钻。类钻封锁后，若加纳神华在现场目睹异常，他可能受到惊吓；是否被圣日耳曼带走以实际情况为准。","GER-191201-B":"加纳神华醒来后发现自己位于类钻的天台，圣日耳曼站在他身边说自己知道加纳神华伪装成蓝花悦是为了寻找芙兰达。圣日耳曼向加纳神华展示芙兰达死亡时的监控录像，并表示芙兰达死亡的根本原因不在于麦野沉利，而在于上条没有介入其中。","MON-191202-A":"早上，上条当麻由于天天旷课而学分太低，因此被迫扮演M高中预防犯罪教育活动的歹徒，和他一起扮演歹徒的还有土御门元春与蓝发耳环。晚上，上条在宿舍拆开信封，发现其中写的内容是让上条在12月03日去M高中天台，于是上条在满心欢喜中入睡。","KAM-191202-A":"生活在学园都市外部的普通高中生上里翔流搞清楚了自己右手中的力量\"理想放逐\"，乌丸府兰恰好在这种情况下告知了上里翔流魔神们的存在，他认为正是魔神将这种力量放进自己的右手，从而扭曲了自己的人际关系…上里翔流带着上里势力的少女们进入学园都市，准备向魔神复仇。","KAM-191202-B":"派翠西亚·柏德蔚作为研究员参加了由学园都市支持的、调查南极冰层变动的地球物理调查任务。调查期间，派翠西亚的团队在南极冰层下发现一种异常的寄生生命体，并将其命名为修格斯样本。","MON-191203-A":"然而，天台上等待着上条的是魔神僧正。僧正提出希望上条成为魔神们的仲裁者：","KAM-191203-A":"上里翔流找到聚集在一起的魔神奇美拉、努亚达、特斯卡特利波卡、普洛塞庇娜，随后使用理想放逐将祂们放逐到新天地。到来的上里翔流在娘娘发动攻击前将其放逐至新天地，接着，上里翔流表示其他魔神已被自己放逐。","KAM-191204-A":"奈芙蒂斯向上条说明上里翔流所持有的理想放逐，表示娘娘与其他魔神已被放逐。上里翔流准备与上条战斗，却遭到红色怪物与黑色怪物袭击，两人临时合作后脱离包围，但在混战中走散。","KAM-191204-B":"下午，回到宿舍后，茵蒂克丝、欧提努斯、奈芙蒂斯没好气的忍着饥饿检查蕾薇妮雅的情况。茵蒂克丝辨认出包裹蕾薇妮雅的红色毛皮属于非洲术式\"同类相食\"。","KAM-191205-A":"晚上，木原脑干收到亚雷斯塔·克劳利的通知，需要处理掉计划外的变量\"上里翔流\"。明白自己绝对会输的木原脑干依然选择展开死斗，最终被愤怒的上里翔流打得重伤倒在血泊中，上里翔流拖着同样重伤的身体离开战场。","KAM-191205-B":"上里翔流与上条根本无法相互理解，上里翔流表示即使厌恶自己的力量也会拯救派翠西亚，并让上条重新询问蕾薇妮雅·柏德蔚，随后便离开了。派翠西亚获救，蕾薇妮雅也不必继续培养食用脏器，派翠西亚随后被蕾薇妮雅送往冥土追魂的医院接受治疗，田妻暮亚损耗过大只得提前离开。","KAM-191206-A":"去鸣认为哥哥上里翔流的性格发生了巨大扭曲，并将原因归咎于上条当麻，因此进入学园都市寻找所谓的上条势力，打算杀死其中几人，摧毁上条的人际关系使上条崩溃，从而拯救哥哥。去鸣经过调查，将滨面仕上、御坂美琴、一方通行等人视为上条势力的成员，开始逐一接触。","KAM-191206-B":"就此时，冒充化生院明日香的木原唯一发动突袭，切下上里翔流的右手并舍弃自己的右手，以弱毒性圣日耳曼病毒调整大脑、欺骗理想放逐的识别，再用修格斯样本将上里翔流的右手接到自己的断臂上，成功掌握了理想放逐。上条与去鸣为了保护失去右手的上里翔流而迎战木原唯一，然而木原唯一召唤出诸多魔神，去鸣遭受重创失去…","HOT-191207-A":"为了逼上里翔流现身，木原唯一在第7学区的一座巨蛋球场内制造出200米高、30米宽的水晶之塔，引导元素借着夜色掩护从太空投放进入学园都市。元素是一种人工生命体，半透明躯体外壳由石油反向构筑而成，如同火焰一般的内核则是基于魔法的模拟灵魂。","HOT-191207-B":"上条当麻带着茵蒂克丝与欧提努斯来到已修缮完毕的M高中和蓝发耳环、吹寄制理等同学们共同抵御元素的袭击，同时不得不面对缺水、热衰竭等问题。返校途中，众人遭到元素袭击，上条独自引开怪物，最终不敌元素与高温而晕倒。","RET-191208-A":"上里翔流明白只有理想放逐才能及时消除这一威胁、救下身后的少女们，但上里翔流也明白自己在一场场战斗中早已产生了既想守护现世之人又想逃往另一个世界的矛盾愿望，重新使用理想放逐，自己也会被放逐到新天地。火箭推进器的火焰被放逐，而上里翔流也同样被放逐。","HOT-191208-A":"美琴与食蜂表示第7学区一处巨蛋球场内部的水晶塔可能是元素的控制装置，而幻想杀手可以一击击败元素，因此众人决定护送上条摧毁结构与元素类似的水晶塔。食蜂表示水晶塔是诱饵，木原唯一趁美琴离开时率领元素袭击常盘台，结果留守者受伤、对魔法式驱动铠的维护设备被破坏。","RET-191209-A":"乌丸府兰判断木原唯一绝不可能真心找回上里翔流，决定寻找不依赖木原唯一的救援方法，并用UFO气球带着上条逃离追杀者的视线。晚上，乌丸府兰向上条坦白，自己实际上是英国清教派出的魔法师与间谍，以\"接受UFO植入而获得能力的原石\"这个身份为掩护，进入上里势力执行任务。","RET-191210-A":"然而追兵破坏了核心组件所在的仓库，术式失败、上里翔流没有回到现世。上里势力的泽井织雏与御灵冥亚袭击营巢部队据点。","HOT-191210-A":"晚上，大热浪带来的高温彻底消退，营巢部队对学园都市基础设施完成修理。","ALE-191210-A":"土御门元春因亚雷斯塔未能履行保护土御门舞夏的承诺，愤而开枪射伤亚雷斯塔。元春救下同属英国清教的乌丸府兰，亚雷斯塔发出指令通缉两人，两人只能开始逃亡。","ALE-191211-A":"为了活命，元春请求上条协助自己带着土御门舞夏与乌丸府兰逃离学园都市。元春确定土御门舞夏的位置，并联系学园都市外部的英国清教接应人员，随后众人一同接上土御门舞夏，准备逃离学园都市。","ALE-191211-B":"上条当麻遇见了自称米娜·马瑟斯的猫耳魔女。元春与乌丸府兰借助狭窄通道建立临时防御点，欧提努斯指导两人压制罪业诅咒，茵蒂克丝尝试通过大楼内扭曲空间的术式与罪业诅咒之间的联系。","CRO-191212-A":"最终亚雷斯塔被击败，土御门元春、乌丸府兰、茵蒂克丝、欧提努斯赶到与上条当麻汇合。即将坠地身亡的上条被一名银发少女接住，她正是从亚雷斯塔体内释放出来的十亿分之一的可能性，即\"少女形态的亚雷斯塔\"。","ALE-191212-A":"上午，上条当麻终于跨过无尽的大楼空间，来到顶层见到亚雷斯塔·克劳利。亚雷斯塔表明学园都市本质上是为了吸引、保护并培育幻想杀手而打造的庞大温室，而幻想杀手正是用于完成伟大计划的重要零件。","ALE-191212-B":"上午，御坂美琴请求食蜂操祈的帮助，从对魔法式驱动铠中读取了制造者的残留思绪，结果两人从中发现上条当麻的名字。近距离聚变产生的中子辐射与冲击波导致已有所残缺的对魔法式驱动铠进一步损坏，两人不得不将暂时失去动力的对魔法式驱动铠拖回常盘台。","CRO-191213-A":"科隆尊早在暗中对乌丸府兰动了手脚，将她改造成灵媒并注入人工灵魂\"A.O.弗兰西斯卡\"。科隆尊战胜临时显现在现世的爱华斯，却连同大楼被进入魔神所在的新天地。","ARM-191213-A":"上午，A.O.弗兰西斯卡找到学园都市最高数据库书库的当前载体：第七学区综合证券交易所的高速交易服务器、书库的新一代载体：演算战斗服。由于学园都市制造了两台演算战斗服，A.O.弗兰西斯卡穿上主力机袭击综合证券交易所，强行将书库数据导入主力机，随后销毁了高速交易服务器，书库正式转移至新一代载体。","CRO-191214-A":"下午，科隆尊从新天地脱身回到现世。科隆尊强制启动茵蒂克丝的自动书记用以搅乱局势，一方通行遭遇暴走的茵蒂克丝并将她击飞向当麻方向。","CRO-191214-B":"晚上，彻底瘫痪的学园都市开始大疏散，几乎所有居民都不得不离开学园都市寻求庇护。一方通行拜托芳川桔梗带着最后之作与番外个体离开学园都市。","ARM-191214-A":"由于天气寒冷，滨面担心女婴莉莉丝会被冻死，于是带上女婴并联系泷壶理后请她帮忙买婴儿用品。莉莉丝突发高烧，滨面与泷壶带着莉莉丝前往医院，却发现医疗系统因为无法连接至书库而几乎瘫痪。","CRO-191215-A":"走散的滨面仕上与泷壶理后偷了一辆汽车准备撤离混乱的登陆战区域与亚雷斯塔汇合。但滨面没法按自己的计划撤离战区，反而接上了几名溃败的雅妮丝部队修女，并准备送她们前往大英博物馆与驻守在那里的雅妮丝·桑提斯汇合。","CRO-191215-B":"骑士派下令启动最高防御结界笼罩伦敦以阻拦克劳利狂潮攻击，正在海岸边作战的天草式十字凄教与雅妮丝部队成为弃子。下上条一行人搭乘乌丸府兰的热气球飞往伦敦，却发现伦敦被最高防御结界所笼罩，结界的回复速度甚至比幻想杀手的抹除速度还要更快。","CRO-191216-A":"滨面仕上与泷壶理后发现结界消散，护送收留的几名雅妮丝部队修女进入伦敦，抵达大英博物馆与驻守在那里的雅妮丝·桑提斯汇合。滨面想要将这件事通知给上条当麻等人，但被雅妮丝·桑提斯阻止了，滨面与泷壶被客气的软禁起来。","CRO-191216-B":"上条当麻在伦敦塔的牢房内苏醒，见到了奥索拉·阿奎纳。欧提努斯无法忍受自己对上条的现状一无所知，得益于自身魔力非常弱小，她不会被最高防御结界限制，因而成功潜入伦敦塔找到并解开上条的束缚。","CRO-191216-C":"亚雷斯塔据此从神裂体内强行分离出附身的人造恶魔逆源质拼图545，并将其杀死。逆源质拼图545借助地脉魔力复活，结果被一方通行抓住并签订契约，成为一方通行的魔法顾问。","CRO-191217-A":"滨面仕上、泷壶理后、雅妮丝部队以大英博物馆为据点，一同抵御奥索拉形成的巨型植物与克劳利狂潮的攻击。战斗结束后，滨面与泷壶协助救治了受伤的修女，随后寻找离开伦敦的道路。","CRO-191217-B":"雅妮丝部队的成员陷入纠结，因为以异教之神的身份融合就意味着背弃自己的信仰，但想要保护大家、奉献自己的力量的奥索拉·阿奎纳抢先拿起了它。奥索拉与神威混淆融为一体，悬浮在空中。","CRO-191217-C":"晚上，跟随常盘台全校师生离开彻底瘫痪的学园都市来到巴厘岛展开度假的御坂美琴与食蜂操祈得知上条当麻似乎出现在英国。两人决定整理可用的对魔法式驱动铠组件前往英国。","CRO-191217-D":"一方通行在逆源质拼图545的协助下，找到骑士派重臣。一方通行发现对方的防护灵装相当结实、不会轻易打死后，毫无心理负担地将其暴揍一顿并取得了取得英国防御部署的情报。","GOL-191218-A":"茵蒂克丝与乌丸府兰前往大英博物馆查询黄金黎明与萝拉·斯图亚特的资料，以寻找破局之法。上条等人抵达威斯敏斯特教堂，却遇见本应早已死去的马瑟斯等一众黄金黎明魔法师。","GOL-191218-B":"下午，滨面仕上与泷壶理后发现重伤的迪翁·福春并进行救治。迪翁·福春为了报答滨面的救命之恩，击溃了袭来的克劳利狂潮，救下滨面并一同逃离伦敦。","DEM-191219-A":"晚上，位于大英博物馆的茵蒂克丝与乌丸府兰通过比对资料发现，萝拉·斯图亚特/科隆尊出现的年代与亚雷斯塔次女的年龄不符，萝拉·斯图亚特显然不是亚雷斯塔次女。进一步的资料验证表明，亚雷斯塔次女作为一个没有接触到魔法的普通人早已安稳的度过人生离世了。","GOL-191219-A":"上条当麻试图用幻想杀手击倒科隆尊，欧提努斯还没来得及阻止他，科隆尊就发动大魔法·火焰剑，仅仅一击就将上条打成了燃烧着的肉泥。御坂美琴与食蜂操祈趁着科隆尊离开，拼命救治濒死的上条，但收效甚微。","DEM-191219-B":"冥土追魂将木原脑干治好，二人从亚雷斯塔留下的线索获知莉莉丝的存在，前往米娜·马瑟斯与莉莉丝所在的地中海区域。莉莉丝为了帮助父亲亚雷斯塔，引发奇迹让众人飞往爱丁堡城堡。","DEM-191219-C":"滨面仕上带着泷壶理后与迪翁·福春北上前往苏格兰与上条当麻一行人汇合，一路上如同公路片一样，众人打打闹闹说说笑笑，滨面和迪翁·福春成为了重要的朋友。然而，随着亚雷斯塔切断了地脉与原典体之间的联系，迪翁·福春也同样在恐惧中崩解变成散落一地的塔罗牌。","DEM-191220-A":"01:00，科隆尊攻击爱丁堡城堡的王冠室。科隆尊带着苏格兰荣耀与斯昆石以及滨面来到邓弗里斯港口，夺取退役的王室游艇不列颠尼亚号驶入爱尔兰海开始构筑仪式场。","DEM-191220-B":"茵蒂克丝与乌丸府兰赶到，莉莉丝也使用魔法带着冥土追魂与木原脑干与米娜·马瑟斯赶到，泷壶理后同样赶到。最终，众人分析得出了破局方法：莉莉丝在降生之前就被爱华斯抽离灵魂带离现世，因此她不具备原罪，牺牲莉莉丝就可以用来抹除深渊恶魔科隆尊。","DEM-191221-A":"在科隆尊的指导下，滨面使用莫·阿赛亚之仪泄漏出来的少量魔力与迪翁·福春化作的塔罗牌，重构复活了迪翁·福春。滨面随即恳求迪翁·福春不要让科隆尊毁掉这个保留了大家美好回忆的世界，迪翁·福春回应了滨面的心愿，施展魔法大大延缓了莫·阿赛亚之仪的魔力流动。","DEM-191221-B":"一方通行通过将逆源质拼图545连接至御坂网络，构造出了生命之树和邪恶之树之外的第三棵树：人造之树。绽放出白金之翼、成为跨越深渊者的一方通行将人造之树植入现世，借助现世被植入第三颗树的震颤发动攻击，使得科隆尊的灵魂被迫与肉身灵媒分离。","DIV-191221-A":"冥土追魂、木原脑干、米娜·马瑟斯成功为莉莉丝制造出肉体容器。英国派出救援队伍，在混乱的爱尔兰海上开展搜救行动，但迟迟找不到上条当麻的踪迹。","DEM-191221-C":"一方通行找到濒死的亚雷斯塔，亚雷斯塔自知回天乏术并将学园都市统括理事长权限移交给一方通行。亚雷斯塔死去，一方通行带着尸体回到英国。","DIV-191222-A":"上午，上条当麻漂流到了海岸边，却发现另一个和自己一模一样的人出现在自己的面前。欧提努斯作为上条的理解者，一眼就认出了这个龙形怪物就是真正的上条。","DIV-191222-B":"神净讨魔要求食蜂操祈控制在场的所有魔法师，在发现食蜂的能力不足以控制所有人之后，神净讨魔毫不犹豫的威胁女王伊莉莎，要求她命令温莎城堡内的英国方人员就地构筑防线、随时准备击杀那个龙形怪物。神净讨魔命令食蜂控制他人攻击美琴，美琴只能在温莎城堡内四处躲藏，想方设法让沉溺在自我欺骗当中的食蜂清醒过来。","DIV-191223-A":"清晨，上条当麻、欧提努斯、一方通行、逆源质拼图545、滨面仕上、泷壶理后、迪翁·福春开始突袭温莎城堡。上条、滨面、泷壶、迪翁·福春借此机会冲入温莎城堡，遭遇史提尔·马格努斯与神裂火织。","DIV-191223-B":"神净讨魔崩解，重新化为上条的右臂与幻想杀手。上条归来，各处战斗随之平息。","DIV-191223-C":"迪翁·福春既是英国人，又是黄金黎明资深成员，被推举为英国清教最高主教。一方通行带逆源质拼图545回城，正式就任统括理事长，重启学园都市，决心彻底改革并清除暗部。"};
const eventReference=new Map(eventOrder.map((row,i)=>[row[0],{day:row[1],pre:row[2],time:row[3],precision:row[4],timePrecision:row[5],span:row[6],order:i}]));
const byChapter=new Map();for(const [id] of eventOrder){const k=id.split('-')[0];if(!byChapter.has(k))byChapter.set(k,[]);byChapter.get(k).push(id)}
function observedEvents(lines,date){
 const flags=W.__MJU_EVENT_STATE__.derive({篇章管理:{篇章:lines},时空:{日期:date}});
 return {done:new Set(Object.keys(flags.next)),blocked:new Set(Object.keys(flags.blocked)),excluded:new Set(Object.keys(flags.excluded))};
}
function eventPosition(k,o,date,time,flags){
 const all=byChapter.get(k)||[], done=all.filter(id=>flags.done.has(id)),pending=all.filter(id=>!flags.done.has(id)&&!flags.blocked.has(id));
 const lastOrder=eventReference.get(done.at(-1))?.order??-1;
 const due=pending.filter(id=>{const r=eventReference.get(id);if(r.span)return date>=r.span[1];return r.day<date||(r.day===date&&(r.timePrecision==='boundary'||r.time<=time))}),isReady=id=>eventReference.get(id).pre.every(p=>flags.done.has(p)&&!flags.blocked.has(p));
 const currentDue=due.filter(id=>eventReference.get(id).day===date||eventReference.get(id).order>lastOrder);
 const ready=currentDue.find(id=>eventReference.get(id).day===date&&isReady(id))||currentDue.find(isReady);
 const older=due.filter(id=>!currentDue.includes(id));
 return {done,pending,ready,waiting:currentDue.length>0&&!ready,older:older.length,next:pending.find(id=>!due.includes(id)),total:all.length,excluded:all.filter(id=>flags.excluded.has(id)).length,blocked:all.filter(id=>flags.blocked.has(id)&&!flags.excluded.has(id)).length};
}
function portraitUrls(name,me=false,org=false,avatar=''){
 const k=me?'@player':org?'org:'+name:portraitKey(name),av=prefs.portraits[k]||(me?avatar:W.__MJU_TIME_JUMP__?.previewOnly?W.__MJU_TIME_JUMP__.samplePortraits?.[name]:''),mapped=!me&&!org&&npcPortraitName(name);
 return /^data:image\/(png|webp|jpeg);base64,[a-zA-Z0-9+/=]+$/.test(av)?[av]:mapped&&!W.__MJU_TIME_JUMP__?.previewOnly?AVATAR_BASES.map(b=>b+encodeURIComponent(mapped)+'.png'):[];
}
// Separate, full-height targets for the clock and location, even in a narrow chat.
// Outer controls stay in the host shadow root, independent of the sandboxed application.
function dockMarkup(s,v,portrait){
  const hero=s.主角,w=s.时空,mail=phoneBadge(s);
  const place=(w.地点||'地点未定').replace(/^(日本[-·/])?学园都市[-·/]/,'');
  const match=place.match(/^([^·/\-]{1,12})\s*[-·/]\s*(.+)$/);
  const lead=historyMode?'历史第 '+historyMode.id+' 楼':match?.[1]||'当前位置';
  const [year,month,day]=w.日期.split('-').map(Number);
  const week='周'+'日一二三四五六'[new Date(Date.UTC(year,month-1,day)).getUTCDay()];
  const date=year+'年'+month+'月'+day+'日';
  const focus=s.篇章管理?.焦点篇章;
  const chapter=focus&&(s.篇章管理.篇章?.[focus]?.名称||arcs[focus]);
  const calendarLabel='日历 · '+date+' '+week+(chapter?' · 当前篇章 '+chapter:'');
  const clock='<span class="clock711"><b>'+safe(w.时间)+'<i>'+week+'</i></b>'+
    '<small class="shortDate711">'+safe(w.日期.slice(5).replace('-','.'))+'</small><small class="date711">'+date+'</small></span>';
  const story=chapter?'<span class="chapter711"><small>当前篇章</small><b>'+safe(chapter)+'</b></span>':'';
  const item=(app,name,content,cls)=>'<button type="button" '+(app?'data-app="'+app+'"':'data-action="exit-history"')+
    ' aria-label="'+esc(name)+'" title="'+esc(name)+'" class="'+cls+'">'+content+'</button>';
  const levels=[...new Set(Object.values(hero.能力||{}).map(v=>v?.等级).filter(Number.isInteger))];
  const rank=levels.length===1?'<small>Lv.'+levels[0]+'</small>':'';
  const powers=Object.entries(hero.能力||{});
  const [name,ability]=powers[0]||[];
  const detail=name?[Number.isInteger(ability?.等级)?'Lv.'+ability.等级:ability?.位阶||ability?.层级,name].filter(Boolean).join(' · '):'';
  const info=detail?'<small class="ability711" title="'+esc(detail)+'">'+safe(detail)+'</small>':'';
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const paths={
  3:'M3 7Q3 5 5 5H19Q21 5 21 7V19Q21 21 19 21H5Q3 21 3 19ZM3 10H21M7 3V7M17 3V7M7 14H8M12 14H13M17 14H17.1M7 17.5H8M12 17.5H13',
  0:'M15 15H9L4 19V14Q2 12 2 9C2 5 5 3 10 3S18 6 18 9M7 8H7.1M10 8H10.1M13 8H13.1M22 15Q22 18 20 19L21 22L17 20H15C11 20 9 18 9 15S12 10 15 10S22 12 22 15Z',
  5:'M2 10A10 10 0 1 1 3 16M2 5V10H7M12 6V12L17 15',
  city:'M12 1L22 6.5V17.5L12 23L2 17.5V6.5ZM2 6.5L12 12L22 6.5M12 12V23M7 9.5L17 4',
  flower:repeat(5,i=>'<path transform="rotate('+72*i+' 12 12)" d="M12 12Q5 6 10 2L12 3L14 2Q19 6 12 12Z"/>'),
  moon:'M16 2A10 10 0 1 0 21 17A9 9 0 0 1 16 2ZM19 4V11M16 7.5H22',
  target:'M2 9V3H8M16 3H22V9M2 15V21H8M16 21H22V15M12 4V8M12 16V20M4 12H8M16 12H20M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12',
  pin:'M20 10Q20 15 12 22Q4 15 4 10A8 8 0 1 1 20 10ZM15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10',
  right:'M9 5L16 12L9 19', close:'M6 6L18 18M18 6L6 18', check:'M4 12L9 17L20 6',
};
function icon(key,width=1.75){
  let p=paths[key];
  return `<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" fill="none">${p.startsWith('<')?p:'<path d="'+p+'"/>'}</svg>`;
}
const marks=['city','flower','moon','target'];
const symbols=i=>icon(marks[i],1.6);
paths.grid='<g fill="currentColor" stroke="none">'+[3,14].map(x=>[3,14].map(y=>'<rect x="'+x+'" y="'+y+'" width="8" height="8" rx="1.8"/>').join('')).join('')+'</g>';
function shortcut(i){
  if(theme===0)return icon(i,1.9);
  const glyphs=[
    null,
    {0:'M2 5H22V19H2ZM2 5L12 14L22 5M2 19L9 12M22 19L15 12',5:'M4 14A8 8 0 1 0 20 14A8 8 0 1 0 4 14M12 6V2M9 2H15M12 9V14L16 16',grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z'},
    {0:'M2 6H22V19H2ZM2 6L12 15L22 6M2 19L8 13M22 19L16 13',5:'M4 2H20M4 22H20M6 2C6 12 18 12 18 22M18 2C18 12 6 12 6 22',grid:'M12 2L16 7L12 11L8 7ZM12 13L16 17L12 22L8 17ZM2 12L7 8L11 12L7 16ZM13 12L17 8L22 12L17 16Z'},
    {0:'M2 4H22V17H11L7 21V17H2ZM6 9H16M6 13H12',5:'M2 5L10 12L2 19ZM11 5L19 12L11 19ZM22 5V19',grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z'}
  ];
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8"><path d="'+glyphs[theme][i]+'"/></svg>';
}

  return '<div class="dock dock2 ac-dock" id="rail711" data-effects="'+prefs.effects+'">'+
    item('profile','主角档案 · '+hero.姓名,portrait(hero.姓名,true)+'<span class="who"><b>'+safe(hero.姓名)+'</b>'+rank+info+'</span>','d-hero')+
    item('calendar',calendarLabel,clock+story,'d-date')+
    item('map','地图 · '+place,icon('pin')+'<span><small>'+(chapter&&!historyMode?'<i class="district711">'+safe(lead)+'</i><i class="compact711">'+safe(chapter)+'</i>':safe(lead))+'</small><b>'+safe(match?.[2]||place)+'</b></span>','d-place')+
    (historyMode?'':item('jump','跳时',shortcut(5)+'<small>跳时</small>','d-tool d-jump'))+
    item('inbox',mail.label,shortcut(0)+'<small>通讯</small>'+(mail.unread?'<em>'+Math.min(mail.unread,99)+'</em>':''),'d-tool d-mail')+
    item('apps','个人终端',shortcut('grid')+'<small>终端</small>','d-tool d-apps')+
    (historyMode?item('','返回当前楼层','返回','d-tool d-return'):'')+'</div>';
}
function layout(s,v){
 const p=s.主角,a=s.时空,lines=s.篇章管理?.篇章||{},focus=s.篇章管理?.焦点篇章;
 function portrait(name,me=false,org=false){
 const urls=portraitUrls(name,me,org,v.avatar),src=urls[0];
 return '<span class="face">'+safe(Array.from(name||'◇')[0])+(src?'<img loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="" src="'+esc(src)+'" '+(urls[1]?'data-alt="'+esc(urls[1])+'"':'')+'>':'')+'</span>'
 }
 const dock=dockMarkup(s,v,portrait);
 function section(k,title,body,start=false,cls=''){
  return '<details class="'+cls+'" data-id="'+esc(k)+'" '+(fold.has(k)!==start?'open':'')+'><summary>'+title+icon(8)+'</summary><div class="in">'+body+'</div></details>'
 }
 const blank=t=>'<div class="empty">'+safe(t)+'</div>';
 const tabs=(items,selected)=>'<div class="switch" style="--sub-index:'+Math.max(0,items.findIndex(([k])=>k===selected))+'">'+items.map(([k,t])=>'<button type="button" data-view="'+k+'" aria-pressed="'+(k===selected)+'">'+t+'</button>').join('')+'</div>';

 function story(){

  const caption=k=>events[k]||'';
  const flags=observedEvents(lines,a.日期);
  const formatEventDate=id=>{const r=eventReference.get(id);return r?.span?chronologyDateLabel(r.day,r.precision):(r?.day||'').replaceAll('-','.')};
  const eventDateMarkup=id=>{const r=eventReference.get(id);if(!r)return '<time></time>';const label=formatEventDate(id),note=r.span?label+'，具体日期未定':label;return '<time datetime="'+esc(r.day.slice(0,r.precision==='year'?4:r.precision==='month'?7:10))+'" title="'+esc(note)+'" aria-label="'+esc(note)+'">'+safe(label)+'</time>'};
  const states=W.__MJU_EVENT_STATE__.chapterStates(s);
  const visible=entries(states).map(([k,status])=>[k,{...lines[k],状态:status}]);
  const past=o=>['已结束','已中止'].includes(o.状态);
  const order=([k,o])=>past(o)?8:k===focus?0:o.状态==='暂停'?5:2;
  visible.sort((a,b)=>order(a)-order(b));

  const effects=entries(s.世界线变动).sort((a,b)=>(b[1].实际时间||'').localeCompare(a[1].实际时间||''));
  const menu=tabs([['main','篇章观测'],['changes','世界线变动']],view);
  const body=html=>menu+'<div class="story-stage"><div class="story-body">'+html+'</div></div>';
  const jump=(k,t)=>'<button type="button" class="jump" data-go="'+esc(k)+'">'+icon(4)+safe(t)+'</button>';
  if(view!=='main'){
   return body(effects.map(([k,o])=>{
    const src=caption(o.来源)||o.来源;
    const scope=(o.适用范围||[]).map(safe).join('、');
    const link=o.来源!==k&&effects.some(([id])=>id===o.来源)?jump(o.来源,'查看起因'):'';
    return '<article class="change" data-ref="'+esc(k)+'"><h3>'+icon(o.持续约束?5:4)+safe(src||'剧情变化')+'<small>'+safe(o.实际时间||'')+'</small></h3>'+(o.替代完成?'<small>替代完成</small>':'')+safe(o.事实)+(o.持续约束?'<p><small>持续约束：'+safe(o.持续约束)+'</small></p>':'')+(scope?'<p><small>适用范围：'+scope+'</small></p>':'')+link+'</article>';
   }).join('')||blank('尚无世界线变动'));
  }
  function line([k,o]){
   const title=o.名称||arcs[k]||'其他篇章',pos=eventPosition(k,o,a.日期,a.时间,flags),ids=pos.done,hot=k===focus&&!past(o);
   const manual=hot&&s.篇章管理?.焦点模式==='手动';
   const focusControl=!historyMode&&!past(o)?'<div class="focus-control"><button type="button" data-action="set-focus" data-chapter="'+(manual?'':esc(k))+'" '+(!snapshot?.focusStamp||focusInProgress?'disabled':'')+'>'+ (manual?'恢复自动':hot?'锁定焦点':'设为焦点')+'</button><small>'+(manual?'已锁定此篇章':hot?'随剧情自动调整':'设为手动叙事焦点')+'</small></div>':'';
   const head='<div><small>'+[hot?(s.篇章管理?.焦点模式==='手动'?'手动焦点':'自动焦点'):'',o.状态].filter(Boolean).map(safe).join(' · ')+'</small><b>'+safe(title)+'</b></div>';
   const latest=ids.at(-1),eventRow=(label,id,cls='')=>'<div class="event-position-row '+cls+'"><small>'+safe(label)+'</small><strong>'+safe(caption(id))+'</strong>'+eventDateMarkup(id)+'</div>';
   let current='';
   if(!past(o)&&o.状态!=='暂停'){
    if(pos.ready)current=eventRow('当前待推进 · 参考事件',pos.ready,'current');
    else if(pos.waiting)current='<div class="event-position-note">当前事件等待前置条件满足。</div>';
    else if(pos.next)current='<div class="event-position-note">暂无当日待推进事件 · 下一参考事件日期 '+safe(formatEventDate(pos.next))+'</div>';
    else if(!pos.older)current='<div class="event-position-note">暂无未处理的参考事件。</div>';
    
   }
   const resolved=ids.length+pos.excluded;
   const position=pos.total?'<div class="event-position"><div class="event-position-head"><b>事件进度</b><span>已处理 '+resolved+' / '+pos.total+' · 已完成 '+ids.length+(pos.excluded?' · 已排除 '+pos.excluded:'')+(pos.blocked?' · 受前置影响 '+pos.blocked:'')+'</span></div><div class="event-position-track" role="progressbar" aria-label="已处理事件" aria-valuemin="0" aria-valuemax="'+pos.total+'" aria-valuenow="'+resolved+'"><i style="width:'+Math.min(100,Math.round(resolved/pos.total*100))+'%"></i></div>'+(latest?eventRow('最近已完成 · 参考顺序',latest):'<div class="event-position-note">尚无已完成事件。</div>')+current+'</div>':'';
   const rows=arr=>arr.map(id=>'<div class="point'+(id===latest?' latest':'')+'">'+eventDateMarkup(id)+'<div>'+safe(caption(id))+(id===latest?'<span class="latest-badge">参考顺序最末</span>':'')+effects.filter(([,x])=>x.来源===id).map(([b])=>jump(b,'查看变化')).join('')+'</div></div>').join('');
   const history=ids.length?'<div class="trail"><small>事件历程 · 参考日期</small>'+(ids.length>5?section('more'+k,'<div><span class="archive-open">展开更早的事件</span><span class="archive-close">收起更早的事件</span><span class="archive-count">'+(ids.length-5)+' 项</span></div>',rows(ids.slice(0,-5)),false,'more'):'')+rows(ids.slice(-5))+'</div>':'';
   return section('line'+k,head,focusControl+position+history,hot||(!past(o)&&visible[0]?.[0]===k),'route'+(o.状态==='前史'?' history':'')+(hot?' hot':''))
  }
  const finished=visible.filter(([,o])=>past(o));
  return body(visible.filter(([,o])=>!past(o)).map(line).join('')+(finished.length?section('past','<div>已结束与中止 · '+finished.length+'</div>',finished.map(line).join('')):'')||blank('暂无剧情'))
 }

 function list(){return story()}
 return '<div class="ui '+themes[theme]+'">'+(page?'<div class="panel" id="mju-story"><header>'+icon(9)+'<b>'+(historyMode?'历史 · '+historyMode.id+' 楼':'魔禁宇宙')+'</b><small class="terminal-title"><span class="title-fixed">MJU　 /　 </span><span class="title-slot"><span class="title-word">'+en[labels.indexOf(page)]+'</span></span></small><button type="button" data-tab="toggle" aria-label="收起">✕</button></header><nav>'+labels.map((t,i)=>'<button type="button" data-tab="'+t+'" aria-pressed="'+(t===page)+'" '+(historyMode&&t==='设置'?'disabled aria-disabled="true"':'')+'>'+icon([0,1,3,10][i])+t+'</button>').join('')+'</nav><div class="readout">'+(historyMode?'<div class="mojin-history-banner"><span>第 '+historyMode.id+' 楼 · 只读历史快照</span><button type="button" data-action="exit-history">返回当前</button></div>':'')+list()+'</div></div>':'')+'<div class="dock-row" data-skin="'+theme+'">'+dock+'</div></div>'
}

const styleNode=D.createElement('style');styleNode.textContent=css+versionCss+`
.mojin-history-banner{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:12px 14px;border-radius:14px;background:linear-gradient(115deg,#143650,#1a5368);color:#f1fbff;box-shadow:0 4px 12px #00162919;font:600 13px/1.5 system-ui}
.prefs .mju-settings-entry{border-top:0;padding-bottom:0}
.prefs .mju-settings-entry button[data-action]{border:1px solid var(--edge);color:var(--a);background:var(--tint);min-height:38px;font-weight:600}
.prefs .mju-settings-entry small{display:block;color:var(--soft);line-height:1.6}
.mj-skill{padding:10px 0}.mj-skill+.mj-skill{border-top:1px solid var(--edge)}.mj-skill strong{color:var(--a)}
.mojin-history-banner button{border:1px solid #d1edf8;background:#effaff;color:#123a53;font:600 13px/1.35 system-ui;border-radius:10px;padding:9px 14px;cursor:pointer;min-height:42px;flex:0 0 auto;max-width:100%}
.mojin-history-banner{margin-bottom:12px;border-left:4px solid #72dcc7}
.mojin-history-banner span:before{content:"ARCHIVE";display:block;color:#96e7db;font:600 10px/1.6 system-ui;letter-spacing:2px}
.mojin-history-banner button:hover{background:#d4f6ef}
nav button:disabled{opacity:.35;cursor:default}
 .dock-row{display:block;min-width:0}.dock-row>.dock{width:100%}
.ui .dock .map-link{position:relative;z-index:2;text-align:left;color:inherit;background:transparent;cursor:pointer;min-height:40px}.ui .dock .map-link:hover{background:var(--tint)}
.ui .dock-toggle{position:absolute;inset:0;z-index:1;border-radius:inherit;padding:0;background:transparent}
.ui .dock-toggle:focus-visible{outline:2px solid var(--a);outline-offset:-3px}
.ui .dock-clock-action{position:relative;z-index:2;display:block;text-align:left;padding:3px 5px;margin:-3px -5px;border-radius:6px;white-space:nowrap;color:var(--ink);background:transparent;min-height:40px}
.ui .dock-clock-action:hover,.ui .dock-clock-action:focus-visible{background:var(--tint)}
.focus-control{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 10px;padding:0 0 10px;border-bottom:1px solid var(--edge)}.focus-control button{border:1px solid var(--edge);border-radius:8px;background:var(--tint);color:var(--a);padding:6px 12px;font:600 calc(12px * var(--text-scale,1))/1.4 system-ui,sans-serif;cursor:pointer;min-height:32px}.focus-control button:hover:not(:disabled){border-color:var(--a)}.focus-control button:disabled{opacity:.45;cursor:default}.focus-control small{color:var(--soft);font-size:calc(11px * var(--text-scale,1))}
.clock-top{display:flex;align-items:center;gap:5px}.clock-jump-label{font:600 calc(10px * var(--text-scale,1))/1.3 system-ui,sans-serif;color:var(--a);letter-spacing:0}
@container (max-width:420px){.dock-row>.dock{gap:7px;padding:8px;grid-template-columns:30px max-content minmax(0,1fr) 15px}.dock-row .loc{padding-left:7px}.dock-row .clock{font-size:calc(17px * var(--text-scale,1))}.dock-row .clock small{font-size:calc(10px * var(--text-scale,1));letter-spacing:0}.clock-top{gap:4px}}
@container (max-width:340px){.dock-row>.dock{gap:5px;padding:7px 6px;grid-template-columns:28px max-content minmax(0,1fr) 13px}.dock-row .loc{padding-left:5px}.dock-row .clock{font-size:calc(16px * var(--text-scale,1))}.dock-row .clock small{font-size:calc(9px * var(--text-scale,1))}.clock-jump-label{font-size:calc(9px * var(--text-scale,1))}}
.jump-dialog{box-sizing:border-box;max-width:calc(100vw - 24px);width:510px;max-height:calc(100vh - 28px);max-height:calc(100dvh - 28px);overflow:auto;margin:auto;padding:0;background:var(--bg);color:var(--ink);border:1px solid var(--edge);border-radius:19px;box-shadow:0 24px 90px #0009;font:14px/1.55 system-ui,sans-serif;overscroll-behavior:contain;text-align:left;scrollbar-width:thin}
.jump-dialog *{box-sizing:border-box;min-width:0}.jump-dialog::backdrop{background:#08111bb3;backdrop-filter:blur(5px)}
.jump-dialog .j-head{position:relative;display:flex;align-items:flex-start;justify-content:space-between;gap:14px;padding:21px 22px 18px;background:linear-gradient(120deg,var(--tint),var(--bg));border-bottom:1px solid var(--edge)}
.jump-dialog .j-kicker{display:flex;align-items:center;gap:8px;color:var(--a);font-size:10px;font-weight:700;letter-spacing:.14em}.jump-dialog .j-kicker:before{content:'';width:8px;height:8px;border:1px solid var(--a);border-radius:50%;box-shadow:0 0 0 3px var(--tint)}
.jump-dialog h2{font-size:22px;letter-spacing:.04em;margin:4px 0 2px;color:var(--ink);line-height:1.4}.jump-dialog .j-sub{color:var(--soft);font-size:12px;margin:0}.jump-dialog button{font:inherit;cursor:pointer}.jump-dialog .j-head button{min-width:38px;min-height:38px;border-radius:11px;background:var(--card);color:var(--soft);border:1px solid var(--edge)}
.jump-dialog .j-body{padding:17px 22px 14px;display:grid;gap:15px}.jump-dialog .j-section{display:grid;gap:9px}.jump-dialog .j-section-title{color:var(--soft);font-size:11px;font-weight:700;letter-spacing:.08em;display:flex;align-items:center;gap:7px}.jump-dialog .j-section-title:before{content:'';width:3px;height:12px;border-radius:2px;background:var(--a)}
.jump-dialog .j-timeline{display:grid;grid-template-columns:minmax(0,1fr) 30px minmax(0,1fr);align-items:center;gap:8px;background:var(--card);border:1px solid var(--edge);border-radius:14px;padding:13px 14px}.jump-dialog .j-point{display:grid;gap:2px}.jump-dialog .j-point small{font-size:11px;color:var(--soft)}.jump-dialog .j-point b{font-size:14px;font-weight:650;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}.jump-dialog .j-point strong{font-size:21px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1.15}.jump-dialog .j-destination strong,.jump-dialog .j-destination b{color:var(--a)}.jump-dialog .j-arrow{text-align:center;font-size:21px;color:var(--a)}
.jump-dialog label{display:grid;gap:6px;font:12px/1.5 system-ui,sans-serif;color:var(--soft)}.jump-dialog input,.jump-dialog select{box-sizing:border-box;display:block;font:500 14px/1.4 system-ui,sans-serif;width:100%;min-height:44px;padding:9px 11px;border:1px solid var(--edge);border-radius:11px;background:var(--card);color:var(--ink);color-scheme:inherit}.jump-dialog .j-grid{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:10px}.jump-dialog .j-ref{display:grid;gap:9px}.jump-dialog [hidden]{display:none!important}
.jump-dialog .j-preview{padding:12px 13px;background:var(--card);border:1px solid var(--edge);border-radius:14px;overflow-wrap:anywhere;min-height:52px;color:var(--soft);font-size:12px}.jump-dialog .j-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.jump-dialog .j-metric{display:grid;gap:3px;padding:8px 9px;background:var(--bg);border:1px solid var(--edge);border-radius:9px}.jump-dialog .j-metric strong{font-size:23px;line-height:1.15;color:var(--a);font-weight:650;font-variant-numeric:tabular-nums}.jump-dialog .j-metric span{font-size:10px;color:var(--soft)}.jump-dialog .j-chapters{margin:10px 0 0;line-height:1.5}.jump-dialog .j-note{display:flex;gap:7px;color:var(--soft);font-size:11px;line-height:1.6;margin:0}.jump-dialog .j-note:before{content:'i';display:grid;place-items:center;width:16px;height:16px;flex:0 0 16px;border:1px solid var(--edge);border-radius:50%;color:var(--a);font-weight:700}
.jump-dialog .j-actions{position:sticky;bottom:0;display:flex;justify-content:flex-end;gap:9px;padding:13px 22px;background:var(--bg);border-top:1px solid var(--edge)}.jump-dialog .j-actions button{min-height:44px;padding:10px 16px;border:1px solid var(--edge);border-radius:11px;background:var(--card);color:var(--ink);font-weight:600}.jump-dialog .j-actions [data-j-confirm]{flex:1;max-width:210px;background:var(--a);color:var(--bg);border-color:var(--a);font-weight:750}.jump-dialog button:disabled{opacity:.4;cursor:default}.jump-dialog button:not(:disabled):hover{filter:brightness(1.08)}.jump-dialog :is(button,input,select):focus-visible{outline:2px solid var(--a);outline-offset:2px}.jump-dialog .j-error{color:#f08080;font-size:12px;margin:0}.jump-dialog .j-error:empty{display:none}
@media(max-width:420px){.jump-dialog{max-width:calc(100vw - 16px);border-radius:15px}.jump-dialog .j-head{padding:16px 14px 13px}.jump-dialog .j-body{padding:13px 14px;gap:12px}.jump-dialog .j-actions{padding:11px 14px}.jump-dialog .j-timeline{padding:10px;grid-template-columns:minmax(0,1fr) 22px minmax(0,1fr);gap:5px}.jump-dialog .j-metrics{gap:5px}.jump-dialog .j-metric{padding:7px 6px}.jump-dialog .j-metric strong{font-size:20px}.jump-dialog .j-point b{font-size:12px}.jump-dialog .j-point strong{font-size:18px}}.jump-dialog::backdrop{background:#0e28494d;backdrop-filter:blur(3px)}
.jump-dialog{border-radius:16px;box-shadow:0 12px 44px #123b702b}
.jump-dialog .j-head{position:sticky;top:0;z-index:2;align-items:center;justify-content:flex-start;gap:5px;padding:2px 8px;background:var(--card);border-bottom:1px solid var(--edge)}
.jump-dialog .j-head button{display:grid;place-items:center;width:44px;height:44px;background:var(--tint);border:0;color:var(--a);border-radius:12px}
.jump-dialog h2{font-size:18px;letter-spacing:0;margin:0;font-weight:680}
.jump-dialog .j-section{padding:12px;background:var(--card);border:1px solid var(--edge);border-radius:14px}
.jump-dialog .j-section-title{font-size:14px;letter-spacing:0;color:var(--ink)}
.jump-dialog .j-section-title:before{width:6px;height:6px;border-radius:50%}
.jump-dialog :is(input,select),.jump-dialog .j-metric{background:var(--tint);border:0;border-radius:12px}
.jump-dialog .j-actions{background:var(--card);z-index:1}
.jump-dialog .j-actions button{border-radius:12px}
.jump-dialog .j-actions [data-j-confirm]{max-width:none}
@media(max-width:500px){
 .jump-dialog .j-head{padding:1px 2px}
 .jump-dialog h2{font-size:16px}
 .jump-dialog .j-body{padding:10px;gap:10px}
 .jump-dialog .j-actions{padding:9px 10px}
 .jump-dialog .j-grid{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:6px}
 .jump-dialog input{padding:6px;font-size:13px}
}
.jump-dialog .j-sub:empty{display:none}.jump-dialog .j-sub{padding:8px 14px 0}
.ui .ac-panel.jump-active iframe{pointer-events:none}
.ui .ac-panel>.jump-dialog{position:absolute;inset:0;display:flex;flex-direction:column;width:100%;max-width:none;height:100%;max-height:none;border:0;border-radius:0;box-shadow:none;overflow:hidden;margin:0}
.ui .jump-dialog>.j-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;align-content:start;grid-auto-rows:max-content;background:var(--bg);padding:10px 12px;gap:10px}
.ui .jump-dialog>:is(.j-head,.j-actions,.j-sub){flex:none}
.ui .jump-dialog .j-actions{padding:7px 12px}
.ui .jump-dialog .j-head{padding:1px 4px}
.ui .jump-dialog .j-sub{padding:4px 12px;font-size:11px}
.ui .jump-dialog .j-timeline{padding:8px 12px}
.ui .jump-dialog .j-section{padding:10px}
@container(max-width:325px){
 .ui .dock.ac-dock:has(.d-jump) .d-place span{display:none}
 .ui .dock.ac-dock:has(.d-jump) .d-place svg{display:block}
 .ui .dock.ac-dock:has(.d-jump) .d-place{justify-content:center}
}
.ui .dock.ac-dock button[data-app]{position:relative;transition:background-color .18s,color .18s,scale .1s}
.ui .dock.ac-dock button[data-app]:has(.dock-slide){box-shadow:none;overflow:visible}
.ui .dock.ac-dock button[data-app] small{font-size:calc(12px * var(--text-scale,1))}
.ui .dock.ac-dock button[data-app]:active,.ui .jump-dialog button:active{scale:.96}
@keyframes badge-pop{50%{scale:1.2}}
@media(prefers-reduced-motion:no-preference){
 .ui .dock.ac-dock .d-mail em{animation:badge-pop .2s ease-out}
 .ui .jump-active .jump-dialog{animation:ac-rise .2s ease-out}
}
@media(prefers-reduced-motion:reduce){
 .ui .dock.ac-dock button[data-app],.ui .jump-dialog button{transition:none;scale:none!important}
}
.ui .dock-row .dock.ac-dock:has([data-app]){background:linear-gradient(115deg,var(--card),color-mix(in srgb,var(--tint) 52%,var(--card)));border-color:var(--edge);box-shadow:0 5px 18px #10245121,inset 0 1px #ffffff38;border-radius:19px}
.ui .dock-row .dock.ac-dock button[data-app][aria-expanded=true]{background:var(--a);color:var(--card);box-shadow:0 3px 9px color-mix(in srgb,var(--a) 23%,transparent)}
.ui .dock.ac-dock [aria-expanded=true] :is(b,small,svg){color:inherit}
.ui .dock.ac-dock .d-mail em{box-shadow:0 0 0 2px var(--card)}
.ui .ac-panel{transform-origin:50% 100%;animation-duration:.28s}
.ui:has(.ac-dock[data-effects=off]) :is(.ac-panel,.ac-dock *,.jump-dialog){animation:none!important;transition:none!important}

/* The narrow layout keeps the portrait, clock, location and all main views. */
.ui .dock-row .dock.dock2{position:relative;display:flex;align-items:center;gap:3px;min-width:0;line-height:1.3;padding:6px 8px;border-radius:18px;overflow:hidden;border:1px solid var(--edge);box-shadow:0 4px 15px #14274416}
.ui .dock.dock2 button{padding:3px 8px;min-height:46px;position:static;display:flex;align-items:center;justify-content:center;flex:none;gap:6px;background:none;color:var(--ink);border-radius:11px;border:0;letter-spacing:normal;line-height:1.25;text-align:left;min-width:0;cursor:pointer;font:inherit}
.ui .dock.dock2 button:is(:hover,:focus-visible,[aria-expanded=true]){background:var(--tint);color:var(--a)}
.ui .dock.dock2 button:focus-visible{outline:2px solid var(--a);outline-offset:-2px}
.ui .dock.dock2 button>span:not(.face){min-width:0}
.ui .dock.dock2 svg{width:21px;height:21px;flex:none;margin:0;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}
.ui .dock.dock2 :is(b,small){display:block;font-size:calc(14px * var(--text-scale,1));font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;letter-spacing:.01em;line-height:1.4}
.ui .dock.dock2 small{font-weight:500;color:var(--soft);font-size:calc(11px * var(--text-scale,1));margin:0}
.ui .dock.dock2 .d-hero{max-width:25%;gap:10px}
.ui .dock.dock2 .face{width:calc(37px * var(--pc,1));height:calc(37px * var(--pc,1));flex:none;border-radius:50%;font-weight:700}
.ui .dock.dock2 .d-hero small,.ui .dock.dock2 .d-place svg{color:var(--a)}
.ui .dock.dock2 :is(.d-date,.d-tool){flex-direction:column;text-align:center;gap:1px}
.ui .dock.dock2 .d-date{font-variant-numeric:tabular-nums;line-height:1.15;padding-inline:12px}
.ui .dock.dock2 .d-date b{font-size:calc(17px * var(--text-scale,1))}
.ui .dock.dock2 .d-date small{letter-spacing:.12em}
.ui .dock.dock2 .d-place{flex:1;justify-content:flex-start;padding-inline:10px;min-width:0}
.ui .dock.dock2 .d-tool{width:49px}
.ui .dock.dock2 .d-open{color:var(--a);background:var(--tint);min-height:38px}
.ui .panel>nav{display:none}
/* Same anchor, clearance and motion as the release status panel. */
.ui .ac-panel{
  position:absolute;left:0;right:0;bottom:calc(100% + 5px);z-index:2;
  overflow:hidden;box-sizing:border-box;overscroll-behavior:contain;
  background:var(--card);color:var(--ink);border:1px solid var(--edge);
  border-radius:var(--rad);box-shadow:0 10px 36px #12274027,0 2px 7px #12274012;
  animation:ac-rise .24s cubic-bezier(.22,.8,.25,1)
}
.ui.academy .ac-panel{background:#fff;color:#1d3049;border-color:#d3e1f4;border-radius:17px}
.ui.academy #mju-story{--bg:#f4f8fe;--card:#fff;--ink:#1d3049;--soft:#526783;--edge:#d9e5f5;--a:#155ed8;--tint:#eaf2ff;color:var(--ink);color-scheme:light;border-radius:17px}
.ui #mju-story{height:min(470px,47dvh)}
.ui .ac-leaving{pointer-events:none}
@keyframes ac-rise{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){.ui .ac-panel{animation:none}}
.ac-panel iframe{display:block;border:none;position:absolute;inset:0;width:100%;height:100%}
.ac-panel .load-map{display:grid;place-content:center;gap:16px;text-align:center;position:absolute;inset:0;font:14px system-ui}
.ac-panel .load-map button{min-height:44px;background:#1961d6;color:white;padding:8px 16px;border-radius:18px}
.ac-panel.ready .load-map{display:none}
.ac-panel:not(.ready) iframe{visibility:hidden}
.ui .ac-dock:has([aria-expanded=true]) button.d-apps[aria-expanded=false],
.ui .ac-dock:has([aria-expanded=true]) button.d-apps[aria-expanded=false] small{background:transparent;color:var(--a)}
.ui .dock.ac-dock button[data-app][aria-expanded=true]{
  color:var(--a);background:var(--tint);box-shadow:inset 0 -2px var(--a)
}
.ui .dock.ac-dock button[data-app][aria-expanded=true] small{background:transparent;color:inherit}
.ui.academy .dock.ac-dock{--bg:#fff;--card:#fff;--ink:#1d3049;--soft:#5a6f91;--a:#155ed8;--tint:#eaf2ff;--edge:#d9e5f5;color-scheme:light;box-shadow:0 4px 17px #20407916}
.ui .dock-row .dock.ac-dock{display:flex;align-items:center;gap:3px;padding:5px 7px;border-radius:17px;background:var(--card);overflow:hidden;min-width:0}
.ui .dock.ac-dock button{position:relative;min-width:44px;min-height:46px;gap:6px;padding:2px 6px;border-radius:12px;justify-content:center;align-items:center}
.ui .dock.ac-dock .d-hero .face{width:clamp(30px,calc(34px * var(--pc,1)),48px);height:clamp(30px,calc(34px * var(--pc,1)),48px);background:var(--a);color:var(--card);box-shadow:0 0 0 2px var(--tint)}
.ui .dock.ac-dock .d-date{gap:0;padding-inline:9px}
.ui .dock.ac-dock .d-date b{font:700 calc(17px * var(--text-scale,1))/1.22 system-ui;color:var(--a)}
.ui .dock.ac-dock .d-place{flex:1;min-width:0;justify-content:flex-start;padding-inline:8px;gap:6px;overflow:hidden}
.ui .dock.ac-dock .d-place span{min-width:0}
.ui .dock.ac-dock .d-place svg{width:17px;height:17px}
.ui .dock.ac-dock .d-place small{font-size:calc(11px * var(--text-scale,1))}
.ui .dock.ac-dock .d-place b{font-size:calc(14px * var(--text-scale,1))}
.ui .dock.ac-dock .d-tool{width:48px;gap:2px;padding:2px 0}
.ui .dock.ac-dock .d-mail,.ui .dock.ac-dock .d-mail small{color:var(--a)}
.ui .dock.ac-dock .d-mail em{position:absolute;right:2px;top:0;min-width:15px;font:700 10px/15px system-ui;letter-spacing:0;color:#fff;background:#d92d4d;border-radius:10px;padding:0 2px}
.ui .dock.ac-dock button.d-apps,.ui .dock.ac-dock button.d-apps:is(:hover,:focus-visible),.ui .dock.ac-dock button.d-apps small{background:var(--a);color:var(--card)}
.ui .dock.ac-dock button.d-apps svg{color:inherit;stroke:currentColor}
.ui .dock.ac-dock .d-tool.d-apps:hover{filter:brightness(1.1)}
.ui .dock.ac-dock .d-tool.d-apps:focus-visible{outline-color:currentColor}
@container(max-width:600px){
 .ui .dock-row .dock.ac-dock{gap:1px;padding:4px}
 .ui .dock.ac-dock .d-hero{padding:0;width:44px}
 .ui .dock.ac-dock .d-hero b{display:none}
 .ui .dock.ac-dock .d-hero .face{width:32px;height:32px}
 .ui .dock.ac-dock .d-date{padding-inline:3px}
 .ui .dock.ac-dock .d-date b{font-size:15px}
 .ui .dock.ac-dock .d-place{padding-inline:5px;gap:4px}
 .ui .dock.ac-dock .d-place b{font-size:13px}
 .ui .dock.ac-dock .d-tool{width:44px;font-size:12px}
}
@container(max-width:325px){
 .ui .dock.ac-dock .d-place{padding-inline:4px}
 .ui .dock.ac-dock .d-place svg{display:none}
 .ui .dock.ac-dock:has(.d-return) .d-hero{display:none}
}
@container(max-width:252px){
 .ui .dock.ac-dock .d-hero{display:none}
 .ui .dock-row .dock.ac-dock:has(.d-return){flex-wrap:wrap}
 .ui .dock.ac-dock:has(.d-return) .d-place{flex-basis:60%}
}
.ui .dock-row{&{
  --ink:#102e55;--muted:#435f83;--accent:#095fc7;--glass:#f6fbffed;--rule:#b5cfe3;--soft:#deedff;
  --shade:#042658;--edge:#d9f4ff;--rim:#1d3a59;--outside:#cce3f4;--lit:#eefaff;--shine:#fff;
  --curve:1.65em;--ui:"Segoe UI","Microsoft YaHei","PingFang SC",sans-serif;
  --head:var(--ui);--digits:"Segoe UI",sans-serif;
}
&[data-skin="1"]{
  --ink:#562d3b;--muted:#80505a;--accent:#a53553;--glass:#fff8ecf5;--rule:#d9b291;--soft:#f9e4d9;
  --shade:#45182e;--edge:#ffddac;--rim:#693443;--outside:#e7c9bd;--lit:#fff0d8;--shine:#fff8e6;
  --head:"Noto Serif SC","STSong","SimSun",serif;--digits:"Baskerville Old Face",Georgia,serif;--curve:1.2em;
}
&[data-skin="2"]{
  --ink:#fff2d6;--muted:#e3d4f4;--accent:#ffdc96;--glass:#211938f2;--rule:#96734e;--soft:#402d58;
  --shade:#0c0620;--edge:#edcb89;--rim:#292042;--outside:#16112b;--lit:#654e8d;--shine:#ffebb9;
  --head:"Noto Serif SC","STSong","SimSun",serif;--digits:"Garamond",Georgia,serif;--curve:.8em;
}
&[data-skin="3"]{
  --ink:#f3f6ff;--muted:#bdc7d7;--accent:#ff6971;--glass:#111a26f5;--rule:#49576d;--soft:#2d3142;
  --shade:#010719;--edge:#586780;--rim:#070d16;--outside:#0a0f1a;--lit:#414b60;--shine:#fff;
  --curve:.27em;--digits:Consolas,monospace;
}

&{--paper:#f7fbff;--dock:#e7f2ff;--hero:#087ac8;--border:#ccdff3;--radius:20px;}
&[data-skin="1"]{--paper:#fff9ef;--dock:#ffefdf;--border:#e7ba8a;--radius:16px}
&[data-skin="2"]{--paper:#221a37;--dock:#19132e;--border:#92754d;--radius:14px}
&[data-skin="3"]{--paper:#151d29;--dock:#0d1621;--border:#424e62;--radius:7px}
}
.ui .dock-row{
#rail711{position:absolute;left:var(--inset);right:var(--inset);bottom:var(--inset);height:var(--rail);display:grid;align-items:center;
  grid-template-columns:minmax(110px,1.1fr) minmax(77px,.85fr) minmax(149px,2fr) repeat(3,minmax(54px,.64fr));gap:5px;padding:5px 8px;
  background:linear-gradient(115deg,#f8fcfff0,#e9f4ffca 48%,#d9edffb8);border:1px solid #ebf9ff;
  border-radius:max(5px,calc(var(--radius) - 3px));box-shadow:0 3px 12px #04071042,inset 0 1px #fff6;backdrop-filter:blur(15px)}
&[data-skin="1"] #rail711{background:linear-gradient(117deg,#fffaf0eb,#ffedddc9);border-color:#e9b17e;box-shadow:0 3px 12px #2c0f2236,inset 0 0 0 2px #fff7ed,inset 0 0 0 3px #d29c645e}
&[data-skin="2"] #rail711{background:linear-gradient(115deg, #282039d6,#151529d6 65%,#221d35d6);border-color:#e6c38a68;box-shadow:0 3px 13px #08041469,inset 0 1px #fff1}
&[data-skin="3"] #rail711{background:linear-gradient(105deg,#1d2736d6,#0d1622cb);border-color:#657489;box-shadow:inset 3px 0 #ff5664,0 3px 12px #07111e55}
#rail711 button{height:100%;position:relative;min-width:0;color:var(--accent);border-radius:min(11px,var(--radius));flex-direction:column;gap:2px;line-height:1.26;font-size:12px;font-weight:600}
#rail711 button:nth-child(1),#rail711 button:nth-child(3){flex-direction:row;gap:12px;text-align:left}
#rail711 button:nth-child(3){justify-content:flex-start;padding:0 12px;gap:7px}
#rail711 b{display:block;white-space:nowrap;font:700 15px/1.3 var(--head);color:var(--ink)}
#rail711 small{display:block;font:500 12px/1.4 var(--ui);color:var(--muted)}
#rail711 .who small{margin-top:1px;color:var(--accent);font-weight:700;letter-spacing:.045em}
#rail711 button:nth-child(2) b{font:650 18px/1.16 var(--ui);letter-spacing:-.025em;color:currentColor;font-variant-numeric:tabular-nums}
#rail711 button:nth-child(2):before,#rail711 button:nth-child(2):after{content:"";position:absolute;background:var(--rule);top:18%;bottom:18%;width:1px;left:-3px;opacity:.7}
#rail711 button:nth-child(2):after{left:auto;right:-3px}
#rail711 button>svg{width:22px;height:22px}
#rail711 button:nth-child(3)>svg{width:18px}
#rail711 em{font-size:10px;top:0;right:calc(50% - 23px);border-color:var(--paper);border-width:1.5px;line-height:1.48}
#rail711 button[aria-expanded=false]:hover{background:var(--soft)}
#rail711 button[aria-expanded=true]{background:var(--accent);color:var(--paper);box-shadow:inset 0 1px #fff3,0 2px 4px #07183220}
#rail711 button[aria-expanded=true] :is(b,small){color:inherit}
&[data-skin="0"] #rail711 button[aria-expanded=true]{background:linear-gradient(#1987fb,#0756cf)}
&[data-skin="1"] #rail711 button[aria-expanded=true]{background:linear-gradient(#b44965,#932345);box-shadow:inset 0 0 0 1px #8a2e40,inset 0 0 0 2px #deb280}
&[data-skin="2"] #rail711 button[aria-expanded=true]{background:linear-gradient(#ffedc5,#e4b574);color:#271b40}
&[data-skin="3"] #rail711 button[aria-expanded=true]{color:#ffe7e7;background:#522332;box-shadow:inset 0 -3px #ff5367,inset 0 0 0 1px #e44c5e}
@container (max-width:580px){
#rail711{grid-template-columns:44px 55px minmax(80px,1fr) repeat(3,minmax(44px,13%));padding:4px 5px;gap:2px}
#rail711 .avatar{width:30px;height:30px}
#rail711 .who{display:none}
#rail711 button{font-size:11px;gap:2px}
#rail711 button>svg{width:20px;height:20px}
#rail711 button:nth-child(3){padding:0;justify-content:center;gap:2px}
#rail711 button:nth-child(3)>svg{width:13px}
#rail711 button:nth-child(2) b{font-size:15px}
#rail711 button:nth-child(2):before{display:none}
#rail711 b{font-size:12px}
#rail711 small{font-size:11px}
#rail711 em{right:calc(50% - 20px);top:-1px}
}
@container (max-width:361px){
  #rail711 button:nth-child(3)>svg{display:none}
  #rail711{grid-template-columns:43px 48px minmax(72px,1fr) repeat(3,43px);gap:1px;padding-inline:4px}
  #rail711 .avatar{width:27px;height:27px}
  #rail711 button:nth-child(3) b{font-size:11px;letter-spacing:0}
  #rail711 em{font-size:9px;right:0}
}
}
/* The bar is in normal flow before #send_form. Only the drawer overlays the story. */
:host{
  /* Match the full #send_form column. Keep the inset on #rail711 only. */
  overflow:visible;flex:none;box-sizing:border-box;margin:4px 0 8px;
  width:100%;max-width:100%
}
.ui{
  --inset:10px;--rail:64px;--bar:calc(var(--rail) + 2 * var(--inset));
  --curve711:24px;--rim711:#d9f4ff99;--scene:var(--desk-art);
  --landscape:linear-gradient(#07122560,transparent 22%,transparent 70%,#111a354f),var(--scene);
  --height711:min(68dvh,73cqw);
  --art-ratio:calc(1200 / 720);--art-focus:.38;
  --art-height:max(var(--height711),calc(100cqw / var(--art-ratio)));
  --art-size:100% var(--height711),calc(var(--art-height) * var(--art-ratio)) var(--art-height);
  --crop-y:calc((var(--height711) - var(--art-height)) * var(--art-focus))
}
.ui.tokiwadai{--curve711:20px;--rim711:#ffddacb0}
.ui.arcana{--curve711:18px;--rim711:#edcb89b0}
.ui.dark{--curve711:11px;--rim711:#93a8bd96}
.ui .dock-row{
  position:relative;height:var(--bar);isolation:isolate;border-radius:var(--curve711);
  background-image:var(--landscape);background-position:center bottom,center calc(var(--bar) - var(--height711) + var(--crop-y));background-size:var(--art-size);background-repeat:no-repeat;
  box-shadow:0 0 0 1px var(--rim711),inset 0 0 0 2px #0003,inset 0 0 0 3px #ffffff2e,0 3px 11px #090e1b5c
}
.ui:has(.ac-panel) .dock-row{
  border-top-left-radius:0;border-top-right-radius:0;
  box-shadow:1px 1px var(--rim711),-1px 1px var(--rim711),inset 0 -2px #0003,inset 0 -3px #ffffff2e,0 4px 10px #090e1b40
}
.ui .ac-panel#mju-drawer,.ui .ac-panel.ac-leaving{
  bottom:100%;left:0;right:0;padding:0;border:none;animation:none;
  border-radius:var(--curve711) var(--curve711) 0 0;
  background-image:var(--landscape);background-position:center top,center var(--crop-y);background-size:var(--art-size);background-repeat:no-repeat;
  box-shadow:1px -1px var(--rim711),-1px -1px var(--rim711),inset 0 2px #0003,inset 0 3px #ffffff2e,0 -6px 18px #07132922;
  --pad711:var(--inset)
}
.ui .ac-panel>iframe,.ui .ac-panel>.jump-dialog{
  position:absolute;inset:var(--pad711) var(--pad711) 0;width:calc(100% - 2 * var(--pad711));height:calc(100% - var(--pad711));
  border-radius:calc(var(--curve711) - 4px);background:var(--card);margin:0
}
/* Grow each side inset from 7 to 10 over the first 12 desktop pixels.
   580 outside = 566 inside. Keep the inner width increasing at the cutover. */
.ui .ac-panel>iframe{
  --side711:clamp(7px,calc(7px + (100% - 580px) / 4),10px);
  left:var(--side711);right:var(--side711);width:calc(100% - 2 * var(--side711))
}
.ui.dark .ac-panel>:is(iframe,.jump-dialog){border-radius:6px}
.ui .dock-row #rail711{width:auto;min-height:0;margin:0;animation:none;box-sizing:border-box;backdrop-filter:blur(16px) saturate(135%)}
.ui .dock-row #rail711 button{display:flex;align-items:center;justify-content:center;min-height:0;width:auto;margin:0;transition:none;animation:none;scale:none;padding-block:0}
.ui .dock-row #rail711 button:not([aria-expanded=true]){background:transparent;color:var(--accent);box-shadow:none}
.ui .dock-row #rail711 button:is(:hover,:focus-visible):not([aria-expanded=true]){background:var(--soft)}
.ui .dock-row #rail711 button span:not(.face){min-width:0;display:block}
.ui .dock-row #rail711 :is(b,small){text-overflow:ellipsis;white-space:nowrap;overflow:hidden}
.ui .dock-row #rail711 button>svg{fill:none;stroke:currentColor;stroke-width:1.75;flex:none}
.ui .dock-row #rail711 .d-hero .face{box-shadow:0 0 0 1px var(--paper),0 0 0 2px var(--accent);flex:none}
.ui .dock-row #rail711 button.d-tool small{color:inherit;background:transparent;letter-spacing:.02em}
.ui .dock-row #rail711 .d-mail em{animation:none;right:calc(50% - 21px)}
.ui .dock-row #rail711 button[aria-expanded=true] :is(b,small){color:inherit}
@container(max-width:580px){
 .ui{--inset:7px;--rail:54px;--scene:var(--phone-art);--art-ratio:calc(420 / 850);--art-focus:.27;--height711:min(78dvh,199cqw)}
 .ui .dock-row #rail711 button{padding-inline:0}
 .ui .dock-row #rail711 .d-hero .face{width:30px;height:30px}
 .ui .dock-row #rail711 .d-hero .who{display:none!important}
 .ui .dock-row #rail711 .d-place{gap:2px}
 .ui .dock-row #rail711 .d-mail em{right:1px}
}
@container(max-width:355px){
 .ui .dock-row #rail711{grid-template-columns:43px 46px minmax(0,1fr) repeat(3,43px);padding-inline:2px}
 .ui .dock-row #rail711 .d-place svg{display:none}
}
@container(max-width:283px){
 .ui .dock-row #rail711{grid-template-columns:44px minmax(0,1fr) repeat(3,35px)}
 .ui .dock-row #rail711 .d-hero{display:none}
}

.ui .dock-row #rail711 .d-hero{max-width:100%;overflow:visible}
.ui .dock-row #rail711 .face img{width:100%;height:100%;object-fit:cover}
.ui .dock-row #rail711 .d-place>svg{height:auto;aspect-ratio:1}
.ui .dock-row #rail711 .d-date{padding-inline:2px}
.ui .dock-row #rail711 :is(.d-date,.d-tool){text-align:center}
.ui .dock-row #rail711 .d-place{min-width:0}
.ui .dock-row #rail711 .d-hero b{display:block}
.ui .dock-row #rail711 .d-hero .who{overflow:hidden;text-align:left}
.ui .dock-row #rail711 .d-hero .who small{color:inherit}
.ui .dock-row #rail711 .d-tool{padding-inline:0}
.ui .dock-row #rail711 .face{display:grid;place-items:center;overflow:hidden}
.ui.dark .dock-row #rail711 .face{border-radius:12%}
.ui .dock-row #rail711 .d-place span{text-align:left}
@container(max-width:580px){.ui .dock-row #rail711 button.d-hero{gap:0}}
@container(max-width:310px){.ui .dock-row #rail711 .d-hero .face{width:26px;height:26px}}

.slot711{height:84px}
@container(max-width:580px){.slot711{height:68px}}
.ui[popover]{
  position:fixed;inset:var(--top711) auto auto var(--left711);width:var(--width711);height:auto;
  overflow:visible;margin:0;padding:0;border:none;background:none;color:var(--ink);max-width:none;max-height:none
}
.ui[popover]::backdrop{background:none;pointer-events:none}
.ui .dock-row #rail711 .d-hero .face{background:linear-gradient(140deg,var(--accent),color-mix(in srgb,var(--accent) 58%,var(--shade)));color:var(--paper);border-radius:50%;border:1px solid var(--paper);text-shadow:0 1px 2px #0002}
.ui.dark .dock-row #rail711 .d-hero .face{border-radius:22%}
.ui .dock-row #rail711 .d-hero{padding-inline:2px;gap:8px}
.ui .dock-row #rail711 button.d-hero[aria-expanded=true]{border-radius:min(14px,var(--radius))}
@container(min-width:580px){
 .ui .dock-row #rail711{grid-template-columns:minmax(122px,1.35fr) minmax(75px,.9fr) minmax(140px,2.1fr) repeat(3,minmax(48px,.64fr))}
 .ui .dock-row #rail711 .d-hero b{font-size:14px}
}
@container(max-width:580px){
 .ui .dock-row #rail711 .d-hero{padding:0;gap:0}
 .ui .dock-row #rail711 .d-hero[aria-expanded=true]{background:none;box-shadow:inset 0 0 0 1px var(--accent)}
}


@container (min-width:581px){
  .ui .dock-row #rail711{
    grid-template-columns:minmax(123px,1.35fr) minmax(80px,.9fr) minmax(135px,1.82fr) repeat(3,minmax(60px,.72fr));
    gap:clamp(4px,calc((100cqw - 558px) / 5),7px);padding:6px 9px
  }
  .ui .dock-row #rail711 .d-hero{gap:10px}
  .ui .dock-row #rail711 .d-hero b,.ui .dock-row #rail711 .d-place b{font:600 14px/1.45 var(--ui)}
  .ui .dock-row #rail711 .d-place{justify-content:flex-start;gap:9px;padding-left:13px}
  .ui .dock-row #rail711 button>svg{color:inherit}
  .ui .dock-row #rail711 button[aria-expanded=true] svg{color:inherit;stroke:currentColor}
  .ui .dock-row #rail711 button.d-tool{gap:3px}
  .ui .dock-row #rail711 button .face{height:37px;width:37px}
  .ui .dock-row #rail711 button.d-tool small{font-size:12px}
  .ui .dock-row #rail711 button:nth-child(2):after,.ui .dock-row #rail711 button:nth-child(2):before{opacity:.35}
  .ui.arcana .dock-row #rail711 button[aria-expanded=true]{background:linear-gradient(120deg,#fae1b0,#ecc791);color:#2b2035;box-shadow:none}
  .ui.arcana .dock-row #rail711 button.d-hero .face{background:linear-gradient(145deg,#705986,#34254b);color:#ffdfae;border-color:#f3c69188;box-shadow:0 0 0 2px #a48b782b}
  .ui.arcana .dock-row #rail711 .d-tool:not([aria-expanded=true]) small{color:#f1e8fb}
}
/* The wallpaper remains visible until the document has produced its first frame. */
.ui .ac-panel.flow711.ready>iframe{animation:enter711 .16s ease-out both}
@keyframes enter711{from{opacity:0}to{opacity:1}}
.ui .dock-row #rail711 .who .ability711{display:none}
@container (min-width:650px){
 .ui .dock-row #rail711{grid-template-columns:minmax(158px,1.65fr) minmax(78px,.8fr) minmax(144px,2fr) repeat(3,minmax(56px,.6fr))}
 .ui .dock-row #rail711 .who:has(.ability711) small:not(.ability711){display:none}
 .ui .dock-row #rail711 .who .ability711{display:block;letter-spacing:0}
}
@container (max-width:580px){
 .ui .dock-row #rail711{grid-template-columns:46px 56px minmax(0,1fr) 50px;gap:3px;padding-inline:5px}
 .ui .dock-row #rail711:has(.d-return){grid-template-columns:44px 50px minmax(0,1fr) 44px 44px}
 .ui .dock-row #rail711 :is(.d-jump,.d-mail){display:none}
 .ui .dock-row #rail711 .d-place b{font-size:13px}
 .ui .dock-row #rail711 .d-place span{overflow:hidden}
}
@container (min-width:430px) and (max-width:580px){
 .ui .dock-row #rail711:not(:has(.d-return)){grid-template-columns:114px 64px minmax(0,1fr) 54px}
 .ui .dock-row #rail711:not(:has(.d-return)) .d-hero .who{display:block!important;margin-left:7px}
}
.ui .dock-row #rail711 button.d-date .clock711{width:100%;min-width:0}
.ui .dock-row #rail711 button.d-date :is(.chapter711,.date711,i),
.ui .dock-row #rail711 .compact711{display:none;font-style:normal}
@container(min-width:581px){
 .ui .dock-row #rail711{grid-template-columns:minmax(120px,1.35fr) 110px minmax(130px,2fr) repeat(3,minmax(47px,.6fr))}
 .ui .dock-row #rail711 button.d-date{flex-direction:row;gap:0}
 .ui .dock-row #rail711 button.d-date .shortDate711{display:none}
 .ui .dock-row #rail711 button.d-date .date711{display:block;margin-top:2px;font-variant-numeric:tabular-nums}
 .ui .dock-row #rail711 button.d-date .clock711 i{display:inline;margin-left:7px;font:600 12px var(--ui);letter-spacing:0}
 .ui .dock-row #rail711 .d-place span{overflow:hidden}
 .ui .dock-row #rail711 .compact711{display:inline}
}
@container(min-width:680px){
 .ui .dock-row #rail711:has(.chapter711){grid-template-columns:minmax(135px,1.35fr) minmax(218px,2.2fr) minmax(130px,1.65fr) repeat(3,minmax(45px,.55fr));gap:clamp(3px,calc((100cqw - 665px)/5),7px);padding-inline:7px}
 .ui .dock-row #rail711 button.d-date:has(.chapter711) .clock711{flex:0 0 105px}
 .ui .dock-row #rail711 button.d-date .chapter711{display:block;flex:1;text-align:left;padding-inline:10px 6px;border-left:1px solid color-mix(in srgb,currentColor 20%,transparent)}
 .ui .dock-row #rail711 button.d-date .chapter711 b{font:600 14px/1.45 var(--ui);letter-spacing:0}
 .ui .dock-row #rail711 .compact711{display:none}
}
.ui .dock-row #rail711 .district711{font-style:normal}
@container (min-width:581px) and (max-width:679.99px){
 .ui .dock-row #rail711 .district711{display:none}
}
.ui .ac-panel>.jump-dialog{
  &{
  --ink:#102e55;--muted:#435f83;--accent:#095fc7;--glass:#f6fbffed;--rule:#b5cfe3;--soft:#deedff;
  --shade:#042658;--edge:#d9f4ff;--rim:#1d3a59;--outside:#cce3f4;--lit:#eefaff;--shine:#fff;
  --curve:1.65em;--ui:"Segoe UI","Microsoft YaHei","PingFang SC",sans-serif;
  --head:var(--ui);--digits:"Segoe UI",sans-serif;
}
&[data-skin="1"]{
  --ink:#562d3b;--muted:#80505a;--accent:#a53553;--glass:#fff8ecf5;--rule:#d9b291;--soft:#f9e4d9;
  --shade:#45182e;--edge:#ffddac;--rim:#693443;--outside:#e7c9bd;--lit:#fff0d8;--shine:#fff8e6;
  --head:"Noto Serif SC","STSong","SimSun",serif;--digits:"Baskerville Old Face",Georgia,serif;--curve:1.2em;
}
&[data-skin="2"]{
  --ink:#fff2d6;--muted:#e3d4f4;--accent:#ffdc96;--glass:#211938f2;--rule:#96734e;--soft:#402d58;
  --shade:#0c0620;--edge:#edcb89;--rim:#292042;--outside:#16112b;--lit:#654e8d;--shine:#ffebb9;
  --head:"Noto Serif SC","STSong","SimSun",serif;--digits:"Garamond",Georgia,serif;--curve:.8em;
}
&[data-skin="3"]{
  --ink:#f3f6ff;--muted:#bdc7d7;--accent:#ff6971;--glass:#111a26f5;--rule:#49576d;--soft:#2d3142;
  --shade:#010719;--edge:#586780;--rim:#070d16;--outside:#0a0f1a;--lit:#414b60;--shine:#fff;
  --curve:.27em;--digits:Consolas,monospace;
}

&{--paper:#f7fbff;--dock:#e7f2ff;--hero:#087ac8;--border:#ccdff3;--radius:20px;}
&[data-skin="1"]{--paper:#fff9ef;--dock:#ffefdf;--border:#e7ba8a;--radius:16px}
&[data-skin="2"]{--paper:#221a37;--dock:#19132e;--border:#92754d;--radius:14px}
&[data-skin="3"]{--paper:#151d29;--dock:#0d1621;--border:#424e62;--radius:7px}

  &{--a:var(--accent);--bg:var(--paper);--card:var(--glass);--edge:var(--border);--tint:var(--soft);
    color:var(--ink);background:var(--paper);white-space:normal;overflow-wrap:anywhere;font:14px/1.5 var(--ui);box-shadow:inset 0 0 0 1px var(--border)}
  & .j-head{padding:2px 6px;background:var(--glass)}
  & .j-head h2,& h3{font:700 17px var(--head);color:var(--ink)}
  & .j-head button{background:none}
  & .j-body{background:linear-gradient(125deg,var(--paper),var(--soft));gap:16px;padding:14px;grid-template-columns:minmax(0,1fr);scrollbar-width:thin}
  & .j-now,& .j-quick{display:flex;justify-content:center;gap:12px;align-items:center;border-radius:var(--radius);border:1px solid var(--border);background:var(--glass);padding:10px}
  & .j-now svg{width:76px;height:76px;color:var(--accent)}
  & .j-now strong{display:block;font:650 36px/1.15 var(--digits);color:var(--ink)}
  & small,& label,& .j-note,& .j-preview,& .j-sub{color:var(--muted);font-size:12px}
  & .j-quick{margin:13px 0;padding:2px;gap:3px;border-radius:min(var(--radius),10px)}
  & .j-quick button{flex:1;min-height:36px;border:0;font-size:13px;background:none;color:var(--muted);border-radius:min(var(--radius),8px)}
  & .j-quick button[aria-pressed=true],& .j-quick button:hover{background:var(--soft);color:var(--accent)}
  & .j-grid,& .j-ref{display:grid;grid-template-columns:minmax(0,1.24fr) minmax(0,1fr);gap:8px}
  & .j-ref{margin:10px 0 0}
  & .j-ref label:has(+[hidden]){grid-column:1/-1}
  & input,& select{width:100%;background:var(--glass);border-radius:min(var(--radius),9px);border:1px solid var(--border);padding:5px;min-height:40px;color:var(--ink);font-size:13px}
  & .j-destination{padding-left:13px;border-left:3px solid var(--accent);font:700 22px var(--head);color:var(--accent)}
  & .j-destination small{display:block;font:12px var(--ui);margin-top:4px}
  & h3{margin:14px 0 8px;font-size:15px}
  & .j-preview{padding:0;border:none;background:none}
  & .j-metric{color:var(--muted);background:var(--glass);border-radius:min(var(--radius),10px)}
  & .j-metric span,& .j-chapters{color:var(--muted)}
  & .j-actions button{color:var(--accent);background:var(--soft)}
  & .j-actions [data-j-confirm]{background:var(--accent);color:var(--paper)}
  & .j-blocked p{line-height:1.8;color:var(--muted);white-space:normal;overflow-wrap:anywhere;margin:0}
  & .j-blocked{min-width:0;padding:2px 3px}
  @container(min-width:590px){
    & .j-body{grid-template-columns:1.08fr 1fr;align-content:safe center;align-items:center;gap:24px;padding:14px 20px}
  }
}
.ui .ac-panel>.jump-dialog:is([data-skin="0"],[data-skin="1"]){color-scheme:light}
.ui .ac-panel>.jump-dialog:is([data-skin="2"],[data-skin="3"]){color-scheme:dark}
.ui .ac-panel>.jump-dialog .j-result h3{padding:0;border:none}
@container(min-width:590px){
  .ui .ac-panel>.jump-dialog .j-body{padding-block:9px}
  .ui .ac-panel>.jump-dialog .j-now{padding-block:5px}
  .ui .ac-panel>.jump-dialog .j-quick{margin:8px 0}
  .ui .ac-panel>.jump-dialog .j-ref{margin-top:6px}
  .ui .ac-panel>.jump-dialog label{gap:3px}
  .ui .ac-panel>.jump-dialog :is(input,select){min-height:36px;height:36px}
}

.ui .ac-panel>.jump-dialog[data-skin="2"]{--paper:#19182e;--soft:#332a4d;--glass:#292540;--border:#544a69;--accent:#f4d79f;--muted:#c2bcd6}
.ui .ac-panel>.jump-dialog .paused711{
  align-content:safe center;
  & .j-blocked>svg{color:var(--accent);display:block}
  & .j-blocked h3{font-size:19px;line-height:1.4;margin:10px 0 8px}
  & .j-blocked small{display:block;line-height:1.7;margin:6px 0 16px}
  & .j-blocked button{min-height:38px;min-width:106px;border-radius:min(12px,var(--radius));color:var(--paper);background:var(--accent);font-weight:600}
  & .j-now svg{flex:none}
}
@container(min-width:590px){
  .ui .ac-panel>.jump-dialog .paused711{
    grid-template-columns:minmax(0,.92fr) minmax(0,1fr);padding:16px 6%;gap:8%;
    & .j-now{flex-direction:column;gap:16px;text-align:center;padding:12px 0;border-radius:0;border:0;border-right:1px solid var(--edge);background:none}
    & .j-now svg{width:150px;height:150px;filter:drop-shadow(0 3px 14px color-mix(in srgb,var(--accent) 30%,transparent))}
    & .j-now strong{font-size:44px}
    & .j-now small{font-size:14px;letter-spacing:.04em}
    & .j-blocked p{font-size:15px}
    & .j-blocked small{font-size:13px;margin-bottom:22px}
  }
}

/* The host and the iframe use the same header metrics. */
.ui .ac-panel>.jump-dialog .j-head{
  --title-surface:var(--glass);--title-line:var(--border);--title-color:var(--ink);--title-font:var(--head);
  /* One title rail for the isolated app and the host's jump panel. */
&{
  box-sizing:border-box;display:flex;align-items:center;justify-content:flex-start;gap:4px;
  height:48px;max-height:48px;min-height:48px;flex:0 0 48px;
  margin:0;padding:2px 6px;border:0;border-radius:0;overflow:hidden;
  color:var(--title-color);background:var(--title-surface);
  box-shadow:inset 0 -1px var(--title-line)
}
&>h2{
  flex:1;min-width:0;margin:0;padding:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;
  font:700 17px/1.4 var(--title-font);letter-spacing:.04em;color:inherit;text-align:left
}
&>button:first-child,&>button:is([data-act=coAdd],[data-act=mSettings],[data-act=observe]){
  display:inline-flex;align-items:center;justify-content:center;gap:0;
  box-sizing:border-box;flex:0 0 44px;min-width:44px;width:44px;min-height:44px;height:44px;
  margin:0;padding:0;background:none;border:0;box-shadow:none;border-radius:12px;color:var(--accent)
}
&>button:first-child svg,&>button:is([data-act=coAdd],[data-act=mSettings],[data-act=observe]) svg{width:21px;height:21px;stroke-width:1.8;flex:none}
&>button:first-child:is(:hover,:focus-visible),&>button:is([data-act=coAdd],[data-act=mSettings],[data-act=observe]):is(:hover,:focus-visible){background:var(--soft)}

}
.ui .ac-panel>.jump-dialog[data-skin="2"]{--ink:#fbf5ed;--soft:#3c3455}
.ui .ac-panel>.jump-dialog :is(input,select){border-radius:min(14px,var(--radius));font-size:14px}
.ui .ac-panel>.jump-dialog .j-blocked>svg{height:24px;width:24px}

.ui .ac-panel>.jump-dialog{--jump-gutter:max(14px,calc((100% - 880px)/2))}
.ui .ac-panel>.jump-dialog>.j-sub{padding-inline:var(--jump-gutter)}
.ui .ac-panel>.jump-dialog .j-result>.j-actions{
  position:static;margin:16px 0 0;padding:0;border:0;background:none;gap:12px
}
.ui .ac-panel>.jump-dialog .j-actions [data-j-close]{flex:0 0 30%}
@container(min-width:920px){
  .ui .ac-panel>.jump-dialog>.j-body{padding-inline:max(20px,var(--jump-gutter))}
}
@container(min-width:860px){
  .ui #mju-story .readout{padding-inline:calc((100% - 820px)/2)}
}
`;sh.append(styleNode);
let lastScreen=null,lastDockKey='';
function updateNav(nav,selected){
 if(!nav)return;
 const index=labels.indexOf(selected);
 nav.style.setProperty('--tab-count',labels.length);
 if(index>=0)nav.style.setProperty('--tab-index',index);
 nav.style.setProperty('--tab-visible',index>=0?'1':'0');
 for(const button of nav.querySelectorAll('[data-tab]'))button.setAttribute('aria-pressed',String(button.dataset.tab===selected));
}
function paint(s,v){
 sh.querySelectorAll('.theme-out').forEach(el=>el.remove());
 const old=lastScreen,previous=sh.querySelector('.ui:not(.theme-out)'),oldDock=previous?.querySelector('.dock-row');
 previous?.querySelectorAll('.readout.outgoing,.story-body.outgoing,.title-out').forEach(el=>el.remove());
 let oldPanel=previous?.querySelector('.panel');
 // A reopened panel is never reused while its close transition is pending.
 if(oldPanel?.classList.contains('closing')&&page){oldPanel.remove();oldPanel=null}
 const oldBox=oldPanel?.querySelector('.readout');
 const fresh=D.createElement('template');fresh.innerHTML=layout(s,v);
 const incoming=fresh.content.querySelector('.readout'),newDock=fresh.content.querySelector('.dock-row'),newPanel=fresh.content.querySelector('.panel');
 const dockKey=JSON.stringify([theme,prefs.font,prefs.scale,prefs.portraitScale,prefs.playerPortraitScale,newDock?.querySelector('.dock')?.innerHTML.replace(/aria-expanded="(?:true|false)"/,'aria-expanded=""')]);
 const stable=!!(old&&previous&&oldDock&&newDock&&lastDockKey===dockKey);
 const motion=!W.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const ease='cubic-bezier(.22,.8,.25,1)';
 const panelHidden={opacity:0},panelShown={opacity:1};
 const animate=(el,frames,ms,fill='none')=>motion&&el?.animate?el.animate(frames,{duration:ms,easing:ease,fill}):null;
 const discard=(el,animation)=>{if(!animation){el.remove();return}animation.onfinish=animation.oncancel=()=>el.remove()};
 const slide=el=>animate(el,[panelHidden,panelShown],180);
 const slideOut=(el,dir,from)=>{
   const opacity=from?.opacity??W.getComputedStyle(el).opacity;
   el.getAnimations().forEach(a=>a.cancel());
   discard(el,animate(el,[{opacity},panelHidden],180,'forwards'));
 };
 const themeChanged=!!(old&&previous&&old.theme!==theme&&old.page===page);
 lastScreen={page,view,theme};lastDockKey=dockKey;
 if(themeChanged&&motion&&previous.animate){
  // Retain a frozen old palette above the new one, with no duplicate active controls.
  const oldScroll=oldBox?.scrollTop||0;
  sh.replaceChildren(styleNode,fresh.content);updateNav(sh.querySelector('nav'),page);applyStyle();
  previous.classList.add('theme-out');previous.inert=true;previous.setAttribute('aria-hidden','true');
  sh.append(previous);const frozen=previous.querySelector('.readout');if(frozen)frozen.scrollTop=oldScroll;
  discard(previous,animate(previous,[{opacity:1},{opacity:0}],280,'forwards'));
  return;
 }
 // Keep the outer panel and plot menu mounted. Slide only the plot subpage.
 if(stable&&old.page==='剧情'&&page==='剧情'&&old.view!==view&&oldBox&&incoming){
  const menu=oldBox.querySelector('.switch'),stage=oldBox.querySelector('.story-stage'),out=stage?.querySelector('.story-body'),next=incoming.querySelector('.story-body');
  if(menu&&stage&&out&&next){
   const dir=plotViews.indexOf(view)>plotViews.indexOf(old.view)?1:-1;
   menu.style.setProperty('--sub-index',plotViews.indexOf(view));
   for(const button of menu.querySelectorAll('[data-view]'))button.setAttribute('aria-pressed',String(button.dataset.view===view));
   if(motion&&next.animate){const style=W.getComputedStyle(out),from={opacity:style.opacity};out.classList.add('outgoing');out.inert=true;out.setAttribute('aria-hidden','true');out.before(next);slide(next,dir);slideOut(out,dir,from)}else out.replaceWith(next);
   oldBox.scrollTop=0;
   return;
  }
 }
 if(stable){
  oldDock.querySelector('.dock-toggle')?.setAttribute('aria-expanded',newDock.querySelector('.dock-toggle')?.getAttribute('aria-expanded')??'false');
  if(newPanel&&oldPanel&&old.page!==page&&oldBox&&incoming){
   const dir=labels.indexOf(page)>labels.indexOf(old.page)?1:-1;
   // ACADEMY CITY and its slash are fixed; only the suffix rolls vertically.
   const slot=oldPanel.querySelector('.title-slot'),title=slot?.querySelector('.title-word'),nextTitle=newPanel.querySelector('.title-word');
   if(slot&&title&&nextTitle){
    if(motion&&nextTitle.animate){
     const current=W.getComputedStyle(title).opacity;title.getAnimations().forEach(a=>a.cancel());title.classList.add('title-out');title.setAttribute('aria-hidden','true');title.before(nextTitle);
     animate(nextTitle,[panelHidden,panelShown],180);
     discard(title,animate(title,[{opacity:current},panelHidden],180,'forwards'));
    }else title.replaceWith(nextTitle);
   }
   updateNav(oldPanel.querySelector('nav'),page);
   if(motion&&incoming.animate){
    const pos=oldBox.offsetTop,h=oldBox.offsetHeight,top=oldBox.scrollTop;
    const style=W.getComputedStyle(oldBox),from={opacity:style.opacity};oldBox.classList.add('outgoing');oldBox.inert=true;oldBox.setAttribute('aria-hidden','true');
    Object.assign(oldBox.style,{top:pos+'px',height:h+'px',left:'0',right:'0'});
    oldBox.before(incoming);oldBox.scrollTop=top;slide(incoming,dir);slideOut(oldBox,dir,from);
   }else oldBox.replaceWith(incoming);
  }else if(newPanel){
   if(oldPanel&&old.page==='设置'&&page==='设置'&&oldBox&&incoming){
    const a=oldBox.querySelector('.avatar-preview'),b=incoming.querySelector('.avatar-preview');
    const selected=oldBox.querySelector('[data-pref=target]'),freshSelect=incoming.querySelector('[data-pref=target]');
    // A changed avatar alone does not justify rebuilding the native selector and every settings card.
    if(a&&b&&selected&&freshSelect&&oldBox.querySelector('.theme-grid')?.innerHTML===incoming.querySelector('.theme-grid')?.innerHTML&&oldBox.querySelector('.appearance-intro')?.innerHTML===incoming.querySelector('.appearance-intro')?.innerHTML&&[...oldBox.querySelectorAll('[data-pref]:not([data-pref=target])')].every((x,i)=>x.value===[...incoming.querySelectorAll('[data-pref]:not([data-pref=target])')][i]?.value)&&[...selected.options].map(x=>x.value+'\0'+x.text).join('\n')===[...freshSelect.options].map(x=>x.value+'\0'+x.text).join('\n')){
     const oldFace=a.querySelector('.face'),newFace=b.querySelector('.face');if(oldFace.outerHTML!==newFace.outerHTML)oldFace.replaceWith(newFace);
     selected.value=freshSelect.value;const oldNotice=oldBox.querySelector('[role=status]'),newNotice=incoming.querySelector('[role=status]');if(oldNotice&&newNotice)oldNotice.textContent=newNotice.textContent;applyStyle();return;
    }
   }
   if(oldPanel)oldPanel.replaceWith(newPanel);else previous.insertBefore(newPanel,oldDock);
   updateNav(newPanel.querySelector('nav'),page);applyStyle(newPanel);
  }else if(oldPanel&&!oldPanel.classList.contains('closing')){
   oldPanel.classList.add('closing');oldPanel.inert=true;oldPanel.setAttribute('aria-hidden','true');
   // Mirror the opening transition. Start at the current frame if clicked mid-open.
   const current=W.getComputedStyle(oldPanel),from={opacity:current.opacity};
   oldPanel.getAnimations?.().forEach(a=>a.cancel());discard(oldPanel,animate(oldPanel,[from,panelHidden],240,'forwards'));
  }
 }else{sh.replaceChildren(styleNode,fresh.content);updateNav(sh.querySelector('nav'),page);applyStyle()}
 if(page&&!old?.page)animate(sh.querySelector('.panel'),[panelHidden,panelShown],240);
}

let focusInProgress=null;
async function changeChapterFocus(target){
 if(dead||historyMode||focusInProgress)return;
 const api=W.__MJU_EVENT_STATE__,stamp=snapshot?.focusStamp;
 if(!api?.setFocus||!stamp){W.toastr?.warning?.('当前变量尚未就绪，请稍后再试');return;}
 const token={};focusInProgress=token;
 const previousFocus=snapshot?.s?.篇章管理?.焦点篇章;
 try{
  const result=await api.setFocus(target,stamp);
  if(focusInProgress!==token||dead)return;
  if(previousFocus)fold.delete('line'+previousFocus);
  if(result.focus)fold.delete('line'+result.focus);
  W.toastr?.success?.(result.mode==='手动'?'已设置手动焦点':'已恢复自动焦点');
  if(!result.synced)W.toastr?.warning?.('焦点已保存，世界书将在下一轮生成前重新同步。');
  return true;
 }catch(e){if(focusInProgress===token)W.toastr?.warning?.(e.message||String(e));}
 finally{if(focusInProgress===token){focusInProgress=null;prev='';if(!dead)render();}}
}
// Project a read-only floor into a sandbox. A mode change only sends new position rows.
const TRIP_SITES=new Set([0,1,2,3,4,5,6,7,8,9,10,11,12,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,152,153,155,156,157,158,160,161,162,164,165,166,167,169,171,172,173,174,175,176,177,179,181,182,184,185,186,188,189,190,192,193,194,195,197,198,200,202,203,204,205,206,209,210,211,212,213,214,215,216,217,218,219,221,222,223,225,226,227,230,231,232,233,234,235,236,238,239,240,241,242,243,244,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,277,278,279,280,281,282,283,284,285,286,288,289,290,291,292,293,294,295,296,297,298,299,300,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,322,323,324,325,326,327,328,329,330,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,361,362,363,364,365,367,368,369,370,371,372,373,374,376,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,501,503,504,506,507,508,512,513,514,515,516,517,518,520,521,522,524,525,526,530,531,532,533,534,537,539,540,541,542,550,551,552,553,555,556,557,558,559,560,561,562,563,564,565,566]);
// The map, worldbook prompt and travel requests share the same exact names.
// Search topics are intentionally absent. They can suggest several stores.
function mapLabel(zone,name){
  const prefix='第'+zone+'学区';
  return name.includes(prefix)?name:prefix+'·'+name;
}
function placeResolver(rows){
  const key=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\s’‘']/g,'');
  const districts=new Map();
  for(let n=1;n<=23;n++){
    const zh=(n<10?'':n>=20?'二十':'十')+(n%10?'零一二三四五六七八九'[n%10]:'');
    for(const v of [String(n),zh])districts.set(v,n);
  }
  const names=new Map(),aliases=new Map();
  function put(index,label,row){
    const k=key(label);
    if(!k)return;
    if(!index.has(k))index.set(k,[]);
    if(!index.get(k).includes(row))index.get(k).push(row);
  }
  for(const row of rows){
    put(names,row[2],row);
    for(const alias of row.slice(3))put(aliases,alias,row);
  }
  return value=>{
    const raw=key(value);
    const q=names.has(raw)?raw:raw.replace(/^(?:日本[·・,，/>-]+)?学园都市[·・,，/>-]*/,'');
    const m=q.match(/^第?([0-9一二三四五六七八九十]+)学区[·・,，/>的-]*/);
    const district=m?districts.get(m[1]):null;
    if(m&&!district)return null;
    const stripped=m?q.slice(m[0].length):q;
    const qualified=district?'第'+district+'学区'+stripped:q;
    for(const k of new Set([q,qualified,stripped,stripped.replace(/(?:内|里)$/,''),stripped.replace(/(?:店内|店里)$/,'')])){
      if(!k)continue;
      for(const index of [names,aliases]){
        const found=index.get(k)?.filter(r=>!district||r[1]===district);
        if(found?.length)return found.length===1?found[0]:null;
      }
    }
    return null;
  };
}
const travelPlace=placeResolver([[0,7,"没有窗户的大楼","无窗大楼","The windowless building"],[1,7,"常盘台中学","常盘台","Tokiwadai Middle School","私立常盘台中学初一3班教室"],[2,17,"铁路调车场","Switchyard","铁路货场"],[3,23,"恩底弥翁太空电梯","恩底弥翁","太空电梯"],[4,1,"统括理事会办公室","统括理事会事务所"],[5,3,"国际会议场"],[6,6,"第6学区游乐园","游乐园"],[7,15,"电视台区域"],[8,23,"学园都市国际机场"],[9,23,"树状图设计者信息接收中心","雷达站","雷达","树形图设计者信息收发中心"],[10,3,"北大门（第二大门）","北大门","第二大门","埼玉方向"],[11,11,"东大门（第三大门）","东大门","第三大门","新宿方向"],[12,2,"南大门（第一大门）","南大门","第一大门","南门","横滨方向"],[14,21,"水库大坝","湖","湖口","水坝","水库","大坝"],[15,7,"上条当麻的宿舍","上条宿舍","Kamijo’s student dorm"],[16,7,"M高中","上条当麻的高中","Kamijo’s highschool","M高中高一7班教室"],[17,7,"冥土追魂的医院","冥土追魂","Frogfaced doctor’s hospital","第7区大学医院","第7学区大学医院"],[18,7,"三泽塾","Misawa cramming school"],[19,7,"常盘台学生宿舍（校外）","常盘台女生宿舍","常盘台校外宿舍","Tokiwadai Female Dormitory","常盘台208室"],[20,18,"雾秋女子学院","雾丘","雾秋","Kirigaoka Girls’ School","霧ヶ丘女学院","雾丘女子学院"],[21,18,"长点上机学园","长点上机","Nagatenjouki Academy"],[22,23,"第23学区终点站","23rd district terminal station"],[23,23,"铁身航空技术研究所附属实验机场","Experimental airport","实验机场"],[24,5,"第三资源再生处理设施","The 3rd resource renewal center","第三资源再生处理中心（暂译）","第三资源再生处理中心"],[25,10,"特例能力者多重调整技术研究所","Site for special case ESPers","特殊事例能力者相关设施（暂译）","特例能力者相关设施"],[26,7,"LH中高一贯学校"],[27,7,"学舍之园"],[28,7,"栅川中学","栅川中学初一3班教室"],[29,13,"博览百科"],[30,22,"超级度假胜地安泰泉","安泰泉"],[31,7,"第七迷雾","Seventh Mist"],[32,7,"风纪委员第177支部","177支部","风纪委员177支部","风纪委员第117支部","117支部","第一七七支部","风纪委员一七七支部","#360"],[33,15,"类钻","Dianoid","芙兰达","芙兰达的住所","芙兰达住所","类钻高层公寓","#301"],[34,10,"少年感化院","少年院"],[35,10,"特殊犯罪者成人矫正所","矫正所"],[36,7,"常盘台学生宿舍（校内）","常盘台校内宿舍"],[37,2,"风纪委员训练场"],[38,3,"国际展览馆","国际展示大厅"],[39,3,"植物性乙醇燃料自动生产工厂"],[40,4,"冷冻仓库"],[41,5,"西部山站"],[42,5,"计算机病毒保管中心"],[43,7,"二日站"],[44,7,"七福神商店街"],[45,7,"警备员中央执勤处","第7学区警备员总部"],[46,7,"Julian 家庭餐厅"],[47,7,"Joseph’s 家庭餐厅（第7学区店）","joseph’s 家庭餐厅","Joseph’s家庭餐厅"],[48,7,"水穗机构·病理解析研究所"],[49,7,"S制药公司脑神经应用分析所"],[50,7,"一方通行的宿舍"],[51,7,"自动巴士检查场","巴士整备场"],[52,7,"第7学区中央集线变电装置","中央集线变电装置","第7学区中央变电站"],[53,7,"第7学区水道局"],[54,7,"第7学区地下商业中心","第7学区地下购物中心","第七学区地下街","第7学区地下街","第七学区地下商业中心"],[55,7,"樋口制药·第七药学研究中心"],[56,8,"教职员老街鲷鱼烧摊","老字号鲷鱼烧摊","老字号鲷鱼烧店"],[57,10,"原子力实验设施"],[58,11,"仓库街","自动化仓库"],[59,12,"大金字塔方向区域"],[60,12,"巨石文化区域"],[61,13,"罗汉柏园","翌桧园（あすなろ園）"],[62,14,"秘密花园 Mimosa"],[63,15,"救急医院"],[64,16,"Bulweiser Icicle 剧院"],[65,17,"特别拘留所"],[66,17,"STUDY 第一实验室"],[67,18,"素粒子工学研究所","基础粒子工学研究所","基本粒子工程研究所"],[68,20,"学园都市运动协会总部"],[69,20,"新色见中学"],[70,20,"品雨大学附属DNA图谱解析实验室"],[71,21,"天文台"],[72,21,"自然公园"],[73,21,"第五救命救急中心"],[74,22,"第22学区地下街","地下街"],[75,23,"婚后航空试飞设施","婚后航空飞行场","婚后航空专用跑道","婚后航空试飞跑道"],[76,23,"卫生管理中心"],[77,23,"推进系统研究所"],[78,7,"私立枝垂樱学园"],[79,7,"LE CINQ法式碳酸饮料店（第7学区分店）","LE CINQ法式碳酸饮料店","LE CINQ"],[80,7,"风纪委员第003支部"],[81,7,"常盘台钟楼"],[82,15,"类钻·休闲娱乐区"],[83,15,"轨道电视台"],[84,15,"类钻·云雀餐厅","云雀餐厅"],[85,22,"第22学区·地下第三层","第22学区地下三层","B3","地下第3层"],[86,22,"地下第三层自然公园"],[87,15,"类钻车站"],[88,3,"北部连接终端","外部连接终端"],[89,12,"东部连接终端","外部连接终端"],[90,2,"南部连接终端","外部连接终端"],[91,13,"西部连接终端","外部连接终端"],[92,21,"气象台"],[93,23,"粒子加速装置控制设施","环状粒子加速器呼啦圈","呼啦圈","环城粒子加速器"],[94,22,"风力发电场","风车","风电","风机","发电站","风力发电站","风力发电机","风车群","风电场","風力発電所"],[95,20,"综合体育场","运动场","田径场","足球场"],[96,2,"车辆试验场","赛车场","测试环道"],[97,7,"只山大学植物园","只山大学","玻璃温室"],[98,12,"五重塔","木塔","佛塔"],[99,5,"大学街图书馆","大学图书馆","图书馆"],[100,9,"工艺美术馆","美术馆","艺术馆"],[101,4,"世界美食街","世界料理街","美食街"],[102,8,"教职员住宅","教职工住宅"],[103,10,"学园都市公墓","学园都市墓地","公墓","墓地塔"],[104,11,"陆路货运中心","装卸场","货场","多层运输通道"],[105,13,"初等学校","小学","初等学校"],[106,14,"留学生宿舍","留学生居住区"],[107,16,"综合购物中心","购物中心","商场"],[108,17,"自动化工厂","无人化工厂","自动化工厂"],[109,19,"第19学区旧式商业街","旧式商业街","旧商业街","老街"],[110,5,"北口步行平台","学研北站北口"],[111,5,"影城前步行街"],[112,5,"北部通学站口","学研北站南口"],[113,10,"悠悠桥"],[114,7,"学都中央站前购物广场","站前购物广场"],[115,7,"梅丘寿司（第7学区分店）","梅丘寿司"],[116,7,"学都中央站街机游戏厅","街机游戏厅"],[117,7,"东江奶茶（第7学区分店）","东江奶茶"],[118,7,"Crepe Rablm可丽饼店（第7学区分店）","Crepe Rablm可丽饼店","Crepe Rablm","可丽饼摊"],[119,7,"站前商圈巴士站","商圈巴士站"],[120,7,"McRonalds快餐店（第7学区分店）","McRonalds快餐店","McRonalds"],[121,7,"宿舍街便利店"],[122,7,"M高中放学路口","放学路口"],[123,7,"住宅街街心小公园","街心小公园"],[124,7,"学舍之园正门","人行通道","人行门 1","学舍之园南门"],[125,7,"学舍之园湖畔长椅","庭园长椅"],[126,7,"通学路自动贩卖机","路旁自动贩卖机"],[127,7,"111号路人行天桥入口","人行天桥入口"],[128,7,"主河南岸散步道","沿河散步道"],[129,7,"河湾长椅","河畔长椅"],[130,7,"冥土追魂医院急诊入口","急诊入口"],[131,7,"第177支部巴士站","支部附近巴士站"],[133,3,"国际展览馆接待酒店","会展接待酒店"],[134,6,"游乐园入口广场"],[135,11,"东门货车检查点"],[136,11,"货运集散场"],[137,15,"类钻步行广场"],[138,15,"传媒街演播厅"],[139,21,"坝区巡检入口"],[140,21,"天文台山脚站"],[141,22,"第22学区地面主入口","巨大地面入口","地下街站","地下街地面入口","第22学区主入口","巨大入口"],[142,22,"地下第三层换乘厅"],[143,23,"国际机场航站楼"],[144,23,"机场巴士站"],[145,23,"实验机场机库"],[146,23,"太空电梯访客入口"],[147,1,"市民办事大厅"],[148,1,"城市档案馆"],[149,1,"行政区接驳站"],[152,2,"训练生宿舍"],[153,2,"训练场医务室"],[155,2,"试车整备库"],[156,2,"训练区班车站"],[157,3,"北门迎宾车站"],[158,3,"多语种访客中心"],[160,3,"酒店接送区"],[161,4,"温室栽培中心"],[162,4,"食品检验所"],[164,4,"冷链装卸区"],[165,4,"Crepe Rablm可丽饼店（第4学区分店）","夜市小吃摊","Crepe Rablm可丽饼店","Crepe Rablm"],[166,4,"料理实习教室"],[167,5,"大学街学生公寓","大学生公寓"],[169,5,"跨校讲堂"],[171,6,"游乐园接驳站","游乐园巴士站"],[172,6,"游客服务处"],[173,6,"摩天轮"],[174,6,"水上游乐场"],[175,6,"花车巡游起点"],[176,6,"纪念品小屋"],[177,8,"第8学区教师公寓","教师公寓"],[179,8,"教职员社区诊所","社区诊所"],[181,8,"教职员研修室"],[182,9,"造型艺术教室"],[184,9,"第9学区陶艺烧制工坊","陶艺烧制工坊"],[185,9,"学生作品市集"],[186,9,"美术生宿舍"],[188,10,"南部通勤站","南门通勤站"],[189,10,"研究区访客登记处"],[190,10,"研究员宿舍"],[192,11,"货物查验窗口"],[193,11,"货车司机休息站"],[194,11,"车辆维修库"],[195,12,"宗教学讲堂"],[197,12,"宗教文献阅览室"],[198,12,"研修生宿舍"],[200,13,"校车停靠区"],[202,13,"儿童门诊"],[203,13,"亲子活动中心"],[204,13,"幼儿接送点"],[205,14,"留学生服务中心"],[206,14,"语言交流教室"],[209,14,"留学区班车站"],[210,15,"商场夜间入口"],[211,15,"节目录制接待处"],[212,15,"传媒街小型音乐厅","小型音乐厅"],[213,16,"剧院售票亭"],[214,16,"学生兼职介绍所"],[215,16,"326 Ice Cream冰淇淋店（第16学区分店）","商业街甜品店","326 Ice Cream冰淇淋店","326 Ice Cream"],[216,16,"商场接驳站"],[217,16,"服务业职员公寓"],[218,17,"工厂通勤总站"],[219,17,"工业区职工宿舍"],[221,17,"精密零件加工厂"],[222,17,"工业区急救站"],[223,18,"女子学院宿舍"],[225,18,"公开课报告厅"],[226,18,"能力测评中心"],[227,18,"东江奶茶（第18学区分店）","放学茶饮店","东江奶茶"],[230,19,"旧城老式公寓","老式公寓"],[231,19,"旧街公共浴场"],[232,19,"街坊活动室"],[233,19,"旧城末班车站"],[234,20,"体育场观众站"],[235,20,"运动医学中心"],[236,20,"运动员公寓"],[238,20,"动作分析实验室"],[239,21,"山地救援值班室"],[240,21,"自然公园登山口"],[241,21,"水质采样站"],[242,22,"地下一层小吃街"],[243,22,"地下街服务台"],[244,22,"地面检修入口"],[246,23,"机组宿舍"],[247,23,"航天展览馆"],[248,2,"潮岸的避难所","潮岸避难所","潮岸のシェルター","实验性避难所"],[249,3,"道具的私人泳池","ITEM","道具","私人泳池","アイテム"],[250,3,"ITEM据点（道具）","ITEM","道具","暗部","アイテム","据点","道具的据点","道具据点","ITEM 据点","ITEM据点"],[251,3,"会展区私人沙龙","私人沙龙","个室沙龙","個室サロン"],[252,10,"大蜘蛛据点","Big Spider","BigSpider","大蜘蛛","ビッグスパイダー","Strange"],[253,23,"新型机试验场","新型機試験場","新型飞机试验场"],[254,23,"巨型风洞实验室","空気摩擦用耐久実験室","耐久试验室","空气摩擦耐久实验室"],[255,7,"佐天泪子的公寓","佐天涙子","佐天宿舍","佐天家","佐天宿舍天台","佐天泪子的宿舍"],[256,7,"缭乱家政女子学校","繚乱家政女学校","女仆学校","土御门舞夏"],[257,2,"警备员训练设施","警备员训练场","Anti-Skill"],[258,4,"实验性作物种植区","试验田","作物"],[259,5,"断崖大学","大学校区","大学本部"],[260,5,"短期大学","短大"],[261,9,"工业艺术学校","工艺学校"],[262,9,"美术学校","艺术学校"],[263,12,"神学体系学校","神学院","神学校"],[264,17,"铁路货物存储库","铁路货场仓库","货物仓库"],[265,20,"运动工程学校","体育学校","体育教育中心"],[266,20,"能力开发教育中心","能力开发学校"],[267,21,"调节水坝","副坝","第二水坝"],[268,21,"水坝管理站","水务管理"],[269,22,"地下都市技术研发设施","地下研究所","地下城研发"],[270,23,"航空公司办公楼","航空公司"],[271,7,"第七迷雾南侧窄巷","商场南侧窄巷"],[272,7,"可丽饼店旁银行门前","银行门前"],[273,7,"第7学区露天停车场","露天停车场"],[274,7,"初春的宿舍","栅川宿舍","春上衿衣","枝先绊理"],[275,7,"河岸花火大会会场","花火大会会场","河畔广场","河湾广场","烟花大会"],[277,7,"自动巴士检查场北侧铁桥","铁桥","铁桥旁"],[278,7,"jonaGarden家庭餐厅","jonaGarden"],[279,7,"HARBS甜点屋","HARBS 甜点屋","HARBS"],[280,7,"地下商场北巷"],[281,7,"西区废弃建筑"],[282,7,"铁桥西侧河堤草地","河堤草地"],[283,2,"才人工房"],[284,3,"地下生命维持设施","地下实验区"],[285,3,"贝积继敏办公楼","会展区办公楼"],[286,3,"学究会展区"],[288,4,"Maidia Second ♡ Lesson咖啡厅","Maidia Second ♡ Lesson"],[289,4,"Pierre Gagnaire法餐厅","Pierre Gagnaire"],[290,4,"中村藤吉抹茶店"],[291,7,"羅宴粤式餐厅","羅宴","罗宴","罗宴粤式餐厅"],[292,5,"品倥大脑研究所"],[293,5,"第5学区废弃研究所","废弃研究所"],[294,5,"大学街雷达站"],[295,5,"中央公园"],[296,5,"山下大学附属医院"],[297,7,"月咏小萌的家"],[298,7,"固法美伟的宿舍"],[299,7,"黄泉川爱穗的公寓"],[300,7,"滨面仕上的公寓"],[302,7,"人才派遣的公寓","住宅街公寓"],[303,7,"土御门舞夏的宿舍"],[304,7,"土御门元春的宿舍"],[305,7,"常盘台泳池"],[306,7,"M高中天台"],[307,7,"栅川公共澡堂"],[308,7,"六花亭"],[309,7,"OVO咖啡厅"],[310,4,"Horváth意大利餐厅","Horváth","Horvath"],[311,7,"第七迷雾南侧宠物用品商店","宠物用品商店"],[312,7,"Macro Hamburger快餐店（第7学区分店）","Macro Hamburger","Macro Hamburger快餐店"],[313,7,"舞花公园"],[314,7,"巨蛋球场"],[315,7,"第7学区多层立交桥","多层立交桥"],[316,7,"二日站南侧地铁隧道","地铁隧道"],[317,7,"书库管理中心"],[318,7,"综合证券交易所"],[319,7,"舞花公园西侧废弃大楼","公园西侧废弃大楼","公园西侧旧楼"],[320,7,"河湾施工船","河道施工船"],[322,9,"人形馆"],[323,10,"BLOCK据点","商住综合楼","BLOCK 据点","区块据点","暗部"],[324,11,"货运仓库"],[325,11,"外墙巡检段"],[326,13,"三川大学附属医院"],[327,13,"芙蕾梅亚的宿舍"],[328,13,"博览百科地下通道"],[329,15,"类钻地下层"],[330,15,"类钻天台"],[332,15,"地下摄影棚"],[333,17,"S处理器公司","S处理器社","Sプロセッサ社"],[334,17,"废弃工厂"],[335,17,"糖果工厂"],[336,17,"筱原液体材料工厂"],[337,17,"实验空地","调车场西侧空地"],[338,18,"雾秋女子学院运动场","雾丘女子学院运动场"],[339,18,"林间公园"],[340,18,"自动化乙醇制备工厂","自动化乙醇精制工厂"],[341,18,"木原相似的研究所","研究区实验楼"],[342,18,"AIM基础场诱爆实验室","旧实验室"],[343,19,"旧区干道路口"],[344,19,"43号研究所","GROUP 据点","GROUP据点"],[345,19,"旧街南侧废弃大楼","旧街南侧废楼"],[346,19,"残骸坠落区","旧区北侧空地"],[347,21,"火星之土研究所"],[348,21,"蛇类研究所"],[349,22,"地下人工湖"],[350,22,"自助急诊医院","地下第七层","B7层急诊医院"],[351,22,"螺旋车道"],[352,23,"第23学区秘密研究所","秘密研究所","航空区研究楼"],[353,23,"卫星管制中心"],[354,23,"地下管网"],[355,18,"先进状况救助队附属研究所","救助队研究所"],[356,23,"恩底弥翁底部会场"],[357,23,"恩底弥翁控制中心"],[358,4,"伊右衛門沙龍茶座","伊右卫门沙龙茶座"],[359,5,"操齿凉子的宿舍"],[361,7,"证券交易所东巷"],[362,7,"鸟茂烧烤店","烤肉店","鸟茂烧烤","鸟茂","鳥茂燒烤店","鸟茂烤肉店","烧烤店"],[363,7,"宿舍街二手书店","二手书店"],[364,7,"第7学区临时收治医院","临时收治医院","住宅区医院"],[365,7,"HARBS西侧空楼","甜点屋西侧空楼"],[367,7,"宿舍街浴场"],[368,13,"博览百科水族馆"],[369,17,"组件仓库","零件仓库"],[370,17,"厂区背巷"],[371,19,"旧街东侧废楼"],[372,19,"旧区暗巷"],[373,3,"地下管网出口"],[374,7,"第7学区地下管网检修道","地下管网检修道"],[376,1,"行政广场"],[405,7,"学舍之园人行门 2","人行通道","学舍之园出入口","学舍之园东门"],[406,7,"学舍之园人行门 3","人行通道","学舍之园出入口","学舍之园西门"],[407,7,"学舍之园货运门 1","货物通道","学舍之园出入口"],[408,7,"学舍之园货运门 2","货物通道","学舍之园出入口"],[409,7,"学舍之园货运门 3","货物通道","学舍之园出入口"],[410,7,"学舍之园货运门 4","货物通道","学舍之园出入口"],[411,7,"学舍之园货运门 5","货物通道","学舍之园出入口"],[378,1,"综合法院"],[379,1,"理事会图书馆"],[380,2,"警备员总部"],[381,2,"风纪委员总部"],[382,2,"武器试验场","爆炸测试场"],[383,2,"军事基地"],[384,3,"地下购物中心入口","第3学区地下购物中心"],[385,4,"克隆食品生产大楼","克隆综合大楼"],[386,6,"游乐园接待酒店","第6学区酒店"],[387,6,"游乐园剧院","第6学区剧院"],[388,7,"蓝发耳环居住的面包店"],[389,7,"第7学区教职员公寓","教职员公寓","云川芹亚"],[390,9,"萌铃塔"],[391,9,"学术剧院"],[392,10,"细菌研究设施"],[393,10,"动物遗体处理设施"],[394,12,"英国清教教堂"],[395,12,"多宗教综合大楼"],[396,13,"幼儿园"],[397,13,"朝阳公园"],[398,13,"学习核心"],[399,13,"先进教育局","先进教育局院区"],[400,17,"常温核聚变反应堆"],[401,19,"旧城废弃超市","废弃超市"],[402,19,"旧街南侧集装箱商店","集装箱商店"],[403,21,"地热发电站"],[404,23,"航空优势保全管制中心"],[412,22,"中央观光电梯"],[413,7,"第七迷雾平价超市","第七迷雾超市"],[414,9,"人形馆地底监狱"],[415,13,"小儿用能力教材开发所附属小学部"],[416,4,"中华小吃街"],[417,13,"博览百科植物园"],[418,13,"博览百科动物园"],[419,13,"博览百科天文馆"],[420,13,"博览百科美术馆"],[421,13,"博览百科图书馆"],[422,13,"博览百科博物馆"],[423,23,"恩底弥翁空间站"],[424,23,"航空区发射场"],[425,23,"军用航空设施"],[550,5,"东江奶茶（第5学区分店）","东江奶茶"],[551,16,"东江奶茶（第16学区分店）","东江奶茶"],[501,15,"LE CINQ法式碳酸饮料店（第15学区分店）","LE CINQ法式碳酸饮料店","LE CINQ"],[552,6,"LE CINQ法式碳酸饮料店（第6学区分店）","LE CINQ法式碳酸饮料店","LE CINQ"],[553,5,"LE CINQ法式碳酸饮料店（第5学区分店）","LE CINQ法式碳酸饮料店","LE CINQ"],[555,16,"Crepe Rablm可丽饼店（第16学区分店）","Crepe Rablm可丽饼店","Crepe Rablm"],[503,5,"吉左右麺屋（第5学区分店）","吉左右麺屋","吉左右面屋"],[556,7,"吉左右麺屋（第7学区分店）","吉左右麺屋","吉左右面屋"],[557,16,"吉左右麺屋（第16学区分店）","吉左右麺屋","吉左右面屋"],[504,6,"McRonalds快餐店（第6学区分店）","McRonalds快餐店","McRonalds"],[558,5,"McRonalds快餐店（第5学区分店）","McRonalds快餐店","McRonalds"],[559,15,"McRonalds快餐店（第15学区分店）","McRonalds快餐店","McRonalds"],[560,16,"Macro Hamburger快餐店（第16学区分店）","Macro Hamburger快餐店","Macro Hamburger"],[561,6,"Macro Hamburger快餐店（第6学区分店）","Macro Hamburger快餐店","Macro Hamburger"],[506,4,"梅丘寿司（第4学区分店）","梅丘寿司"],[562,15,"梅丘寿司（第15学区分店）","梅丘寿司"],[563,5,"梅丘寿司（第5学区分店）","梅丘寿司"],[507,16,"滩万铁板烧（第16学区分店）","滩万铁板烧"],[564,4,"滩万铁板烧（第4学区分店）","滩万铁板烧"],[565,7,"滩万铁板烧（第7学区分店）","滩万铁板烧"],[508,6,"326 Ice Cream冰淇淋店（第6学区分店）","326 Ice Cream冰淇淋店","326 Ice Cream"],[566,7,"326 Ice Cream冰淇淋店（第7学区分店）","326 Ice Cream冰淇淋店","326 Ice Cream"],[512,4,"Ruski伏特加"],[513,4,"花陽浴清酒屋","花阳浴清酒屋"],[514,4,"国蝶蛋糕"],[515,4,"韵松亭中华料理"],[516,4,"鮨金坂寿司店"],[517,4,"栻山居日料店"],[518,4,"一枫怀石料理"],[520,4,"晴山火锅"],[521,4,"烤肉KING","烤肉KING烤肉店","第4学区烤肉店","第4学区烧烤店"],[522,4,"Pujol墨西哥卷饼"],[524,4,"天竺葵餐厅"],[525,4,"SAVVA俄罗斯餐厅"],[526,7,"The Alley果汁"],[530,7,"7th DOOR韩式炸鸡"],[531,7,"大冢拉面","大塚拉面"],[532,7,"三喜麻辣湯","三喜麻辣烫","三喜麻辣汤"],[533,7,"Olla Podrida海鲜餐厅"],[534,7,"六本木寿司"],[537,7,"Jovento特色料理"],[539,22,"Quintonil奶茶"],[540,22,"Benny’s现磨咖啡"],[541,22,"Joseph家庭餐厅","Joseph 家庭餐厅（第22学区店）"],[542,22,"Rain Color意大利餐厅"]]);
const tripTitles={fast:'快速旅行',normal:'普通旅行'};
function travelClock(date,time,elapsed){
  const utc=Date.parse(date+'T'+time+':00Z')+elapsed*60000;
  if(!Number.isFinite(utc)||utc>=Date.parse('9999-12-31T00:00Z'))throw Error('行程超出可用日期');
  const [day,t]=new Date(utc).toISOString().split('T');
  return {date:day,time:t.slice(0,5),label:(day===date?'':day+' ')+t.slice(0,5)};
}
// Include a neutral point even without a suitable NPC. A matching frontage
// replaces that point, so the same place never appears twice.
function travelPoints(stop){
  const points=stop.candidates.slice();
  if(!points.some(p=>p.place===stop.place))points.push({minute:stop.minute,place:stop.place,names:[]});
  return points.sort((a,b)=>a.minute-b.minute);
}
function encounterRequest(q){
  const points=travelPoints(q.stop);
  const hints=points.map(p=>travelClock(q.date,q.time,p.minute).label+' '+p.place+
    (p.names.length?'（可能遇到'+p.names.join('、')+'）':'')).join('，');
  const optional=q.stop.candidates.length?'候选人物可不出场。':'';
  const where=points.length===1?'在此处':'从中选一处';
  return '沿途参考点为 '+hints+'。'+optional+'请结合世界书的当日剧情、当前世界线和人物位置，'+where+
    '创作一次遭遇。本次旅行在选定地点结束，按该点时间和地图全名更新时空，等我回应。不要抵达原目的地，也不要自动接着赶路。';
}
function travelBody(q){
  const how=q.way==='rail'?
    (q.services?'搭乘公共交通（'+q.services+'）':'搭乘公共交通'):q.vehicle;
  const start='【'+tripTitles[q.mode]+'】'+q.date+' '+q.time+'，'+(q.carry===false?'我独自':'我')+'从'+q.from+'出发，'+how+'前往'+q.to+'。';
  const scene=q.stop?encounterRequest(q):
      '预计用时'+q.mins+'分钟，约'+travelClock(q.date,q.time,q.mins).label+'到达。略过途中随机遭遇，直接描写抵达场景。';
  const party=q.carry?'我带当前在场的角色同行，离场或已归档的角色不随行。':'当前角色不随行。';
  return start+party+scene+(q.stop?'':'本次旅行至此结束。地点照写学区和地图全名，不另换店名或分店。')+'按实际经过更新时空和在场人物。';
}
function validTravel(q){
  const text=(s,n)=>typeof s==='string'&&s.length>0&&s.length<=n&&!/[<>{}\x00-\x1f]/.test(s);
  const id=x=>TRIP_SITES.has(x);
  if(!q||typeof q.carry!=='boolean'||!Object.hasOwn(tripTitles,q.mode)||!id(q.a)||!id(q.b)||q.a===q.b||
    !text(q.from,170)||!text(q.to,80)||travelPlace(q.from)?.[0]!==q.a||travelPlace(q.to)?.[0]!==q.b||
    q.services&&!text(q.services,220)||
    !['walk','car','rail'].includes(q.way)||!['乘车','步行','场内步行','公共交通'].includes(q.vehicle)||
    ![0,1].includes(q.variant)||!Number.isSafeInteger(q.mins)||q.mins<1||q.mins>1440||
    !/^\d{4}-\d{2}-\d{2}$/.test(q.date)||!/^\d\d:\d\d$/.test(q.time))return false;
  const e=q.stop;
  if(e===null)return true;
  const point=p=>Number.isSafeInteger(p?.minute)&&p.minute>0&&p.minute<q.mins&&text(p.place,160)&&id(travelPlace(p.place)?.[0])&&![q.a,q.b].includes(travelPlace(p.place)[0]);
  return q.mode==='normal'&&point(e)&&!Object.hasOwn(e,'what')&&!Object.hasOwn(e,'person')&&
    Array.isArray(e.candidates)&&(!e.candidates.length||q.way==='walk')&&
    e.candidates.every(p=>point(p)&&Array.isArray(p.names)&&p.names.length&&p.names.every(n=>text(n,70)&&n.trim()));
}
function travelPeopleCurrent(q,s){
  if(travelPlace(s.时空.地点)?.[0]!==q.a)return false;
  return !q.stop||q.stop.candidates.every(group=>group.names.every(name=>{
    const p=s.人物?.[name];
    return p?.分组==='不在场'&&p.定位时间===s.时空.日期+' '+s.时空.时间&&!!p.地点?.trim()&&travelPlace(p.地点)?.[0]===travelPlace(group.place)?.[0];
  }));
}
function tripAccess(s){
  if(historyMode)return null;
  try{
    const api=W.__MJU_TIME_JUMP__,info=api?.travelAccess?.();
    if(!info?.stamp)return {reason:'旅行接口尚未连接，请检查「时序演算」脚本是否启用。'};
    if(JSON.stringify(s)!==JSON.stringify(W.__MJU_EVENT_STATE__.snapshot()))
      return {reason:'当前楼层已变化，请重新打开地图。'};
    return info;
  }catch(e){
    const reason=String(e?.message||'');
    return {reason:/^(?:第 \d+ 楼|正在|正文|最新楼层|当前楼层|运行状态|MVU |时序演算|剧情脚本|请先在|酒馆助手)/.test(reason)
      ?reason.slice(0,120):'读取旅行状态失败，请重新检查时序演算和变量记录。'};
  }
}
function tripProjection(access){
  if(!access)return {ready:false};
  if(!access.stamp)return {ready:false,reason:access.reason};
  return {ready:true,seed:key};
}
function travelAction(session,m,s,access,send){
  if(m.action!=='tripRequest')return false;
  const active=()=>!dead&&liveMap===session&&session.id===currentScope()&&!historyMode&&
    !W.__MOJIN_FLOOR_UI__?.history?.()&&access?.stamp&&tripAccess(s)?.stamp===access.stamp;
  if(!active()){
    const reason=tripAccess(s)?.reason;
    closeLiveMap();schedule();W.toastr?.warning?.(esc(reason||'当前楼层或回复已变化，请重新规划路线。'));return true;
  }
  if(session.confirmation)return true;
  const q=m.request;
  if(!validTravel(q)||q.carry!==false||q.date!==s.时空.日期||q.time!==s.时空.时间||
    !travelPeopleCurrent(q,s)){
    send({action:'tripError',error:'路线或人物状态已变化，请重新规划。'});return true;
  }
  const api=W.__MJU_TIME_JUMP__,demo=api.previewOnly===true;
  let message,estimate;
  try{
    message=travelBody(q);
    estimate=q.stop?(travelPoints(q.stop).length>1?'在选定遭遇地点结束':
      '约 '+travelClock(q.date,q.time,q.stop.minute).label+' 在遭遇地点结束'):
      '预计 '+travelClock(q.date,q.time,q.mins).label+' 到达';
  }
  catch(e){send({action:'tripError',error:e.message});return true}
  const dialog=D.createElement('dialog');
  session.confirmation=dialog;
  dialog.className='mju-trip-confirm';
  dialog.setAttribute('aria-labelledby','tripCaption');
  dialog.style.cssText='padding:0;border:0;border-radius:20px;background:transparent;width:min(410px,94vw);max-height:90dvh;overflow-y:auto;overflow-x:hidden;white-space:normal;box-sizing:border-box';
  const skins=[['#fff','#1a3559','#105fc8','#e7f1ff'],['#fffbf5','#482e38','#9f435a','#fbe7e8'],
    ['#251e39','#fff8e6','#f3ce85','#423659'],['#17212d','#f3f6fa','#ff8190','#412735']];
  const [bg,fg,accent,soft]=skins[theme]||skins[0];
  dialog.innerHTML=`<style>.mju-trip-confirm::backdrop{background:#0b18387a}.mju-trip-confirm button{border:0;font:600 15px system-ui;min-height:46px;border-radius:12px;cursor:pointer}</style>
    <section style="background:${bg};color:${fg};font:15px/1.7 system-ui;padding:clamp(15px,4vw,24px);overflow-wrap:anywhere;box-sizing:border-box;max-height:90dvh;display:flex;flex-direction:column">
      <div style="color:${accent};font-weight:700">${demo?'本机模拟 · 不发送消息':'将向当前聊天发送一条行动'} </div>
      <h2 id="tripCaption" style="color:inherit;font:700 21px/1.5 system-ui;margin:8px 0">${tripTitles[q.mode]} · ${esc(q.vehicle)}</h2>
      <div style="padding:10px 13px;background:${soft};border-radius:10px">${q.time} 出发　·　${estimate}</div>

      <label style="display:flex;align-items:center;gap:10px;min-height:46px;margin-top:8px;cursor:pointer">
        <input type="checkbox" data-carry style="width:20px;height:20px;flex:none;accent-color:${accent}">携带当前在场角色同行
      </label>
      <p data-action-preview aria-live="polite" style="margin:6px 0 16px;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere;min-width:0;min-height:40px;overflow-y:auto;max-width:100%">${esc(message)}</p>
      <div style="display:grid;grid-template-columns:1fr 1.4fr;gap:10px"><button type="button" style="background:${soft};color:${fg}">返回路线</button>
      <button type="button" style="background:${accent};color:${bg}">${demo?'模拟出发':'发送并出发'}</button></div></section>`;
  // The player's choice is explicit even if the current register is empty.
  const carry=dialog.querySelector('[data-carry]');
  const previewText=dialog.querySelector('[data-action-preview]');
  carry.onchange=()=>{
    q.carry=carry.checked;
    previewText.textContent=travelBody(q);
  };
  const [cancel,submit]=dialog.querySelectorAll('button');
  function close(){session.confirmation=null;dialog.close();dialog.remove()}
  cancel.onclick=close;dialog.oncancel=e=>{e.preventDefault();close()};
  submit.onclick=async()=>{
    if(submit.disabled||session.confirmation!==dialog)return;
    if(!active()||W.__MJU_TIME_JUMP__!==api){
      closeLiveMap();schedule();W.toastr?.warning?.('剧情已变化，请重新选择路线。');return;
    }
    submit.disabled=true;close();closeLiveMap();
    try{await api.travelSubmit(q,access.stamp)}
    catch(e){if(!dead&&session.id===currentScope())W.toastr?.warning?.(e.message||'出发失败，请核对聊天末尾。')}
    finally{schedule()}
  };
  sh.append(dialog);dialog.showModal();cancel.focus();
  return true;
}
function phoneView(s){
  const service=W.__MJU_PHONE__;
  try{
    if(service){
      const info=service.read(historyMode?.id??null,s.时空);
      return {...info,rows:info.rows.filter(r=>r.kind!=='通知'),demo:W.__MJU_TIME_JUMP__?.previewOnly===true};
    }
  }catch{}
  return {missing:true,rows:[],groups:[],contacts:[],interval:4};
}
// Only the dock uses this cache. Opening the phone always reads the current
// branch. Chat changes, edits, receipt events and local marks invalidate it.
let badgeMemo=null;
function phoneBadge(s){
  const chat=ctx().chat||[],last=chat.at(-1);
  const stamp=JSON.stringify([key,historyMode?.stamp,chat.length,last?.swipe_id,s.时空.日期,s.时空.时间]);
  if(badgeMemo?.stamp===stamp&&badgeMemo.text===last?.mes)return badgeMemo.result;
  const info=phoneView(s),unread=info.rows.filter(r=>r.unread).length;
  const label='通讯'+(unread?' · '+unread+' 条未读':'');
  const result={label,unread};
  badgeMemo={stamp,text:last?.mes,result};
  return result;
}
function reviewPhone(session,packet){
  if(dead||session!==liveMap||session.id!==currentScope()||historyMode||session.review)return Promise.resolve(false);
  const {messages,lines,label,mode,member,depth,usedBook,signal}=packet;
  const dialog=D.createElement('dialog');
  dialog.className='phone-review';
  dialog.setAttribute('aria-labelledby','reviewTitle');
  const colors=[['#fff','#1a3559','#105fc8','#e7f1ff'],['#fffbf5','#482e38','#9f435a','#fbe7e8'],
    ['#251e39','#fff8e6','#f3ce85','#423659'],['#17212d','#f3f6fa','#ff8190','#412735']][theme]||['#fff','#1a3559','#105fc8','#e7f1ff'];
  const [bg,fg,accent,soft]=colors;
  dialog.style.cssText='--bg:'+bg+';--fg:'+fg+';--ac:'+accent+';--wash:'+soft+';background:var(--bg);color:var(--fg);padding:0;border:0;border-radius:20px;width:min(480px,94vw);max-height:92dvh;overflow:hidden';
  dialog.innerHTML='<style>'+
    '.phone-review::backdrop{background:#0b18387a}.phone-review section{display:flex;flex-direction:column;max-height:90dvh;font:15px/1.65 system-ui;text-align:left;overflow-wrap:anywhere}'+
    '.phone-review header,.phone-review footer,.phone-review main{padding:14px 18px}.phone-review main{padding-top:0;padding-bottom:0;overflow:auto;overscroll-behavior:contain}'+
    '.phone-review header{display:block}.phone-review h2{font:700 clamp(17px,5vw,21px)/1.45 system-ui;margin:3px 0;color:var(--fg)}.phone-review small{display:block;font:500 13px/1.6 system-ui;letter-spacing:normal;color:var(--ac)}'+
    '.phone-review article{white-space:pre-wrap;background:var(--wash);color:var(--fg);padding:9px 13px;border-radius:14px 14px 3px;margin:0 0 8px}'+
    '.phone-review summary{cursor:pointer;min-height:42px;padding:8px 0;font:600 14px/1.6 system-ui}.phone-review pre{color:inherit;background:transparent;white-space:pre-wrap;word-break:break-word;font:13px/1.7 system-ui;margin:0}'+
    '.phone-review footer{box-shadow:0 -1px #8097af40}.phone-review nav{display:flex;gap:10px;margin-top:8px}'+
    '.phone-review button{flex:1;min-height:44px;cursor:pointer;border:0;border-radius:12px;font:600 15px system-ui;color:var(--ac);background:var(--wash)}.phone-review button:last-child{color:var(--bg);background:var(--ac)}'+
    '</style><section><header><small>发送预览</small><h2 id="reviewTitle"></h2><div></div></header>'+
    '<main><div></div><small></small><details><summary></summary><pre></pre></details><details><summary></summary><pre></pre></details></main>'+
    '<footer><small></small><nav><button type="button">返回编辑</button><button type="button">确认发送</button></nav></footer></section>';
  const find=s=>dialog.querySelector(s),count=s=>Array.from(s).length;
  find('h2').textContent=packet.social?member:member+' · '+lines.length+' 条';
  find('header div').textContent=label+' · '+mode;
  for(const line of lines)find('main div').append(Object.assign(D.createElement('article'),{textContent:line}));
  const total=messages.reduce((sum,m)=>sum+count(m.content),0);
  find('main small').textContent='合计 '+total+' 字 · 世界书 '+count(usedBook)+' 字 · 正文 '+depth+' 楼';
  dialog.querySelectorAll('details').forEach((el,i)=>{
    el.querySelector('summary').textContent=(packet.social?(i?'本栏资料':'生成要求'):i?'人物与会话':'规则与设定（含剧透）')+' · '+count(messages[i].content)+' 字';
    el.querySelector('pre').textContent=messages[i].content;
  });
  find('footer small').textContent=session.phone.demo?'本机模拟，确认后不联网。':'确认后请求一次 AI，可能计费。字数仅统计卡片提交的内容。';
  return new Promise(resolve=>{
    function stop(){finish(false)}
    function finish(ok){
      if(session.review!==stop)return;
      delete session.review;
      signal.removeEventListener('abort',stop);
      dialog.close();dialog.remove();
      resolve(ok&&session===liveMap&&session.id===currentScope()&&!dead&&!historyMode);
    }
    const [back,yes]=dialog.querySelectorAll('button');
    back.onclick=stop;yes.onclick=()=>finish(true);
    dialog.oncancel=e=>{e.preventDefault();stop()};
    session.review=stop;
    signal.addEventListener('abort',stop,{once:true});
    try{sh.append(dialog);dialog.showModal();back.focus()}catch(e){stop()}
  });
}
async function phoneAction(session,m,send,s){
  const service=W.__MJU_PHONE__,before=session.phone;
  if(!service||session.phoneService!==service||historyMode||W.__MOJIN_FLOOR_UI__?.history?.()){
    send({action:'phoneSync',phone:before,error:'消息服务已变化，请重新打开消息。',request:m?.action,ref:m?.id});return;
  }
  if(!m||!['settings','read','excerpt','social','contact','group','send','stop'].includes(m.action))return;
  const sendNow=m.action==='send'||m.action==='social',settings=m.action==='settings';
  if(session.mailPending&&!['stop','read'].includes(m.action)){
    send({action:'phoneSync',phone:phoneView(s),request:m.action,ref:m.id,error:'正在等待手机回复，请稍后再试。'});return;
  }
  const update=(error='',note='')=>{
    if(dead||session!==liveMap||session.id!==currentScope()||historyMode)return;
    session.phone=phoneView(s);session.mailChanged=true;
    send({action:'phoneSync',phone:session.phone,request:m.action,ref:m.id,error,note});
  };
  if(JSON.stringify(s)!==JSON.stringify(W.__MJU_EVENT_STATE__?.snapshot?.())){
    closeLiveMap();schedule();W.toastr?.warning?.('剧情已变化，请重新打开消息。');return;
  }
  if(!before.demo&&settings){
    const active=[
      ['消息','enabled','auto','interval'],
      ['动态','socialEnabled','socialAuto','socialInterval'],
      ['新闻','newsEnabled','newsAuto','newsInterval']
    ].filter(([,main,flag])=>m[main]&&m[flag]);
    const changed=active.some(([,main,flag,interval])=>!before[main]||!before[flag]||
      before[interval]!==m[interval]||m.profile!==before.profile||
      (flag==='auto'&&(m.preset!==before.preset||m.book!==before.book||
        JSON.stringify(m.bookIds)!==JSON.stringify(before.bookIds)||m.depth!==before.depth)));
    if(changed){
      const label=m.profile?before.profiles.find(x=>x.id===m.profile)?.label:'酒馆当前连接';
      const lines=active.map(([name,,,interval])=>name+'每 '+m[interval]+' 次新正文回复刷新一次');
      if(m.enabled&&m.auto)lines.push('主动来信使用当前会话、人物与地点'+
        (m.book?'、'+({daily:'日常聊天',story:'剧情聊天',custom:'自选世界书'})[m.preset]:'')+
        (m.depth?'、最近 '+m.depth+' 楼完整可见正文（不限制字数）':''));
      if(m.socialEnabled&&m.socialAuto||m.newsEnabled&&m.newsAuto)
        lines.push('动态和新闻仅使用游戏时间和各自频道资料。');
      lines.push('自动请求不逐次预览。同一轮最多请求 '+active.length+' 次，即使没有新内容也可能计费。确认开启？');
      if(!W.confirm([label||'连接不可用',...lines].join('\n')))return update('设置未更改。');
    }
  }
  if(m.action==='send')draftCache=null;
  if(sendNow)session.mailPending=true;
  try{
    const note=await service.act(m,before.branch,packet=>reviewPhone(session,packet));
    update('',note);
  }catch(e){update(service.message(e))}
  finally{if(sendNow){session.mailPending=false;schedule()}}
}
function phoneChanged(){
  badgeMemo=null;
  if(dead)return;
  if(!liveMap){prev='';schedule();return}
  if(liveMap.mailPending)return;
  liveMap.refreshPhone?.();
}
W.addEventListener('mju-phone-change',phoneChanged);
let liveMap=null;
// A single, non-modal panel lives in the same shadow tree as the reading dock.
const dockEntries=['profile','calendar','map','jump','inbox','apps'];
function updateMailBadge(rows){
  const mail=sh.querySelector('.ui:not(.theme-out) .ac-dock .d-mail');
  if(!mail||!Array.isArray(rows))return;
  const count=rows.filter(row=>row.unread).length;
  const label=count?'通讯 · '+count+' 条未读':'通讯';
  mail.title=label;mail.setAttribute('aria-label',label);
  const dot=mail.querySelector('em');
  if(!count){dot?.remove();return}
  const badge=dot||D.createElement('em');
  const increased=count>Number(badge.textContent);
  badge.textContent=String(Math.min(count,99));
  if(increased&&dot&&prefs.effects!=='off'&&!W.matchMedia('(prefers-reduced-motion: reduce)').matches)
    badge.animate?.([{scale:'1'},{scale:'1.22'},{scale:'1'}],200);
  if(!dot)mail.append(badge);
}
function markDock(entry){
  for(const b of sh.querySelectorAll('.ui:not(.theme-out) .ac-dock [data-app]')){
    const active=b.dataset.app===entry;
    b.setAttribute('aria-expanded',String(active));
    if(active)b.setAttribute('aria-controls',page?'mju-story':'mju-drawer');
    else b.removeAttribute('aria-controls');
  }
}
function drawerMotion(){
  return prefs.effects!=='off'&&!W.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
function retireJump(dialog){
  dialog.inert=true;
  const opacity=W.getComputedStyle(dialog).opacity;
  dialog.getAnimations().forEach(a=>a.cancel());
  const exit=dialog.animate([{opacity},{opacity:0}],{duration:170,easing:'ease-in',fill:'forwards'});
  exit.oncancel=exit.onfinish=()=>dialog.remove();
}
function toggleDock(entry){
  const restoring=liveMap&&(liveMap.closing||liveMap.folding);
  if(restoring){
    const session=liveMap,box=session.dialog;
    session.folding=false;
    if(session.closing){
      const opacity=W.getComputedStyle(box).opacity;
      session.closing.onfinish=null;
      session.closing.cancel();session.closing=null;
      box.inert=false;
      box.animate([{opacity},{opacity:1}],{id:'drawer-open',duration:150,easing:'ease-out'});
    }
    markDock(session.entry);
    if(entry===session.entry||entry==='jump'){
      if(session.replies)session.navigate(session.entry);
      if(entry===session.entry)return;
    }
  }
  if(jumpDialog){
    const active=sh.querySelector('.ac-dock [aria-expanded=true]')?.dataset.app;
    closeTimeJump();
    if(entry===active)return;
    if(liveMap?.entry===entry)return;
  }
  if(entry==='jump'){
    if(page){page='';view='main';prev='';scroll=0;render(true)}
    openTimeJump(undefined,true);return;
  }
  if(!dockEntries.includes(entry))return;
  if(liveMap){
    const session=liveMap;
    if(session.entry===entry){
      // Let the child save the draft on the same channel as the header's 收起.
      if(!session.replies)return closeLiveMap(true);
      session.navigate('fold');
    }else{
      session.select(entry);
      if(session.replies)session.navigate(entry);
    }
    return;
  }
  if(page){
    const collapse=entry==='apps';
    page='';view='main';prev='';scroll=0;render(true);
    if(collapse)return;
  }
  openLiveMap(entry);
}
// Keep our own controls above floating extensions while open, without changing
// the chat stacking order. Leave a spacer in the flex layout above the input.
function lift711(app){
  if(!app.showPopover||!app.isConnected)return null;
  const slot=app.parentNode.querySelector('.slot711')||D.createElement('div');
  slot.className='slot711';slot.setAttribute('aria-hidden','true');
  if(!slot.isConnected)app.after(slot);
  const position=()=>{
    const r=slot.getBoundingClientRect();
    app.style.setProperty('--left711',r.left+'px');
    app.style.setProperty('--top711',r.top+'px');
    app.style.setProperty('--width711',r.width+'px');
  };
  const release=()=>{
    if(app.querySelector('.ac-panel'))return;
    if(app.matches(':popover-open'))app.hidePopover();
    app.removeAttribute('popover');
    app.style.removeProperty('--height711');
    slot.remove();
  };
  try{
    app.setAttribute('popover','manual');position();
    if(!app.matches(':popover-open'))app.showPopover();
  }catch{release();return null}
  W.addEventListener('scroll',position,true);
  return {position,detach(){W.removeEventListener('scroll',position,true)},release};
}
function attachDrawer(session,entry,send){
  const box=session.dialog,viewport=W.visualViewport;
  const app=sh.querySelector('.ui:not(.theme-out)');
  const outgoing=app.querySelector('.ac-leaving');
  const cover=outgoing?.querySelector('.jump-dialog');
  if(cover&&box.querySelector('iframe')){
    cover.inert=true;
    box.append(cover);
    session.cover=cover;
  }
  outgoing?.remove();
  const overlay=lift711(app);
  app.prepend(box);
  if(prefs.effects!=='off'&&!W.matchMedia('(prefers-reduced-motion: reduce)').matches){
    box.classList.add('flow711');
    if(!session.cover)box.animate?.([{opacity:0},{opacity:1}],{id:'drawer-open',duration:180,easing:'ease-out'});
  }
  const fit=()=>{
    const screen=viewport?.height||W.innerHeight;
    const room=host.getBoundingClientRect().top-(viewport?.offsetTop||0)-12;

    overlay?.position();
    const width=host.clientWidth,small=width<=580;
    const bar=app.querySelector('.dock-row').offsetHeight;
    const full=Math.min(screen*(small?.78:.68),width*(small?1.99:.73));
    const available=Math.max(1,room-Math.min(screen*.1,Math.max(0,room-310)));
    const height=Math.floor(Math.min(available,Math.max(310,full-bar)));
    box.style.height=height+'px';
    app.style.setProperty('--height711',height+bar+'px');
  };
  session.select=id=>{
    if(!dockEntries.includes(id)||session.entry===id)return;
    session.entry=id;markDock(id);fit();
  };
  session.sequence=0;
  session.navigate=id=>{
    session.folding=id==='fold';
    send({action:'dock',entry:id,sequence:++session.sequence});
  };
  const onKey=e=>{
    if(e.key==='Escape'&&e.target.dataset.app){
      e.preventDefault();e.stopPropagation();toggleDock(session.entry);
    }
  };
  app.addEventListener('keydown',onKey);
  const outside=e=>{
    if(!box.isConnected||e.button!==0||e.composedPath().includes(host)||sh.querySelector(':modal'))return;
    if(jumpDialog)closeTimeJump();
    if(liveMap===session){
      if(session.replies)session.navigate('fold');
      else closeLiveMap(true);
    }
  };
  D.addEventListener('pointerdown',outside,true);
  session.select(entry);
  const watch=new W.ResizeObserver(fit);
  watch.observe(host);
  if(host.parentElement)watch.observe(host.parentElement);
  W.addEventListener('resize',fit);
  viewport?.addEventListener('resize',fit);
  viewport?.addEventListener('scroll',fit);
  session.detach=animated=>{
    overlay?.detach();
    const finish=()=>{box.remove();overlay?.release()};
    D.removeEventListener('pointerdown',outside,true);
    app.removeEventListener('keydown',onKey);
    watch.disconnect();
    W.removeEventListener('resize',fit);
    viewport?.removeEventListener('resize',fit);
    viewport?.removeEventListener('scroll',fit);
    const b=app.querySelector('[data-app][aria-expanded=true]');
    if(box.contains(sh.activeElement))b?.focus({preventScroll:true});
    markDock('');
    if(!animated||prefs.effects==='off'||W.matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
    box.inert=true;
    box.removeAttribute('id');
    box.classList.add('ac-leaving');

    const opacity=W.getComputedStyle(box).opacity;
    box.getAnimations().filter(a=>a.id==='drawer-open').forEach(a=>a.cancel());
    const leave=box.animate([{opacity},{opacity:0}],{id:'drawer-close',duration:180,easing:'ease-in-out',fill:'forwards'});
    leave.oncancel=leave.onfinish=finish;
  };
}

const mapPoints={"0":[298.7823,436.01626],"1":[279.45,531.85],"2":[169.86866,292.90059],"3":[562.54091,492.24308],"4":[398.94,284.295],"5":[388.52847,141.15179],"6":[590.3,303.6],"7":[199.10079,530.1326],"8":[604,475],"9":[600.9924,365.18324],"10":[335.1511372271493,61.526139268416955],"11":[613.2069509974372,601.9257401662394],"12":[240.06357490664212,676.2843167324138],"14":[143.5,398.5],"15":[340.21611,511.2529],"16":[322.82374,512.04472],"17":[360.25621,469.39836],"18":[266.14059,476.71638],"19":[325.58933,531.14542],"20":[394.07455,490.60153],"21":[473.63,449.48157],"22":[540.91723,552.45531],"23":[618.85994,511.19526],"24":[389.93161,399.40678],"25":[343.77478,651.89095],"26":[352.135,380.13],"27":[277.4,520.55],"28":[282.46077,451.62486],"29":[169.87378,533.54314],"30":[393.35,564],"31":[342.66,439.31],"32":[287.24859,464.57072],"33":[215.72298,469.5684],"34":[368.72178,609.60257],"35":[359.6112,603.68591],"36":[289,531.2],"37":[237.08464,632.92772],"38":[379.26715,142.9335],"39":[405.88497,122.46202],"40":[500.51127,269.29432],"41":[422.405,416.6],"42":[393.41928,338.07857],"43":[322.565,328.405],"44":[338.87272,500.66938],"45":[330.87464,322.70571],"46":[331.44678,414.47839],"47":[323.995,408.83],"48":[320.79767,450.72516],"49":[312.62339,448.38331],"50":[312.01228,417.56906],"51":[360.76108,460.79785],"52":[300.40678,418.06839],"53":[311.89464,439.39429],"54":[350,433.065],"55":[321.09661,419.24169],"56":[274.40946,303.15607],"57":[360.91826,644.80935],"58":[521.89553,626.20874],"59":[653.825,389.06099],"60":[658.815,306.815],"61":[167.02287,548.43118],"62":[498.83849,135.13673],"63":[223.0198,455.47184],"64":[304.64142,256.13071],"65":[157.74836,187.02041],"66":[97.78933,295.2348],"67":[481.44527,503.52418],"68":[288.79369,153.70076],"69":[275.13039,174.68911],"70":[188.55627,233.74104],"71":[127,337],"72":[139.1,437.01],"73":[64.8,359.3],"74":[376.94498,519.7134],"75":[570,405],"76":[516.72606,471.76735],"77":[522.50166,407.61314],"78":[262.9,516.2],"79":[275.4,539.4],"80":[281.5565619640732,531.3950617354584],"81":[279.45,536.46],"82":[215.72298,469.5684],"83":[215.72298,469.5684],"84":[215.72298,469.5684],"85":[393.35,564],"86":[393.35,564],"87":[215.72298,469.5684],"88":[397.65073,123.66685],"89":[663.3525,389.71625],"90":[224.06707,623.59822],"91":[127.11033,524.92232],"92":[144.98,430.43],"93":[609.99,548.79],"94":[408.86915,551.36686],"95":[233.17028,204.99801],"96":[174.54584,603.9278],"97":[352.55142,391.51287],"98":[653.35,358.56001],"99":[403.995,379.43],"100":[178.55512,339.85302],"101":[467.34339,254.47491],"102":[267.72906,295.35685],"103":[442.62969,643.67547],"104":[537.70603,619.49243],"105":[149.268,525.1134],"106":[447.07505,126.80427],"107":[325.705,231.40501],"108":[115.89944,292.71073],"109":[556.33942,192.91527],"110":[382.16,355.16],"111":[386.84,359.84],"112":[382.16,359.84],"113":[483.5,673.08],"114":[359.62,438.041],"115":[349.95924,447.98047],"116":[352.985,436.795],"117":[335.02155,431.68511],"118":[353.825,446.455],"119":[330.51661,441.93179],"120":[332.73614,515.06382],"121":[331.72933,503.93593],"122":[335.802,526.114],"123":[305.01619,513.22602],"124":[279.45,543.88223],"125":[269.9,524.25],"126":[319.18603,528.67709],"127":[319.30589,534.1899],"128":[289.07589,413.14673],"129":[288.7718,411.52499],"130":[358.78722,469.71836],"131":[286.90955,460.5826],"133":[386.43975,134.13887],"134":[585.3,316.9],"135":[592.6913,578.31228],"136":[549.22659,616.58653],"137":[219.4967,479.49609],"138":[203.45139,540.46983],"139":[153.7927,397.39],"140":[145,320],"141":[379.40624,521.41241],"142":[398,555.5],"143":[605,486.75],"144":[606,493.9],"145":[555.10518,548.6351],"146":[532.87052,489.11027],"147":[334.42735,282.07354],"148":[328.26665,275.2288],"149":[334.06821,296.52861],"152":[217.79515,616.79805],"153":[244.33739,627.01226],"155":[179.38013,595.73847],"156":[227.7396,615.44761],"157":[351.08553,82.89139],"158":[379.25604,135.12645],"160":[383.31892,129.4103],"161":[444.43214,246.24357],"162":[480.92386,293.7395],"164":[498.47491,263.22294],"165":[464.74357,246.17714],"166":[458.28232,264.48385],"167":[405.855,361.47],"169":[412.99643,374.71285],"171":[581.8,320.45],"172":[583.35,312.25],"173":[587,283.7],"174":[592.5,293],"175":[590.5,310.35],"176":[591.4,317.65],"177":[296.25,321.075],"179":[287.94741,290.70518],"181":[295.48384,313.12732],"182":[195.89036,357.32122],"184":[216.42302,332.70189],"185":[186.88479,362.48343],"186":[194.84696,377.55898],"188":[393.82867,651.35676],"189":[339.47425,668.57263],"190":[362.16843,653.30465],"192":[588.91883,582.8077],"193":[505.11276,632.50012],"194":[531.26668,614.47108],"195":[650.26357,320.10786],"197":[656.05258,313.70482],"198":[650.35598,331.34696],"200":[157.41967,527.90544],"202":[142.56178,517.55998],"203":[134.72263,522.19782],"204":[153.74492,547.61296],"205":[453.44488,175.29145],"206":[466.63682,178.42501],"209":[447.27489,180.08194],"210":[223.61249,463.89566],"211":[199.41961,537.26584],"212":[193.09321,521.29769],"213":[302.12848,261.39304],"214":[273.14447,237.26723],"215":[317.06447,234.18893],"216":[334.51661,234.27678],"217":[272.49,230.685],"218":[109.78705,289.38556],"219":[104.34615,288.80287],"221":[101.52233,280.34395],"222":[157.00087,200.47552],"223":[399.23877,498.42047],"225":[425.26357,464.76286],"226":[488.98694,506.81588],"227":[450.44778,526.49336],"230":[554.70925,211.08518],"231":[556.14495,205.12169],"232":[581.94516,198.23246],"233":[574.37342,197.95021],"234":[220.49456,207.02995],"235":[246.76206,194.78993],"236":[254.0847,165.65874],"238":[274.01477,150.82761],"239":[71.4229,367.01835],"240":[155.65022,445.04335],"241":[155.65941,398.12634],"242":[383.09812,541.47173],"243":[397.04406,565.16019],"244":[402.40387,561.09539],"246":[622.5,487.6],"247":[521.33649,433.38981],"248":[264.0166,618.18732],"249":[313.68256,157.83601],"250":[310.43257,153.09797],"251":[307.17648,160.74031],"252":[431.71839,600.53245],"253":[553.1807,541.9399],"254":[588.16768,537.63636],"255":[270.22522,432.29473],"256":[249.90408,456.6202],"257":[247.87119,619.48121],"258":[419.9409,229.42756],"259":[462.55721,358.85597],"260":[461.38961,372.20225],"261":[204.94679,364.65339],"262":[170.73081,330.91106],"263":[657.62973,321.16947],"264":[164.73663,291.64417],"265":[267.00831,152.58582],"266":[241.09709,170.77054],"267":[143.5,398.5],"268":[137.21116,414.84333],"269":[393.5,538.5],"270":[615.7,491.5],"271":[338.855,446.185],"272":[353.825,442.675],"273":[314.135,408.635],"274":[288.66537,470.17514],"275":[310.52606,560.7203],"277":[285.61,407.36],"278":[339.125,426.95],"279":[324,414],"280":[354.16,432.315],"281":[263.37875,434.315],"282":[284.20121,414.82244],"283":[259.90105,633.34548],"284":[358,144],"285":[396.22214,132.50963],"286":[371.18804,152.33608],"288":[459.55215,257.17428],"289":[475.04643,257.05714],"290":[464.44786,263.82571],"291":[334.38214,436.54643],"292":[400.8833,352.46839],"293":[493.22126,343.40138],"294":[499.28665,339.00237],"295":[454.76949,340.62296],"296":[455.73231,365.4033],"297":[340.03495,468.90936],"298":[280.32359,472.24093],"299":[352.53,469.145],"300":[329.91016,490.09872],"302":[319.07401,432.05424],"303":[253.59392,464.62314],"304":[340.21611,511.2529],"305":[271.87,531.49],"306":[324.5861664185295,510.8604576816225],"307":[274.42752,451.02378],"308":[335.15,441.835],"309":[330.60286,426.82571],"310":[443.54643,235.28786],"311":[344.34415,446.79231],"312":[339.71643,431.21215],"313":[320.8275,461.42375],"314":[291.02517,481.97914],"315":[331.659,349.755],"316":[324.94772,335.76017],"317":[319.01357,321.47572],"318":[331.88429,448.69357],"319":[314.16402,458.13197],"320":[288.83950000000004,405.41650000000004],"322":[202.58197,378.03952],"323":[428.00181,606.16919],"324":[496.56732,633.23312],"325":[585.69615,597.50707],"326":[153.84991,511.41201],"327":[149.91003,548.68222],"328":[169.87378,533.54314],"329":[215.72298,469.5684],"330":[215.72298,469.5684],"332":[230.5,501],"333":[106.84098,283.02208],"334":[105.82356,301.4387],"335":[169.85329,285.98438],"336":[153.19037,196.77436],"337":[164.672,285.34689],"338":[390.28047,496.67364],"339":[440.674,508.68173],"340":[454.88883,532.88966],"341":[447.23101,472.92347],"342":[410.41291,518.46351],"343":[542.457,242.432],"344":[579.01051,215.72975],"345":[545.58503,199.98442],"346":[560.37899,207.24989],"347":[135.47,444.82],"348":[69.91715,347.41],"349":[383.75936,551.58902],"350":[395,552.5],"351":[377.957119,512.326729],"352":[571.56504,536.97922],"353":[646.37796,458.73832],"354":[588,449],"355":[471.32394,536.9691],"356":[586.1148178805347,490.60594736705843],"357":[562.54091,492.24308],"358":[447.40928,257.39714],"359":[400.14402,345.66804],"361":[335.485,446.185],"362":[330.94286,431.45357],"363":[332.033,509.52482],"364":[311.56196,471.15393],"365":[319.71197,414.48458],"367":[338.40698,522.79981],"368":[169.87378,533.54314],"369":[104.22869,268.16163],"370":[110.24082,275.56784],"371":[563.62844,195.76818],"372":[555.84974,214.30441],"373":[371.31666,147.99783],"374":[350.33472,506.32995],"376":[334.065,276.268],"378":[327.46,283.638],"379":[389.84234,291.14943],"380":[276.29283,633.13494],"381":[252.49859,612.98547],"382":[234.97727,610.70839],"383":[220.9469,594.06652],"384":[388.57306,150.42335],"385":[437.0361,265.2558],"386":[574.4,307.2],"387":[602.92,306.7],"388":[351.82746,530.35339],"389":[281.33611,443.10477],"390":[204.30645,384.6736],"391":[230.30809,367.51179],"392":[369.67519,654.56601],"393":[434.35884,646.68051],"394":[663.11341,367.94019],"395":[653.8105,368.001],"396":[155.80798,554.71687],"397":[127.31834,505.65623],"398":[175.95098,533.36023],"399":[182.01121,545.16769],"400":[118.25743,283.8591],"401":[581.07749,206.25696],"402":[546.79773,193.09771],"403":[70.33,320.94],"404":[621,456],"405":[294.89399,524.5],"406":[255.5091,520.1],"407":[262.5,508.7909],"408":[276.5,506.03855],"409":[289.25,503.6071],"410":[294.46608,510.4],"411":[294.75795,533.8],"412":[379.40624,521.41241],"413":[342.66,439.31],"414":[202.58197,378.03952],"415":[181.64994254827667,543.7818001323739],"416":[467.34339,254.47491],"417":[167.1587606575562,533.2036685562407],"418":[169.0037147688701,532.0951082871361],"419":[170.848668880184,530.9865480180315],"420":[169.87378,533.54314],"421":[169.87378,533.54314],"422":[169.87378,533.54314],"423":[562.54091,492.24308],"424":[609.3242882003784,472.35492092609405],"425":[620.7277228595481,508.3772016506928],"501":[241.02035,473.26103],"503":[388.61508,371.20982],"504":[559.42397,364.54102],"506":[445.69918,266.17215],"507":[307.82,248.31803],"508":[607.47758,282.26195],"512":[492.55069,319.82683],"513":[436.27072,228.45],"514":[388.12541,171.2468],"515":[400.36156,229.87169],"516":[504.16336,224.28239],"517":[481.92556,201.50367],"518":[488.01068,257.56274],"520":[452.82873,291.84272],"521":[464.90077,319.62266],"522":[459.97683,208.4805],"524":[498.21494,279.44401],"525":[475.70475,310.27419],"526":[311.64771,354.67429],"530":[342.50486,483.09407],"531":[369.28951,370.02381],"532":[302.90152,446.4145],"533":[342.47236,323.76518],"534":[314.42052,403.4],"537":[311.62435,567.70093],"539":[408.0696,561.99097],"540":[378.04287,572.82012],"541":[394.27275,564.15898],"542":[390.92543,572.01635],"550":[373.91449,400.66073],"551":[324.09484,198.33724],"552":[646.05345,290.89138],"553":[412.63705,399.20512],"555":[281.94551,224.61215],"556":[258.77687,440.31735],"557":[265.10353,255.83541],"558":[420.24411,365.59167],"559":[244.73449,517.54979],"560":[346.43672,221.041],"561":[550.31989,318.67729],"562":[240.91924,450.1202],"563":[489.75214,361.12923],"564":[475.5886,283.05484],"565":[253.71927,486.74369],"566":[287.57824,497.47269]};
function terminalPositions(s,all){
 const point=place=>mapPoints[travelPlace(place)?.[0]];
 const origin=point(s.时空.地点),now=s.时空.日期+' '+s.时空.时间;
 return Object.entries(s.人物).flatMap(([name,p])=>{
  if(p.分组==='在场')return [{name,present:true,place:'',historical:false}];
  if(p.分组!=='不在场'||!p.地点?.trim())return [];
  const historical=p.定位时间!==now;
  if(!all){
   const site=point(p.地点);
   if(!origin||!site)return [];
   const metres=Math.hypot(origin[0]-site[0],origin[1]-site[1])*45.55;
   if(metres>300+1e-8)return [];
  }
  return [{name,present:false,place:p.地点,observed:p.定位时间||'',historical}];
 });
}
// Only the host sees the complete plot. A reference date cannot prove completion.
function calendarDay(day){
  return typeof day==='string' && /^\d{4}-\d{2}-\d{2}$/.test(day) && day>='1962-10-09' &&
    Number.isFinite(Date.parse(day)) && new Date(day+'T00:00Z').toISOString().slice(0,10)===day;
}
function actualDate(value){
  const raw=String(value??'').trim();
  const m=raw.match(/^(\d{4})[-./年](\d{1,2})[-./月](\d{1,2})日?(?:[ T　]+(\d{1,2}):(\d{2})(?::\d\d)?)?$/u);
  if(m){
    const day=[m[1],m[2].padStart(2,'0'),m[3].padStart(2,'0')].join('-');
    if(calendarDay(day))return {day,time:+m[4]<24&&+m[5]<60?m[4].padStart(2,'0')+':'+m[5]:''};
  }
  return {day:'',time:''};
}
function projectCalendar(s,observe){
  const {日期:day,时间:time}=s.时空,lines=s.篇章管理.篇章;
  const flags=observedEvents(lines,day),states=W.__MJU_EVENT_STATE__.chapterStates(s);
  const rows=[],chapters=[],changes=[];
  const focus=s.篇章管理.焦点篇章;
  const nameOf=k=>lines[k]?.名称||arcs[k]||k;
  for(const [id,ref] of eventReference){
    const chapter=id.split('-')[0],done=flags.done.has(id);
    if(!observe&&!done)continue;
    const clock=ref.timePrecision==='reference'?ref.time:'';
    const due=ref.span?day>=ref.span[1]:day>ref.day||day===ref.day&&(!clock||time>=clock);
    const future=ref.span?day<ref.span[0]:day<ref.day||day===ref.day&&clock&&time<clock;
    const waiting=ref.pre.some(pre=>!flags.done.has(pre));
    const state=done?'已完成':flags.excluded.has(id)?'已排除':flags.blocked.has(id)?'前置受阻':
      states[chapter]==='已中止'?'已中止':waiting?'等待前置':future?'未来参考':
      due&&(ref.span||ref.day<day)?'未登记':'待推进';
    rows.push({id,chapter,title:events[id]||id,chapterName:nameOf(chapter),synopsis:calendarSynopsis[id],
      day:ref.precision==='day'?ref.day:'',period:ref.precision==='day'?'':ref.day.slice(0,ref.precision==='year'?4:7),
      time:clock,state,pre:ref.pre.filter(p=>observe||flags.done.has(p))});
  }
  if(observe){
    for(const code of new Set([...byChapter.keys(),...Object.keys(states)])){
      const group=byChapter.get(code)||[];
      const count=set=>group.filter(id=>set.has(id)).length;
      const state=states[code]||'未开始';
      chapters.push({code,name:nameOf(code),state,total:group.length,done:count(flags.done),
        excluded:count(flags.excluded),blocked:count(flags.blocked)-count(flags.excluded),
        selectable:Object.hasOwn(states,code)&&!['已中止','已结束'].includes(state)});
    }
  }
  for(const [id,c] of entries(s.世界线变动)){
    const source=c.来源;
    const known=flags.done.has(source)||Object.hasOwn(s.世界线变动,source);
    changes.push({id,...actualDate(c.实际时间),raw:c.实际时间||'',title:c.事实,
      source:observe||known?source:'',alternative:c.替代完成===true,
      scope:observe?c.适用范围||[]:[],constraint:observe?c.持续约束||'':''});
  }
  const sortKey=c=>(c.day||'9999-99-99')+(c.time||'99:99');
  changes.sort((a,b)=>sortKey(a).localeCompare(sortKey(b))||a.id.localeCompare(b.id));
  return {observe,rows,chapters,changes,focus:observe?focus:null,manual:s.篇章管理.焦点模式==='手动',
    canFocus:!!(!historyMode&&snapshot?.focusStamp&&W.__MJU_EVENT_STATE__.setFocus)};
}

// Reminders are local to a single chat. Never include them in a floor, prompt or export.

function terminalView(s,v,entry,resume){
  const {日期:date,时间:time,地点:place}=s.时空;
  const profiles=[[s.主角.姓名,s.主角],...entries(s.人物)].map(([name,p],index)=>{
    const {性别,年龄,身份,外貌,能力,关系,分组}=p;
    const portrait=index?portraitKey(name):'@player';
    const image=prefs.portraits[portrait];
    const base=index?'':v.avatar;
    const relations=Object.fromEntries(entries(关系||{}).map(([k,v])=>[k,[v.当前关系.join('、')||'曾相识',v.结识日期&&v.结识日期+' 结识'].filter(Boolean).join(' · ')]));
    return {name,性别,年龄,身份:(身份||[]).join('、'),外貌,能力,关系:relations,分组,index,
      birthday:index&&p.出生日期&&["心理定规","博士","手盐惠未","佐久辰彦","山手","铁网","亲船素甘","海原光贵","木原合计","雪莉·克伦威尔","露琪亚","安洁莉娜","马太·里斯","骑士团长","尼古拉·托尔斯泰","伊莉莎莉娜","查乐","克兰斯·R·察尔斯基"].includes(name)?p.出生日期+'（卡内自设）':p.出生日期,home:p.常住地点,
      custom:portraitData(image)?image:'',base:portraitData(base)?base:''};
  });
  const {portraits,...display}=prefs;
  const read=readingOptions();
  const automatic=v.side==='magic'?2:/常盘台/.test(s.主角.身份)?1:0;
  const initial={...defaults,reading:v.readingLayout?'novel':'original',
    motion:!W.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches};
  return {date,time,place,entry,profiles,name:s.主角.姓名,people:terminalPositions(s,false),calendar:projectCalendar(s,!!resume),resume,
    history:historyMode?.id??null,automatic,defaults:initial,version:BUNDLE_VERSION,
    canManage:!!(W.__MOJIN_MODULE_HUB_STABLE0457__?.open||W.__MOJIN_CARD_UI_STABLE0457__?.open||W.__MOJIN_BOOK_UI_STABLE0457__?.open),
    canJump:!!W.__MJU_TIME_JUMP__?.jumpCalendar,
    display:{...initial,...display,...read,reading:read.reading||W.__MOJIN_FLOOR_UI__?.getMode?.()||initial.reading}};
}
// Unsent messages live only in memory on this chat branch. Never store them in
// world data, prompts, exported saves, browser storage or a history projection.
let draftCache=null;
function readDrafts(phone){
  if(!draftCache||historyMode||phone.missing||!phone.branch)return [];
  if(draftCache.key!==key||draftCache.branch!==phone.branch||draftCache.service!==W.__MJU_PHONE__){
    draftCache=null;return [];
  }
  return draftCache.records;
}
function keepDrafts(session,records){
  if(historyMode||session.mailPending||!session.phone?.branch||
      session.phoneService!==W.__MJU_PHONE__||session.id!==currentScope()||!Array.isArray(records))return;
  const valid=t=>typeof t==='string'&&t.length<=360;
  if(!records.every(row=>Array.isArray(row)&&row.length===3&&typeof row[0]==='string'&&
    /^(私信|群聊)｜/.test(row[0])&&valid(row[1])&&Array.isArray(row[2])&&row[2].length<=8&&row[2].every(valid)))return;
  draftCache=records.length?{key,service:session.phoneService,branch:session.phone.branch,records}:null;
}
function closeLiveMap(animated=false){
  if(jumpDialog)closeTimeJump();
  const old=liveMap;
  if(!old)return;
  // Keep the same session through the fade. A new click can reverse it
  // without tearing down the frame or losing its temporary drafts.
  if(animated===true&&drawerMotion()){
    if(old.closing)return;
    const box=old.dialog,opacity=W.getComputedStyle(box).opacity;
    box.getAnimations().filter(a=>a.id==='drawer-open').forEach(a=>a.cancel());
    if(box.contains(sh.activeElement))sh.querySelector('[data-app][aria-expanded=true]')?.focus({preventScroll:true});
    box.inert=true;markDock('');
    const exit=old.closing=box.animate([{opacity},{opacity:0}],{id:'drawer-close',duration:180,easing:'ease-in-out',fill:'forwards'});
    exit.onfinish=()=>{if(liveMap===old&&old.closing===exit)closeLiveMap(false)};
    return;
  }
  liveMap=null;
  if(old.confirmation){old.confirmation.close();old.confirmation.remove()}
  old.review?.();
  old.replies?.close();
  clearTimeout(old.timeout);
  W.removeEventListener('message',old.receive);
  old.detach?.(animated===true);
  if(old.mailChanged&&!dead){badgeMemo=null;prev='';schedule()}
  if(old.changed&&!dead&&old.id===key&&currentScope()===key){
    // Defer replacing the bar until after the iframe closes, including during a theme change.
    choice=prefs.choice;announceAppearance();prev='';schedule();
  }
}
const expectedBook="魔禁宇宙 0.45.7",expectedTitles=new Map([["[规则]世界运行与认知边界","d34aec7e9d5e94fc1226744724b2dd579ee25a050bb01de0b9b7c22ba5a034db"],["[mvu_plot][规则]正文叙事与消息","cdb8b3a42bc58cee3e90f093674093164679fa678a575827734269933c4c5587"],["[mvu_plot][规则]对白美化","724bbdefc63b9c2ae764c1fb07015c5ddc724bc705db580bcb91bbe7c390fc6b"],["[mvu_plot][规则]技能美化","2aebb98fd711813d2bc796375d74dcc9a5ab3eb92812fa3fcc8e931ce4b710bd"],["[mvu_plot][规则]剧情模式","eb6c06af93a129a5089c2254ccaca27d1093a25726e260547021172899c1870b"],["[mvu_plot][规则]沙盒模式","c1d122a41f98e169809e9ed7805a5f78f2e27b5f48eb35d124dcb6bef643fd61"],["[mvu_update][变量]变量更新总则","eebdf4934b964190c548208a65c623186671b21f8713ce98528371de56b3539e"],["[mvu_update][变量]时空更新","8f60fe8ac67b952bdcc330570607a28761ada7e5261bd35e978787c89025c772"],["[mvu_update][变量]人物更新","55a6e38d691e9f2d387a0276275a54e36b08a1a436fe1cb1520eb72038695e44"],["[mvu_update][变量]能力更新","7badee2501ea7d0fb480c672a396d463f18b921a5b1f57983e9e4620f9dc1a6a"],["[mvu_update][变量]剧情更新","11ead1134e106a8398ae2979b56e4e4ee282b717dd8804747da13c551229dcbb"],["[mvu_update][变量]变量输出格式","49547e3f99e3f1f6bf9e57e8791c2160a8f8be9784a7c792b89629131daed992"],["[mvu_update][变量]跳时结算","ac042ced6d0e771ea7c1b73de2ca92045aef887553cf90c673c2c15af8c51d9d"],["[变量][InitVar]初始变量","a4028857880fba45d98b4beac4ff4c07abe7c98554e442ef8e49dd1d06243e17"],["[变量]变量列表","b591d97a40969c708ccc1d2dcd7e95f38e6b975a848b755e3838f78791a39c4a"],["世界观开始","f0f292c43bc7420963d482391746a3d88c438215feec91264271abdc0884c5a5"],["[世界观]科学","2a76e5d9068146ca58f6c580cae6a455aae90af12e518541dc1e911648d24bb8"],["[世界观]科学&魔法","5c6b173d4ac23b288f8564cc14a34715164f7631bc091e1b1c1a18da06dfd52b"],["[世界观]魔法","9699b049315f8cb3c551ad6d0c8b40154ae4e9efb1712684b67676f9b14b23fe"],["[世界观]学园都市","c108a6cafbde3dc93f6088deb3297df7c5a0d58d40d0f9b154a3e651668eaef7"],["世界观结束","60e1d342f1167e50a554223d3aec8dd43edd0aa8c7c2be4600f47b4c5ac74c1a"],["篇章索引开始","44d6eb7a1370e1230911b193262143da0ba191ca86eac94010371860307da5f0"],["[篇章总览] 原作时间轴","c30586982b263708ca41dc909d6e0a6e2b6d72ee88f11ec56438967ac59b3eec"],["[篇章ACF] 学园都市创立篇","989d195b5fa7cede543c5f4a2aebb30ace49f825df590887f24fccecfb30a3de"],["[篇章SIS] 妹妹篇","cfba7d8a11b802b953bfcc42750d64a4935efa2e9d14781977a50ea811246e48"],["[篇章LAW] 法之书篇","2bee19cb3c45699c7fa0dd989edb5aee632d82f434734e40d50b229db312254d"],["[篇章END] 恩底弥翁篇","80263f84bd263333e62d28444d6d60808ae51d8fe332a7292de569db01a0510b"],["[篇章DAI] 大霸星祭篇","6cd56f71c905bde2725d7f638cdfdea0cb57860b17c685b4ba20d88d4e2c70fc"],["[篇章IDX] 禁书目录篇","937176770636f59f6a00fede089e743ae79c89c63093307b3af9bddcfb084603"],["[篇章MEN] 心理掌握篇","d6c0be0c4591b996ac074d4604a379ef5b28ac576a5560f324211c650dbc996f"],["[篇章TRE] 树状图残骸篇","c0f67c759565d0e96d97ae247f7be9de2c84248ed016e36755cbacb82826e28b"],["[篇章LEM] 幻想御手篇","ac9ac92e0c012a2351463d35128d85b28f2242724dbc3650c115c91d63206684"],["[篇章ANG] 天使坠落篇","e4f7cb04e32358808ae05c26699cc280df3ec042ed8144dcd38217d604741006"],["[篇章MAY] 黑暗的五月篇","6ea3d9f69fbd5445d0a26b07f051438051f3a1300c0a83f3ce5f25e996212fe0"],["[篇章ABL] 能力实演篇","9e8e5b3a3d62235262d69a1dd736d11cb36a736fa799dd19deafa6ae14768a8d"],["[篇章BLD] 吸血杀手篇","d46b0cccba7057023efe85321dc49978d6eb255d14a5b3b3fdaf45f53b0f4f61"],["[篇章BSP] 大蜘蛛篇","fecdf5c4180da0f47551c56be69dcbc814aa15ba506ede2ccd88e5ed60f71acc"],["[篇章SIV] 卫星诱导车篇","e9b8c164a30021ddd64a5b111c31dd502af0b9c8c560576bc245d88ecc332196"],["[篇章ENG] 工科标本篇","8c07d9ae436466157d68f9d3f969f06a6f07fc39b51db8d43fadf93bd0a46110"],["[篇章POL] 乱杂开放篇","f453ae610d0f924880633b282896c2a050b2e95bb1f22402d02eb8f4546d0391"],["[篇章REV] 革命未明篇","690d068a9d70bc74374e44834fae85c90aea56508fb1a5586d61f6d41768c093"],["[篇章AUG] 8月31日篇","dc3449822b7852392925fc8b4738e95c80d3e9ce873c273d30f3625ff2b74eb0"],["[篇章HYO] 风斩冰华篇","5e9f40989129e430a7d1cb2eb5c7a07d75d0c14e38a8338467f16c6eae931825"],["[篇章NEC] 死灵术师篇","db1663761bb3aea0485f251d8ca6ff64aa636620841226315db7264cd7990df6"],["[篇章ART] 学艺都市篇","e278afd9b58f3e1d28a18ea8f6142f92dd5a970b4da8f761731c267173195a2d"],["[篇章RIN] 杠林檎篇","a0f69f5d5592e7999ece36bf9062802c8e7b89a2853cf651de1f174b55ba8168"],["[篇章MAR] 火星生物篇","5d71ca6806a2879fdc3d73b1bf28f139d08681887fbd27a1ab2a182c3ddbd296"],["[篇章CRS] 使徒十字篇","a94cb3758677db4670005f332c9baf925d1726f6737d86d064267f76c22a5267"],["[篇章DRM] 天赋梦路篇","56d2bfd90e9032e53ff3b31c02e0ded5c1c0f08fc415374dc5674994b237164a"],["[篇章QUE] 女王舰队篇","1412d072c2abef03773375958b34bcd41856fd020d19ba06e84c4b57b87fde2a"],["[篇章SEP] 九三〇篇","d13c64d5f249a2045c469c1563b16d1b027d404e752c2ebf86a1c524b3b6dc5c"],["[篇章BAT] 暗部大战篇","c35c73df8dce36ed67ce2defbaff5819ba1c8d203462c4570b264846049af76a"],["[篇章CWD] C文书篇","1903e0d472e78f145dc78d02bf0fdb8a296d2c1b457bfbf160d9e67b6f51431b"],["[篇章WAT] 后方之水入侵篇","46c1dad661e905fdc035432baa991b96dff6fc00aa0a1be2a012b5379468a3df"],["[篇章GEM] 原石拯救篇","a7d90d59741e8900b8458e77d78dc8fc1aa5ce37a1f5bfeb908fe72a7a778f6a"],["[篇章HAL] 不列颠万圣夜篇","7a2da1dd92a3e3df9b9b4539f211af13f9b929e086fb2b04273530732f8df8f0"],["[篇章ESC] 暗部脱逃篇","3d5801cee4206abfd16347122400711b1c1ce91085324c13840a9455681b05c3"],["[篇章WWT] 第三次世界大战篇","fa46e9d9ea4cdc47dda2c3ae24dcc1d95f8b750e495ba6c3041f43cad930ac12"],["[篇章NEW] 新入生篇","3778524a2f900c0003b7f36e62b89f4dcbb16e3cf4bafce9a212fe0de6dc9b9d"],["[篇章RAD] 探空仪要塞篇","d3b118e6727e9ae8e7680919ffdf874ef9f4ea400cda8c07871601e80a2e52d1"],["[篇章HAW] 夏威夷篇","59e89f67bb8b9ff375bd482bfbd61673312e38d091142b22427a6773daa28d63"],["[篇章BAG] 巴格吉城篇","6e62cecd6780af7de948557a4f90cd22451c9c1ac22be9f20cbc703500f80495"],["[篇章ICH] 一端览祭篇","bf5d55d637ccd898fcce8925645592ce00b7d583135d1b920101b229112d9c99"],["[篇章OTH] 欧提努斯篇","9b7a187d0589b9cd02dca5050e8bd004b171ec32ba5c963d7b4e3ac88baa71c8"],["[篇章HRS] 人力资源篇","7d194d722e91139f79866882fe36056cb6bfca2b7aaf547b7bb929db66070cd0"],["[篇章RES] 回生者篇","0ab7d5d528163e570201be3de4229e62fc2d825dbf9f8482dd0a1ab56e137af1"],["[篇章MON] 魔神僧正篇","0152a327255133888db8b9d30cc298ee43fa718768d85d59861042da84539460"],["[篇章GER] 圣日耳曼篇","0422e7b246da3700f50a79fa778350396ba7108eead160eaaef62946c47b9b48"],["[篇章KAM] 上里翔流篇","0eb3e5462d57dfd1b4ff926dde8c7b8656b456ca717da8eeb4107df80017beeb"],["[篇章HOT] 大热浪篇","15152d0d7686eca0360b3bc9d7ba720b564d556628be10325f73b638facbbe3e"],["[篇章RET] 上里归来篇","97e3ba1791996218ae98eef8e66c9b535fc226d37f5dcc340a22a4da388e8119"],["[篇章ALE] 亚雷斯塔篇","35d8aa849362ae5fdba45deb30c2f42ed6680bdadf7193cb98c7b40d8ffee2fa"],["[篇章CRO] 克劳利灾潮篇","930923dc9b2247886641cb3d6d5a03021d9a2c706dfb72c2a3053830c4b8fbe3"],["[篇章ARM] 演算战斗服篇","2d647c0d1bd1b1427bb04a2742c9f3958f05c529ce21e828f9eadb1a697ef083"],["[篇章GOL] 黄金黎明篇","5ce0498985d9e3f244fbd0f2996ae220964c1f559783e7202c59d0461e76edff"],["[篇章DEM] 大恶魔篇","1e0bbb2e708305bb41ef71dc63db14cac01a38906dd0e1597cad113683112e4a"],["[篇章DIV] 神净篇","71196a06a4b1946dce94f0f010185978b4ed38abfe6abe8398707c5b144e24cd"],["篇章索引结束","d829cb350095c90f620915fe671ef77b1304c3e2ef071e954f9c9178e5cc3b5a"],["每日剧情开始","a37b7eeceb10f371af7bd278f80800a98b78fdda22d82a8934e8d1019f9c800a"],["[621009] 1962年10月09日","77ab7cd97cfb60a95bc1c2a394bda7690ff6ec07f9381630cd6da4534c81a69a"],["[911231] 1991年（日期未定）","92fec2821591a26641face8bd596d5d52fcf7da673e84c231499e1e123a3fb86"],["[130101] 2013年（日期未定）","343ac6b592ac6311733510ca0c1079ec8e5078a52477c5a7ac9aa7a47e295137"],["[150101] 2015年（日期未定）","6f55bbecc54e3231c5a7aa01db01336adb60c4e3298d6397d0298d41166a6cdf"],["[160101] 2016年（日期未定）","0b845d71953b1634a27ace2c2d936bed78695abe0263f999b08d2562fcbc757c"],["[170101] 2017年（日期未定）","4cfb375a32d8109bd677bea325c6d57e07748212e903284653c83ab5d9e9844a"],["[180101] 2018年（日期未定）","8b7d60e2ea5b7d4cae5d570101ea1bf3e66f843d8820961c1b208864d98df5ae"],["[180401] 2018年4月（日期未定）","460c79f91c958586aa5d12bcc36e6a8209303b7bf784cb28780fa83fd2b6c162"],["[180601] 2018年6月（日期未定）","104a1e650fb6c3a937c310b8b2537c3b1757d823527cc7fd13eff77c9534eef1"],["[180701] 2018年7月（日期未定）","99ade4a74bbc1972330a95c6f862c7cc3b4569efd854bf53574c53c2fd1212c0"],["[180801] 2018年8月（日期未定）","9af674bc300c83e366abda7ddf503574457c98555bd689bc51c091590a08e419"],["[181001] 2018年10月（日期未定）","f129a96ce8a7e6cfe3d72cc4cc1d801ee7027c08afcee51ba7ad5fc449c2776d"],["[181201] 2018年12月（日期未定）","3b827e40e10450456b7a440fc17db5b7aaa8d243a25d3a3ce0f6e80d545b8943"],["[190401] 2019年4月（日期未定）","214bdcad350f7face4fc0d4a0087dcfc0bee44dcbf351659181dc198d214a7c6"],["[190511] 2019年05月11日","60db912f5aa7f9e4c7007d17b59bdeb3d37398cf03135b50a74ce2af438bfec8"],["[190617] 2019年06月17日","e09d237acfab93168907c0b4a378060f665d4c04032b7d9bd98f9b34095e9d9a"],["[190623] 2019年06月23日","e881ee0709dcf7eb1e3f66ce6f4f25a6e1979ceca8c20df254a553daa8692c56"],["[190701] 2019年07月01日","e0893202e1e80844c354c9c77de72a68f60d9e1550b42c89b6b418996e8cd29f"],["[190705] 2019年07月05日","fb3de06ee07a3fe2027e33047304375375ad3849b66445d4a4b24884e01fa2c7"],["[190708] 2019年07月08日","e6d218c72032860ecb11265506e4664a19c0cc0342fad2b9778a9894cbc79cfa"],["[190711] 2019年07月11日","115be04cdf2eb90aff2517f944c4ac8a54b5f249930a0678c04c3ad890c43f07"],["[190712] 2019年07月12日","f540e2d1eb5e9f7c4ca9486e9d390b765222c4f998498e856c0ea63f921ab88d"],["[190713] 2019年07月13日","e1c15949b5ed1eaebbd660e252ab46a495ccdfbcc4b9ccbdb99e168e6d816cc7"],["[190714] 2019年07月14日","975d5e2cc6bbdf7200e4b8f65c287854e6f70d9a00d8f2c7f8edab63fea7153b"],["[190715] 2019年07月15日","f37e49647a63ac73c0972834d1c9d8c7672158703db9597d8b69a8a836c498fc"],["[190716] 2019年07月16日","d696115b0edd0da14d0d9fa02dbe2ad28c4c32d0903bcffa92ae366108cd4be3"],["[190717] 2019年07月17日","b51f7ec587698a9545a0cc671cba2c9987c56a07e1b802bc057c4436598d57bd"],["[190718] 2019年07月18日","c004b2ef805e6341ee64aa3840c2ab92bcd7a054ed21cc75f926827775b8bb88"],["[190719] 2019年07月19日","945f0a6c0d1d1510a7b3b6a323e7181c851f638737c403ae81a0e2347ee1749b"],["[190720] 2019年07月20日","bfb7448a1fb012c8017e9f8ce4dd788088c33eaf163e51b2abd02d9c5efe5dc8"],["[190721] 2019年07月21日","39bbcaa9db6676536f427e3a175441a06da34913efb44b9251d151c72e7b8674"],["[190722] 2019年07月22日","3b21906d6e96e046640d22cb93d7aec927f40227af70f380ed20cf4f5b650c5e"],["[190723] 2019年07月23日","52935c0f2f256340077e3092ab14b60b391df5046b81abd114357be5757e3a28"],["[190724] 2019年07月24日","f5a43564d6020314317a7066cc059d5be646b2234d242bea53a1dade878e79b0"],["[190725] 2019年07月25日","1007159e830b21b1cf43267b2cde358dfe158af5429976ddd705ec4fb2816f86"],["[190726] 2019年07月26日","628dffcf0419ca80c39aeeb6f5c5f5adf475029e003d7c10f3f7af29943b4e5a"],["[190727] 2019年07月27日","916120f132344ca85e59019d45d3cac972c3ca39911b53245b00d1139032924e"],["[190728] 2019年07月28日","24bde88a5729d82c86c070ba1067a4bb503abb569e0321a0b37d186314af343b"],["[190729] 2019年07月29日","7cb10b3a8d9654100dc7e9b175a34d5f2fc602dca26195b63dea70fbaf858f60"],["[190730] 2019年07月30日","6562ae162c6915f1a2fffaaa2662e039abca1edcc648ce5381feb4f5f115fdf9"],["[190731] 2019年07月31日","001b732344cda1b0afc0245bb521c5d5273d0590dc862e03b84a2cfe8c3fb800"],["[190801] 2019年08月01日","4eb7e93d63cd43f1e0e78b1da5a3bece47a91594ffb35bac235fd0fe3bf603cd"],["[190802] 2019年08月02日","f2277e1eb48bdfe9c7a237fe3bc3de013930b50840d6acca00565bcb3d14cbcd"],["[190803] 2019年08月03日","8256632b55bbfe866d088b12b17f0cde4cf02d37cd46e4d6626bdc52640c0a1e"],["[190804] 2019年08月04日","a7f6a25fb9ed29974700c3eed109d06739f10ce56a2f984b018e94e230215a43"],["[190805] 2019年08月05日","c1b90a29567508769ae11453c981922f2661569d48298208b186006045f0a0b5"],["[190806] 2019年08月06日","6e21f507074994dd3e135622e384151155620cd4fd6fe09aacbb3183b37063df"],["[190807] 2019年08月07日","b6e1ce9adcf7ce13ea37723fbeed041ddde1f050766b6a75d19df9244722acab"],["[190808] 2019年08月08日","a57fe47de60a73a7a9a0223ef4cba262eab42e9941ad2844274810afcd544cfb"],["[190809] 2019年08月09日","19409739b18631ee2b78c353daac638444f8f7559384149631fcbb5f37982726"],["[190810] 2019年08月10日","c9f85a526b3db5a0bccd41eed9c106acfdbd722dec0d5fe0182ae77075490edb"],["[190811] 2019年08月11日","a2a840d7aeaaf9360ce44a87dee553a7fd1533300fa0fbd7377eef9688904266"],["[190812] 2019年08月12日","6df3a3b74f5598eae388fb35ee570ad77ab77ba24da8c25976cb10a59267bd12"],["[190813] 2019年08月13日","5cd446e74898002829738705b5b310ac0237804ab4898287cc8151c089cc88bb"],["[190814] 2019年08月14日","cf4e99214ad3761d4ff33c2d52d1de629220a6008a04c49774dd9abc48a239c4"],["[190815] 2019年08月15日","4805c346fd9390bdcc41e8d83eb19f14e246ec3ca3a8c773215d458aecb70156"],["[190816] 2019年08月16日","74bafe692db2be31f9ec8fe9512c8ee6ac05e2125a5c56e42f0dcdd120754edf"],["[190817] 2019年08月17日","433877e7df20bbf9f561e80b19400ac2eb659261b13c9548802a33851dac303e"],["[190818] 2019年08月18日","d6eca30c6d22fa7d24f5bfacd8985c0da6f2f3c3d7549b1ac18cba224629dea9"],["[190819] 2019年08月19日","dc95f84422f0ff57155c16b82299cd18ddbe136c430d2c66550dd77238539f7b"],["[190820] 2019年08月20日","cb9d97822635116cc5176d093da48906b47284bb937274e3b0f4b658680a836d"],["[190821] 2019年08月21日","711c99a41668338967e96e7c104e0869ceaea6a5b6bd6e6df687c5a39b2a897a"],["[190822] 2019年08月22日","f1afd5ba8a3f6558146484d1fc6b196342e9f8cc08e4570fc586812a7913ec5e"],["[190823] 2019年08月23日","672842f32408e3d6ad729c93e263342cce7c5a7e3461937876d990c7618060e2"],["[190824] 2019年08月24日","47a89cac1e2d3753d1afb22e149d2fa5b0bb04f88988e99ed777e2e28e178148"],["[190825] 2019年08月25日","6cde83a550928773a749d36eefae2f4d38c965eecd6eb59ec777e2349e9464ea"],["[190826] 2019年08月26日","76f6c758bb156112a3d329669706accaee9db96db10b6f5899dec8c5c4c0e7e2"],["[190827] 2019年08月27日","c600f325dc21b53645bccc88948817cb976d4cb4ab7bb2c10bc539ed6a52687a"],["[190828] 2019年08月28日","48207341ce27918d2daf1df9b69ec799d6f642d3b9523dc67a4963b66a8e45aa"],["[190829] 2019年08月29日","0b8f351ca7bfaee2f909ca89e20137030eafe4a3a08e3d365129e01b5fa935f6"],["[190830] 2019年08月30日","f7a2997b1657471b5c0a35cb34d5345138b5178553f133d9f5ea46a2a84f0395"],["[190831] 2019年08月31日","5c2e27d13dc75dfe67623738ccf42923f7443b70840b886b96c6de6cb950a39d"],["[190901] 2019年09月01日","bafef414dd666964040e837af8ae8bd7b547b99e8a301d6d8d4585b592d72b1d"],["[190902] 2019年09月02日","8d0ea955c1e2f841b4c020779487f9af14051815e50b79f968a7a93a56846bc8"],["[190903] 2019年09月03日","4f34e94ec80fee20a26734f5a93c4752db43fb2eb946360f4cf53f5a766c54ff"],["[190904] 2019年09月04日","921e14ebf78983b5dbde852c07773c29eae590313101cde034ab2dc6098836d4"],["[190905] 2019年09月05日","37339612480ceb6958faa99b404fea7f97f3f66e868f75567c4ab0e21c328458"],["[190906] 2019年09月06日","768985855e61228c97ceb6d8f6e81d6dc0be3dbb4557df9777956c6e06b89182"],["[190907] 2019年09月07日","f398bb4325de6cc9b7d0e86dbdcd89a2fc84be6c873cf60189d9a3c6c53f28af"],["[190908] 2019年09月08日","c107a9d121cf54f6bf89cceacba4e779a2fe7547c47d910f367d070d12d59bff"],["[190909] 2019年09月09日","05a1d99117695f213655d8820413c6fd692977860df7723508eb436c4eccce70"],["[190910] 2019年09月10日","88b9ff63e1fa5660e04434dc60c602e4574de0bc12802b195d926e391afd00da"],["[190911] 2019年09月11日","185cbd9d52b1837c735503aac510db650eef75f3e23df82abf7a4870c0942cb9"],["[190912] 2019年09月12日","5ea480b8c368b11483cd2574e10ffabff025bc7de56913eb043c874dc1e0c8e5"],["[190913] 2019年09月13日","c88e0086e296dba55a09eba627b3f9d6aea797220f4f02d11d00d5510778c394"],["[190914] 2019年09月14日","1e458d1ddb34620beb73492d2a29761b031f6d9950faf789ebd0c50b9b1f994d"],["[190915] 2019年09月15日","0beedc5ed9bccb72af36ff2218090f249a2569bdbb9ec5e4a159e75c123bc519"],["[190916] 2019年09月16日","6fdbc4700b0518c5d5626f0dd5ff760a3a0d59144db26eec49f3140e1c68d4a9"],["[190917] 2019年09月17日","cef8793b252116b95f4213c274dcd09c411859ae42c431417c9826279f07cb75"],["[190918] 2019年09月18日","faf54893da79a9d3d3900a79f025f825a712ffd4fe0cf5e804d42d5687065edb"],["[190919] 2019年09月19日","e6f5b8f83124c62a05e21c106cf26fdef447b9cc0495896a65919578ef3d1a12"],["[190920] 2019年09月20日","8aa5941bd72fa03ce2485b532539264cb20a35296d6d2e1755e449ea2697ba33"],["[190921] 2019年09月21日","d81f410ba7197146587ae3fb03061888f51b03093ef0dc33b3fe31160450bd7d"],["[190922] 2019年09月22日","fe98b4118e0a4e92b8257b0bd509f245b4aeb5890be95e96848b1843a584f91f"],["[190923] 2019年09月23日","a6c80d8cb9a56d266fa102142f0bd419ad7a390e74d0fd42eb40b0e19af7108e"],["[190924] 2019年09月24日","13577d8c28ba1e53a481664aac002a13649208b22ff6f380ed1e82a717ace3cf"],["[190925] 2019年09月25日","ecb9824da895a7dd464c07f4be1fcd9392e930f13906e1841294b3038586b19f"],["[190926] 2019年09月26日","4fd3b9d61b10bb2f32ac6bb93c7f6932b08b624f8c4cf6dcacc29422f0369bf8"],["[190927] 2019年09月27日","7be33f7b21b246cb92dde11b43f0ce6aa9a5f88f483889cd77e8a2cdaacd45dc"],["[190928] 2019年09月28日","692a2ed469eb54e5781961ff5f436ece73d72c9053f8816a152e8e07f1b05433"],["[190929] 2019年09月29日","b867c8f7f915c25f5c45a07dea9f5b859917c35d4a455ef4718bc28bcb96c203"],["[190930] 2019年09月30日","d12d0a21c1c943aa706fb652a77faba8fdbfd5dac10dc6151268785058ac98b3"],["[191001] 2019年10月01日","30b30265ce0b7eef9d14c99f9b87400e4a1325d664dbe603fcb1f04551b86b82"],["[191002] 2019年10月02日","02a8d1e19a747fd52e36eb25ad18eb58c9eb74f121ecab569cd7515db208fc89"],["[191003] 2019年10月03日","0823bd3416075a92c5e61166897e54e6279c84e1c3dc45742d6ab28822d4cd5b"],["[191004] 2019年10月04日","3d25236a8b333e9c1ea91027308509a96140d9f9d2b7cadc4551d906c0adfa37"],["[191005] 2019年10月05日","a9993371bf9615a891ee85c283169d10c487984c9b92711353f97b07a40f0fc5"],["[191006] 2019年10月06日","c5ed2b48e53e892678073e5121610ea611cf564866604176917eda9dd9468170"],["[191007] 2019年10月07日","2278b1308842ca5c6bfee0a753789080fdc795118593f024f9428296aac798b8"],["[191008] 2019年10月08日","0945caeed8d9984d04f03c33ead1a32a540589f68d9072e409b971d5ee655b5d"],["[191009] 2019年10月09日","a6fcaa78b4f9573701076ae261108a231d28ae282345a070d7000e9574686e46"],["[191010] 2019年10月10日","d58df0e0d537d95e03a1bee935f10b47b21675be86ddf480061bfcc98b358d36"],["[191011] 2019年10月11日","ebcc809e1a1ed2d00073ddb736e4a59e5da758a77654e1cf5f7a4a526867017c"],["[191012] 2019年10月12日","e1b2613777aba4e757060bf597654690600f71176ac604356ff4c5b2d047e304"],["[191013] 2019年10月13日","33575fff9cad840c707a066293a7657c718ad07f286b867a1c0c0fd8ea83d920"],["[191014] 2019年10月14日","acc3c8ba132f9c56eca004aa887890d36a6b13996368344ae3a6f5040c673e6f"],["[191015] 2019年10月15日","3798dd8b90c2b91beba0c1fc0c56de96750df5cce41e8e42c5279755823001b0"],["[191016] 2019年10月16日","5fe10da2b325e807baa78980ba52f00eed9e1c27ba9353a371bb6284c7a80f9e"],["[191017] 2019年10月17日","a187d4c1c860c096b192e10a4661224a536688d9ac6446d28069ba8142f535cf"],["[191018] 2019年10月18日","30a7b7f3b09cf2e847c97e03149951ae37c6452028beaf39c60d2991bd7d4a4d"],["[191019] 2019年10月19日","148550cd3c2f8d2ad67f511dc171f6eb2a1b5861f677a079030c8fd31bd42274"],["[191020] 2019年10月20日","8281244ab68dc2505bc0bc5e5a729d7892124d8889bcd80ac066d23c73ae1a4c"],["[191021] 2019年10月21日","fdc8adecaae04b2fdbf855ca648d0479b63b0ca40fd61287f3bace3e1a75964e"],["[191022] 2019年10月22日","8ddf5abf75e1f09d1007efa331808e355366ebd8a785654264bef1ea6fcb8e23"],["[191023] 2019年10月23日","a14621a13a0e26316feaae0354355cbf4d48c3779df769c2d961e46ec382894e"],["[191024] 2019年10月24日","de008082065a385823b104aeb492bb60c3c9a3f5aef44f61a4f90cd5be15e20d"],["[191025] 2019年10月25日","4f98fff29f8c093f1c24266d85e67468d984ada573d5c722e87409b1be234943"],["[191026] 2019年10月26日","cb8f25979507b36376381850e2a3b4a56ea47fec18e687c07df59578bb7e82e0"],["[191027] 2019年10月27日","c5963754a5f6707fd78fafc800243234b2754d8e0b111cce9f8898d00db56c01"],["[191028] 2019年10月28日","e4d11eee8b65c67776385307fe2d9b082ab6327d43f5412211c2c8a848e212b3"],["[191029] 2019年10月29日","212089b649e1ae5dbe662869b23bb3d94759c99598363c106f2c260e2fe13961"],["[191030] 2019年10月30日","3f986f94e9849bc3da8573e19b6244e91c924ac06302e1c71a0e5056dfa31165"],["[191031] 2019年10月31日","ecf1f6e59f3133e906c6c32f9a630e7a7403f8df4f71cff999b5668f849be251"],["[191101] 2019年11月01日","844c7261334e29cea80e3ec0c9d3270bd52319c5dded529e097bda402367b11c"],["[191102] 2019年11月02日","51acdf69e2d63b18c86c5860fffcc2344cdc986c6d269aecb33f217495ce1861"],["[191103] 2019年11月03日","632dde28d0833db0dcf1f9f3f442c4e825cb30b3cf00e8a3aa911724dcc2bfa3"],["[191104] 2019年11月04日","cd163fc26d062c03de13ca2544f38df6d22c004f0bdbb08bbdabb93f2fa36697"],["[191105] 2019年11月05日","522e492e72b083ef2a9d17df62e3f5bad2bba419c8e4daaae5877b0cb53ce766"],["[191106] 2019年11月06日","56999db19170eb65c8509fc2de0e530c0a319cb8eb2fdc8a2c72696640a14857"],["[191107] 2019年11月07日","61964cd0f4657dc09204d3b58678fcf732cd556e9cfef26caafa215d18a7f244"],["[191108] 2019年11月08日","6a9493b3fc3e82e5eb19f299c2e4e2c6e645717ed599b0bb5ea28c13a6e0a161"],["[191109] 2019年11月09日","435767a79aeaa7c1a623380ee23170a054a42a1fdf85b40b5bfc8096116b544d"],["[191110] 2019年11月10日","9406b06dc63c8ca322d8deda017f17ed076cbdc697f4a1cbd1f7e003fe3fb7c1"],["[191111] 2019年11月11日","33c3a2c56d3005b8dbe542f9a386ec2e276cf032c8c419e1c6615c198b04c317"],["[191112] 2019年11月12日","fac9083958a364f8a83acbd518b4cd477b9d420e90e934c8a49c73141f74dbcb"],["[191113] 2019年11月13日","ecf41906e9916d565dd6114f03608f6d00afda11c8508901f49deb366bf2e535"],["[191114] 2019年11月14日","d8340b9fa93e3b7281e4a387425aa4d0fc7a850b183cf4ab1dcabb47c8eb6314"],["[191115] 2019年11月15日","e202ffd346c1f5d3d943af204b6c7d8831124c4b9d2bbc41dd013cc09b930a3e"],["[191116] 2019年11月16日","a091efd99be519b59e299df98e39611ee1509c86bf620fa842256d863e3eafc7"],["[191117] 2019年11月17日","a4c2ea74d94ad70c1883a8053a1bbde6a4137f6978f9afc13cadabe1f59c13fa"],["[191118] 2019年11月18日","3c925810d374b978efb90876336bf1959012798f2b4ff4ecf7f89ea6ad61e0ff"],["[191119] 2019年11月19日","a3ba14f901b40ab93e1a32a8dc41b0eb231cab9a1a821a13468d74602001fd40"],["[191120] 2019年11月20日","4ec4ebfee8a85e0bc1a74e0b3c1fe5e8fb08d2f24988d040e4153e5ca398ecc7"],["[191121] 2019年11月21日","41c0cec05a7ab820608be968c25f57520883ada4155261e88a85194208cbf927"],["[191122] 2019年11月22日","5faa4cdc6fa5c3b9c60b847a58cc09d9f3505f6c62b32634f9f35c1accbb45b6"],["[191123] 2019年11月23日","4100e0c37159ff00c912e27b5f63aa5b950b7b88ed5cee52e2d18f804a764de3"],["[191124] 2019年11月24日","bca9f9be9d9e70fb00b7977efece0383659d8f77d43bcc7650a93f775bf37b04"],["[191125] 2019年11月25日","540762ee7d59cef40176225df27f14d80c5f269988bbfde5fb740a15413c4004"],["[191126] 2019年11月26日","7a56a0d6cc2a901046e0ad082f14b9f0d6054f44e67cd2841667cd249335aa3c"],["[191127] 2019年11月27日","5358e9a575850e2f96443bfb0c4eeccbb505081884646fc4a409c4358bf53396"],["[191128] 2019年11月28日","c21f0b857a802a1387907d1b79c7f8c549b9db19a1862bf3bad1a4c7601b2246"],["[191129] 2019年11月29日","9b143fb8e24b9097b54309a63543625857ffe4d22deedf5f924e3e21e5554171"],["[191130] 2019年11月30日","780fd0e78d79a4ca025b225e69b90210b92b7e65760e7ec5635682f7b4ad0f51"],["[191201] 2019年12月01日","677979990e0803294498c99d157ad8c115379592d197176c6579722af42655f2"],["[191202] 2019年12月02日","a7c5e4bd53d5d30fa0ac2b56e6031b7e823269e4c4b6fd224f9ddac2e5e21285"],["[191203] 2019年12月03日","24aff744ecc23e11c7d4688b29169240f34beef6a577290ff9002c5ef1b4a50b"],["[191204] 2019年12月04日","01aa5532ae2a391b47619ae83da1e16c6890ceec444a52b89ba72e18d7c3d535"],["[191205] 2019年12月05日","d83b142624f3f6268b5c1f537d820a21f9bb416bf2d02fa114b435e6aca86d86"],["[191206] 2019年12月06日","fd7691d17d8ec0331c7620c2f5fcd22645dc42ed54bc8e76ae6a19a0b0e41ea7"],["[191207] 2019年12月07日","fa764b6f295163c3cb24ff43ab38f42ac608f003bf3e8da3819eac97e58fed88"],["[191208] 2019年12月08日","c956facd4d49f059f5b7f6a71cadf24d21c9fe2bf0283783b8cf3015c92711bd"],["[191209] 2019年12月09日","b1004b4b20e066f5a015be1a2569ea6c28adcc1d9089c70bc87e8157ede50976"],["[191210] 2019年12月10日","e837ddd2765ba4f51156b37bd003e860a53d14e8415b0637ebf2f8b35b520af8"],["[191211] 2019年12月11日","80b5b0f37291260afa53bd8f6eb6937852932fb8b4d3bbffca87dce972f9bfbc"],["[191212] 2019年12月12日","b4d57096aa83d30820e4f0c73f0640b2b21157d0aa6acbd28485d18500d3d8b9"],["[191213] 2019年12月13日","08cf510e79189bbec5934af1eb824a4966790d620b57de98c9d12d2877fb63a1"],["[191214] 2019年12月14日","d1918489fdcf68f84d2d8d3d00f3b57b5e8522d6d8928993dd9ea49d9ab879de"],["[191215] 2019年12月15日","ea281833c52fb95389a0c7170ba7ca7b0db1130b60dd546fd771d8b5afb1bb7d"],["[191216] 2019年12月16日","bef672d54c8791f558045f25ee5e4bfb6f96bb47bee4bef9d8bd7f4899210abd"],["[191217] 2019年12月17日","9d2fcb8bbb7fd9b944e6be6f2bba773277d3399ef28e89016863d9e91bee1f54"],["[191218] 2019年12月18日","49b9e231e07c24450c60679117d1c6e597072c522a0f85edfabbe72c8a469e4a"],["[191219] 2019年12月19日","58b17d287c51dba8c320c99fb387d387fd64d4cc4d5399f547344c1cfe8856c2"],["[191220] 2019年12月20日","5e8a5ea29c44ebe83c902b750b61ddcda02b951745a0547c07094895130565d3"],["[191221] 2019年12月21日","cb7eeb5be321dbc881bdb9ca7065bf0c937f094f7408a88e51a921964f2b6710"],["[191222] 2019年12月22日","b6042fe0bc5594bf68c5b5745a01682513f72509f134588053c6426681a3916f"],["[191223] 2019年12月23日","6871de315f4e0d980458511bb26d90ad4a92be43bbb6143e4ff1bae2ffea2d0d"],["每日剧情结束","e73441a3ca4e6c9da57f06e335ade119eb190a82b88de6741ba9d8f82826bb26"],["角色开始","072f52be5f05b9779a8a0c05b92913a9d75cc22fec6fbe893767f882aa55c69a"],["[人物]埃斯特·罗森塔尔","7a5b87dcd15babc72b92b329da541022790da57bd46db8e2d9c960aae4d94968"],["[人物]艾扎力","14169dead7ba0d6ea9cc5f4e2544702c1792779311d22fe07b8dae601e14eaed"],["[人物]爱华斯","905d405f1f7fb14164aa6f9da05f672d965e850ea56822b2e383bb3d4dab1c12"],["[人物]奥雷欧斯·伊萨德","09256109060eda6da2e2a8428829a8d29470884506d51c7b5f6d8b042d40dd68"],["[人物]奥蕾·布鲁雪克","13f3a948148d1591ad3b6221f805214549d4e69643d13c85be291fb706a123a8"],["[人物]奥索拉·阿奎纳","2646bcadc374ea0279b1541bfb8b44c42b3f9b0e9924b08d74581dfbb9236637"],["[人物]白井黑子","78aa0f53b14b4bb2de0e0e02e6829afd2c1bb0c26840b49a2f6ef9d4297f263e"],["[人物]贝积继敏","6e38925417465d69e543a27d18125a02995c2de469eb8c63d06c4ae284229047"],["[人物]彼亚吉欧·普索尼","e1a38375ac4474c3fe1cdfa02acad62977e39085a0ab045008f554f92c6a5eba"],["[人物]滨面仕上","d6d1db5f757236454f6f1a8dfd84dc698df898e94cea74196df6ef49e4ba130e"],["[人物]布束砥信","830a1a0c9adda3afc84623e05a990e8c27c029d10b379fe457de162bfa24d8f7"],["[人物]菲布理","ea7f6033b34b63c6ee2bffde46722ec31f9b8835312c1e0d21eac9b1d1f134d0"],["[人物]珍妮","c17625489e30ff3248bc0f9d89b3a119e5aef51a42eae2b0a144d4837fabcf73"],["[人物]操齿凉子","2e382a995710ce5144b7b551b98c4ce4cadad156d8c1a88d5b12fecfab4ecaf5"],["[人物]潮岸","8da17592fe1434a0d52e07e764759f22b06bbe274c3e782c0607f1a50adc9472"],["[人物]初春饰利","3cb5557adac2e675530a4eaa948631ff89031a6abf307f8faa3fcce003f86ec7"],["[人物]吹寄制理","6ed10ccb24cf870b09c26c14c4076b5e256eb041e0cb52b56e467df58f6cdfb3"],["[人物]春上衿衣","2fb2f1ac4a4402d5104bd679fb0764dc3c02d8cf9947a431ba460ba90f5ba220"],["[人物]大圄","8efada480f52510860624b3c1a3380a41a03591fa4023ce7e212835e15e07e87"],["[人物]迪翁·福春","33b51b18e58f1c670e3f9d7a93ea4dc7004695ba17c33ba25fddae8c70a29b83"],["[人物]都市死神","cf973e6321bffdfa3401654423036fa9fe7040d60d90592e00a93596d42e8a1e"],["[人物]独角仙05","ddfaff62ed9b7e54bd1d434e1b8f97cd2d9b23ab840c42d352989b5ec731dac6"],["[人物]多莉","2ac2104ae7381bd1d29c761cd91ff5238e3233cf2cd54535e471cc511f2c3efb"],["[人物]帆风润子","53520a29d5a29385033532cb0acfc27a86883c848057c0c6f275849610760522"],["[人物]番外个体","8855cffd097814e837061e8160ca8d988d1b26103ccf87e2aeec4e3aabd927b2"],["[人物]饭栖莉泽","affccaae13340c349a597c5c6ac7a3d5102fc21f8a1e29f6db96aa8bf0fd3158"],["[人物]芳川桔梗","d7d8232ce09cbabde9a0a9611c80d77219c93ee342cacdc22403cf15b2ec423f"],["[人物]丰山琉华","a3a2c6c6b104750e6e8b2002edffd6fd2892679d3d95667bb1d21e6911691f99"],["[人物]风斩冰华","a9d64f8efdc1f1e0719d5081f36dd5a055ac27c0356a41d455564962aecc7814"],["[人物]芙兰达·塞维伦","f0db3e46ee8266df64020b600b62ecbde7364912a2bb624dd433a90bc610f2f8"],["[人物]芙蕾梅亚·塞维伦","fdb4c34382b2625d0c77299ceb53f63fe2629869995ea45553735ea20a830c74"],["[人物]芙蕾丝","d227037cdd91ffb9fe16bfb01d9fc14a0f1992e1ef1af2d9b535c100a4b6b23f"],["[人物]芙蕾雅","55c5aa7fc5f0941d284b8c7a46ee1936bace32fb00edb7cb1d0e7f168cd64c96"],["[人物]芙罗兰·克洛伊杜尼","be98b3befc43b0ab76f9c3ba68f29081adb3293d0e335e0322bbf3955eae7153"],["[人物]服部半藏","f8425454cf35cb6b3214221c2142687df4b993317e5ce7a08cb601c0c6455400"],["[人物]杠林檎","040e3f12e70ba7a38da509c323957471b30f50b018895f076cf901d2e07277a9"],["[人物]弓箭猎虎","aec8a1bb1b899459c74d8211cc71274077019a64a04dbdaafc5f01d173490982"],["[人物]固法美伟","c0d019eb7032f0f13971c512de6802f2206250234e78460dc37df578149f83fa"],["[人物]光泽惠味","570432a3e2ab9e61eaa474ce35337c559d319184099e980741e5bb267412f59f"],["[人物]国蝶舞结","687ef4858058ed72a508b2a862c055f820808c1678022929d43e38203609a59a"],["[人物]黑妻绵流","eaa5d0784f380fbc6a8c974ff5108296d218f708360398dd4ff8dde8395aeead"],["[人物]黑夜海鸟","d35d5dcab828730e6471173fd48aa226b753caef2d5ac2e5c5881d359a32fd04"],["[人物]后方之水","2e3fe0b53a368df0874ca3b9eb0c61cc6ae60b73453937fb028ef7a42fcb51a9"],["[人物]化生院明日香","e91075505f67886e471c687f5201b1fcb6b4ed9d05180c2cf1d8479afab70ef2"],["[人物]黄泉川爱穗","95758e88384c4a4f4092b9035eb52541ff51865ae01c72a517da4d7159e3b21c"],["[人物]灰姑娘","c321ef64009a46c41a434cf97ec4617ba553ecce8cee4f36d061093483d36054"],["[人物]婚后光子","295e5c6f11064ad8673e04d3acae89f3633e446468ce56d4bedb31f316b3ae4f"],["[人物]获冴","e25e481e6596d90002d2736bf5d9e3a75ab620fba46b4de6640ac526cbe62887"],["[人物]姬神秋沙","27f7b421543d20aba0febc536cfb827b488784882a731ee7f9fc326a86ad41f2"],["[人物]加百列","5f8935fc9931fdf3a408d7af6515bd67ed27d9ce4a7c40c2b383663c01f80c26"],["[人物]加纳神华","14bdabd736c6dc503e4c99e08a7d787acccc9627d4cd8da32a8d35350a23c49d"],["[人物]加巳野昴","ade41e17b6618a72aed8e1f22a123ea3bb0aebe34f6d30a515767afc22aa291e"],["[人物]建宫斋字","05892ac904459808bc309f1fe4389b527c8eebe8be7a3ce00bad1db0db55a931"],["[人物]结标淡希","4032d9821a566c71c57a602764d9c141a14de1e1656b08dd1f89a4822829c8f4"],["[人物]介旅初矢","5181d65ddd66bce9f3f7b53d1173797473fa5ab785586e94056675c15da8a420"],["[人物]近江手裏","2a725f83ba49f46133db627804dc2b13c855169341e7718c44343f0c50e9efcf"],["[人物]警策看取","874bac132b4cd41f0cd91bd6ed47c51ab8e2d65a4ca50d22f088c189aeb8c4f5"],["[人物]绢旗最爱","3f35e0c95f6b4159ab237b0b5e33f35d22eeb215bee526a399d031af0e1a2c04"],["[人物]凯兹·诺克莱本","1704cb0d1de88ee9c641bfe16fdc33962ff9dbaf9d5decf675a363c233c1b84a"],["[人物]口囃子早鸟","e0b633bd2b1f90b2793051ca8ee9cb4ec60fd2af1936e05ff81df54cc8310a1b"],["[人物]蓝发耳环","d10d047546cedd7e28eb005678f3c60a10b19cb8a67ef0618b8197866aadddf1"],["[人物]雷蒂丽·坦格洛德","df8c9daaac06381fa7bfb5fb9b9a29e8c20542a7f87f620b5ec934ed633784f5"],["[人物]蕾薇妮雅·柏德蔚","1c9fa5d5cd4d9ce099cfb96ec5ead2006c65774098ef7614820194b898930697"],["[人物]派翠西亚·柏德蔚","d0861cfc0e0863433d67ad4f57dcd7d03c740ec0ad2184918e5782e02dde4913"],["[人物]利普","d041a03d5addeb2d2baf3925b79ef34b519ba59e5890b705cd012f128d957207"],["[人物]莉莉丝","06dc92ea80e210026b34c014ec2ec70148e36e09aa9e59801ea220c9eed7ea1f"],["[人物]恋查","841841e68f6562dcc309935a1517d368e05453b2bcad6a42f420c34ff494c600"],["[人物]泷壶理后","0e1650e718f50c59c5f51ee6ef9dc8e7c65455582dfe0d9b407e89519d3ddcc3"],["[人物]罗伯特·卡崔","03b43146b733d387b09e6d8341c3be53196b10cc5866323487712d0a7ee6bdc5"],["[人物]萝拉·斯图亚特&科隆尊","978888c9a5bce7cba90c22a4750dc27de1a6517017419a0370c823d50c04e4c1"],["[人物]马场芳郎","e17b5ad37aa161766010a16244a7305102adf80b7ce5571b74ff265aac37c3bb"],["[人物]玛丽安·斯琳格奈亚","3cd17421876917ad196edde8add20cf1434d7fc17143af84f8cc616a6c28b01e"],["[人物]投掷之锤","e8dce3f4ea64f86303d057d3c6e3f983ac51a026e762a114e71260440c30c92b"],["[人物]麦野沉利","6075df23644d4b7dee1c0cd9e1ac88b5d0fda401030c3130da27a5aea92368fa"],["[人物]美山写影","143011e3dd4aaaf1f616417c1a5d582132b3feb8a9563100ea718b2cdd3d52ca"],["[人物]米娜·马瑟斯","84c08106b04ece60642d4d72a3d3c993ea32560cea3449ab70541fccdb34837f"],["[人物]蜜蚁爱愉","06846fa68b754c07c6e10af9347cc075ab007060ef4a22131c2b611315232cc4"],["[人物]鸣护艾丽莎","b4dea455dfde8aa84ef0582ade548472b017e50242bde9316a885c16171679e2"],["[人物]冥土追魂","09d0a2084e0cd8e819db081f871b6840abae3ac0872d1542aca13cfddff3b8fb"],["[人物]木山春生","b6c9b2e1cc9b18b1cdac7a695e19da4465c295274795f56a23f9f7c44f16a403"],["[人物]木原病理","896f65af4885f9d0e84572d78b7dcd8054543a0bd1c35852e5893f018dd33041"],["[人物]木原幻生","38f3520ceff47a7d80bdb4643b0ba42dd9e14f2cce81ee80c2bb9947093860d3"],["[人物]木原加群","46c5d09e438a23d0c234b1295d087fe19f3b3854205cfda3c0c6d2f84038f43d"],["[人物]木原乱数","bededc074f4f408fbb4462614673aeeccf26e2455119a38a5927a6a171227260"],["[人物]木原那由他","0246788f8ed038766dc95ea169c03c8c3731ecc4e006d0d66bb4a3384934d877"],["[人物]木原脑干","266ff04771b0622065848b172c79025aabbe1daa0a2df4f5cda42e8a7bf168e9"],["[人物]木原数多","aba15560a6ce701d252bf2dea05e95bf59141ffb4a490164c6a734254645b64b"],["[人物]木原唯一","69cb9cc8e1b14d9df054857bea32a5bebf60d087c1ce9a24168c07de96831ead"],["[人物]木原相似","822ad7cc717811e0f47f7bd2ada3bb1a42df294e50e2077493c49db451af7e7b"],["[人物]木原圆周","9c0aa319584dd4430da77795572a8848f1f7b599842429fc76c662c8cfb996c8"],["[人物]牧上小牧","eb3f816a7b93d28b0eaf0dfca42e310ae06a0d6b7e5ecfbf072eb62b0f5ca41a"],["[人物]奈芙蒂斯","8d28feb720eddf4887195449d1759bcf5f0d8158e2bf57e0e002671464c3216f"],["[人物]逆源质拼图545","8a51499753cad56140e894802ab8d46e6bd6c8cf13a64c6b0524f4c7946462b0"],["[人物]娘娘","9028f837a8ffab0eb76d276db0f7d09c6cd71b212d32e26417348c42c09452f6"],["[人物]欧雷尔斯","c9807349e8b047baa8cbbf13b315f6b83fc118b286fbcd7902df606465dfdc38"],["[人物]席薇娅","f8dd1dacea2cb8deca788b04e5181a24f78dc31d4ae99276ea7ef9366537f74b"],["[人物]欧莉安娜·汤姆森","4bc77656127d06990b4fb3d6abe5b5ec3357ca7cf97968eb5723a9336ab20e00"],["[人物]欧提努斯","aa82f43a009474f1e71ea60df6a2fc7c00b7fd0f5ad3166e487b7fd830a3b406"],["[人物]泡浮万彬","af565e39f10ea2532bffbd433ba8a30eeb0c82ac780ac8c9a79c989d10525e1e"],["[人物]前方之风","77d9bc254ab9f744e6b2ff6a8494535d377caa5d3ac5124282991db7429c0a8a"],["[人物]亲船最中","8957c5e0db2c39606c0cec35290306adbd95196da673b9daf63a15cde4e56b36"],["[人物]清清太郎丸","1c345484a6a3caad01d2383164f505bc85afdc4b3d3e498ade6e045e43c2c1b7"],["[人物]秋川未绘","5fd58fe45c489c8e071cee2142a3efb8217ebededdc7769fe7b2d447ca30c827"],["[人物]去鸣","21c60cf7d79c20579ea1c7510aa68dd77d8f26ce9d55d124e7a11ad1ae77b41f"],["[人物]塞缪尔·利德尔·麦格雷戈·马瑟斯","e9f3e4c9a5b16f4e6173f97b51684fb84d0f0f43b750645c1cfc93229bde872d"],["[人物]瑟廷德丝","54443c0beee14d8e9fe8b2253727c1342bd61a35bf6094dd7c6489bdeab2c48b"],["[人物]僧正","b4a26103ed6e57523106d60612067207bf79cb49fbc6682b6813cd7c09c33c2b"],["[人物]砂皿致密","4dea2c0c4c684d28cce187bbd9a762cd6731cc30cabd564a5c820030b868d19d"],["[人物]莎芙莉·欧朋戴兹","2a7d6e75663aa5387797d90275cea87bb90cfeb09a8b2968c8db767cbee5d522"],["[人物]莎洛妮亚·A·以黎维卡","45580dd5e3c2926a47aacb4c2575b2f3612f715961a33e5e3f3b380060283bb3"],["[人物]莎特奥拉·塞克温茨雅","374e27e4d7fc93472713002cadf188611374faff1fa7535b39e68cb045b0e412"],["[人物]莎夏·克洛伊洁芙","d223e01236ae479e96ba6c54497a4714e713c2e3826acb19875c2581ad32abbd"],["[人物]上里翔流","b5a84c4d15a38a5418c782c108a0fa75b2d7c4c031d32f49c830593747037b59"],["[人物]上条当麻","ac53c0432876abcf79d07074971a0ea01f5bfab81e2aad380cbf7972e4681675"],["[人物]蛇谷次雄","1e5d95cbcb1d8c2f11c74e2b3ee2a882c5dafde5f998e450d93fd701ce8cb676"],["[人物]舍监","ba87914ad9f87bcb4237bf95900183fbffec67e536f60ba1d1996f4be18553f4"],["[人物]神净讨魔","f394844220c7c063eb0f4dfc502451164fc03a7bd524f35f3161b412bd5e044d"],["[人物]神裂火织","fbb3ec22f3bc90e9e926d510dac42bdd7f18cde96fa3699600c709a12c6dd5a6"],["[人物]圣日耳曼","b394a1f78a260a6e013151b0492daf127e2d1d8232029f073c3b10fdd7642eea"],["[人物]食蜂操祈","9cb87d4e6e01387cc8633171d8495ccd73350d3e4dc12df870a15fb9c0723319"],["[人物]史提尔·马格努斯","e16b89802d31fba17dca6bee8da62439586aca767932c0b90aa06e122afd4cad"],["[人物]索绮特","dc47c54252825e4f5f7a151007cf73a7f047b95a8344557c916dd177dbadf048"],["[人物]泰瑞丝缇娜·木原·莱夫雷恩","a3938e67c5c52e23e312ad5dc42febf181b88263946d0e68f25838ca1fd0cd91"],["[人物]提克帕托","68b59fedde4b1bd34177041a4f78f31a55d5c30ba46c42141a5b6f58dbd08a12"],["[人物]田妻暮亚","39d8dbe8e9e930435a3a3cc034916d8ec727c7a7b75688a13214e8258d009eb2"],["[人物]土御门舞夏","6cdb5b52d138e448120542832d2b1a77b7952d8e8c589f54fa44c6a214d71459"],["[人物]土御门元春","4cd8fa1304bfd05ad2105e3b416f37c441a16cd7c143056e16e24e70ac4f6efa"],["[人物]托尔","ce628038c8f50bc7050529adf7f774c8109225623d8d9fd31b2d59c4f71de27d"],["[人物]妥琪特莉","32012e45816932f3c2c79d2883caf5e8a5379f0c8e02d1b745f0b6ab5e710166"],["[人物]瓦希莉莎","6b94abed3bca3917ac04735450a04558bd337f145f02363e4c83b58308fa2066"],["[人物]湾内绢保","590f82fec856088b69b5cd2800105b5993f724815d901ce64141a992b0574929"],["[人物]亡本里藏","31888c460b3e8738a9d7695eaf36c10ec40d05f7ca69e8764439f846755c0e37"],["[人物]威廉·韦恩·维斯考特","26e856f4f76217263b33d145fc4e2f7777995b4a142741630cbae704790915be"],["[人物]微细乙爱","be86c6e357c2b625b6162b3d723a752a2b74daa4d11bf820a76626d333d58396"],["[人物]乌特迦洛奇","c36ca4c53d81001405762b27c682497c29595950f0d8120124bbaf8350cb2a58"],["[人物]乌丸府兰","e89177391dfbdc1acc9e87eee2be7303a90391cfb89048ed8cd198051b0f78c4"],["[人物]五和","413963647bfb980919e28e3bd7a72a92e0eee8be7f3eaa949772904b2d3e735d"],["[人物]削板军霸","e16f22067b37699c6fc1e1b0d60e1936e23f6b0bc4fd8b3d6f72e4014d393ad1"],["[人物]雅妮丝·桑提斯","26d929f7350ea497737ec6bb78aa79834feb864a7c8a68667860b11e3b49e7e1"],["[人物]雅王院司","3771df731b2b7f7c6cf49b81291720a55fe7af54326e06b30da45aab71dda8c4"],["[人物]亚雷斯塔·克劳利","9b9f345cdddd39f9d63ca40059ec84bbfb7a800ae0d90126342e126fa24b00fb"],["[人物]药丸医月","b4cb94aec7c9792ea02e7313abea17ca4615d6a86e0ae09d767b4733c23426e2"],["[人物]药味久子","a9352b30ce3b795516e092525698d56cec5a5582287f5f4c59891e3379a43d53"],["[人物]一方通行","73e78ad1d122b58cd5dacd90dbea73a603e6a84fd55fee48f5f536f4e252084d"],["[人物]茵蒂克丝","43746414325f6bb316e319d6d55243edcfe642c305269e1dcab840a17ba592da"],["[人物]银色十字","ec351eb682e5626d64b8d59ee9eef15ba3b9171c08d9616ff41ae68167326bb6"],["[人物]有村绘恋","492913786a72ab36ff25c746cb44eaa35e7b6f96ef99187a833b87965de693b3"],["[人物]有富春树","f0e0bda86359557f3da1ed962021dbe39668df86b0b2ada886dbfb526f78577f"],["[人物]右方之火","5c01622836efaf87df4c0465a33c5da5b84c991b79b41b305fd3f975954664f6"],["[人物]狱彩海美","87696568ffdb4a4ce35644fcca91c310cff4795808006e0e6780c7bf410b8db3"],["[人物]御坂10032号","a9714ae815e344ef2ed3f52a33154cb386160859881f108422ec4b06dc153b19"],["[人物]御坂美铃","40d6a360020070405243c1aa440555627f5e396c3cde9fd438f5d5b0e4aa35da"],["[人物]御坂美琴","7b7c16592ed6955c9b8e7bc6826277fa1b6ca28646e079b45161a99079990900"],["[人物]御坂网络整体意识","be28686f5e6524e1ca92ead43439668e82f9f027368e4465691f23b8d4ea5fee"],["[人物]誉望万化","06a63bfc7bf22e3dab36b1c1efa9b0627629f9c22f858d346479e923688b0183"],["[人物]垣根帝督","5cc70f59fae9ea4d1cc22c5a9d1587a7fb7998d3831008d56d8bfbdc372d3615"],["[人物]月咏小萌","424df2f04c6d3875f1ddd5cd59ec6ce9da86124c7acba951722da85b06e7a2e6"],["[人物]云川鞠亚","08850accc1fcae86d4b9fbd03dbec45bce17b8b56bad5622e2b9926c0a76652e"],["[人物]云川芹亚","da0261415af542566f3536657728363257ba330c8a30c80286fa16e9374be012"],["[人物]枝先绊理","f49601b12af5cfd3ed310e106b286dc361abf3ef1f51e8fbbbbcc14608510c3d"],["[人物]重福省帆","e818e66f9dd03d3cd886a218ceeda1c183128f3d4cc65e510bf69938d4f269a4"],["[人物]最后之作","7598f8b5f5ab12ab70902e1b63a91282b2483510d2c4455f432da99e4eb10170"],["[人物]左方之地","e01b9aed6efe02b3e6092632711bb8873cb27206c9da5fc3376b6d783f88ec20"],["[人物]佐天泪子","d0f70b8067ba27c12149b1c9492c2efe8cbd11be601a0285d4508e6cee684918"],["[人物]作乐木鸣羽","33d33e082ea311a465be619090012c0fef318473925903345e5543de3ab50412"],["角色结束","75ecfc2b4b745ed04532f6e90c027b67eeb1bff25c586a9dec2bc46c637b473a"],["学校开始","1497962c938c01dfc1188b6c7e22be516a5cd3e220b14d24f781217fb6248f06"],["[学校]长点上机学园","9c129908c94344b5598756d5aafb8073423fe4a7eeb1387b695006c2f8722879"],["[学校]LH中高一贯学校","7ed389b78da7e803ce31e6a8b61ca423804ec120840b3f87616de1bbfedc8863"],["[学校]缭乱家政女子学校","331e53576f1538e2e1a2f2befc5a5bef310112058ecd01f32899c99bd0816e0b"],["[学校]M高中","d7c56fae596a74b76d2efb3cab0e73f48c452e4b89685d604095e33e32327f5c"],["[学校]雾秋女子学院","2347d30436b30f01d6f9db94030dbf678e86391b1b1c2c825bc484ec0a0df750"],["[学校]学舍之园","7f4a7deb2a99963173d739019982de061af0a4b26ce2533e66059eaf9a159b3a"],["[学校]栅川中学","f72af376ed01251b16cf2450da85f3d28a5788671a4a79b03fbe9650e346fa3f"],["学校结束","8671102ead683fe3353629d072c9574b7d75d08a86d7fbc10449ceee8ab39a9a"],["机构开始","96145d930222abe60767a0d1c6e2f4ecf0f6964e31439474ec279ffbb9bb8e98"],["[机构]统括理事会","cb1e5b3dbcb96c57e3ef9d34ca8ab7ba95d92d2e655c4324cde6dd97da918c3f"],["[机构]研究机构","0d2431f8ba8c5c6f0fa5d1f6dfb46f06de24e321ab2b34da95f199a80766fbd2"],["[机构]治安组织","81b2e016ed1bbb00e80c77c02b973b2ef2e9268987462b55e42e3b9243b21b9d"],["[机构]才人工房","8cb23c5a089ea341371ed4cc64a019acff25b41e8d234f35bb778a5f83380180"],["[机构]先进教育局","29021c855fbdec91550089e30de3540895b395188b23473b905a46a2e0775361"],["机构结束","2a749a265055e4e1b68b8fdc2f3a5283431ce63983bda5ee626ba79f1e2f8e8e"],["暗部开始","137fe957b3491ce3defcdb8d7185e4a8ba1d3a1d9e97e6106ababe9f8dea34dc"],["[暗部]BLOCK","1b259e1021ed2d1741e780ed225ebafcf5a2d4b07850b44132214cdadb842505"],["[暗部]惩戒处分","532801f0b9a5a8bde90681885e8f77ee59e259825c1990607986a8dabdaa80c1"],["[暗部]GROUP","74c662f72534d04918aa69376f00b75a57cbd4d4db5e1be95b6b5fc2f2ebb3ef"],["[暗部]ITEM","07f9989557db54f5343e980a254758247c8fb401fd0ba1feb387fb9aab643625"],["[暗部]猎犬部队","ce0085a2dfbd210d996cf6cfa854da5037966ba587d1a785947d3d6bafa24256"],["[暗部]MEMBER","5fcc02e88e97cf0a72a52564306e9e1834f5ee8e04ae40587fcd62c89c1d03b2"],["[暗部]全餐","634d43ae1298b0f2b05663abf9d5c674694c9ef43666a66b638d987a39eb4071"],["[暗部]SCHOOL","a9b3aa9ebf4243442ec590d53c72a1107c62fec64a5804f5d34f79b2892b1988"],["[暗部]食尸部队","14b1b0e06c4a9c835a9bfebc4886cb5f8b146447bc309cd84db49c111489eae3"],["[暗部]迎电部队","de676d22e54b755085f77395b8f825232346cbf3bd6c95406139ef1761ea4f17"],["暗部结束","61e03540c95f7acd3bbaacd3763e60c7dc87388c474afae17f8174d2acde8aa2"],["教派开始","e0888332d72b001dd0d26c87cef153075192da54bae443c33bdd75f37f1ae8f4"],["[教派]俄罗斯成教","aae741699596bf136a12ca257d3208e58debcf21d5a51d8073d46c24e83b6610"],["[教派]罗马正教","24e405f52c0b0e6dd9163cfb5c1e1937e12515f7a3aae77629ce400fa792cfc7"],["[教派]天草式十字凄教","d99cf945223f0a14b0bee2c7090318abd182f4d66557eddb3fc26b5111dafe9e"],["[教派]英国清教","c024440e309bc6e82c2a9ec7fa3d40a15360a782a04fad9deb357d85ff3af1cf"],["教派结束","3c1b04763b50d2ac6fe6f703beea96e14c6eca70d693ad7f2c22dff094bc8895"],["结社开始","c2c27eccbd89675bb553b7713c83418f4a343796539cfec36d3bc53d6ff389a3"],["[结社]格雷姆林","48cffaf76dfd2d74b2d302a6d5702dba58833897e7a1e03d1383b11bf66f0d23"],["[结社]黄金黎明","6809b5f34aad275d608af839a8291989142fc9da41d4c1711be093fdd30c8fc2"],["[结社]黎明晨光","a823484abb6e02fef851f62799d78a9c8d7fca6111b122c36ce988041ff9c6a8"],["[结社]拭暗晨曦","5d0e67e58125811e19d4b0ec75e8b48cf19b80e297bb15cc309ee31eb5b34c60"],["[结社]有翼者归来","465d744e2ab2493906dd94ff9df38aef2171dafd9044d1726cd2787ae407b943"],["[结社]真·格雷姆林","ae9cbba85b35ff7bcc15025d943ff60fdd3fefe186f10e5b39e208461db0ed02"],["结社结束","5b0f6d5b27838ccb9257d64d973e28444dec399fbaa2d775fdd1ac2243190748"],["国家开始","3fe062ac96551e919dd38cdfc2b51aad0d9e32623755c9dd0eaff147803d53ce"],["[国家]俄罗斯","a6951b2fd4f0170c43d415c8dc7a5f709325c0e8a1650114880e0d2299a4fc4f"],["[国家]伊莉莎莉娜独立国同盟","d20fd65e15c46f5261dc628f77c85d0d5e93b1f02cd5cf6403399eb088de7831"],["[国家]英国","b8962782c01628a5ce61a058a8de1a05483702e860d8212fe19d87084e4abb90"],["国家结束","143cc08b263501ca8dad9d88edaaf1b23d24e2fdb0fc8b1c3ea707858e1dd82a"],["地点开始","dc77fc4933c1843077b530ccb281527b5d69345cc709f4c28383d409a0860b01"],["[地点]巴格吉城","c0a04d8fd2a0588e542693793d3a0fa7a2824e1cccac30f33f20d1172849e906"],["[地点]博览百科","73bfd3cd1a1082f4f68c93428cc41b554b16e07110e6a8e9b71954dd2b20c0c2"],["[地点]常盘台学生宿舍","d6fe6c627bc6e1e86aa53940c85b349f8375de38b04c7dfd909e900d8d0f6a22"],["[地点]超级度假胜地安泰泉","a2952d2f477c0bf3116875bff07a5e54f69ce8e7b712a0c71e96ec217c6b1e98"],["[地点]第七迷雾","0645559dfc978dd8dff6867de73a25a54e63c8379ede1d65a9506e542669df02"],["[地点]恩底弥翁太空电梯","4b45167eac5e6072fed88fea5cefbc8058c89350d65596d88c6250de09f9e95c"],["[地点]风纪委员第177支部","3fd7be39648f75f16f790eef142bed544228fe541db1f8811f83739b592a75e8"],["[地点]类钻","52c35bb595a048a4c9989c6e4a1465e78af1cf5c3344e881f0d4447f820184c2"],["[地点]没有窗户的大楼","31ba85678de524f42357fcdb00f0f99d9b29c8b0ca9db7387579f95551020081"],["[地点]冥土追魂的医院","82711ab87e086785c9813bf65201416e335b412a5be4ec6277103acda4c42153"],["[地点]上条当麻的宿舍","57be9061e8fe896f70886d2938269a9b315368f5befe1ab70be3a7e509284b80"],["[地点]少年感化院","c13581d46b381a9b5179116abff9e9a73a7d286ee3f74261af159ead51700dfc"],["[地点]特殊犯罪者成人矫正所","0bb29f18cac637a0354cbdb0f3fcbd897805358c14cdc913e74d1cc22386604b"],["[地点]佐天泪子的公寓","dd85f585a147114c3c10863dd036c7ff4db2b4f7e2612d0166da9f97d1247c36"],["地点结束","40f08679ba4f7e5abb0c0ae011413948d6518c15898d22f97cbd326fe23d0ac7"],["名词开始","0da81b17c2be9b43bfabf22b08930da0f44d400322abd8a7ed1fb3e57a76f6f1"],["[名词]超电磁炮量产计划","2ea9b302cdf6dd45316b2a624d6e905802dd33d114072f2080c7dfd67fdc3dfd"],["[名词]对魔法式驱动铠","6d7353359aede4a87a889be03232fdf9e1dfa6a832c1a19886bbbc3c8075b1ab"],["[名词]工科标本","ca0fb9af4396264c6f08b24f4a90f3c43689ba91aed1f113120de1975192d5b2"],["[名词]黑暗的五月计划","0a0debbf8d3b74e15f724b36b232109ec79026ff5dae8124ff6e4322d7993712"],["[名词]幻想御手","db37da1667be23a94fdeccf4e9e0c019626896c6a19123cb0bc73b7579172cee"],["[名词]克劳利狂潮","969522376329ed0436b886a0aaaf7c1d341f3bce3fd13f0c4abe499348e59e63"],["[名词]抛弃物","ded1b202dc2266d5160c39939b57ac8080e8151c2f5ce828f7338fcfc59592f2"],["[名词]书库","df1d4ab69b0034c3582d256f5d8cde1ec710da9bc83def8e994ab6e715997d9b"],["[名词]天使坠落","165790042e7b7707036546c9720a584041897e593c682fa41a445ab6eaf33629"],["[名词]修格斯样本","8a6e312de555fc2486bcdd8752c7ee92b22a1687526bec4d79ceef09d8d81e31"],["[名词]演算战斗服","1c3237747e183f5d31c3c94725426d1726a466b2bab42fecf670429ff7549e79"],["名词结束","64a967ee021fadab5370a8bc65cf07fd7ca03ed983a7d21ce57f9f2f23d2546c"],["生活开始","08ccb5580fa4fc5aa638d78b53dac08bbaafcf51a5e54fa9931065aaef40588d"],["[生活]餐饮","2154c4eff52dacd27856b36d419a11142e0dd3248954090b78b60482aec20928"],["[生活]节日","ad05bf5c776d11b526226a0153fb975d50a432c0c5eb10e3946066a66fbe9a5a"],["生活结束","143f3fb68b73e220312f786a7066927090737982f20404c4d1fec403a4d0c9e8"]]);
async function compareBook(name,book,expected,expectedBook){
  if(!book?.entries||typeof book.entries!=='object')throw Error('无法读取已绑定的世界书');
  const titles=new Map();
  for(const entry of Object.values(book.entries)){
    const title=entry?.comment;
    if(!titles.has(title))titles.set(title,[]);
    titles.get(title).push(entry);
  }
  const missing=[],duplicates=[],empty=[],changed=[],checks=[];
  const hash=globalThis.crypto?.subtle;
  for(const [title,digest] of expected){
    const matches=titles.get(title);
    if(!matches)missing.push(title);
    else if(matches.length>1)duplicates.push(title);
    else {
      const content=String(matches[0].content??'').replaceAll('\r\n','\n').trim();
      if(!content&&digest)empty.push(title);
      else if(content&&!digest)changed.push(title);
      else if(content&&hash)checks.push(hash.digest('SHA-256',new TextEncoder().encode(content)).then(bytes=>{
        if(Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')!==digest)changed.push(title);
      }));
    }
  }
  await Promise.all(checks);
  const describe=(label,items)=>items.length?label+items.length+' 条（'+items.slice(0,3).join('、')+(items.length>3?'…':'')+'）':'';
  return ['已绑定「'+name+'」',name===expectedBook?'书名与角色卡版本一致':'与随卡书名不同，预期「'+expectedBook+'」',
    '匹配 '+(expected.size-missing.length)+' / '+expected.size+' 个标题',describe('缺少',missing),describe('重名',duplicates),describe('正文为空',empty),
    hash?describe('正文与随卡版本不同',changed):'当前环境不支持逐条正文校验',
    hash&&!missing.length&&!duplicates.length&&!empty.length&&!changed.length?'随卡条目正文全部一致':'',
    '技能美化规则'+(titles.get('[mvu_plot][规则]技能美化')?.[0]?.content?.includes('固定能力名→本次招式名')?'支持具体招式':'未匹配新版格式')].filter(Boolean).join('。');
}
async function checkBoundBook(){
  const context=ctx(),avatar=context.characters?.[context.characterId]?.avatar,scope=currentScope();
  const binding=typeof getCharWorldbookNames==='function'?getCharWorldbookNames:W.TavernHelper?.getCharWorldbookNames;
  if(!avatar||!binding||!context.loadWorldInfo)throw Error('无法读取绑定信息，请检查酒馆助手');
  const {primary}=await binding(avatar);
  if(!primary)throw Error('未绑定主世界书，请在首页「游戏管理」中绑定「'+expectedBook+'」');
  const book=await context.loadWorldInfo(primary);
  const result=await compareBook(primary,book,expectedTitles,expectedBook);
  if(dead||scope!==currentScope()||(await binding(avatar)).primary!==primary)throw Error('绑定已变化，请重新检查');
  return result;
}
function parseDisplay(text,allowed,initial){
  if(typeof text!=='string'||text.length>8192)throw Error('请选择小于 8 KB 的显示偏好文件');
  const file=JSON.parse(text);
  if(file?.format!=='mju-display-v1'||!file.display||Array.isArray(file.display))throw Error('不是魔禁宇宙显示偏好文件');
  const result={...initial};
  const keys=Object.keys(file.display);
  if(!keys.length||keys.some(k=>!Object.hasOwn(initial,k)||!allowed(k,file.display[k])))throw Error('显示偏好包含无效选项');
  return Object.assign(result,file.display);
}
let template711;
async function openLiveMap(entry='map',resume=null){
  if(dead||liveMap||!snapshot?.s?.人物||currentScope()!==key||jumpDialog)return;
  const s=historyMode?.s||snapshot.s;
  const data=terminalView(s,snapshot.v,entry,resume);
  data.phone=phoneView(s);
  data.unsent=readDrafts(data.phone);
  let access=tripAccess(s);
  data.travel=tripProjection(access);
  const dialog=D.createElement('section');
  dialog.className='ac-panel';dialog.id='mju-drawer';dialog.setAttribute('aria-label','状态面板');
  dialog.innerHTML='<iframe title="学园都市状态面板" sandbox="allow-scripts" referrerpolicy="no-referrer"></iframe>';
  const frame=dialog.querySelector('iframe');
  const session=liveMap={dialog,id:key,observing:!!resume,stamp:snapshot.focusStamp,history:historyMode?.stamp,changed:false};
  const active=()=>liveMap===session&&!dead&&session.id===key&&currentScope()===key&&session.history===historyMode?.stamp&&session.history===W.__MOJIN_FLOOR_UI__?.history?.()?.stamp;
  const send=payload=>{
    if(!active())return;
    if(payload.action==='phoneSync')updateMailBadge(payload.phone?.rows);
    session.replies?.postMessage({mju:2,...payload});
  };
  session.phone=data.phone;session.phoneService=W.__MJU_PHONE__;
  session.refreshPhone=()=>{
    if(!active()||historyMode)return;
    const next=phoneView(s);
    if(next.branch!==session.phone.branch||session.phoneService!==W.__MJU_PHONE__){closeLiveMap();schedule();return}
    session.phone=next;session.mailChanged=true;
    send({action:'phoneSync',phone:next});
  };
  function fail(){
    if(liveMap!==session)return;
    closeLiveMap();W.toastr?.warning?.('终端打开失败，请检查浏览器的 gzip 解压支持。');
  }
  // A route opened during startup must not keep an obsolete "not ready".
  // Only upgrade an unavailable preview, never rebind an existing approval.
  session.recheckTravel=(manual=false)=>{
    if(!active()||historyMode||access?.stamp||session.confirmation||!dialog.classList.contains('ready'))return false;
    const next=tripAccess(s);
    if(!next?.stamp){
      if(manual||next?.reason!==access?.reason)send({action:'tripStatus',travel:tripProjection(next)});
      access=next;
      return false;
    }
    access=next;
    send({action:'tripStatus',travel:tripProjection(access)});
    return true;
  };
  async function maintenanceRequest(m){
  if(historyMode||!active())return;
  const op=m.op;
  const reply=fields=>send({action:'maintenance',op,...fields});
  try{
    if(op==='workshop'){if(!W.__MOJIN_ORIGIN__?.workshop)return reply({message:'请启用命运建档脚本'});W.__MOJIN_ORIGIN__.workshop();return}if(op==='book')return reply({message:await checkBoundBook()});
    if(op==='save'){
      const panel=W.__MOJIN_MODULE_HUB_STABLE0457__?.registry?.panels('status').find(p=>p.id==='save-migration:migration');
      const exportSave=panel?.actions.find(a=>a.label==='导出完整游戏存档');
      if(!exportSave)return reply({message:panel?.rows[0]?.[1]||'请在首页游戏管理中启用存档扩展'});
      return exportSave.run();
    }
    if(op==='export'){
      const display={};
      for(const k of Object.keys(data.defaults))display[k]=prefs[k]??data.display[k];
      const link=D.createElement('a');
      link.href=W.URL.createObjectURL(new W.Blob([JSON.stringify({format:'mju-display-v1',display},null,2)],{type:'application/json'}));
      link.download='MJU-显示偏好.json';D.body.append(link);link.click();link.remove();
      W.setTimeout(()=>W.URL.revokeObjectURL(link.href),30000);
      return reply({message:'已请求下载显示偏好文件，请查看浏览器下载记录。'});
    }
    if(op==='import'||op==='portraits'){
      const portraits=op==='portraits';
      const display=portraits?null:parseDisplay(m.text,allowed,data.defaults);
      const count=Object.keys(prefs.portraits).length;
      if(portraits&&!count)return reply({message:'本局没有自定义头像'});
      if(!W.confirm(portraits?'恢复当前聊天的全部 '+count+' 张自定义头像？此操作无法撤销。':'用文件中的显示偏好替换当前聊天的显示设置？头像和建档选择保留。'))return reply({message:'已取消'});
      if(!active())return;
      if(portraits)prefs.portraits={};
      else {prefs={...display,portraits:prefs.portraits};choice=prefs.choice}
      const saved=savePrefs();
      session.changed=true;
      announceAppearance();
      reply({display,portraits,message:portraits?'本局头像已恢复默认':'本局显示偏好已导入'});
      if(!await saved)send({action:'temporary'});
      return;
    }
    if(!['usage','repair','clear','log','route','diagnose','check'].includes(op))return;
    const ui=window.__MJU_RELEASE_STABLE0457__;
    if(!ui?.maintain)return reply({usage:'不可用',message:'当前加载器不支持缓存管理'});
    const result=await ui.maintain(op,message=>reply({message}));
    reply(result);
  }catch(error){
    reply({message:error instanceof SyntaxError?'文件格式错误，请导入导出的 JSON 文件':String(error.message||'操作失败').slice(0,320),...(op==='usage'?{usage:'暂不可用'}:{})});
  }
}
  session.receive=e=>{
    if(e.source!==frame.contentWindow||!active())return;
    if(e.data==='mju-close-map'){closeLiveMap(true);return}
    const m=e.data;
    if(m?.mju!==2)return;
    if(m.action==='ready'){
      if(session.replies)return;
      if(e.ports.length!==1){fail();return}
      session.replies=e.ports[0];
      clearTimeout(session.timeout);dialog.classList.add('ready');
      if(session.cover){
        retireJump(session.cover);session.cover=null;
      }
      if(session.entry!==entry)session.navigate(session.entry);
      if(sh.activeElement?.dataset?.app)frame.focus({preventScroll:true});
      session.recheckTravel();return;
    }
    if(!session.replies)return;
    if(m.action==='maintenance'){void maintenanceRequest(m);return}
    if(m.action==='dockFold'){
      if(session.folding&&m.sequence===session.sequence)closeLiveMap(true);
      return;
    }
    if(m.action==='dockView'){
      if(m.sequence===session.sequence&&!session.closing&&!session.folding&&!jumpDialog)session.select(m.entry);
      return;
    }
    if(m.action==='positions'&&typeof m.all==='boolean'){
      send({action:'positions',all:m.all,people:terminalPositions(s,m.all)});return;
    }

    if(m.action==='calendar'&&typeof m.observe==='boolean'){
      session.observing=m.observe;
      send({action:'calendar',calendar:projectCalendar(s,m.observe)});
      return;
    }
    if(historyMode)return;
    if(m.action==='phoneDrafts'){keepDrafts(session,m.records);return}
    if(m.action==='phone'){phoneAction(session,m.request,send,s);return}
    if(m.action==='recheckTravel'){session.recheckTravel(true);return}
    if(travelAction(session,m,s,access,send))return;

    if(m.action==='focus'&&session.observing&&calendarDay(m.day)&&!focusInProgress){
      const target=m.target;
      const info=projectCalendar(s,true);
      if(!info.canFocus||snapshot.focusStamp!==session.stamp)return;
      if(target!==null&&!info.chapters.some(c=>c.selectable&&c.code===target))return;
      const scope=key;
      closeLiveMap();
      changeChapterFocus(target).then(ok=>{
        if(ok&&!dead&&scope===key&&scope===currentScope()&&!historyMode&&!liveMap&&!jumpDialog)
          openLiveMap('calendar',{day:m.day,chapter:target||''});
      });
      return;
    }
    if(m.action==='jump'&&data.canJump){
      if(m.day!=null&&(!calendarDay(m.day)||m.day<=data.date||m.day>'9999-12-29'))return;
      if(JSON.stringify(W.__MJU_EVENT_STATE__?.snapshot?.())!==JSON.stringify(s)){
        closeLiveMap();schedule();W.toastr?.warning?.('剧情有更新，请重新选择日期。');return;
      }
      openTimeJump(m.day);
      return;
    }
    if(m.action==='pref'&&allowed(m.k,m.value)){
      prefs[m.k]=m.value;
      if(m.k==='effects'){
        const dock=sh.querySelector('.ui:not(.theme-out) .ac-dock');
        if(dock)dock.dataset.effects=m.value;
      }
    }else if(m.action==='portrait'&&Number.isSafeInteger(m.index)&&m.index>=0&&data.profiles[m.index]){
      const target=m.index?portraitKey(data.profiles[m.index].name):'@player';
      if(m.value==='')delete prefs.portraits[target];
      else if(portraitData(m.value))prefs.portraits[target]=m.value;
      else return;
    }else if(m.action==='reset'){
      prefs={...defaults,portraits:prefs.portraits};
    }else return;

    if(m.k==='choice'||m.action==='reset'){
      const ui=sh.querySelector('.ui:not(.theme-out)'),row=ui?.querySelector('.dock-row');
      if(row){
        const skin=prefs.choice==='auto'?data.automatic:themes.indexOf(prefs.choice);
        ui.classList.remove(...themes);ui.classList.add(themes[skin]);
        row.dataset.skin=skin;
        frameArt711(ui);
        const newDock=D.createElement('template');
        const previous=theme;
        theme=skin;
        try{newDock.innerHTML=layout(s,snapshot.v)}finally{theme=previous}
        row.replaceChildren(newDock.content.querySelector('#rail711'));
        markDock(session.entry);
      }
    }
    session.changed=true;
    savePrefs().then(ok=>{if(!ok)send({action:'temporary'})});
    if(m.action==='pref' && m.k==='reading')announceAppearance();
  };

  try{
    attachDrawer(session,entry,send);
    W.addEventListener('message',session.receive);


    if(!template711){
      let payload;
      try{payload=await window.__MJU_RELEASE_STABLE0457__.terminalData()}
      catch{if(liveMap===session)closeLiveMap();return}
      if(!active()){if(liveMap===session)closeLiveMap();return}
      const bytes=Uint8Array.from(atob(payload),c=>c.charCodeAt(0));
      template711=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    }
    const html=[template711.slice(0,71556),"",template711.slice(73184,76969),"",template711.slice(77147,98338),"  #mju.opened:has(.ends) #mstat{display:none}",template711.slice(98394,98395),"  #mju.opened:has(.ends) #grip{height:18px;min-height:18px}",template711.slice(98465,98466),"  #mju.opened:has(.ends) #sheetTop{min-height:40px;padding-bottom:3px}",template711.slice(98547,99008),"  #mju.opened:has(.ends) #viewportControls{display:none}",template711.slice(99075,145580),"#mju #sheet #mjuFeedback{display:block;margin:6px 0 12px;padding:10px 12px;border-inline-start:3px solid var(--accent);background:var(--soft);color:var(--fg);line-height:1.6;overflow-wrap:anywhere;font-size:.94em}#mju #sheet #mjuFeedback:empty{display:none}#mju #sheet .options711>small{",template711.slice(145610,147706),"#mju #sheet .record>:first-child{position:sticky;top:0;min-width:0;grid-row:1}#mju #sheet .configuration .theme711{min-width:0;position:sticky;top:0;max-height:calc(100dvh - 106px);overflow:auto;grid-area:1/1}#mju #sheet .configuration .options711{grid-area:1/2}",template711.slice(147821,6991234),"const ratio=dist(a,b)/pinch.l;\n   if(pinch.z<=Math.min(W,H)/900+.00001&&ratio<.78){\n     pointers.clear();pinch=null;drag=null;worldAtlas.open();return\n   }\n   k=Math.max(Math.min(W,H)/900,Math.min(102,pinch.z*ratio))",template711.slice(6991303,9257553),"const ratio=dist(a,b)/Math.max(1,dist(...old));\n   if(k<=Math.min(W,H)/980+.00001){\n     gesture.outward=(gesture.outward||1)*ratio;\n     if(gesture.outward<.78){pointers3.clear();gesture=null;worldAtlas.open();return}\n   }else gesture.outward=1;\n   k=clamp(k*ratio,Math.min(W,H)/980,450)",template711.slice(9257620,10162937),"",template711.slice(10163064,10179122),"",template711.slice(10179176,10230762),"const maintenance={usage:'读取中…',version:'',message:''};\nfunction requestMaintenance(op,text){\n  notifyHost('maintenance',{op,text});\n}\nfunction showMaintenance(){\n  const put=(id,value)=>{const el=$(id);if(el)el.textContent=value};\n  put('mjuUsage',maintenance.usage);\n  put('mjuRuntime',maintenance.version||'读取中…');\n  put('mjuRoute',maintenance.route||'自动');\n  const feedback=$('mjuFeedback');\n  if(!feedback)return;\n  const anchor=Array.from(pane.querySelectorAll('[data-act]')).find(el=>el.dataset.act==='maintenance:'+maintenance.op);\n  if(anchor&&anchor.nextElementSibling!==feedback)anchor.after(feedback);\n  put('mjuFeedback',maintenance.message);\n}\nreplies.port1.addEventListener('message',event=>{\n  const r=event.data;\n  if(r?.mju!==2||r.action!=='maintenance')return;\n  if(r.message)maintenance.op=r.op;\n  for(const k of ['usage','version','message','route'])if(typeof r[k]==='string')maintenance[k]=r[k];\n  if(r.display){Object.assign(display,r.display);applyDisplay();redraw()}\n  if(r.portraits){uploadSerial++;for(const p of directory)if(p.custom){p.custom='';updateMapPhoto(p)}chrome();redraw()}\n  if((r.display||r.portraits)&&view==='settings')settingsPage(true);\n  showMaintenance();\n  if(r.message&&view!=='settings'&&!r.message.startsWith('正在下载'))toast(r.message.slice(0,36));\n  if(r.message&&view==='settings'&&!r.message.startsWith('正在下载'))$('mjuFeedback')?.scrollIntoView({block:'nearest'});\n});\nfunction settingsPage(keep=false){\n  if(!keep&&!localOnly)setTimeout(()=>requestMaintenance('usage'),0);",template711.slice(10230796,10231269),"<h3>外观与交互</h3>",template711.slice(10231282,10231388),"<div class=\"skins\">${cards}</div>",template711.slice(10231451,10231455),"",template711.slice(10231469,10231722),"</div><div class=\"options711\"><h3>头像管理</h3>",template711.slice(10231733,10231891),"${row('maintenance:workshop','创意工坊','浏览作品、导入人物与头像','book')}${row('maintenance:portraits','恢复全部默认头像','移除本局所有自定义头像','reset')}<h3>阅读与正文</h3>",template711.slice(10231905,10232004),"",template711.slice(10232042,10232046),"",template711.slice(10232085,10232089),"",template711.slice(10232129,10232140),"对白美化和技能美化只在开局建档时选择。更改阅读方式不会改变这两项设置。",template711.slice(10232168,10232180),"<h3>地图设置</h3>",template711.slice(10232191,10232351),"<h3>存档</h3>\n${row('maintenance:save','导出当前存档','聊天、变量、手机记录与自定义头像','sliders')}\n<h3>存储与维护</h3>\n<div class=\"option-line\"><span>下载缓存</span><strong id=\"mjuUsage\"></strong></div>\n${row('maintenance:clear','清空下载缓存','清除待应用更新，保留聊天和存档','reset')}\n${row('maintenance:repair','修复当前版本资源','联网重新下载，校验通过后写入缓存','sliders')}\n${row('maintenance:book','检查世界书','核对绑定、书名版本、条目和招式规则','check')}\n<div class=\"option-line\"><span>下载线路</span><strong id=\"mjuRoute\"></strong></div>\n${row('maintenance:route','切换下载线路','更换远程资源的下载来源','sliders')}\n${row('maintenance:diagnose','复制诊断信息','包含版本、加载记录与缓存状态','sliders')}\n<small>缓存由本浏览器中的魔禁宇宙共用。清空后下次启动需联网。</small>\n<output id=\"mjuFeedback\" role=\"status\"></output>\n<h3>显示偏好</h3>\n${row('maintenance:export','导出显示偏好','保存为 JSON 文件，不含头像和聊天','sliders')}\n${row('maintenance:import','导入显示偏好','仅替换本局显示设置','sliders')}\n<small>显示偏好只对当前聊天生效，恢复默认显示会保留自定义头像。</small>",template711.slice(10232365,10232369),"",template711.slice(10232476,10232480),"",template711.slice(10232556,10232618),"<h3>关于</h3><div class=\"option-line\"><span>魔禁宇宙</span><strong id=\"mjuRuntime\"></strong></div>${row('maintenance:check','检查更新','安装更新请返回首页','check')}${row('maintenance:log','更新日志','查看本卡近期变化','sliders')}<small id=\"tempHint\">",template711.slice(10232639,10232703),"  showMaintenance();pane.scrollTop=top;\n}\nlet pictureBack=",template711.slice(10232743,10237461),"case 'maintenance':{\n      if(localOnly)break;\n      if(s==='import'){\n        const input=document.createElement('input');\n        input.type='file';input.accept='.json,application/json';\n        input.onchange=async()=>{\n          const file=input.files?.[0];if(!file)return;\n          if(file.size>8192)return toast('偏好文件不能超过 8 KB');\n          try{requestMaintenance('import',await file.text())}catch{toast('无法读取文件')}\n        };\n        input.click();\n      }else requestMaintenance(s);\n      break;\n    }\n    case 'reset-ui':{",template711.slice(10237478,10245344),"home();",template711.slice(10245387,10248554),"'路线','route','go'",template711.slice(10248622,10324623),"function streetSite(plan,minute){\n  const wait=plan.delay||0;\n  if(minute<=wait||minute>=plan.mins||!plan.total)return null;\n  const f=(minute-wait)/(plan.mins-wait),pt=plan.at(f);\n  const near=plan.passed.filter(p=>Math.abs(p.distance-plan.total*f)<=3&&dist(pt,byId.get(p.id).pt)<=9)\n    .sort((a,b)=>Math.abs(a.distance-plan.total*f)-Math.abs(b.distance-plan.total*f))[0];\n  return near?.id;\n}\nfunction stopLabel(id){\n  const site=byId.get(id);\n  return mapLabel(site.n,site.name);\n}\n",template711.slice(10326247,10326965),"    if(streetSite(plan,minute)!==p.id)continue;\n    contacts.push({minute,place:stopLabel(p.id),names:[...names]});\n",template711.slice(10327097,10327178),"function rollEncounter(plan,a,b,people,random){\n  const wait=plan.delay||0,duration=plan.mins-wait;\n  if(!plan.total||duration<2||random()>=Math.min(.60,plan.total*.005))return null;\n  const target=wait+duration*(.25+random()*.5);\n  const stops=[];\n  function add(id,minute){\n    if(id!==a&&id!==b&&byId.has(id)&&minute>wait&&minute<plan.mins)\n      stops.push({minute,place:stopLabel(id)});\n  }\n  if(plan.parts){\n    let elapsed=0;\n    for(const part of plan.parts){\n      elapsed+=part.duration;\n      if(part.to)add(locate(part.to),elapsed);\n    }\n  }else{\n    for(const p of plan.passed||[]){\n      const minute=wait+Math.round(duration*p.distance/plan.total);\n      if(streetSite(plan,minute)===p.id)add(p.id,minute);\n    }\n  }\n  if(!stops.length)return null;\n  const stop=stops.sort((x,y)=>Math.abs(x.minute-target)-Math.abs(y.minute-target))[0];\n  return {...stop,candidates:routeCandidates(plan,people)};\n}\n",template711.slice(10327892,10328110),"",template711.slice(10331895,10332250),"    const tip='快速旅行直接抵达。普通旅行若遇剧情，本次旅行在遭遇地点结束。';\n",template711.slice(10332320,10332543),"if(me==null)",template711.slice(10332567,10332607),"const origin=byId.get(me).pt;",template711.slice(10332656,10332774),"esc(label(me))",template711.slice(10332808,10333421),"  function preview(mode){\n    if(!canGo||!route||me==null||route.a!==me||view!=='trip'||!['fast','normal'].includes(mode))return;\n",template711.slice(10335088,10335140),"if(!p||!byId.has(b)||b===me)return;",template711.slice(10335197,10335245),"const from=label(me),to=label(b);",template711.slice(10335298,10335429),"rollEncounter(p,a,b,",template711.slice(10335479,10335690),"request:{carry:false",template711.slice(10335724,10335761),"vehicle:p.name,",template711.slice(10335801,10335820),"services,date:stamp()",template711.slice(10335889,10336089),"case 'directions':if(",template711.slice(10336137,10336213),"",template711.slice(10336291,10336393),"        else if(me==null)toast('请先在正文中确定当前位置');\n",template711.slice(10336508,10336549),"",template711.slice(10337328,10337762),"  });\n  return {controls,handle};\n",template711.slice(10338023,10346312),"",template711.slice(10346404,10346818),"// Runs in the terminal's worldAtlas closure. Drive the globe's actual projection and\n// keep the city camera intact unless the player explicitly chooses the city overview.\nconst palettes711=[\n ['#246ebf','#0b4086','#e0f8ff','#69bee0','#1056c4','#f5a733','#c4f1ff'],\n ['#997093','#563e70','#fff1cc','#edac86','#a53553','#fec860','#ffe4ba'],\n ['#543e81','#211940','#fff0bf','#b69ace','#ffda82','#cc98ff','#fff1c5'],\n ['#304967','#101d34','#c4e5f8','#66879a','#ff6476','#99d9ff','#b9d8ee']\n];\nconst skin711=()=>Number(document.body.dataset.theme)||0;\nconst atlasColors=()=>palettes711[skin711()]||palettes711[0];\nconst animated711=()=>!motion.matches&&document.body.dataset.effects!=='off';\nconst duration711=()=>document.body.dataset.effects==='light'?320:880;\nlet edge711=0,leaving711=false,transitions711=[];\nfunction stop711(){\n for(const anim of transitions711){anim.onfinish=null;anim.cancel()}\n transitions711=[];\n delete ui.dataset.crossing;\n}\nfunction animate711(node,frames,duration){\n const anim=node.animate(frames,{duration,fill:'both',easing:'linear'});\n transitions711.push(anim);\n return anim;\n}\nfunction cross711(outward){\n stop711();\n const duration=duration711(),light=duration<500;\n ui.dataset.crossing=outward?'out':'in';\n const cityLayer=document.getElementById(view3.active?'city3':'map');\n const shrink=[{transform:'scale(1)',opacity:1},{offset:.4,transform:'scale(.61)',opacity:0},{transform:'scale(.61)',opacity:0}];\n const blend=[{opacity:0},{offset:.16,opacity:1},{opacity:1}];\n const labels=[{opacity:0},{offset:.62,opacity:0},{opacity:1}];\n const frames=seq=>outward?seq:seq.toReversed().map(f=>({...f,...(f.offset==null?{}:{offset:1-f.offset})}));\n if(!light)animate711(cityLayer,frames(shrink),duration);\n // The globe fills the viewport at city scale. Reveal the sidebar and labels only\n // once the camera has room for them, without showing two sets of controls.\n const full=ui.getBoundingClientRect(),box=stage.getBoundingClientRect();\n const dx=full.left+full.width/2-box.left-box.width/2,dy=full.top+full.height/2-box.top-box.height/2;\n const cover='translate('+dx+'px,'+dy+'px) scale('+Math.max(full.width/box.width,full.height/box.height)+')';\n if(!light){\n   const slide=transform=>frames([{transform},{offset:.21,transform},{offset:.74,transform:'none'},{transform:'none'}]);\n   animate711(stage,slide(cover),duration);\n   // Move the list along the receding edge of the map, including the bottom sheet on phones.\n   animate711(el('.wa-index'),slide('translate('+2*dx+'px,'+2*dy+'px)'),duration);\n }\n for(const part of [pins,el('.wa-lines'),el('.wa-caption'),el('.wa-tools'),el('.wa-return'),el('.wa-switch')])animate711(part,frames(labels),duration);\n const cross=animate711(ui,frames(blend),duration);\n cross.onfinish=()=>{\n   if(!outward){ui.close();leaving711=false}\n   stop711();\n };\n}\nfunction enterWorld711(){\n stop711();leaving711=false;\n if(!ui.open)ui.showModal();\n}\nfunction pullback711(){\n if(!animated711()){overview(false);return}\n // At the first visible frame Japan is under the centre of the camera.\n move(...academy.point,duration711()<500?2.2:15,false);\n overview();\n if(flight)flight.duration711=duration711();\n cross711(true);\n}\nfunction leaveWorld711(immediate=false){\n if(leaving711&&!immediate)return;\n if(immediate||!animated711()){stop711();leaving711=false;ui.close();return}\n leaving711=true;\n move(...academy.point,duration711()<500?Math.max(camera.zoom,2.2):16);\n if(flight)flight.duration711=duration711();\n cross711(false);\n}\nfunction nearAcademy711(x,y){\n const [ax,ay,front]=project(academy.point);\n return front>0&&Math.hypot(x-ax,y-ay)<Math.min(88,Math.min(w,h)*.29);\n}\nfunction zoomWorld711(mult,x=w/2,y=h/2){\n if(leaving711||!r)return;\n if(mult>1&&camera.zoom>=10&&nearAcademy711(x,y)){city();return}\n const zoom=limit((flight?.goal711??camera.zoom)*mult,1,16);\n const before={...camera};\n scaleBy(zoom/camera.zoom,x,y);\n if(!animated711())return;\n const target={...camera};\n Object.assign(camera,before);constrain();\n move(target.lon,target.lat,target.zoom);\n if(flight){flight.duration711=180;flight.goal711=target.zoom}\n}\nfunction wheelWorld711(e){\n zoomWorld711(Math.exp(-limit(e.deltaY,-240,240)*.0019),...position(e));\n}\n\n",template711.slice(10348361,10362322),"",template711.slice(10362987,11087207)," const [sea,deep,ice,landColor,,,rim]=atlasColors();\n ctx.fillStyle=gradient([[0,sea],[.56,deep],[1,sea]]);\n ctx.fillRect(0,0,360,180);\n for(const [line,alpha] of [[2.8,'18'],[1.2,'2a'],[.5,'49']]){\n   ctx.lineWidth=line;ctx.strokeStyle=rim+alpha;ctx.stroke(land);\n }\n ctx.fillStyle=gradient([[0,ice],[.22,landColor],[.56,landColor],[.92,ice],[1,ice]]);\n ctx.fill(land,'evenodd');\n ctx.strokeStyle=deep+'aa';ctx.lineWidth=.14;ctx.stroke(boundaries);\n ctx.lineWidth=.18;ctx.strokeStyle=ice;ctx.stroke(land);\n",template711.slice(11087780,11089089),"col+=vec3(.78,.89,1.)*.12",template711.slice(11089115,11089281),"col+=vec3(.16,.22,.29)*pow",template711.slice(11089307,11089322),"col+=vec3(.48,.52,.56)*smoothstep",template711.slice(11089355,11091162),"let paintedSkin=skin711(),img=coastline(Math.min(4096,gl?.getParameter(gl.MAX_TEXTURE_SIZE)||4096))",template711.slice(11091241,11091770),"if(paintedSkin!==skin711()){\n    paintedSkin=skin711();img=coastline(img.width);\n    if(gl&&gl.canvas===canvas){\n      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);\n      gl.generateMipmap(gl.TEXTURE_2D);\n    }else paint=flatCanvas(canvas,img);\n  }\n  paint(c,r*scale,c.zoom<2?15:c.zoom<5?5:2)",template711.slice(11091811,11093211),";style.textContent+=\"body #wa#wa{\\n --atlas-line:color-mix(in srgb,var(--accent) 19%,var(--paper));\\n --atlas-surface:color-mix(in srgb,var(--paper) 94%,transparent);\\n --atlas-shadow:0 3px 12px color-mix(in srgb,var(--fg) 12%,transparent);\\n --edge:var(--atlas-line);\\n font-family:inherit;\\n}\\nbody #wa#wa .wa-map{\\n background:radial-gradient(ellipse at 50% 48%,color-mix(in srgb,var(--accent) 21%,var(--wash)),var(--wash) 62%,var(--paper));\\n}\\nbody #wa#wa .wa-map:focus{outline:none}\\nbody #wa#wa .wa-earth{filter:drop-shadow(0 6px 13px color-mix(in srgb,var(--accent) 24%,transparent))}\\nbody #wa#wa .wa-index{background:linear-gradient(145deg,var(--paper),var(--wash));border-color:var(--atlas-line)}\\nbody #wa#wa .wa-heading h2{font-family:var(--title711);border-color:var(--atlas-line)}\\nbody #wa#wa :is(.wa-return,.wa-switch,.wa-tools button,.wa-search,.wa-pins button){\\n background:var(--atlas-surface);color:var(--fg);box-shadow:var(--atlas-shadow);border:1px solid var(--atlas-line);border-radius:var(--corner711);\\n}\\nbody #wa#wa .wa-switch button{border-radius:calc(var(--corner711) * .75);color:var(--muted)}\\nbody #wa#wa .wa-switch [aria-pressed=true],body #wa#wa .wa-pins button:is(.wa-home,.wa-active){\\n background:var(--accent);color:var(--paper);border-color:var(--paper)\\n}\\nbody #wa#wa .wa-pins button{border-radius:10px;font-weight:600}\\nbody #wa#wa .wa-pins button b{background:var(--soft);color:var(--accent)}\\nbody #wa#wa .wa-caption{color:var(--muted);text-shadow:none;font-weight:600}\\nbody #wa#wa .wa-tools button:not(:disabled){color:var(--accent)}\\nbody #wa#wa .wa-tools button:disabled{opacity:.52}\\nbody #wa#wa .wa-search{box-shadow:none;min-height:38px;margin-bottom:10px}\\nbody #wa#wa .wa-search:focus-within{border-color:var(--accent)}\\nbody #wa#wa .wa-rows button:before{background:var(--accent);box-shadow:0 0 0 4px var(--soft)}\\nbody #wa#wa .wa-rows button{border-color:var(--atlas-line);min-height:48px}\\nbody #wa#wa button:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}\\nbody #wa#wa[data-crossing=in]>*{pointer-events:none}\\n@media(max-width:500px){\\n body #wa#wa .wa-tools button{width:40px;height:40px}\\n body #wa#wa .wa-switch{padding:2px;gap:1px}\\n body #wa#wa .wa-switch button{min-height:36px;padding-inline:9px}\\n body #wa#wa .wa-return{padding-inline:10px}\\n body #wa#wa .wa-search input{font-size:16px}\\n body #wa#wa .wa-search{margin-bottom:8px}\\n}\\n@media(max-width:340px){\\n body #wa#wa{--pad:8px}\\n body #wa#wa .wa-return{font-size:13px;padding-inline:8px}\\n body #wa#wa .wa-switch button{padding-inline:8px}\\n body #wa#wa .wa-reading{font-size:10px}\\n}\\n\";document.head.append(style)",template711.slice(11093239,11094204)," const ink=atlasColors()[4];\n sky.strokeStyle=ink+'29';sky.lineWidth=.8;\n for(const scale of [1.13,1.34,1.62]){\n   sky.beginPath();sky.arc(w/2,h/2,baseSize()*scale,0,2*Math.PI);sky.stroke();\n }\n sky.fillStyle=ink+'28';\n for(let y=10;y<h;y+=19)for(let x=10;x<w;x+=19)sky.fillRect(x,y,1.2,1.2);",template711.slice(11094597,11095496),"if(animate&&animated711()){",template711.slice(11095525,11096423),"action('in').disabled=camera.zoom>=15.999&&!nearAcademy711(w/2,h/2)",template711.slice(11096464,11097776),"home?atlasColors()[4]:atlasColors()[5]",template711.slice(11097800,11099187),"lines.strokeStyle=atlasColors()[1]+'99'",template711.slice(11099216,11099498),"home?atlasColors()[4]:atlasColors()[5]",template711.slice(11099522,11101724),"",template711.slice(11101811,11102388),"||(cityQuery()?'<p>按回车或搜索键进入学园都市。</p>':'<p>没有匹配的剧情地点。试试「伦敦」或「欧提努斯」。</p>')",template711.slice(11102423,11103029),"else {listing();pullback711()}",template711.slice(11103061,11103064),"function close(immediate=false){\n fingers.clear();flight=null;leaveWorld711(immediate===true)",template711.slice(11103126,11103274),"const cityQuery=()=>search.value.trim()&&norm('学园都市 日本 东京西部').includes(norm(search.value))",template711.slice(11103301,11103991),"zoomWorld711(e.key==='-'?1/1.5:1.5)",template711.slice(11104021,11104475),"if(cityQuery())city()",template711.slice(11104528,11104920),"action('in').onclick=()=>zoomWorld711(1.5)",template711.slice(11104957,11104958),"action('out').onclick=()=>zoomWorld711(1/1.5)",template711.slice(11104998,11105253),"zoomWorld711(1.85,...position(e))",template711.slice(11105281,11106011),"if(d>3&&n>3){\n    if(n>d&&camera.zoom>=10&&nearAcademy711(u,v)){city();return}\n    scaleBy(n/d,u,v)\n  }",template711.slice(11106039,11107906),"dismiss:()=>{if(ui.open)close(true)}",template711.slice(11107938)].join("").replaceAll("[427,\"叙事与认知边界\"]","[608,\"世界运行与认知边界\"],[427,\"正文叙事与消息\"]").replaceAll("n===504?'全部 504 项已选':n?'已选 '+n+' / 504'","n===505?'全部 505 项已选':n?'已选 '+n+' / 505'").replaceAll("byName.has(n)&&byName.get(n).分组!=='已归档'","byName.has(n)").replaceAll("const eligible=p=>p?.index&&p.分组!=='已归档';","const eligible=p=>!!p?.index;").replaceAll("[2,\"变量更新规则\"]","[2,\"变量更新总则\"]").replaceAll("hero.关系?.[p.name]||p.关系?.主角||''","hero.关系?.[p.name]||''").replaceAll("${c.text?'<details><summary>本局进展</summary><div>'+esc(c.text)+'</div></details>':''}","").replaceAll("r.pending.includes(x.id)","r.scope.includes(x.id)").replaceAll("pair('实际结果',esc(r.title))+pair('待核对',links(r.pending))","pair(r.alternative?'替代结果':'事实',esc(r.title))").replaceAll("c.pending.includes(r.id)||","").replaceAll("byId.has(p.site)&&(all||p.known)","byId.has(p.site)").replaceAll("if(!p.known||p.present||p.site==null","if(p.historical||p.present||p.site==null").replaceAll("return {label:a.place,id:a.site,private:!a.known}","return {label:a.place+(a.historical?' · '+(a.observed||'时间未知')+' 记录':''),id:a.site}").replaceAll("where?.private?'全知位置 · 主角未知':","").replaceAll("全知只显示本轮剧情中有明确位置的人物。","沉浸显示主角直线 300 米内的人物定位，全知不限距离。旧定位标注时间，不代表本人仍在当地。").replaceAll("沉浸 · 主角已知其位置的人物","沉浸 · 主角直线 300 米内的人物定位").replaceAll("pp.length>1?pp[0].name+'等 '+pp.length+' 人':pp[0].name,pp);","(pp.length>1?pp[0].name+'等 '+pp.length+' 人':pp[0].name)+(pp.some(p=>p.historical)?(pp.length>1?' · 含旧定位':' · 旧定位'):''),pp);").replaceAll("byId.get(p.site)?.name||'位置未知','person',photo(p)","(byId.get(p.site)?.name||'位置未知')+(p.historical?' · 旧定位 '+(p.observed||'时间未知'):''),'person',photo(p)").replaceAll("const max=/Level 3|物质世界|^大地/","const max=/Level 0/.test(rank)?10:/Level 1/.test(rank)?25:/Level 2/.test(rank)?50:/Level 3|物质世界|^大地/").replaceAll("const overview=pin+dateRow+","const overview=pin+dateRow+infoRow('出生日期',p.birthday)+infoRow('常住地点',p.home)+").replaceAll("'已知位置'","'记录位置'");
    if(!active()){if(liveMap===session)closeLiveMap();return}
    session.timeout=setTimeout(fail,25000);
    frame.srcdoc=(function fadeLayout(html,fadePage,animatePanel,cross711){
  return html.replace(/function animatePanel\(previous,next\)\{[\s\S]*?\n\}/,()=>fadePage+'\n'+animatePanel)
    .replace("let lastSection='';","let lastSection='',dockSequence=0;")
    .replace("notifyHost('dockView',{entry})","notifyHost('dockView',{entry,sequence:dockSequence})")
    .replace("if(m.entry==='fold'){reading();return}",`dockSequence=m.sequence;
      if(m.entry==='fold'){
        inbox.stash();
        notifyHost('dockFold',{sequence:dockSequence});
        return;
      }`)
    .replace('handset.dockEntry(m.entry);','fadePage(()=>{handset.dockEntry(m.entry);')
    .replace("dispatch(m.entry==='map'?'acMap':m.entry);","dispatch(m.entry==='map'?'acMap':m.entry);});")
    .replace('if(el)dispatch(el.dataset.act)',`if(el){
      const action=el.dataset.act;
      if(/^(apps|profile|actors|calendar|settings|acMap|inbox|mFeed|mSettings|mGroup|mPost|back|coExit|calExit|picture|contact|site|cat|saved)(:|$)/.test(action))
        fadePage(()=>dispatch(action));
      else dispatch(action);
    }`)
    .replace('if(innerWidth<860||display.effects', 'if(fadePage.rendering||innerWidth<860||display.effects')
    .replace("const duration711=()=>document.body.dataset.effects==='light'?320:880;","const duration711=()=>document.body.dataset.effects==='light'?100:180;")
    .replace(/function cross711\(outward\)\{[\s\S]*?\n\}/,()=>String(cross711))
    .replace(/function pullback711\(\)\{[\s\S]*?\n\}/,'function pullback711(){overview(false);if(animated711())cross711(true)}')
    .replace(/ leaving711=true;\s+move\(\.\.\.academy\.point,[\s\S]*?cross711\(false\);/,' leaving711=true;cross711(false);')
    .replace(/  sheetAnimation=sheet.animate\(.*\n  controlAnimation=.*/, '  sheetAnimation=sheet.animate([{opacity:.25},{opacity:1}],timing);')
    .replace('if(animate&&!reduced.matches&&Math.abs(start-end)>1)',"if(animate&&display.effects!=='off'&&!reduced.matches&&Math.abs(start-end)>1)")
    .replace("{height:from+'px',opacity},{height:to+'px',opacity:open?1:0}",'{opacity},{opacity:open?1:0}')
    .replace('</head>',`<style>
      ::view-transition-group(root){animation:none}
      ::view-transition-old(root),::view-transition-new(root){animation-duration:180ms;animation-timing-function:ease-in-out}
      :root:has(body[data-effects=light])::view-transition-old(root),:root:has(body[data-effects=light])::view-transition-new(root){animation-duration:100ms}
    </style></head>`);
})((function mapLayout(html,worldTitle,styles){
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
})(html,function worldTitle(){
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
},"\n#mju.opened.map-results:not(.inStreet):not(.ac-phone) #finder{inset:0 0 auto;max-width:none;width:100%;z-index:8}\n#mju.map-results #finder #lookup{max-width:calc(100% - 20px)}\n#mju.map-results #finder #filters button.on{background:var(--accent);color:var(--paper)}\n#mju.map-results #sheet{top:150px;bottom:auto;height:auto;max-height:calc(100% - 162px)}\n#mju.map-results #sheet #detailsPane{min-height:0;flex:0 1 auto;padding-block:8px 12px}\n#mju.map-results #sheet #sheetTop{min-height:44px;height:44px;flex-basis:44px}\n#mju.map-results #sheet #sheetTop h2{font-size:15px;letter-spacing:0}\n#mju.map-results #locbar{display:none}\n#mju.map-results #detailsPane .co-empty{display:flex;align-items:center;gap:8px;margin:6px 0;line-height:1.5}\n#mju.map-results #detailsPane .co-empty svg{flex:none;width:17px;height:17px}\n@media(max-width:760px) and (min-height:501px),(max-width:500px){\n #mju.map-results #sheet,#mju.map-results #sheet.tall{\n   top:auto;bottom:var(--keyboard-gap,0px);height:var(--sheet-height,47%);max-height:calc(100% - 150px - var(--keyboard-gap,0px))\n }\n #mju.map-results #sheet:not(.pulling):not([data-snap=peek]):has(#detailsPane>.co-empty:only-child){height:auto}\n}\n@media(max-height:500px) and (min-width:501px){\n #mju.map-results #sheet{border-radius:var(--corner711)}\n}\n/* Keep the search field and its results on the same track. */\n@media(min-width:900px){\n #mju:is(:not(.opened),.map-results):not(.inStreet){\n   --map-field:clamp(290px,32vw,410px);\n   --map-inset:clamp(12px,1.35vw,22px)\n }\n #mju:is(:not(.opened),.map-results):not(.inStreet) #finder{\n   display:grid;grid-template-columns:var(--map-inset) var(--map-field) minmax(0,1fr) var(--map-inset);\n   grid-template-rows:48px 40px;row-gap:12px\n }\n #mju:is(:not(.opened),.map-results):not(.inStreet) #finder #mapTitle{grid-area:1/1/2/-1}\n #mju:is(:not(.opened),.map-results):not(.inStreet) #finder #lookup{\n   grid-area:2/2;margin:0;width:100%;max-width:none\n }\n #mju:is(:not(.opened),.map-results):not(.inStreet) #finder #filters:not(:empty){\n   grid-area:2/3;justify-content:safe flex-end;gap:clamp(4px,.6vw,10px);\n   width:calc(100% - 12px);margin:0 0 0 12px;padding:6px 0\n }\n #mju:is(:not(.opened),.map-results):not(.inStreet) #finder #filters button{\n   height:40px;padding-inline:clamp(7px,calc(2vw - 11px),16px);gap:5px\n }\n #mju.map-results #sheet{\n   inset:110px auto auto var(--map-inset);max-height:calc(100% - 124px);\n   width:var(--map-field);border-radius:var(--corner711)\n }\n}\n@media(max-height:420px){\n #mju.map-results #viewportControls{max-height:calc(100% - 158px);overflow:auto;scrollbar-width:none;bottom:8px}\n}\nbody #wa#wa{box-sizing:border-box;padding-top:48px}\nbody #wa#wa .atlas-title{position:absolute;inset:0 0 auto;z-index:5}\nbody #wa#wa .atlas-title .wa-return{position:static;padding:0;border:none;box-shadow:none;background:none;color:var(--accent)}\nbody #wa#wa .atlas-title .wa-switch{position:static;box-shadow:none;margin-left:auto;padding:2px;gap:2px;background:var(--soft);border:0}\nbody #wa#wa .atlas-title .wa-switch button{height:34px;min-height:34px;padding:0 10px}\nbody #wa#wa .wa-index{padding-top:12px}\n@media(max-width:370px){body #wa#wa .atlas-title .wa-switch button{padding-inline:7px;font-size:13px}}\n").replace("const news=!q||wordKey('学都新闻').includes(q)?btn('mFeed:2','学都新闻',null,'co-account',newsFace()+'<b>学都新闻</b><small>新闻号</small>'+ico('next')):'';",()=>"const news=channelRows(q);")
.replace("const icon=news?newsFace():person?",()=>"const icon=news?newsFace():isLegend(p)?legendFace():person?")
.replace("const scope=news?",()=>"const scope=isLegend(p)?(p.source==='我'?'我的匿名投稿':'匿名投稿')+' · 传闻未核实':news?")
.replace("case 'coPublisher':appPanel('mPublisher','联系人资料','<div class=\"co-publisher\">'+newsFace()+'<h2>学都新闻</h2><p>街区、校园和放学后的新鲜事</p>'+button('mFeed:2','查看报道','news')+'</div>','inbox');break;",()=>"case 'coPublisher':appPanel('mPublisher',n===1?'话题号简介':'新闻号简介',channelProfile(n===1),'resume-list');break;")
.replace(",groupRows=[],newsRows=[]",()=>",groupRows=[]")
.replace("section711('群聊',groupRows,true)+\n      (newsRows.length?section711('服务',newsRows,false):'')",()=>"section711('群聊',groupRows,true)")
.replace("feedPage=view==='mFeed'&&inbox.channel()!==2",()=>"feedPage=view==='mFeed'")
.replace("appPanel('mFeed',titles[tab]",()=>"appPanel('mFeed','动态'")
.replace("const author=p=>p.source",()=>"const author=p=>p.kind==='新闻'?'学都新闻':isLegend(p)?'都市传说':p.source")
.replace("['动态','论坛'].includes(post.kind)",()=>"kinds.includes(post.kind)")
.replace("[author(post),post.text,post.place,post.board]",()=>"[author(post),post.author,post.text,post.place,post.board]")
.replace("const talk=tab<2;",()=>"const talk=p.kind!=='新闻';")
.replace("if(tab<2)tab=n===1?1:0;request('refresh')",()=>"request('refresh',{kind:kinds[n]||kinds[0]})")
.replace("feedQuery=n===2?($('mSearch')?.value.trim()||''):'';\n      if(n===2&&normal('学都新闻').includes(normal(feedQuery)))feedQuery='';",()=>"feedQuery=n===2?'学都新闻':'';")
.replace("function directoryHeader()",()=>"function revealDetail(node){\n  if(innerWidth<860||display.effects==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;\n  node.getAnimations().filter(a=>a.id==='detail').forEach(a=>a.cancel());\n  node.animate([{opacity:.72},{opacity:1}],{id:'detail',duration:display.effects==='light'?95:155,easing:'ease-out'});\n}\nfunction legendFace(){\n  return '<span class=\"co-news legend-icon\">'+ico('forum',23)+'</span>';\n}\nfunction isLegend(post){\n  return post.kind==='论坛'&&post.board==='都市传说';\n}\nfunction channelProfile(legend){\n  const title=legend?'都市传说':'学都新闻';\n  const intro=legend?'收集学园都市里流传的怪谈和目击故事。匿名投稿，传闻尚未证实。':'关注学园都市的校园活动、街区见闻和出行提醒。';\n  return '<article class=\"news-file\">'+(legend?legendFace():newsFace())+'<h2>'+title+'</h2><small>'+\n    (legend?'话题号':'新闻号')+'</small><p>'+intro+'</p></article>';\n}\nfunction channelRows(q){\n  return ['学都新闻','都市传说'].map((name,i)=>q&&!wordKey(name).includes(q)?'':\n    btn('coPublisher:'+i,name,null,'co-account',(i?legendFace():newsFace())+\n      '<b>'+name+'</b><small>'+(i?'话题号':'新闻号')+'</small>'+ico('next'))).join('');\n}\nfunction splitReader(input,list,label){\n  const rail=document.createElement('aside'),reader=document.createElement('div');\n  rail.id='conversationRail';\n  rail.setAttribute('aria-label',label);\n  reader.className='split-reader';\n  reader.setAttribute('role','region');\n  reader.setAttribute('aria-label',label+'详情');\n  reader.tabIndex=0;\n  rail.append(input.closest('.co-find'),list);\n  {\n    const nav=$('acNav').cloneNode(true);\n    nav.removeAttribute('id');\n    nav.className='rail-tabs';\n    rail.append(nav);\n  }\n  const note=pane.querySelector(':scope > .t-note');\n  if(note)rail.prepend(note);\n  pane.prepend(rail,reader);\n  return reader;\n}\nconst refreshPeople=(function installPeople(){\n  const wide=matchMedia('(min-width:860px)');\n  const fileTabs=new Map();\n  let selected,top=0;\n  function refresh(){\n    if(!wide.matches||view!=='actors')return;\n    const list=$('contactResults'),reader=pane.querySelector('.split-reader')||splitReader($('contactQuery'),list,'人物');\n    const buttons=[...list.querySelectorAll('.co-person-name,.co-account')];\n    if($('contactQuery')===document.activeElement)top=0;\n    const choose=b=>{\n      for(const el of buttons)el.removeAttribute('aria-current');\n      reader.scrollTop=0;\n      if(document.activeElement!==$('contactQuery'))revealDetail(reader);\n      if(!b){reader.innerHTML=empty('没有匹配的人物。');return}\n      selected=b.dataset.act;\n      b.setAttribute('aria-current','true');\n      if(b.matches('.co-account')){\n        b.scrollIntoView({block:'nearest'});\n        reader.innerHTML=channelProfile(selected==='coPublisher:1');\n        return;\n      }\n      b.closest('details').open=true;\n      showFile(directory[Number(selected.split(':')[1])],'resume-list',reader);\n      const bar=reader.querySelector('.fileTabs');\n      if(bar){\n        const key=b.dataset.act;\n        // The optional ability tab changes the numeric index of relationships.\n        const saved=fileTabs.get(key);\n        if(saved)[...bar.children].find(tab=>tab.textContent===saved)?.click();\n        bar.addEventListener('click',e=>{\n          const tab=e.target.closest('[data-file]');\n          if(tab)fileTabs.set(key,tab.textContent);\n        });\n      }\n    };\n    list.onclick=e=>{\n      const b=e.target.closest('button[data-act^=\"contact:\"],.co-account');\n      if(!b)return;\n      e.stopPropagation();\n      choose(b.matches('.co-account')?b:b.closest('.co-person').querySelector('.co-person-name'));\n    };\n    list.onscroll=()=>{top=list.scrollTop};\n    choose(buttons.find(b=>b.dataset.act===selected)||buttons[0]);\n    list.scrollTop=top;\n    const chosen=list.querySelector('[aria-current=true]');\n    if(chosen?.offsetHeight)chosen.scrollIntoView({block:'nearest'});\n  }\n  wide.addEventListener('change',()=>{if(view==='actors')openDirectory()});\n  return refresh;\n})();\nfunction directoryHeader()")
.replace("result.innerHTML=sections+news||empty('没有找到匹配的人物。');",()=>"result.innerHTML=sections+news||empty('没有找到匹配的人物。');refreshPeople();")
.replace("function showFile(p,back){",()=>"function showFile(p,back,reader){")
.replace("appPanel(self?'profile':'contact:'+p.index,heading,html,back);",()=>"if(reader)reader.innerHTML=html;else appPanel(self?'profile':'contact:'+p.index,heading,html,back);")
.replace("handset.restoreFile(self?'profile':'contact:'+p.index);",()=>"if(!reader)handset.restoreFile(self?'profile':'contact:'+p.index);")
.replace("  function show(scroll=0){",()=>"function feedSummary(post,i){\n  const news=post.kind==='新闻';\n  const person=post.kind==='动态'&&byName.get(post.author);\n  const avatar=news?newsFace():isLegend(post)?legendFace():person?face(person):'<span class=\"sn-avatar\">'+ico(post.kind==='论坛'?'forum':'people',18)+'</span>';\n  const info=isLegend(post)?'传闻未核实':news?(post.source==='正文'?'正文报道':'模拟报道'):post.kind==='论坛'?post.board||'匿名公开':'好友可见';\n  return btn('mTopic:'+i,author(post)+' · '+post.text,null,'post-summary',\n    avatar+'<span class=\"post-lines\"><strong>'+esc(author(post))+'</strong><time>'+esc(fmt(post.at))+\n    '</time><span>'+esc(post.text)+'</span><small>'+esc(info)+(news?'':'　·　'+post.comments.length+' 条评论')+'</small></span>');\n}\nfunction feedReader(scroll){\n  const list=$('coResults'),input=$('coQuery');\n  const target=splitReader(input,list,'动态');\n  const draw=(top=0)=>{\n    const buttons=[...list.querySelectorAll('.post-summary')];\n    const index=b=>Number(b.dataset.act.split(':')[1]);\n    const choose=(button,offset)=>{\n      for(const b of buttons)b.removeAttribute('aria-current');\n      if(!button){\n        opened='';\n        target.innerHTML='<div class=\"feed-empty\">'+ico('feed',32)+'<b>'+\n          (feedQuery?'没有匹配的动态':'还没有动态')+'</b>'+\n          (!readonly()?press('mPost','发动态','sn-primary'):'')+'</div>';\n        return;\n      }\n      button.setAttribute('aria-current','true');\n      button.scrollIntoView({block:'nearest'});\n      const post=feed()[index(button)];\n      selectedPost=opened=post.id;\n      tab=kinds.indexOf(post.kind);\n      detail(offset,target);\n      if(document.activeElement!==input)revealDetail(target);\n    };\n    list.onclick=e=>{\n      const b=e.target.closest('.post-summary');\n      if(!b)return;\n      e.stopPropagation();choose(b,0);\n    };\n    const selected=buttons.find(b=>feed()[index(b)].id===(opened||selectedPost));\n    choose(selected||buttons[0],selected?top:0);\n  };\n  list.onscroll=()=>{feedTop=list.scrollTop};\n  const filter=input.oninput;\n  input.oninput=e=>{filter(e);list.scrollTop=0;draw()};\n  list.scrollTop=feedTop;\n  draw(scroll);\n}\n  const splitFeed=matchMedia('(min-width:860px)');\n  // A narrow list has no open detail. Keep its last wide selection separately.\n  let selectedPost='';\n  splitFeed.addEventListener('change',()=>{\n    if(!['mFeed','mTopic'].includes(view))return;\n    if(!splitFeed.matches)opened='';\n    show(splitFeed.matches?0:feedTop);\n  });\n  function show(scroll=0){\n    const twoPanes=splitFeed.matches;")
.replace("board=opened='';limit=15;feedTop=0;",()=>"board=opened=selectedPost='';limit=15;feedTop=0;")
.replace("opened=post.id;posting=false;show(0);",()=>"selectedPost=opened=post.id;posting=false;show(0);")
.replace("feedTop=view==='mFeed'?pane.scrollTop:0;",()=>"feedTop=view==='mFeed'?($('coResults')?.closest('#conversationRail')?$('coResults'):pane).scrollTop:0;")
.replace("posting=false;opened='';show(feedTop);",()=>"posting=false;opened='';show(splitFeed.matches?0:feedTop);")
.replace("if(opened&&active())return detail(scroll);\n    opened='';",()=>"if(!twoPanes&&opened&&active())return detail(scroll);\n    if(!twoPanes)opened='';")
.replace("    pane.scrollTop=scroll;\n  }\n  function detail(scroll){",()=>"    if(twoPanes)return feedReader(scroll);pane.scrollTop=scroll;\n  }\n  function detail(scroll,target){")
.replace("appPanel('mTopic',titles[tab],",()=>"const display=target?((id,title,body)=>{target.innerHTML=body}):appPanel;display('mTopic',titles[tab],")
.replace("pane.scrollTop=scroll===-1?pane.scrollHeight:scroll;",()=>"const area=target||pane;area.scrollTop=scroll===-1?area.scrollHeight:scroll;")
.replace("board:data.board,scroll:pane.scrollTop",()=>"board:data.board,scroll:(pane.querySelector('.split-reader')||pane).scrollTop")
.replace("const apps=[['inbox','消息','mail']",()=>"const apps=[['inbox','通讯','mail']")
.replace("</head>",()=>"<style>\n@media(min-width:1241px){\n #mju.opened.ac-phone.ac-thread #sheet:not(:has(.launcher)){\n   background:radial-gradient(var(--edge) .75px,transparent .85px) 0 0/14px 14px,\n     linear-gradient(145deg,var(--wash),var(--paper) 76%)\n }\n #mju.ac-thread #sheet #detailsPane,#mju.ac-thread #sheet #acMessages{background:transparent}\n}\n#mju #sheet #detailsPane .portrait-tools .file-actions button{display:flex;flex-direction:row;align-items:center;justify-content:center;gap:7px;min-height:44px}\n#mju #sheet #detailsPane .m-settings:has(#mName){max-width:620px;margin-inline:auto}\n#mju #sheet #detailsPane .m-settings:has(#mName) label{padding:6px 12px;background:var(--panel711);border-bottom:1px solid var(--panel-border);cursor:pointer}\n#mju #sheet #detailsPane .m-settings:has(#mName) label:has(:checked){background:var(--soft);color:var(--accent)}\n#mju #sheet #detailsPane .m-settings:has(#mName)>.m-links{bottom:0;box-shadow:none;border:0;background:transparent;padding:12px 0;position:static}\n#mju #sheet #detailsPane [data-act=mCreate]{width:100%;justify-content:center}\n@media(max-width:370px){\n #mju.ac-thread #sheet #detailsPane .m-compose:has(#mInput){display:grid;grid-template-columns:1fr 1fr 1.45fr;gap:6px}\n #mju.ac-thread #sheet #detailsPane .m-compose #mInput{grid-column:1/-1;width:100%;min-width:0}\n #mju.ac-thread #sheet #detailsPane .m-compose button{min-height:38px;white-space:nowrap}\n}\n@media(min-width:720px){\n #mju #sheet #detailsPane .configuration .theme711{position:sticky;top:min(0px,calc(100dvh - 590px));max-height:none;overflow:visible}\n #mju #sheet #detailsPane .portrait-tools{display:grid;grid-template-columns:minmax(200px,36%) minmax(0,1fr);gap:12px 24px;align-items:center;margin:18px auto;max-width:760px}\n #mju #sheet #detailsPane .portrait-tools .photo-stage{grid-row:1/4;align-self:stretch;margin:0}\n #mju #sheet #detailsPane .portrait-tools .file-actions{display:flex;gap:10px}\n #mju #sheet #detailsPane .portrait-tools .file-actions button{flex:1}\n #mju.ac-phone #sheet #detailsPane .record{max-width:1080px;margin-inline:auto}\n #mju.ac-phone #sheet #detailsPane .configuration{max-width:1000px;margin-inline:auto}\n #mju.in-calendar #sheet .cal-shell{max-width:1160px;margin-inline:auto}\n #mju #sheet #desk711 .home711{max-width:1160px;margin-inline:auto}\n #mju.ac-phone #sheet #detailsPane:not(:has(.launcher,.record,.configuration,#conversationRail,#acMessages)){\n   max-width:860px;width:100%;margin-inline:auto\n }\n #mju.ac-phone.co-main{--track711:min(740px,calc(100vw - 54px))}\n}\n@media(min-width:860px){\n #mju #sheet #detailsPane .mail711{display:grid;gap:14px;grid-template-columns:repeat(3,minmax(0,1fr));width:100%}\n #mju #sheet #detailsPane .mail711>div{margin:0}\n #mju #sheet #detailsPane .mail711>div:nth-child(n+4){grid-column:1/-1}\n #mju #sheet #detailsPane .mail711>div:nth-child(-n+3){padding:10px 12px;display:flex;flex-direction:column}\n #mju #sheet #detailsPane .mail711>div:nth-child(-n+3)>p{flex:1}\n #mju #sheet #detailsPane .mail711 label:has(>input[type=checkbox]){flex-wrap:nowrap;line-height:1.45}\n #mju #sheet #detailsPane .mail711 label:has(>input[type=checkbox]) input{flex:none}\n #mju #sheet #detailsPane .mail711 .cadence{gap:4px}\n #mju #sheet #detailsPane .mail711 .cadence input{flex-basis:58px}\n #mju.ac-phone #sheet:has(#conversationRail) #acNav{display:none}\n #mju #conversationRail .rail-tabs{flex:none;display:grid;grid-template-columns:repeat(3,1fr);gap:3px;padding:6px 0;border-top:1px solid var(--panel-border)}\n #mju #conversationRail .rail-tabs button{display:flex;align-items:center;justify-content:center;gap:5px;font-size:14px;min-height:40px;border-radius:10px}\n #mju #conversationRail .rail-tabs button:is(:hover,[aria-current]){color:var(--accent);background:var(--soft)}\n #mju.ac-thread #sheet:has(#conversationRail) #sheetTop>h2{margin-left:calc(max(0px,(100vw - 1240px)/2) + clamp(282px,29vw,360px) - 92px)}\n #mju.ac-thread #sheet:has(#conversationRail) #sheetTop>button:first-child{flex-basis:98px;width:98px;gap:12px}\n #mju.ac-thread #sheet:has(#conversationRail) #sheetTop>button:first-child::after{content:\"返回\";color:var(--title-color);font:600 15px var(--title-font)}\n #mju.ac-phone.opened #sheet #detailsPane:has(>#conversationRail){\n   display:grid;grid-template-columns:clamp(282px,29vw,360px) minmax(0,1fr);\n   grid-template-rows:minmax(0,1fr) auto;min-height:0;width:100%;max-width:1240px;\n   margin-inline:auto;padding:0;overflow:hidden;scrollbar-gutter:auto;align-items:stretch\n }\n #mju #sheet #conversationRail{\n   grid-area:1/1/3/2;display:flex;flex-direction:column;min-height:0;min-width:0;\n   background:var(--panel711);border-right:1px solid var(--panel-border);padding:12px 8px 0\n }\n #mju #sheet #conversationRail .co-find{\n   display:flex;align-items:center;position:relative;inset:auto;gap:8px;color:var(--muted);\n   flex:none;width:100%;margin:0 0 6px;background:var(--soft);padding:0 12px;border-radius:12px;height:40px\n }\n #mju #sheet #conversationRail .co-find svg{position:static;flex:none}\n #mju #sheet #conversationRail input{min-width:0;flex:1;padding:0;margin:0;border:0;background:transparent;height:38px;font-size:14px;color:var(--fg)}\n #mju #sheet #conversationRail #mResults{\n   min-height:0;flex:1;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;\n   padding:0 4px;margin:0;width:100%;background:none;border:none;border-radius:0\n }\n #mju #sheet #conversationRail .co-line{padding:3px 8px;border:0;border-radius:10px}\n #mju #sheet #conversationRail .co-line:hover{background:var(--soft)}\n #mju #sheet #conversationRail :is(.co-line:has([aria-current=true]),button[aria-current=true]:not(.m-row)){\n   background:color-mix(in srgb,var(--accent) 13%,transparent);box-shadow:inset 3px 0 var(--accent)\n }\n #mju #sheet #conversationBlank{grid-area:1/2;display:grid;place-content:center;justify-items:center;gap:10px;color:var(--muted);font-size:14px}\n #mju #sheet #detailsPane:has(>#conversationBlank)>:is(.empty,.m-links,small){grid-column:2;text-align:center}\n #mju #conversationBlank strong{color:var(--fg);font-size:18px}\n #mju #conversationBlank svg{color:var(--accent)}\n #mju #sheet #acMessages{grid-area:1/2;min-width:0;padding-inline:clamp(18px,3vw,40px)}\n #mju #sheet #detailsPane>.m-footer{grid-area:2/2;min-width:0;max-height:42vh;border-top:1px solid var(--panel-border);padding:10px 18px}\n #mju #sheet #detailsPane>.m-footer .m-compose button{padding-inline:12px}\n #mju #sheet #acMessages .m-msg>div{max-width:min(78%,36em)}\n}\n/* Both directories share row geometry even when their parent page changes. */\n#mju.ac-phone #sheet #detailsPane :is(#mResults,#contactResults) summary{\n display:flex;align-items:center;gap:9px;list-style:none;min-height:42px;padding:0 8px;\n font:600 14px/1.5 var(--font,system-ui);color:var(--fg);border-bottom:1px solid var(--panel-border)\n}\n#mju #sheet #detailsPane :is(#mResults,#contactResults) summary small{margin-left:auto;font:500 13px/1.5 var(--font,system-ui);color:var(--muted)}\n#mju #sheet #detailsPane :is(#mResults,#contactResults) summary::before{\n content:'';width:7px;height:7px;border:solid var(--accent);border-width:0 2px 2px 0;transform:rotate(-45deg)\n}\n#mju #sheet #detailsPane :is(#mResults,#contactResults) details[open]>summary::before{transform:rotate(45deg)}\n#mju #sheet #detailsPane :is(#mResults,#contactResults) :is(.co-line,.co-person,.co-account){\n padding:0 8px;min-height:64px;gap:10px;border:none;border-radius:10px;margin:2px 0\n}\n#mju #sheet #detailsPane :is(#mResults,#contactResults) :is(.co-face,.co-person-name .id-pic,.co-face .id-pic,.m-mark,.co-news){\n width:40px;height:40px;min-height:40px;flex:none\n}\n#mju #sheet #detailsPane :is(#mResults,#contactResults) :is(.co-person-name,.m-row){padding:6px 0;min-height:60px;gap:10px}\n#mju #sheet #detailsPane :is(#mResults,#contactResults) b{display:block;font:700 15px/1.45 var(--title711);color:var(--fg)}\n#mju #sheet #detailsPane :is(#mResults,#contactResults) :is(.co-person-name,.m-row) small{font:400 13px/1.5 var(--font,system-ui);color:var(--muted);margin-top:2px}\n@media(min-width:860px){\n #mju #sheet #detailsPane #conversationRail :is(#mResults,#contactResults,#coResults){scrollbar-gutter:stable}\n #mju #sheet #detailsPane #conversationRail .co-find{position:static;margin:0 0 6px;height:40px;min-height:40px}\n #mju #sheet #conversationRail .rail-tabs button{font:600 14px var(--font,system-ui)}\n #mju #sheet #conversationRail .rail-tabs svg{width:17px;height:17px}\n #mju #sheet #conversationRail :is(.co-person,.co-line,.co-account,.post-summary):hover{background:var(--soft)}\n}\n@media(prefers-reduced-motion:no-preference){\n body:not([data-effects=off]) #mju #conversationRail :is(.rail-tabs button,.co-person,.co-line,.co-account,.post-summary){transition:background-color .14s ease,color .14s ease}\n}\n\n#mju #sheet .co-news.legend-icon{color:color-mix(in srgb,var(--accent) 45%,#a75ce5);background:color-mix(in srgb,#a75ce5 12%,var(--paper))}\n#mju #sheet .co-account>svg{margin-left:auto}\n#mju #sheet .co-account .co-news{display:grid;place-items:center}\n#mju #sheet .news-file{text-align:center;max-width:440px;margin:clamp(16px,6vh,60px) auto;padding:24px 16px}\n#mju #sheet .news-file .co-news{width:64px;height:64px;margin:auto;border-radius:18px}\n#mju #sheet .news-file .co-news svg{width:34px;height:34px}\n#mju #sheet .news-file h2{font:700 21px var(--title711);margin:14px 0 4px}\n#mju #sheet .news-file small{color:var(--accent)}\n#mju #sheet .news-file p{color:var(--muted);line-height:1.8;margin:14px auto;max-width:22em;text-wrap:balance}\n@media(min-width:860px){\n #mju #sheet #contactResults .co-account{padding:9px 8px;border-radius:11px}\n #mju #sheet #conversationRail :is(#contactResults,#coResults){\n   flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;\n   margin:0;padding:0 4px;width:100%;background:transparent;border:none;border-radius:0\n }\n #mju #sheet #contactResults .co-person{padding:4px 8px;border:0;border-radius:11px;gap:4px}\n #mju #sheet #contactResults .co-person-name{overflow:hidden}\n #mju #sheet #contactResults .co-person-name span:not(.id-pic){overflow:hidden}\n #mju #sheet #contactResults .co-person-name :is(b,small){white-space:nowrap;text-overflow:ellipsis;overflow:hidden}\n #mju #sheet #conversationRail #contactResults .co-person-name[aria-current]{box-shadow:none;background:transparent}\n #mju #sheet #contactResults .co-person:has([aria-current=true]),#mju #sheet #coResults .post-summary[aria-current=true]{\n   background:color-mix(in srgb,var(--accent) 13%,transparent);box-shadow:inset 3px 0 var(--accent)\n }\n #mju #sheet #contactResults .co-person:hover,#mju #sheet #coResults .post-summary:hover{background:var(--soft)}\n #mju #sheet #detailsPane .split-reader{\n   grid-area:1/2/3/3;overflow:auto;overscroll-behavior:contain;min-height:0;min-width:0;\n   padding:clamp(14px,2vw,28px);scrollbar-width:thin;container-type:inline-size\n }\n #mju #sheet #detailsPane .split-reader .record{gap:20px;grid-template-columns:minmax(220px,38%) minmax(0,1fr)}\n @container(max-width:620px){\n   #mju #sheet #detailsPane .split-reader .record{display:flex;flex-direction:column;align-items:stretch;gap:14px}\n   #mju #sheet #detailsPane .split-reader .record .left711{position:static}\n }\n #mju #sheet #coResults .post-summary{display:flex;align-items:start;text-align:left;gap:10px;padding:13px 10px;width:100%;border-radius:12px;margin:3px 0}\n #mju #sheet .post-summary :is(.sn-avatar,.id-pic,.co-news){width:36px;height:36px;flex:none;border-radius:50%}\n #mju #sheet .post-lines{display:grid;grid-template-columns:1fr auto;flex:1;gap:6px;min-width:0}\n #mju #sheet .post-lines strong{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n #mju #sheet .post-lines :is(time,small){font:12px/1.5 var(--font,system-ui);color:var(--muted)}\n #mju #sheet .post-lines small{grid-column:1/-1;color:var(--accent)}\n #mju #sheet .post-lines>span{grid-column:1/-1;font:14px/1.55 var(--font,system-ui);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;white-space:normal}\n #mju #sheet .split-reader .sn{max-width:690px;margin:auto;padding:0;min-height:100%;display:flex;flex-direction:column}\n #mju #sheet .split-reader .sn-item{border:1px solid var(--panel-border);background:var(--panel711);border-radius:var(--corner711);padding:18px 22px}\n #mju #sheet .split-reader .sn-text{font-size:16px;line-height:1.85;margin-block:16px;white-space:pre-wrap}\n #mju #sheet .split-reader .sn-row{justify-content:flex-end;gap:8px}\n #mju #sheet .split-reader .sn-comment{position:static;margin-top:auto;padding:9px 12px;border:1px solid var(--panel-border);border-radius:14px;box-shadow:0 3px 14px #172b4d0d}\n #mju #sheet .split-reader .sn ul{margin:0 0 12px}\n #mju #sheet .split-reader .sn li{padding:8px 0}\n #mju #sheet .split-reader .sn h3{margin:12px 0 6px}\n @media(max-height:460px){\n   #mju #sheet #detailsPane .split-reader{padding-block:12px}\n   #mju #sheet .split-reader .sn-item{padding:10px 16px}\n   #mju #sheet .split-reader .sn-text{margin:6px 0;line-height:1.65}\n   #mju #sheet .split-reader .sn-row{margin:0}\n   #mju #sheet .split-reader .sn-comment{padding:5px 8px}\n   #mju #sheet .split-reader .sn li{padding:5px 0}\n   #mju #sheet .split-reader .sn ul{margin-bottom:4px}\n }\n #mju #sheet .split-reader .sn-comment input{min-width:0}\n #mju #sheet .feed-empty{display:grid;justify-items:center;align-content:center;height:100%;gap:16px;color:var(--muted)}\n}\n</style></head>")
.replace("  function homePage(){\n    picking=false;",()=>"  const layoutConversations=(function installConversationLayout(){\n  const wide=matchMedia('(min-width: 860px)');\n  let railTop=0;\n  function mountRail(){\n    const threadOpen=view==='mThread';\n    if(!threadOpen&&view!=='inbox')return;\n    const existing=$('conversationRail');\n    if(!wide.matches){\n      if(existing){\n        if(!threadOpen){\n          pane.before(existing.querySelector('.co-find'));\n          pane.insertBefore($('mResults'),$('conversationBlank'));\n          $('conversationBlank')?.remove();\n        }\n        existing.remove();\n      }\n      return;\n    }\n    if(existing)return;\n    if(threadOpen)revealDetail($('acMessages'));\n    const rail=document.createElement('aside');\n    rail.id='conversationRail';\n    rail.setAttribute('aria-label','会话列表');\n    if(threadOpen){\n      rail.innerHTML='<label class=\"co-find\">'+ico('search',17)+'<input type=\"search\" aria-label=\"搜索会话\" placeholder=\"搜索联系人、群聊或消息\" maxlength=\"80\"></label><div id=\"mResults\"></div>';\n      const input=rail.querySelector('input'),list=rail.querySelector('#mResults');\n      input.value=query;\n      const fill=()=>{\n        list.innerHTML=results();\n        for(const b of list.querySelectorAll('[data-act]')){\n          const [a,n]=b.dataset.act.split(':');\n          const key=a==='mThread'||a==='mHit'?phone.rows[n]?.thread:\n            a==='mCompose'?'私信｜'+directory[n]?.name:a==='mEmpty'?'群聊｜'+phone.groups[n]?.name:null;\n          if(key===current?.key)b.setAttribute('aria-current','true');\n        }\n      };\n      fill();\n      input.oninput=()=>{query=input.value;fill();list.scrollTop=0};\n      list.addEventListener('toggle',e=>{\n        const group=e.target.dataset.chatGroup;\n        if(group&&!normal(query)&&e.target.isConnected)folded711[e.target.open?'delete':'add'](group);\n      },true);\n    }else{\n      const resultsNode=$('mResults');\n      resultsNode.insertAdjacentHTML('afterend','<div id=\"conversationBlank\">'+ico('mail',36)+'<strong>选择会话</strong><span>从左侧选择联系人或群聊</span></div>');\n      rail.append($('mSearch').closest('.co-find'),resultsNode);\n    }\n    const nav=document.createElement('nav');\n    nav.className='rail-tabs';\n    nav.setAttribute('aria-label','消息导航');\n    nav.innerHTML=[['inbox','消息','mail'],['actors','人物','people'],['mFeed:0','动态','feed']]\n      .map(([action,title,icon],i)=>btn(action,title,null,'',ico(icon,16)+esc(title),i?'':'aria-current=\"page\"')).join('');\n    rail.append(nav);\n    pane.prepend(rail);\n    const list=$('mResults');\n    list.scrollTop=railTop;\n    list.onscroll=()=>{railTop=list.scrollTop};\n    const selected=list.querySelector('[aria-current=true]');\n    if(selected){\n      const a=selected.getBoundingClientRect(),b=list.getBoundingClientRect();\n      if(selected.closest('.co-line')===list.querySelector('.co-line'))list.scrollTop=0;\n      else if(a.top<b.top||a.bottom>b.bottom)list.scrollTop+=a.top-b.top-(b.height-a.height)/2;\n    }\n  }\n  wide.addEventListener('change',()=>{\n    mountRail();\n    if(view==='inbox')$('mResults').innerHTML=results();\n  });\n  return mountRail;\n})();\n  function homePage(){\n    picking=false;")
.replace("$('mSearch').oninput=e=>{query=e.target.value;pane.scrollTop=0;$('mResults').innerHTML=results()};",()=>"$('mSearch').oninput=e=>{query=e.target.value;pane.scrollTop=0;$('mResults').innerHTML=results();$('mResults').scrollTop=0};layoutConversations();")
.replace("const outbox=pane.querySelector('.m-outbox');",()=>"layoutConversations();const outbox=pane.querySelector('.m-outbox');")
.replace("(word||draft(key))&&normal(name+",()=>"(word||draft(key)||innerWidth>=860)&&normal(name+").replace(/    const articles=\(phone\.feed\|\|\[\]\)\.filter[\s\S]*?(?=    phone\.groups\.forEach)/,()=>"")
.replace(/  function vinylCover\(\)\{[\s\S]*?(?=function renderPost)/,()=>"")
.replace(/const news=tab===2;[\s\S]*?(?=    function stream)/,()=>"")
.replace(/const q=news\?normal\(feedQuery\):/,()=>"const q=")
.replace(/news\?post.kind==='新闻':/,()=>"")
.replace(/news\?normal\(post.text\+post.author\):/,()=>"")
.replace(/if\(!news\)return renderPost\(post,i\);[\s\S]*?(?=      }\).join)/,()=>"return twoPanes?feedSummary(post,i):renderPost(post,i);\n")
.replace(/const blank=news\?'学都新闻暂时没有新报道。':/,()=>"const blank=")
.replace(/const refresh=readonly\(\)\|\|locked\(\)\?'':[\s\S]*?(?=      return '<section class="sn co-stream")/,()=>"const refresh=readonly()||locked()?'':(phone.socialEnabled?press('mRefresh','刷新好友动态','sn-action')+press('mRefresh:1','刷新公开动态','sn-action'):press('mSettings','开启动态','sn-action'))+(phone.newsEnabled?press('mRefresh:2','刷新报道','sn-action'):press('mSettings','开启新闻','sn-action'));\n")
.replace(/const search=news\?.*?(?='<label class="co-find")/,()=>"const search=")
.replace(/if\(!news\)\$\('coQuery'\)/,()=>"$('coQuery')"),function fadePage(change){
  const token=fadePage.token={};
  fadePage.current?.skipTransition();
  if(!document.startViewTransition||display.effects==='off'||reduced.matches)return change();
  const transition=document.startViewTransition(()=>{
    if(token!==fadePage.token)return;
    fadePage.rendering=true;
    try{change()}finally{fadePage.rendering=false}
  });
  fadePage.current=transition;
  // A resize may invalidate the browser's snapshot. Navigation still runs
  // once. Fade the live content if that page is still current.
  transition.ready.catch(error=>{
    if(error.name==='AbortError')return;
    if(error.name!=='InvalidStateError')throw error;
    if(fadePage.current===transition&&!reduced.matches&&display.effects!=='off'&&pane.isConnected)
      pane.animate([{opacity:.5},{opacity:1}],{duration:120,easing:'ease-out'});
  });
  transition.finished.finally(()=>{if(fadePage.current===transition)fadePage.current=null});
},function animatePanel(previous,next){
  animatePanel.current?.cancel();
  if(starting711||fadePage.rendering||display.effects==='off'||reduced.matches||previous===next)return;
  if(innerWidth>=860&&/^(actors|mThread|mFeed)$/.test(next))return;
  animatePanel.current=pane.animate?.([{opacity:0},{opacity:1}],{duration:display.effects==='light'?100:180,easing:'ease-out'});
},function cross711(outward){
  const opacity=ui.dataset.crossing?Number(getComputedStyle(ui).opacity):outward?0:1;
  stop711();
  ui.dataset.crossing=outward?'out':'in';
  const cross=animate711(ui,[{opacity},{opacity:outward?1:0}],duration711());
  cross.onfinish=()=>{
    if(!outward){ui.close();leaving711=false}
    stop711();
  };
}).replace('__MJU_DATA_JSON__',()=>JSON.stringify(data).replaceAll('<','\\u003c'));
  }catch(error){console.warn('[MJU terminal]',error);fail()}
}

let jumpDialog=null,jumpInProgress=null;
function mountJump(dialog,shortcut){
  const session=liveMap;
  const box=session?.dialog||D.createElement('section');
  if(session){
    const frame=box.querySelector('iframe');
    frame.inert=true;
    box.classList.add('jump-active');
    if(shortcut)markDock('jump');
    dialog.release=()=>{
      box.classList.remove('jump-active');
      frame.inert=false;
      markDock(session.entry);
      frame.focus({preventScroll:true});
      if(drawerMotion()){
        retireJump(dialog);
        return true;
      }
    };
  }else{
    box.className='ac-panel ready';
    box.id='mju-drawer';
    box.setAttribute('aria-label','跳时');
    const drawer={dialog:box};
    attachDrawer(drawer,'jump',()=>{});
    dialog.release=()=>{drawer.detach(true);return true};
  }
  box.append(dialog);
  dialog.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      e.preventDefault();e.stopPropagation();closeTimeJump();
    }
  });
  dialog.tabIndex=-1;
  dialog.focus({preventScroll:true});
}
function closeTimeJump(){
  const dialog=jumpDialog;
  jumpDialog=null;
  if(dialog&&!dialog.release?.())dialog.remove();
}
function openTimeJump(preselected,shortcut=false){
 if(dead||historyMode||jumpDialog||jumpInProgress)return;
// This is a view of the existing controller. A blocked turn has no plan or confirm action.
 let cal,blocked='';
 const controller=W.__MJU_TIME_JUMP__;
 try{
   if(!controller?.jumpCalendar)throw Error('跳时功能尚未就绪，请刷新后再试');
   cal=controller.jumpCalendar();
 }catch(e){
   const now=snapshot?.s?.时空;
   if(!e.message?.startsWith('最新楼层还没有剧情回复')||!now){W.toastr?.warning?.(e.message||String(e));return}
   blocked=e.message;
   cal={date:now.日期,time:now.时间};
 }
 const dialog=D.createElement('section');
 dialog.className='jump-dialog';dialog.setAttribute('aria-labelledby','mju-jump-title');
 const row=sh.querySelector('.ui:not(.theme-out) .dock-row');
 dialog.dataset.skin=row.dataset.skin;
 const [hours,minutes]=cal.time.split(':').map(Number);
 const start=Date.parse(cal.date+'T'+cal.time+':00Z');
 const marks=Array.from({length:60},(_,i)=>'<path d="M60 8V'+(i%5?11:16)+'" transform="rotate('+i*6+' 60 60)" stroke="currentColor" stroke-width="'+(i%5?1:2)+'" opacity="'+(i%5?.42:1)+'"/>').join('');
 const hand=(angle,len,width)=>'<path d="M60 60V'+len+'" transform="rotate('+angle+' 60 60)" stroke="currentColor" stroke-width="'+width+'"/>';
 const now='<div class="j-now"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" opacity=".2"/>'+
   marks+hand(6*minutes,26,2)+hand(30*(hours%12)+minutes/2,34,4)+'<circle cx="60" cy="60" r="4" fill="currentColor"/></svg>'+
   '<div><small>当前时间 · '+esc(cal.date.slice(5).replace('-','.'))+' 周'+'日一二三四五六'[new Date(start).getUTCDay()]+'</small><strong>'+esc(cal.time)+'</strong></div></div>';
 const head='<div class="j-head"><button type="button" data-j-close aria-label="返回"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M15 5L8 12L15 19"/></svg></button><h2 id="mju-jump-title">跳时</h2></div>';
 if(blocked){
   dialog.innerHTML=head+'<div class="j-body paused711">'+now+
     '<div class="j-blocked"><svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14V17"/></svg>'+
     '<h3>等待剧情回复</h3><p>收到新一轮剧情回复后，就可以选择要前往的时间。</p><small>若已提交行动却没有收到回复，请重试生成，避免重复提交。</small>'+
     '<button type="button" data-j-close>返回</button></div></div>';
   for(const b of dialog.querySelectorAll('[data-j-close]'))b.onclick=closeTimeJump;
   jumpDialog=dialog;
   try{mountJump(dialog,shortcut)}catch(e){closeTimeJump();W.toastr?.warning?.(e.message||String(e))}
   return;
 }
 const quick=[15,30,60].map(n=>'<button type="button" data-later="'+n+'">'+(n===60?'+1 小时':'+'+n+' 分')+'</button>').join('');
 dialog.innerHTML=head+'<p class="j-sub"></p><div class="j-body"><div class="j-fields">'+now+
   '<div class="j-quick">'+quick+'</div><div class="j-grid"><label>目标日期<input type="date" data-j-date></label><label>时间<input type="time" data-j-time></label></div>'+
   '<div class="j-ref"><label>参考篇章（可选）<select data-j-chapter><option value="">自定义日期</option></select></label><label data-j-ref-label hidden>参考日期<select data-j-ref></select></label></div></div>'+
   '<div class="j-result"><div class="j-destination"><span data-j-target-date></span> <span data-j-target-time></span><small data-j-span></small></div>'+
   '<h3>区间预览</h3><div class="j-preview" data-j-preview aria-live="polite"></div>'+
   '<p class="j-note">确认后将生成世界演化记录并更新存档，停在目标时刻。跨度过长可能超出模型容量。</p><p class="j-error" data-j-error role="alert"></p>'+
   '<div class="j-actions"><button type="button" data-j-close>取消</button><button type="button" data-j-confirm disabled>确认跳时 <span aria-hidden="true">→</span></button></div></div></div>';
 const shortcuts=[...dialog.querySelectorAll('[data-later]')];
 for(const b of shortcuts)b.onclick=()=>{
   const target=new Date(start+Number(b.dataset.later)*60000).toISOString();
   chapter.value='';$j('ref-label').hidden=true;
   date.value=target.slice(0,10);time.value=target.slice(11,16);update();
 };
 function showElapsed(){
   const delta=(Date.parse(date.value+'T'+time.value+':00Z')-start)/60000;
   for(const b of shortcuts)b.setAttribute('aria-pressed',String(Number(b.dataset.later)===delta));
   $j('span').textContent=delta>0?'经过 '+[Math.floor(delta/1440)+' 天',Math.floor(delta/60)%24+' 小时',delta%60+' 分钟'].filter(t=>!t.startsWith('0 ')).join(' '):'';
 }
 if(controller.previewOnly===true)dialog.querySelector('.j-sub').textContent='本机模拟只移动时钟，不生成正文或结算事件';
 const $j=k=>dialog.querySelector('[data-j-'+k+']'),chapter=$j('chapter'),reference=$j('ref'),date=$j('date'),time=$j('time'),confirm=$j('confirm'),error=$j('error'),preview=$j('preview');
 const periodEnd=(d,p)=>p==='year'?d.slice(0,4)+'-12-31':p==='month'?new Date(Date.UTC(Number(d.slice(0,4)),Number(d.slice(5,7)),0)).toISOString().slice(0,10):d;
 const chapters=cal.chapters.map(c=>({...c,dates:c.dates.filter(x=>periodEnd(x.date,x.precision)>=cal.date)})).filter(c=>c.dates.length);
 const addOption=(select,value,text)=>{const opt=D.createElement('option');opt.value=value;opt.textContent=text;select.append(opt);};
 for(const c of chapters)addOption(chapter,c.id,c.title);
 date.min=cal.date;date.max='9999-12-29';const nextDay=new Date(cal.date+'T00:00:00Z');nextDay.setUTCDate(nextDay.getUTCDate()+1);const nextDate=nextDay.toISOString().slice(0,10);date.value=calendarDay(preselected)&&preselected>cal.date&&preselected<=date.max?preselected:nextDate<=date.max?nextDate:cal.date;time.value='00:00';
 let plan=null;

 function update(){showElapsed();plan=null;confirm.disabled=true;error.textContent='';$j('target-date').textContent=date.value||'—';$j('target-time').textContent=time.value||'—';try{plan=controller.jumpPreview(date.value,time.value,cal.stamp);const metrics=D.createElement('div');metrics.className='j-metrics';for(const [label,value] of [['区间事件',plan.count],['关联资料',plan.related],['抵达后参考',plan.upcoming]]){const card=D.createElement('div');card.className='j-metric';const number=D.createElement('strong'),caption=D.createElement('span');number.textContent=String(value);caption.textContent=label;card.append(number,caption);metrics.append(card);}const summary=D.createElement('div');summary.className='j-chapters';summary.textContent=plan.chapters.length?'目标日期参考篇章：'+plan.chapters.join('、'):'暂无进行中的参考篇章';preview.replaceChildren(metrics,summary);confirm.disabled=false;}catch(e){preview.textContent='请选择晚于当前的日期与时间。';if(date.value+' '+time.value>cal.date+' '+cal.time)error.textContent=e.message||String(e);}}
 function chooseRef(){const c=chapters.find(c=>c.id===chapter.value),r=c?.dates[Number(reference.value)];if(!r)return;date.value=r.date<cal.date?cal.date:r.date;time.value='00:00';update();}
 chapter.addEventListener('change',()=>{reference.replaceChildren();const c=chapters.find(c=>c.id===chapter.value);$j('ref-label').hidden=!c;if(!c)return;for(const [i,r] of c.dates.entries())addOption(reference,String(i),r.precision==='year'?r.date.slice(0,4)+'年（可自选日期）':r.precision==='month'?r.date.slice(0,7)+'（可自选日期）':r.date);chooseRef();});
 reference.addEventListener('change',chooseRef);date.addEventListener('input',()=>{chapter.value='';$j('ref-label').hidden=true;time.value='00:00';update()});time.addEventListener('input',update);
 for(const b of dialog.querySelectorAll('[data-j-close]'))b.addEventListener('click',()=>{if(!jumpInProgress)closeTimeJump()});
 dialog.addEventListener('cancel',e=>{e.preventDefault();if(!jumpInProgress)closeTimeJump()});
 confirm.addEventListener('click',async()=>{if(!plan||jumpInProgress)return;const selectedDate=date.value,selectedTime=time.value;const token={};jumpInProgress=token;for(const x of dialog.querySelectorAll('button,input,select'))x.disabled=true;confirm.textContent='提交跳时…';error.textContent='';try{const result=await controller.commitJump(selectedDate,selectedTime,cal.stamp);if(jumpInProgress!==token||dead)return;closeTimeJump();closeLiveMap(true);W.toastr?.success?.('已提交跳时请求：'+result.date+' '+result.time+'，请核对 AI 回复及变量更新');prev='';schedule();}catch(e){if(jumpInProgress!==token||dead)return;if(jumpDialog===dialog){for(const x of dialog.querySelectorAll('button,input,select'))x.disabled=false;
          update();error.textContent=e.message||String(e);confirm.textContent='确认重试';
          error.scrollIntoView({block:'nearest'});for(const b of dialog.querySelectorAll('[data-j-close]'))b.disabled=false;}else W.toastr?.warning?.(e.message||String(e));}finally{if(jumpInProgress===token)jumpInProgress=null;}});
 jumpDialog=dialog;try{update();mountJump(dialog,shortcut);}catch(e){closeTimeJump();W.toastr?.warning?.('无法打开跳时窗口：'+(e.message||String(e)));}
}

let snapshot=null,observed=null;
function selectedStamp(){
 const chat=ctx().chat,m=chat?.at(-1),index=m?.swipe_id??0;
 const data=m?.variables?.[index]?.stat_data;
 return data?JSON.stringify([chat.length,index,data]):null;
}
function render(local=false){
 if(dead||!W.__MJU_EVENT_STATE__)return;
 const c=ctx(),form=D.querySelector('#send_form'),chatId=c.getCurrentChatId?.()||c.chatId,card=c.characters?.[c.characterId],versions=[card?.data?.character_version,card?.character_version].filter(v=>typeof v==='string'&&v.trim()).map(v=>v.trim()),id=JSON.stringify([c.characterId??'',card?.avatar??'',chatId??'']);
 if(!form||!chatId||c.groupId||!versions.length||!versions.every(v=>v==="0.45.7")||!String(c.chat?.[0]?.mes).includes('<MJU建档>')){closeLiveMap();closeTimeJump();historyMode=null;beforeHistory=null;snapshot=null;prev='';lastScreen=null;host.remove();return}
 if(!device.ready(id)){closeLiveMap();closeTimeJump();host.remove();return}
 if(key!==id){draftCache=null;closeLiveMap();closeTimeJump();historyMode=null;beforeHistory=null;snapshot=null;lastScreen=null;key=id;loadDisplay(id);query='';view='main';prev='';fold.clear();page='';scroll=0}
 let s,v;
 if(local&&snapshot?.id===id){({s,v}=snapshot)}else{
  v=getVariables({type:'chat'})['MoJin建档'];
  if(!v?.ready){closeLiveMap();closeTimeJump();snapshot=null;prev='';lastScreen=null;host.remove();return}
  s=W.__MJU_EVENT_STATE__?.snapshot();
  if(!s){closeLiveMap();closeTimeJump();snapshot=null;prev='';lastScreen=null;host.remove();return}
  const focusStamp=W.__MJU_EVENT_STATE__?.focusStamp?.()??null;
  observed=selectedStamp();snapshot={id,s,v,focusStamp,signature:JSON.stringify([s,v.side,v.avatar,focusStamp])};
 }
 const nextHistory=W.__MOJIN_FLOOR_UI__?.history?.()??null;
 const historyChanged=historyMode?.stamp!==nextHistory?.stamp;
 if(historyChanged){closeLiveMap();closeTimeJump();if(nextHistory){if(!historyMode)beforeHistory={page,view,query,scroll,fold:[...fold]};page='';view='main';query='';fold.clear();scroll=0;}else{const old=beforeHistory;page=old?.page??'';view=old?.view??'main';query=old?.query??'';scroll=old?.scroll??0;fold=new Set(old?.fold??[]);beforeHistory=null;}prev='';lastScreen=null;lastDockKey='';for(const a of sh.getAnimations?.()??[])a.cancel();}
 historyMode=nextHistory;
 if(historyMode)s=historyMode.s;
 if(liveMap?.mailPending&&liveMap.phone.branch===phoneView(s).branch)return;
 if(host.nextSibling!==form)form.before(host);
 const oldTheme=theme;theme=choice==='auto'?(v.side==='magic'?2:/常盘台/.test(s.主角.身份)?1:0):themes.indexOf(choice);
 if(oldTheme!==theme)announceAppearance();
 const sig=JSON.stringify([historyMode?[historyMode.stamp,s]:snapshot.signature,page,theme,view]);const recovered=liveMap?.recheckTravel?.();if(sig===prev)return;if(!recovered)closeLiveMap();if(jumpDialog&&!jumpInProgress)closeTimeJump();prev=sig;paint(s,v);markDock(page?'apps':liveMap?.entry);
 const box=sh.querySelector('.panel:not(.closing) .readout:not(.outgoing)');if(box){box.scrollTop=scroll;box.onscroll=()=>{if(box.isConnected&&!box.closest('.closing,.outgoing'))scroll=box.scrollTop}}
}
sh.addEventListener('click',e=>{const k=e.composedPath().find(n=>n?.dataset?.tab)?.dataset.tab;if(!k)return;e.preventDefault();e.stopPropagation();if(historyMode&&k==='toggle')return W.__MOJIN_FLOOR_UI__?.exitHistory?.();if(historyMode&&k==='设置')return;if(!labels.includes(k)&&k!=='toggle')return;scroll=0;query='';view='main';prev='';fold.clear();page=k==='toggle'||k===page?'':k;render(true)},{capture:true});

sh.addEventListener('click',e=>{

 const b=e.composedPath().find(n=>n?.dataset?.view||n?.dataset?.go);
 if(b){e.preventDefault();e.stopPropagation();const id=b.dataset.go,nextView=id?'changes':b.dataset.view;if(!id&&nextView===view)return;view=nextView;scroll=0;prev='';render(true);
 if(id){const el=Array.from(sh.querySelectorAll('.readout:not(.outgoing) .story-body:not(.outgoing) [data-ref]')).find(n=>n.dataset.ref===id);if(el){el.classList.add('mark');const box=sh.querySelector('.readout:not(.outgoing)');box.scrollTop+=el.getBoundingClientRect().top-box.getBoundingClientRect().top-50}}
 return}
 const item=e.composedPath().find(n=>n?.tagName==='SUMMARY')?.parentElement;if(!item)return;
 const id=item.dataset.id;
 if(item.classList.contains('more')){e.preventDefault();e.stopPropagation();toggleArchive(item);return}
 if(fold.has(id))fold.delete(id);else fold.add(id);
});
const archiveAnimations=new WeakMap();
function toggleArchive(item){
 const content=item.querySelector(':scope > .in'),id=item.dataset.id;
 const opening=item.classList.contains('is-closing')||!item.open;
 // Fold records the requested final state, even if a page refresh interrupts the motion.
 if(opening)fold.add(id);else fold.delete(id);
 const currentHeight=item.open?content.getBoundingClientRect().height:0;
 const currentOpacity=item.open?Number(W.getComputedStyle(content).opacity):0;
 const previous=archiveAnimations.get(item);if(previous){previous.onfinish=null;previous.cancel();archiveAnimations.delete(item)}
 item.classList.remove('is-animating','is-closing');
 if(!content.animate||W.matchMedia?.('(prefers-reduced-motion: reduce)').matches){item.open=opening;return}
 item.open=true;
 const targetHeight=opening?content.getBoundingClientRect().height:0;
 item.classList.add('is-animating');item.classList.toggle('is-closing',!opening);
 const animation=content.animate([{opacity:currentOpacity},{opacity:opening?1:0}],{duration:260,easing:'cubic-bezier(.22,.75,.25,1)',fill:'both'});
 archiveAnimations.set(item,animation);
 animation.onfinish=()=>{if(archiveAnimations.get(item)!==animation)return;item.open=opening;item.classList.remove('is-animating','is-closing');archiveAnimations.delete(item);animation.cancel()};
}

sh.addEventListener('input',e=>{
 if(e.target.type!=='search'||e.isComposing)return;
 query=e.target.value;const pos=e.target.selectionStart;prev='';scroll=0;render(true);const input=sh.querySelector('input[type=search]');input?.focus({preventScroll:true});input?.setSelectionRange(pos,pos)
});
sh.addEventListener('compositionend',e=>e.target.dispatchEvent(new W.Event('input',{bubbles:true})));
let timer=null;const stops=[];
const watch=setInterval(()=>{
 if(dead||D.hidden||!snapshot||historyMode||jumpInProgress||timer!==null)return;
 const stamp=selectedStamp();
 if(stamp&&stamp!==observed)schedule();
},750);
stops.push(()=>clearInterval(watch));
function schedule(){if(dead||timer!==null)return;timer=setTimeout(()=>{timer=null;render()},80)}
function listen(type){if(!type||dead)return;const r=eventOn(type,schedule);stops.push(()=>{if(typeof r==='function')r();else if(r?.stop)r.stop();else if(typeof eventRemoveListener==='function')eventRemoveListener(type,schedule)})}
const chatChanged=()=>{draftCache=null;closeLiveMap();focusInProgress=null;jumpInProgress=null;closeTimeJump();prev='';schedule();};
if(tavern_events.CHAT_CHANGED){const r=eventOn(tavern_events.CHAT_CHANGED,chatChanged);stops.push(()=>{if(typeof r==='function')r();else if(r?.stop)r.stop();else if(typeof eventRemoveListener==='function')eventRemoveListener(tavern_events.CHAT_CHANGED,chatChanged)});}
for(const k of ['MESSAGE_SWIPED','MESSAGE_DELETED','MESSAGE_EDITED','MESSAGE_UPDATED','GENERATION_ENDED','CHARACTER_MESSAGE_RENDERED','MESSAGE_SENT'])listen(tavern_events[k]);
waitGlobalInitialized('Mvu').then(()=>{if(dead)return;listen(Mvu.events.VARIABLE_UPDATE_ENDED);schedule()}).catch(e=>{if(!dead)console.warn('[MoJin status initialization]',e)});
function releaseChange(){if(!dead&&page==='设置')refresh()}
W.addEventListener('mojin-version-ui-change',releaseChange);
function historyChange(){if(!dead){prev='';render();}}
W.addEventListener('mojin-floor-history-change',historyChange);
W.addEventListener('mojin-opening-ready',schedule);W.addEventListener('mju-event-state-ready',schedule);W.addEventListener('mju-time-jump-ready',schedule);W.addEventListener('mju-focus-change',schedule);function destroy(){if(dead)return;closeLiveMap();closeTimeJump();dead=true;clearTimeout(timer);timer=null;for(const stop of stops.splice(0))try{stop()}catch(_){}for(const a of sh.getAnimations?.()??[])a.cancel();host.remove();W.removeEventListener('mojin-version-ui-change',releaseChange);W.removeEventListener('mojin-floor-history-change',historyChange);W.removeEventListener('mojin-opening-ready',schedule);W.removeEventListener('mju-event-state-ready',schedule);W.removeEventListener('mju-time-jump-ready',schedule);W.removeEventListener('mju-phone-change',phoneChanged);W.removeEventListener('mju-focus-change',schedule);window.removeEventListener('pagehide',destroy);if(W.__MOJIN_STATUS_OWNER__?.destroy===destroy)delete W.__MOJIN_STATUS_OWNER__;}
W.__MOJIN_STATUS_OWNER__={destroy,checkBoundBook,phoneMark,readingOptions,rememberReading,showHistory(){if(dead||!W.__MOJIN_FLOOR_UI__?.history?.())return false;prev='';render();return !!(historyMode&&host.isConnected&&snapshot)},portraitUrls(name,me=false){if(dead||currentScope()!==key||!snapshot)return [];return portraitUrls(name,me,false,snapshot?.v?.avatar??'')},appearance(){return {theme:themes[theme]||themes[0],revision:appearanceRevision}},
    async workshopPortrait(target,value){
      if(dead||historyMode||!portraitData(value)||!(target==='@player'||/^npc:[^\x00-\x1f]{1,160}$/.test(target)))return false;
      const scope=currentScope();
      if(scope!==key||!device.ready(scope))return false;
      const next={...prefs,portraits:{...prefs.portraits,[target]:value}};
      if(!await device.put(prefsKey,JSON.stringify(next))||dead||key!==scope||currentScope()!==scope)return false;
      remembered.delete(scope);
      prefs=next;
      if(liveMap)liveMap.changed=true;
      else if(snapshot)refresh();
      announceAppearance();
      return true;
    },exportPortraits(){if(dead||historyMode||!snapshot||currentScope()!==key)throw Error('当前状态不可导出头像');return {...prefs.portraits};},async restorePortraits(portraits){if(dead||historyMode||!snapshot||currentScope()!==key||liveMap)return false;const next={...prefs,portraits:{}};for(const [k,v] of Object.entries(portraits??{})){if(!(k==='@player'||/^(npc|org):[^\x00-\x1f]{1,160}$/.test(k))||typeof v!=='string'||v.length>=400000||!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v))return false;Object.defineProperty(next.portraits,k,{value:v,writable:true,enumerable:true,configurable:true});}const scope=key;if(!await device.put(prefsKey,JSON.stringify(next))||dead||key!==scope||currentScope()!==scope)return false;remembered.delete(key);prefs=next;refresh();return true;}};window.addEventListener('pagehide',destroy,{once:true});W.dispatchEvent(new W.Event('mojin-status-owner-ready'));schedule()
})();
