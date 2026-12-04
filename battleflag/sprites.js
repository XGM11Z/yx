/* Painted, layered pixel sprites. All coordinates are native pixels, anchored at the feet. */
(() => {
  'use strict';
  const base = {
    k:'#181c2b', d:'#343344', v:'#535066', p:'#767284',
    i:'#293746', j:'#465768', s:'#748a91', m:'#acbfb3', l:'#e3e3bf',
    u:'#70494b', t:'#ae7361', n:'#d89f79', f:'#f2c99a',
    b:'#674354', c:'#97624d', o:'#bb7941', g:'#d99e4a', y:'#f4c968', h:'#fff0af',
    a:'#203d42', e:'#2d625d', q:'#448677', r:'#69ac8b', w:'#a1d4a0',
    R:'#6a3444', S:'#9d4754', T:'#c96361', U:'#ef9972',
    X:'#fbdda0', W:'#f2e7cb', E:'#ffdc8a',
    K:'#312834', B:'#513c45', C:'#825343', O:'#aa704a'
  };
  const sprites = new Map();
  function mask(id, value) {
    const rows = value.trim().split(/\s+/);
    const runs = [];
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length;) {
        const c = row[x];
        let end=x+1;
        while (row[end]===c) end++;
        if (c!=='.') runs.push([c,x,y,end-x]);
        x=end;
      }
    });
    sprites.set(id,runs);
  }

  mask('mail',`
    ....kkkkkk....
    ..kkjmmssjkk..
    .ksmlmsmsjsjk.
    .ksmssmsjjjjk.
    .kjqrrqqqjjik.
    ..kqrrqqqeik..
    ..kqrrqqeeik..
    ..kkcygcocik..
    ..kqrrqqqeik..
    ..krrrqkqejk..
    ..kqrek.kkk...
    ...kkk........
  `);
  mask('guardHead',`
    ......kkkk....
    ....kkewwyk...
    ...kqwwwrqk...
    .kkkkrqqek....
    .kqrrrkek.....
    ..krrrekk.....
    ...kkkkkkkk...
    ..kjsmllmsjk..
    .ksmllmmsmsjk.
    .kmlmmssmsjsk.
    kjsmmmsjjjjjk.
    ksgyyygggocjk.
    .kkftnnkkisjk.
    ..kntukkjskkk.
    ...kuutjsk....
    ....kkkkk.....
  `);
  mask('bowTorso',`
    ...kkkkkk....
    ..kerwrqqkk..
    .kqwwrqqeqqk.
    kqrwrqqecqek.
    kqrrqqecoqek.
    .kqrrqcoqek..
    ..kqecoqeek..
    ..kkgocceek..
    .kqgcqrrqek..
    kqrrqekqekk..
    kqrekk.kak...
    .kek....k....
    ..k..........
  `);
  mask('bowHead',`
    .......kkk....
    .....kkwrqk...
    ...kkrrrqqk...
    ..kqwwrrqek...
    .kqwwrrqqeak..
    kqwrrqqqeqqk..
    kqrrqqqqeeak..
    .kkgggygoqek..
    ..kftnukkqqk..
    ..knuutkqek...
    ...kuttkekk...
    ....kkkeak....
    ......kkk.....
  `);
  mask('potBody',`
    ....kkkkkk....
    ..kkuuottckk..
    .kuooogyygokk.
    kcoooogygjjsk.
    kcooggogjsmjk.
    .koccoojsgjlk.
    ..kccgjnfsjsk.
    ..kbyghhyssjk.
    ..kggogggcck..
    ..kccgoccoobk.
    ..kocckkccck..
    ...kkk..kkk...
  `);
  mask('potHead',`
    .......kuk....
    ......kuuck...
    ....kkkkock...
    ...koooggck...
    ..koggyyggok..
    .kogyooogook..
    kccooggocccck.
    .kkghhgyyggok.
    ..kffntttuck..
    ..kfnknukjck..
    ..knnuttjbk...
    ...kubbcbbk...
    ....kkkkkk....
  `);
  mask('lancerBody',`
    ...kkkkkkk...
    .kkjmllmsjkk.
    kjsmmllmssjsk
    kjsjjmssjjisk
    .kTTlssjjjikk
    .kTTTssjjjik.
    ..kUTTsssjik.
    ..kgygocooik.
    ..kSTTsjjsik.
    .kSTTkksjkk..
    .kTSk..kk....
    ..kk.........
  `);
  mask('lancerHead',`
    ....kkkkkk....
    ..kkTTUUUTkk..
    .kSTUUTTTSkk..
    kSSTTSSSk.....
    .kSSkkkgk.....
    ..kk.kssskk...
    ....kslmmsskk.
    ...ksllmssjsjk
    ..ksmmssjjjsjk
    ..kyyyygggoojk
    ...kfnnukjsjkk
    ...knttksjkk..
    ....kuujsk....
    .....kkkk.....
  `);
  mask('raiderBody',`
    ...kkkkkkk...
    .kkSSUTScbkk.
    kSSSTUTTccjbk
    kSSTTTTScjsjk
    .kTTTSScjsjk.
    .kTTSScjsjbk.
    ..kScjsjbbk..
    ..kgogygock..
    ..kSTTcccbk..
    ..kTSkkccbk..
    ..kSk..kkk...
    ...k.........
  `);
  // The footman wears a knotted linen hood and a short wrapped jerkin.
  mask('scoutHead',`
    ....kkkkk....
    ..kkTTUUTk...
    .kSTUUUTTSkk.
    kSSTTSSSTSTTk
    kTUUUUTTTkSTk
    .kcbnntubk.Sk
    .kfnknkuk..kk
    ..knttnuk....
    ..kSSTSSk....
    ...kSSSk.....
    ....kkk......
  `);
  mask('scoutBody',`
    ...kkkkk.....
    ..kSUTTSkk...
    .kTTUTSScck..
    kSTTnngccSbk.
    kSTTngcSSSbk.
    .kTTgcSSSTbk.
    ..kocSSTTbk..
    ..kcgoygock..
    ..kTScccbbk..
    .kTSSk.kcck..
    .kSSk...kk...
    ..kk.........
  `);
  // Closed plate visor and wide, overlapping shoulder lames survive disarming.
  mask('ironHead',`
    ......kkkkkk......
    ....kkjsssjjkk....
    ...kjssmmsjsjjk...
    ..kjssmmsjjjsjik..
    ..kjmmsjjjjsjjik..
    .kjmsssjjjjssjjik.
    kjmllllmssssssjikk
    ksjiiiikkkkkkiijsk
    .kjkUgkkiiikgUkik.
    .kjsjjkiijjjsjsjk.
    ..kjssjjijsjsjik..
    ...kjmsjisssjjk...
    ....kjjjsjjjik....
    .....kjjsjjik.....
    ......kkkkk.......
  `);
  mask('ironBody',`
    ...kkkkk.kkkkk....
    .kkjmmskkssmsjkk..
    kjsmmssjjsmmssjjk.
    kjsmmssjssmsssjjik
    kjsjjjsmsssjjsjjik
    .kjjkkmssjjjkiikk.
    ..kSRjjsjjjjSRk...
    ..kTTSjmssjSSSk...
    ...kTSjssjjSTk....
    ...kboggoggbck....
    ...kSSTTccjjjk....
    ..kSTTTScjssjik...
    ..kTSSSkkjssjjk...
    ...kkSk..kkjjk....
    ....kk....kkk.....
  `);
  mask('flagHead',`
    ......kWk....
    ......klk....
    ....kkgogkk..
    ...kggyyygok.
    ...kyyllmsjk.
    ..kyslllmssk.
    ..kjmmmmssjk.
    ..kggyyyygok.
    ...kknfntnuk.
    ...kEtkukEuk.
    ....kntntuk..
    ....kWtuWuk..
    .....kbubk...
    ......kkk....
  `);
  mask('towerShield',`
    .....kkkkkk...
    ...kklllyygkk.
    .kkssyygggook.
    kjsmloqeeegok.
    ksmlyqrrqegck.
    ksmgyrrwqegck.
    ksmgyqhhrqgck.
    ksmgyryhyrgck.
    ksmgyqqyrqgck.
    kjslyqrrqegck.
    .ksmlyqqqegok.
    ..ksmlyqqgok..
    ...kjslyyok...
    ....kjmggk....
    .....kjsk.....
    ......kk......
  `);
  // Broad tower shield: flat rolled rim, rivets and a rust-red diagonal.
  // The loose piece uses these exact pixels as the shield carried in battle.
  mask('ironShield',`
    .kkkkkkkkkkkkkkk.
    ksmllllllllllmssk
    kmlmssssssssmlsjk
    ksmjjjssjjjTUSsmk
    ksjijjsjjjTUSjssk
    ksjsjjsjjTUSjjjsk
    ksjjsjsjTUSjjjjsk
    ksjjsjsTUSjjijjsk
    ksjjsjTUSjjjijjsk
    ksjjsTUSjjjjijjsk
    ksjmTUSsjjjjijjsk
    ksjTUSssjjjjijjsk
    ksTUSjssjjjjijjsk
    ksUSjjssjjjjsjjsk
    ksmjjssjjjjssjmsk
    kjmsssssjjsssmmjk
    .kjmmssssssmmsjk.
    ..kjmmssssmmsjk..
    ...kkkkkkkkkkk...
  `);
  mask('grenade',`
    ....ko...
    ...kXUk..
    ..kgyk...
    ..kssjk..
    .kjllsjk.
    kjsmgTjsk
    ksmgUTSjk
    ksogTTSjk
    kjsscjssk
    .kjsjsjk.
    ..kkkkk..
  `);
  mask('quiver',`
    .k.k.kk..
    kskkslk..
    .koksok..
    ..kocok..
    ..kcckk..
    ..kgogk..
    ..kbcck..
    ...kccbk.
    ...kbcbk.
    ....kbck.
    .....kk..
  `);
  mask('packbeast',`
    ..........kkkkkkkk..............
    .......kkkuuccoccoookk...........
    .....kkuuucogggooooccooookk......
    ...kkuttccoogyggoocccooocock....
    ..kuuttcuccogygooccccocoocoock...
    .kBtttuRbkkkgyggggoccccuuuubk...
    .kBtuuRSSSTTTTTSSTTSSccuuttbk...
    kBbtuRSTSgygSTTTSgygTSccutttuk..
    kBbuRRSTTSgSSTTTSgTTSccbtttttk..
    kBbbRSSSkSSSSTTTSSTSSccbttttubk.
    .kbbRSSkSSTSUUSSSSSkSccuutttuuk.
    .kBbuukkgbkSSSSSSkkgbkcuutttuuk.
    ..kBuutukkcoyyggcockcuuuttuuubk.
    ...kBuuubbbbccooccbbbtuuuuubkk..
    ....kkbubbbbbbbbbbbbbbbbubbk....
    ......kkkkkkkkkkkkkkkkkkkkk.....
  `);
  mask('beastHead',`
    ...k....kkkkk.....kk....
    ..kWk..kntttuk...klk....
    ..kWlkkntutttuk.klmk....
    ...klmkuuuuutukkmmk.....
    ....kjkuuutttukkjk......
    ....kBuuuttttukkkk......
    ...kBuuuuntnutttubk.....
    ..kBuukkukkkukuttubk....
    .kBuukEkkukEkkttubk.....
    .kBbuuttutuuttutubk.....
    ..kBuuuuccuucttubk......
    ...kWkucoccookuWk.......
    ...klWkoccccokWlk.......
    ....klWkbbbkkWlk........
    .....kkBbbbbkkk.........
    ........kkkk............
  `);
  mask('houndTorso',`
    .....................kk....
    .......kk..........kkpk....
    .....kkvpk.......kkppk.....
    ...kkvpppkkkkkkkkpjvk......
    ..kvpsppsppvvvvvvjjk.......
    .kvpssppspppsppjjvjk.......
    kjppjspppppsppjvjjk........
    .kjjvvppjppjvjvjjk.........
    ..kjjvvjjjjvkjuuk..........
    ...kkjjjkkkk.kkuk..........
    .....kkk..................
  `);
  mask('houndHead',`
    .kk......kk...
    .kpk....kvk...
    .kspk..kvpk...
    ..ksskkvppk...
    ..kpmspppvk...
    .kjppsppsppk..
    kjupjppjpjvk..
    kuEkkpjEkvk...
    kuutjjvjvk....
    .knttttuk.....
    kkknttukk.....
    .kWkWukk......
    ..kkkk........
  `);

  mask('gliderChest',`
    ...kkkkk...
    ..kSTTUUk..
    .kTSUTUUSk.
    kSSTXnyTSRk
    kSSTnnyySRk
    .kSTuncTSk.
    .kRScogSRk.
    ..kSSRRSkk.
    ...kRRSk...
    ....kkk....
  `);
  mask('gliderHead',`
    kkk.........kkk
    kTUkk..k...kUk.
    .kSUTkkyk.kTSk.
    .kTSkUgUTkTSk..
    ..kSkUTUUTSkk..
    ...kTSUTTTTk...
    ..kSTTUUTSSSk..
    ..kTkkUTkkuSk..
    ..kXEkkkXEkSk..
    ...knTuTnnuk...
    ...kWTcogWk....
    ....kWkuWk.....
    .....kkkk......
  `);
  const raiderPalette={...base,V:'#bb8574',N:'#dfa38a'};
  const pyrePalette={...base,j:'#414156',s:'#656678',m:'#a0a9a0',l:'#d8ddbd'};
  const lancerPalette={...base,i:'#293747',j:'#3b4d65',s:'#6e8aa3',m:'#a8c6c6',l:'#e6ead1'};
  const ironPalette={...base,i:'#23303f',j:'#3c5064',s:'#607d8e',m:'#a2bbc0',l:'#d8e3d3',
    R:'#573b42',S:'#884744',T:'#b65c4b',U:'#efaf73'};
  // Loose shields stay on the pixel grid during a tumble. The same flat
  // sprite supplies each orientation, including the frame held by the enemy.
  const shieldFrames=new Map();
  function shieldFrame(angle){
    const steps=32, turn=Math.round(angle/(2*Math.PI)*steps);
    const key=(turn%steps+steps)%steps;
    if(shieldFrames.has(key))return shieldFrames.get(key);
    const cs=Math.cos(key*2*Math.PI/steps),sn=Math.sin(key*2*Math.PI/steps);
    const source=Array.from({length:19},()=>Array(17).fill(null));
    for(const [color,x,y,n] of sprites.get('ironShield'))source[y].fill(color,x,x+n);
    const runs=[];
    for(let y=-13;y<=13;y++){
      let rowStart=-14,last=null;
      for(let x=-13;x<=14;x++){
        const sx=Math.round(x*cs+y*sn)+8,sy=Math.round(-x*sn+y*cs)+9;
        const color=x<14?source[sy]?.[sx]:null;
        if(color!==last){
          if(last)runs.push([last,rowStart,y,x-rowStart]);
          rowStart=x;last=color;
        }
      }
    }
    shieldFrames.set(key,runs);
    return runs;
  }
  function drawShield(ctx,x,y,{angle=0,scale=1}={}){
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(scale,scale);
    if(!angle)tile(ctx,'ironShield',-8,-9,ironPalette);
    else for(const [color,dx,dy,width] of shieldFrame(angle))dot(ctx,dx,dy,ironPalette[color],width);
    ctx.restore();
  }
  function tile(ctx, image, x, y, pal=base) {
    const runs=sprites.get(image);
    for(const [color,dx,dy,length] of runs){
      ctx.fillStyle=pal[color]||'#ff00ff';
      ctx.fillRect(x+dx,y+dy,length,1);
    }
  }
  function dot(ctx,x,y,color,w=1,h=1) {
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function line(ctx, x0, y0, x1, y1, color, size=1) {
    x0=Math.round(x0);x1=Math.round(x1);y0=Math.round(y0);y1=Math.round(y1);
    const dx=Math.abs(x1-x0), dy=-Math.abs(y1-y0);
    const sx=x0<x1?1:-1, sy=y0<y1?1:-1;
    let err=dx+dy;
    ctx.fillStyle=color;
    for(;;){
      ctx.fillRect(x0,y0,size,size);
      if(x0===x1&&y0===y1)break;
      const twice=2*err;
      if(twice>=dy){err+=dy;x0+=sx;}
      if(twice<=dx){err+=dx;y0+=sy;}
    }
  }
  function limb(ctx, ax,ay,bx,by,cx,cy, light, shade, hand) {
    line(ctx,ax,ay,bx,by,base.k,4);line(ctx,bx,by,cx,cy,base.k,3);
    line(ctx,ax+1,ay,bx+1,by,light,2);
    line(ctx,bx+1,by+1,cx+1,cy+1,shade);
    dot(ctx,cx,cy,hand,2,2);
  }
  // Paired silhouettes painted at the board's native resolution. Both shoes
  // point toward the same three-quarter heading; the far heel sits upstage.
  mask('feetRest', `
    ...kkkkkkk..
    ..kFPssvvk..
    ..kFPpsvvk..
    ..kPPpsvbk..
    ..kPPpsbbk..
    ..kPpksvbk..
    ..kAqkkvqk..
    ..kqJk.bJk..
    ..kqJkkvJk..
    ..kJtkkvrk..
    ..kltk.kkk..
    .ktttk......
    .kkkk.......
  `);
  mask('feetSet', `
    ............
    ...kkkkkkk..
    ..kFPPsvvk..
    ..kFFPsvvk..
    ..kPPpsvbk..
    .kPPpksbbk..
    .kAqJksvqk..
    ..kqJkkbJk..
    ..kqJk.vJk..
    ..kJtkkvrk..
    ..kltk.kkk..
    .ktttk......
    .kkkk.......
  `);
  mask('feetRiseNear', `
    ...kkkkkkk..
    ..kFPpsvvk..
    ..kFPpsvvk..
    ..kPPpsvbk..
    ..kPPksvbk..
    ...kAqkvbk..
    ...kqJkvqk..
    ....kJkbJk..
    ...kttkvJk..
    ...kkkkvJk..
    ......kvrk..
    .....kvrrk..
    .....kkkk...
  `);
  mask('feetRiseFar', `
    ...kkkkkkk..
    ..kFPssvvk..
    ..kFPpsvvk..
    ..kPPpsvbk..
    ..kPPpsvqk..
    ..kPpkbJk...
    ..kAqkvJk...
    ..kqJkrvk...
    ..kqJkkkk...
    ..kJtk......
    ..kltk......
    .ktttk......
    .kkkk.......
  `);
  mask('feetPress', `
    ............
    ...kkkkkkk..
    ..kFPPsvvk..
    ..kFPPsvvk..
    ..kPPpsvbk..
    ..kPpksvvk..
    .kAqJksvqk..
    ..kqJk.bJk..
    ..kqJk.bJk..
    ..kJtkkvrk..
    ..kltk.kkk..
    .ktttk......
    .kkkk.......
  `);
  // p/b are the near/far trouser shadows. A single cuff and toe highlight
  // carry the material at this scale. The poses share one footprint.
  function outfit(trouser,fold,shade,cuff,gaiter,leather) {
    return {k:base.k,F:fold,P:trouser,p:shade,s:base.d,v:shade,b:base.d,
      A:cuff,q:gaiter,J:shade,t:leather,l:cuff,r:gaiter};
  }
  const footPaint={
    guard:outfit('#637772','#86978a','#40505a','#b0c1b4','#74898a','#70584b'),
    spear:outfit('#635d73','#887f93','#455569','#b1c9ca','#7993a1','#765b4a'),
    bow:outfit('#6a755a','#96916c','#4f554d','#b39767','#80724f','#796044'),
    bomb:outfit('#8a6854','#aa8d6a','#634e47','#cd9e69','#957657','#865e45'),
    foot:outfit('#765666','#9f7979','#554650','#b28c77','#88695e','#745346'),
    flag:outfit('#775c68','#a68475','#574c5b','#d7af72','#8c7265','#78584d'),
    buckler:outfit('#695d6b','#887e8b','#48505b','#aaa99d','#7c8585','#776152')
  };
  function legBand(ctx,x,y,width,fill,edge,near) {
    const left=Math.round(x-width/2);
    dot(ctx,left,y,base.k,width);
    if(width>2)dot(ctx,left+1,y,fill,width-2);
    if(near && edge && width>=4)dot(ctx,left+1,y,edge);
  }
  function legsAndWeight(ctx,type,opt) {
    const {action,phase,time}=opt;
    if(type==='spear'){
      tile(ctx,'feetRest',-5,-12,footPaint.spear);
      return [0,opt.thrustPose?0:-1];
    }
    let pose='feetRest',shiftX=0,shiftY=-1;
    if(action==='walk'){
      const step=Math.sin(time*(type==='buckler'?9.5:type==='flag'?10:12));
      if(step>.38)pose='feetRiseNear';
      else if(step<-.38)pose='feetRiseFar';
      shiftY-=Math.abs(step)>.76?1:0;
    }else if(action==='block'||action==='push'){
      pose='feetSet';shiftY=0;
      if(action==='push' && crush(phase)>.5){pose='feetPress';shiftX=-1;}
    }else if(action==='attack'){
      const drive=motion(phase);
      if(type==='bow'){pose='feetSet';shiftY=0;}
      else if(drive<-.25){pose='feetSet';shiftY=0;}
      else if(drive>.25){pose='feetPress';shiftY=0;shiftX=-1;}
    }else if(action==='hurt'){
      pose='feetSet';shiftY=0;shiftX=crush(phase)>.6?1:0;
    }else if(action==='signal'){pose='feetRiseFar';}
    else if(Math.sin(time*3.3)>.65)shiftY=-2;
    tile(ctx,pose,-5,-12,footPaint[type]);
    return [shiftX,shiftY];
  }
  function shadow(ctx,w){
    ctx.save();ctx.globalAlpha*=.28;
    dot(ctx,-w+2,-1,'#132b29',(w-2)*2,3);
    dot(ctx,-w,0,'#132b29',w*2,1);ctx.restore();
  }
  function spear(ctx,hx,hy,reach) {
    const tx=hx+5, ty=hy-reach, bx=hx-3, by=hy+8;
    line(ctx,bx,by,tx,ty+4,base.k,3);
    line(ctx,bx+1,by,tx+1,ty+4,base.g);
    line(ctx,tx,ty+6,tx-1,ty+9,base.S,2);
    line(ctx,tx-1,ty+7,tx+3,ty+10,base.T);
    const blade = [
      [2,0,1],[1,1,2],[1,2,3],[0,3,4],[-1,4,5],[-1,5,4],[0,6,2]
    ];
    for(const [x,y,w] of blade)dot(ctx,tx+x,ty+y,base.k,w);
    line(ctx,tx+2,ty+1,tx,ty+5,base.l);
    line(ctx,tx+2,ty+3,tx+1,ty+5,base.s);
  }
  function banner(ctx,x,y,time,wave) {
    dot(ctx,x,y-1,base.k,3,33);
    dot(ctx,x+1,y,base.g,1,31);
    line(ctx,x+1,y-4,x,y-2,base.k,2);
    dot(ctx,x+1,y-3,base.h);
    const lift=Math.sin(time*5);
    for(let i=0;i<14;i++){
      const bend=Math.round(Math.sin(time*5+i*.38)*(wave?1.8:1));
      const tail=i>10?Math.floor((i-10)*.9):0;
      const sy=y+1+bend, ht=(i<2?11:12)-tail+(i===11?2:0);
      dot(ctx,x+2+i,sy,base.k,1,ht);
      dot(ctx,x+2+i,sy+1,lift>.55&&i>8?base.T:base.S,1,ht-3);
      dot(ctx,x+2+i,sy+2,base.T,1,2);
      dot(ctx,x+2+i,sy+ht-3,base.g,1,1);
      const rune=[0,0,1,2,3,4,3,2,1][i-2];
      if(rune>0)dot(ctx,x+2+i,sy+3+Math.abs(3-rune),base.y,1,rune>2?4:2);
    }
  }
  function bowWeapon(ctx, hx,hy,draw) {
    const pull=Math.round(draw*4);
    const pts=[[hx-3,hy-8],[hx-6,hy-7],[hx-8,hy-4],[hx-8,hy],[hx-7,hy+4],[hx-4,hy+7],[hx,hy+8]];
    for(let i=1;i<pts.length;i++)line(ctx,...pts[i-1],...pts[i],base.k,3);
    for(let i=1;i<pts.length;i++)line(ctx,pts[i-1][0]+1,pts[i-1][1],pts[i][0]+1,pts[i][1],i<4?base.y:base.o);
    line(ctx,hx-2,hy-7,hx+pull,hy,base.m);
    line(ctx,hx+pull,hy,hx,hy+8,base.s);
    dot(ctx,hx-7,hy,base.g,2,3);
    if(draw>.06){
      line(ctx,hx+pull+2,hy+2,hx-10,hy-6,base.y);
      dot(ctx,hx-12,hy-7,base.l,3);
      dot(ctx,hx+pull+1,hy+2,base.w,2);
    }
  }
  const motion=p=>p<.30?-p/.30:p<.54?-1+2*(p-.30)/.24:Math.max(0,1-(p-.54)/.46);
  const crush=p=>Math.max(0,Math.sin(p*Math.PI));
  function spearArm(ctx,sx,sy,hx,hy,bendSide,near,drive) {
    const vx=hx-sx,vy=hy-sy, distance=Math.max(1,Math.hypot(vx,vy));
    const px=-vy/distance,py=vx/distance;
    // Keep an elbow below a near-horizontal forearm. For vertical strokes
    // it folds to the outside of its shoulder instead of across the face.
    const sign=Math.abs(py)>.45?Math.sign(py):bendSide*(px<0?-1:1);
    const bend=Math.max(.55,Math.min(3.9,6.1-distance*.32))*(1-drive*.48);
    const ex=Math.round(sx+vx*.49+px*bend*sign);
    const ey=Math.round(sy+vy*.49+py*bend*sign);
    line(ctx,sx-1,sy-1,ex-1,ey-1,base.k,3);
    line(ctx,ex-1,ey-1,hx-1,hy-1,base.k,3);
    line(ctx,sx,sy,ex,ey,near?lancerPalette.m:lancerPalette.s,2);
    line(ctx,ex,ey,hx,hy,near?lancerPalette.s:lancerPalette.j,2);
  }
  function lancerThrust(ctx,pose) {
    const vx=Number.isFinite(pose.dx)?pose.dx:0,vy=Number.isFinite(pose.dy)?pose.dy:-1;
    const length=Math.hypot(vx,vy),ux=length?vx/length:0,uy=length?vy/length:-1;
    const drive=Math.max(0,Math.min(1,pose.drive||0));
    const handX=Number.isFinite(pose.handX)?pose.handX:5;
    const handY=Number.isFinite(pose.handY)?pose.handY:-14;
    const extension=(handX-5)*ux+(handY+14)*uy;
    const load=Math.max(-1.3,Math.min(2.5,extension*.36));
    const shoulderX=Math.round(ux*load),shoulderY=Math.round(uy*load+drive);
    // Belt stays over the planted hips. Only collars and shoulder plates
    // receive the full lean. A dipped helmet completes the compression.
    for(const [color,x,y,width] of sprites.get('lancerBody')){
      const upper=Math.max(0,(9-y)/9);
      dot(ctx,-6+x+Math.round(shoulderX*upper),-19+y,lancerPalette[color],width);
    }
    tile(ctx,'lancerHead',-7+shoulderX,-31+shoulderY,lancerPalette);
    const frontX=handX+ux*(6-drive), frontY=handY+uy*(6-drive);
    const frontSide=ux<-.48?-1:1;
    spearArm(ctx,shoulderX-2*frontSide,-17+shoulderY,
      handX,handY,-frontSide,false,drive);
    spearArm(ctx,shoulderX+3*frontSide,-17+shoulderY,
      frontX,frontY,frontSide,true,drive);
    if(typeof pose.paintWeapon==='function'){
      ctx.save();
      try{pose.paintWeapon(ctx,handX,handY);}finally{ctx.restore();}
    }
    dot(ctx,handX-1,handY-1,lancerPalette.j,3,3);
    dot(ctx,handX-1,handY,base.n,3);
    dot(ctx,frontX-1,frontY-1,lancerPalette.j,3,3);
    dot(ctx,frontX-1,frontY,base.f,3);
  }
  const oakProfiles=new Map();
  function oakPlate(ctx,x,y,width,tilt,pressure){
    // Shift entire rows together so the brass trim, wood, and leaf remain
    // one rigid surface. Only the projected width/tilt changes between poses.
    const key=width+','+tilt;
    let profile=oakProfiles.get(key);
    if(!profile){
      const rows=Array.from({length:16},()=>[Infinity,-Infinity]);
      const runs=[];
      for(const [color,col,row,n] of sprites.get('towerShield')){
        const cant=(7.5-row)*tilt/15;
        const left=Math.round((col-6.5)*width/14+cant);
        const right=Math.round((col+n-6.5)*width/14+cant);
        if(right<=left)continue;
        runs.push([color,left,row-8,right-left]);
        rows[row][0]=Math.min(rows[row][0],left);
        rows[row][1]=Math.max(rows[row][1],right);
      }
      profile={rows,runs};oakProfiles.set(key,profile);
    }
    const cx=Math.round(x),cy=Math.round(y);
    // Warm oak thickness visible beside the painted face.
    profile.rows.forEach(([left,right],row)=>{
      if(right>left)dot(ctx,cx+left+1,cy+row-7,base.b,right-left);
    });
    for(const [color,dx,dy,w] of profile.runs){
      let paint=base[color];
      if(pressure>.68&&(color==='s'||color==='m')&&dy<0)paint=base.l;
      dot(ctx,cx+dx,cy+dy,paint,w);
    }
  }
  function guardForearm(ctx,sx,sy,hx,hy,bend,near,force){
    const vx=hx-sx,vy=hy-sy,dist=Math.max(1,Math.hypot(vx,vy));
    const elbowRoom=(1-force*.66)*Math.max(1,4.8-dist*.19);
    const ex=Math.round((sx+hx)/2-vy/dist*elbowRoom*bend);
    const ey=Math.round((sy+hy)/2+vx/dist*elbowRoom*bend);
    line(ctx,sx-1,sy-1,ex-1,ey-1,base.k,4);
    line(ctx,ex-1,ey-1,hx-1,hy-1,base.k,3);
    line(ctx,sx,sy,ex,ey,near?base.s:base.j,2);
    line(ctx,ex,ey,hx,hy,near?base.m:base.s,2);
    dot(ctx,hx-1,hy-1,base.c,3,3);
    dot(ctx,hx,hy,near?base.f:base.n,2);
  }
  function guardActor(ctx,opt){
    const bash=opt.bashPose,push=opt.action==='push',brace=opt.action==='block';
    const moving=!!bash||push||opt.action==='attack';
    const t=Number.isFinite(bash?.phase)?bash.phase:opt.phase;
    const rawX=Number.isFinite(bash?.dx)?bash.dx:-.18,rawY=Number.isFinite(bash?.dy)?bash.dy:-1;
    const norm=Math.hypot(rawX,rawY),ux=norm?rawX/norm:0,uy=norm?rawY/norm:-1;
    const drive=moving?Math.max(-1,Math.min(1,Number.isFinite(bash?.drive)?bash.drive:motion(t))):0;
    const wind=Math.max(0,-drive),extension=Math.max(0,drive);
    const working=moving||brace;
    const lift=push||brace?1:0;
    const reach=drive<0?drive*4:drive*(push?12:10);
    const plateX=Number.isFinite(bash?.strikeX)?bash.strikeX:-5+2*lift+ux*reach;
    const impact=Math.round((opt.recoil||0)*2);
    const plateY=(Number.isFinite(bash?.strikeY)?bash.strikeY:-12-5*lift+uy*reach)+impact;
    // The feet and waist stay planted. Wind-up loads the far shoulder;
    // contact carries the upper mail, cheeks and both elbows into the blow.
    tile(ctx,'feetRest',-5,-12,footPaint.guard);
    const force=extension*(push?4:3.3)-wind*2.4;
    const shoulderX=Math.round(ux*force+(brace?1:0));
    const shoulderY=Math.round(uy*force*.65+wind*1.6+(brace?2:0))+impact;
    for(const [color,x,y,n] of sprites.get('mail')){
      const upper=Math.max(0,1-y/10),nextUpper=Math.max(0,1-(y+1)/10);
      const row=y+Math.round(shoulderY*upper*.45),next=y+1+Math.round(shoulderY*nextUpper*.45);
      dot(ctx,-6+x+Math.round(shoulderX*upper),-19+row,base[color],n,Math.max(1,next-row));
    }
    // A short sheathed blade stays at the belt; the oak shield delivers the hit.
    line(ctx,4,-12,7,-7,base.k,2);line(ctx,5,-11,7,-8,base.c);
    dot(ctx,3,-12,base.g,4);
    const idleBob=!working&&Math.sin(opt.time*3.2)>.72?-1:0;
    const peek=working&&Math.abs(uy)>.55?Math.round(extension*2.7):0;
    const headX=shoulderX+(working?1:0)+peek;
    const headY=shoulderY+(working?1:0)+Math.round(extension)+idleBob;
    tile(ctx,'guardHead',-6+headX,-31+headY);
    // Both grips sit on the back of the plate. The hands approach from
    // opposite sides and straighten together on the trained shove.
    const sideX=-uy,sideY=ux;
    const backX=plateX-ux*5.2,backY=plateY-uy*5.2,spread=push?3.7:2.9;
    const ax=backX-sideX*spread,ay=backY-sideY*spread;
    const bx=backX+sideX*spread,by=backY+sideY*spread;
    guardForearm(ctx,-3+shoulderX,-16+shoulderY,ax,ay,-1,false,extension);
    if(working)guardForearm(ctx,4+shoulderX,-15+shoulderY,bx,by,1,true,extension);
    else guardForearm(ctx,4,-16,5,-11,1,true,0);
    const faceWidth=Math.round(13+extension*2-wind*3+(brace?1:0));
    const angle=Math.round((wind*3-extension*2)*(ux<0?-1:1));
    oakPlate(ctx,plateX,plateY,faceWidth,angle,extension);
    if(working){
      // Thumb joints are visible around the trailing rim. During an ordinary
      // idle posture the free hand stays down at the hip.
      const palmX=plateX-ux*6.2,palmY=plateY-uy*6.2;
      dot(ctx,palmX-sideX*spread,palmY-sideY*spread,base.c,2,2);
      dot(ctx,palmX+sideX*spread,palmY+sideY*spread,base.c,2,2);
      dot(ctx,palmX+sideX*spread,palmY+sideY*spread,base.n,2);
    }
  }
  function raiderStrike(ctx,c,bodyX,bodyY,iron){
    const blade=iron?10:8,ax=3,ay=-16;
    const tx=c.x-bodyX,ty=c.y-bodyY;
    const finalAngle=Math.atan2(ty-ay,tx-ax),angle=-.8-c.wind*1.15+(finalAngle+.8)*c.reach;
    const dx=Math.cos(angle),dy=Math.sin(angle);
    const hx=7-c.wind*4+(tx-blade*Math.cos(finalAngle)-7)*c.reach;
    const hy=-13-c.wind*7+(ty-blade*Math.sin(finalAngle)+13)*c.reach;
    limb(ctx,ax,ay,Math.round((hx+ax)/2+2),Math.round((hy+ay)/2+2),hx,hy,iron?base.m:base.T,base.c,base.n);
    line(ctx,hx,hy,hx+dx*blade,hy+dy*blade,base.k,3);
    line(ctx,hx+dx*2,hy+dy*2,hx+dx*blade,hy+dy*blade,base.s,2);
    dot(ctx,hx+dx*blade,hy+dy*blade,base.l,2);
    line(ctx,hx-dy*2,hy+dx*2,hx+dy*2,hy-dx*2,base.g);
  }
  function humanoid(ctx,type,opt) {
    if(type==='guard'){guardActor(ctx,opt);return;}
    const time=opt.time, action=opt.action, phase=opt.phase;
    const swing=action==='attack';
    const [legX,legY]=legsAndWeight(ctx,type,opt),clash=opt.clash;
    const torsoX=legX+Math.round(clash?2*clash.reach-clash.wind:0),torsoY=legY+Math.round(clash?2*clash.reach-2*clash.wind:0);
    ctx.save();ctx.translate(torsoX,torsoY);
    if(type==='bow'){
      tile(ctx,'quiver',2,-26);
      tile(ctx,'bowTorso',-5,-19);tile(ctx,'bowHead',-6,-28);
      const draw=swing?(phase<.58?phase/.58:Math.max(0,(.72-phase)/.14)):0;
      const hx=-5-(swing?1:0),hy=-15+(swing?-2:1);
      limb(ctx,-3,-17,-8,-16,hx-7,hy,base.q,base.c,base.f);
      bowWeapon(ctx,hx,hy,draw);
      limb(ctx,4,-17,4+Math.round(draw*3),-13,hx+Math.round(draw*4),hy,base.r,base.c,base.f);
    } else if(type==='spear'){
      if(opt.thrustPose)lancerThrust(ctx,opt.thrustPose);
      else{
        const extend=swing?Math.round(motion(phase)*7):0;
        const hx=6,hy=-11-extend;
        spear(ctx,hx,hy,20);
        tile(ctx,'lancerBody',-6,-18,lancerPalette);
        tile(ctx,'lancerHead',-7,-30,lancerPalette);
        limb(ctx,3,-17,6,-13-Math.round(extend*.5),hx,hy,base.s,base.j,base.n);
        dot(ctx,-7,-13,base.j,3,5);dot(ctx,-7,-13,base.m,3,2);
      }
    } else if(type==='bomb'){
      tile(ctx,'potBody',-6,-19,pyrePalette);tile(ctx,'potHead',-6,-29);
      const release=.19/.68;
      const raise=swing?(phase<release?phase/release:Math.max(0,1-(phase-release)/.27)):0;
      const handX=-9+Math.round(raise),handY=-13-Math.round(raise*11);
      limb(ctx,-4,-16,-8,-15-Math.round(raise*6),handX,handY,base.o,base.c,base.f);
      if(!swing||phase<release||phase>.91){
        if(window.MossOrdnance)window.MossOrdnance.jar(ctx,handX,handY-2,0);
        else tile(ctx,'grenade',handX-3,handY-7);
      }
      limb(ctx,3,-17,6,-13,-1-Math.round(raise*2),-12-Math.round(raise*6),base.o,base.c,base.n);
    } else if(type==='buckler'){
      // Squat iron shoulders and a closed helmet remain visible over the shield.
      tile(ctx,'ironBody',-9,-20,ironPalette);
      // Slit in the surcoat exposes the ochre lining when the shield is lost.
      dot(ctx,-6,-14,ironPalette.R,5,7);
      dot(ctx,-6,-13,ironPalette.S,4,5);
      dot(ctx,-5,-13,ironPalette.T,2,4);
      dot(ctx,-5,-10,base.c,5);
      dot(ctx,-5,-8,ironPalette.S,2,2);
      tile(ctx,'ironHead',-9,-32,ironPalette);
      if(clash&&opt.shield===false)raiderStrike(ctx,clash,torsoX,torsoY,true);
      else{const handY=-13+(swing?Math.round(motion(phase)*2):0);
      limb(ctx,5,-18,8,-14,8,handY,ironPalette.m,ironPalette.j,ironPalette.s);
      line(ctx,8,handY+2,10,handY-9,base.k,3);
      line(ctx,9,handY+1,11,handY-8,ironPalette.s);
      dot(ctx,11,handY-9,ironPalette.m);
      dot(ctx,7,handY,base.c,5)}
      if(opt.shield!==false){
        const x=clash?-4+Math.round((clash.x-torsoX+4)*clash.reach*.75): -4;
        const y=clash?-12+Math.round((clash.y-torsoY+12)*clash.reach)-2*clash.wind:-12;
        drawShield(ctx,x,y);
      }else{
        // The elbow drops open where the large shield face used to be.
        limb(ctx,-6,-17,-9,-13,-8,-9,ironPalette.s,ironPalette.R,base.b);
        dot(ctx,-9,-12,ironPalette.S,2,2);
        dot(ctx,-9,-9,ironPalette.j,3,3);
        dot(ctx,-8,-9,ironPalette.m);
      }
    } else if(type==='flag'){
      const staffX=clash?Math.round(4+(clash.x-torsoX-4)*clash.reach):4+(action==='signal'?1:0);
      const staffY=clash?Math.round(-34-5*clash.wind+(clash.y-torsoY+3)*clash.reach):-32-(action==='signal'?2:0);
      banner(ctx,staffX,staffY,time,action==='signal');
      tile(ctx,'raiderBody',-6,-18);tile(ctx,'flagHead',-7,-28,raiderPalette);
      limb(ctx,4,-15,6,-13,staffX+1,clash?staffY+20:-13,base.S,base.c,base.n);
      limb(ctx,-4,-15,-7,-13,-7,-10,base.T,base.c,base.n);
      dot(ctx,4,-16,base.g,1,7);dot(ctx,4,-15,base.f,2,2);
    } else {
      tile(ctx,'scoutBody',-6,-19);
      tile(ctx,'scoutHead',-6,-27,raiderPalette);
      limb(ctx,-4,-15,-7,-13,-6,-10,base.c,base.t,base.n);
      if(clash)raiderStrike(ctx,clash,torsoX,torsoY,false);
      else{limb(ctx,4,-16,5,-12,8,-12,base.T,base.c,base.n);
      const sy=swing?Math.round(motion(phase)*3):0;
      // A low, slightly hooked knife, held away from the torso.
      line(ctx,8,-12,13+sy,-16+sy,base.k,3);
      line(ctx,9,-12,14+sy,-16+sy,base.s,2);
      dot(ctx,14+sy,-16+sy,base.l,2);
      dot(ctx,8,-13,base.o,2,4)}
    }
    ctx.restore();
  }
  function animalLeg(ctx, beast, fore, near, hip, hipY, travel, lift) {
    const floor=(near?0:-2)-lift;
    const knee=hip+(fore?1:-2)+Math.round(travel*.3);
    const wrist=hip+(fore?-1:3)+Math.round(travel*.62);
    const toe=hip+(fore?-2:1)+travel;
    const kneeY=hipY+(beast?4:3), wristY=floor-3;
    const fur=beast?(near?base.c:base.B):(near?base.v:base.d);
    const light=beast?(near?base.t:base.c):(near?base.p:base.v);
    for(let y=hipY;y<=kneeY;y++){
      const u=(y-hipY)/Math.max(1,kneeY-hipY);
      legBand(ctx,hip+(knee-hip)*u,y,beast?(u>.75?5:6):(u>.75?4:5),fur,light,near);
    }
    for(let y=kneeY+1;y<=wristY;y++){
      const u=(y-kneeY)/Math.max(1,wristY-kneeY);
      legBand(ctx,knee+(wrist-knee)*u,y,beast?5:4,fur,light,near);
    }
    for(let y=wristY+1;y<floor;y++){
      const u=(y-wristY)/3;
      legBand(ctx,wrist+(toe-wrist)*u,y,beast?4:3,fur,light,near);
    }
    const tx=Math.round(toe);
    dot(ctx,tx-2,floor-1,base.k,beast?5:4);
    dot(ctx,tx-2,floor-1,beast?base.s:light,beast?2:1);
    if(beast)dot(ctx,tx+1,floor-1,base.v);
    dot(ctx,tx-3,floor,base.k,beast?5:4);
  }
  function animal(ctx,type,opt) {
    const moving=opt.action==='walk',time=opt.time,beast=type==='beast';
    const cycle=moving?time*(beast?7.2:13):0;
    const bodyBob=moving?-Math.round(Math.abs(Math.cos(cycle))*(beast?.65:1.55)):0;
    const recoil=opt.action==='hurt'?Math.round(crush(opt.phase)*2):0;
    const strike=opt.clash;
    const charge=strike?Math.round(strike.reach*(beast?6:5)-strike.wind*3):0;
    const headX=strike?Math.round(2*strike.wind+Math.max(-3,Math.min(5,strike.x+(beast?15:11)))*strike.reach):0;
    // Near and far legs swap weight; the wolf gathers both rear legs under
    // its body during a bound while the loaded beast keeps a planted diagonal.
    function step(fore,near,hip){
      const offset=near?(fore?0:beast?Math.PI:2.45):(fore?Math.PI:beast?0:5.60);
      const phase=cycle+offset;
      const travel=moving?Math.round(Math.sin(phase)*(beast?2.1:3.4)):0;
      const lift=moving?Math.round(Math.max(0,Math.cos(phase))*(beast?1.7:2.5)):0;
      animalLeg(ctx,beast,fore,near,hip,(beast?-12:-10)+bodyBob,travel,lift);
    }
    ctx.save();ctx.translate(recoil,0);
    if(beast){
      step(true,false,-9);step(false,false,8);
      tile(ctx,'packbeast',-14,-23+bodyBob);
      step(true,true,-5);step(false,true,10);
      tile(ctx,'beastHead',-19+headX,-19+bodyBob+charge);
      dot(ctx,12,-11+bodyBob,base.o,3);dot(ctx,14,-10+bodyBob,base.c,2,2);
    }else{
      step(true,false,-6);step(false,false,5);
      tile(ctx,'houndTorso',-10,-15+bodyBob);
      step(true,true,-4);step(false,true,7);
      tile(ctx,'houndHead',-15+headX,-16+bodyBob+charge);
      if(strike&&strike.reach>.4){dot(ctx,-13+headX,-9+charge,base.k,5,2);dot(ctx,-13+headX,-9+charge,base.l,2)}
      dot(ctx,-7,-6+bodyBob,base.S,5);dot(ctx,-4,-6+bodyBob,base.g,2);dot(ctx,-2,-6+bodyBob,base.S,2);
    }
    ctx.restore();
  }
  const membrane = ['#71354e','#97465b','#b95663'];
  function pixelPolygon(ctx, outline, color) {
    const ys=outline.map(p=>p[1]), low=Math.min(...ys), high=Math.max(...ys);
    for(let y=low;y<high;y++){
      const crossings=[];
      for(let i=0;i<outline.length;i++){
        const [ax,ay]=outline[i], [bx,by]=outline[(i+1)%outline.length];
        if((ay<=y+.5 && by>y+.5)||(by<=y+.5 && ay>y+.5))
          crossings.push(ax+(y+.5-ay)*(bx-ax)/(by-ay));
      }
      crossings.sort((l,r)=>l-r);
      for(let i=0;i+1<crossings.length;i+=2){
        const left=Math.round(crossings[i]), width=Math.round(crossings[i+1])-left;
        if(width>0)dot(ctx,left,y,color,width);
      }
    }
  }
  function gliderWing(ctx,side,beat,fold,near) {
    // Shoulder, elbow and wrist anchor a fan of three membranous fingers;
    // the web curves into pointed, scalloped tips along the trailing edge.
    const pose=[
      [4,-13],[9,-18-beat*2],[13,-19-beat*5],[18,-17-beat*8],
      [21,-14-beat*8],[17,-12-beat*6],[16,-7-beat*5],[12,-9-beat*3],
      [9,-5-beat*2],[7,-9-beat],[4,-9]
    ];
    const folded=[
      [4,-13],[7,-17],[9,-17],[11,-15],[12,-12],
      [10,-11],[11,-4],[8,-6],[8,-2],[6,-4],[4,-9]
    ];
    const pts=pose.map(([x,y],i)=>[
      side*Math.round(x*(1-fold)+folded[i][0]*fold),
      Math.round(y*(1-fold)+folded[i][1]*fold)+(near?0:-1)
    ]);
    pixelPolygon(ctx,pts,near?membrane[1]:membrane[0]);
    pixelPolygon(ctx,[pts[2],pts[3],pts[4],pts[5],pts[6]],near?membrane[2]:membrane[1]);
    pixelPolygon(ctx,[pts[2],pts[7],pts[8],pts[9],pts[10]],near?membrane[0]:base.R);
    for(let i=0;i<pts.length;i++)line(ctx,...pts[i],...pts[(i+1)%pts.length],base.k);
    for(const i of [4,6,8])line(ctx,...pts[2],...pts[i],near?base.T:base.S);
    line(ctx,...pts[0],...pts[1],near?base.U:base.T,2);
    line(ctx,...pts[1],...pts[2],near?base.U:base.T);
    line(ctx,...pts[2],...pts[3],near?base.o:base.S);
    const [wx,wy]=pts[2];
    dot(ctx,wx,wy-2,base.k,2,2);
    dot(ctx,wx,wy-2,near?base.X:base.g);
  }
  function glider(ctx,opt){
    const flight=opt.action==='fly';
    const flutter=Math.sin(opt.time*9.5),step=opt.action==='walk'?Math.sin(opt.time*11):0;
    const beat=flight?flutter:Math.sin(opt.time*3)*.2;
    const bob=flight?-3-Math.round(Math.cos(opt.time*9.5)*1.3):Math.round(Math.abs(step)*.6);
    const hurt=opt.action==='hurt'?Math.round(crush(opt.phase)*2):0;
    ctx.save();ctx.translate(hurt,bob);
    gliderWing(ctx,1,beat,flight?0:.96,false);
    // A small fan-tail and hooked toes distinguish the grounded gait from the hound.
    line(ctx,2,-7,4,-3,base.k,3);line(ctx,3,-7,5,-4,base.S);
    line(ctx,4,-3,5,-2,base.g);
    const left=flight?-3:Math.round(-3+step),right=flight?3:Math.round(4-step);
    const ly=flight?-2:Math.round(-Math.max(0,step)*2),ry=flight?-3:-1-Math.round(Math.max(0,-step)*2);
    line(ctx,-2,-7,left,ly-2,base.k,3);line(ctx,-1,-7,left+1,ly-2,base.o);
    line(ctx,2,-7,right,ry-2,base.k,3);line(ctx,3,-7,right+1,ry-2,base.o);
    dot(ctx,left-1,ly-1,base.g,2);dot(ctx,left-2,ly,base.l);
    dot(ctx,right,ry-1,base.g,2);dot(ctx,right-1,ry,base.y);
    tile(ctx,'gliderChest',-4,-13);
    gliderWing(ctx,-1,beat,flight?0:.91,true);
    const peck=opt.clash?Math.round(opt.clash.reach*7-opt.clash.wind*3):0;
    tile(ctx,'gliderHead',-7-Math.round(peck*.32),-23+peck);
    ctx.restore();
  }
  const types=new Set(['guard','bomb','bow','spear','beast','wolf','foot','flag','buckler','glider']);
  function draw(ctx,type,x,y,options={}){
    if(!types.has(type))return;
    const opt={time:0,action:'idle',phase:0,scale:1,...options};
    opt.phase=Math.max(0,Math.min(1,opt.phase||0));
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.translate(Math.round(x),Math.round(y));ctx.scale(opt.scale,opt.scale);
    if(opt.shadow!==false)shadow(ctx,type==='beast'?17:type==='wolf'?12:9);
    if(opt.action==='death'){
      ctx.globalAlpha*=1-opt.phase;
      ctx.translate(0,Math.round(opt.phase*5));
    }
    if(opt.face==='right')ctx.scale(-1,1);
    if(type==='glider')glider(ctx,opt);
    else if(type==='beast'||type==='wolf')animal(ctx,type,opt);
    else humanoid(ctx,type,opt);
    ctx.restore();
  }
  window.MossSprites=Object.freeze({draw,drawShield});
})();
