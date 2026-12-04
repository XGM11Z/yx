/* One rigid pike. The soldier, hands and point share a pose in map coordinates. */
(function(host){
'use strict';
const length=44, rearCap=3, handHome={x:4,y:-16};
const restAngle=Math.atan2(-.96,.28),carryPitch=.72,readyPitch=.86,restGrip=29*carryPitch;
const maxPush=11,maxReach=length-rearCap+maxPush;
const readyAt=.16, extendedAt=.49, recoverAt=.55, duration=.81;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
function turn(a,b,t){return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t}
function paint(ctx,hx,hy,dx,dy,grip,projection,drive){
 // All distances measured backwards from the same steel point.
 const tx=hx+dx*grip,ty=hy+dy*grip;
 function pos(back,side=0){return [Math.round(tx-dx*back*projection-dy*side),Math.round(ty-dy*back*projection+dx*side)]}
 function strip(from,to,side,color,width=1,farSide=side){
  const [ax,ay]=pos(from,side),[bx,by]=pos(to,farSide);
  const steps=Math.max(1,Math.abs(bx-ax),Math.abs(by-ay));
  ctx.fillStyle=color;
  for(let i=0;i<=steps;i++)ctx.fillRect(Math.round(mix(ax,bx,i/steps))-(width>>1),Math.round(mix(ay,by,i/steps))-(width>>1),width,width);
 }
 strip(5,length,0,'#383731',2);strip(5,length,0,'#96734b');
 strip(length-2,length,0,'#858a7a');
 strip(7,11,1,'#804e40',2,3);strip(7,10,1,'#b57658',1,3);
 strip(6,7,0,'#c29d6b',2);
 const widths=[0,0,1,1,2,1,0];
 for(let b=0;b<widths.length;b++){
  const w=widths[b];strip(b,b,-w,'#445654',1,w);
  strip(b,b,0,drive>.65&&b<3?'#dfdec6':'#b0bcb2');
 }

}
function origin(u){return {x:u.x+handHome.x,y:u.y+handHome.y}}
function body(e,x){
 const radius=e.kind==='beast'?8:e.kind==='wolf'?5.5:5;
 return {x,y:e.y-(e.kind==='wolf'?7:11),radius};
}
// Both acquisition and damage use the same surface the drawn point can reach.
function aimAt(u,b){
 const o=origin(u),dx=b.x-o.x,dy=b.y-o.y;
 if(dy>0||Math.hypot(dx,dy)>maxReach+b.radius)return null;
 // Aim inside the torso, slightly towards the middle of the file.
 const inset=Math.min(b.radius*.55,Math.abs(dx));
 const ax=dx-Math.sign(dx)*inset,len=Math.hypot(ax,dy);
 const angle=len>.01?Math.atan2(dy,ax):-Math.PI/2;
 const along=dx*Math.cos(angle)+dy*Math.sin(angle);
 const side=dx*Math.sin(angle)-dy*Math.cos(angle);
 const edge=Math.sqrt(Math.max(0,b.radius*b.radius-side*side));
 if(along-edge>maxReach||along+edge<0)return null;
 return {angle,startReach:Math.min(23,Math.max(1,along-edge-6))}
}
function makePose(u,angle,grip,push,drive,pitch,scaleX){
 const vx=Math.cos(angle),vy=Math.sin(angle),screenLength=Math.hypot(vx*scaleX,vy);
 const dx=vx*scaleX/screenLength,dy=vy/screenLength;
 const handX=(handHome.x+vx*push)*scaleX,handY=handHome.y+vy*push;
 grip*=screenLength;
 return {dx,dy,drive,handX,handY,tipX:u.x+handX+dx*grip,tipY:u.y+handY+dy*grip,
         paintWeapon(ctx,hx,hy){paint(ctx,hx,hy,dx,dy,grip,pitch*screenLength,drive)}};
}
function sample(u,shot,age=shot?shot.age:0,scaleX=1){
 if(!shot)return makePose(u,restAngle,restGrip,0,0,carryPitch,scaleX);
 const {angle,startReach}=shot;
 const readyPush=-3,readyGrip=startReach-readyPush;
 if(age<readyAt){
  const k=ease(age/readyAt);
  return makePose(u,turn(restAngle,angle,k),mix(restGrip,readyGrip,k),mix(0,readyPush,k),-.45*k,mix(carryPitch,readyPitch,k),scaleX);
 }
 if(age<recoverAt){
  const f=clamp((age-readyAt)/(extendedAt-readyAt));
  // Keep the entire stroke on the locked line. The front hand guides the shaft.
  const k=f*.7+ease(f)*.3;
  return makePose(u,angle,mix(readyGrip,length-rearCap,k),mix(readyPush,maxPush,k),k,mix(readyPitch,1,k),scaleX);
 }
 const k=ease((age-recoverAt)/(duration-recoverAt));
 return makePose(u,turn(angle,restAngle,k),mix(length-rearCap,restGrip,k),mix(maxPush,0,k),1-k,mix(1,carryPitch,k),scaleX);
}
// Earliest intersection of a moving point with a moving round hurtbox during
// a single step. Relative motion also handles a foe running past a still tip.
function contactFraction(ax,ay,bx,by,radius){
 const vx=bx-ax,vy=by-ay,c=ax*ax+ay*ay-radius*radius;
 if(c<=0)return 0;
 const aa=vx*vx+vy*vy,b=ax*vx+ay*vy,disc=b*b-aa*c;
 if(aa===0||disc<0)return null;
 const t=(-b-Math.sqrt(disc))/aa;
 return t>=0&&t<=1?t:null
}
host.MossThrust={sample,aimAt,body,contactFraction,maxReach,readyAt,extendedAt,duration};
if(typeof module==='object')module.exports=host.MossThrust;
})(typeof window==='object'?window:globalThis);
