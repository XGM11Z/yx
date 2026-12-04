/* Painted, pixel-aligned game maps. All positions are in battlefield pixels. */
(() => {
  'use strict';
  const W = 384, H = 288;
  const scenes = new Map();
  const pineColors = [
    ['#152e35','#193e41','#205453','#2e6960','#41816c','#65967b'],
    ['#162e36','#1c4047','#26585b','#36716c','#508778','#759e83'],
    ['#1a3033','#24473f','#2b584a','#426e50','#5b865d','#849966'],
    ['#202e3e','#273f50','#345764','#466f75','#648784','#89a294']
  ];
  function random(seed) {
    return () => {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  function rect(c,x,y,w,h,color) {
    c.fillStyle=color;
    c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));
  }
  function poly(c,points,color) {
    c.fillStyle=color;
    const min=Math.max(0,Math.floor(Math.min(...points.map(p=>p[1]))));
    const max=Math.min(H,Math.ceil(Math.max(...points.map(p=>p[1]))));
    for(let y=min;y<max;y++){
      const scan=y+0.5;
      const cuts=[];
      for(let i=0,j=points.length-1;i<points.length;j=i++){
        const a=points[j],b=points[i];
        if((a[1]<=scan&&b[1]>scan)||(b[1]<=scan&&a[1]>scan))
          cuts.push(a[0]+(b[0]-a[0])*(scan-a[1])/(b[1]-a[1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2){
        const x=Math.ceil(cuts[i]-0.5),end=Math.ceil(cuts[i+1]-0.5);
        if(end>x)c.fillRect(x,y,end-x,1);
      }
    }
  }
  function seg(c,x,y,x2,y2,color,width=1) {
    x=Math.round(x);y=Math.round(y);x2=Math.round(x2);y2=Math.round(y2);
    const dx=Math.abs(x2-x),sx=x<x2?1:-1,dy=-Math.abs(y2-y),sy=y<y2?1:-1;
    let err=dx+dy;
    for(;;){
      rect(c,x,y,width,width,color);
      if(x===x2&&y===y2)break;
      const a=2*err;
      if(a>=dy){err+=dy;x+=sx;}
      if(a<=dx){err+=dx;y+=sy;}
    }
  }
  function tree(c,x,y,s,variant,flipped) {
    const p=pineColors[variant],f=flipped?-1:1;
    const points=a=>a.map(([u,v])=>[x+Math.round(u*f*s),y+Math.round(v*s)]);
    const shape=(a,col)=>poly(c,points(a),col);
    const dash=(x1,y1,x2,y2,col,w=1)=>{
      const [a,b]=points([[x1,y1],[x2,y2]]);
      seg(c,...a,...b,col,Math.max(1,Math.round(w*s)));
    };
    shape([[-10,-2],[2,-7],[17,-3],[25,0],[21,3],[1,4],[-8,2]],'#173631');
    shape([[-5,1],[-3,-7],[-2,-20],[3,-21],[4,-6],[8,0],[3,-1],[1,1],[-1,-1]],'#302f30');
    dash(-1,-18,-2,-2,'#76664a',2);
    dash(1,-12,1,-2,'#504a3c');
    dash(-2,-6,-5,0,'#597050');
    shape([[-2,-53],[-4,-44],[-8,-39],[-5,-39],[-11,-32],[-8,-32],[-14,-24],[-10,-25],[-19,-16],[-16,-16],[-21,-11],[-16,-10],[-18,-8],[-12,-9],[-14,-6],[-8,-8],[-8,-5],[-3,-7],[-1,-4],[5,-7],[10,-5],[11,-8],[17,-7],[16,-10],[22,-9],[19,-13],[22,-13],[12,-24],[15,-24],[8,-33],[11,-32],[4,-41],[7,-40],[2,-47]],p[0]);
    shape([[-2,-51],[-5,-41],[-7,-39],[-3,-40],[-10,-32],[-6,-33],[-14,-25],[-8,-26],[-18,-17],[-14,-17],[-19,-12],[-14,-12],[-16,-9],[-10,-11],[-9,-8],[-4,-11],[-1,-8],[3,-10],[10,-8],[10,-11],[16,-10],[14,-14],[19,-12],[10,-23],[13,-22],[5,-33],[8,-31],[2,-43]],p[2]);
    shape([[-1,-48],[1,-40],[-1,-37],[4,-37],[6,-32],[2,-34],[3,-30],[-1,-28],[5,-27],[10,-23],[5,-24],[8,-20],[2,-21],[5,-16],[11,-14],[10,-17],[16,-13],[13,-17],[18,-13],[14,-21],[10,-24],[4,-33],[5,-32],[2,-43]],p[1]);
    shape([[-3,-46],[-6,-40],[-3,-41],[-5,-38],[-1,-39],[1,-40],[-1,-46]],p[4]);
    shape([[-2,-38],[-7,-34],[-9,-31],[-5,-32],[-7,-29],[-3,-31],[-1,-30],[3,-33],[0,-33]],p[3]);
    shape([[-1,-32],[-7,-29],[-13,-24],[-7,-26],[-10,-22],[-7,-23],[-7,-21],[-2,-25],[0,-23],[2,-25],[5,-24],[3,-28]],p[4]);
    shape([[-4,-23],[-8,-21],[-15,-16],[-11,-17],[-15,-13],[-9,-15],[-11,-12],[-5,-15],[-4,-14],[0,-18],[3,-16],[2,-20],[-1,-19]],p[3]);
    shape([[-4,-32],[-9,-27],[-5,-28],[-5,-27],[-1,-31]],p[5]);
    dash(-6,-19,-10,-16,p[4],2);dash(-3,-43,-4,-41,p[5]);dash(6,-15,8,-14,p[3]);
    dash(7,-24,9,-22,p[3]);dash(-11,-13,-13,-12,p[4]);
  }
  function broadleaf(c,x,y,s,variant,flipped) {
    // Uneven old oaks and birches make the pine groves read as clusters at a glance.
    const flip=flipped?-1:1,local=(u,v)=>[x+Math.round(u*s*flip),y+Math.round(v*s)];
    const ink=(coords,col)=>poly(c,coords.map(q=>local(...q)),col);
    const line=(u,v,a,b,col,n=1)=>seg(c,...local(u,v),...local(a,b),col,Math.max(1,Math.round(n*s)));
    const leaf=variant===2?['#203d36','#2a5141','#3d634b','#597f53','#7e965f','#9ca875']:
      variant===3?['#233941','#294c50','#39645c','#4e7a69','#6e947c','#8ca48a']:
      ['#1b3938','#224d44','#336451','#487d5d','#65916b','#90a97b'];
    ink([[-14,0],[-7,-4],[7,-5],[21,0],[20,3],[2,4],[-10,2]],'#193a32');
    ink([[-7,1],[-3,-7],[-4,-13],[-12,-23],[-10,-24],[-3,-18],[-3,-25],[2,-29],[4,-23],[2,-17],[9,-19],[14,-26],[15,-24],[13,-16],[5,-12],[2,-10],[3,-4],[8,0],[3,0],[1,1],[-2,-1]],'#303a36');
    line(-2,-4,-1,-13,'#6d624a',3);line(-1,-14,-8,-21,'#806d50',2);line(0,-12,9,-18,'#8a7957',2);
    line(-2,-4,-5,0,'#78805a',2);
    function tuft(ox,oy,r,sh){
      const shape=(pts,col)=>ink(pts.map(([a,b])=>[ox+a*r,oy+b*r]),col);
      shape([[-12,-1],[-11,-6],[-8,-7],[-7,-10],[-3,-10],[-1,-13],[4,-13],[7,-10],[10,-10],[11,-7],[14,-6],[14,-3],[16,-2],[15,3],[11,4],[10,7],[7,7],[5,9],[1,8],[-1,10],[-5,9],[-6,7],[-10,7],[-10,4],[-13,3]],leaf[0]);
      shape([[-12,-1],[-10,-6],[-7,-7],[-6,-10],[-2,-10],[1,-12],[5,-12],[6,-10],[10,-9],[11,-6],[14,-5],[12,-2],[14,0],[11,3],[7,4],[6,6],[1,6],[-2,7],[-5,5],[-8,6],[-8,3],[-12,2]],leaf[sh?1:2]);
      shape([[-10,-2],[-9,-5],[-5,-6],[-4,-9],[0,-9],[2,-11],[5,-10],[6,-7],[9,-7],[9,-5],[5,-4],[4,-2],[0,-2],[-3,1],[-7,0],[-9,1]],leaf[sh?2:3]);
      shape([[-6,-6],[-4,-8],[0,-8],[2,-10],[4,-9],[3,-7],[0,-6],[-2,-6],[-5,-4]],leaf[sh?3:4]);
      shape([[-3,-1],[-1,-3],[2,-4],[1,-2],[-1,-1]],leaf[sh?3:4]);
      if(!sh)shape([[-1,-8],[2,-10],[3,-10],[2,-8]],leaf[5]);
    }
    tuft(8,-21,.79,true);tuft(-10,-23,.88,false);tuft(3,-30,.94,false);
    tuft(-11,-31,.65,false);tuft(-3,-34,.80,false);
  }
  function waysideShelter(c,x,y){
    poly(c,[[x-15,y],[x-8,y-6],[x+10,y-5],[x+20,y+1],[x+15,y+4],[x-8,y+3]],'#183931');
    rect(c,x-11,y-15,21,15,'#2b3937'); rect(c,x-9,y-14,3,14,'#745e46');
    rect(c,x+6,y-16,3,16,'#5b5943');rect(c,x-9,y-12,1,10,'#a18c63');
    rect(c,x+6,y-8,1,6,'#7f7854');
    poly(c,[[x-16,y-14],[x-9,y-25],[x-2,y-27],[x+11,y-25],[x+16,y-16],[x+15,y-13],[x+1,y-14],[x-4,y-12]],'#273b39');
    poly(c,[[x-16,y-16],[x-8,y-25],[x-1,y-26],[x+7,y-25],[x+2,y-16],[x-5,y-14]],'#756f52');
    poly(c,[[x-11,y-20],[x-7,y-25],[x-1,y-26],[x+6,y-25],[x+2,y-22],[x-6,y-21]],'#a59a68');
    poly(c,[[x+2,y-16],[x+7,y-25],[x+10,y-25],[x+16,y-16],[x+14,y-15],[x+9,y-21],[x+6,y-16]],'#44594a');
    rect(c,x-12,y-17,7,1,'#a99665');rect(c,x-8,y-19,9,1,'#8d805a');
    rect(c,x-6,y-23,7,1,'#bcac75');rect(c,x-3,y-14,5,1,'#b3a171');
    rect(c,x-6,y-3,13,3,'#554d40');rect(c,x-6,y-4,10,1,'#86745a');
    rect(c,x-6,y-13,1,4,'#a69367');rect(c,x-8,y-9,5,5,'#664c3d');rect(c,x-7,y-8,3,3,'#e5af62');rect(c,x-6,y-8,1,3,'#ffe0a2');
    stone(c,x+9,y+1,.55);fern(c,x-11,y+2,.63,0);
  }
  function stone(c,x,y,s=1,moss=true) {
    const pp=a=>a.map(([u,v])=>[x+u*s,y+v*s]);
    poly(c,pp([[-6,0],[-4,-5],[-1,-7],[3,-7],[7,-3],[8,0],[5,2],[-3,2]]),'#293d3b');
    poly(c,pp([[-5,-1],[-3,-5],[-1,-6],[3,-6],[6,-3],[4,0],[0,1]]),'#60736a');
    poly(c,pp([[-4,-3],[-1,-6],[2,-6],[4,-4],[0,-4],[-2,-2]]),moss?'#83a17b':'#9ba092');
    poly(c,pp([[2,-2],[6,-3],[6,0],[2,1]]),'#445958');
  }
  function fern(c,x,y,s,kind) {
    const dark=kind?'#335648':'#2e5a4b', mid=kind?'#738e58':'#48856a', light=kind?'#a1a66b':'#78a182';
    const stems=[[-6,-4],[-3,-7],[1,-9],[5,-7],[7,-3]];
    stems.forEach(([u,v],i)=>{
      const ex=x+u*s,ey=y+v*s;
      seg(c,x,y,ex,ey,dark,Math.max(1,Math.round(s)));
      const bx=x+u*s*.38,by=y+v*s*.38;
      seg(c,bx,by,ex,ey,mid);
      rect(c,ex,ey,Math.max(1,s*2),1,light);
      if(i%2===0)rect(c,(ex+bx)/2-1,(ey+by)/2,3*s,1,mid);
    });
  }
  function mossRuin(c,x,y,s) {
    const P=(u,v)=>[x+u*s,y+v*s],p=(a,col)=>poly(c,a.map(q=>P(...q)),col);
    p([[-12,0],[-8,-5],[8,-5],[16,1],[9,4],[-7,3]],'#173a36');
    p([[-8,0],[-8,-5],[-5,-6],[-5,-21],[-7,-22],[-6,-26],[-4,-27],[-3,-28],[0,-26],[4,-27],[5,-23],[3,-21],[4,-6],[8,-4],[8,0],[4,2],[-5,2]],'#31464a');
    p([[-6,-1],[-6,-5],[-4,-6],[-4,-21],[0,-22],[1,-6],[4,-4],[4,0]],'#667870');
    p([[-4,-6],[-4,-22],[-2,-22],[-2,-7]],'#90a28a');
    p([[-7,-24],[-5,-27],[-3,-28],[0,-26],[4,-27],[4,-24],[1,-22],[-5,-22]],'#7d957a');
    p([[-6,-25],[-4,-27],[-2,-28],[0,-26],[4,-27],[2,-24],[-2,-24]],'#a6ae81');
    p([[-5,-19],[-3,-21],[-1,-18],[-3,-16],[-3,-16]],'#456456');
    p([[-7,-2],[-5,-5],[-1,-5],[3,-3],[0,-2]],'#8b9b77');
    seg(c,...P(1,-13),...P(-2,-11),'#3f5451');
    fern(c,x-4*s,y+1*s,.65*s,0);
  }
  function floor(c,rnd) {
    rect(c,0,0,W,H,'#294c40');
    for(let i=0;i<230;i++){
      const x=rnd()*W,y=rnd()*H,w=5+rnd()*23,h=2+rnd()*9;
      const colors=['#274a40','#2a5043','#2e5344','#345744','#315341','#24473d','#2d5042'];
      poly(c,[[x-w,y],[x-w*.54,y-h*.8],[x+w*.37,y-h],[x+w,y-h*.4],[x+w*.83,y+h*.32],[x+w*.3,y+h*.6],[x-w*.55,y+h*.55]],colors[Math.floor(rnd()*colors.length)]);
    }
    for(let i=0;i<680;i++){
      const x=rnd()*W,y=rnd()*H,k=rnd();
      rect(c,x,y,2+rnd()*4,1,k<.5?'#3e634b':'#345845');
      if(k>.82)rect(c,x+2,y-2,1,2,'#688362');
    }
  }
  function brook(c,rnd) {
    const pts=[[-1,3],[23,-2],[39,13],[37,32],[50,44],[44,56],[57,66],[66,71],[63,81],[52,90],[28,93],[29,103],[42,109],[41,120],[26,130],[14,132],[6,141],[-2,143]];
    poly(c,pts.map(([x,y])=>[x+3,y+3]),'#537052');
    poly(c,pts,'#1a373b');
    poly(c,pts.map(([x,y])=>[x-2,y-1]),'#29575a');
    poly(c,[[2,68],[20,75],[50,74],[64,72],[61,82],[50,87],[32,89],[17,85],[1,86]],'#346d70');
    poly(c,[[0,102],[14,99],[27,101],[39,110],[37,118],[26,122],[14,122],[2,127]],'#376f6d');
    for(let i=0;i<130;i++){
      const x=rnd()*39,y=12+rnd()*116;
      if(x>23&&y<40)continue;
      rect(c,x,y,2+rnd()*6,1,rnd()<.18?'#58989a':'#3e7676');
    }
    [[1,72,17],[24,77,11],[42,83,11],[2,106,12],[12,117,6],[27,112,7]].forEach(([x,y,w])=>rect(c,x,y,w,1,'#80a99e'));
    [[45,62,.6],[50,90,.5],[28,127,.77],[1,136,1.1],[39,40,.44],[13,122,.36]].forEach(v=>stone(c,...v));
  }
  const sin=Math.sin;
  function singlePathCenter(y){
    return 192+sin(y*.036+.8)*2.6;
  }
  function ridge(y,z) {
    return sin(y*.098+z)*1.3+sin(y*.27+z*.91)*.75+sin(y*.049+z*.5)*1.7;
  }
  function singlePathMask(x,y){
    return 27+(y/H)*3+ridge(y,x>singlePathCenter(y)?195:284)-Math.abs(x-singlePathCenter(y));
  }
  function singlePath(c,rnd) {
    const image=c.getImageData(0,0,W,H);
    const lookup={
      ground:[151,130,93],stone:[165,145,106],shade:[144,124,91],edge:[123,111,77],
      bank:[86,91,61],lip:[64,90,64],shadow:[42,67,53],center:[159,138,99],
      grass:[82,110,66],scree:[136,129,91]
    };
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const d=singlePathMask(x,y); if(d< -4)continue;
      const n=rnd(),field=sin(x*.093+y*.043)+sin(y*.19+x*.08)*.37+sin((x-y)*.047);
      let color;
      if(d< -2.7)color=n>.30?lookup.shadow:null;
      else if(d< -1.3)color=n>.22?lookup.lip:lookup.grass;
      else if(d<1.6)color=n>.32?lookup.bank:lookup.scree;
      else if(d<3.6)color=n>.17?lookup.edge:lookup.bank;
      else if(d<6.0)color=field>-.3?lookup.ground:lookup.shade;
      else color=field>.94?lookup.center:field< -1.12?lookup.shade:lookup.ground;
      if(!color)continue;
      const j=(y*W+x)*4;
      for(let k=0;k<3;k++)image.data[j+k]=color[k];
    }
    c.putImageData(image,0,0);
    // Flat sandstone facets alternate with tiny weathered chips and broken moss-covered curbs.
    for(let i=0;i<2150;i++){
      const x=Math.floor(rnd()*W),y=Math.floor(rnd()*H),d=singlePathMask(x,y);
      if(d>5){
        const w=rnd();
        if(w>.955){
          const width=3+Math.floor(rnd()*5);
          poly(c,[[x,y],[x+2,y-2],[x+width,y-2],[x+width+1,y],[x+width-1,y+1],[x+1,y+1]],'#877b5c');
          rect(c,x+2,y-2,width-2,1,'#b3a17b');
          rect(c,x+1,y-1,width-1,1,'#ab9870');
        }else if(w>.2){
          rect(c,x,y,1+rnd()*3,1,w>.68?'#ad966c':'#8c7c5c');
        }
      } else if(d>-4&&d<2&&rnd()>.46){
        rect(c,x,y,2+rnd()*4,1,'#788859');
        if(rnd()>.48)rect(c,x,y-1,2,1,'#949966');
      }
    }
  }
  function archRuin(c,x,y) {
    // The remains of a watchtower, with an open, ivy-covered arch in the clearing.
    mossRuin(c,x-11,y,1.12);mossRuin(c,x+10,y-2,1);
    poly(c,[[x-17,y-24],[x-17,y-30],[x-10,y-36],[x-3,y-38],[x+1,y-37],[x,y-32],[x-6,y-30],[x-10,y-25]],'#3c5251');
    poly(c,[[x-17,y-29],[x-14,y-33],[x-10,y-36],[x-4,y-37],[x,y-37],[x-2,y-34],[x-7,y-33],[x-11,y-29]],'#8d9c79');
    rect(c,x-18,y-26,3,7,'#527855');
    rect(c,x-16,y-30,7,2,'#739866');
    rect(c,x+8,y-22,3,8,'#3c6551');
    stone(c,x+1,y+2,1);stone(c,x+15,y+2,.65);
  }
  function mushroom(c,x,y) {
    rect(c,x,y-2,1,3,'#c2af89');rect(c,x-2,y-3,5,2,'#8e5c4c');rect(c,x-1,y-4,3,1,'#c68b6f');
    rect(c,x+4,y,1,2,'#bda985');rect(c,x+3,y-1,3,1,'#bd8062');
  }
  function singleScenery(c,rnd){
    const items=[];
    const add=(y,paint)=>items.push({y,paint});
    const addTree=(x,y,s,v,f,oak=false)=>add(y,()=>(oak?broadleaf:tree)(c,x,y,s,v,f));
    const lanes=[192];
    function clearAt(x,y,w){return Math.abs(x-singlePathCenter(y))>=w+26;}
    brook(c,rnd);
    add(153,()=>archRuin(c,295,153));
    add(171,()=>waysideShelter(c,91,171));
    add(115,()=>{stone(c,104,115,2.4);stone(c,117,115,.95);fern(c,96,116,.85,0);});
    add(193,()=>{stone(c,72,193,1.8);stone(c,81,194,.6);});
    for(let i=0;i<460;i++){
      const x=Math.floor(rnd()*W),y=Math.floor(rnd()*263);
      if(!clearAt(x,y,4))continue;
      if((x<50&&y<133)||(Math.abs(x-295)<18&&y>111&&y<154))continue;
      const kind=rnd(),s=.38+rnd()*.68;
      if(kind<.53)add(y,()=>fern(c,x,y,s,kind<.18));
      else if(kind<.75)add(y,()=>stone(c,x,y,s));
      else if(kind<.80)add(y,()=>mushroom(c,x,y));
      else if(kind<.88){
        add(y,()=>{
          rect(c,x,y-2,1,3,'#708657');rect(c,x-1,y-3,3,1,'#c4b376');rect(c,x,y-4,1,1,'#e1cc91');
          rect(c,x+3,y-3,1,3,'#60805a');rect(c,x+2,y-4,3,1,'#9dac83');
        });
      }
    }
    // Trees are grouped around small clearings; break up regular spacing and alternate crown sizes.
    const all=[
      [-7,36],[11,22],[52,27],[72,7],[95,21],[114,6],[132,31],[155,13],[236,11],[254,24],[275,6],[287,32],[306,14],[326,24],[343,9],[361,26],[381,12],[393,39],
      [-5,66],[74,61],[90,49],[119,53],[144,70],[242,64],[263,59],[306,76],[332,54],[351,75],[381,61],
      [4,101],[79,96],[128,93],[148,112],[249,106],[272,87],[328,108],[352,99],[384,118],
      [-7,160],[17,180],[42,151],[70,148],[92,138],[127,137],[144,161],[239,147],[248,173],[327,145],[353,157],[378,154],
      [-4,218],[24,218],[50,214],[94,195],[113,180],[143,202],[241,205],[267,195],[299,198],[330,190],[351,208],[383,198],
      [9,259],[37,247],[64,261],[97,252],[114,230],[146,250],[235,251],[261,239],[279,265],[311,246],[335,266],[363,245],[388,258]
    ];
    all.forEach(([x,y],i)=>{
      if(Math.abs(x-91)<24&&y>170&&y<213)return;
      const close=lanes.some(l=>Math.abs(l-x)<57);
      const s=(close?.69:.79)+rnd()*.32;
      const oak=i%6===1||i%13===4;
      addTree(x,y,s,(i%7===0?2:i%9===0?3:i%3===0?1:0),rnd()>.5,oak);
      if(i%5===1)addTree(x+9,y-9,s*.6,2,rnd()>.5);
    });
    items.sort((a,b)=>a.y-b.y).forEach(obj=>obj.paint());
  }
  function post(c,x,y,variant=0) {
    // Chamfered capstones, masonry joints and lichen catch the light from the upper left.
    const pal=variant?['#334b4b','#58726b','#829381','#a5ab89']:['#364b4b','#586d65','#839383','#abb093'];
    rect(c,x-5,y-12,11,17,pal[0]);rect(c,x-4,y-11,6,15,pal[1]);rect(c,x-4,y-10,1,13,pal[2]);
    rect(c,x-4,y-7,8,1,'#455951');rect(c,x,y-6,1,4,'#405553');rect(c,x-3,y-2,7,1,'#425651');
    rect(c,x-6,y-15,13,4,pal[0]);rect(c,x-6,y-14,12,2,pal[1]);rect(c,x-5,y-16,11,2,pal[2]);
    rect(c,x-4,y-17,8,1,pal[3]);rect(c,x-5,y-15,4,1,pal[3]);
  }
  function singleFort(c,rnd){
    const gates=[192];
    for(let x=0;x<W;x++){
      const gap=Math.min(...gates.map(g=>Math.abs(g-x)));
      if(gap<22)continue;
      rect(c,x,267,1,21,'#344e4b');rect(c,x,267,1,3,'#213d3b');
      rect(c,x,267,1,1,'#708275');rect(c,x,270,1,2,'#7f8e78');
      rect(c,x,273,1,2,'#50675e');rect(c,x,280,1,1,'#263f3e');
      if(gap<29)rect(c,x,275,1,13,'#273e3d');
    }
    for(let row=0;row<3;row++){
      for(let x=(row%2?-8:1);x<W;x+=13){
        if(gates.some(g=>Math.abs(g-x)<27))continue;
        const y=275+row*5;
        rect(c,x,y,1,5,'#2c4543');rect(c,x+1,y+1,9,1,rnd()<.6?'#52675d':'#5e7165');
      }
    }
    for(let x=3;x<W;x+=17){
      if(gates.some(g=>Math.abs(g-x-4)<25))continue;
      rect(c,x,264,9,6,'#354d48');rect(c,x,263,7,2,'#93a084');
      rect(c,x+1,266,5,3,'#6d826f');rect(c,x+1,262,4,1,'#82977a');
    }
    gates.forEach(g=>{
      const y=273;
      rect(c,g-21,y-2,43,17,'#393c34');
      rect(c,g-20,y-1,41,4,'#a28b67');rect(c,g-19,y,39,2,'#b19b73');
      rect(c,g-20,y+4,41,1,'#484a3b');rect(c,g-19,y+6,39,1,'#847558');
      for(let i=0;i<5;i++){
        const xx=g-20+i*9;
        rect(c,xx,y+4,1,11,'#484b3e');rect(c,xx+1,y+9,6,1,'#625f48');
      }
      post(c,g-24,271);post(c,g+24,271,1);
      // A sliver of teal heraldic cloth hangs from each guard-wall pier.
      [g-24,g+24].forEach((x,i)=>{
        rect(c,x-4,274,9,2,'#283d3b');rect(c,x-3,275,7,8,'#315a56');
        rect(c,x-2,276,4,7,'#487a67');rect(c,x-2,276,1,6,'#88a477');
        rect(c,x-1,281,3,3,'#598771');rect(c,x,278,2,2,i?'#c3ab69':'#b89c65');
      });
    });
  }
  // Signed distance to the actual routes. Stamping an elliptical brush along
  // the route keeps diagonal tracks narrow even when the bend is nearly horizontal.
  const landscape={width:W, x:value=>value};
  const portrait={width:228, x:value=>114+(value-192)*.64};
  function trackField(stage, view=landscape, lanes=[0,1,2], fork=stage===2) {
    const canvasWidth=view.width, compact=view===portrait;
    const field=new Float32Array(canvasWidth*H);
    field.fill(-1000);
    const battle=window.MossBattle;
    function brush(cx,cy,width){
      const ext=width+7;
      const left=Math.max(0,Math.floor(cx-ext)),right=Math.min(canvasWidth-1,Math.ceil(cx+ext));
      const top=Math.max(0,Math.floor(cy-ext*.72)),bottom=Math.min(H-1,Math.ceil(cy+ext*.72));
      for(let y=top;y<=bottom;y++){
        const dy=(y-cy)/.72;
        const row=y*canvasWidth;
        for(let x=left;x<=right;x++){
          const dx=x-cx,depth=width-Math.sqrt(dx*dx+dy*dy);
          if(depth>field[row+x])field[row+x]=depth;
        }
      }
    }
    function sweep(x1,y1,x2,y2,width){
      const n=Math.max(1,Math.ceil(Math.abs(x2-x1)/3));
      for(let i=1;i<=n;i++)brush(x1+(x2-x1)*i/n,y1+(y2-y1)*i/n,width);
    }
    for(const lane of lanes){
      let px=view.x(battle.pathX(stage,lane,0)),py=-5;
      for(let y=0;y<=273;y+=2){
        const x=view.x(battle.pathX(stage,lane,y));
        const run=compact?(lane===1?13.5:10.1):(lane===1?17:12.4);
        const battleClearance=y>152&&y<236?2.5:0;
        const width=run+battleClearance+2.55*sin(y*.048+lane)+1.55*sin(y*.13+lane*2);
        sweep(px,py,x,y,width);px=x;py=y;
      }
    }
    if(fork){
      let px=view.x(battle.forkX(stage,98)),py=98;
      for(let y=99;y<=128;y++){
        const x=view.x(battle.forkX(stage,y));
        sweep(px,py,x,y,(compact?7.4:9.3)+1.6*sin((y-98)*.1));px=x;py=y;
      }
    }
    return field;
  }
  function gladeGround(c,stage,field,rnd,ground) {
    const width=c.canvas.width,night=stage===3;
    const forest=ground?.forest || (night?[[34,52,60],[41,65,68],[48,75,73],[57,82,74],[64,84,78]]:
      [[48,72,48],[58,82,49],[69,94,55],[82,103,59],[94,112,65]]);
    const trail=ground?.trail || (night?[[69,78,76],[88,91,84],[107,106,94],[119,116,100],[132,128,107]]:
      [[97,96,63],[122,109,70],[151,129,83],[165,142,92],[177,152,99]]);
    const image=c.createImageData(width,H);
    for(let y=0;y<H;y++)for(let x=0;x<width;x++){
      const i=y*width+x;
      const irregular=sin(x*.128+y*.076)+.8*sin(y*.29-x*.06)+.37*sin(x*.69-y*.22);
      const d=field[i]+irregular;
      const meadow=sin((x+y*.22)*.039)+.8*sin(y*.057-x*.028)+.45*sin(x*.119+y*.077);
      let color;
      if(d<1.6){
        const v=meadow+(d+3>0?.6:0);
        color=forest[v<-.98?0:v<-.05?1:v<.84?2:v<1.7?3:4];
        if(d>-.7&&rnd()>.42)color=trail[0];
      }else if(d<4.2)color=rnd()>.60?trail[2]:trail[1];
      else{
        const patch=sin(x*.073-y*.023)+.63*sin(y*.15+x*.069)+.33*sin(x*.21-y*.08);
        color=patch>.87?trail[4]:patch<-.7?trail[2]:trail[3];
      }
      const j=i*4;
      image.data[j]=color[0];image.data[j+1]=color[1];image.data[j+2]=color[2];image.data[j+3]=255;
    }
    c.putImageData(image,0,0);
    const highlights=ground?.specks || (night?['#81938b','#76867a','#699285']:['#97a36d','#a3ac70','#819660']);
    for(let i=0;i<2700*width/W;i++){
      const x=Math.floor(rnd()*width),y=Math.floor(rnd()*H),d=field[y*width+x];
      if(d>4){
        if(rnd()>.86){
          const width=3+Math.floor(rnd()*4);
          rect(c,x+1,y,width,1,ground?.grit[0] || (night?'#688078':'#a79165'));
          rect(c,x,y-1,width-1,1,ground?.grit[1] || (night?'#93978a':'#c3ac7b'));
        }else rect(c,x,y,1+rnd()*3,1,ground?.grit[2] || (night?'#727c76':'#aa9569'));
      }else{
        const glow=highlights[Math.floor(rnd()*3)];
        if(d> -3&&rnd()>.38)rect(c,x,y,2+rnd()*4,1,glow);
        else if(rnd()>.42){
          rect(c,x,y,1,2,glow);rect(c,x+1,y+1,2,1,glow);
        }else rect(c,x,y,2+rnd()*4,1,ground?.specks[0] || (night?'#416065':'#54723e'));
      }
    }
  }
  function riverPath(stage, view=landscape, ford=false){
    const width=view.width,compact=view===portrait;
    const night=stage===3, lane=ford?1:night?2:0,y=ford?82:night?67:83;
    const bx=view.x(window.MossBattle.pathX(stage,lane,y));
    const desktopBanks=night?[[28,-78],[12,-53],[24,-38],[21,-21],[13,-11],[0,0],[-10,9],[-6,21],[14,34],[34,39],[50,53],[70,55],[97,78],[143,94]]:
      [[50,-103],[55,-75],[49,-53],[59,-38],[46,-19],[23,-7],[0,0],[-23,13],[-44,16],[-68,30],[-89,31],[-118,55]];
    const portraitBanks=night?[[22,-77],[14,-51],[20,-36],[17,-20],[10,-9],[0,0],[-8,10],[-3,21],[14,31],[25,43],[45,48],[76,68]]:
      [[30,-98],[24,-74],[29,-54],[38,-37],[36,-22],[18,-9],[0,0],[-18,9],[-30,20],[-48,22],[-71,41]];
    const fordBanks=[[43,-90],[37,-64],[42,-50],[33,-35],[26,-20],[11,-8],[0,0],[-13,6],[-29,11],[-48,22],[-54,40],[-75,54],[-101,52],[-124,68]];
    const points=(ford?fordBanks:compact?portraitBanks:desktopBanks).map(([dx,dy],i)=>[bx+dx,y+dy,(ford?13+3.8*sin(i*1.1):night?7.3+3.1*sin(i*1.9):9+2.9*sin(i*1.8))*(compact?.815:1)]);
    const water=new Float32Array(width*H);
    water.fill(-1000);
    for(let i=1;i<points.length;i++){
      const [ax,ay,aw]=points[i-1],[zx,zy,zw]=points[i],dx=zx-ax,dy=zy-ay;
      for(let yy=Math.max(0,Math.floor(Math.min(ay,zy)-20));yy<=Math.min(H-1,Math.max(ay,zy)+20);yy++)
        for(let xx=Math.max(0,Math.floor(Math.min(ax,zx)-20));xx<=Math.min(width-1,Math.max(ax,zx)+20);xx++){
          const t=Math.max(0,Math.min(1,((xx-ax)*dx+(yy-ay)*dy)/(dx*dx+dy*dy)));
          const d=aw+(zw-aw)*t-Math.hypot(xx-ax-t*dx,yy-ay-t*dy);
          const j=yy*width+xx;if(d>water[j])water[j]=d;
        }
    }
    return {water, lane, y};
  }
  function creek(c,stage,river,rnd,view=landscape) {
    const width=view.width,compact=view===portrait,night=stage===3;
    const colors=night?[[44,70,69],[72,94,91],[39,67,77],[46,83,98],[57,97,111],[72,112,120]]:
      [[63,88,60],[110,119,77],[39,69,67],[49,92,89],[64,112,103],[80,124,111]];
    const data=c.getImageData(0,0,width,H);
    for(let y=0;y<H;y++)for(let x=0;x<width;x++){
      const j=y*width+x,d=river.water[j]+sin(x*.19+y*.21)*.58;
      if(d< -2)continue;
      const bend=sin(x*.063+y*.11)+sin(x*.13+y*.22)*.42;
      const color=colors[d < -1?0:d <.1?1:d<1.5?2:d<3?3:bend>.7?5:bend<-.45?3:4];
      data.data.set(color,j*4);
    }
    c.putImageData(data,0,0);
    for(let i=0;i<2650*width/W;i++){
      const x=Math.floor(rnd()*width),y=Math.floor(rnd()*H),d=river.water[y*width+x];
      if(d>4){
        rect(c,x,y,2+rnd()*Math.min(6,d-2),1,rnd()>.62?(night?'#86acaf':'#a3c6b0'):(night?'#66979f':'#74a99b'));
      }else if(d<0&&d>-4&&rnd()>.5)rect(c,x,y,2+rnd()*3,1,night?'#81978b':'#9ca16a');
    }
    // A timber crossing in the sunlit ravine, a dressed-stone causeway at night.
    const left=[],right=[];
    const last=compact?11:(night?12:14);
    for(let k=-last;k<=last;k++){
      const y=river.y+k,bx=Math.round(view.x(window.MossBattle.pathX(stage,river.lane,y)));
      const half=compact?12:(night?15:16),l=bx-half,r=bx+half;
      left.push([l,y]);right.push([r,y]);
      const row=(k+last)%4;
      rect(c,l,y,r-l+1,1,night?['#667771','#a1a696','#87988b','#829083'][row]:['#635b43','#b69a68','#a0895c','#948054'][row]);
      if(row===2){
        const off=k%3;
        rect(c,l+4+off,y,5,1,night?'#adad99':'#cab47c');rect(c,bx+3,y,4+Math.abs(off),1,night?'#748b81':'#876d4f');
      }
      if(night&&row!==0){
        rect(c,bx+(Math.floor((k+last)/4)%2===0?-5:5),y,1,1,'#697972');
      }
    }
    [left,right].forEach(side=>{
      for(let j=1;j<side.length;j++){
        const [ax,ay]=side[j-1],[bx,by]=side[j];
        seg(c,ax,ay,bx,by,night?'#52655f':'#68583e',2);
        seg(c,ax,ay-3,bx,by-3,night?'#a1aa94':'#b09a6b',1);
      }
      [0,side.length-1].forEach(i=>{
        const [x,y]=side[i];
        rect(c,x-1,y-5,3,7,night?'#647971':'#65533f');
        rect(c,x-2,y-6,5,2,night?'#adb39b':'#beaa79');
      });
    });
  }
  function outcrop(c,x,y,size,night){
    const P=(u,v)=>[x+Math.round(u*size),y+Math.round(v*size)];
    const ink=(pts,color)=>poly(c,pts.map(q=>P(...q)),color);
    const seam=(a,b,color)=>seg(c,...P(...a),...P(...b),color);
    const shade=night?'#354651':'#49594b',face=night?'#586b71':'#6b7966',lit=night?'#899994':'#a1a481',cap=night?'#aab0a0':'#b9ba8e';
    ink([[-24,2],[-21,-7],[-13,-11],[16,-11],[25,-3],[17,3],[-1,6]],night?'#273e42':'#344e3a');
    ink([[-24,0],[-21,-8],[-18,-9],[-18,-17],[-12,-18],[-7,-23],[5,-24],[13,-20],[14,-14],[21,-12],[24,-7],[20,-2],[14,-2],[9,1],[-3,0],[-12,3]],shade);
    ink([[-23,-1],[-20,-7],[-16,-8],[-15,-15],[-10,-17],[-6,-21],[4,-23],[11,-19],[11,-13],[5,-10],[-2,-10],[-4,-3],[-13,0]],face);
    ink([[-19,-10],[-17,-16],[-10,-18],[-7,-22],[5,-24],[12,-20],[8,-18],[-1,-18],[-7,-14],[-14,-13],[-15,-10]],lit);
    ink([[-15,-15],[-10,-18],[-6,-21],[2,-22],[6,-21],[0,-20],[-5,-19],[-6,-17]],cap);
    ink([[0,-8],[4,-13],[11,-14],[14,-16],[20,-12],[14,-10],[11,-7],[6,-7],[4,-5]],lit);
    seam([-14,-10],[-15,-3],shade);seam([-9,-13],[-9,-8],shade);seam([-8,-8],[-11,-6],shade);
    seam([8,-10],[9,-4],shade);seam([0,-16],[4,-17],cap);fern(c,x-13*size,y+size,.6*size,1);
  }
  function oldMill(c,x,y){
    const P=(a,b)=>[x+a,y+b],ink=(points,color)=>poly(c,points.map(v=>P(...v)),color);
    ink([[-21,1],[-13,-5],[11,-4],[22,1],[9,4],[-14,4]],'#344f3c');
    rect(c,x-11,y-20,25,20,'#675c46');rect(c,x-9,y-20,16,19,'#b19e75');
    rect(c,x-8,y-18,3,18,'#d1bb86');rect(c,x-2,y-14,2,14,'#745b43');
    rect(c,x+3,y-9,6,9,'#544e40');rect(c,x+4,y-8,4,8,'#6d624a');
    rect(c,x-9,y-13,6,7,'#3f5147');rect(c,x-8,y-12,4,5,'#48695a');
    rect(c,x-6,y-12,1,6,'#a49468');rect(c,x-9,y-10,7,1,'#ae986c');
    rect(c,x+6,y-31,4,10,'#7f7964');rect(c,x+6,y-32,6,2,'#b0a081');
    ink([[-16,-19],[-11,-25],[-3,-30],[12,-29],[19,-19],[18,-17],[9,-18],[-5,-17],[-15,-16]],'#4e4c3b');
    ink([[-16,-20],[-8,-27],[-3,-30],[10,-29],[4,-23],[-1,-20],[-11,-18]],'#9a6b45');
    ink([[-10,-24],[-3,-29],[9,-29],[6,-27],[-2,-26],[-7,-22]],'#c08e5a');
    ink([[2,-20],[11,-29],[17,-20],[15,-20],[11,-25],[9,-22],[7,-20]],'#725a45');
    [[-10,-22,5],[-5,-25,7],[-5,-21,4],[1,-27,4]].forEach(([u,v,w])=>rect(c,x+u,y+v,w,1,'#d7aa70'));
    rect(c,x-2,y-3,13,2,'#817151');rect(c,x+2,y,11,1,'#81926b');
    // Tilted paddlewheel and open spokes, set just into the water.
    const wx=x-14,wy=y-6;
    const ring=[[-8,-3],[-5,-8],[0,-9],[5,-7],[7,-2],[6,3],[2,7],[-3,8],[-7,5],[-8,-3]];
    for(let i=1;i<ring.length;i++){
      const [a,b]=ring[i-1],[u,v]=ring[i];seg(c,wx+a,wy+b,wx+u,wy+v,'#594e3d',3);
      if(i<5)seg(c,wx+a,wy+b-1,wx+u,wy+v-1,'#c9a56d');
      if(i%2===0)seg(c,wx,wy,wx+u,wy+v,'#96784f',1);
    }
    rect(c,wx-1,wy-1,4,3,'#73593e');rect(c,wx,wy-1,2,1,'#d1b37c');
    [[-7,5,4],[-9,1,3],[3,5,4]].forEach(([u,v,w])=>rect(c,wx+u,wy+v,w,1,'#b2cec0'));
  }
  function standingStone(c,x,y){
    const P=(a,b)=>[x+a,y+b],ink=(points,color)=>poly(c,points.map(v=>P(...v)),color);
    ink([[-17,0],[-10,-6],[5,-6],[17,0],[10,4],[-9,3]],'#263e43');
    ink([[-12,-2],[-8,-6],[7,-6],[10,-1],[7,1],[-11,1]],'#5a706f');
    ink([[-8,-4],[-7,-24],[-5,-32],[-1,-35],[2,-34],[5,-30],[8,-27],[7,-4],[3,-2]],'#46565f');
    ink([[-7,-6],[-6,-24],[-4,-30],[-1,-33],[3,-29],[4,-24],[2,-7]],'#78878a');
    ink([[-6,-22],[-4,-30],[-1,-33],[0,-30],[-3,-26],[-4,-22]],'#b2b7a3');
    ink([[-9,-4],[-5,-7],[4,-6],[8,-4],[4,-3]],'#9ca89a');
    // Crescent rune worn into the face of the moon shrine.
    ink([[-2,-24],[1,-24],[-1,-21],[-2,-19],[-1,-16],[1,-15],[3,-16],[2,-13],[-1,-13],[-4,-16],[-5,-19]],'#506567');
    ink([[-2,-25],[0,-25],[-2,-22],[-3,-19],[-2,-16],[1,-15],[-1,-15],[-4,-17],[-4,-20]],'#b1ccbb');
    seg(c,x+1,y-11,x-2,y-8,'#657873');stone(c,x+12,y+1,.65,false);fern(c,x-8,y+1,.7,0);
  }
  function flowers(c,x,y,night,rnd){
    const stems=night?'#759281':'#81965a';
    for(let i=0;i<5;i++){
      const xx=x+Math.round(rnd()*8-4),yy=y+Math.round(rnd()*5-3);
      rect(c,xx,yy-2,1,3,stems);
      rect(c,xx-1,yy-3,3,1,night?'#b4b8c2':'#dab477');
      rect(c,xx,yy-4,1,2,night?'#d7d4cb':'#f1d694');
    }
  }
  function fieldAt(field,x,y,width=W){
    x=Math.round(x);y=Math.round(y);
    return x<0||x>=width||y<0||y>=H?-1000:field[y*width+x];
  }
  function passScenery(c,stage,field,river,rnd){
    const night=stage===3;
    const items=[],add=(y,paint)=>items.push({y,paint});
    const woods=night?[
      [-5,11,1.3],[13,22,.95],[32,17,.92],[112,5,1.15],[133,14,.9],[156,7,1.09],[166,20,.78],[241,6,1.0],[260,9,.9],[374,12,1.25],[391,26,1.2],
      [3,65,1.22],[27,57,.7],[135,49,.97],[153,39,.72],[245,49,1.02],[269,35,.71],[368,48,1.0],[388,73,.97],
      [-9,107,1.07],[17,116,.81],[122,91,.83],[249,88,.87],[267,78,.63],[380,95,1.05],
      [0,170,1.17],[27,162,.95],[48,147,.68],[224,148,.84],[248,139,1.08],[268,158,.68],[361,158,1.07],[386,148,.87],
      [7,215,.85],[34,208,.72],[127,212,.71],[258,201,.95],[367,204,1.0],[386,195,.84],
      [-2,266,1.25],[25,274,1.1],[57,258,.98],[77,274,.78],[105,283,.73],[302,276,.84],[328,260,.94],[349,279,1.18],[379,263,1.18],[396,282,1.36]
    ]:[
      [-6,31,1.2],[15,26,.76],[97,10,1.01],[114,17,.89],[150,10,1.1],[172,21,.78],[259,8,.95],[281,17,.71],[349,11,.83],[371,21,1.15],[390,13,.83],
      [-4,75,1.12],[19,64,.77],[102,49,.74],[237,47,1.01],[259,56,.78],[341,55,.82],[363,59,.91],[387,72,1.18],
      [14,109,.62],[151,111,.74],[342,104,1.02],[372,115,1.1],[392,107,.93],
      [-9,178,1.17],[14,171,1.03],[35,158,.8],[50,176,.65],[139,168,.67],[241,168,.79],[359,156,.72],[390,177,1.08],
      [13,208,.8],[356,196,.81],[373,222,1.04],[396,209,1.03],[137,227,.63],[242,227,.73],
      [-6,257,1.2],[17,250,.92],[35,273,1.1],[62,267,.9],[81,284,.84],[113,284,.8],[293,282,.95],[325,268,.98],[352,279,1.3],[384,259,1.17],[397,286,1.2]
    ];
    function fits(x,y,w,h,near=0){
      const samples=[[x,y],[x,y-h*.51],[x-w*.72,y-h*.30],[x+w*.72,y-h*.30],[x-w*.46,y-h*.66],[x+w*.46,y-h*.66]];
      return samples.every(([a,b])=>fieldAt(field,a,b)<near && fieldAt(river.water,a,b)<1.9);
    }
    woods.forEach(([x,y,s],i)=>{
      if(!fits(x,y,s*19,s*42,1))return;
      const leafy=night?i%8===5:i%6===1||i%11===8;
      const variant=night?(i%4===0?1:3):(i%3===0?2:i%4===0?1:0);
      add(y,()=>(leafy?broadleaf:tree)(c,x,y,s,variant,i%3===1));
    });
    if(night){
      add(124,()=>standingStone(c,129,124));add(131,()=>{mossRuin(c,146,131,.58);stone(c,137,126,.64,false);});
      add(54,()=>outcrop(c,22,54,1.45,true));
      add(151,()=>{outcrop(c,353,151,.91,true);stone(c,335,152,.72,false);});
      add(225,()=>outcrop(c,47,225,1.22,true));
      add(273,()=>outcrop(c,292,273,.79,true));
      add(88,()=>{mossRuin(c,242,88,.58);stone(c,250,88,.48,false);});
    }else{
      const bx=window.MossBattle.pathX(stage,0,river.y);
      add(64,()=>oldMill(c,Math.round(bx)+65,64));
      add(95,()=>{mossRuin(c,216,95,.9);stone(c,224,95,.65);});
      add(160,()=>{outcrop(c,343,160,1.22,false);stone(c,327,162,.62);});
      add(203,()=>{archRuin(c,139,203);stone(c,149,205,.7);});
      add(244,()=>{outcrop(c,49,244,.91,false);stone(c,29,245,.75);});
    }
    const flowerPatches=night?[[121,148],[244,179],[369,175],[106,113],[232,70],[36,238]]:
      [[137,144],[236,185],[335,177],[150,125],[65,148],[239,227],[119,116]];
    flowerPatches.forEach(([cx,cy])=>{
      for(let i=0;i<7;i++){
        const x=cx+rnd()*18-9,y=cy+rnd()*8-4;
        if(fits(x,y,3,5,-2))add(y,()=>flowers(c,x,y,night,rnd));
      }
    });
    for(let i=0;i<245;i++){
      const x=Math.floor(rnd()*W),y=Math.floor(rnd()*H);
      if(!fits(x,y,3,6,-3)||(y>250&&Math.abs(x-192)<74))continue;
      const k=rnd(),s=.38+rnd()*.52;
      if(k<.56)add(y,()=>fern(c,x,y,s,k<.24));
      else if(k<.80)add(y,()=>stone(c,x,y,s,!night));
      else if(k<.89)add(y,()=>mushroom(c,x,y));
    }
    items.sort((a,b)=>a.y-b.y).forEach(item=>item.paint());
  }
  function gatehouse(c,night,x=192){
    const y=268;
    const P=(u,v)=>[x+u,y+v],ink=(points,col)=>poly(c,points.map(p=>P(...p)),col);
    const block=(u,v,w,h,col)=>rect(c,x+u,y+v,w,h,col);
    const pen=(u,v,a,b,col,n=1)=>seg(c,...P(u,v),...P(a,b),col,n);
    const dark=night?'#263944':'#35483f',deep=night?'#1e2d38':'#263a32';
    const base=night?'#566775':'#667461',shade=night?'#415360':'#4e6253';
    const lit=night?'#8a9698':'#96a18a',glint=night?'#aab1a9':'#bdc1a0';
    const roof=night?'#48656b':'#785e47',roofLit=night?'#708d8b':'#aa8057';
    ink([[-73,18],[-60,7],[-34,-1],[32,-1],[51,5],[74,17],[74,24],[-71,24]],deep);
    for(const dir of [-1,1]){
      const local=(u,v)=>[x+u*dir,y+v],quad=(points,color)=>poly(c,points.map(q=>local(...q)),color);
      quad([[29,9],[39,4],[49,8],[60,13],[71,15],[73,22],[29,23]],shade);
      quad([[31,8],[38,3],[50,6],[59,11],[71,13],[73,16],[59,14],[49,10],[39,7],[31,11]],lit);
      quad([[32,12],[39,8],[49,11],[58,15],[71,17],[73,20],[60,18],[49,14],[40,11],[34,14]],base);
      for(let i=0;i<4;i++){
        const a=39+i*8,b=5+i*2.7;
        quad([[a,b],[a,b-3],[a+5,b-2],[a+5,b+1]],lit);
        quad([[a,b-3],[a+1,b-4],[a+5,b-3],[a+5,b-2]],glint);
        const [u,v]=local(a+1,b+6);rect(c,u,v,1,3,dark);
      }
    }
    // A single vaulted passage: the converging path ends directly in the dark arch.
    ink([[-27,20],[-27,1],[-20,-7],[-13,-11],[13,-11],[20,-7],[27,1],[27,20]],deep);
    ink([[-23,20],[-23,-1],[-16,-8],[16,-8],[23,-1],[23,20]],shade);
    ink([[-20,20],[-20,-1],[-15,-6],[15,-6],[20,-1],[20,20]],base);
    ink([[-13,21],[-13,3],[-10,-1],[-6,-4],[6,-4],[10,-1],[13,3],[13,21]],deep);
    ink([[-11,21],[-11,4],[-8,1],[-5,-2],[5,-2],[9,1],[11,4],[11,21]],night?'#263a45':'#36463b');
    ink([[-11,21],[-7,12],[-4,10],[4,10],[8,12],[12,21]],night?'#7b827a':'#92886d');
    block(-7,13,14,1,shade);block(-9,17,18,1,shade);pen(-3,13,-5,20,lit);pen(3,14,5,20,base);
    // Individual wedge stones leave a pale, easily readable arch silhouette.
    ink([[-16,11],[-16,4],[-13,2],[-13,10]],lit);ink([[-16,3],[-13,-2],[-10,0],[-13,3]],glint);
    ink([[-12,-3],[-8,-7],[-5,-5],[-10,-1]],lit);ink([[-7,-7],[-2,-8],[-1,-5],[-5,-5]],glint);
    ink([[-2,-9],[2,-9],[2,-5],[-1,-4]],lit);ink([[3,-8],[8,-7],[6,-4],[3,-5]],glint);
    ink([[9,-6],[13,-3],[11,0],[7,-3]],lit);ink([[14,-2],[16,3],[14,5],[12,1]],glint);
    block(14,5,3,7,lit);block(-16,12,3,8,base);block(14,13,3,8,base);
    ink([[-23,-7],[-18,-12],[-13,-13],[-8,-15],[8,-15],[14,-12],[21,-10],[24,-6],[14,-8],[-12,-8]],dark);
    ink([[-19,-10],[-13,-13],[-9,-14],[8,-14],[16,-11],[19,-9],[7,-10],[-12,-10]],roof);
    block(-12,-12,21,1,roofLit);block(-9,-14,17,1,lit);
    // Towers with narrow eaves, masonry seams and two house banners.
    for(const dir of [-1,1]){
      const a=dir*26;
      ink([[a-9,20],[a-9,-6],[a-6,-10],[a+5,-10],[a+9,-6],[a+9,20]],dark);
      block(a-7,-7,14,27,base);block(a+3,-6,4,26,shade);block(a-7,-6,2,24,lit);
      [0,5,10,15].forEach((v,k)=>{
        block(a-6,v,12,1,shade);block(a+(k%2?1:-3),v+1,1,3,shade);
      });
      block(a-2,-5,3,5,deep);block(a-2,-6,4,1,lit);block(a+1,-4,1,5,glint);
      ink([[a-11,-7],[a-11,-10],[a-8,-12],[a-7,-17],[a-4,-16],[a-4,-20],[a+3,-20],[a+3,-17],[a+7,-18],[a+7,-13],[a+11,-11],[a+11,-8],[a+7,-6],[a-8,-6]],dark);
      ink([[a-11,-10],[a-7,-13],[a-3,-20],[a,-23],[a+3,-19],[a+7,-13],[a+10,-10],[a+6,-9],[a-7,-8]],roof);
      ink([[a-9,-11],[a-4,-16],[a-2,-20],[a,-22],[a-1,-16],[a-5,-11]],roofLit);
      block(a-9,-10,11,1,lit);block(a-4,-14,4,1,roofLit);
      block(a-1,-25,2,4,shade);block(a-1,-25,2,1,night?'#c5b88a':'#dab26e');
      block(a-4,9,8,2,dark);
      ink([[a-3,11],[a+3,11],[a+3,18],[a+1,20],[a,19],[a-2,21],[a-3,19]],night?'#395d69':'#456b58');
      block(a-2,11,1,7,night?'#749794':'#8baa77');block(a,13,2,2,'#d0b779');
      block(a-8,20,17,2,lit);
    }
    // Gold crownstone above the opening ties both towers to a single entrance.
    block(-1,-18,3,5,'#8e805e');ink([[-4,-15],[-1,-16],[0,-19],[2,-16],[4,-15],[2,-14],[-1,-14]],'#d6ba76');
  }
  function woodlandGlade(c,stage){
    const rng=random(stage===2?86132:82047),field=trackField(stage),river=riverPath(stage);
    gladeGround(c,stage,field,rng);
    creek(c,stage,river,rng);
    passScenery(c,stage,field,river,rng);
    gatehouse(c,stage===3);
  }
  function create(stage) {
    const canvas=document.createElement('canvas');
    canvas.width=W;canvas.height=H;
    const c=canvas.getContext('2d',{alpha:false});
    c.imageSmoothingEnabled=false;
    const rnd=random(3804+stage*97);
    if(stage===1){
      floor(c,rnd);
      singlePath(c,random(1194+stage*69));
      singleScenery(c,rnd);
      singleFort(c,rnd);
    }else{
      woodlandGlade(c, stage);
    }
    return canvas;
  }
  function lamp(c,x,y,t){
    rect(c,x-1,y+1,3,6,'#4e4b38');rect(c,x-2,y+2,5,2,'#303d35');rect(c,x-1,y+2,3,1,'#b48e54');
    const lift=Math.sin(t*7+x)>0?-1:0;
    rect(c,x-2,y-2,5,3,'#c17f41');rect(c,x-1,y-4+lift,3,4-lift,'#e6a650');
    rect(c,x,y-3+lift,2,4,'#ffdb83');rect(c,x,y-1,1,2,'#fff0ac');
  }
  function draw(c,stage=1,time=0) {
    stage=Number(stage);
    if(stage!==2&&stage!==3)stage=1;
    if(!scenes.has(stage))scenes.set(stage,create(stage));
    c.save();
    c.imageSmoothingEnabled=false;
    c.drawImage(scenes.get(stage),0,0);
    const anchors=stage===1?[164,220]:[170,214];
    for(const x of anchors)lamp(c,x,stage===1?256:267,time);
    const dots=stage===1?[[131,105],[77,158],[260,67],[303,159],[49,225],[266,219],[127,46],[55,87]]:
      [[137,92],[23,154],[339,90],[245,200],[48,222],[139,222],[354,56]];
    drawFireflies(c,dots,time);
    c.restore();
  }
  function drawFireflies(c,dots,time){
    for(let i=0;i<dots.length;i++){
      const [x,y]=dots[i],wave=sin(time*1.1+i*3.23);
      if(wave<-.2)continue;
      const xx=Math.round(x+sin(time*.53+i)*3),yy=Math.round(y+sin(time*.8+i*2.7)*2);
      rect(c,xx,yy,1,1,wave>.68?'#ead899':'#adc487');
      if(wave>.92)rect(c,xx-1,yy+1,1,1,'#6f966b');
    }
  }
  // Portrait levels use their own 228-pixel composition. Props and sprites
  // keep their native pixel proportions; only travel coordinates are projected.
  function portraitScenery(c,stage,field,river,rnd){
    const night=stage===3,items=[];
    const add=(y,paint)=>items.push({y,paint});
    const free=(x,y)=>fieldAt(field,x,y,portrait.width)<.6 && fieldAt(river.water,x,y,portrait.width)<1.8;
    const sunTrees=[
      [-7,36,.94],[5,18,.61],[57,8,.78],[87,12,.84],[95,28,.62],[143,4,.83],[153,28,.78],[170,12,.68],[223,16,.91],[236,39,1.08],
      [-5,81,1.02],[11,65,.56],[147,55,.69],[202,60,.79],[219,70,.93],[238,61,.87],
      [3,132,.83],[83,101,.65],[144,85,.65],[214,109,1.0],[230,119,.84],
      [-3,170,1.03],[13,158,.68],[78,151,.70],[153,161,.60],[213,155,.75],[231,168,.85],
      [-3,210,.91],[16,216,.59],[149,204,.68],[212,206,.64],[233,212,.94],
      [-3,254,1.10],[20,267,.90],[39,279,.8],[59,278,.63],[165,280,.72],[186,272,.79],[211,265,.91],[230,278,1.1]
    ];
    const moonTrees=[
      [-5,23,1.04],[11,28,.65],[76,12,.9],[97,24,.85],[160,12,.85],[171,34,.72],[226,20,.96],[237,34,1.01],
      [-9,72,.80],[82,61,.85],[94,48,.67],[153,57,.83],[233,63,.63],
      [0,113,.69],[75,85,.78],[153,100,.66],[223,106,.73],
      [-5,157,.95],[14,145,.65],[143,142,.76],[211,161,.91],[231,160,.94],
      [-3,206,.87],[11,194,.63],[79,207,.68],[150,202,.76],[229,208,.88],
      [-6,263,1.14],[13,270,.97],[37,264,.81],[52,278,.69],[178,272,.70],[193,266,.81],[218,271,1.01],[236,259,.97]
    ];
    (night?moonTrees:sunTrees).forEach(([x,y,size],i)=>{
      const r=size*13;
      if(![[x,y],[x,y-size*22],[x-r,y-size*13],[x+r,y-size*13]].every(([px,py])=>free(px,py)))return;
      const oak=night?i%9===1:i%6===1||i%11===5;
      const tone=night?(i%4?3:1):(i%3?0:2);
      add(y,()=>(oak?broadleaf:tree)(c,x,y,size,tone,i%3===0));
    });
    if(night){
      add(127,()=>standingStone(c,74,127));
      add(132,()=>{stone(c,78,129,.8,false);mossRuin(c,88,132,.41);});
      add(66,()=>outcrop(c,6,66,.89,true));
      add(151,()=>outcrop(c,216,151,.78,true));
      add(226,()=>outcrop(c,14,226,.86,true));
      add(84,()=>{mossRuin(c,143,84,.58);stone(c,149,84,.55,false);});
    }else{
      add(55,()=>oldMill(c,84,55));
      add(94,()=>{mossRuin(c,136,94,.66);stone(c,143,95,.47);});
      add(184,()=>outcrop(c,216,184,.91,false));
      add(210,()=>{archRuin(c,82,210);stone(c,89,211,.57);});
      add(245,()=>outcrop(c,23,245,.75,false));
    }
    const flowersAt=night?[[73,154],[145,169],[214,164],[74,139],[142,61],[18,232]]:
      [[75,132],[146,184],[210,164],[20,152],[73,117],[148,223]];
    for(const [x,y] of flowersAt){
      for(let i=0;i<4;i++){
        const xx=x+rnd()*14-7,yy=y+rnd()*8-4;
        if(free(xx,yy)&&free(xx,yy-3))add(yy,()=>flowers(c,xx,yy,night,rnd));
      }
    }
    for(let i=0;i<150;i++){
      const x=Math.floor(rnd()*portrait.width),y=Math.floor(rnd()*H);
      if(!free(x,y)||!free(x,y-4)||(y>250&&Math.abs(x-114)<50))continue;
      const k=rnd(),size=.36+rnd()*.49;
      if(k<.55)add(y,()=>fern(c,x,y,size,k<.21));
      else if(k<.83)add(y,()=>stone(c,x,y,size,!night));
      else if(k<.89)add(y,()=>mushroom(c,x,y));
    }
    items.sort((a,b)=>a.y-b.y).forEach(item=>item.paint());
  }
  const portraitScenes=new Map();
  function createPortrait(stage){
    const canvas=document.createElement('canvas');
    canvas.width=portrait.width;canvas.height=H;
    const c=canvas.getContext('2d',{alpha:false});
    c.imageSmoothingEnabled=false;
    const rng=random(stage===2?4111:61419);
    const field=trackField(stage,portrait),river=riverPath(stage,portrait);
    gladeGround(c,stage,field,rng);
    creek(c,stage,river,rng,portrait);
    portraitScenery(c,stage,field,river,rng);
    gatehouse(c,stage===3,114);
    return canvas;
  }
  // Each mission has a set of painted buildings in its own landscape. The paths
  // are always sampled from the battlefield rather than drawn over the combat.
  function workshop(c,x,y,scale=1){
    const xy=(u,v)=>[x+Math.round(u*scale),y+Math.round(v*scale)];
    const ink=(color,coords)=>poly(c,coords.map(pt=>xy(...pt)),color);
    const block=(color,u,v,w,h)=>rect(c,...xy(u,v),w*scale,h*scale,color);
    const pen=(color,u,v,a,b,n=1)=>seg(c,...xy(u,v),...xy(a,b),color,Math.max(1,Math.round(n*scale)));
    return {ink,block,pen};
  }
  function pavilion(c,x,y,size,red=false){
    const {ink,block,pen}=workshop(c,x,y,size);
    const dark='#3a4236',hem=red?'#8f534b':'#576f66',shade=red?'#a36755':'#8c997b',face=red?'#c98662':'#b4b28b',light=red?'#ddb078':'#d6c99e';
    ink('#31463b',[[-23,1],[-13,-5],[13,-4],[23,1],[9,4],[-14,3]]);
    pen('#7c7352',-13,-16,-23,0);pen('#776c50',11,-17,23,0);
    ink(dark,[[-20,-1],[-13,-15],[-7,-23],[5,-24],[13,-16],[19,-1],[5,1],[-2,0],[-13,2]]);
    ink(hem,[[-19,-1],[-7,-22],[5,-23],[18,-2],[6,0],[-5,-1],[-13,1]]);
    ink(face,[[-18,-3],[-7,-21],[4,-23],[-4,-3],[-9,-4],[-14,-2]]);
    ink(shade,[[-4,-3],[4,-22],[8,-13],[12,-2],[7,-2],[0,-3]]);
    ink(light,[[-15,-6],[-8,-19],[-5,-21],[2,-22],[-10,-7]]);
    ink('#45483a',[[4,-19],[8,-6],[10,-2],[0,-2],[3,-12]]);
    pen(hem,-2,-18,-9,-5);pen(light,5,-21,12,-4);
    block(dark,3,-27,2,6);block('#e7c889',3,-28,2,2);
    block('#483e35',-10,0,9,3);block('#8a724a',-10,0,7,1);
  }
  function pennant(c,x,y,s,warm){
    const {ink,block,pen}=workshop(c,x,y,s),dark=warm?'#724550':'#385858',mid=warm?'#aa6656':'#577d73',light=warm?'#c9886e':'#87a08d';
    ink('#3e4539',[[-7,1],[-3,-2],[8,-1],[9,1],[3,3]]);
    block('#504735',-2,-30,3,31);block('#a69162',-2,-30,1,29);
    ink('#d7b979',[[-3,-32],[-1,-35],[1,-32],[-1,-30]]);
    pen('#684f3e',-5,-28,11,-29,2);pen('#c7a676',-5,-29,11,-30);
    ink(dark,[[-1,-28],[11,-29],[12,-24],[11,-18],[13,-12],[9,-14],[7,-9],[5,-13],[1,-12],[1,-21]]);
    ink(mid,[[0,-27],[10,-28],[9,-21],[11,-15],[8,-17],[6,-13],[4,-17],[1,-16]]);
    pen(light,1,-26,1,-18);pen(light,3,-27,8,-27);
    ink('#e0b778',[[4,-22],[6,-25],[8,-22],[6,-18]]);block(mid,6,-23,1,3);
  }
  function benchRock(c,x,y,s,palette){
    const {ink,pen}=workshop(c,x,y,s),[dark,mid,top,face,edge]=palette;
    ink(dark,[[-19,-2],[-16,-12],[-10,-14],[-9,-19],[8,-20],[14,-16],[15,-12],[22,-10],[24,-3],[17,0],[7,2],[-11,1]]);
    ink(mid,[[-17,-2],[-15,-11],[-8,-12],[-7,-18],[7,-18],[12,-15],[12,-10],[20,-9],[21,-4],[13,-2],[3,0],[-10,0]]);
    ink(top,[[-17,-10],[-13,-14],[-10,-14],[-8,-19],[7,-20],[14,-16],[8,-13],[0,-14],[-4,-12],[-5,-8],[-13,-7]]);
    ink(edge,[[-11,-14],[-8,-19],[6,-20],[12,-17],[5,-17],[-2,-17],[-7,-15],[-9,-13]]);
    ink(top,[[-6,-7],[0,-12],[9,-12],[14,-11],[20,-10],[20,-8],[13,-6],[5,-7],[-2,-5]]);
    ink(face,[[0,-4],[7,-6],[13,-5],[15,-7],[21,-8],[20,-3],[8,0],[1,1]]);
    pen(face,-10,-11,-11,-3);pen(dark,-4,-7,-4,-3);pen(dark,13,-5,13,-2);
    pen(edge,2,-11,8,-11);pen(mid,-10,-2,-5,-3);
  }
  function brazier(c,x,y,s){
    const {ink,block,pen}=workshop(c,x,y,s);
    ink('#303d3c',[[-6,0],[-5,-7],[4,-7],[6,0],[3,2],[-4,2]]);
    block('#756e61',-4,-6,8,7);block('#aaa48a',-4,-5,3,5);
    ink('#483f3f',[[-8,-12],[8,-12],[7,-8],[4,-5],[-4,-5],[-7,-8]]);
    pen('#a79172',-7,-11,6,-11);block('#947656',-4,-8,3,1);
    ink('#ad684b',[[-6,-12],[-5,-17],[-3,-15],[-2,-20],[1,-24],[2,-18],[4,-20],[5,-17],[6,-13],[3,-11],[-3,-11]]);
    ink('#de9a58',[[-4,-12],[-3,-17],[-1,-15],[1,-21],[2,-16],[4,-16],[4,-12]]);
    ink('#efca79',[[-3,-12],[0,-17],[1,-15],[3,-15],[2,-12]]);
  }
  function signalTower(c,x,y,s){
    const {ink,block,pen}=workshop(c,x,y,s);
    ink('#3a4541',[[-17,1],[-12,-5],[9,-5],[19,0],[15,3],[-8,4]]);
    ink('#465453',[[-11,0],[-9,-18],[-7,-25],[7,-25],[9,-17],[12,0],[5,2],[-8,2]]);
    ink('#8f9383',[[-9,0],[-7,-17],[-6,-24],[2,-24],[3,-5],[-1,0]]);
    ink('#65786d',[[2,-24],[6,-24],[10,0],[3,2]]);
    pen('#b7b69a',-7,-15,-9,-2);block('#637368',-6,-10,11,1);block('#58675d',-1,-9,1,6);
    block('#445655',-11,-23,22,4);block('#c4be9e',-10,-24,19,2);
    brazier(c,x,y-24*s,s*.87);
  }
  function hoist(c,x,y,s){
    const {ink,block,pen}=workshop(c,x,y,s);
    ink('#404842',[[-16,1],[-7,-3],[9,-2],[18,1],[13,3],[-9,4]]);
    pen('#453e37',-10,-1,-5,-30,4);pen('#957b55',-10,-1,-5,-30,2);pen('#4c433b',5,-1,-3,-30,4);pen('#ae8b61',5,-2,-3,-29,2);
    pen('#7f6a4e',-8,-10,1,-18,2);pen('#4b423a',-3,-26,14,-38,4);pen('#b59b70',-3,-27,14,-38,2);
    pen('#705940',-4,-20,11,-35,2);pen('#5f5244',12,-35,12,-13);pen('#bcab85',13,-35,13,-14);
    block('#4e4c40',11,-38,5,4);block('#b09b74',12,-38,3,2);
    pen('#8e8162',9,-13,13,-15);pen('#8e8162',13,-15,17,-12);
    ink('#3f4543',[[7,-13],[18,-13],[17,-5],[10,-5]]);ink('#8a7858',[[8,-12],[17,-12],[16,-6],[10,-6]]);
    block('#b8a47a',9,-12,8,1);block('#56615c',11,-10,4,3);
    block('#5f5140',-12,-1,20,2);block('#9a8864',-13,-2,19,2);
  }
  function oreCart(c,x,y,s){
    const {ink,pen,block}=workshop(c,x,y,s);
    pen('#59584e',-14,4,14,1);pen('#82857a',-14,3,14,0);
    ink('#43494a',[[-11,-11],[9,-12],[10,-8],[8,-2],[-6,0]]);
    ink('#797966',[[-9,-9],[7,-10],[5,-3],[-5,-2]]);
    ink('#535863',[[-9,-11],[-6,-15],[-3,-14],[0,-17],[3,-14],[7,-14],[9,-10]]);
    pen('#95a2a3',-6,-14,-4,-14);pen('#acb2a7',-1,-16,1,-16);
    pen('#b0a387',-10,-10,8,-11);pen('#615c51',-7,-6,6,-7);
    [-4,5].forEach(u=>{block('#383e3e',u-1,-2,4,4);block('#a3987a',u,-1,2,1)});
  }
  function kiln(c,x,y,s){
    const {ink,block,pen}=workshop(c,x,y,s);
    ink('#523f36',[[-19,0],[-10,-4],[12,-4],[20,1],[12,4],[-12,3]]);
    ink('#604c43',[[-14,0],[-14,-11],[-10,-17],[-4,-20],[-1,-23],[4,-23],[7,-19],[11,-17],[15,-10],[16,0],[8,2],[-7,2]]);
    ink('#b37c58',[[-13,-1],[-12,-11],[-9,-16],[-4,-19],[0,-21],[4,-21],[6,-17],[10,-14],[10,-3],[6,0],[-6,1]]);
    ink('#8f624e',[[1,-20],[6,-18],[10,-16],[14,-10],[15,-1],[8,1],[5,-2],[5,-13]]);
    ink('#c7976b',[[-11,-12],[-8,-17],[-4,-19],[0,-20],[3,-19],[1,-16],[-4,-15],[-8,-11]]);
    block('#674e43',-3,-31,8,10);block('#b3825d',-2,-30,4,9);block('#d1a878',-3,-32,7,2);
    ink('#62453b',[[-8,1],[-8,-5],[-6,-10],[-3,-12],[1,-12],[4,-8],[5,-3],[5,1]]);
    ink('#352e30',[[-7,0],[-6,-6],[-3,-10],[0,-10],[3,-7],[4,0]]);
    ink('#c47842',[[-5,0],[-5,-4],[-3,-3],[-1,-7],[1,-5],[2,-1],[3,-3],[3,0]]);
    block('#efbb73',-3,-2,3,2);pen('#84543f',-12,-6,-9,-6);pen('#c18b60',7,-11,11,-11);
    block('#c29b70',-10,1,18,1);block('#856f51',-9,2,17,1);
  }
  function belfry(c,x,y,s){
    const {ink,block,pen}=workshop(c,x,y,s);
    ink('#39474b',[[-17,0],[-8,-7],[8,-6],[18,0],[10,4],[-13,3]]);
    block('#45525c',-11,-30,5,30);block('#45525c',6,-31,5,31);
    block('#84908b',-10,-29,3,27);block('#737f7f',7,-30,2,28);
    [-22,-15,-8].forEach(v=>{block('#596763',-10,v,4,1);block('#556667',6,v,4,1)});
    pen('#514c40',-6,-25,7,-25,3);block('#b4a07b',-1,-23,2,4);
    ink('#544d44',[[-7,-7],[-7,-10],[-5,-13],[-4,-18],[-2,-20],[2,-20],[4,-17],[4,-13],[7,-9],[7,-7],[4,-6],[-5,-6]]);
    ink('#ab8d62',[[-6,-9],[-3,-14],[-3,-18],[0,-19],[2,-17],[2,-12],[5,-9],[4,-8],[-4,-8]]);
    pen('#d4be89',-4,-9,4,-9);pen('#cfb484',-3,-15,-2,-17);block('#bd9c70',0,-7,2,3);
    ink('#394c59',[[-15,-28],[-14,-31],[-9,-34],[-2,-43],[0,-48],[2,-42],[9,-34],[15,-30],[14,-27],[3,-29],[-7,-28]]);
    ink('#66868a',[[-14,-30],[-8,-35],[-2,-43],[0,-47],[-1,-38],[-6,-32],[-2,-32],[-6,-30]]);
    ink('#95a9a0',[[-12,-31],[-7,-35],[-2,-43],[-2,-40],[-6,-34],[-8,-32]]);
    pen('#899792',-11,-29,11,-29);block('#c4ad83',-1,-49,2,3);
    block('#526862',-13,-2,26,4);block('#a0a698',-12,-3,23,2);block('#697870',-14,2,29,2);
  }
  function redoubt(c,x,y,s){
    const {ink,block,pen}=workshop(c,x,y,s);
    ink('#393c40',[[-16,1],[-10,-4],[11,-4],[19,0],[16,3],[-7,4]]);
    ink('#3f4850',[[-12,1],[-12,-25],[-9,-28],[-5,-30],[5,-30],[11,-27],[12,-24],[12,1],[5,3],[-7,3]]);
    ink('#788482',[[-10,0],[-10,-24],[-6,-26],[2,-26],[2,1],[-2,2]]);
    ink('#566366',[[2,-26],[8,-26],[10,-24],[10,0],[3,2]]);
    [-19,-13,-7,-2].forEach((v,i)=>{block('#4c5c60',-10,v,19,1);block('#4c5c60',i%2?0:-6,v+1,1,3);block('#88918a',-9,v+1,3,1)});
    ink('#3d4249',[[-14,-24],[-14,-30],[-12,-31],[-12,-36],[-8,-36],[-8,-32],[-4,-33],[-4,-37],[1,-37],[1,-32],[6,-32],[6,-36],[10,-35],[10,-31],[14,-30],[14,-25],[5,-23],[-8,-23]]);
    pen('#a7957d',-13,-25,-7,-24);pen('#8b9189',-7,-24,7,-24);block('#baab8b',-12,-36,4,1);block('#acaa93',-4,-37,5,1);block('#948e80',6,-36,4,1);
    block('#3e3839',-6,-18,4,9);block('#bb8054',-5,-16,2,5);block('#e7b66c',-5,-15,1,3);block('#42474b',4,-16,2,6);
    block('#433c3e',-4,-6,7,3);ink('#975e51',[[-3,-4],[2,-4],[2,4],[-1,2],[-3,5]]);
    block('#cab184',-2,-4,1,4);
  }
  function hewnBlocks(c,x,y,s){
    const {ink,pen}=workshop(c,x,y,s);
    function stoneBlock(a,b,w,h){
      const shape=(color,points)=>ink(color,points.map(([u,v])=>[a+u,b+v]));
      shape('#465252',[[0,0],[0,-h],[4,-h-3],[w+4,-h-3],[w+4,-2],[w,0]]);
      shape('#899288',[[0,-h],[w,-h],[w,0],[0,0]]);
      shape('#aeb2a1',[[0,-h],[4,-h-3],[w+4,-h-3],[w,-h]]);
      shape('#65756f',[[w,-h],[w+4,-h-3],[w+4,-2],[w,0]]);
      pen('#929a8f',a+1,b-h+1,a+w-2,b-h+1);
    }
    stoneBlock(-11,-1,9,5);stoneBlock(0,-1,10,5);stoneBlock(-7,-8,12,4);stoneBlock(3,3,7,3);
  }
  function drystack(c,x,y,s){
    const {ink,block,pen}=workshop(c,x,y,s);
    ink('#5b4c3a',[[-12,0],[-8,-5],[12,-4],[14,0],[7,2],[-8,2]]);
    for(let i=0;i<3;i++){
      const left=-11+2*i,top=-3-3*i,w=20-3*i;
      block('#774f3e',left,top,w,3);block('#b77a51',left,top,w,1);
      for(let j=2;j<w;j+=4)block('#905e45',left+j,top+1,1,1);
    }
    pen('#d19b69',-7,-9,4,-9);
  }
  // Low outer walls sit on the margins of the last battlefield, leaving the
  // gate itself and every route standing clean against the quieter cobbles.
  function curtain(c,x,y,s){
    const {ink,pen,block}=workshop(c,x,y,s);
    ink('#373e45',[[-13,0],[-13,-11],[13,-16],[14,-3],[-1,1]]);
    ink('#64716e',[[-11,-1],[-11,-10],[12,-14],[12,-4],[1,-1]]);
    pen('#a3a18a',-12,-11,12,-16,2);pen('#768078',-12,-9,12,-14);
    for(let i=0;i<5;i++){
      const a=-11+i*5,b=-12-i;
      block('#455259',a,b-3,4,4);block('#93988a',a,b-4,4,1);block('#6c7774',a,b-3,2,3);
      if(i%2===0)block('#48555a',a+1,b+5,1,3);
    }
    pen('#566260',-10,-3,10,-7);
  }
  function garrisonColors(c){
    for(const dir of [-1,1]){
      const x=114+dir*26,{ink,block}=workshop(c,x,268);
      ink('#694b49',[[-4,8],[4,8],[4,18],[1,21],[0,19],[-3,21],[-4,18]]);
      ink('#995f51',[[-3,9],[2,9],[2,18],[0,17],[-2,19],[-3,18]]);
      block('#cfa77d',-3,9,1,8);block('#cfad77',0,11,2,4);block('#cfad77',-1,12,4,1);
    }
  }
  function hoofprints(c,stage){
    for(let i=0;i<6;i++){
      const y=98+i*6,x=portrait.x(window.MossBattle.pathX(stage,2,y))+(i%2?-6:1);
      rect(c,x-1,y,2,1,'#897f61');rect(c,x+2,y,1,2,'#897f61');rect(c,x,y+1,1,2,'#92866b');
    }
  }
  function groundPaint(forest,trail,specks,grit){
    const rgb=swatch=>[0,2,4].map(ch=>parseInt(swatch.slice(ch,ch+2),16));
    return {forest:forest.split(' ').map(rgb),trail:trail.split(' ').map(rgb),
      specks:specks.split(' ').map(s=>'#'+s),grit:grit.split(' ').map(s=>'#'+s)};
  }
  const missionGround={
    2:groundPaint('2e5350 385b51 446954 527754 63845b','546c57 827f61 9e906e b0a27e b8ae87','668d71 8d9f76 8ba27c','8c896d c4bc98 9c9979'),
    4:groundPaint('374d50 425758 526661 64756c 74806d','536865 788882 919d90 a4a998 b8b7a1','6b807b 97a995 b1af8e','8a9888 c1c3ac 95a290'),
    5:groundPaint('3a4849 475350 536159 626d60 707b68','606d65 83867a 969789 a4a496 b4b3a5','596c64 838a79 929985','999a8b c3bcaa 878c83'),
    6:groundPaint('534e40 696143 786d4c 897b53 998759','7e634f 956e55 ab7a5a bd8c65 ce9c72','746a50 9f8c64 a99b70','aa785d d5ad7f b98666'),
    7:groundPaint('394e59 4a626b 587078 6b8286 869693','677b80 83918e 99a6a0 abafa4 b2b7ac','708886 92a8a4 a8b6b0','92a29c c9cab7 a4afa9'),
    8:groundPaint('374e42 415843 53664b 627450 718158','5c674c 777657 8c8663 9f936e aba07a','607657 8c976b 8a9b70','908562 b9af86 9a8f6c'),
    9:groundPaint('323d44 3c474c 4a5254 565d5a 65695e','50575a 656a68 727874 878a80 96968a','526460 727b70 938978','777b72 a1a093 767c75')
  };
  const limestone=['#414f52','#83938b','#a5aea0','#657a76','#c2c3ad'];
  const shale=['#414b4e','#77817c','#939b90','#596967','#aeb4a4'];
  const redMud=['#644f41','#a37454','#c59162','#85634b','#d5a77a'];
  const glacial=['#425762','#809498','#b1c1bb','#607981','#d0d4c5'];
  const cinder=['#353d45','#646c6a','#838980','#515e5c','#a39d88'];
  pineColors.push(
    ['#32474a','#425958','#526a66','#668079','#7e9387','#a1b29d'],
    ['#3b4d46','#4e6052','#5b6d59','#738266','#859070','#a7a786'],
    ['#374c58','#4d6574','#65818b','#7a949c','#99aba9','#c0c9bd'],
    ['#463f37','#5d5643','#706744','#887b50','#a99560','#b7a671']
  );
  function reeds(c,x,y,size,straw=false){
    const {pen,block}=workshop(c,x,y,size),leaf=straw?'#977d56':'#68845e',light=straw?'#c3a472':'#a0ab72';
    [[-4,-6],[-3,-11],[0,-9],[2,-13],[4,-9],[6,-8]].forEach(([u,v],i)=>{
      pen(leaf,i%3,0,u,v);pen(light,(u+1)*.52,v*.63,u,v+1);
      if(i===1||i===3){block('#805f47',u,v-2,2,3);block('#ad8c62',u,v-2,1,1)}
    });
  }
  function snag(c,x,y,s){
    const {ink,pen}=workshop(c,x,y,s);
    ink('#424543',[[-5,1],[-2,-3],[-1,-13],[-4,-23],[-3,-24],[0,-18],[2,-29],[4,-31],[3,-17],[9,-21],[10,-20],[7,-16],[3,-14],[2,-5],[6,-1],[3,0],[0,-1]]);
    pen('#7e7b6c',0,-2,1,-14);pen('#8f8570',4,-17,8,-20);pen('#787464',-2,-20,-3,-23);
  }
  function timberRail(c,x,y,count){
    for(let i=0;i<count;i++){
      const u=x+i*5,v=y+Math.round(i*.95);
      rect(c,u,v-6,3,7,'#594e3f');rect(c,u,v-6,1,6,'#ad9870');rect(c,u+1,v-8,1,2,'#aa8d64');
      if(i===count-1)break;
      seg(c,u+1,v-4,u+6,v-3,'#7c684f',2);seg(c,u+1,v-4,u+6,v-3,'#a89064');
    }
  }
  function tileFooting(c,field,id,rnd){
    if(id!==5&&id!==9)return;
    for(let y=2;y<262;y+=id===9?7:11){
      for(let x=Math.floor(rnd()*8);x<portrait.width;x+=11+Math.floor(rnd()*5)){
        const d=fieldAt(field,x+4,y,portrait.width);
        if(d>5 && (id===9 || (d<9&&rnd()>.3)) && rnd()>.2){
          const w=4+Math.floor(rnd()*5),light=id===9?'#9b9c8d':'#b0b3a4',shade=id===9?'#686f6c':'#848d83';
          rect(c,x+1,y-1,w,1,light);rect(c,x,y,1,2,shade);rect(c,x+2,y+2,w,1,shade);
        }
      }
    }
  }
  function roadsideDetails(c,id,terrain,field,river,rnd){
    const queue=[],add=(y,paint)=>queue.push({y,paint});
    const free=(x,y)=>fieldAt(field,x,y,portrait.width)<.1&&(!river||fieldAt(river.water,x,y,portrait.width)<1.9);
    const treeRows=[
      [-7,24],[10,25],[65,11],[86,18],[150,12],[167,19],[221,14],[234,39],
      [-5,71],[10,62],[73,50],[94,41],[149,58],[215,67],[234,62],
      [-6,115],[14,110],[75,96],[146,91],[215,116],[231,118],
      [-5,163],[12,156],[79,148],[147,150],[211,164],[234,166],
      [-6,211],[13,211],[76,201],[148,204],[212,211],[237,204],
      [-6,261],[16,266],[41,274],[59,281],[166,277],[186,272],[211,264],[234,275]
    ];
    const density={2:.78,3:.94,4:.37,5:.36,6:.32,7:.76,8:.58,9:.13};
    const treeTone={2:1,3:0,4:4,5:5,6:7,7:6,8:2,9:5};
    const records=missionLandmarks[id]||[];
    for(const [x0,y0] of treeRows){
      const size=.59+rnd()*.41,x=x0+Math.round(rnd()*4),y=y0+Math.round(rnd()*5),chosen=rnd();
      if(chosen>density[id]||![[x,y],[x,y-26*size],[x-11*size,y-14*size],[x+11*size,y-14*size]].every(([tx,ty])=>free(tx,ty)))continue;
      if(records.some(([k,a,b,s=1])=>Math.abs(a-x)<(k==='pennant'?11:17)*s+5&&y>b-23*s&&y<b+24*size))continue;
      const oak=id===2||id===3||id===8,flip=rnd()>.5;
      add(y,()=>oak&&chosen<.28?broadleaf(c,x,y,size,id===8?2:0,flip):tree(c,x,y,size,treeTone[id],flip));
    }
    const ledges={
      4:[[3,63,1.12],[75,139,.55],[146,62,.63],[218,133,.93],[9,232,.94],[204,258,.8]],
      5:[[4,61,.96],[77,139,.62],[141,152,.56],[222,197,1.08],[18,247,1.02],[200,67,.48]],
      6:[[8,126,.64],[215,169,.78],[19,240,.89]],
      7:[[6,62,.86],[147,141,.55],[16,229,.8],[220,162,.95]],
      9:[[4,146,.92],[150,175,.52],[211,240,.84]]
    };
    const rockTone={4:limestone,5:shale,6:redMud,7:glacial,9:cinder};
    for(const [x,y,s] of ledges[id]||[])add(y,()=>benchRock(c,x,y,s,rockTone[id]));
    for(let i=0;i<310;i++){
      const x=Math.floor(rnd()*228),y=Math.floor(rnd()*278),r=rnd(),s=.38+rnd()*.45;
      if(!free(x,y)||!free(x,y-4)||(y>247&&Math.abs(x-114)<48))continue;
      if(id===2&&river&&fieldAt(river.water,x,y,228)>-10&&r>.25)add(y,()=>reeds(c,x,y,s));
      else if((id===6||id===4)&&r>.59)add(y,()=>reeds(c,x,y,s,true));
      else if(id===9&&r>.965)add(y,()=>snag(c,x,y,s*.7));
      else if(r>.76)add(y,()=>stone(c,x,y,s,id<4||id===8));
      else if((id===2||id===3||id===8)&&r>.28)add(y,()=>fern(c,x,y,s,r>.61));
      else if(id===7&&r<.31)add(y,()=>{rect(c,x,y,3,1,'#a9b9b3');rect(c,x+1,y-1,2,1,'#bfc9be')});
    }
    for(const [kind,x,y,s=1,tone] of records)add(y,()=>missionProps[kind](c,x,y,s,tone));
    queue.sort((a,b)=>a.y-b.y).forEach(obj=>obj.paint());
  }
  const missionProps={
    pavilion,pennant,signal:signalTower,mine:hoist,cart:oreCart,kiln,chapel:belfry,redoubt,brazier,
    blockPile:hewnBlocks,bricks:drystack,wall:curtain,
    mill:(c,x,y)=>oldMill(c,x,y),shrine:(c,x,y)=>standingStone(c,x,y),
    rail:(c,x,y,n)=>timberRail(c,x,y,n),ruin:(c,x,y,s)=>mossRuin(c,x,y,s),
    boulder:(c,x,y,s)=>outcrop(c,x,y,s,false),stump:snag,
    milestone:(c,x,y,s)=>{standingStone(c,x,y);const {pen}=workshop(c,x,y,s);pen('#ddc283',-2,-20,3,-20,2);pen('#ddc283',2,-22,5,-19);pen('#ddc283',5,-19,2,-17)}
  };
  const missionLandmarks={
    1:[['pavilion',42,94,1.27],['pennant',66,103,.95],['rail',20,105,6],['pavilion',185,183,.76]],
    2:[['mill',68,75],['rail',58,83,4],['pavilion',51,209,.88],['pennant',72,214,.72],['boulder',16,173,.76]],
    3:[['mill',80,53],['milestone',139,98,.86],['ruin',86,202,.72],['boulder',218,178,.86],['rail',12,147,3]],
    4:[['signal',72,108,.96],['pennant',146,174,.91],['brazier',217,80,.79],['ruin',11,188,.62]],
    5:[['mine',76,106,1.04],['cart',147,112,.86],['cart',215,188,.68],['rail',132,119,4],['pavilion',16,159,.62],['blockPile',74,117,.75],['blockPile',12,171,.91],['blockPile',145,161,.73],['blockPile',212,201,.79]],
    6:[['kiln',75,99,1.07],['kiln',79,118,.70],['kiln',148,176,.87],['cart',215,83,.68],['rail',60,127,4],['bricks',65,126,.64],['bricks',150,185,.65],['bricks',207,100,.87],['stump',15,166,.7]],
    7:[['chapel',74,119,1.06],['ruin',145,137,.74],['ruin',152,143,.49],['ruin',213,178,.68],['stump',12,166,.71]],
    8:[['pavilion',80,60,.93,true],['pennant',88,72,1.13,true],['milestone',138,98,.87],['pavilion',76,190,.73],['pennant',147,172,1.13],['rail',66,67,4],['rail',130,179,5],['boulder',218,205,.76]],
    9:[['redoubt',72,97,1.23],['brazier',78,114,.63],['redoubt',150,136,1.04],['brazier',141,146,.63],['redoubt',16,218,.88],['stump',212,163,.86],['brazier',211,212,.71],['wall',14,199,1.08],['wall',5,202,1],['wall',220,73,1.13],['redoubt',212,81,.57],['wall',148,121,.68],['wall',72,85,.76]]
  };
  const campaignScenes=new Map();
  function campaignScene(id,stage){
    const canvas=document.createElement('canvas');canvas.width=portrait.width;canvas.height=H;
    const c=canvas.getContext('2d',{alpha:false});c.imageSmoothingEnabled=false;
    const rng=random(32711+5171*id);
    if(stage===1){
      if(!scenes.has(1))scenes.set(1,create(1));
      c.drawImage(scenes.get(1),-78,0);
      for(const [kind,x,y,s,tone] of missionLandmarks[1])missionProps[kind](c,x,y,s,tone);
    }else{
      const field=trackField(stage,portrait,id===2?[1,2]:[0,1,2],id===3||id===8);
      const river=id===2||id===3?riverPath(stage,portrait,id===2):null;
      gladeGround(c,stage,field,rng,missionGround[id]);
      tileFooting(c,field,id,rng);
      if(river)creek(c,stage,river,rng,portrait);
      if(id===2)hoofprints(c,stage);
      roadsideDetails(c,id,stage,field,river,rng);
      gatehouse(c,id===7||id===9,114);
      if(id===9)garrisonColors(c);
    }
    return canvas;
  }
  function atmosphere(c,id,t){
    if(id===2){
      [[56,129],[31,137],[77,105],[142,40]].forEach(([x,y],i)=>{
        const k=(t*.35+i*.27)%1;if(k>.85)return;
        const w=Math.round(2+k*5);rect(c,x-w,y,w,1,'#83afa4');rect(c,x+1,y+1,w*.6,1,'#749e98');
      });
    }else if(id===4){
      const k=(t*.48)%1;
      if(k<.77){const x=8+k*25;seg(c,x,143-k*3,x+4,142-k*3,'#a3aea0');rect(c,x+6,141-k*3,3,1,'#95a295')}
    }else if(id===6){
      for(const [x,y] of [[75,65],[148,148]]){
        for(let i=0;i<3;i++){const k=(t*.26+i/3)%1;
          rect(c,x+k*9+Math.sin(k*7)*2,y-k*15,1+3*k,1+k,'#b29d82')}
      }
    }else if(id===7){
      for(let i=0;i<11;i++){const x=(i*51+sin(t*.6+i)*4+228)%228,y=(i*41+t*(3+i%3))%248;rect(c,x,y,1,1,i%3?'#acbbb8':'#d0d3c3')}
    }else if(id===9){
      for(const [x,y] of [[78,105],[141,138],[211,202]]){const f=(t*.58+x*.07)%1;rect(c,x+2*f,y-5*f,1,1,f>.55?'#a88262':'#d6a86e')}
    }else if(id===1||id===3){
      drawFireflies(c,[[18,142],[149,75],[80,200],[209,179]],t);
    }
  }

  function drawPortrait(c,stage=1,time=0,stageId){
    stage=Number(stage);
    c.save();
    c.imageSmoothingEnabled=false;
    if(Number.isInteger(stageId)&&missionLandmarks[stageId]){
      const cacheKey=stage+':'+stageId;
      if(!campaignScenes.has(cacheKey))campaignScenes.set(cacheKey,campaignScene(stageId,stage));
      c.drawImage(campaignScenes.get(cacheKey),0,0);
      for(const x of (stage===1?[86,142]:[92,136]))lamp(c,x,stage===1?256:267,time);
      atmosphere(c,stageId,time);
    }else if(stage!==2&&stage!==3){
      // Campaign-independent callers retain the original native-scale crop.
      c.beginPath();c.rect(0,0,portrait.width,H);c.clip();
      c.translate(-(W-portrait.width)/2,0);
      draw(c,1,time);
    }else{
      if(!portraitScenes.has(stage))portraitScenes.set(stage,createPortrait(stage));
      c.drawImage(portraitScenes.get(stage),0,0);
      lamp(c,92,267,time);lamp(c,136,267,time);
      const dots=stage===2?[[83,102],[14,154],[158,79],[149,185],[78,214]]:[[72,139],[152,87],[217,157],[76,209],[16,186]];
      drawFireflies(c,dots,time);
    }
    c.restore();
  }
  window.MossTerrain={draw,drawPortrait};
})();
