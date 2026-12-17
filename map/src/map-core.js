// Pure helpers shared by the standalone atlas and future MJU runtime.
export function normalize(text) { return String(text ?? '').normalize('NFKC').toLowerCase().replace(/[\s·・’'_-]+/g, ''); }
export function searchLocations(locations, text='', category='') {
  const q=normalize(text);
  return locations.filter(p=>(!category||p.category===category)&&(!q||[p.name,...p.aliases,p.district?`第${Number(p.district.slice(1))}学区`:''].some(s=>normalize(s).includes(q))));
}
export function pointInPolygon([x,y], points) {
  let inside=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [xi,yi]=points[i], [xj,yj]=points[j];
    if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi) inside=!inside;
  } return inside;
}
export function clampView(view, base, minZoom=.85,maxZoom=5) {
  const [bx,by,bw,bh]=base, w=Math.min(bw/minZoom,Math.max(bw/maxZoom,view[2])), h=w*bh/bw;
  const marginX=w*.18,marginY=h*.18;
  const minX=bx-w+marginX,maxX=bx+bw-marginX,minY=by-h+marginY,maxY=by+bh-marginY;
  return [Math.max(minX,Math.min(maxX,view[0])),Math.max(minY,Math.min(maxY,view[1])),w,h];
}
