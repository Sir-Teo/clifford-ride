// Ground-floor retail along the south podium. The restrained fascias,
// deep glazed reveals and bronze trim follow street photos. The displays
// and bilingual descriptions are generic and do not identify tenants.
import {DoubleSide,MeshStandardMaterial} from './lib/three.module.min.js';

const palette=[
  // category, fascia, letters, feature wall, counter
  ['咖啡','COFFEE','#292925','#f4dfb7','#a5784b','#764733'],
  ['烘焙','BAKERY','#b79870','#fff1d1','#d5a577','#865937'],
  ['西餐','BISTRO','#602f27','#f2c89e','#915033','#553023'],
  ['茶舍','T E A','#434a3e','#e9dfbf','#98945a','#614f34'],
  ['花艺','FLORAL','#665749','#f9e4cf','#849375','#755c43'],
  ['服饰','STUDIO','#343534','#ddd6c9','#ccbaa0','#716050'],
  ['书屋','BOOKS','#76553a','#f5dda7','#ad7842','#764622'],
  ['食集','DELI','#39464b','#ede2ca','#ad8555','#805443'],
  ['','','#46352e','','#965e43','#523925'],
  ['','','#886845','','#b78d5d','#7e5536'],
  ['','','#b2a98d','','#c1b9ad','#604c47'],
  ['','','#3c493d','','#bea67a','#79583b'],
  ['','','#534737','','#b39065','#554636'],
  ['','','#374043','','#8c9b95','#454c4a'],
  ['','','#625b52','','#727e7b','#4a5756'],
  ['','','#474544','','#465051','#333836']
];
const font='"Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif';

function bay(g,i){
  const [zh,en,fascia,letters,wall,wood]=palette[i];
  let seed=821+i;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  const gradient=(a,b,c,d,...colors)=>{
    const v=g.createLinearGradient(a,b,c,d);
    colors.forEach((s,j)=>v.addColorStop(j/(colors.length-1),s));
    return v;
  };
  const oval=(x,y,w,h,col)=>{
    g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=col;g.fill();
  };
  const poly=(col,...points)=>{
    g.beginPath();
    for(let k=0;k<points.length;k+=2)g.lineTo(points[k],points[k+1]);
    g.closePath();g.fillStyle=col;g.fill();
  };
  const glow=(x,y,r,c)=>{
    const v=g.createRadialGradient(x,y,0,x,y,r);
    v.addColorStop(0,c);v.addColorStop(1,'#ffce7200');
    rect(x-r,y-r,2*r,2*r,v);
  };
  const text=(s,x,y,f,col)=>{
    g.font=f;g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y);
  };
  const plant=(x,y,h,flowers=false)=>{
    oval(x,y+1,h*.45,2.5,'#1b171474');
    rect(x-h*.18,y-h*.32,h*.36,h*.32,gradient(x-h*.2,y,x+h*.2,y,'#8f7962','#e7ca99','#685449'));
    for(let n=0;n<26;n++){
      const X=x+(rnd()-.5)*h*.7,Y=y-h*(.38+rnd()*.64);
      poly(n%2?'#283e20':'#56703b',x,y-h*.28,X,Y,X+2.2,Y+5);
      oval(X,Y,1.3+rnd()*2,1.5+rnd()*3,flowers&&n%2?['#f3bb96','#f7ddd1','#db8067'][n%3]:['#869257','#39543e','#697945','#284431'][n%4]);
    }
  };
  function shelves(x,w,y,rows,books){
    rect(x-2,y-15,w+4,rows*11+8,wood);
    for(let r=0;r<rows;r++){
      const l=y+r*11;
      rect(x,l-10,w,10,gradient(x,l-10,x,l,'#34271c','#775537','#27201d'));
      if(books){
        for(let a=x;a<x+w-2;a+=2.6){
          const h=4+rnd()*5;
          rect(a,l-h,2.3,h,['#d8b987','#a6b0a0','#824630','#565844','#d8d2bd','#6f8184'][rnd()*6|0]);
          rect(a,l-h+1.5,1.7,.65,'#fffcd9a8');
        }
      }else for(let a=x+4;a<x+w-2;a+=7){
        if(i===1||i===9){
          oval(a,l-2.2,3.3,1.7+rnd(),r%2?'#e6b172':'#be7936');
          oval(a-1.3,l-3.3,1.2,.62,'#ffdf8b');
        }else{
          const h=3+rnd()*4;
          rect(a-2,l-h,4,h,r%2?'#c5a369':'#aeb59a');
          rect(a-1.2,l-h-1,2.4,1.1,'#67512b');
          rect(a-1.9,l-h+1,3.9,1.5,'#fce2bd');
        }
      }
      rect(x,l,w,1.7,'#241f19');rect(x,l-10,w,.75,'#f9d88c');
    }
  }
  function counter(x,y,w){
    rect(x,y,w,23,gradient(x,y,x,y+23,'#382b24',wood,'#37281e'));
    for(let a=x+2;a<x+w-1;a+=3)rect(a,y+3,.65,19,'#ffdb972e');
    rect(x-1,y-1,w+2,2.3,'#e8cd9b');rect(x+2,y+2,w-4,.6,'#fff1c1');
    rect(x+9,y-3,3,3,'#463326');rect(x+5,y-10,12,8,'#262520');
    rect(x+5,y-10,12,1,'#776854');
  }
  function table(x,y){
    oval(x,y,23,3,'#1d191777');
    for(const e of [-1,1]){
      const X=x+e*13;
      for(const a of [-4,4])rect(X+a,y-18,1,17,'#362a20');
      rect(X-4,y-18,9,6,wood);rect(X-5,y-10,11,2,'#693d2d');
    }
    rect(x-1,y-14,2,14,'#3b2b22');rect(x-5,y-2,10,1.5,'#302522');
    oval(x,y-14,14,2.3,'#947454');oval(x,y-15,14,1.65,'#dbc29a');
    rect(x+3,y-19,3.5,3.5,'#f5dcaf');
  }
  function pendant(x,y){
    rect(x-.4,46,.8,y-45,'#352b1f');
    glow(x,y+2,19,'#ffdb92a9');oval(x,y,7,2,'#fceab8');
    poly(wood,x-8,y,x-3,y-6,x+3,y-6,x+8,y);
    rect(x-6,y,12,.96,'#fffddb');
  }
  function room(){
    // Single-point perspective, eye level 1.55 m. Warm indirect light
    // at the back with dark reveals under the awning.
    const l=51+rnd()*22,r=l+125,h=79+rnd()*11;
    rect(0,0,256,192,gradient(0,35,0,h,'#191c1d','#524233','#967652'));
    rect(l,h,125,78,gradient(0,h,0,147,wood,wall,'#543c30'));
    poly(gradient(0,0,l,0,'#251f1b',wood),0,31,l,h,l,146,0,190);
    poly(gradient(r,0,256,0,wood,'#221c1a'),r,h,256,31,256,190,r,146);
    poly(gradient(0,146,0,192,'#504434','#b89e7b','#665844'),l,145,r,145,256,190,0,190);
    for(let n=-5;n<=5;n++){
      const x=128+n*28;
      poly('#fff9db38',x,146,x+.8,146,x+54*n+1,191,x+54*n,191);
    }
    for(const Y of [148,153,162,176])rect(0,Y,256,.6,'#342e21a0');
    for(let a=0;a<3;a++){
      const y=h-6-a*13;
      for(let b=-2;b<=2;b++){
        const x=128+(28+a*11)*b;
        glow(x,y,8+a*3,'#e9b26677');oval(x,y,1.5+a*.42,.78,'#fff7d1');
        rect(x-.5,147+6*a,.9,3,'#fff4cd8c');
      }
    }
    for(const x of [l+21,r-26])glow(x,111,36,'#ffdfa981');
    if(i===12||i===13){
      rect(l,h,125,65,gradient(l,0,r,0,wood,wall,wood));
      for(let x=l+2;x<r;x+=6)rect(x,h,.62,65,'#1f160f6a');
      for(const x of [87,136]){
        rect(x,91,35,55,'#252820');
        rect(x+2,93,31,52,gradient(x,0,x+32,0,'#5a5450','#c6b797','#70685e'));
        rect(x+17,93,.6,52,'#342c24');rect(x+13,88,8,2,'#e9c57d');
      }
      counter(i===12?22:182,133,52);plant(i===12?206:37,160,40);
    }else if(i===5||i===10){
      for(const x of [22,147]){
        rect(x,97,82,1.7,'#372f25');rect(x,142,82,3,'#9b845f');
        for(let j=0;j<10;j++){
          const a=x+j*7.4;
          rect(a,98,1,5,'#d4ac75');
          poly(['#423634','#2e3935','#c2b1a0','#9a6f4d','#e9ddcb'][rnd()*5|0],
            a-3,103,a+4,103,a+9,109,a+6,113,a+5,107,a+6,132+rnd()*8,a-4,132,a-2,111);
        }
      }
      const x=i===5?61:195;
      rect(x-13,168,26,3,'#d2c5ac');rect(x-1,139,2,29,'#b79d74');
      oval(x,86,5,7,'#cbb997');rect(x-3,90,6,6,'#d6c5ab');
      poly(i===5?'#dac4a3':'#70482d',x-10,95,x+9,95,x+13,112,x+8,112,x+7,105,x+5,116,x+14,151,x-13,151,x-5,115,x-8,104,x-10,114,x-13,114);
      rect(x-6,114,12,2,'#725943');
    }else if(i===4){
      shelves(87,85,106,3,false);counter(90,126,80);
      for(const x of [31,64,185,220])plant(x,149,45+rnd()*20);
      for(let j=0;j<10;j++)plant(j<5?16+j*15:175+(j-5)*15,171,18+20*rnd(),true);
    }else{
      const books=i===6;
      shelves(59,134,103,books?5:3,books);
      if(i===1||i===9||books||i===7){
        shelves(13,68,119,4,books);shelves(175,68,119,4,books);
        counter(87,133,76);
        if(!books)for(const x of [24,195])pendant(x,94);
        if(i!==7)plant(226,169,23);
      }else{
        const left=i===0||i===3;
        counter(left?39:127,124,89);
        table(left?178:71,155);table(left?215:31,167);
        for(const x of left?[42,77,113]:[144,179,214])pendant(x,95+i%4);
        plant(left?28:226,169,26+i%5);
      }
    }
    if(i===2){
      const bx=129;
      rect(bx,90,61,27,'#ae9365');rect(bx+1,91,59,25,'#39362d');
      for(let k=0;k<3;k++){
        rect(bx+4+k*19,94,15,2,'#ccb387');
        for(let r=0;r<5;r++)rect(bx+4+k*19,98+3.1*r,6+8*rnd(),.7,'#eee2cc');
      }
    }
    if(i===8){
      rect(50,80,83,47,'#4a382f');
      for(let j=0;j<12;j++)rect(54+j*6.6,80,1.3,47,'#855742');
      oval(92,102,18,18,'#28231a');oval(92,102,16,16,'#bb935b');
      oval(92,102,14,14,'#4c3926');glow(92,103,21,'#fff4bc55');
      // A clock behind the counter, with brass hour ticks.
      for(let t=0;t<12;t++){
        const a=t*Math.PI/6;
        oval(92+11*Math.cos(a),102+11*Math.sin(a),.75,.75,'#f5d5a7');
      }
      poly('#ffead5',91,102,85,97,92,101,101,96,93,103);
      plant(107,164,28);
    }
    if(i===11){
      rect(78,83,47,35,'#b9956a');rect(79,84,45,33,'#385346');
      text('茶',102,100,'600 20px '+font,'#e6d8af');
      plant(58,143,30);
    }
    if(i===8||i===0){
      const bx=i===8?166:67;
      rect(bx,107,26,17,gradient(bx,107,bx,124,'#c2ab93','#8e7d64','#262016'));
      rect(bx+2,114,22,9,'#2d2924');rect(bx,122,26,2,'#c5b7a0');
      for(let k=0;k<4;k++)rect(bx+3+k*5,104,4,3,'#fcf2db');
    }
    if(i===14)rect(0,34,256,148,gradient(0,56,0,173,'#737c77','#8f9289','#657273'));
    if(i===15){
      rect(0,34,256,148,'#656460');
      for(let y=46;y<182;y+=3)rect(0,y,256,1,'#4b4946');
    }
  }
  function reflections(){
    rect(0,32,256,156,gradient(0,32,0,183,'#152531c7','#628da83e','#192d3a41','#a9b7ba43'));
    g.save();g.globalAlpha=i>11?.21:.135;
    for(let a=-25;a<267;a+=79){
      const x=a+rnd()*22,y=24+rnd()*53;
      poly('#a5b3b9',x,y+7,x+42,y,x+42,130,x,130);
      poly('#354c55',x+42,y,x+52,y+4,x+52,130,x+42,130);
      for(let k=y+5;k<122;k+=11){
        for(let j=0;j<4;j++){
          rect(x+3+j*10,k+5-j,6,6,'#405566');
          rect(x+j*10,k+4-j,10,1,'#e3dcc5');
        }
      }
    }
    g.globalAlpha=i>11?.23:.155;
    for(let a=0;a<5;a++){
      const x=a*58+rnd()*25,y=80+rnd()*32;
      rect(x, y,2,55,'#334234');
      for(let n=0;n<30;n++)
        oval(x+rnd()*40-20,y+23*rnd(),2+7*rnd(),2+7*rnd(),n%5?'#284038':'#677d56');
    }
    g.restore();
    rect(0,147,256,.7,'#efefde40');rect(0,149,256,1.8,'#333f4240');
    for(const x of [35,69,174,214]){
      rect(x,151,3,28,gradient(x,151,x,179,'#ffdd923b','#feddb500'));
      glow(x,154,10,'#f1ce7b35');
    }
    for(const x of [16,61,142,201]){
      poly('#cfedf418',x,38,x+15,38,x-8,182,x-24,182);
      poly('#d4edf432',x,38,x+.9,38,x-23,182,x-24,182);
    }
    rect(0,34,256,35,gradient(0,34,0,69,'#0e1216dc','#11151900'));
    rect(0,34,256,150,gradient(0,0,256,0,'#11161b96','#1c160e00','#0d110f00','#13171800','#11151a96'));
  }
  function doors(){
    const frame='#252829',trim=i%3===1?'#9a835d':'#828788';
    const stile=(x,y,w,h)=>{
      rect(x-1,y,w+2,h,'#1417147c');rect(x,y,w,h,frame);
      rect(x+.45,y,.75,h,trim);
    };
    for(const x of [2,244])stile(x,30,10,156);
    for(const x of [52,201])stile(x,32,3,152);
    const lintel=[63,54,66,51,62,48][i%6];
    rect(11,lintel,234,2.2,frame);rect(11,lintel+2.5,234,.86,trim);
    if(i%3===0){
      rect(12,lintel+4,76,4,'#242624');rect(168,lintel+4,76,4,'#242624');
      for(const x of [28,48,65,190,225]){
        glow(x,lintel+9,11,'#ffc56881');rect(x-2,lintel+7,4,1,'#ffeda6');
      }
    }
    for(const x of [88,165])stile(x,65,3,120);
    rect(89,68,79,5,frame);rect(90,73,77,1.2,trim);
    rect(91,lintel+2,74,66-lintel,'#15181642');
    if(i===8||i===11||i===12){
      for(const x of [18,171]){
        rect(x,136,67,9,'#f1dcc72d');
        rect(x,142,67,.53,'#fde8be');
      }
    }
    rect(91,76,74,108,'#14191f27');rect(127,74,2,110,frame);
    for(const x of [122,133]){
      rect(x-1,120,4,36,'#1717157d');rect(x,119,1.9,36,'#b69458');
      rect(x,119,.7,35,'#e2d7b4');
    }
    rect(12,178,76,6,frame);rect(168,178,76,6,frame);
    rect(88,180,80,4,trim);rect(3,184,250,6,'#625c50');rect(2,185,252,1,'#b9b6a4');
    if(i<12){
      for(const x of [19,60,97,138,172,212])rect(x,136,24,1.3,'#f8f3cf62');
      if(i===0||i===6||i===10){
        rect(174,105,14,19,'#e1d6b5b0');
        for(let j=0;j<4;j++)rect(177,113+j*2,10,1,'#554538ab');
      }
    }
  }
  function fasciaBoard(){
    rect(0,0,256,36,fascia);
    rect(0,0,256,36,gradient(0,0,0,36,'#00000066','#00000000','#ffffff05','#0000003a'));
    if([1,3,4,6,7].includes(i))for(let x=3;x<256;x+=4)rect(x,0,.63,34,'#00000043');
    rect(0,34,256,2,'#241f1a');rect(0,33,256,.8,'#c3a574ab');
    if(!zh){
      for(let x=3;x<256;x+=i<12?5:36)rect(x,0,1,33,'#1313124b');
      return;
    }
    const serif=i%2===0;
    const type='600 15px '+font;
    const logo=(dx,dy,col)=>{
      if(serif){
        text(en,102+dx,18+dy,'bold 17px Georgia,serif',col);
        rect(150+dx,11+dy,.7,13,col);
        text(zh,174+dx,18+dy,type,col);
      }else{
        text(zh,128+dx,12.6+dy,type,col);
        text(en.split('').join(' '),128+dx,25+dy,'bold 7.4px sans-serif',col);
      }
    };
    logo(.75,1.3,'#281c17a6');logo(0,0,letters);
  }
  rect(0,0,256,192,'#25272a');
  room();reflections();doors();fasciaBoard();
  rect(0,0,2,192,'#393837');rect(254,0,2,192,'#393837');
}

export function makeMingwangShops(W){
  if(W.mats.mingShops)return;
  const [c,g]=W.cv(4096,192);
  for(let i=0;i<palette.length;i++){
    g.save();g.translate(i*256,0);g.beginPath();g.rect(0,0,256,192);g.clip();
    bay(g,i);
    g.restore();
  }
  const map=W.tx(c);
  // A small dedicated light map lets the interior stay warm at night
  // without illuminating shutters or the dark fascia above an empty bay.
  const [lights,L]=W.cv(1024,48);
  L.drawImage(c,0,0,1024,48);
  L.fillStyle='rgba(0,0,0,.4)';L.fillRect(0,0,1024,9);
  L.fillStyle='rgba(0,0,0,.65)';L.fillRect(512,0,512,9);
  L.fillStyle='rgba(0,0,0,.82)';L.fillRect(896,9,128,39);
  const shop=W.mats.mingShops=new MeshStandardMaterial({map,roughness:.36,metalness:.1,
    envMapIntensity:.66,side:DoubleSide,emissive:0xffdfae,emissiveMap:W.tx(lights),emissiveIntensity:.21});
  W.night.push([shop,1.82,.21]);
}
