/* Hand-painted map-scale projectiles and contacts. Impact coordinates are feet
   for blast/scorchHit, and the actual weapon contact point for pierceHit. */
(() => {
  'use strict';
  const C={
    ink:'#352a32', wine:'#62393b', umber:'#925248', clay:'#b76143',
    orange:'#df8651', ochre:'#e8ab65', brass:'#f5ca7a', rim:'#ffe6ad',
    char:'#604c46', soot:'#785e55', ash:'#918075', tan:'#a59981',
    red:'#b24f41', flame:'#f29b4d', hot:'#ffd878', core:'#fff1b1',
    metal:'#a57a61', steel:'#c8c0a3', light:'#fff1bf'
  };
  const PALETTE={k:C.ink,v:C.wine,b:C.umber,c:C.clay,o:C.orange,g:C.ochre,h:C.brass,w:C.rim,s:C.char};
  // The highlights and rope band travel with the clay vessel as it rotates.
  const body=[
    '.....kkk.....',
    '....kbgbk....',
    '....kwghk....',
    '.....bcb.....',
    '....kbogk....',
    '...kcooocb...',
    '..kogggoocb..',
    '..koghwgocvk.',
    '.kbohgggccvk.',
    '.kbbgooocbvk.',
    '.kvbcooccbvk.',
    '..kvccbvbvk..',
    '...kvbbvvk...',
    '....kkkkk....'
  ];
  const ORIGIN=[6,7];
  const frames=[];
  for(let i=0;i<9;i++){
    const angle=(-.53+i*.17), cs=Math.cos(angle),sn=Math.sin(angle);
    const pixels=[];
    for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++){
      const tx=ORIGIN[0]+Math.round(x*cs+y*sn),ty=ORIGIN[1]+Math.round(-x*sn+y*cs);
      const color=body[ty]&&PALETTE[body[ty][tx]];
      if(color)pixels.push([x,y,color]);
    }
    frames.push({pixels,wick:[Math.round(-.4*cs+7.7*sn),Math.round(-.4*sn-7.7*cs)]});
  }
  const cap=v=>Math.max(0,Math.min(1,v));
  const box=(c,x,y,w,h,color)=>{if(w<=0||h<=0)return;c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
  function stroke(c,x,y,xx,yy,color,size=1){
    let a=Math.round(x),b=Math.round(y);const ex=Math.round(xx),ey=Math.round(yy);
    const dx=Math.abs(ex-a),sx=a<ex?1:-1,dy=-Math.abs(ey-b),sy=b<ey?1:-1;
    let err=dx+dy;
    for(;;){box(c,a,b,size,size,color);if(a===ex&&b===ey)break;const two=2*err;if(two>=dy){err+=dy;a+=sx}if(two<=dx){err+=dx;b+=sy}}
  }
  function jar(c,x,y,q){
    if(!Number.isFinite(q))return;
    q=cap(q);const n=Math.min(8,Math.floor(q*9)),frame=frames[n],wx=x+frame.wick[0],wy=y+frame.wick[1];
    const twist=n%2===0?1:-1;
    c.save();
    // Fraying fuse and a couple of fading embers; pot remains the largest shape.
    const tipX=wx+twist,tipY=wy-3;
    c.globalAlpha*=.55;
    box(c,tipX-3,tipY-2,2,1,C.ash);box(c,tipX-5,tipY-3+n%2,1,1,C.tan);
    c.restore();
    for(const [dx,dy,color] of frame.pixels) box(c,x+dx,y+dy,1,1,color);
    stroke(c,wx,wy,tipX,tipY,C.ink,2);box(c,tipX,tipY,2,1,C.hot);box(c,tipX+1,tipY,1,1,C.core);
    if(n%3!==0)box(c,tipX-2,tipY-1,1,1,C.flame);
  }
  // Tiny arcs are drawn in integer pixels so the radius stays legible at 1×.
  function arc(c,x,y,rx,ry,from,to,color,size=1){
    let xx=x+rx*Math.cos(from),yy=y+ry*Math.sin(from);
    const steps=Math.max(2,Math.ceil((to-from)*Math.max(2,rx)*.66));
    for(let i=1;i<=steps;i++){const a=from+(to-from)*i/steps;const nx=x+rx*Math.cos(a),ny=y+ry*Math.sin(a);stroke(c,xx,yy,nx,ny,color,size);xx=nx;yy=ny}
  }
  function tongue(c,x,y,h,lean,hot){
    h=Math.round(h);if(h<2)return;
    const w=h>=7?5:3;
    box(c,x-1,y-1,w,2,C.red);
    for(let i=1;i<=h;i++){
      const t=i/h,dx=Math.round(lean*t*(1.55-t*.45));
      const b=t<.43?w:t<.74?Math.max(2,w-1):1;
      box(c,x+dx-Math.floor(b/2),y-i,b,1,t<.8?C.flame:C.ochre);
      if(hot&&t<.62)box(c,x+dx-1,y-i,Math.max(1,b-2),1,t<.3?C.core:C.hot);
    }
  }
  const shards=[
    [-.95,-.23,-1,1],[.81,-.40,1,2],[-.41,.63,1,1],[.58,.48,-1,1],
    [-.56,-.56,-1,2],[.97,.14,1,1]
  ];
  const flames=[
    [-.86,.13,-2,7],[-.46,-.38,-2,9],[.16,-.53,1,12],
    [.76,-.22,2,8],[.87,.21,2,6],[.26,.46,1,7],[-.36,.40,-1,6]
  ];
  function blast(c,x,y,t,radius=16,count=1){
    if(!Number.isFinite(t)||t<0||t>=1)return;
    const r=Number.isFinite(radius)?Math.max(6,Math.min(40,radius)):16;
    c.save();
    // Thin cast shadow over the dirt, with smaller central soot where the pot broke.
    c.globalAlpha*=Math.min(.5,(1-t)*.9);
    const smudge=3+Math.min(6,t*15);
    box(c,x-smudge,y-1,Math.round(smudge*2),3,C.char);box(c,x-smudge+2,y-2,Math.round(smudge*2)-4,5,C.char);
    c.restore();
    if(t<.24){
      const pop=1-t/.24;
      box(c,x-3,y-2,6,3,C.orange);box(c,x-2,y-3,4,3,C.core);
      box(c,x+1,y-4-pop*2,2,2,C.brass);box(c,x-3,y+1,2,1,C.red);
    }
    const progress=cap((t-.05)/.55);
    const reach=4+(r-4)*(1-Math.pow(1-progress,1.8));
    if(t>.05&&t<.81){
      c.save();c.globalAlpha*=cap((.81-t)/.18);
      const rx=reach,ry=reach;
      arc(c,x,y,rx,ry,-3.04,-1.84,C.orange);
      arc(c,x,y,rx,ry,-1.58,-.38,C.ochre);
      arc(c,x,y,rx,ry,-.20,.53,C.hot);
      arc(c,x,y,rx,ry,.71,2.50,C.flame,2);
      arc(c,x,y,rx,ry,2.62,3.10,C.hot);
      arc(c,x,y-1,rx-2,Math.max(1,ry-1.6),.83,1.7,C.hot);
      c.restore();
    }
    if(t>.09&&t<.76){
      flames.forEach(([fx,fy,lean,height],i)=>{
        const local=cap((t-.09-(i%3)*.035)/(.54+(i%2)*.08));
        const wave=Math.sin(local*Math.PI);
        if(wave>.12)tongue(c,x+fx*reach,y+fy*reach*1.52,height*wave*(r/16)**.4,lean,i%3!==1);
      });
    }
    if(t<.78){
      const f=cap(t/.67),flight=Math.sin(f*Math.PI);
      c.save();c.globalAlpha*=cap((.78-t)/.12);
      shards.forEach(([dx,dy,tilt,size],i)=>{
        const sx=x+dx*(2+r*f*.91), sy=y+dy*r*f*.7-flight*(4+(i%3)*3);
        stroke(c,sx,sy,sx+tilt*size,sy+1,C.wine,2);
        box(c,sx,sy,size,1,i%2?C.ochre:C.orange);
      });
      c.restore();
    }
    if(t>.49){
      const f=(t-.49)/.51;
      c.save();c.globalAlpha*=.51*Math.sin(f*Math.PI);
      for(let i=0;i<3;i++){
        const side=i-1,xx=x+side*(4+r*.2+f*3),yy=y-3-i%2*4-f*(7+i);
        const width=3+Math.round(f*3);
        box(c,xx,yy,width,2,C.soot);box(c,xx+1,yy-1,Math.max(1,width-2),2,C.ash);
        box(c,xx+width,yy+(i%2),2,1,C.tan);
      }
      c.restore();
    }
  }
  function scorchHit(c,x,y,t,ordinal=0){
    if(!Number.isFinite(t)||t<0||t>=1)return;
    const side=ordinal%2?-1:1;
    c.save();c.globalAlpha*=cap((1-t)/.35);
    const cx=x+side*2, cy=y-10;
    if(t<.49){
      const f=t/.49,spread=2+5*f;
      for(const [dx,dy] of [[-.8,-.4],[.59,-.84],[.92,.17]]){
        stroke(c,cx+dx*spread,cy+dy*spread,cx+dx*(spread+2),cy+dy*(spread+2),f<.53?C.core:C.orange);
      }
      box(c,cx-1,cy-1,3,2,C.hot);
    }
    if(t>.10){
      const f=(t-.10)/.90;
      arc(c,x,y+1,4+4*f,2.4,.22,2.8,C.flame);
      tongue(c,x+side*5,y,6*Math.sin(f*Math.PI),side,t<.55);
      if(t<.64)box(c,x-side*4,y-3-7*f,1,2,C.hot);
    }
    c.restore();
  }
  function pierceHit(c,x,y,t,index=0,total=1,dx=0,dy=-1){
    if(!Number.isFinite(t)||t<0||t>=1)return;
    const len=Math.hypot(dx,dy)||1;
    let ux=dx/len,uy=dy/len;if(Math.abs(ux)+Math.abs(uy)<.01)uy=-1;
    const nx=-uy,ny=ux,mirror=index%2?-1:1;
    c.save();c.globalAlpha*=cap((1-t)/.38);
    if(t<.5){
      const side=2.2*(1-t*1.6);
      stroke(c,x-nx*side,y-ny*side,x+nx*side,y+ny*side,C.metal,2);
      box(c,x-1,y-1,2,2,C.light);
    }
    const reach=1+6*t, several=total>1;
    for(const [forward,across] of [[1,.53],[.5,-.87],[-.5,.70]]){
      const vx=ux*forward+nx*across*mirror,vy=uy*forward+ny*across*mirror;
      const contactLength=t<.55?(several?2.3:2.8):1.6;
      stroke(c,x+vx*reach,y+vy*reach,x+vx*(reach+contactLength),y+vy*(reach+contactLength),t<.34?C.light:across<0?C.ochre:C.metal);
    }
    c.restore();
  }
  window.MossOrdnance=Object.freeze({jar,blast,scorchHit,pierceHit});
})();
