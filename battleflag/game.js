(() => {
'use strict';
const B=window.MossBattle,S=window.MossSprites,T=window.MossTerrain,formation=window.MossFormation;
const fieldWidth=228,fieldHeight=288,worldScaleX=.64;
const mapX=x=>fieldWidth/2+(x-192)*worldScaleX;
const $=id=>document.getElementById(id),board=$('board'),ctx=board.getContext('2d'),map=$('map');
const overlay=document.createElement('canvas');overlay.id='mapInk';overlay.setAttribute('aria-hidden','true');map.insertBefore(overlay,$('slots'));const ink=overlay.getContext('2d');
const laneName=['左','中','右'],rowName=['前排','后排'],gold='#ffd77d';
let stage=1,layout=[],sim=null,phase='prep',selected=null,rate=1,pausedByGuide=false;
let round=0,carriedLeaks=0,supplies=[],lastObservation=null,brief='',view='campaign',activeRun=false,returnToFight=false;
let storage=null;try{storage=window.localStorage}catch{}
const rookie=new URLSearchParams(location.search).get('camp')==='rookie';
const campaign=window.MossProgress.campaign(storage,B.NODES,B.STAGES,rookie);
function firstOpenStage(){const s=campaign.load();return B.STAGES.findIndex((_,i)=>campaign.unlocked(i+1,s)&&!s.clears.includes(i+1))+1||B.STAGES.length}
let mission=firstOpenStage(),atlasFrame=-1;
const encounter=()=>B.STAGES[stage-1];
let fieldRoster=[];
const posts=()=>formation.slots(stage,encounter().lanes);
const limit=()=>formation.capacity(round,stage);
const waveNumber=['一','二','三','四','五'];
const starStrip=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const terrain=()=>encounter().terrain;
const forkWave=()=>terrain()===2&&roundSpec().waves.some(w=>w[1]==='flag');
const count=()=>layout.filter(Boolean).length;
const canEdit=()=>phase==='prep';
function positionName(i){const p=formation.position(stage,i);return laneName[p.lane]+'路'+rowName[p.row]}
let edits=[],noticeUntil=0;

const roundSpec=()=>B.STAGES[stage-1].rounds[round];
let lastFrame=0,acc=0,wall=0,endDelay=0,heard=new WeakSet(),notesAt='',sound=false,audio=null;
const makeEl=(tag,cls,t)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(t!==undefined)e.textContent=t;return e};
function portrait(kind,options={}){const c=makeEl('canvas','portrait');c.width=44;c.height=42;c.setAttribute('aria-hidden','true');S.draw(c.getContext('2d'),kind,22,36,{time:.2,shadow:false,thrustPose:kind==='spear'?window.MossThrust.sample({x:0,y:0},null):null,action:kind==='glider'?'fly':'idle',...options});return c}
function flagLogo(){
 const c=$('logo').getContext('2d');const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 r(2,31,26,3,'#40564c');r(7,28,12,3,'#b1aa83');r(9,5,3,24,'#976e43');r(9,4,1,25,'#f1cb85');
 for(let i=0;i<20;i++){let y=6+Math.round(Math.sin(i/6)*1.6);r(12+i,y,1,13-(i>13?Math.floor((i-12)/2):0),i<3?'#a16a38':'#d69d4c');r(12+i,y,1,2,'#ffde87');r(12+i,y+9,1,2,'#b17940')}
 r(18,11,7,2,'#314a3e');r(20,9,3,7,'#314a3e');r(8,3,4,2,'#ffde8e');r(7,33,23,1,'#667453')
}
function soundIcon(){const btn=$('sound'),host=$('soundIcon');host.replaceChildren();pref('soundState',sound?'已开启':'已关闭');const c=document.createElement('canvas');c.width=c.height=19;host.append(c);const g=c.getContext('2d');g.fillStyle=sound?gold:'#c9d4c0';for(const [x,y,w,h] of [[2,7,3,5],[5,6,2,7],[7,4,2,11],[9,3,1,13]])g.fillRect(x,y,w,h);
 if(sound){for(const [x,y,w,h] of [[12,7,1,5],[14,5,1,2],[15,7,1,5],[14,12,1,2]])g.fillRect(x,y,w,h)}else for(let i=0;i<5;i++){g.fillRect(12+i,7+i,1,1);g.fillRect(12+i,11-i,1,1)}btn.setAttribute('aria-label',sound?'关闭音效':'打开音效');btn.setAttribute('aria-pressed',String(sound))}
function tone(kind){
 if(!sound||!audio||audio.state!=='running')return;
 const tones={shieldTap:[270,105,.085,'triangle'],bashHit:[165,60,.13,'triangle'],shield:[590,150,.22,'square'],blast:[120,38,.22,'triangle'],clang:[410,185,.11,'square'],block:[135,69,.08,'triangle'],order:[280,530,.27,'triangle'],leak:[190,95,.22,'sawtooth'],bow:[560,220,.065,'triangle'],win:[510,780,.23,'sine'],tap:[500,620,.07,'sine']};const p=tones[kind];if(!p)return;
 const time=audio.currentTime,o=audio.createOscillator(),v=audio.createGain();o.type=p[3];o.frequency.setValueAtTime(p[0],time);o.frequency.exponentialRampToValueAtTime(p[1],time+p[2]);v.gain.setValueAtTime(.0001,time);v.gain.exponentialRampToValueAtTime(kind==='shieldTap'?.027:.048,time+.009);v.gain.exponentialRampToValueAtTime(.0001,time+p[2]);o.connect(v);v.connect(audio.destination);o.start(time);o.stop(time+p[2]+.01)
}
$('sound').onclick=async()=>{sound=!sound;if(sound)try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();await audio.resume();tone('tap')}catch{sound=false}soundIcon()};
function fit(){
 const r=board.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2);
 const w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d));if(overlay.width!==w||overlay.height!==h){overlay.width=w;overlay.height=h}
 if(selected!==null)placeMenu()
}
new ResizeObserver(fit).observe(map);
function label(text,x,y,{align='center',color='#f4f0db',bg='#1b302ce8',size=7.6,edge='#74917b',font=650}={}){
 const factor=overlay.width/fieldWidth;ink.save();ink.scale(factor,overlay.height/fieldHeight);const cssW=board.clientWidth||fieldWidth;
 const sz=Math.max(size,11*fieldWidth/cssW);ink.font=font+' '+sz+'px "Microsoft YaHei","PingFang SC",sans-serif';const w=ink.measureText(text).width;
 const left=Math.max(4,Math.min(fieldWidth-4-w,align==='left'?x:align==='right'?x-w:x-w/2));
 if(bg){ink.fillStyle=bg;ink.fillRect(left-3,y-sz-1,w+6,sz+4);if(edge){ink.fillStyle=edge;ink.fillRect(left-3,y+2,w+6,.65)}}
 ink.fillStyle=color;ink.textBaseline='bottom';ink.fillText(text,left,y+1);ink.restore()
}
function line(x1,y1,x2,y2,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
function pad(x,y,active,empty){
 ctx.save();ctx.translate(Math.round(x),Math.round(y));
 if(!empty&&!active){ctx.fillStyle='#21312968';ctx.fillRect(-10,-2,21,4);ctx.restore();return}
 ctx.fillStyle=active?'#796438':'#46503b';ctx.fillRect(-10,-5,20,8);ctx.fillRect(-14,-3,28,5);
 const rocks=[[-13,-3,4],[-8,-5,6],[1,-5,6],[9,-4,4],[12,0,3],[6,3,6],[-4,3,6],[-12,1,6]];
 for(const [a,b,w] of rocks){ctx.fillStyle='#344137';ctx.fillRect(a,b,w,3);ctx.fillStyle=active?'#ebc577':'#a7ac83';ctx.fillRect(a,b,w,1)}
 if(empty){
  ctx.fillStyle='#66583f';ctx.fillRect(-2,-13,3,13);ctx.fillStyle='#e3ba77';ctx.fillRect(-2,-13,1,12);
  ctx.fillStyle=active?'#cc8743':'#63795b';ctx.fillRect(0,-12,9,7);ctx.fillRect(0,-5,6,2);
  ctx.fillStyle='#fff0bb';ctx.fillRect(4,-11,1,5);ctx.fillRect(2,-9,5,1)
 }
 ctx.restore()
}
function route(){
 ctx.save();ctx.globalAlpha=.6;const a=wall*9%14;
 for(const lane of roundSpec().lanes){for(let y=42+a;y<143;y+=14){if(forkWave()&&lane===1&&y>95)continue;ctx.fillStyle='#edd19a';ctx.fillRect(mapX(B.pathX(terrain(),lane,y))-1,Math.round(y),2,3)}}
 if(forkWave()){ctx.strokeStyle='#edbf75';ctx.setLineDash([3,5]);ctx.lineDashOffset=-a;ctx.lineWidth=1.5;ctx.beginPath();for(let y=98;y<=128;y+=2){const x=mapX(B.forkX(terrain(),y));if(y===98)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke()}ctx.restore()
}
function previewFoes(){return roundSpec().lanes.flatMap(lane=>{
 const pack=roundSpec().waves.filter(w=>w[2]===lane).slice(0,2);
 return pack.map((w,i)=>[w[1],lane,62-i*23,i?5:0])
})}
function liveX(e){return mapX(B.displayX(sim,e))}
function shieldPose(u,p){
 const x=mapX(p.x)-mapX(u.x)+5,y=p.y-u.y+12,len=Math.hypot(x,y)||1,dx=x/len,dy=y/len;
 const k=Math.max(0,Math.min(1,(p.age-.12)/(p.hitAt-.12)));
 const retreat=Math.max(0,Math.min(1,(p.age-p.hitAt-.06)/(p.duration-p.hitAt-.06)));
 const drive=p.age<.12?-Math.sin(p.age/.12*Math.PI*.5):(-1+2*k)*(1-retreat);
 const distance=drive<0?3*drive:drive*Math.max(3,Math.min(p.shove?17:14,len-5));
 return {dx,dy,drive,strikeX:-5+dx*distance,strikeY:-12+dy*distance,phase:p.age/p.duration}
}
function soldierActor(u,time,action,phase,shot=null,recoil=0){
 const x=mapX(u.x);
 const thrustPose=u.kind==='spear'?window.MossThrust.sample({x,y:u.y},shot,shot?.age||0,worldScaleX):null;
 const bashPose=shot?.kind==='bash'?shieldPose(u,shot):null;
 return {y:u.y,paint:()=>S.draw(ctx,u.kind,x,u.y,{time,action,phase,thrustPose,bashPose,recoil})}
}
function clearInk(){ink.clearRect(0,0,overlay.width,overlay.height)}
function draw(){
 const prep=phase==='prep',clock=prep?wall:sim.t;
 T.drawPortrait(ctx,terrain(),clock,stage);ctx.imageSmoothingEnabled=false;clearInk();if(prep)route();
 for(const i of posts()){const pos=formation.position(stage,i);if(prep||layout[i])pad(mapX(pos.x),pos.y+1,prep&&(selected===i||!!slotIntent(i)),!layout[i])}
 if(sim&&!prep)for(const f of sim.fires){for(let i=-12;i<=12;i+=4){ctx.fillStyle=i%8?'#d58136':'#fac567';const h=Math.round(3+2*Math.sin(clock*10+i));ctx.fillRect(Math.round(mapX(f.x+i)),f.y-h,2,h)}}
 if(sim&&!prep)for(const f of sim.fx)if(f.kind==='blast'){
  ctx.save();ctx.translate(mapX(f.x),f.y);ctx.scale(worldScaleX,1);
  window.MossOrdnance.blast(ctx,0,0,1-f.life/f.ttl,f.radius,f.count);ctx.restore()
 }
 const actors=[],contacts=[],shields=new Map();
 if(prep)for(const [kind,lane,y,dx] of previewFoes()){actors.push({y,paint:()=>S.draw(ctx,kind,mapX(B.pathX(terrain(),lane,y)+dx),y,{time:clock*.7,action:kind==='glider'?'fly':'idle'})})}
 if(prep)for(const [i,kind] of layout.entries()){if(kind)actors.push(soldierActor({kind,...formation.position(stage,i)},clock,'idle',0))}
 if(!prep&&sim){
  for(const u of sim.units)if(u.kind==='guard'){
   const shot=sim.shots.find(p=>p.u===u&&p.kind==='bash'),plate=shot&&shieldPose(u,shot);
   shields.set(u.slot,{x:mapX(u.x)+(plate?plate.strikeX:-3),y:u.y+(plate?plate.strikeY:-17)-4,recoil:0})
  }
  for(const e of sim.foes)if(e.alive){const x=liveX(e),y=Math.round(e.y);
   const target=shields.get(e.held),beat=target&&!e.stun&&!e.push&&!e.hit&&!e.signal?B.clashBeat(e,clock):null;
   const facesLeft=e.kind==='beast'||e.kind==='wolf'||e.kind==='glider';
   const mirror=target&&(facesLeft?target.x>x:target.x<x);
   const clash=beat?{...beat,x:(target.x-x)*(mirror?-1:1),y:target.y-y}:null;
   if(clash&&clash.contact!==null){
    target.recoil=Math.max(target.recoil,1-clash.contact);
    contacts.push({x:target.x,y:target.y,t:clash.contact})
   }
   actors.push({y,paint:()=>{const action=e.air?'fly':e.push>0?'hurt':e.signal>0?'signal':e.hit>0?'hurt':clash?'attack':e.held!==null||e.stun>0?'idle':'walk';
    S.draw(ctx,e.kind,x,e.air?y-7:y,{time:clock+(e.id*.26),action,phase:clash?clash.phase:e.signal>0?1-e.signal/.9:e.hit>0?1-e.hit/.15:.4,shield:e.shield,face:mirror?'right':null,clash});
    const top=e.kind==='flag'?38:e.kind==='wolf'?20:e.kind==='beast'?27:31;
    if(e.hp<e.max){ctx.fillStyle='#302528';ctx.fillRect(x-7,y-top,14,2);ctx.fillStyle='#e78870';ctx.fillRect(x-7,y-top,Math.max(1,Math.round(14*e.hp/e.max)),1)}
    if(e.stun>0){ctx.fillStyle=gold;ctx.fillRect(x-4,y-top-4,2,2);ctx.fillRect(x+4,y-top-5,2,2)}
   }})
  }
  for(const u of sim.units){
   const holds=sim.foes.some(e=>e.alive&&e.held===u.slot);
   const action=u.age<u.span?u.act:(holds?'block':'idle');
   const weapon=sim.shots.find(p=>p.u===u&&(p.kind==='thrust'||p.kind==='bash'));
   actors.push(soldierActor(u,clock,action,Math.min(1,u.age/u.span),weapon,shields.get(u.slot)?.recoil||0))
  }
 }
 if(sim&&!prep)for(const f of sim.fx)if(f.kind==='down')actors.push({y:f.y,paint:()=>S.draw(ctx,f.type,mapX(f.x),f.y,{time:clock,action:'death',phase:1-f.life/f.ttl,shield:f.shield})});
 actors.sort((a,b)=>a.y-b.y).forEach(o=>o.paint());
 for(const {x,y,t} of contacts){
  ctx.save();ctx.globalAlpha=1-t;const d=1+3*t;
  for(const [vx,vy] of [[-1,-.5],[.2,-1],[1,-.5]])line(x+vx*d,y+vy*d,x+vx*(d+3),y+vy*(d+3),'#fff0bd');
  if(t<.3){ctx.fillStyle='#ffdfa0';ctx.fillRect(Math.round(x)-1,Math.round(y),3,2)}ctx.restore()
 }
 if(prep){
  const px=stage===1?65:4;
  for(let r=0;r<2;r++){const y=B.ROWS[r]-11;label(rowName[r],px,y,{align:stage===1?'right':'left',size:7.8,color:'#d9ead5'});if(stage===1)line(px+5,y-3,78,y-3,'#a9c5a3')}
  if(stage===1){label(B.ENEMIES[roundSpec().waves[0][1]].name+'先行',134,60,{align:'left',color:'#ffe5c3',edge:'#ad845d'});label('守住城门',114,280,{size:7})}
  else {for(const i of encounter().lanes)label(laneName[i]+'路'+(roundSpec().lanes.includes(i)?'':' · 静'),mapX(B.pathX(terrain(),i,12)),12,{size:7,color:roundSpec().lanes.includes(i)?'#ffe4b2':'#9fafaa'});if(forkWave())label('发令石碑',132,96,{align:'left',color:gold,edge:'#a58d56'})}
 }else if(sim){if(stage===1){label('前排',65,B.ROWS[0]-10,{align:'right',size:7,color:'#d9ead5'});label('后排',65,B.ROWS[1]-10,{align:'right',size:7,color:'#d9ead5'})}drawProjectiles();for(const f of sim.fx)effect(f);if(phase==='fight')audioFrames()}
}
function drawProjectiles(){for(const p of sim.shots){
 if(p.kind!=='bow'&&p.kind!=='bomb')continue;
 const t=(p.age-p.delay)/p.flight;if(t<0)continue;const q=Math.min(1,t);const x0=mapX(p.x0),tx=p.kind==='bow'&&p.e.alive?liveX(p.e):mapX(p.x),ty=p.y-8;
 if(p.kind==='bow'){const x=x0+(tx-x0)*q,y=p.y0+(ty-p.y0)*q;const d=Math.hypot(tx-x0,ty-p.y0)||1,dx=(tx-x0)/d,dy=(ty-p.y0)/d;line(x-dx*10,y-dy*10,x,y,'#432d26',2);line(x-dx*8,y-dy*8,x,y,'#f4d18c',1);ctx.fillStyle='#e8f4da';ctx.fillRect(x-1,y-1,2,2)}
 if(p.kind==='bomb'){
  const x=x0+(tx-x0)*q,y=p.y0+(p.y-p.y0)*q-Math.sin(q*Math.PI)*29;
  const w=Math.round(2+3*q);ctx.fillStyle='#59453670';ctx.fillRect(Math.round(tx)-w,Math.round(p.y)-1,w*2+1,2);
  window.MossOrdnance.jar(ctx,x,y,q)
 }
 }}
function burst(x,y,n,r,col,k=2){ctx.fillStyle=col;for(let i=0;i<n;i++){const a=i*6.283/n+.35;ctx.fillRect(Math.round(x+r*Math.cos(a)),Math.round(y+r*.74*Math.sin(a)),k,k)}}
function effect(f){
 const t=1-f.life/f.ttl,x=Math.round(mapX(f.x)),y=Math.round(f.y);ctx.save();
 if(f.kind==='blast'){
  if(f.count>1&&t>.08&&t<.84)label('波及 '+f.count+' 名',x+18,y-16-t*4,{align:'left',size:7,color:'#ffdb9a',edge:'#bd794f'});
 }else if(f.kind==='scorch'){
  const e=f.enemy;window.MossOrdnance.scorchHit(ctx,e.alive?liveX(e):x,e.alive?e.y:y,t,f.ordinal);
 }else if(f.kind==='pierce'){
  window.MossOrdnance.pierceHit(ctx,x,y,t,f.index,f.total,f.dx*worldScaleX,f.dy);
  if(f.index>0&&t<.9&&!sim.fx.some(n=>n.kind==='pierce'&&n.strike===f.strike&&n.index>f.index))label('贯穿 ×'+(f.index+1),x+14,y-13-t*4,{align:'left',size:7,color:'#cce7e6',edge:'#7d9e9a'});
 }else if(f.kind==='bashHit'){
  const len=Math.hypot(f.dx*worldScaleX,f.dy)||1,dx=f.dx*worldScaleX/len,dy=f.dy/len;
  ctx.globalAlpha=Math.max(0,1-t);
  for(const spread of [-.85,-.35,.35,.85]){
   const vx=dx*.6-dy*spread,vy=dy*.6+dx*spread,r=2+t*9;
   line(x+vx*r,y+vy*r,x+vx*(r+3),y+vy*(r+3),f.shove?'#eec27c':'#f5da99',1.5)
  }
  if(t<.22){ctx.fillStyle='#ffedbd';ctx.fillRect(x-2,y-1,4,2)}
 }else if(f.kind==='burn'){burst(x,y,7,5+t*10,'#ffb451');label('余火灼伤',x+11,y-15-t*6,{size:7,color:gold})}
 else if(f.kind==='land'){burst(x,y,6,6+t*7,'#c7c6a5')}
 else if(f.kind==='shield'){
  const fly=Math.min(1,t/.68),hop=4*Math.sin(fly*Math.PI)*3.2;
  const xx=x-4+f.side*(22*fly),yy=y-13+13*fly-hop;
  ctx.globalAlpha=Math.min(1,(1-t)/.22);S.drawShield(ctx,Math.round(xx),Math.round(yy),{angle:f.side*fly*1.95});
  if(t>.68&&t<.88)burst(xx,yy+4,5,3+(t-.68)*24,'#c7ae83');
  if(t<.76)label('破盾',xx+f.side*6,yy-11,{size:8,color:'#ffdb9a',edge:'#ba8952'})
 }
 else if(f.kind==='push'||f.kind==='block'){
  ctx.globalAlpha=1-t;const r=3+8*t;
  for(const side of [-1,1]){ctx.fillStyle=f.kind==='push'?'#d4bb8c':'#b19e7f';ctx.fillRect(Math.round(x+side*r),Math.round(y-2-Math.sin(t*Math.PI)*3),3,2)}
 }
 else if(f.kind==='stop'){ctx.globalAlpha=1-t;burst(x,y-2,4,4+5*t,'#c2dcc9')}
 else if(f.kind==='hit'||f.kind==='clang'){burst(x,y,5,2+t*7,f.kind==='clang'?gold:'#f1e7c4',1)}
 else if(f.kind==='order'){burst(x,y,8,6+14*t,gold)}
 else if(f.kind==='dash'||f.kind==='pass'){ctx.globalAlpha=1-t;for(let i=0;i<3;i++){line(x-6+i*5,y-4,x-8+i*5,y-14,'#ebe3bb',1)}}
 else if(f.kind==='leak'){ctx.globalAlpha=.55*(1-t);ctx.fillStyle='#ff765d';ctx.fillRect(x-18,y-5,36,8)}
 ctx.restore()
}
function audioFrames(){for(const item of sim.fx){if(!heard.has(item)){heard.add(item);tone(item.kind)}}for(const q of sim.shots)if(q.kind==='bow'&&!heard.has(q)){heard.add(q);tone('bow')}}
function pref(id,text){const el=$(id);if(el.textContent!==text)el.textContent=text}
function resetChain(){
 lastObservation=null;pref('chainTitle','守住城门');pref('chainCopy',stage===1?'一面盾能拦两名轻敌。前排挡满了，后排还能再接两名。':'前排先迎敌，后排接应。');$('chain').dataset.mode='idle'
}
function readBattle(){
 const event=sim.observation;if(!event||event===lastObservation)return;
 lastObservation=event;pref('chainTitle',event.title);pref('chainCopy',event.detail);$('chain').dataset.mode='battle'
}
function statsMessage(s){
 return '本波击退 '+s.kills+' 名来敌。'+(s.stats.broken?'挑落 '+s.stats.broken+' 面铁盾。':s.stats.splash>1?'一罐最多炸中 '+s.stats.splash+' 名。':s.stats.blocks?'盾卫成功拦截 '+s.stats.blocks+' 次。':'')
}
const enlistTip={bomb:'从盾后投罐，炸到落点附近的一群地面敌人。',spear:'原地出枪，一次可刺穿两名排成一列的敌人。',bow:'弓箭能在滑翔兽落地前射中它。'};
function dispatch(icon,title,detail){
 const item=makeEl('div','dispatchItem'),copy=makeEl('div');
 copy.append(makeEl('b','',title),makeEl('small','',detail));item.append(icon,copy);return item
}
function announce(icon,title,detail){
 $('arrival').replaceChildren(dispatch(icon,title,detail));$('arrival').hidden=false
}
function forecast(wave){
 if(stage===2&&round===0){
  const first=campaign.load().firstRecruit;
  if(first==='spear')return '山匪排成一列。让长枪在盾卫身后出枪，留意枪尖能刺中几个。';
  if(first==='bomb')return '山匪成群涉水。让盾卫挡在前面，看看身后的一罐能炸到几个。'
 }
 if(stage===2&&round===1){
  const first=campaign.load().firstRecruit;
  if(first==='spear')return '右滩铁盾先行。学过挑盾的长枪能挑落它的盾，再让一队接应中路。';
  if(first==='bomb')return '右滩铁盾先行。它能挡住直击，火罐的爆炸可以越盾；中路随后来敌。'
 }
 if(stage===3&&round>=3&&!fieldRoster.includes('bow'))return round===3?'中路旗手到石碑会举旗，同队山匪随它右转。可以集中守右，左翼也有散兵。':'左路先来驮兽。中路旗队会右转，两面方盾将在右路接应，留火罐或会挑盾的长枪。';
 return wave.order
}
function enterPrep(){
 const wave=roundSpec();
 $('arrival').hidden=true;selected=null;phase='prep';edits=[];noticeUntil=0;pref('feedback','');
 sim=null;endDelay=0;acc=0;notesAt='';heard=new WeakSet();$('result').hidden=true;
 pref('stageTitle',encounter().title);pref('forecast',forecast(wave));pref('waveTitle',wave.title);
 buildSlots();resetChain();refresh();fit();draw()
}
function switchStage(n){
 stage=n;fieldRoster=campaign.roster();round=0;carriedLeaks=0;brief='';supplies=[];map.dataset.stage=String(n);
 layout=Array(6).fill(null);activeRun=true;returnToFight=false;
 $('fieldEmblem').replaceChildren(window.MossOverworld.emblem(Math.floor((stage-1)/3),24));
 enterPrep();
 const incoming=fieldRoster.filter(k=>campaign.load().unreadUnits.includes(k));
 if(incoming.length){const k=incoming[0];announce(portrait(k),'新兵报到 · '+B.UNITS[k].name,'点空战位即可派出。'+(enlistTip[k]||B.UNITS[k].short))}
 map.parentElement.style.setProperty('--battle-scene','url('+board.toDataURL()+')')
}
function buildSlots(){
 const box=$('slots');box.replaceChildren();
 for(const i of posts()){
  const pos=formation.position(stage,i),b=makeEl('button','slot');
  b.style.left=mapX(pos.x)/fieldWidth*100+'%';b.style.top=pos.y/fieldHeight*100+'%';
  b.dataset.slot=i;b.onclick=()=>pick(i);box.append(b)
 }
}
function slotIntent(i){
 if(!canEdit()||selected===null)return '';
 if(selected===i)return 'source';
 if(layout[selected])return layout[i]?'swap':'move';
 if(count()===limit()&&layout[i])return 'move';
 return ''
}
function slotNames(){
 const caption={swap:'交换',move:'调动'};
 for(const b of $('slots').children){
  const i=+b.dataset.slot,intent=slotIntent(i);
  b.dataset.intent=intent;b.dataset.caption=caption[intent]||'';b.disabled=!canEdit();
  b.setAttribute('aria-label',[positionName(i),layout[i]?B.UNITS[layout[i]].name+'小队':'空战位',b.dataset.caption].filter(Boolean).join('，'));
  b.setAttribute('aria-pressed',String(selected===i));
 }
}
function notice(text){pref('feedback',text);noticeUntil=wall+2.2}
function closePost(returnFocus=false){
 const last=selected;selected=null;refresh();draw();
 if(returnFocus&&last!==null)slotButton(last)?.focus({preventScroll:true})
}
function slotButton(i){return $('slots').querySelector('[data-slot="'+i+'"]')}
function placeMenu(){
 const menu=$('slotMenu'),post=slotButton(selected);
 if(menu.hidden||!post)return;
 const box=menu.parentElement.getBoundingClientRect(),at=post.getBoundingClientRect();
 const cx=at.left+at.width/2-box.left;
 const targets=Array.from($('slots').children,b=>b.getBoundingClientRect());
 const above=Math.min(...targets.map(r=>r.top))-box.top-menu.offsetHeight-8;
 const below=Math.max(...targets.map(r=>r.bottom))-box.top+8;
 const left=Math.max(4,Math.min(cx-menu.offsetWidth/2,box.width-menu.offsetWidth-4));
 const top=above>=3?above:below+menu.offsetHeight<=box.height?below:3;
 menu.style.left=left+'px';menu.style.top=top+'px';
 menu.style.setProperty('--tip-x',Math.max(12,Math.min(menu.offsetWidth-12,cx-left))+'px');menu.dataset.edge=top===below?'top':'bottom'
}
function commitEdit(next,message){
 $('arrival').hidden=true;const last=selected;edits.push(layout.slice());layout=next;selected=null;brief='';tone('tap');
 refresh();notice(message);draw();if(last!==null)slotButton(last)?.focus({preventScroll:true})
}
function deploy(k){
 if(!canEdit()||selected===null||!fieldRoster.includes(k))return;
 const old=layout[selected];if(old===k||(!old&&count()>=limit()))return;
 campaign.meet(k);const next=layout.slice();next[selected]=k;
 commitEdit(next,positionName(selected)+(old?'换成':'驻入')+B.UNITS[k].name)
}
function withdraw(){
 if(!canEdit()||selected===null||!layout[selected])return;
 const k=layout[selected],next=layout.slice();next[selected]=null;commitEdit(next,B.UNITS[k].name+'已回到待命队列')
}
function renderPost(){
 const menu=$('slotMenu'),box=$('postOptions');
 menu.hidden=!canEdit()||selected===null;
 if(menu.hidden)return;
 const current=layout[selected],free=limit()-count(),incoming=campaign.load().unreadUnits;
 pref('postLabel',positionName(selected));pref('slotMenuTitle',current?B.UNITS[current].name+(fieldRoster.length>1?' · 换兵种':' · 调动'):free?'派驻一队':'从场上调一队');
 $('withdrawPost').hidden=!current;box.replaceChildren();box.className='postTypes';
 if(current||free){
  const kinds=fieldRoster.filter(k=>k!==current);box.style.setProperty('--choices',Math.max(1,kinds.length));
  if(!kinds.length)box.append(makeEl('p','movePrompt','点另一个营位调动这队盾卫。'));
  for(const kind of kinds){
   const b=makeEl('button','postUnit'),u=B.UNITS[kind];b.setAttribute('aria-label',(current?'换为':'派驻')+u.name+'小队');
   b.append(portrait(kind),makeEl('b','',u.name),makeEl('small','',u.short));
   if(incoming.includes(kind))b.append(makeEl('em','newUnit','新'));
   b.onclick=()=>deploy(kind);box.append(b)
  }
 }else{box.append(makeEl('p','movePrompt','点一支已驻小队，即可调到这里。'))}
 placeMenu()
}
function pick(i){
 if(!canEdit())return;
 if(selected===i){closePost(true);return}
 if(selected!==null&&(layout[selected]||(count()===limit()&&layout[i]))){
  const next=layout.slice();[next[selected],next[i]]=[next[i],next[selected]];
  commitEdit(next,layout[i]&&layout[selected]?'两队已交换战位':'小队已移至新战位');return
 }
 selected=i;noticeUntil=0;pref('feedback','');refresh();draw()
}
$('withdrawPost').onclick=withdraw;$('closePost').onclick=()=>closePost(true);
map.parentElement.addEventListener('click',e=>{if(canEdit()&&selected!==null&&!e.composedPath().includes($('slotMenu'))&&!e.target.closest('.slot'))closePost()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&view==='battle'&&canEdit()&&selected!==null&&!document.querySelector('dialog[open]'))closePost(true)});
function supplyIndex(){return round-3}
function openSupply(){
 const idx=supplyIndex();if(!canEdit()||idx<0||$('supply').open)return;
 if(selected!==null)closePost();
 const box=$('supplyOptions');box.replaceChildren();
 for(const k of fieldRoster){
  const used=supplies.slice(0,idx).includes(k),chosen=supplies[idx]===k,u=B.UNITS[k],effect=B.FIELD_BOOSTS[k],button=makeEl('button','supplyPick'),copy=makeEl('span');
  copy.append(makeEl('b','',effect.name+' · '+u.name),makeEl('small','',effect.text));
  button.append(portrait(k),copy,makeEl('em','',used?'已领':chosen?'已选':'选用'));button.disabled=used;button.setAttribute('aria-pressed',String(chosen));
  button.onclick=()=>{supplies[idx]=k;$('supply').close();refresh();announce(portrait(k),'已整备 · '+effect.name,u.name+'的所有小队本关生效。');tone('tap')};box.append(button)
 }
 pref('supplyNote',idx?'每种兵只强化一次，上一波的整备继续生效。':'迎战前可改选。离开本关后，整备效果结束。');
 $('supply').showModal()
}
$('supplyEntry').onclick=openSupply;$('closeSupply').onclick=()=>$('supply').close();
function refresh(){
 const prep=canEdit(),fight=phase==='fight',pause=phase==='pause',free=limit()-count(),idx=supplyIndex(),chosen=idx>=0?supplies[idx]:null;
 $('shell').dataset.phase=phase;pref('phase',prep?(round?'休整换防':'战前整编'):pause?'已暂停':fight?'交战中':'已结算');
 pref('waveLabel','第 '+(round+1)+' / '+encounter().rounds.length+' 波');
 const hp=Math.max(0,3-carriedLeaks-(sim?.leaks||0));pref('hearts','♥'.repeat(hp)+'♡'.repeat(3-hp));$('hearts').setAttribute('aria-label','剩余耐久 '+hp);
 $('go').hidden=!prep;$('pauseBtn').disabled=phase==='done';
 pref('go',idx>=0&&!chosen?'领取战地整备':'迎战第'+waveNumber[round]+'波');$('go').disabled=prep&&count()===0&&!(idx>=0&&!chosen);
 $('undo').disabled=edits.length===0;pref('rateLabel',rate+'×');$('speed').dataset.fast=String(rate===2);$('speed').setAttribute('aria-label',rate===1?'当前一倍速，切换到二倍速':'当前二倍速，切换到一倍速');$('slots').hidden=!prep;
 pref('clock',prep?roundSpec().waves.length+' 名来敌':sim?Math.floor(sim.t)+' 秒 · '+sim.kills+'/'+sim.spec.waves.length:'');
 pref('availableSquads',free?'还能派 '+free+' 队':'小队已派齐');pref('capacity','已驻 '+count()+' / '+limit()+' 队');
 $('flags').replaceChildren(...Array.from({length:formation.capacity(3,stage)},(_,i)=>makeEl('i',i<count()?'full':i<limit()?'ready':'later')));
 let tip=brief||(free?'点空战位选兵，一面军旗代表一支小队。':'点一支小队换兵种，或点另一战位换位。');
 if(fieldRoster.length===1&&!free&&!brief)tip='两面盾前后接敌。点一个营位，再点另一处即可换位。';
 if(selected!==null)tip=layout[selected]?(fieldRoster.length===1?'点另一个营位调动盾卫，也可以撤回。':'点兵种换兵；点空位移动，点另一队互换。'):free?'选择兵种，占用一面待派军旗。':'点一支已驻小队，把它调来这里。';
 pref('hint',tip);
 $('supplyEntry').hidden=!prep||idx<0;
 if(prep&&idx>=0){
  pref('supplyPrompt',chosen?B.UNITS[chosen].name+' · '+B.FIELD_BOOSTS[chosen].name:'可领一次战地整备');
  pref('supplyStatus',chosen?'本关持续生效':fieldRoster.length===1?'给所有盾卫加强盾击':'选一个兵种，强化它的所有小队');
  $('supplyEntry').querySelector('i').textContent=chosen?'改选':'领取'
 }
 slotNames();renderPost()
}
function begin(){
 if(supplyIndex()>=0&&!supplies[supplyIndex()]){openSupply();return}
 if(!count())return;
 $('arrival').hidden=true;selected=null;phase='fight';sim=B.make(stage,layout,campaign.load().learned,round,carriedLeaks,supplies.filter(Boolean));
 heard=new WeakSet();endDelay=0;acc=0;notesAt='';resetChain();pref('feedback','');refresh();tone('tap')
}
function finish(){
 const total=carriedLeaks+sim.leaks,win=total<3;
 if(win&&round<encounter().rounds.length-1){
  carriedLeaks=total;round++;
  const previousCap=formation.capacity(round-1,stage),added=limit()-previousCap;
  brief=supplyIndex()>=0?'选一次整备，强化本关一个兵种。':added?'援军抵达，点空战位再派一队。':'两队继续守营，可保留阵形或互换位置。';
  enterPrep();
  if(supplyIndex()>=0)openSupply();
  else if(added)announce(window.MossUI.icon('troops',35),'援军抵达　＋1 队','编制 '+previousCap+' → '+limit()+' 队，点空战位派兵。');
  return
 }
 phase='done';const stars=win?3-total:0,before=campaign.load(),old=before.stars[stage]||0;
 const reward=win?campaign.clear(stage,stars):0;if(win)tone('win');
 $('resultIcon').replaceChildren(window.MossUI.icon(win?'medal':'banner',48));
 const after=campaign.load(),loot=$('resultLoot');loot.replaceChildren();
 if(reward)loot.append(dispatch(window.MossUI.icon('medal',36),'训练点 ＋'+reward,'可用 '+campaign.available(after)+' 点，可去军旗训练学习招式。'));
 for(const k of after.unreadUnits.filter(k=>!before.unreadUnits.includes(k)))loot.append(dispatch(portrait(k),'新兵解锁 · '+B.UNITS[k].name,'从第 '+(stage+1)+' 关起可派。'+(enlistTip[k]||B.UNITS[k].short)));
 if(win&&campaign.offer(after).length)loot.append(dispatch(window.MossUI.icon('troops',36),'首胜征募 · 二选一','火罐兵或长枪兵，由你挑选下一关的援军。'));
 $('claimTraining').hidden=!reward;
 const finale=win&&stage===B.STAGES.length&&campaign.load().clears.length===B.STAGES.length;
 pref('resultTitle',win?(finale?'九关告捷':stars===3?'城门完好':'守关成功'):'城门失守');
 $('resultStars').hidden=!win;pref('resultStars',starStrip(stars));$('resultStars').setAttribute('aria-label','本次 '+stars+' 星');
 pref('resultCopy',(win?'全关漏敌 '+total+' 只，获得 '+stars+' 星。':'第三名敌人进门，守关失败。')+(win?(reward?'':'历史最佳 '+Math.max(stars,old)+' 星。'):(stage===2&&layout.filter(Boolean).every(k=>k==='guard')?'盾前挡满时，后面的敌人会绕过。重试时换一队援军来清队列。':'可保留阵形重试本波。')));
 $('next').hidden=false;pref('again',win?'重玩本关':'重试本波');pref('next',win?(campaign.offer(after).length?'挑选援军':'返回战役地图'):'回地图整训');
 $('result').hidden=false;pref('feedback','');refresh()
}
function replay(){if(phase==='done'&&carriedLeaks+sim.leaks<3){switchStage(stage);return}brief='保留上次阵形。';enterPrep()}
let pauseDecision=null;
function pausePage(decision=null){
 pauseDecision=decision;const confirming=decision!==null,preparing=phase==='prep';
 pref('pauseContext',encounter().title+' · 第 '+(round+1)+' / '+encounter().rounds.length+' 波');
 pref('pauseTitle',decision==='restart'?'重新开始本关？':decision==='quit'?'退出战斗？':'游戏暂停');
 $('pauseCopy').hidden=!confirming;
 if(confirming)pref('pauseCopy',decision==='restart'?'将回到本关第一波，重新布阵。':'将返回战役地图，本次守关进度会结束。');
 $('pauseActions').hidden=confirming;$('pauseConfirm').hidden=!confirming;
 pref('confirmRun',decision==='restart'?'从第一波重开':'退出到地图');pref('resumePlay',preparing?'返回布阵':'继续战斗');
}
function openPause(){
 if(view!=='battle'||phase==='done'||document.querySelector('dialog[open]'))return;
 if(phase==='fight')phase='pause';
 if(selected!==null)closePost();
 refresh();acc=0;lastFrame=0;pausePage();
 $('pauseEmblem').replaceChildren(window.MossOverworld.emblem(Math.floor((stage-1)/3),32));$('pauseMenu').showModal()
}
function resumePlay(){
 $('pauseMenu').close();pauseDecision=null;acc=0;lastFrame=0;
 if(phase==='pause'&&!document.hidden)phase='fight';
 refresh()
}
$('pauseBtn').onclick=openPause;$('resumePlay').onclick=resumePlay;
$('restartRun').onclick=()=>pausePage('restart');$('quitRun').onclick=()=>pausePage('quit');$('cancelRun').onclick=()=>pausePage();
$('confirmRun').onclick=()=>{
 const action=pauseDecision;if(!action)return;
 $('pauseMenu').close();pauseDecision=null;returnToFight=false;
 if(action==='restart'){switchStage(stage);return}
 openCampaign();activeRun=false;sim=null;mapCard()
};
$('pauseMenu').addEventListener('cancel',e=>{e.preventDefault();if(pauseDecision)pausePage();else resumePlay()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&view==='battle'&&phase==='fight'&&!document.querySelector('dialog[open]')){e.preventDefault();openPause()}});

function shieldComparison(){
 const sample=makeEl('div','shieldCompare');
 for(const on of [true,false]){
  const pair=makeEl('span');
  pair.append(portrait('buckler',{shield:on}),makeEl('b','',on?'持盾 · 直击减半':'破盾 · 直击全伤'));
  sample.append(pair)
 }
 return sample
}
let pages=[],guideIndex=0;
function guidePage(step=0){
 guideIndex=Math.max(0,Math.min(pages.length-1,guideIndex+step));
 const data=pages[guideIndex],box=$('guideContent');box.replaceChildren();
 const heading=makeEl('h3','',data.title),copy=makeEl('div');copy.append(heading);
 for(const line of data.lines)copy.append(makeEl('p','',line));
 if(data.kind){const unit=makeEl('div','guideunit');unit.append(portrait(data.kind),copy);box.append(unit)}else box.append(copy);
 if(data.kind==='buckler')box.append(shieldComparison());
 $('guideNav').hidden=pages.length<2;$('guidePrev').disabled=guideIndex===0;$('guideNext').disabled=guideIndex===pages.length-1;
 pref('guidePage',(guideIndex+1)+' / '+pages.length)
}
function openGuide(focus){
 if($('guide').open)return;
 pausedByGuide=view==='battle'&&phase==='fight';if(pausedByGuide){phase='pause';refresh()}
 function unitPage(k){const u=B.UNITS[k];return {kind:k,title:u.name,lines:['前排 · '+u.front+'。','后排 · '+u.rear+'。']}}
 function enemyPage(k){return {kind:k,title:B.ENEMIES[k].name,lines:[B.ENEMIES[k].desc]}}
 const army={title:'一面军旗，就是一支小队',lines:['点地上的战位，选择一种兵，便会派出一队。同种兵可以派多队。','第一关只有前后两个营位，派一队也可开战。第二关起，守完前两波各来一队援军，最多四队。']};
 if(focus==='forecast'){
  pref('guideTitle','本波敌情');const wave=roundSpec();
  const lanes=encounter().lanes.map(l=>{const first=wave.waves.find(w=>w[2]===l);return laneName[l]+'路'+(first?(first[0]===0?'先行':'约'+Math.ceil(first[0])+'秒后到'):'休战')});
  pages=[{title:wave.title,lines:[forecast(wave),lanes.join(' · ')]},...[...new Set(wave.waves.map(w=>w[1]))].map(enemyPage)];
 }else if(B.UNITS[focus]){pref('guideTitle','兵种详情');pages=[unitPage(focus)]}
 else if(focus==='army'){pref('guideTitle','驻防小队');pages=[army]}
 else{
  pref('guideTitle','战地手册');
  pages=[army,{title:'什么时候能换兵？',lines:['点已驻小队，再点兵种即可改编。直接点空位可移动，点另一队可互换。每波开战前都可以自由调整。','交战时各队坚守岗位。累计第三名敌人进门，守关失败。']},{title:'怎样学习新招？',lines:['新档从 0 点开始。每关首次守完所有波次会获得训练点。三章每关分别奖励 1、2、3 点。','在地图打开军旗训练，每个兵种的三阶各花 1、2、3 点。一键重置会返还全部已用点数。']},{title:'怎样拿到三星？',lines:['整关零漏敌得三星，漏一只得两星，漏两只得一星。地图保留历史最高星级。','普通关有四波，章末有五波。守完第三波起，每场休整可给一个兵种发放本关强化。']},...Object.keys(B.UNITS).map(unitPage)]
 }
 guideIndex=0;guidePage();$('guide').showModal()
}
$('guidePrev').onclick=()=>guidePage(-1);$('guideNext').onclick=()=>guidePage(1);
$('troopInfo').onclick=()=>openGuide('army');
$('guide').addEventListener('close',()=>{if(pausedByGuide&&phase==='pause'){phase='fight';refresh()}pausedByGuide=false});$('close').onclick=()=>$('guide').close();
$('guide').onclick=e=>{if(e.target===$('guide')){const r=$('guide').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('guide').close()}};
$('guideBtn').onclick=()=>openGuide();$('intelBtn').onclick=()=>openGuide('forecast');
$('claimTraining').onclick=()=>{openCampaign(true);train()};
$('go').onclick=()=>{if(canEdit())begin()};$('again').onclick=replay;$('next').onclick=()=>{if(sim&&carriedLeaks+sim.leaks<3&&campaign.offer().length)openRecruit(true);else openCampaign(true)};
$('speed').onclick=()=>{rate=rate===1?2:1;refresh();tone('tap')};$('undo').onclick=()=>{if(phase!=='prep'||!edits.length)return;layout=edits.pop();selected=null;brief='';resetChain();refresh();notice('已撤销上一步');draw()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&view==='battle'&&phase==='fight')openPause();acc=0;lastFrame=0});
function loop(timestamp){
 const dt=lastFrame?Math.min(.5,(timestamp-lastFrame)/1000):0;lastFrame=timestamp;wall+=dt;
 if(view!=='battle'){
  if(view==='campaign'&&atlasFrame!==Math.floor(wall*5)){atlasFrame=Math.floor(wall*5);window.MossOverworld.draw($('atlas').getContext('2d'),wall,region)}
  requestAnimationFrame(loop);return
 }
 if(phase==='prep'&&noticeUntil&&wall>=noticeUntil){pref('feedback','');noticeUntil=0}
 if(phase==='fight'){
  if(!sim.finished){acc+=dt*rate;while(acc>=1/60&&!sim.finished){B.tick(sim,1/60);acc-=1/60}
   readBattle();const recent=sim.flash,tag=recent&&sim.t-recent.t<1.6?recent.msg:'';
   if(tag!==notesAt){pref('feedback',tag);notesAt=tag}
   const hp=3-Math.min(3,carriedLeaks+sim.leaks);pref('hearts','♥'.repeat(hp)+'♡'.repeat(3-hp));pref('clock',Math.floor(sim.t)+' 秒 · '+sim.kills+'/'+sim.spec.waves.length)
  }else{endDelay+=dt;for(const f of sim.fx)f.life-=dt;sim.fx=sim.fx.filter(f=>f.life>0);if(endDelay>.65)finish()}
 }
 draw();requestAnimationFrame(loop)
}
const chapters=['雾松边境','赤岩山谷','余烬高地'];
const chapterScenes=['woodland','canyon','citadel'];
let region=Math.floor((mission-1)/3);
function showView(next){
 view=next;$('shell').dataset.view=next;
 $('campaignScreen').hidden=next!=='campaign';$('warScreen').hidden=next!=='battle';$('trainingScreen').hidden=next!=='training';
 $('homeBar').hidden=next==='battle';$('warTab').setAttribute('aria-current',next==='campaign'?'page':'false');$('openTraining').setAttribute('aria-current',next==='training'?'page':'false');
 acc=0;lastFrame=0
}
function paintStars(el,n){
 if(el.children.length===3&&el.dataset.filled===String(n))return;
 el.dataset.filled=n;el.replaceChildren(...Array.from({length:3},(_,i)=>makeEl('i',i<n?'earned':'')))
}
function mapCard(){
 const state=campaign.load(),points=campaign.available(state),spec=B.STAGES[mission-1],open=campaign.unlocked(mission,state);
 pref('availablePoints',String(points));$('availablePoints').hidden=points===0;$('openTraining').setAttribute('aria-label','军旗训练，'+(state.unreadPoints?'新获 '+state.unreadPoints+' 点，':'')+'可用 '+points+' 点');
 pref('chapterKicker',(rookie?'新兵存档':'余烬哨塔')+' · 第'+['一','二','三'][region]+'章');pref('chapterName',chapters[region]);$('chapterEmblem').replaceChildren(window.MossOverworld.emblem(region,26));
 pref('chapterPosition','第 '+(region+1)+' / '+chapters.length+' 章');$('prevChapter').disabled=region===0;$('nextChapter').disabled=region===chapters.length-1;

 $('atlas').setAttribute('aria-label',chapters[region]+'战役地图');
 document.body.style.setProperty('--atlas-scene','url("art/atlas-'+chapterScenes[region]+'.png")');
 for(const b of $('missionPins').children){
  const n=+b.dataset.stage,cleared=state.clears.includes(n),locked=!campaign.unlocked(n,state);
  b.hidden=Math.floor((n-1)/3)!==region;
  b.classList.toggle('cleared',cleared);b.classList.toggle('locked',locked);
  const stars=state.stars[n]||0;b.dataset.stars=stars||'';b.dataset.state=cleared?'cleared':locked?'locked':'open';b.classList.toggle('finalPass',n%3===0);
  paintStars(b.querySelector('.pinStars'),stars);b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-pressed',String(n===mission));b.setAttribute('aria-label','第 '+n+' 关 '+B.STAGES[n-1].title+(n%3===0?'，章末':'')+(stars?'，历史 '+stars+' 星':cleared?'，已守住':locked?'，待解锁':'，可出征'));
 }
 pref('missionIndex','第 '+mission+' 关 · '+(mission%3===0?'章末决战':['','单路','双路','三路'][spec.lanes.length]+'驻防')+' · '+spec.rounds.length+' 波');
 pref('missionTitle',spec.title);pref('missionBrief',activeRun&&mission===stage&&phase==='pause'?'本波阵形已定。现在去军旗训练，新学的招式从下波起生效。':spec.brief);
 const stars=state.stars[mission]||0;pref('missionRank',stars?stars+' / 3 星':state.clears.includes(mission)?'已通关 · 待评星':open?'未通关':'未解锁');paintStars($('detailStars'),stars);
 $('missionDialog').style.setProperty('--vista-focus',window.MossOverworld.vista(mission-1));
 pref('missionReward',state.awards.includes(mission)?'已领取首胜奖励':'首胜  ✦ '+spec.reward+' 点');
 const resume=activeRun&&phase!=='done'&&mission===stage;
 pref('enterMission',resume?'继续第 '+(round+1)+' 波':!open?'守住「'+B.STAGES[mission-2].title+'」后开启':state.clears.includes(mission)?'再守此关':'开始战斗');
 const pending=state.unreadUnits;$('mapRecruit').hidden=!open||!pending.length;
 if(!$('mapRecruit').hidden)pref('mapRecruit','新兵可派 · '+pending.map(k=>B.UNITS[k].name).join('、'));
 if(open&&mission>1&&campaign.offer(state).length){
  $('mapRecruit').hidden=false;pref('mapRecruit','首胜征募待领取 · 火罐兵或长枪兵');pref('enterMission','挑选援军')
 }
 $('enterMission').disabled=!open
}
function chooseRegion(i){
 if(i<0||i>=chapters.length)return;
 region=i;const s=campaign.load();
 const candidates=[3*i+1,3*i+2,3*i+3];
 mission=candidates.find(id=>campaign.unlocked(id,s)&&!s.clears.includes(id))||candidates[0];
 atlasFrame=-1;mapCard();tone('tap')
}
function openCampaign(afterResult=false){
 if(view==='battle'){
  if(phase==='fight'){phase='pause';returnToFight=true;refresh()}
  mission=afterResult&&phase==='done'&&carriedLeaks+sim.leaks<3?Math.min(B.STAGES.length,stage+1):stage
 }
 region=Math.floor((mission-1)/3);showView('campaign');mapCard();atlasFrame=-1
}
function train(){
 campaign.readPoints();showView('training');
 function render(){
  mapCard();const state=campaign.load();
  window.MossTraining.render($('trainingScreen'),{nodes:B.NODES,roster:campaign.roster(state),learned:state.learned,points:campaign.available(state),
   onLearn:id=>{if(campaign.learn(id))tone('tap');render()},onReset:()=>{campaign.resetTraining();tone('tap');render()},onBack:()=>openCampaign(),portrait})
 }
 render()
}
for(const [i,pin] of window.MossOverworld.pins.entries()){
 const b=makeEl('button','mapPin'),mark=makeEl('span','pinFlag',String(i+1));
 b.dataset.stage=i+1;b.style.left=(pin.x/228*100)+'%';b.style.top=(pin.y/276*100)+'%';
 mark.setAttribute('aria-hidden','true');b.append(mark);
 window.MossOverworld.placePin(b,i);
 b.onclick=()=>{mission=i+1;atlasFrame=-1;mapCard();tone('tap');$('missionDialog').showModal()};$('missionPins').append(b)
}
let recruitAfterResult=false;
function openRecruit(afterResult){
 const choices=campaign.offer();
 if(!choices.length)return;
 recruitAfterResult=afterResult;
 const box=$('recruitOptions');box.replaceChildren();
 for(const kind of choices){
  const button=makeEl('button','recruitPick'),copy=makeEl('span'),unit=B.UNITS[kind];
  button.dataset.kind=kind;button.setAttribute('aria-label','招募'+unit.name);
  copy.append(makeEl('b','',unit.name),makeEl('small','',kind==='bomb'?'火罐越盾，能炸到聚成团的敌人。':'在盾后出枪，一刺可穿两名纵列敌人。'));
  button.append(portrait(kind),copy,makeEl('em','','招募'));
  button.onclick=()=>{
   const signed=campaign.recruit(kind);$('recruitDialog').close();tone('tap');
   if(afterResult){
    if(signed)$('resultLoot').lastElementChild?.replaceWith(dispatch(portrait(kind),unit.name+'已入队',enlistTip[kind]));
    pref('next','返回战役地图');$('next').focus()
   }else{mapCard();$('enterMission').focus()}
  };
  box.append(button)
 }
 $('recruitDialog').showModal()
}
$('closeRecruit').onclick=()=>$('recruitDialog').close();
$('recruitDialog').addEventListener('close',()=>{(recruitAfterResult?$('next'):$('enterMission')).focus()});
$('profileIcon').append(window.MossUI.icon('banner',23));
pref('profileTitle',rookie?'返回原战役':'切换到新兵存档');
pref('profileNote',rookie?'当前为独立的新兵存档，进度会保留。':'独立存档，可从零试玩并随时切回。');
$('profileSwitch').onclick=()=>{
 const url=new URL(location.href);
 if(rookie)url.searchParams.delete('camp');else url.searchParams.set('camp','rookie');
 location.assign(url)
};
$('optionsBtn').onclick=()=>$('optionsDialog').showModal();
$('prevChapter').onclick=()=>chooseRegion(region-1);$('nextChapter').onclick=()=>chooseRegion(region+1);
$('warTab').onclick=()=>{
 if(view==='training')openCampaign();
 else $('missionPins').querySelector('[data-stage="'+mission+'"]')?.focus({preventScroll:true})
};
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>$(b.dataset.close).close();
for(const dlg of [$('optionsDialog'),$('missionDialog')])dlg.onclick=e=>{
 if(e.target!==dlg)return;const r=dlg.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()
};
$('enterMission').onclick=()=>{
 if(!campaign.unlocked(mission))return;
 if(mission>1&&campaign.offer().length){openRecruit(false);return}
 $('missionDialog').close();const resume=activeRun&&phase!=='done'&&mission===stage;
 showView('battle');
 if(resume){if(returnToFight&&phase==='pause')phase='fight';returnToFight=false;refresh();fit();draw()}
 else switchStage(mission)
};
$('campaignBtn').onclick=()=>openCampaign();$('openTraining').onclick=train;
for(const [id,name,size] of [['bookIcon','book',27],['warTabIcon','map',29],['optionsBtn','gear',27],['bannerIcon','banner',29],['campaignBtn','map',28],['intelBtn','book',27],['troopsIcon','troops',23],['battleIcon','banner',28],['supplySymbol','medal',24]])$(id).replaceChildren(window.MossUI.icon(name,size));
flagLogo();soundIcon();openCampaign();requestAnimationFrame(loop)
})();
