/* Each province is an illustrated landscape. Locations belong to its terrain. */
(() => {
  'use strict';
  const width=228,height=276;
  const provinces=[
  {
    "file": "atlas-woodland.png",
    "places": [
      [
        98,
        241
      ],
      [
        174,
        125
      ],
      [
        116,
        73
      ]
    ],
    "water": [
      [
        167,
        160
      ],
      [
        187,
        173
      ],
      [
        209,
        188
      ],
      [
        188,
        94
      ]
    ],
    "smoke": [
      [
        76,
        205
      ]
    ],
    "palette": [
      "#b49964",
      "#a28958",
      "#9e7b50",
      "#8e7b55",
      "#768675",
      "#7b7b58",
      "#7c7554",
      "#6a735c",
      "#8d674a",
      "#76664c",
      "#6c6a43",
      "#6c5640",
      "#5e674e",
      "#585e45",
      "#4f5341",
      "#4c4639"
    ],
    "thumb": "ADNs3XV3d9zMo2E2yqzNRM1t6qczNcfOxEfvrvfNEVTHVEed4ZHJPHd8pkQWAmIhA1Ez3ERWIAASYwATaqdqoiITagGqrezfutxhMTMG/+RKpqzsppkRiDRGqt7ncxkz+7kg3/+k4QA1zH2w3/84qqo0REc6uZgo69h1dERDObuLu4mq10QVgoCCECiq/URFiRIgECif7kREqDIjAYi/2dNE6biLsou7M55Eqjq7siuaMW6t6t+mowATljbv7/7tZqMBNlzv"
  },
  {
    "file": "atlas-canyon.png",
    "places": [
      [
        46,
        213
      ],
      [
        177,
        158
      ],
      [
        79,
        73
      ]
    ],
    "water": [
      [
        48,
        105
      ]
    ],
    "smoke": [
      [
        86,
        25
      ],
      [
        35,
        149
      ]
    ],
    "palette": [
      "#cc926c",
      "#b5907e",
      "#c68461",
      "#a98270",
      "#c37858",
      "#b4785a",
      "#a97558",
      "#9c765c",
      "#ba6c56",
      "#a96953",
      "#996a51",
      "#8a6751",
      "#a45f52",
      "#885f55",
      "#95524a",
      "#7c4c42"
    ],
    "thumb": "AgBZZRGczdiCSOzX0T3MVCRIzO7dncmEJaVSmavZ6mpWpnpFJr/0yfq1kijMVVZomWu1iM7sV7pgUgJISMMRp3tSa4whERETaWN6UlwTc3M7zGiSIlG9MR/RYgQijDFzERvRIAJAqnsTMzsRVb0lqgAxvTET1v9UKZogAXM2Y5/IiGvVK5YAsCv7onoCZmKOqSc31bqY7IJEh6K873uo2IzpSY+v+zImcozE7v+1AiLPPSVE6SBmuu//3VK7Akz4z///1UJE"
  },
  {
    "file": "atlas-citadel.png",
    "places": [
      [
        55,
        229
      ],
      [
        172,
        134
      ],
      [
        106,
        68
      ]
    ],
    "water": [
      [
        174,
        192
      ],
      [
        196,
        216
      ],
      [
        201,
        188
      ]
    ],
    "smoke": [
      [
        152,
        195
      ],
      [
        113,
        245
      ]
    ],
    "palette": [
      "#9a7c73",
      "#936e66",
      "#72767e",
      "#726a6d",
      "#816161",
      "#6f6066",
      "#675e68",
      "#595e7a",
      "#65505a",
      "#595060",
      "#514c64",
      "#4e4b4d",
      "#4c4555",
      "#493e4a",
      "#383d4b",
      "#2f3235"
    ],
    "thumb": "ciIiQiJSd3ciyid0FBhHciJ6zqVBQUSJZ3d66kBEFEBIlyd69AFYRAWKrHKn2BPFhWGM6qd379mZtUWYzqZnrf+9iAmBmpGeyszv7kVBgBGs7sms+sUBGBGp3enJ/cqARACN/2Ls78xjE6OL/0H/6zaZl6Oa/hCn/VX+xyap8gBFa2O+5yfIZABTNJg0iyacS0ASQ09QXJJ+7bERgVRByqcp/YVVhQVlWsc9+7g1QEuZnHKNm/+bQAu4vimbzMvfu0Bd1yqq"
  }
];
  // hit is measured in the original map. The number sits beside the site's entrance.
  const sites=[
    {hit:[2,158,143,253], badge:[124,232]},
    {hit:[142,104,219,154], badge:[198,114]},
    {hit:[77,30,149,81], badge:[145,62]},
    {hit:[13,139,84,219], badge:[77,198]},
    {hit:[113,86,217,173], badge:[202,156]},
    {hit:[47,23,113,83], badge:[112,59]},
    {hit:[2,143,115,239], badge:[100,209]},
    {hit:[111,79,213,147], badge:[193,124]},
    {hit:[9,10,153,80], badge:[135,62]}
  ];
  const source=document.currentScript?.src||document.baseURI;
  const sheets=[];
  const pins=provinces.flatMap(province=>province.places.map(([x,y])=>({x,y})));

  function placePin(button,index){
    const site=sites[index];
    if(!site)return;
    const [left,top,right,bottom]=site.hit;
    const w=right-left,h=bottom-top;
    button.style.left=left/width*100+'%';button.style.top=top/height*100+'%';
    button.style.width=w/width*100+'%';button.style.height=h/height*100+'%';
    const place=(name,[x,y])=>{
      button.style.setProperty('--'+name+'-x',(x-left)/w*100+'%');
      button.style.setProperty('--'+name+'-y',(y-top)/h*100+'%');
    };
    place('badge',site.badge);
    button.classList.add('landmark');
    button.classList.toggle('finalPass',index%3===2);
    if(!button.querySelector('.pinStars')){
      const stars=document.createElement('span');stars.className='pinStars';stars.setAttribute('aria-hidden','true');button.append(stars);
    }
  }

  function battlementEmblem(c,region){
    const rows=[
      ['...aa...', '...aa...', '..aaaa..', '...aa...', '.aaaaaa.', '..aaaa..', 'aaaaaaaa', '...aa...'],
      ['....a...', '...aa...', '..aa.a..', '..aaaa..', '.aa.aaa.', '.aa..aa.', '..aaaa..', '...aa...'],
      ['.a.a.a..', '.aaaaaa.', '.aaaaaa.', '.aa..aa.', '.aa..aa.', '.aa..aa.', 'aaaaaaaa', '........']
    ][region];
    c.fillStyle='#ffdc96';
    rows.forEach((row,y)=>{for(let x=0;x<row.length;x++)if(row[x]==='a')c.fillRect(6+x,7+y,1,1)});
  }
  function emblem(region,size=25){
    region=Math.max(0,Math.min(2,Math.floor(region)||0));
    const canvas=document.createElement('canvas');canvas.width=20;canvas.height=24;
    canvas.className='chapterEmblem';canvas.setAttribute('aria-hidden','true');canvas.style.width=size+'px';canvas.style.height=Math.round(size*1.14)+'px';
    const c=canvas.getContext('2d');
    const ink='#29332c',gold='#c29b61',cloth=['#55745a','#a45a3d','#58657c'][region];
    const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
    rect(2,1,16,2,ink);rect(1,3,18,14,ink);rect(2,17,16,2,ink);rect(4,19,12,2,ink);rect(7,21,6,2,ink);
    rect(2,3,16,12,gold);rect(3,15,14,3,gold);rect(5,18,10,2,gold);rect(8,20,4,2,gold);
    rect(3,4,14,11,cloth);rect(4,15,12,2,cloth);rect(6,17,8,2,cloth);rect(8,19,4,1,cloth);
    rect(2,2,16,1,'#e1be7a');rect(3,3,1,9,'#e6c785');rect(15,4,2,10,'#2d3e3966');
    battlementEmblem(c,region);
    return canvas;
  }

  // Blend a small fraction of the battlefield's native pixel scale over the detailed map.
  // Cache it once per province so all animation frames share the same color and texture.
  function terrainTint(image,region){
    const layer=document.createElement('canvas'),pixels=document.createElement('canvas');
    layer.width=image.naturalWidth||width*2;layer.height=image.naturalHeight||height*2;pixels.width=width;pixels.height=height;
    const ink=layer.getContext('2d'),lo=pixels.getContext('2d');
    lo.drawImage(image,0,0,width,height);
    ink.drawImage(image,0,0,layer.width,layer.height);ink.imageSmoothingEnabled=false;ink.globalAlpha=.24;
    ink.drawImage(pixels,0,0,layer.width,layer.height);ink.globalAlpha=.07;
    ink.fillStyle=['#375a43','#754c3a','#465a64'][region];ink.fillRect(0,0,layer.width,layer.height);
    return layer;
  }

  function sheetFor(index) {
    if(sheets[index])return sheets[index];
    const province=provinces[index];
    const image=new Image();
    const sheet={image,ready:false,land:null};
    sheets[index]=sheet;
    image.decoding='async';
    image.onload=()=>{sheet.land=terrainTint(image,index);sheet.ready=true};
    image.src=new URL('art/'+province.file,source).href;
    return sheet;
  }
  function backdrop(c,province){
    const sample=atob(province.thumb);
    const cols=18,rows=22;
    for(let i=0;i<cols*rows;i++){
      const n=sample.charCodeAt(i>>1);
      const color=province.palette[(i&1)?n&15:n>>4];
      const x=Math.floor(i%cols*width/cols),y=Math.floor(Math.floor(i/cols)*height/rows);
      c.fillStyle=color;
      c.fillRect(x,y,Math.ceil(width/cols)+1,Math.ceil(height/rows)+1);
    }
  }
  function smoke(c,x,y,t) {
    for(let i=0;i<3;i++){
      const f=(t*.21+i/3)%1;
      const xx=Math.floor(x+f*3+Math.sin(f*6+i)*.65),yy=Math.floor(y-f*9);
      c.fillStyle='rgba(225,206,168,'+((1-f)*.32)+')';
      c.fillRect(xx,yy,1+Math.floor(f*2),1);
    }
  }
  function gleam(c,x,y,t) {
    const light=Math.sin(t*1.25+x*.04);
    if(light<.23)return;
    c.fillStyle='rgba(197,235,214,'+(light*.63)+')';
    c.fillRect(Math.floor(x+light*1.2),y,1+Math.floor(light*2.7),.7);
  }
  function draw(c,time=0,region=0) {
    const index=Math.max(0,Math.min(provinces.length-1,Math.floor(region)||0));
    const province=provinces[index],sheet=sheetFor(index);
    const t=Number.isFinite(time)?Math.max(0,time):0;
    c.save();
    c.setTransform(c.canvas.width/width,0,0,c.canvas.height/height,0,0);
    c.imageSmoothingEnabled=false;
    if(sheet.ready){
      c.drawImage(sheet.land,0,0,width,height);
      for(const [x,y] of province.water)gleam(c,x,y,t);
      for(const [x,y] of province.smoke)smoke(c,x,y,t);
    }else backdrop(c,province);
    c.restore();
  }
  function vista(index){const [left,top,right,bottom]=sites[index].hit;return (left+right)/(2*width)*100+'% '+(top+bottom)/(2*height)*100+'%'}
  window.MossOverworld={draw,pins,placePin,emblem,vista};
  sheetFor(0);
})();
