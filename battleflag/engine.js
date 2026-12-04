/* Tick-based battlefield. Positions are logical map pixels, anchored at the feet. */
(function(host){
'use strict';
const Pike=host.MossThrust||(typeof module==='object'?require('./thrust.js'):null);
const Formation=host.MossFormation||(typeof module==='object'?require('./formation.js'):null);
const LANES=[90,192,294], ROWS=[180,225], GATE=268,FORK=98;
// The map painter and the simulation sample the same smooth paths.
const PATH_Y=[0,28,64,98,128,154,180,210,225,238,251,260,268,288];
const PATHS={
 2:[[48,54,76,88,82,86,90,90,90,108,145,176,192,192],
    [204,202,182,192,203,196,192,192,192,192,192,192,192,192],
    [322,315,288,282,296,305,294,294,294,272,236,206,192,192]],
 3:[[73,78,56,63,79,99,90,90,90,109,145,177,192,192],
    [215,210,208,184,179,187,192,192,192,192,192,192,192,192],
    [334,327,304,285,310,305,294,294,294,273,239,210,192,192]]};
function pathX(stage,lane,y){
 if(stage===1)return 192;
 const xs=PATHS[stage][lane];
 if(y<=PATH_Y[0])return xs[0];
 for(let i=1;i<PATH_Y.length;i++)if(y<=PATH_Y[i]){
  const t=(y-PATH_Y[i-1])/(PATH_Y[i]-PATH_Y[i-1]);
  return xs[i-1]+(xs[i]-xs[i-1])*(t*t*(3-2*t));
 }
 return xs[xs.length-1];
}
function forkX(stage,y){const t=Math.max(0,Math.min(1,(y-FORK)/30)),k=t*t*(3-2*t);return pathX(stage,1,y)*(1-k)+pathX(stage,2,y)*k}
const NODES=[
 {id:'push',kind:'guard',name:'盾推',cost:1,requires:null,text:'拦不下新敌时，用盾把它推退一个身位。每秒最多推一次，每名敌人仅一次。'},
 {id:'brace',kind:'guard',name:'稳架',cost:2,requires:'push',text:'盾击对自己拦住的敌人多造成 1 点伤害。'},
 {id:'deepPush',kind:'guard',name:'长推',cost:3,requires:'brace',text:'把绕阵者推得更远，并额外造成 4 点盾击伤害。'},
 {id:'ember',kind:'bomb',name:'余火',cost:1,requires:null,text:'一罐炸中两名地面敌人后留下 3 秒余火。下一个踏入者受到 7 点伤害。'},
 {id:'banked',kind:'bomb',name:'慢燃',cost:2,requires:'ember',text:'余火延长到 5 秒，每次灼伤从 7 点提高到 9 点。'},
 {id:'deepEmber',kind:'bomb',name:'续燃',cost:3,requires:'banked',text:'一处余火能烧到两名后来者，每人只受一次灼伤。'},
 {id:'stop',kind:'bow',name:'截步',cost:1,requires:null,text:'首次射中准备或正在冲刺的疾行兽，多伤 3 点，截断冲刺并令它停步 0.8 秒。'},
 {id:'fletch',kind:'bow',name:'猎羽',cost:2,requires:'stop',text:'城门前安全时优先对空。本路射中仍在飞行的敌人时多造成 4 点伤害。'},
 {id:'side',kind:'bow',name:'侧援',cost:3,requires:'fletch',text:'本路清空，邻路敌人逼近时每 2 秒援射一箭，基础伤害 3 点。左、中援右，最右援左。'},
 {id:'break',kind:'spear',name:'挑盾',cost:1,requires:null,text:'枪尖命中铁盾兵，挑落方盾。这一击起，直击恢复全伤。每枪最多挑一盾。'},
 {id:'edge',kind:'spear',name:'透锋',cost:2,requires:'break',text:'同一枪刺中的第二名及后续敌人，各多受 2 点伤害。'},
 {id:'pierce',kind:'spear',name:'贯阵',cost:3,requires:'edge',text:'一枪最多贯穿三名排成直线的敌人，枪尖必须实际刺到。'}
];
const FIELD_BOOSTS={
 guard:{name:'包铁盾沿',text:'本关盾卫每次盾击伤害 +1。'},
 bomb:{name:'宽口火罐',text:'本关火罐多一圈溅射，半径从 16 增到 19。外圈造成半伤。'},
 bow:{name:'轻弦',text:'本关弓手每箭间隔从 0.87 秒缩至 0.77 秒。'},
 spear:{name:'回枪操练',text:'本关长枪出枪间隔从 1.02 秒缩至 0.88 秒。'}
};
const UNITS={
 guard:{name:'橡盾卫',short:'架盾拦截',front:'提前拦住轻兵，最多同时挡两名',rear:'在城门前接住漏过前排的地面敌人',range:29,period:1.04,power:4},
 bomb:{name:'火罐兵',short:'抛罐群伤',front:'更早投罐，炸伤一片地面敌人',rear:'能把火罐扔到前排盾前，炸聚在一起的敌人',range:148,period:1.76,power:9},
 bow:{name:'烬弓手',short:'远射对空',front:'靠近入口，更早射击地面和空中敌人',rear:'从后排远射，也能提前射击滑翔兽',range:172,period:0.87,power:5},
 spear:{name:'长枪兵',short:'长枪贯穿',front:'提前接敌，长枪可贯穿同一线上的两名敌人',rear:'原地出枪，只能刺到紧贴前排盾卫的敌人或更近的目标',range:Pike.maxReach,period:1.02,power:7}
};
const ENEMIES={
 beast:{name:'驮兽',desc:'血厚步慢，占满盾卫的两个拦截位。',hp:76,speed:11,bulk:2},
 wolf:{name:'疾行兽',desc:'跑动时能冲出火罐落点，也能从满员的盾卫旁钻过。',hp:13,speed:20,bulk:1},
 foot:{name:'山匪',desc:'沿路步行，挤在一起时容易被火罐同时命中。',hp:14,speed:15,bulk:1},
 flag:{name:'旗手',desc:'到达岔口石碑便发令，带本队由中路并入右路。',hp:15,speed:20,bulk:1},
 glider:{name:'滑翔兽',desc:'飞过前排后落地。弓手能提前射它，后盾或后排火力也能接住。',hp:17,speed:19,bulk:1},
 buckler:{name:'铁盾兵',desc:'手持方盾时，箭、枪和盾击伤害减半。火罐能越盾，学会挑盾的枪兵能挑落方盾。',hp:72,speed:13,bulk:1}
};
const {STAGES}=host.MossEncounters||(typeof module==='object'?require('./encounters.js'):{});
function make(stage,layout,training=[],round=0,previousLeaks=0,fieldBoosts=[]){
 const spec=STAGES[stage-1].rounds[round];
 const units=layout.flatMap((kind,slot)=>kind?[{kind,slot,...Formation.position(stage,slot),cd:.1,act:'idle',age:2,span:.5,faceX:0}]:[]);
 return {stage,terrain:STAGES[stage-1].terrain||stage,round,spec,previousLeaks,fieldBoosts:new Set(fieldBoosts),training:new Set(Array.isArray(training)?training:[training]),units,foes:[],shots:[],fires:[],fx:[],notes:[],t:0,spawned:0,serial:0,kills:0,leaks:0,order:null,finished:false,stats:{blocks:0,pushes:0,splash:0,broken:0,stops:0,embers:0},flash:null,observation:null};
}
function visual(s,kind,x,y,ttl,extra={}){s.fx.push({kind,x,y,ttl,life:ttl,...extra})}
function note(s,msg){s.notes.unshift({t:s.t,msg});s.notes.length=Math.min(8,s.notes.length);s.flash={msg,t:s.t}}
function pose(u,act,span){u.act=act;u.age=0;u.span=span}
function spawn(s,[,kind,lane,squad,y]){
 const d=ENEMIES[kind];s.foes.push({id:++s.serial,kind,lane,squad,x:pathX(s.terrain,lane,y),y,hp:d.hp,max:d.hp,speed:d.speed,bulk:d.bulk,air:kind==='glider',alive:true,pushed:false,shield:kind==='buckler',sprint:kind==='wolf'?'ready':null,stun:0,hit:0,signal:0,push:0,held:null})
}
function displayX(s,e){
 const held=e.held===null?[]:s.foes.filter(o=>o.alive&&o.held===e.held);
 const offset=held.length>1?(held.indexOf(e)===0?-8:8):e.bypassed?9:e.bulk===2?0:e.id%2===0?4:-4;
 return Math.round(e.x+offset)
}
const BLAST_RADIUS=16;
function observe(s,title,detail,priority=1){
 const last=s.observation;
 if(last&&s.t-last.t<1.6&&last.priority>=priority)return;
 s.observation={title,detail,priority,t:s.t}
}
function damage(s,e,n,direct,sparks=true){if(!e.alive)return;const blocked=direct&&e.shield,x=displayX(s,e);e.hp-=blocked?n/2:n;e.hit=.15;if(blocked||sparks)visual(s,blocked?'clang':'hit',x,e.y-10,.22);if(e.hp<=0){e.alive=false;e.held=null;s.kills++;visual(s,'down',x,e.y,.45,{type:e.kind,shield:e.shield});if(e.kind==='flag'&&!s.order){s.order='straight';note(s,'旗手倒下 · 小队沿中路直行')}}}
function impact(s,u,e,amount,direct,canDisarm=false){
 if(!e.alive)return false;
 const broken=canDisarm&&u.kind==='spear'&&e.shield&&s.training.has('break');
 if(broken){
  e.shield=false;s.stats.broken++;
  visual(s,'shield',displayX(s,e),e.y,1.05,{side:e.id%2===0?1:-1});
  observe(s,'铁盾脱手','这名铁盾兵露出了胸甲，接下来箭和枪都能打出全额伤害。',3)
 }
 const stop=u.kind==='bow'&&s.training.has('stop')&&(e.sprint==='ready'||e.sprint==='on');
 damage(s,e,amount+(stop?3:0),direct,u.kind!=='spear'&&u.kind!=='bomb'&&u.kind!=='guard');
 if(e.alive&&stop){
  e.stun=.8;e.sprint='done';s.stats.stops++;visual(s,'stop',displayX(s,e),e.y,.42);
  observe(s,'弓箭截停了疾行兽','疾行兽被绊住，这次无法再冲刺。',2)
 }
 return broken
}
function road(s,e,y){return e.squad&&s.order==='turn'&&y>=FORK&&y<=128?forkX(s.terrain,y):pathX(s.terrain,e.lane,y)}
// A held enemy braces, strikes the shield and recovers on its own cadence.
const clashSeconds={foot:1.26,buckler:1.55,beast:1.72,wolf:1.05,flag:1.43,glider:1.17};
function clashBeat(e,time){
 const cycle=clashSeconds[e.kind],elapsed=time-e.heldSince-.05-(e.id%4)*.07;
 if(e.held==null||!cycle||!(elapsed>=0))return null;
 const phase=(elapsed%cycle)/(cycle*.78);
 if(phase>=1)return null;
 const wind=Math.sin(Math.PI*Math.min(1,phase/.45));
 const reach=phase<.32?0:phase<.53?(phase-.32)/.21:Math.max(0,1-(phase-.53)/.38);
 return {phase,wind,reach,contact:phase>=.53&&phase<.7?(phase-.53)/.17:null}
}
function move(s,e,dt){
 e.hit=Math.max(0,e.hit-dt);e.signal=Math.max(0,e.signal-dt);e.stun=Math.max(0,e.stun-dt);
 if(e.push>0){const step=Math.min(e.push,dt*102);e.y-=step;e.x=road(s,e,e.y);e.push-=step;return}
 if(e.held!==null){
  if(e.stun<=0&&e.hit<=0){
   const beat=clashBeat(e,s.t),last=clashBeat(e,s.t-dt);
   if(beat&&beat.contact!==null&&last?.contact==null)visual(s,'shieldTap',e.x,e.y,.12)
  }
  return
 }
 if(e.stun>0)return;
 if(e.air&&e.y>=198){e.air=false;e.speed=17;visual(s,'land',e.x,e.y,.58)}
 if(e.sprint==='ready'&&e.y>=132){e.sprint='on';visual(s,'dash',e.x,e.y,.55)}
 if(e.sprint==='on'&&e.y>=190)e.sprint='done';
 const slope=(road(s,e,e.y+.5)-road(s,e,e.y))/.5;
 let next=e.y+e.speed*dt*(e.sprint==='on'?1.32:1)/Math.hypot(1,slope);
 if(e.kind==='flag'&&s.terrain===2&&!s.order&&next>=FORK){s.order='turn';e.signal=.9;note(s,'旗手发令 · 中路小队转向右路');visual(s,'order',LANES[1],FORK,.9)}
 if(e.squad&&s.order==='turn'&&next>=FORK)e.lane=2;
 e.x=road(s,e,next);
 if(!e.air){
  const atLine=s.units.filter(u=>u.kind==='guard'&&u.lane===e.lane&&e.y<=u.y-15&&next>=u.y-15);
  if(atLine.length){
   const visitorX=displayX(s,e);
   atLine.sort((a,b)=>Math.abs(a.x-visitorX)-Math.abs(b.x-visitorX));
   const guard=atLine.find(u=>s.foes.reduce((v,o)=>v+(o.alive&&o.held===u.slot?o.bulk:0),e.bulk)<=2);
   if(guard){
    e.y=guard.y-15;e.held=guard.slot;e.heldSince=s.t;
    if(s.stage===1)e.x=guard.x+Math.sign(192-guard.x)*9;
    s.stats.blocks++;observe(s,'盾卫拦住了'+ENEMIES[e.kind].name,'敌人停在盾前，后面的兵可以继续攻击。');
    e.sprint=e.sprint?'done':null;pose(guard,'block',.48);visual(s,'block',e.x,e.y,.48);return
   }
   const pusher=s.training.has('push')&&!e.pushed&&atLine.find(u=>(u.nextShove||0)<=s.t);
   if(pusher){
    pusher.nextShove=s.t+1;e.pushed=true;e.push=s.training.has('deepPush')?43:28;e.sprint=e.sprint?'done':null;
    pose(pusher,'push',.48);s.stats.pushes++;visual(s,'push',displayX(s,e),e.y,.45);
    visual(s,'bashHit',displayX(s,e),e.y-9,.32,{shove:true,dx:e.x-pusher.x,dy:-12});
    if(s.training.has('deepPush'))damage(s,e,4,true);
    observe(s,'盾卫推开了绕阵者','盾前的位置已满，新来的敌人需要重新靠近。',2);return
   }
   if(!e.bypassed){
    e.bypassed=true;visual(s,'pass',e.x,e.y,.6);
    if(s.stage<=2)observe(s,'盾前已满，敌人绕行',s.stage===1?'后排盾卫还能接住它。':'让火力跟在盾后，先清掉拦住的敌人。',2)
   }
  }
 }
 e.y=next;
 if(e.y>=GATE){e.alive=false;s.leaks++;visual(s,'leak',e.x,GATE,.65);note(s,['左','中','右'][e.lane]+'路漏敌 · '+ENEMIES[e.kind].name)}
}
function startThrust(s,u){
 const candidates=s.foes.filter(e=>e.alive&&!e.air&&e.lane===u.lane).sort((a,b)=>b.y-a.y||a.id-b.id);
 for(const e of candidates){
  const aim=Pike.aimAt(u,Pike.body(e,displayX(s,e)));
  if(!aim)continue;
  u.cd=UNITS.spear.period-(s.fieldBoosts.has('spear')?.14:0);
  pose(u,'attack',Pike.duration);
  s.shots.push({kind:'thrust',u,lane:u.lane,...aim,age:0,hits:new Set(),limit:s.training.has('pierce')?3:2});
  break
 }
}
function inShieldReach(s,u,e,extra=0){
 const dx=(displayX(s,e)-u.x)*.64;
 return e.y<=u.y+7&&Math.hypot(dx,e.y-u.y)<=UNITS.guard.range+extra
}
function attack(s,u){
 if(u.kind==='spear'){startThrust(s,u);return}
 const a=UNITS[u.kind],same=s.foes.filter(e=>e.alive&&(!e.air||u.kind==='bow')&&(u.kind!=='guard'||inShieldReach(s,u,e))&&e.lane===u.lane&&Math.abs(e.y-u.y)<=a.range);
 let opts=same;
 if(u.kind==='bow'&&s.training.has('side')&&!same.length&&s.t>=(u.nextSupport||0)){
  const sideLane=u.lane===2?1:u.lane+1;
  opts=opts.concat(s.foes.filter(e=>e.alive&&e.lane===sideLane&&e.y>=165&&Math.abs(e.y-u.y)<=a.range));
 }
 const huntAir=u.kind==='bow'&&s.training.has('fletch')&&!opts.some(e=>e.y>=202);
 opts.sort((a,b)=>(huntAir?Number(b.air)-Number(a.air):0)||b.y-a.y||a.id-b.id);const target=opts[0];if(!target)return;
 if(u.kind==='bow'&&target.lane!==u.lane)u.nextSupport=s.t+2;
 u.cd=a.period-(u.kind==='bow'&&s.fieldBoosts.has('bow')?.1:0);pose(u,'attack',u.kind==='bomb'?.68:.43);u.faceX=Math.sign(target.x-u.x);
 if(u.kind==='bow'||u.kind==='bomb'){
  const bomb=u.kind==='bomb',flight=bomb?.69:.25;
  s.shots.push({kind:u.kind,u,e:target,support:u.kind==='bow'&&target.lane!==u.lane,x0:bomb?u.x-8:u.x,y0:bomb?u.y-26:u.y-13,x:bomb?displayX(s,target):target.x,y:target.y,lane:target.lane,delay:bomb?.19:.12,age:0,flight});
 }else{
  pose(u,'attack',.53);
  s.shots.push({kind:'bash',u,e:target,lane:target.lane,age:0,hitAt:.24,duration:.53,
   x:displayX(s,target),y:target.y-(target.kind==='wolf'?6:9),struck:false,shove:false})
 }
}
function thrustHits(s,p,dt){
 p.done=p.age>=Pike.duration;
 const previous=p.age-dt,from=Math.max(previous,Pike.readyAt),to=Math.min(p.age,Pike.extendedAt);
 if(to<=from||p.hits.size>=p.limit)return;
 const a=Pike.sample(p.u,p,from),b=Pike.sample(p.u,p,to),events=[];
 const f0=(from-previous)/dt,f1=(to-previous)/dt;
 for(const e of s.foes){
  if(!e.alive||e.air||e.lane!==p.lane||p.hits.has(e.id))continue;
  const body=Pike.body(e,displayX(s,e));
  // Do not sweep across lanes if a flag changes the enemy's route.
  const ex=e.previousLane===e.lane?e.previousX:body.x;
  const ey=e.previousLane===e.lane?body.y+e.previousY-e.y:body.y;
  const mx=body.x-ex,my=body.y-ey;
  const fraction=Pike.contactFraction(a.tipX-ex-mx*f0,a.tipY-ey-my*f0,b.tipX-ex-mx*f1,b.tipY-ey-my*f1,body.radius);
  if(fraction!==null)events.push({e,fraction})
 }
 events.sort((a,b)=>a.fraction-b.fraction||b.e.y-a.e.y||a.e.id-b.e.id);
 for(const {e,fraction} of events){
  if(p.hits.size===p.limit)break;
  const index=p.hits.size;
  p.hits.add(e.id);
  if(impact(s,p.u,e,UNITS.spear.power+(index>0&&s.training.has('edge')?2:0),true,!p.disarmed))p.disarmed=true;
  if(index===1)observe(s,'一枪贯穿两名敌人','长枪沿同一条直线依次命中。');
  visual(s,'pierce',a.tipX+(b.tipX-a.tipX)*fraction,a.tipY+(b.tipY-a.tipY)*fraction,.36,
         {strike:p,index,total:p.hits.size,dx:b.dx,dy:b.dy});
 }
}
function detonate(s,p){
 const radius=BLAST_RADIUS+(s.fieldBoosts.has('bomb')?3:0);
 const hits=s.foes.filter(e=>e.alive&&!e.air&&e.lane===p.lane&&Math.hypot(e.y-p.y,displayX(s,e)-p.x)<=radius)
                  .map(enemy=>({enemy,x:displayX(s,enemy),y:enemy.y}));
 s.stats.splash=Math.max(s.stats.splash,hits.length);
 visual(s,'blast',p.x,p.y,.62,{count:hits.length,radius});
 if(hits.length>1){
  observe(s,'一罐炸中 '+hits.length+' 名敌人','敌人挤得越紧，同一罐能覆盖的目标越多。');
  if(s.training.has('ember')){
   const inside=new Set(s.foes.filter(o=>o.alive&&o.lane===p.lane&&Math.abs(o.y-p.y)<=15).map(o=>o.id));
   s.fires.push({x:p.x,y:p.y,lane:p.lane,ttl:s.training.has('banked')?5:3,uses:s.training.has('deepEmber')?2:1,inside});
   s.stats.embers++;observe(s,'陶罐碎开，留下余火','后来踏入的地面敌人会受到灼伤。',2)
  }
 }
 hits.forEach(({enemy,x,y},ordinal)=>{
  const inCore=Math.hypot(y-p.y,x-p.x)<=BLAST_RADIUS;
  if(enemy.shield)observe(s,'火罐越过方盾','方盾还能挡住直击，爆炸已伤到持盾兵。',2);
  impact(s,p.u,enemy,UNITS.bomb.power*(inCore?1:.5),false);
  visual(s,'scorch',x,y,.46,{enemy,ordinal});
 })
}
function resolveBash(s,p){
 const u=p.u,e=p.e;
 if(!p.struck&&e.alive){p.x=displayX(s,e);p.y=e.y-(e.kind==='wolf'?6:9)}
 if(!p.struck&&p.age>=p.hitAt){
  p.struck=true;
  if(e.alive&&!e.air&&e.lane===p.lane&&inShieldReach(s,u,e,1)){
   impact(s,u,e,UNITS.guard.power+(s.fieldBoosts.has('guard')?1:0)+(e.held===u.slot&&s.training.has('brace')?1:0),true);
   visual(s,'bashHit',p.x,p.y,.32,{shove:p.shove,dx:p.x-u.x+5,dy:p.y-u.y+12});
   e.hit=.15
  }
 }
 p.done=p.age>=p.duration
}
function shots(s,dt){
 for(const p of s.shots){p.age+=dt;if(p.kind==='thrust'){thrustHits(s,p,dt);continue}if(p.kind==='bash'){resolveBash(s,p);continue}if(p.kind==='bomb')p.u.age=p.age;
  if(p.kind==='bow'&&p.e.alive){p.x=p.e.x;p.y=p.e.y}
  if(p.age<p.delay+p.flight)continue;
  const u=p.u,e=p.e,a=UNITS[u.kind];
  if(p.kind==='bomb')detonate(s,p);
  if(p.kind==='bow'&&e.alive){
   if(e.air)observe(s,'空中命中','滑翔兽还没落地，弓箭已经能射到它。',2);
   impact(s,u,e,(p.support?3:a.power)+(e.air&&!p.support&&s.training.has('fletch')?4:0),true)
  }
  p.done=true
 }s.shots=s.shots.filter(p=>!p.done)
}
function tick(s,dt){
 if(s.finished)return;s.t+=dt;
 for(const f of s.fx)f.life-=dt;s.fx=s.fx.filter(f=>f.life>0);
 while(s.spawned<s.spec.waves.length&&s.spec.waves[s.spawned][0]<=s.t)spawn(s,s.spec.waves[s.spawned++]);
 for(const e of s.foes)if(e.alive){
  e.previousX=displayX(s,e);e.previousY=e.y;e.previousLane=e.lane;
 }
 for(const e of s.foes)if(e.alive)move(s,e,dt);
 for(const u of s.units){u.age+=dt;u.cd=Math.max(0,u.cd-dt);if(u.cd===0)attack(s,u)}
 shots(s,dt);
 for(const f of s.fires){f.ttl-=dt;const e=s.foes.find(e=>e.alive&&!e.air&&e.lane===f.lane&&Math.abs(e.y-f.y)<=15&&!f.inside.has(e.id));if(e){damage(s,e,s.training.has('banked')?9:7,false);f.inside.add(e.id);if(--f.uses<=0)f.ttl=0;visual(s,'burn',e.x,e.y,.65,{enemy:e.kind})}}
 s.fires=s.fires.filter(f=>f.ttl>0);if(s.previousLeaks+s.leaks>=3||(s.spawned===s.spec.waves.length&&!s.foes.some(e=>e.alive)&&!s.shots.length))s.finished=true
}
const api={clashBeat,NODES,FIELD_BOOSTS,BLAST_RADIUS,displayX,pathX,forkX,LANES,ROWS,GATE,FORK,UNITS,ENEMIES,STAGES,make,tick};
host.MossBattle=api;if(typeof module==='object')module.exports=api;
})(typeof window==='object'?window:globalThis);
