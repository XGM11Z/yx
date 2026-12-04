/* Hand-pixelled equipment. All icons share a 32-pixel grid and brass fittings. */
(() => {
 'use strict';
 const colours={ink:'#192723',dark:'#473e32',wood:'#986342',edge:'#ad823f',brass:'#e4b85c',glint:'#ffe6a1',jade:'#3f7862',moss:'#7ea786',teal:'#244f49',wine:'#904c3d',red:'#bd684a',paper:'#cfb57b',linen:'#ecd8a5'};
 function painter(g){
  function rect(x,y,w,h,c){g.fillStyle=colours[c]||c;g.fillRect(x,y,w,h)}
  function line(x1,y1,x2,y2,c,w=1){
   const dx=Math.abs(x2-x1),dy=-Math.abs(y2-y1),sx=x1<x2?1:-1,sy=y1<y2?1:-1;
   let err=dx+dy;
   while(true){rect(x1,y1,w,w,c);if(x1===x2&&y1===y2)break;const e=err*2;if(e>=dy){err+=dy;x1+=sx}if(e<=dx){err+=dx;y1+=sy}}
  }
  function poly(points,c){
   const low=Math.min(...points.map(p=>p[1])),high=Math.max(...points.map(p=>p[1]));
   for(let y=low;y<high;y++){
    const hits=[];
    for(let i=0;i<points.length;i++){
     const a=points[i],b=points[(i+1)%points.length],scan=y+.5;
     if((a[1]<=scan&&b[1]>scan)||(b[1]<=scan&&a[1]>scan))hits.push(a[0]+(b[0]-a[0])*(scan-a[1])/(b[1]-a[1]));
    }
    hits.sort((a,b)=>a-b);
    for(let i=0;i+1<hits.length;i+=2){const left=Math.ceil(hits[i]-.5);rect(left,y,Math.ceil(hits[i+1]-.5)-left,1,c)}
   }
  }
  return {rect,line,poly};
 }
 function flag(p){
  const {rect:r,poly,line}=p;
  // A crossed oak shaft, a broad bifurcated cloth, and a gilt mountain emblem.
  poly([[7,2],[9,0],[12,3],[11,7],[9,8],[6,5]],'ink');
  poly([[7,4],[9,1],[11,3],[10,6],[8,6]],'brass');r(9,2,1,2,'glint');
  r(7,6,4,25,'ink');r(8,6,2,24,'wood');r(8,7,1,22,'brass');
  poly([[10,5],[17,5],[22,7],[29,6],[29,24],[25,24],[22,27],[20,25],[18,30],[14,27],[10,28]],'ink');
  poly([[10,6],[17,6],[22,8],[28,7],[27,23],[24,23],[22,25],[20,23],[17,28],[14,25],[10,26]],'brass');
  poly([[11,8],[16,8],[21,10],[27,9],[26,22],[23,21],[21,23],[19,21],[17,26],[14,23],[11,24]],'jade');
  poly([[17,9],[21,10],[23,10],[22,20],[19,22],[17,26],[16,24]],'teal');
  poly([[23,9],[27,9],[26,21],[23,20],[21,22]],'wine');r(25,10,1,9,'red');
  r(10,6,7,1,'glint');r(11,10,1,12,'moss');
  line(12,18,16,13,'brass');line(16,13,19,17,'brass');line(16,15,16,21,'glint');r(13,17,2,1,'glint');r(16,12,1,1,'glint');
  r(6,7,6,2,'edge');r(7,7,4,1,'glint');r(7,27,3,2,'edge');r(7,27,2,1,'glint');
 }
 function map(p){
  const {rect:r,poly,line}=p;
  poly([[3,7],[11,4],[20,7],[29,4],[28,25],[20,29],[12,26],[3,29]],'ink');
  poly([[4,8],[11,6],[19,9],[27,6],[26,24],[20,27],[12,24],[5,26]],'paper');
  poly([[4,8],[11,6],[12,24],[5,26]],'linen');poly([[20,9],[27,6],[26,24],[20,27]],'#dbc694');
  line(11,7,12,23,'edge');line(19,9,20,25,'edge');
  poly([[6,16],[9,10],[11,15]],'jade');poly([[21,20],[24,14],[26,18]],'jade');r(22,20,2,1,'jade');
  line(7,22,10,21,'wine');line(13,20,14,18,'wine');line(15,17,17,16,'wine');line(19,14,20,12,'wine');
  r(19,10,5,1,'wine');r(20,9,3,3,'wine');r(21,9,1,1,'brass');
 }
 function book(p){
  const {rect:r,poly,line}=p;
  poly([[2,6],[7,4],[14,5],[16,7],[19,5],[25,4],[30,6],[29,25],[23,24],[18,26],[16,28],[13,26],[8,25],[2,26]],'ink');
  poly([[3,9],[11,7],[16,11],[21,7],[29,7],[28,23],[21,23],[16,26],[10,23],[3,24]],'wine');
  poly([[4,7],[8,6],[13,7],[15,9],[15,23],[12,21],[8,20],[4,21]],'linen');
  poly([[17,9],[20,7],[25,6],[28,7],[27,21],[23,20],[19,21],[17,23]],'paper');
  r(15,10,2,14,'edge');line(6,11,11,11,'edge');line(6,14,12,15,'edge');line(6,17,10,17,'edge');
  line(20,12,25,11,'edge');line(20,15,24,14,'edge');poly([[22,6],[24,6],[24,14],[23,13],[22,15]],'wine');
 }
 function sound(p){
  const {rect:r,poly,line}=p;
  poly([[3,11],[9,11],[17,4],[19,5],[19,27],[16,28],[9,21],[3,21]],'ink');
  poly([[5,12],[10,12],[16,7],[16,25],[10,20],[5,19]],'brass');r(5,13,4,2,'glint');r(14,11,1,10,'glint');r(8,16,2,3,'edge');
  line(21,11,24,14,'moss',2);line(24,16,21,19,'moss',2);
  line(24,6,29,12,'brass');r(29,13,1,6,'brass');line(29,19,25,24,'brass');
 }
 function troops(p){
  const {rect:r,poly}=p;
  for(const [x,y,colour] of [[20,6,'teal'],[4,6,'teal'],[12,9,'jade']]){
   poly([[x-2,y+7],[x+2,y+4],[x+7,y+6],[x+10,y+11],[x+10,y+17],[x-3,y+17]],'ink');
   poly([[x,y+8],[x+2,y+6],[x+6,y+7],[x+8,y+12],[x+8,y+15],[x-1,y+15]],colour);
   r(x+1,y+1,6,6,'ink');r(x+1,y+1,5,2,'edge');r(x+2,y,3,1,'brass');r(x+2,y+3,4,2,'paper');r(x+2,y+6,3,1,'wood');
  }
  r(12,20,6,2,'brass');r(15,20,2,1,'glint');
 }
 function medal(p){
  const {rect:r,poly}=p;
  poly([[8,3],[15,3],[16,11],[21,3],[26,4],[21,15],[11,15]],'ink');
  poly([[9,4],[14,4],[16,12],[13,14]],'jade');poly([[20,4],[24,4],[20,13],[16,13]],'red');
  poly([[12,11],[20,11],[24,15],[24,22],[19,27],[13,27],[8,22],[8,16]],'ink');
  poly([[13,12],[19,12],[23,16],[23,21],[19,25],[13,25],[9,21],[9,16]],'brass');
  poly([[14,14],[18,14],[21,17],[21,21],[18,23],[14,23],[11,20],[11,17]],'edge');
  poly([[16,15],[17,18],[20,18],[17,20],[17,22],[15,20],[12,19],[15,18]],'glint');r(11,15,1,3,'glint');
 }
 function arrow(p,left){
  const flip=x=>left?31-x:x;
  for(const [c,dy,width] of [['ink',2,3],['edge',1,3],['brass',0,2],['glint',0,1]]){
   p.line(flip(10),8+dy,flip(18),16+dy,c,width);
   p.line(flip(18),16+dy,flip(10),24+dy,c,width);
  }
 }
 function gear(p){
  const {rect:r,poly}=p;
  for(const [color,d] of [['ink',0],['brass',1]]){
   const pts=[[13,2],[19,2],[20,6],[24,5],[28,9],[26,13],[30,14],[30,19],[26,20],[27,24],[23,28],[19,26],[18,30],[13,30],[12,26],[8,27],[4,23],[6,19],[2,18],[2,13],[6,12],[5,8],[9,4],[12,6]];
   poly(pts.map(([x,y])=>[x+Math.sign(16-x)*d,y+Math.sign(16-y)*d]),color)
  }
  r(11,10,9,12,'ink');r(9,12,13,8,'ink');r(12,11,7,9,'wood');r(13,13,6,6,'ink');r(13,4,5,1,'glint')
 }
 const draws={gear,banner:flag,map,book,sound,troops,medal,arrowLeft:p=>arrow(p,true),arrowRight:p=>arrow(p,false)};
 function icon(name,size=28){
  const c=document.createElement('canvas');
  c.width=32;c.height=32;c.className='moss-ui-icon';c.setAttribute('aria-hidden','true');
  Object.assign(c.style,{width:size+'px',height:size+'px',imageRendering:'pixelated',flex:'none',verticalAlign:'middle'});
  const g=c.getContext('2d');if(g&&draws[name])draws[name](painter(g));return c;
 }
 window.MossUI=Object.freeze({icon});
})();
