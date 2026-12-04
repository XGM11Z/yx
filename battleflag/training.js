/* One regiment at a time. The campaign owns point spending and camp-wide reassignment. */
(() => {
 'use strict';
 const screens=new WeakMap(), art=new Map();
 const roles={
  guard:{name:'盾卫',title:'橡盾卫',job:'拦住地面敌人，给身后的队友争取时间。',cloth:'#41786a',light:'#93b393'},
  bomb:{name:'火罐兵',title:'火罐兵',job:'把火罐投进敌群，同时打击落点附近的敌人。',cloth:'#995741',light:'#deaa72'},
  bow:{name:'弓手',title:'烬弓手',job:'远距离射击，也是队伍里能对空的兵种。',cloth:'#687d45',light:'#bdc989'},
  spear:{name:'长枪兵',title:'长枪兵',job:'脚下站稳，长枪刺穿同一直线上的敌人。',cloth:'#51697b',light:'#b2c2bf'}
 };
 const ranks=['初阶','进阶','精通'];
 const statusText={learned:'已学',available:'可学',blocked:'未解锁',empty:'缺点数'};
 function el(tag,cls,txt){
  const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;
 }
 function btn(cls,label){const b=el('button',cls,label);b.type='button';return b}
 function stateOf(n,learned,points){
  if(learned.has(n.id))return 'learned';
  if(n.requires&&!learned.has(n.requires))return 'blocked';
  return points>=n.cost?'available':'empty';
 }
 function yard(kind,portrait){
  // The scene and its pixel sprites use the same integer grid as the battlefield.
  if(art.has(kind))return art.get(kind);
  const c=el('canvas','mt-yard-art');
  c.width=244;c.height=100;c.setAttribute('aria-hidden','true');
  const g=c.getContext('2d'),role=roles[kind];
  if(!g)return c;
  const r=(x,y,w,h,colour)=>{g.fillStyle=colour;g.fillRect(x,y,w,h)};
  const line=(x,y,ex,ey,col,w=1)=>{
   const dx=Math.abs(ex-x),dy=-Math.abs(ey-y),sx=x<ex?1:-1,sy=y<ey?1:-1;let err=dx+dy;
   while(true){r(x,y,w,w,col);if(x===ex&&y===ey)break;const two=err*2;if(two>=dy){err+=dy;x+=sx}if(two<=dx){err+=dx;y+=sy}}
  };
  const poly=(pts,col)=>{
   const ymin=Math.min(...pts.map(p=>p[1])),ymax=Math.max(...pts.map(p=>p[1]));
   for(let y=ymin;y<ymax;y++){
    const hx=[];for(let i=0;i<pts.length;i++){
     const a=pts[i],b=pts[(i+1)%pts.length],scan=y+.5;
     if((a[1]<=scan&&b[1]>scan)||(b[1]<=scan&&a[1]>scan))hx.push(a[0]+(b[0]-a[0])*(scan-a[1])/(b[1]-a[1]));
    }
    hx.sort((a,b)=>a-b);
    for(let i=0;i+1<hx.length;i+=2){const l=Math.ceil(hx[i]-.5);r(l,y,Math.ceil(hx[i+1]-.5)-l,1,col)}
   }
  };
  let seed=1057;const rnd=n=>{seed=(1103515245*seed+12345)>>>0;return Math.floor((seed>>>9)/8388608*n)};
  // Copper evening sky reflected by the ridge and the distant pines.
  r(0,0,244,100,'#697c73');r(0,9,244,13,'#819084');r(0,22,244,12,'#9b9e86');r(0,34,244,15,'#beb18c');
  for(const [x,y,w] of [[43,17,21],[59,16,13],[156,18,23],[190,10,19],[219,20,27],[116,25,15],[210,14,9]])r(x,y,w,1,'#c3b697');
  poly([[0,42],[19,32],[32,36],[62,21],[76,26],[86,18],[102,28],[117,24],[134,32],[164,17],[174,22],[188,11],[204,18],[211,14],[244,27],[244,59],[0,59]],'#76867a');
  poly([[119,45],[164,19],[153,32],[139,36],[136,41]],'#91a08c');
  poly([[158,42],[188,13],[183,24],[179,25],[169,36]],'#a4a78a');
  poly([[0,40],[19,33],[31,37],[63,22],[52,33],[39,37],[35,43]],'#9ba38b');
  poly([[0,43],[28,38],[42,43],[72,35],[96,41],[131,32],[153,39],[179,30],[202,38],[228,29],[244,35],[244,63],[0,63]],'#586e62');
  function pine(x,y,h,a,b){
   r(x-1,y-5,2,5,a);
   for(let i=0;i<3;i++){const top=y-h+i*h*.19,base=y-h*.46+i*h*.18,ww=h*(.12+i*.045);poly([[x,Math.round(top)],[Math.round(x+ww),Math.round(base)],[Math.round(x-ww),Math.round(base)]],a);poly([[x,Math.round(top)+1],[x-1,Math.round(base)-1],[Math.round(x-ww),Math.round(base)]],b)}
  }
  for(let i=0;i<38;i++){const x=i*7+rnd(5),h=10+rnd(11);pine(x,50+rnd(4),h,'#465f55','#58715e');}
  poly([[0,54],[30,51],[47,54],[79,47],[109,51],[131,44],[150,48],[164,46],[185,50],[218,41],[244,47],[244,73],[0,73]],'#495e4a');
  // Bell-roof stores, a line of palings, then a canvas pavilion with stitched fly.
  r(208,42,12,10,'#897d60');r(217,44,2,8,'#565e4d');poly([[204,43],[212,35],[217,35],[225,43]],'#5a6252');
  r(179,49,12,3,'#334d41');r(180,45,7,5,'#847a60');poly([[177,46],[182,41],[186,41],[190,46]],'#586352');
  r(0,56,244,44,'#736d4d');
  for(let x=70;x<242;x+=9){r(x,52-rnd(3),2,8,'#544f39');r(x,53,1,7,'#a1976a')}
  r(72,54,170,1,'#a5986d');
  poly([[0,64],[48,61],[105,65],[132,59],[177,57],[207,60],[244,55],[244,70],[172,68],[114,74],[50,68],[0,73]],'#84835c');
  poly([[0,77],[46,75],[98,77],[135,71],[198,69],[244,73],[244,92],[186,84],[143,85],[109,91],[44,85],[0,92]],'#8f7955');
  for(let i=0;i<152;i++){
   const x=rnd(243),y=60+rnd(39);r(x,y,1+rnd(4),1,['#777751','#aa9168','#686548','#98835a'][rnd(4)]);
  }
  const ridge=[[74,62],[83,56],[98,33],[101,32],[118,42],[132,59],[135,65],[104,67]];
  poly(ridge,'#384b3e');poly([[77,61],[87,54],[99,34],[100,39],[91,60],[95,65]],'#85916e');
  poly([[101,35],[116,44],[130,61],[107,58]],'#b19c71');poly([[101,35],[111,44],[123,60],[115,59]],role.cloth);
  poly([[108,58],[127,61],[126,68],[108,67]],'#7c7555');poly([[95,56],[103,45],[110,62],[106,68],[90,66]],'#34453a');
  line(101,32,101,28,'#584c37');r(102,29,6,2,role.light);line(130,58,138,69,'#b3a17a');
  for(let i=0;i<5;i++)r(110+i*3,59+(i>>1),1,1,'#dfc99a');
  pine(20,66,47,'#304b41','#486550');pine(3,76,45,'#29443b','#425e49');pine(42,67,30,'#405741','#597154');
  // Useful foreground props change with the selected regiment.
  r(161,82,39,3,'#675d43');r(175,84,17,2,'#645a42');
  const soldier=portrait(kind);
  if(soldier){g.imageSmoothingEnabled=false;g.drawImage(soldier,153,39,56,53)}
  const brown='#5d5540',wood='#a98b58',bright='#cbb17c';
  if(kind==='bow'){
   line(223,58,218,78,brown,2);line(223,59,230,78,brown,2);line(223,62,220,75,wood);
   poly([[219,46],[226,46],[231,51],[231,58],[226,64],[219,64],[214,59],[214,52]],brown);
   poly([[220,47],[225,47],[229,51],[229,58],[225,62],[219,62],[216,58],[216,52]],'#d5bc83');
   poly([[220,50],[224,50],[227,53],[227,56],[224,59],[220,59],[218,56],[218,53]],'#a35e45');r(221,53,3,3,'#dec186');
   line(219,54,209,59,brown);r(207,59,3,1,bright);
  }else if(kind==='guard'){
   for(let i=0;i<2;i++){
    const x=214+i*10,y=60+i*2;r(x+2,y,2,16,brown);r(x+1,y+1,2,13,wood);
    poly([[x-4,y-8],[x+1,y-11],[x+8,y-7],[x+7,y+3],[x+2,y+7],[x-3,y+3]],brown);
    poly([[x-3,y-7],[x+1,y-9],[x+6,y-6],[x+5,y+2],[x+2,y+5],[x-2,y+2]],'#a89059');r(x+1,y-8,1,11,bright);r(x-1,y-2,5,1,'#6d6c56');
   }
  }else if(kind==='bomb'){
   for(const [x,y] of [[216,73],[226,74],[223,67]]){
    poly([[x-3,y-8],[x+2,y-8],[x+2,y-6],[x+5,y-3],[x+4,y],[x+2,y+2],[x-3,y+2],[x-5,y],[x-5,y-3],[x-2,y-6]],'#604c39');
    r(x-3,y-4,6,4,'#a36848');r(x-3,y-3,2,2,'#ce9e66');r(x-2,y-8,4,1,bright);
   }
   line(231,71,235,68,wood);r(235,67,1,2,'#e7b45b');
  }else{
   line(214,70,234,70,brown,2);line(215,60,215,77,brown,2);line(231,61,231,77,brown,2);
   for(const [x,y] of [[218,49],[225,47],[231,51]]){line(x,y,x-5,75,wood);line(x,y,x+2,y-4,'#9eac9d',2);r(x,y+3,3,1,role.cloth)}
  }
  // The trees frame the foreground without obscuring the soldier or props.
  poly([[0,81],[15,78],[23,83],[40,80],[62,88],[76,86],[93,92],[122,91],[149,96],[170,94],[193,98],[202,96],[229,91],[244,91],[244,100],[0,100]],'#364b3c');
  art.set(kind,c);return c;
 }
 function seal(node,rank,state){
  const c=el('canvas','mt-seal');c.width=32;c.height=32;c.setAttribute('aria-hidden','true');
  const g=c.getContext('2d');if(!g)return c;
  const r=(x,y,w,h,colour)=>{g.fillStyle=colour;g.fillRect(x,y,w,h)};
  const bars=[[9,2,14],[6,3,20],[4,5,24],[3,7,26],[2,9,28],[2,21,28],[3,23,26],[5,26,22],[7,28,18],[10,30,12]];
  for(let i=0;i<bars.length;i++){const [x,y,w]=bars[i];r(x,y,w,(bars[i+1]?.[1]||31)-y,'#12251e')}
  const tones=state==='learned'?['#527967','#8abb8a','#c7ddb2','#2f5446']:
   state==='available'?['#86643e','#d1a65f','#ffe0a2','#484e38']:
   ['#516254','#768871','#c1ccad','#33463e'];
  for(const [x,y,w,h] of [[9,3,14,25],[6,5,20,21],[4,7,24,17],[3,10,26,11]])r(x,y,w,h,tones[0]);
  for(const [x,y,w,h] of [[9,4,14,1],[6,6,6,1],[4,9,1,7],[20,5,5,1]])r(x,y,w,h,tones[1]);
  for(const [x,y,w,h] of [[10,6,12,19],[7,8,18,14],[6,10,20,10]])r(x,y,w,h,tones[3]);
  const glyphs={
   guard:['.#######.','##.....##','#..###..#','#...#...#','#...#...#','.#..#..#.','..#...#..','...###...','....#....'],
   bomb:['.....##..','....#..#.','...###...','...##....','..#####..','.#######.','###..####','###.#####','.#######.','..#####..'],
   bow:['.....####','....###.#','...###.#.','..###.#..','.###.#...','..#.#....','...#.....','..#......','.#.......','#........'],
   spear:['......###','.....####','....###.#','....##...','..#.#....','...#.....','..#.#....','.#.......','#........']
  };
  const glyph=glyphs[node.kind]||glyphs.guard,baseX=11,baseY=9;
  for(let y=0;y<glyph.length;y++)for(let x=0;x<glyph[y].length;x++)if(glyph[y][x]==='#')r(baseX+x,baseY+y,1,1,tones[2]);
  for(let i=0;i<=rank;i++)r(15-rank*2+i*4,24,2,2,tones[2]);
  return c;
 }
 const keys=Object.keys(roles);
 function render(container,options){
  const old=screens.get(container)||{};
  const learned=new Set(options.learned||[]),points=Math.max(0,Number(options.points)||0);
  const nodes=options.nodes||[],byId=new Map(nodes.map(n=>[n.id,n]));
  const roster=new Set(options.roster||keys);
  const spent=nodes.reduce((sum,n)=>sum+(learned.has(n.id)?n.cost:0),0);
  const kinds=keys.filter(k=>nodes.some(n=>n.kind===k));
  if(!kinds.length){container.replaceChildren();return}
  const cache=Object.assign({},old.selections);
  let kind=kinds.includes(old.kind)?old.kind:kinds[0];
  const activeKey=container.contains(document.activeElement)?document.activeElement?.dataset.mtFocus:null;
  const screen={kind,selections:cache};screens.set(container,screen);
  const wrap=el('div','mt-wrap'),heading=el('header','mt-header');
  const back=btn('mt-back');back.dataset.mtFocus='back';back.setAttribute('aria-label','返回战役地图');back.append(window.MossUI.icon('arrowLeft',22),el('span',null,'地图'));back.onclick=options.onBack;
  const title=el('h2','mt-heading');title.append(window.MossUI.icon('banner',30),document.createTextNode('军旗训练'));
  const purse=el('div','mt-purse');purse.setAttribute('aria-label','可用训练点 '+points);
  const balance=el('span','mt-balance');balance.append(document.createTextNode('可用 '),el('b',null,String(points)),document.createTextNode(' 点'));
  purse.append(balance,el('small',null,'通关累计 '+(points+spent)+' 点'));
  heading.append(back,title,purse);
  const tabs=el('nav','mt-tabs');tabs.setAttribute('aria-label','选择训练兵种');
  const yardView=el('section','mt-yard'),tree=el('div','mt-tree'),detail=el('section','mt-detail');
  tree.setAttribute('role','group');tree.setAttribute('aria-label','训练阶位');
  detail.setAttribute('aria-label','所选训练详情');
  const reset=btn('mt-reset');
  reset.dataset.mtFocus='reset';reset.disabled=spent===0;
  reset.setAttribute('aria-label','一键重置全部训练，返还 '+spent+' 点');
  reset.append(el('b',null,'一键重置'),el('span',null,'返还 '+spent+' 点'));
  reset.onclick=()=>options.onReset();
  const buttons=new Map();
  function showNode(n,focus=false){
   cache[kind]=n.id;
   for(const [key,b] of buttons)b.setAttribute('aria-pressed',String(key===n.id));
   const owned=roster.has(n.kind),state=stateOf(n,learned,points),parent=byId.get(n.requires);
   const info=el('div','mt-info');info.setAttribute('aria-live','polite');info.setAttribute('aria-atomic','true');
   const headline=el('div','mt-detail-title');headline.append(el('h3',null,n.name),el('span',null,roles[kind].name+' · '+ranks[nodes.filter(x=>x.kind===kind).indexOf(n)]));
   info.append(headline,el('p',null,n.text));
   const footer=el('div','mt-foot'),action=btn('mt-action');
   action.disabled=!owned||state!=='available';
   if(!owned)action.textContent=kind==='bow'?'第三关首胜后入队':'前两关首胜可招募';
   else if(state==='learned')action.textContent='已学会';
   else if(state==='blocked')action.textContent='先学「'+parent.name+'」';
   else if(state==='empty')action.textContent='还差 '+(n.cost-points)+' 点';
   else {
    action.textContent='学习 · '+n.cost+' 点';
    action.onclick=()=>options.onLearn(n.id);
   }
   action.dataset.mtFocus='action';footer.append(reset,action);detail.replaceChildren(info,footer);
   if(focus)buttons.get(n.id).focus({preventScroll:true});
  }
  const tabsByKind=new Map();
  function showKind(next,focus=false){
   kind=next;screen.kind=kind;wrap.dataset.kind=kind;
   const role=roles[kind],branch=nodes.filter(n=>n.kind===kind);
   let selected=branch.find(n=>n.id===cache[kind])||branch.find(n=>!learned.has(n.id))||branch[branch.length-1];
   for(const [key,b] of tabsByKind)b.setAttribute('aria-pressed',String(key===kind));
   const titleBlock=el('div','mt-yard-title');
   titleBlock.append(el('h3',null,role.title),el('p',null,role.job));
   yardView.replaceChildren(yard(kind,options.portrait),titleBlock);
   const branches=el('div','mt-steps');
   buttons.clear();
   branch.forEach((n,i)=>{
    const state=roster.has(kind)?stateOf(n,learned,points):'blocked';
    const control=btn('mt-node');
    control.dataset.mtFocus='node-'+n.id;control.dataset.state=state;
    control.setAttribute('aria-label',role.name+'，'+ranks[i]+'，'+n.name+'，'+n.cost+' 点，'+statusText[state]);
    const rim=el('span','mt-rim');rim.append(seal(n,i,state));
    const label=el('span','mt-node-label',n.name),cost=el('span','mt-small',n.cost+' 点 · '+statusText[state]);
    control.append(rim,label,cost);
    control.onclick=()=>showNode(n);
    control.onkeydown=e=>{
     const dx=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
     if(!dx)return;e.preventDefault();showNode(branch[(i+dx+branch.length)%branch.length],true)
    };
    buttons.set(n.id,control);branches.append(control);
   });
   tree.replaceChildren(branches);showNode(selected);
   if(focus)tabsByKind.get(kind).focus({preventScroll:true});
  }
  for(const [i,k] of kinds.entries()){
   const b=btn('mt-tab');
   b.dataset.mtFocus='tab-'+k;b.dataset.kind=k;b.dataset.locked=String(!roster.has(k));b.setAttribute('aria-label',roles[k].name+'训练'+(roster.has(k)?'':'，未入队'));
   const portrait=options.portrait(k);if(portrait)b.append(portrait);
   b.append(el('strong',null,roles[k].name));b.onclick=()=>showKind(k);
   b.onkeydown=e=>{const delta=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;if(delta){e.preventDefault();showKind(kinds[(i+delta+kinds.length)%kinds.length],true)}};
   tabs.append(b);tabsByKind.set(k,b);
  }
  wrap.append(heading,tabs,yardView,tree,detail);showKind(kind);container.replaceChildren(wrap);
  if(activeKey){
   let target=Array.from(wrap.querySelectorAll('[data-mt-focus]')).find(e=>e.dataset.mtFocus===activeKey);
   if(target?.disabled)target=buttons.get(cache[kind]);
   target?.focus({preventScroll:true});
  }
 }
 window.MossTraining=Object.freeze({render});
})();
