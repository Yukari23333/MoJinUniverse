// Self-contained scenery for the first chat message. All geometry is decorative.
function academySky(){
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const wheel=(magic)=>`<svg class="sky-wheel ${magic?'sigil':'atom'}" viewBox="-125 -125 250 250" fill="none" stroke="currentColor">
 <circle r="117"/><circle r="111" stroke-dasharray="1 3" stroke-width="4"/><circle r="101"/>
 ${magic?repeat(2,i=>`<path transform="rotate(${i*180})" d="M0 -100 86.6 50H-86.6Z"/>`)+repeat(12,i=>`<path transform="rotate(${i*30})" d="M0 -117L4 -108 0 -98 -4 -108Z"/>`):repeat(3,i=>`<g transform="rotate(${i*60})"><ellipse rx="38" ry="100"/><circle cy="-100" r="4" fill="currentColor"/></g>`)}
 <circle r="52"/><circle r="48" stroke-dasharray="4 5"/></svg>`;
 const clouds=`<svg class="sky-clouds" viewBox="0 0 520 380" fill="white">
 <path fill="#d8f2ff" d="M-30 351V124Q12 121 18 143Q35 131 47 164Q75 145 93 185Q132 180 132 226C165 216 181 240 179 261Q227 258 233 293L526 345Z"/>
 <path d="M-40 341V78Q-16 57 8 77Q13 44 48 46Q48 20 73 22C81 -6 124 4 123 26Q152 18 158 51Q182 54 186 79C228 64 246 125 231 142Q260 127 275 159Q306 161 307 192Q353 187 360 239Q396 224 411 260Q454 248 466 287L540 316Z"/>
 <path fill="#d5efff" d="M-10 87Q15 55 40 72Q44 47 79 55Q52 62 55 86Q20 77 11 118Q6 97 -10 87M109 45Q145 36 148 63Q179 66 165 103Q197 82 213 114Q187 99 167 135Q146 111 123 129Q145 110 137 83Q146 51 109 45M232 155Q262 144 264 178Q304 171 292 211Q348 193 349 248Q325 210 279 233Q284 202 245 194Z"/>
 <path fill="#c5e7fc" d="M-25 180Q2 149 26 183C37 102 132 130 134 185Q185 163 204 224Q254 215 256 257Q327 245 334 285L520 336H-25Z"/>
 <path d="M-20 181Q15 143 28 195Q52 137 100 172Q127 178 117 217Q147 192 166 223Q204 194 237 259Q267 240 287 282Q349 260 356 302L530 346V380H-20Z"/>
 <path fill="#e4f7ff" d="M-20 218Q35 194 43 269Q66 233 82 257Q128 216 152 278Q181 249 226 302L510 358H-20Z"/>
 </svg>`;
 const mill=(where,delay)=>`<svg class="turbine ${where}" viewBox="-110 -110 220 300">
 <path d="M-2 0H2L7 390H-7Z" fill="#80b4d6"/><path d="M-2 0H1L-1 390H-7Z" fill="white"/>
 <g class="blades" style="animation-delay:-${delay}s">${repeat(3,i=>`<g transform="rotate(${i*120})"><path d="M-1 -3L-6 -22Q-3 -65 3 -105L4 -106 2 -8Z" fill="#92c3dd"/><path d="M-1 -3L-6 -22Q-3 -65 3 -105L-1 -21 1 -4Z" fill="#fff"/><path d="M-1 -76L3 -78" stroke="#e4ac82" stroke-width="3"/></g>`)}</g>
 <circle r="7" fill="#83adcf"/><circle cx="-1" cy="-2" r="6" fill="white"/></svg>`;
 const blocks=(n,far)=>repeat(n,i=>{
  const x=i*1200/n,w=Math.ceil(1200/n)+1,h=far?68+(i*79%70):36+(i*113%98)+Math.abs(i/n-.5)*82;
  const color=far?'#96c6e2':['#4286ba','#679fc4','#3978ac','#84b8d4'][i%4];
  return `<g transform="translate(${x} ${240-h})"><path fill="${color}" d="M0 0h${w}v${h}H0Z"/>
  <path fill="#e6f7ff" d="M0 0h${w*.72}v${h}H0Z M6 -7h${w*.44}v7H6Z"/>
  <rect x="3" y="4" width="${w*.72-6}" height="${h-5}" fill="url(#${i%3?'office':'glass'})"/>
  <rect x="${w*.76}" y="4" width="${w*.19}" height="${h-4}" fill="url(#glass)" opacity=".5"/>
  ${i%4===1?'<path stroke="#639cc4" stroke-width="2" d="M10 -7v-22m-5 5h12"/>':''}</g>`;
 });
 const train=`<g class="sky-train"><path fill="#f9fdff" stroke="#5b86af" stroke-width="1.5" d="M0 0v-36q0-6 8-6h618q28 0 49 37L673 0Z"/>
 <path fill="#274c72" d="M628 -38q18 3 33 23h-22Z"/>
 ${repeat(4,i=>`<g transform="translate(${i*155} 0)"><path fill="#d5e6f3" d="M12 -42v-4h80v4M0 -2h154v4H0Z"/><path d="M3 -39v38M127 -34h18V-3h-18Z" fill="none" stroke="#719abe" stroke-width="2"/><path d="M9 -26h114" stroke="#305e87" stroke-width="14" stroke-dasharray="16 4"/><rect x="131" y="-32" width="10" height="13" fill="#5786a6"/></g>`)}
 <path stroke="#0681c2" stroke-width="5" d="M0 -11H657"/><path stroke="#58d0da" stroke-width="2" d="M0 -6H659"/></g>`;
 const sky=`<div class="vista" aria-hidden="true">
 <div class="streaks"></div><div class="cloud-bank west">${clouds}</div><div class="cloud-bank east">${clouds}</div>
 <svg class="sky-birds" viewBox="0 0 180 70" fill="none" stroke="#337ba7" stroke-width="1.7"><path d="M0 35Q13 33 18 40Q20 33 33 27M62 10Q75 9 81 16Q85 8 99 5M107 47Q115 45 118 51Q122 44 130 44"/></svg>
 ${mill('far',13)}${mill('left',4)}${mill('right',10)}
 <svg class="city" viewBox="0 0 1200 240" preserveAspectRatio="xMidYMax slice"><defs>
 <pattern id="office" width="9" height="12" patternUnits="userSpaceOnUse"><rect width="6" height="8" fill="#639fc7"/></pattern>
 <pattern id="glass" width="33" height="11" patternUnits="userSpaceOnUse"><rect width="32" height="9" fill="#2878b3"/></pattern></defs>
 <g opacity=".48">${blocks(47,true)}</g><g transform="translate(0 35)" opacity=".85">${blocks(24,false)}</g></svg>
 <svg class="sky-rail" viewBox="0 0 1200 152" preserveAspectRatio="xMidYMax slice"><g transform="translate(-20 127) rotate(-3)">
 ${repeat(9,i=>`<path transform="translate(${i*160} 0)" fill="#315785" d="M0 12H64L41 37V140H22V37Z"/>`)}
 <path fill="#30527e" d="M0 0H1300V21H0Z"/><path fill="#abc8dc" d="M0 0H1300V9H0Z"/>
 ${train}
 ${repeat(6,i=>`<g transform="translate(${i*240} 0)" stroke="#30577d" fill="none"><path stroke-width="3" d="M0 12V-77M-17 -64H24"/><path d="M0 -64Q120 -39 240 -64M0 -51H240"/></g>`)}</g></svg>
 <div class="sky-haze"></div></div>`;
 return {sky,orbits:wheel(false)+wheel(true)};
}
let lastTitleChat=null;
function academyTitle(isStarted,ready,initial,id){
 const intro=!isStarted&&lastTitleChat!==id;
 lastTitleChat=id;
 const {sky,orbits}=academySky();
 const player=initial?.主角,details=[player?.姓名,player?.身份].filter(Boolean).join(' · ');
 const option=(key,label,en)=>`<button type="button" data-cover="${key}"><span>${label}</span><small>${en}</small></button>`;
 const menu=isStarted?`<p class="sealed">${ready?'档案已封存 · 剧情进行中':'剧情进行中 · 不可重建'}</p>`:
  option('start',ready?'重新建档':'开始游戏','NEW GAME')+
  (read('draft:'+id,null)?option('resume','继续建档','CONTINUE'):'')+
  option('library','读取建档','LOAD FILE');
 return `<section class="sky-home" data-intro="${intro}" data-started="${isStarted}" aria-label="魔禁宇宙">
 ${sky}
 <div class="sky-brand"><i></i> MJU <span>ACADEMY CITY</span></div>
 <div class="sky-center">
 <div class="title-stage"><div class="title-orbits" aria-hidden="true">${orbits}</div>
 <div class="sky-logo" style="--logo:url(&quot;${ART.title}&quot;)"><img src="${ART.title}" alt="とある魔術の禁書目録"></div>
 </div>
 ${ready?`<p class="sky-profile">${esc(details||'开局档案')}<small>${esc(initial?.时空?.日期||'')}</small></p>`:''}
 <div class="sky-menu">${menu}</div>
 <div class="cover-feedback" role="status" aria-live="polite" hidden></div>
 </div>
 ${!isStarted?'<section class="cover-version" aria-label="版本与更新"></section>':''}
 <a class="sky-link" href="https://docs.google.com/document/d/1_XFHdsvfmxLKEjdARvUelku9G8XDYNGIyBzJjMKS-8k/edit?usp=sharing" target="_blank" rel="noopener noreferrer">✦ 灵感工坊 ↗</a>
 </section>`;
}
