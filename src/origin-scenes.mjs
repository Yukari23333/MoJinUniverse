/** Original panoramic artwork. Embed once at build time, never in a chat message. */
export function sceneStyles(){
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const art=body=>'url("data:image/svg+xml;base64,'+Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 120">'+body+'</svg>').toString('base64')+'")';
  const path=(d,stroke='#ffecbd',width=1)=>'<path d="'+d+'" fill="none" stroke="'+stroke+'" stroke-width="'+width+'"/>';
  const dot=(x,y,r,c='#fff5cf')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  const tower=(x,y,k)=>'<g transform="translate('+x+' '+y+') scale('+k+')" fill="#091d39"><path d="M-2 83L0 0 2 83Z"/>'+repeat(3,i=>'<path transform="rotate('+(i*120+14)+')" d="M0 0L-2 -9L0 -32L1 -11Z"/>')+dot(0,0,2,'#0d2340')+'</g>';
  const city=repeat(2,j=>repeat(34,i=>{
    const x=i*11-4*j,y=64+((i*71+i*i*13+j*7)%29)+j*18;
    return '<path fill="'+['#284567','#0b213d'][j]+'" d="M'+x+' 120V'+y+'h8v4h4v60Z"/>'+
      repeat(4,k=>path('M'+(x+2+k%2*4)+' '+(y+5+k*4)+'h2',k%3?'#86cedb':'#ffcc93',.85));
  }));
  const sky=repeat(58,i=>dot((i*149)%359,(i*i*13+i*17)%65,i%6?.48:.95));
  const rail='<path d="M0 100L360 83v6L0 111Z" fill="#061629"/>'+path('M0 99L360 82','#98ebff')+repeat(5,i=>path('M'+(125+54*i)+' 94v26','#061629',6));
  const scenes={
    opening:dot(232,58,24)+tower(332,57,.59)+tower(287,34,1.06)+tower(199,57,.64),
    jump:'<g transform="translate(274 57) rotate(-18)" fill="none" stroke="#ffefc5"><circle r="50" opacity=".5"/><circle r="44" stroke-width=".5"/><circle r="38" stroke-dasharray="1 3" stroke-width="3"/>'+
      repeat(12,i=>'<path transform="rotate('+i*30+')" d="M0 -43V-34" stroke-width="2"/>')+
      '<path stroke-width="2" d="M-17 -17L0 0 30 -14"/><path d="M-8 9L24 -28"/></g>'+dot(274,57,3)+path('M172 95Q380 21 344 17Q326 14 298 25','#dbfcff',.7),
    fast:rail+repeat(12,i=>path('M'+(62+i*13)+' '+(58+i*4)+'l213 -'+(i+10),i%2?'#99f8ff':'#fff5c9',i%3?.6:2))+
      '<path d="M80 82L298 61Q313 60 331 80L80 93Z" fill="#ceeaff"/><path d="M80 83L305 64L320 73L80 89Z" fill="#15416a"/>',
    normal:dot(238,47,16)+tower(320,44,.92)+rail+'<path fill="#142a49" d="M160 71L285 65L289 85L160 92Z"/>'+
      repeat(11,i=>path('M'+(163+i*11)+' '+(78-i*.5)+'h7','#ffdc9d',7))+dot(286,82,1.7),
  };
  return '.mes_text .mju-scene{--city:'+art(city)+';--stars:'+art(sky)+'}'+Object.entries(scenes).map(([key,body])=>
    '.mes_text .mju-'+key+' .mju-scene{--art:'+art(body)+'}').join('');
}

// Decorative seals are embedded in the floor stylesheet, shared by all skills.
export function skillStyles(){
  const ring=(r,w=1,extra='')=>'<circle r="'+r+'" stroke-width="'+w+'" '+extra+'/>';
  const around=(n,shape)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+(360*i/n)+')">'+shape+'</g>').join('');
  const seal=(color,body)=>{
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 -80 160 160" fill="none" stroke="'+color+'">'+body+'</svg>';
    return 'url("data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64')+'")';
  };
  const science=seal('#93f6ff',
    ring(77,.65,'opacity=".45"')+ring(70,5,'stroke-dasharray="1 4" opacity=".7"')+
    around(3,'<path d="M0 -64A64 64 0 0 1 55 -32" stroke-width="3"/><path d="M0 -58A58 58 0 0 1 57 10"/>')+
    around(6,'<path d="M0 -49L42 -24M0 -45V-53" opacity=".7"/><circle cy="-49" r="2" fill="white"/>')+
    around(3,'<ellipse rx="18" ry="48" stroke-width="1.7"/><circle cy="-48" r="3" fill="white"/>')+
    ring(10,1.2)+'<circle r="5" fill="white"/>'+around(4,'<path d="M0 -80V-61"/>'));
  const magic=seal('#ffda8e',
    ring(76,.7)+ring(72,1.6)+ring(58,.9)+ring(53,1.3)+ring(31,.6)+
    around(24,'<path d="M0 -70L3 -65L0 -60L-3 -65Z" stroke-width=".85"/>')+
    around(8,'<path d="M0 -53L37 37L-53 0" stroke-width="1.1"/><path d="M0 -78L4 -70L0 -60L-4 -70Z" fill="#ffe3aa"/>')+
    around(4,'<path d="M0 -49L7 -7L0 0L-7 -7Z" fill="#ffdd91" fill-opacity=".3"/><path d="M0 -35V0" stroke="white"/>')+
    ring(15)+'<path d="M0 -18L4 -4L18 0L4 4L0 18L-4 4L-18 0L-4 -4Z" fill="#fff8d7"/>');
  return '.mes_text .mju-tech[data-school=science]{--seal:'+science+'}.mes_text .mju-tech[data-school=magic]{--seal:'+magic+'}';
}
