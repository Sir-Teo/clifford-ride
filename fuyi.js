// The thin commercial buildings on the west side of 福怡路. Coordinates
// and estimates for the open frontage are documented in docs/fuyi.md.
import {inFuyiMedian,fuyiMedian,fuyiSouthBeds} from './fuyi-median.js';
import {fuyiShelter,fuyiApron,fuyiLanding} from './fuyi-shelter.js';
import {fuyiFittings,underFuyiFrame} from './fuyi-fittings.js';
import {retailMaterials} from './wonderland-window.js';
import {makeZhongfu} from './zhongfu-market.js';
import {zhongfuDeck} from './zhongfu-deck.js';
import {deckLift} from './zhongfu-site.js';
import {squareLift} from './zhongfu-square.js';
import {parkingShade} from './garden-concrete.js';

const rings={
  1710:'-5210,-5724,-5217,-4581,-5086,-4580,-5079,-5723',
  1713:'-5151,-7739,-5137,-5723,-5079,-5723,-5066,-5761,-5042,-5761,-5061,-7606,-5077,-7746'
};
export function fuyiPart(i,b){
  if((i===1710||i===1713)&&b?.[0]===3&&b[1]===2&&b[2]===0&&!b[3]&&!b[5]&&
    !b[6]&&b[4]?.join(',')===rings[i])return i;
}

// Front edge on the west side of the road, south to north. The small
// dog-leg between the two buildings makes a recess under the end awning.
function front(z){
  if(z>=-572.3)return -507.9-(z+572.3)*.7/114.3;
  if(z> -576.1)return -507.9-(z+572.3)*1.3/3.8;
  if(z>=-760.6)return -504.2+(z+576.1)*1.9/184.5;
  return -506.1+(z+760.6)*1.6/14;
}
// Finish just under the inner lip of the sidewalk of road 649.
function edge(z){
  if(z< -762.3)return -503.55+(z+762.3)*.3368;
  if(z< -752.4)return -501.97+(z+752.4)*.1596;
  return -501.94+(z+752.4)*.00263;
}
export function fuyiBlocked({x,z,k}){
  return k<3&&(squareLift(x,z)>0||underFuyiFrame(x,z)||fuyiApron(x,z)||inFuyiMedian(x,z)||z>=-771&&z<=-457&&x>=-510&&x<=edge(z)+.75);
}
export function fuyiLift(x,z){
  if(x< -517)return squareLift(x,z)||deckLift(x,z);
  if(fuyiApron(x,z)||fuyiLanding(x,z))return .23;
  if(x< -509||x> -501||z< -769.5||z> -458)return 0;
  return x<=edge(z)&&x>=front(z)-.09 ? .23 : 0;
}

const cream='#e8e1cc',ink='#282f30',stone='#b9b4a6',steel='#757b78',
  silver='#c2c4bc',brass='#ba935e',white='#f9f2e4',glass='#74908b';
const uv=[[0,0],[1,0],[1,1],[0,1]];
const north=[0,6.6,14.6,22.4,31.5,37.4,45.3,51.8,61.1,67.6,74.9,82.3,90.3,97.2,
  105.7,111.9,117.1,123.5,130.4,137.7,145.7,155.1,162.2,170.4,177.7,184.5];
const south=[0,7.2,14.7,23.6,31.9,41,48.9,56.7,64.2,73.3,81,90.9,98.1,106,114.3];

// Ground-floor leases are unknown. Only the names with sources in the
// notes refer to reported businesses. The other signs describe goods.
const panels=[
  ['祈福超市','日用百货',1,6],['潮味狮头鹅','卤味 · 烧腊',0,7],['一壶好茶','茗茶 · 茶具',4,5],
  ['大药房','健康服务',1,6],['利智文具','复印 · 装订',3,4],['百果园','时令鲜果',5,6],
  ['五金','水电配件',2,-1],['亮仔小笼包','粥粉面饭',0,2],['糖水铺','手工甜品',6,6],
  ['花语鲜花','鲜花 · 绿植',4,5],['维修','家电维修',3,-1],['粤饺皇','即点即做',5,3],
  ['悟空眼镜','验光配镜',2,4],['糕点','每日烘焙',6,1],
  ['茶 餐 厅','港式奶茶',1,3],['米粉','鲜汤米粉',0,2],['衣  舍','四季服饰',2,5],
  ['热炒','粤式小馆',5,7],['小肉面','手打牛丸',6,1],['信和超市','日用百货',1,6],
  ['修 鞋','皮具护理',3,-1],['小 碗 菜','家常热菜',5,0],['运通锁业','配匙 · 五金',2,-1],
  ['粒上皇','炒货 · 坚果',5,3],['粤式烧味','明炉烧鹅',0,7],['手 工 早 点','手工烘焙',2,2],
  ['古 早 坊','手工糕点',5,1],['日用百货','烟酒',0,6],['鲜味餐厅','饭 · 粉 · 面 · 粥',7,2],
  ['鲜 果','时令水果',1,6],['自然之花','新鲜烘焙',8,1],['烟酒','日用百货',2,6],
  ['酸 牛 奶','鲜奶 · 冷饮',0,6],['惠尔家职业介绍','家政服务',9,4],['酒 庄','葡萄酒',2,5],
  ['包 道','广式点心专门店',5,1],['祈福牛奶','鲜奶 · 冷饮',0,-1],['利安干果','干果',3,5],
  ['祈福中介','房屋中介',7,4]
];
const colours=[
  ['#a62f20','#fff0cb'],['#10665c','#fffae7'],['#30363a','#f3d59e'],
  ['#315887','#fdf9ed'],['#ecddc0','#285141'],['#723027','#ffda85'],['#ead1a0','#762f25'],
  ['#921716','#fff8ec'],['#37312f','#a299cf'],['#275886','#faf7e3']
];
function materials(W){
  const {cv,mats,tx,night,rng}=W;
  if(!cv||!tx||!mats?.white||!night)return;
  retailMaterials(W);
  if(mats.fuyiSign)return;
  stock(W);
  merchandise(W);
  const [c,g]=cv(1920,768);
  for(const [i,[title,caption,style]] of panels.entries()){
    const [bg,fg]=colours[style];
    g.save();g.translate(i%5*384,Math.floor(i/5)*96);
    const slab=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
    slab(0,0,384,96,bg);
    const large=i===35;
    const type=(word,x,y,px,w,serif=false)=>{
      g.fillStyle=fg;g.font='700 '+px+'px '+(serif?'"Noto Serif SC","Songti SC",serif':'"Noto Sans SC","Microsoft YaHei",sans-serif');
      const line=i<14?south:north,j=i<14?i:i-14;
      const ratio=4*(large?1.27:i%4?.99:1.13)/(line[j+1]-line[j]-.24);
      g.save();g.translate(x,y);g.scale(Math.min(1,ratio*1.07),1);
      g.textBaseline='middle';g.textAlign='center';g.fillText(word,0,0,w/ratio);g.restore();
    };
    if(i===28||i===30){
      // Two main words and right-hand menu block on the red sign.
      // The bakery has a dark fascia with smaller white secondary type.
      slab(0,90,384,4,i===28?'#d3bfb0':'#b99c6a');
      if(i===30){
        // The tree hides the centre of the round bakery mark.
        g.fillStyle=fg;g.beginPath();g.ellipse(39,47,20,30,0,0,Math.PI*2);g.fill();
        slab(15,43,48,10,bg);slab(32,28,14,11,bg);
        type(title,144,47,57,153);
      }else type(title,121,47,63,198);
      type(caption,296,31,22,114);
      type(i===28?'云吞 · 炒粉':'自然饮品',296,i===28?62:54,21,114);
      if(i===30){
        g.fillStyle='#f2ede7';g.font='600 11px sans-serif';g.textAlign='center';
        g.fillText('Fresh baked    Natural drink',306,78,134);
      }
    }else if(i%3===0&&!large){
      slab(12,8,360,2,fg);slab(12,86,360,2,fg);
      for(const side of [30,354])for(let j=-1;j<=1;j++)slab(side+j*4,32,2,32,fg);
      type(title,192,49,58,267,true);
    }else if((i%3===1&&!large)||i%7===6){
      type(title,192,36,55,300);
      type(caption,192,77,20,218,true);
      for(const side of [44,297])slab(side,75,43,2,fg);
    }else{
      type(title,115,49,large?66:53,201,true);
      slab(229,24,2,48,fg);
      type(caption,300,50,large?21:25,125);
    }
    g.restore();
  }
  // Final atlas cell. Lettering on long awning hems, without the
  // addresses and telephone numbers in the street photographs.
  g.save();g.translate(4*384,7*96);g.textBaseline='middle';g.textAlign='center';
  for(const [i,label] of ['传 奇    包 道    广 式 点 心 专 门 店','惠 尔 家 职 业 介 绍','利 安 干 果','古 早 坊'].entries()){
    g.fillStyle=['#723b38','#285492','#3b5371','#8d3038'][i];g.fillRect(0,24*i,384,24);
    g.fillStyle='#f4e3c6';g.font='700 17px serif';g.fillText(label,192,i*24+12.3,352);
  }
  g.restore();
  const sign=mats.fuyiSign=mats.white.clone();
  sign.map=sign.emissiveMap=tx(c);sign.emissive.set('#fff4db');
  sign.emissiveIntensity=.19;night.push([sign,1.22,.19]);
  // Put fine slats in the mip chain, keeping the box and tracks in 3D.
  const [sh,h]=cv(256,512);
  const random=rng(1710);
  for(let j=0;j<512;j+=16){
    h.fillStyle='#a6aeab';h.fillRect(0,j,256,16);
    h.fillStyle='#787b75';h.fillRect(0,j,256,3);
    h.fillStyle='#cbcfcb';h.fillRect(0,j+4,256,2);
    for(let i=0;i<5;i++){
      h.fillStyle='rgba(70,46,32,.13)';h.fillRect(1+random()*244,j+3,random()*9,random()*12);
    }
  }
  // The bottom courses pick up grime. The rails darken the edges
  // while water leaves narrow rust streaks beneath the header.
  for(let i=0;i<18;i++){
    const w=1+random()*3,x=2+random()*(254-w),d=33+random()*186;
    h.fillStyle='rgba(82,52,35,.039)';
    for(let j=1;j<=4;j++)h.fillRect(x,0,w,d/j);
  }
  for(let i=0;i<36;i++){
    h.fillStyle='rgba(45,34,23,.013)';
    h.fillRect(0,512-3*i,256,3*i);
    h.fillStyle='rgba(36,32,29,.014)';
    h.fillRect(0,0,i*.55,512);h.fillRect(256-i*.55,0,i*.55,512);
  }
  const shutter=mats.fuyiShutter=mats.white.clone();
  shutter.map=tx(sh);shutter.roughness=.61;
}

// A small companion to the dining-room atlas. Each window uses the same
// oblique viewing projection, including when a shop spans several leaves.
const displays=new Map([
  [35,0],[30,1],[31,5],[32,7],[13,1],[25,1],[5,6],[9,2],[3,3],[4,4],[12,4],[34,5],
  [2,5],[33,4],[0,6],[19,6],[29,6],[26,1],[38,4]
]);
// Hand-painted stock at two scales. Stems and darker leaves sit behind
// clusters of blooms, with occasional tissue paper visible above a pot.
function bouquet(g,r,index){
  const palette=[
    ['#8c223a','#d9365d','#ff8890','#ffd6b6'],
    ['#c37733','#efa91f','#ffdc56','#fff4ce'],
    ['#bc8e92','#f9b9cf','#fff4d2','#fffdf3']
  ][index%3];
  const ellipse=(x,y,w,h,a,c)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fill();
  };
  for(let j=0;j<16;j++){
    const x=12+r()*104,y=19+r()*82;
    g.strokeStyle='#445d33';g.lineWidth=2;g.beginPath();g.moveTo(64,226);g.lineTo(x,y);g.stroke();
    for(let k=0;k<4;k++){
      const a=(x-64)/64+(r()-.5)*1.28;
      ellipse(x+(64-x)*k*.2,y+k*20,7,17,a,['#314d2a','#699039','#49804f'][j%3]);
    }
  }
  for(let k=0;k<26;k++){
    const a=k*2.4,d=Math.sqrt(r()),x=64+47*d*Math.cos(a),y=68+48*d*Math.sin(a);
    const w=7+r()*8;
    ellipse(x,y,w,w*.93,0,palette[0]);
    for(let j=0;j<5;j++){
      const b=a+j*1.257;
      ellipse(x+.62*w*Math.cos(b),y+.56*w*Math.sin(b),w*.48,w*.59,b,palette[1+(j%2)]);
    }
    ellipse(x,y,w*.49,w*.38,0,palette[1]);
    ellipse(x,y-2,w*.32,w*.22,0,palette[3]);
  }
  g.fillStyle=index%2?'#e3c38c':'#e2dfc7';
  g.beginPath();g.moveTo(16,125);g.lineTo(63,142);g.lineTo(111,121);
  g.lineTo(80,222);g.lineTo(46,222);g.fill();
  g.fillStyle='#a14439';g.fillRect(36,180,55,8);
}

function merchandise(W){
  const {cv,rng,mats,tx,night}=W,[c,g]=cv(512,512),r=rng(171309);
  for(let i=0;i<8;i++){
    g.save();g.translate(i%4*128,i<4?0:256);
    g.beginPath();g.rect(1,1,126,254);g.clip();
    if(i<4){
      const [title,sub,bg,fg]=[
        ['糖  水','红豆沙 · 双皮奶','#f0dfb1','#863422'],
        ['早  茶','虾饺 · 叉烧包','#a62520','#ffe6b3'],
        ['鲜  奶','每日鲜制','#256e6e','#edf8dc'],
        ['烘  焙','现烤面包','#efd7a9','#5a3125']
      ][i];
      g.fillStyle=bg;g.fillRect(0,0,128,256);g.strokeStyle=fg;g.lineWidth=2;g.strokeRect(7,7,114,242);
      g.textAlign='center';g.fillStyle=fg;g.font='bold 32px serif';g.fillText(title,64,55);
      g.font='bold 14px sans-serif';g.fillText(sub,64,224);
      if(i===2){
        g.fillStyle='#fef7df';g.fillRect(41,109,46,77);g.fillRect(49,85,30,27);
        g.fillStyle='#db7541';g.fillRect(47,84,34,9);g.fillRect(41,137,46,17);
      }else{
        const oval=(x,y,w,h,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()};
        oval(64,150,44,32,'#c09b60');oval(64,139,45,27,'#fff9dc');oval(64,139,39,22,'#86402a');
        for(let j=0;j<6;j++){
          const a=1.04*j;
          oval(64+24*Math.cos(a),135+12*Math.sin(a),i?11:6,i?10:6,i===3?'#efad65':'#f4dfae');
        }
      }
    }else if(i<6){
      g.fillStyle='#543d26';g.fillRect(0,0,128,256);
      for(let j=0;j<54;j++){
        const x=12+j%5*25+r()*6,y=11+Math.floor(j/5)*24+r()*6;
        const col=i===4?['#a82734','#dd3036','#c85220']:['#f4a92b','#e5811e','#dbb22e'];
        g.fillStyle=col[Math.floor(r()*3)];g.beginPath();g.arc(x,y,10+r()*5,0,Math.PI*2);g.fill();
        g.fillStyle='#fffbc979';g.beginPath();g.arc(x-3,y-5,3,0,Math.PI*2);g.fill();
        if(r()<.25){g.fillStyle='#679547';g.fillRect(x+3,y-12,10,4)}
      }
    }else bouquet(g,r,i-6);
    g.restore();
  }
  const m=mats.fuyiMerch=mats.white.clone();
  m.map=m.emissiveMap=tx(c);m.emissive.set('#ffe5be');
  m.alphaTest=.47;m.emissiveIntensity=.12;night.push([m,.51,.12]);
}

function stock(W){
  const {mats,tx,cv,night,rng}=W;
  const [canvas,g]=cv(1024,768),r=rng(171328);
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const oval=(x,y,w,h,c)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill();
  };
  const lit='#fff2ca',beam='#383330',wood='#785034';
  for(let i=0;i<8;i++){
    g.save();g.translate(i%2*512,(3-(i>>1))*192);
    g.beginPath();g.rect(0,0,512,192);g.clip();
    const warm=i<2||i===5;
    fill(0,0,512,192,warm?'#c39c68':i===2?'#9eafa1':'#ced1b4');
    fill(0,0,512,24,beam);
    fill(0,153,512,39,warm?'#6a4c32':'#817c71');
    for(let k=0;k<9;k++)fill(k*61,24,3,131,'#2d1b1844');
    if(i===2){
      // Florist. Buckets at the back, a packing island in front.
      fill(19,48,235,105,'#384e3a');fill(283,37,210,116,'#efe4d8');
      for(const h of [100,152]){
        for(let j=0;j<8;j++){
          const x=28+j*57;
          g.save();g.translate(x,h-76-r()*8);g.scale(.38,.35);bouquet(g,r,j+(h===100?1:0));g.restore();
          fill(x+10,h-18,28,20,j%2?'#a2694c':'#e3e0cc');fill(x+7,h-20,34,5,'#fbf2cb');
        }
        fill(16,h,480,6,wood);
      }
      fill(177,129,146,55,'#a77d58');fill(171,126,158,7,lit);
      for(let k=0;k<9;k++)fill(187+k*14,133,2,51,'#e7c294');
    }else if(i===7){
      // Two tall chilled cabinets and a backlit drinks menu.
      fill(0,24,512,132,'#65958a');fill(184,35,154,62,'#273c35');
      g.fillStyle=lit;g.font='bold 14px sans-serif';g.textAlign='center';
      g.fillText('鲜牛奶    ·    酸奶',261,61);g.fillText('豆浆    ·    柠檬茶',261,85);
      for(const x of [26,351]){
        fill(x,31,136,135,beam);fill(x+6,36,124,117,'#a3c4c0');
        for(let j=0;j<4;j++){
          const y=56+29*j;
          for(let k=0;k<9;k++){
            const a=x+11+13*k;
            fill(a,y-9,10,17,'#fdf9e2');fill(a+2,y-14,6,6,lit);
            fill(a+2,y-14,6,2,beam);fill(a,y-4,10,6,j%2?'#df8254':'#438088');
          }
          fill(x+6,y+7,124,3,lit);
        }
        fill(x+66,34,4,122,beam);
      }
      for(let j=0;j<4;j++)fill(194+j*31,109-r()*15,23,40,'#fff8cd');
    }else if(i===0){
      const labels=['虾饺','烧卖','叉烧包','流沙包','糯米鸡','马拉糕'];
      for(const [k,name] of labels.entries()){
        const x=25+78*k,a=x+36;
        fill(x,33,71,65,beam);fill(x+2,35,67,60,k%3===2?'#edd9ae':'#ae3e24');
        oval(a,61,22,13,'#fff5db');oval(a,61,18,10,wood);
        for(let m=0;m<4;m++)oval(a+7*(m%2?1:-1),61+(m<2?-4:4),6,4,['#d59363','#efc44b','#fbf1db'][k%3]);
        g.fillStyle=k%3===2?beam:lit;g.font='bold 13px sans-serif';g.textAlign='center';g.fillText(name,a,89);
      }
      for(const x of [45,314]){
        fill(x,109,151,39,'#4f5149');
        for(let j=0;j<3;j++){
          fill(x+2,110+12*j,147,2,lit);
          for(let k=0;k<10;k++)oval(x+10+14*k,118+12*j,6,3+r()*2,'#e4c998');
        }
      }
    }else if(i===1){
      // Bakery. Rounded oven hoods, baguette baskets and pastry trays.
      for(let j=0;j<3;j++){
        const x=37+153*j;
        oval(x+61,83,61,44,wood);fill(x,83,122,67,wood);
        oval(x+61,85,54,39,beam);fill(x+7,84,108,65,beam);
        for(let k=0;k<3;k++){
          const y=87+25*k;
          for(let n=0;n<5;n++){
            const a=x+21+n*20;
            oval(a,y-4,9,6+r()*4,k===1?'#d18a41':'#f7c778');
            fill(a-4,y-9,8,2,lit);
          }
          fill(x+8,y,106,4,lit);
        }
      }
      for(const x of [53,389]){
        for(let j=0;j<6;j++)oval(x+j*10,125+r()*18,6,35,j%2?'#e8ab55':'#eeca8b');
        fill(x-4,133,67,26,'#9f6740');
      }
    }else{
      // Highlight shelf edges and vary stock density between cabinets.
      for(let j=0;j<4;j++){
        const x=22+j*119;
        fill(x,37,113,109,warm?wood:'#424d4b');
        for(let m=0;m<4;m++){
          const y=61+26*m;
          fill(x+3,y-22,107,2,lit);
          for(let k=0;k<10;k++){
            const a=x+6+10*k;
            const col=(i===3?['#e4f5ec','#6cbabc','#def5db','#acd679']:
              i===4?['#d2cec0','#9a9f81','#49352c','#ede2bf']:
              i===5?['#b6301a','#dc9f39','#8c4b31','#3e6649']:
              ['#fbc755','#a94d29','#d8ccb2','#698746'])[Math.floor(r()*4)];
            if(i===6){
              oval(a,y-4,7,6,col);oval(a+4,y-9,4,3,'#72993d');
              oval(a-2,y-12,6,6,m%2?'#819e36':'#df9038');
            }else if(r()<.93){
              const h=9+r()*9;
              fill(a,y-h,8,h,col);fill(a,y-h+2,8,3,'#fef8d5');
              if(i===5)fill(a+2,y-h-3,4,3,'#ceaa71');
            }
          }
          fill(x,y,112,3,warm?'#bb854b':lit);
        }
      }
    }
    const desk=warm?'#993d25':'#336563';
    if(i!==2){
      const x=i===7?168:i===1?119:0;
      fill(x,144,512-2*x,21,desk);fill(x,142,512-2*x,4,lit);
      fill(234,128,39,14,beam);fill(249,135,7,9,beam);
    }
    for(let k=0;k<6;k++)fill(21+k*86,10,44,4,lit);
    for(const x of [45,256,466]){
      fill(x,0,2,38,beam);
      if(warm){oval(x,43,14,12,'#dd8041');oval(x,50,10,4,lit)}
      else fill(x-26,30,52,4,lit);
    }
    g.restore();
  }
  const m=mats.fuyiDisplay=mats.streetWindow.clone();
  m.map=tx(canvas);m.onBeforeCompile=mats.streetWindow.onBeforeCompile;
  m.customProgramCacheKey=mats.streetWindow.customProgramCacheKey;
  night.push([m,.88,.24]);m.emissiveIntensity=.24;
}

function frame(W,a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),c=dx/L,s=dz/L;
  const angle=Math.atan2(-s,c),normal=[-s,0,c];
  const at=(u,y,d=0)=>[a[0]+u*c-s*d,y,a[1]+u*s+d*c];
  const grade=(u,d=0)=>{const [x,,z]=at(u,0,d);return W.ground(x,z)};
  const block=(u,y,d,w,h,t,col,m='plain',pitch=0)=>W.box(m,...at(u,y,d),w,h,t,col,angle,pitch);
  const post=(u,d,w,t)=>{const [x,,z]=at(u,0,d);W.solid(x,z,w,t,angle)};
  const pane=(u,y,d,w,h,col,m='plain',tex=uv)=>{
    const [x,,z]=at(u,y,d),l=u-w/2,r=u+w/2;
    W.buf(m,x,z).quad(at(l,y,d),at(r,y,d),at(r,y+h,d),at(l,y+h,d),normal,tex,W.lin(col));
  };
  return {W,at,grade,block,post,pane,angle,L};
}

// Two adjoining bays south of the speed table show different colours
// of roller curtain below faded red shades. Keep the operating doors open.
function roller({block,pane},u,y,width,tone,project=.314){
  const h=2.81;
  pane(u,y,project,width,h,tone,'fuyiShutter');
  for(const side of [-1,1]){
    const v=u+side*(width-.082)*.5;
    block(v,y,project+.022,.089,h,.094,ink,'metal');
    block(v,y,project+.068,.057,h,.022,steel,'metal');
  }
  block(u,y,project+.033,width,.113,.087,steel,'metal');
  block(u,y+.124,project+.042,.18,.087,.034,ink);
  block(u,y+.162,project+.065,.127,.019,.025,silver,'metal');
  block(u,y+h-.145,project+.034,width,.143,.23,stone);
}

// Mains, paired transoms and recessed bronze frames leave a darker reveal
// between the tiled returns. Several shutters remain pulled down.
function windowBay(F,u,y,w,id){
  const {block,pane}=F,[,,style,picture]=panels[id],frame=id%3?ink:brass;
  const open=picture>=0;
  const width=w-.49,h=2.81;
  pane(u,y,.043,width+.19,h+.24,ink);
  for(const side of [-1,1]){
    block(u+side*(width+.068)/2,y-.15,.131,.104,h+.36,.223,frame,'metal');
    block(u+side*(w-.19)/2,y-.61,.093,.162,4.81,.255,style%2?cream:stone);
  }
  if(open){
    const art=displays.get(id),k=art??picture;
    const l=k+.003,r=k+.997;
    pane(u,y,.096,width,h,id>=25&&id<=38?'#b7ada6':id%4?'#f1e8d8':'#cbd8d1',art==null?'streetWindow':'fuyiDisplay',[[l,0],[r,0],[r,1],[l,1]]);
    const door=u+(id===29?.187:id===28?.092:(id%3-1)*.137)*width;
    for(const offset of [-.93,0,.93]){
      block(door+offset,y,.159,.068,2.34,.128,steel,'metal');
      if(offset)block(door+offset,y+2.34,.156,.064,h-2.34,.092,ink);
    }
    for(const side of [-1,1]){
      const a=door+side*.93,b=u+side*width/2;
      if(Math.abs(b-a)>1.77)block((a+b)/2,y,.157,.062,h,.113,frame,'metal');
      const p=door+side*.103;
      block(p,y+.762,.284,.046,.895,.053,silver,'metal');
      for(const dy of [.81,1.59])block(p,y+dy,.215,.045,.047,.134,steel,'metal');
      block((a+b)/2,y,.14,Math.abs(b-a),.17,.09,steel,'metal');
    }
    for(const v of [2.29,h-.062])block(u,y+v,.169,width,.068,.136,frame,'metal');
    pane(door,y+1.07,.202,1.82,.08,colours[style][0],'white');
    pane(door,y+1.194,.202,1.82,.024,white,'white');
    if(id===25||id===26){
      const side=id===25?1:-1;
      const span=width/2+side*(u-door)-1.07;
      roller(F,u+side*(width-span)/2,y,span,id===25?'#9fbfa9':'#e2dacf');
    }
  }else if(id===22){
    for(const side of [-1,1])roller(F,u+side*width/4,y,width/2,
      side>0?'#aec3be':'#e4ded1',.183);
  }else roller(F,u,y,width,'#b4b9bb',.103);
  // Signs are UV islands in one illuminated texture to avoid dozens of
  // separate font surfaces and draw calls down the road.
  const l=(id%5+.012)/5,r=l+.976/5,b=(7-Math.floor(id/5)+.033)/8,t=b+.934/8;
  const height=id===35?1.27:id%4?.99:1.13;
  block(u,y+2.865,.28,w-.15,height,.522,ink,'metal');
  pane(u,y+2.904,.56,w-.237,height-.084,white,'fuyiSign',[[l,b],[r,b],[r,t],[l,t]]);
  block(u,y+2.865+height,.314,w-.11,.063,.669,style%2?steel:stone,'metal');
  if(id%4!==2)block(u,y+2.83,.454,w-.46,.039,.078,'#ffefca','white');

  // Two-sided light boxes read edge-on from the kerb and face approaching
  // riders. Reuse the same atlas island so the words agree on both faces.
  if([1,5,7,12,14,19,22,29,33,35,37].includes(id)){
    const x=u+w/2-.29;
    block(x,y+2.795,.914,.067,.067,1.55,steel,'metal');
    block(x,y+2.424,1.007,.128,.381,1.31,ink,'metal');
    for(const side of [-1,1]){
      const [near,far]=side>0?[1.621,.393]:[.393,1.621];
      const v=x+side*.071;
      const point=(d,h)=>F.at(v,y+h,d);
      const [X,,Z]=point(1,0);
      F.W.buf('fuyiSign',X,Z).quad(point(near,2.45),point(far,2.45),point(far,2.779),point(near,2.779),
        [side*Math.cos(F.angle),0,-side*Math.sin(F.angle)],[[l,b],[r,b],[r,t],[l,t]],F.W.lin(white));
    }
  }
}

// A few scalloped shades start above the fascia and carry the shop
// name on the hem. The lower shades clear the projecting light boxes.
function shopShade(F,u,y,w,id){
  const {at,block,W,angle}=F;
  const tone=({25:'#a64442',26:'#8d3038',29:'#22533d',31:'#304c6b',32:'#8d8796',33:'#285492',35:'#723b38',36:'#ab4627',37:'#3b5371'})[id]
    ??['#275c54','#475d85','#8b3334','#b28e62'][id%4];
  const high=id>=29||id===26;
  const inset=high?.613:.22;
  const width=w-(high?.29:1.17),reach=high?1.74:1.69+.24*(id%2),pitch=high?.36:.22,drop=Math.tan(pitch)*reach;
  const top=y+(id===35?4.18:[29,31,32].includes(id)?3.743:high?3.99:2.85);
  const bottom=top-drop,u0=high?u:u-.19,edge=inset+reach;
  block(u0,top-.024-drop/2,inset+reach/2,width,.048,reach/Math.cos(pitch),tone,'white',pitch);
  for(const sign of [-1,1]){
    block(u0+sign*(width/2-.058),top-.104-drop/2,inset+reach/2,.048,.098,
      reach/Math.cos(pitch),silver,'metal',pitch);
  }
  block(u0,bottom-.07,edge-.059,width,.063,.073,ink,'metal');
  const [x,,z]=at(u0,y),b=W.buf('white',x,z),n=[Math.sin(angle),0,Math.cos(angle)];
  const label=[35,33,37,26].indexOf(id),band=label<0?0:.372;
  if(band){
    const l=.803,r=.997,t=(.971-label*.25)/8,v=t-.024;
    F.pane(u0,bottom-band,edge+.011,width,band,white,'fuyiSign',[[l,v],[r,v],[r,t],[l,t]]);
  }
  const count=Math.round(width/.33)*4,c=W.lin(tone);
  // Light catches the stitched edge of each canvas panel.
  const rib=W.lin('#dfd5be');
  const point=(j,hem)=>at(u0+width*(j/count-.5),bottom-band-(hem?.131+.054*Math.sin(Math.PI*(j%4)/4):0),edge+.011);
  const lip=([x,h,z])=>[x,h-.019,z];
  const light=j=>.8+.2*Math.sin(j*.73+id)*Math.cos(j*.12);
  for(let j=0;j<count;j++){
    const a=point(j,1),v=point(j+1,1);
    b.quad(a,v,point(j+1,0),point(j,0),n,uv,c,undefined,[light(j),light(j+1),.59,.59]);
    if(id>=25&&id<=31)b.quad(lip(a),lip(v),v,a,n,uv,rib,undefined,[.63,.63,.92,.92]);
  }
}

// The southern pedestrian walk has a longer outer roof of metal sheets.
function arcade(F,u,y,w,id){
  if([17,20,23,25,26,29,31,32,33,35,36,37].includes(id))shopShade(F,u,y,w,id);
  const {block,grade,post}=F,southern=id<14;
  if(!southern&&[15,19,21,25,26,29,31,32,33,35,36,37].includes(id))return;
  if(id===28||id===30){
    // Retracted roller and shallow eaves over the two unshaded signs.
    block(u,y+4.032,.78,w-.08,.074,1.557,'#cbbda1','metal',.049);
    block(u,y+3.975,1.535,w-.08,.084,.113,cream,'metal');
    block(u,y+3.853,1.413,w-.47,.121,.115,id===28?'#85383c':'#876f5d');
    for(const side of [-1,1])block(u+side*(w/2-.29),y+3.864,1.11,.051,.089,.73,steel,'metal');
    return;
  }
  const span=southern?5.42:1.28+id%3*.18;
  const rust=id===5||id===6,blue=id===4||id===7||id===22;
  const color=rust?'#99624a':blue?'#6993a1':southern?'#dbd5bc':colours[panels[id][2]][0];
  const base=y+(southern?4.39:4.14),pitch=southern?.071:.114;
  const drop=span*Math.tan(pitch),tip=base-drop;
  block(u,base-drop*.5-.067,span/2,w-.028,.134,span/Math.cos(pitch),color,'metal',pitch);
  block(u,tip-.185,span,w-.02,.244,.127,color);
  block(u,tip+.05,span,w-.014,.033,.161,southern?steel:cream,'metal');
  const count=southern?6:3;
  for(let i=0;i<=count;i++){
    const x=u+(i/count-.5)*(w-.16);
    block(x,base-drop*.5+.05,span/2,.051,.071,span/Math.cos(pitch),rust?'#86513f':stone,'metal',pitch);
  }
  if(!southern&&id%3===0){
    for(let j=-5;j<=5;j+=2){
      const x=u+j*w/12;
      block(x,base-drop*.5+.066,span/2,w*.073,.018,span/Math.cos(pitch),cream,'white',pitch);
      block(x,tip-.157,span+.071,w*.073,.18,.016,cream,'white');
    }
  }
  if(southern){
    const x=u-w/2+.15,d=span-.44,h=grade(x,d);
    block(x,h+.049,d,.186,tip-h-.24,.194,steel,'metal');
    block(x,h+.05,d,.354,.57,.356,stone);
    block(x,base-drop*.5-.24,span/2,.16,.212,span/Math.cos(pitch),steel,'metal',pitch);
    block(u,tip-.284,d,w-.04,.219,.171,steel,'metal');
    const underside=base-2.77*Math.tan(pitch)-.134;
    block(u,underside-.07,2.77,w*.54+.11,.08,.222,ink);
    block(u,underside-.111,2.77,w*.54,.047,.164,'#f7f5e1','white');
    post(x,d,.35,.35);
  }
}

function upper(F,u,y,w,h,id){
  const {pane,block}=F;
  const wide=id%5!==2&&id%8!==6;
  const tone=['#758d91','#8b989c','#546e75','#9eaba5','#829da0'][id%5];
  const width=wide?w-.87:w*.52,H=Math.min(2.19,h-y-5.35),base=y+4.83;
  pane(u,base-.068,.041,width+.16,H+.14,ink);
  pane(u,base,.078,width,H,tone,'storeUpper');
  const n=wide?5:3;
  for(let j=0;j<=n;j++)
    block(u+(j/n-.5)*width,base,.123,.058,H,.11,steel,'metal');
  block(u,base+H*.743,.145,width,.068,.11,steel,'metal');
  block(u,base-.17,.169,width+.39,.139,.399,stone);
  block(u,base+H+.06,.211,width+.47,.112,.54,white);
  if(wide&&id%3!==1){
    // Sliding outer grilles on alternating ends.
    const v=u+(id%2?-.289:.289)*width;
    for(let i=-4;i<=4;i++)block(v+i*.047*width,base,.236,.033,H,.037,silver,'metal');
    for(const f of [.16,.62])block(v,base+H*f,.25,.411*width,.04,.054,silver,'metal');
  }
  if(!wide){
    const x=u-.371*w;
    block(x,base+.04,.255,1.04,.727,.55,cream);
    for(let j=0;j<5;j++)block(x,base+.147+j*.122,.541,.851,.057,.067,steel,'metal');
    for(const a of [-.39,.39])block(x+a,base-.046,.26,.071,.086,.61,ink,'metal');
    block(x-.43,base+.75,.112,.055,h-(base+.75),.064,stone);
  }
}

// Steamed buns. Rims and bamboo boxes give the open service window a
// different profile from the glazed doors even when seen edge-on.
function counter(F,u,y){
  const {W,at,block,post}=F;
  const x=u-1.92;
  block(x,y-.39,.75,2.15,1.25,.823,'#834a32');
  block(x,y+.86,.75,2.23,.074,.99,silver,'metal');
  // A pale tiled servery and brass top edge behind a short red queue belt.
  block(x,y-.18,1.169,2.14,.89,.042,'#837872');
  for(let i=-5;i<=5;i++)for(let j=0;j<4;j++)
    block(x+i*.194,y-.066+j*.194,1.197,.188,.187,.025,'#efe9e0');
  block(x,y+.704,1.191,2.14,.145,.051,brass,'metal');
  const belt=x+.57,base=F.grade(belt,1.866)+.23;
  for(const a of [belt-.69,belt+.69]){
    const h=F.grade(a,1.866)+.229;
    W.cyl('metal',...at(a,h,1.866),.162,.045,steel,12);
    W.cyl('metal',...at(a,h+.034,1.866),.034,.897,ink,8);
    W.cyl('metal',...at(a,h+.915,1.866),.058,.065,silver,8);
  }
  block(belt,base+.805,1.866,1.38,.066,.021,'#a81628');
  const pole=belt-.69,cap=F.grade(pole,1.866)+1.19;
  block(pole,cap,1.866,.41,.213,.057,steel,'metal');
  block(pole,cap+.018,1.904,.375,.176,.02,'#a92a30');
  post(belt,1.866,1.52,.17);
  post(x,.75,2.16,.83);
  for(let j=-1;j<=1;j++){
    const a=x+j*.62,n=[3,5,2][j+1];
    for(let i=0;i<n;i++){
      const h=y+.934+i*.149;
      W.cyl('plain',...at(a,h,.76),.253,.151,i%2?'#b87941':'#d59b57',12);
      W.cyl('plain',...at(a,h+.009,.76),.261,.028,'#8e5b33',12);
    }
    const lid=y+.934+n*.149;
    W.cyl('plain',...at(a,lid,.76),.276,.07,'#e3b376',12,.246);
    block(a,lid+.064,.76,.118,.05,.046,ink);
  }
}

// Paired leaves bend away from a raised planter on selected thresholds.
// Duplicate the backs so the silhouette holds from either end of the ride.
function planter(F,u,id){
  const {W,block,at,grade,post}=F,d=.92,y=grade(u,d)+.23,clay=id%2?'#894832':'#b3a284';
  block(u,y-.05,d,.62,.48,.56,clay);
  block(u,y+.41,d,.68,.086,.62,clay);
  block(u,y+.49,d,.57,.012,.52,'#483c2c');
  post(u,d,.62,.56);
  const [x,,z]=at(u,y,d),mesh=W.buf('plain',x,z);
  for(let i=0;i<15;i++){
    const a=id+i*2.4,c=Math.cos(a),s=Math.sin(a);
    const rise=.39+.58*(i%5)/4,reach=.63-.31*(i%5)/4;
    const point=(l,h,q)=>[x+c*l*reach+s*q,y+.49+h*rise,z+s*l*reach-c*q];
    const base=point(.06,0,0),end=point(1,.72+.29*(i%3),0);
    const left=point(.62,1,-.091),right=point(.62,1,.091);
    const tone=W.lin(['#68813c','#426443','#9da846'][i%3]);
    mesh.quad(base,left,end,right,[-c*.72,.69,-s*.72],uv,tone);
    mesh.quad(base,right,end,left,[c*.72,-.69,s*.72],uv,tone);
  }
}

function swatch(i,portion=1){
  const l=(i%4+.016)/4,b=(i<4?.5:0)+.009,t=b+.482*portion;
  return [[l,b],[l+.242,b],[l+.242,t],[l,t]];
}

const menus=new Map([[7,1],[8,0],[11,1],[13,3],[14,1],[25,3],[26,3],[32,2],[35,1]]);
function shopGoods(F,u,y,w,id){
  const {block,grade,post,pane,at,W}=F;
  if(menus.has(id)){
    // A narrow roll-up print hung in the side window, clear of the door.
    const side=(id===25||id%3===2&&id!==26&&id!==35)?-1:1,x=u+side*(w/2-1.06);
    const h=id%2?1.32:1.51,top=y+2.35;
    block(x,top,.249,h/2+.091,.056,.084,brass,'metal');
    block(x,top-h-.028,.249,h/2+.065,.043,.06,steel,'metal');
    pane(x,top-h,.25,h/2,h,white,'fuyiMerch',swatch(menus.get(id)));
  }
  if(id===28||id===30){
    // Dish cards on the restaurant glazing and the low bakery print.
    const bakery=id===30,x=u+(bakery?1.87:-1.76);
    if(bakery){
      // The nested red trays stand on the sill beside the fruit stall.
      // Model the stack once and draw the thin rims on its front face.
      const a=u-w/2+.58;
      block(a,y+.005,.423,.542,1.93,.37,'#991c17');
      for(let j=0;j<16;j++){
        const h=y+.005+j*.12;
        pane(a,h+.025,.611,.232,.046,'#611f1c');
        pane(a,h+.088,.614,.555,.032,'#df3729');
      }
      block(a,y+1.925,.423,.555,.035,.381,'#df3729');
    }
    const color=bakery?'#dfb265':'#aab54c';
    block(x,y+.171,.215,1.87,.98,.068,color);
    const n=3;
    for(let i=0;i<n;i++){
      const w=1.83/n;
      pane(x+(i-(n-1)/2)*w,y+.196,.254,w-.047,.928,white,'fuyiMerch',swatch(bakery?(i===1?1:3):i%2));
    }
  }
  if(id===33){
    // Light-blue printed panels on both sides of the agency doors.
    for(const side of [-1,1]){
      const door=u-.137*(w-.49);
      const a=u+side*(w/2-.29),b=door+side*.977;
      const width=Math.abs(a-b),x=(a+b)/2;
      pane(x,y+.12,.218,width,2.14,'#82c2dc','white');
      for(let j=0;j<4;j++)pane(x,y+.42+j*.389,.224,width*.82,.144,'#396aa1','white');
      pane(x,y+1.966,.225,width*.91,.138,'#e3debc','white');
    }
  }
  if(id===31||id===32){
    // Crated drinks and a red chest freezer at the adjoining milk stall.
    const milk=id===32,x=u-(milk?1.83:1.89),base=grade(x,.81)+.23;
    if(milk){
      block(x,base-.065,.81,1.58,.891,.85,'#b71e19');
      block(x,base+.765,.81,1.618,.072,.901,silver,'metal');
      for(const side of [-1,1]){
        block(x+side*.383,base+.836,.81,.72,.025,.797,glass,'metal');
        pane(x+side*.48,base+.048,1.24,.321,.63,white,'fuyiMerch',swatch(2));
      }
      post(x,.81,1.58,.85);
    }else{
      for(let i=-1;i<=1;i++)for(let j=0;j<(i?3:2);j++){
        const c=i<0?'#e5cb6b':i?'#bcb8ab':'#7b9ba5',a=x+i*.493,h=base+j*.32;
        block(a,h-.027,.81,.476,.311,.594,c);
        block(a,h+.204,1.113,.445,.068,.018,ink);
        block(a,h+.038,1.111,.378,.071,.022,white);
      }
      post(x,.81,1.48,.594);
    }
  }
  if(![5,9,29].includes(id))return;
  const florist=id===9;
  const x=u+(florist?1.72:id===29?-1.249:-1.95);
  const base=grade(x,.962)+.23,wood=florist?'#955f42':'#425747';
  // The slatted stand stays close to the glass, inside the arcade.
  block(x,base-.086,.937,1.96,.507,.923,wood);
  for(const dx of [-.862,.862]){
    block(x+dx,base-.068,.987,.083,.539,.927,'#70543b');
    block(x+dx,base+.086,1.456,.063,.278,.024,brass);
  }
  block(x,base+.414,.958,2.02,.082,1.038,stone);
  post(x,.958,2.02,1.038);
  if(florist){
    for(let j=0;j<6;j++){
      const a=x+(j%3-1)*.631,b=j<3?.683:1.197;
      const h=base+(j<3?.76:.496),k=6+(j%2);
      if(j<3)block(a,base+.496,b,.613,.264,.421,wood);
      block(a,h,b,.303,.264,.309,j%3?'#dbc599':'#8e4036');
      block(a,h+.243,b,.366,.069,.354,cream);
      const size=.824+.096*(j%3);
      // Two intersecting stems per pot also read on the approach.
      pane(a,h+.138,b,size*.72,size,white,'fuyiMerch',swatch(k));
      const left=at(a,h+.138,b+size*.291),right=at(a,h+.138,b-size*.291);
      const up=p=>[p[0],p[1]+size,p[2]];
      W.buf('fuyiMerch',left[0],left[2]).quad(left,right,up(right),up(left),
        [Math.cos(F.angle),0,-Math.sin(F.angle)],swatch(k),W.lin(white));
    }
  }else{
    for(let j=-1;j<=1;j++){
      const a=x+j*.652;
      block(a,base+.723,.958,.615,.052,.999,wood,'plain',.49);
      block(a,base+.492,.564,.643,.469,.063,wood);
      for(const side of [-1,1]){
        block(a+side*.309,base+.774,.958,.046,.101,1.038,steel,'metal',.49);
        block(a+side*.309,base+.104,1.413,.046,.387,.064,wood);
      }
      for(const level of [.053,.454])block(a,base+level,1.42,.606,.086,.061,wood);
      // A sloping display tray, raised towards the shop.
      const p=[at(a-.297,base+.567,1.398),at(a+.297,base+.567,1.398),
        at(a+.297,base+1.036,.521),at(a-.297,base+1.036,.521)];
      const tilt=[.47*Math.sin(F.angle),.882,.47*Math.cos(F.angle)];
      W.buf('fuyiMerch',p[0][0],p[0][2]).quad(...p,tilt,swatch(4+((j+id)%2),.84),W.lin(white));
      pane(a,base+.13,1.414,.58,.324,white,'fuyiMerch',swatch(5-((j+id)%2),.28));
      block(a,base+.422,1.465,.228,.125,.017,'#edd672');
    }
  }
}

function slab(W,points,color,material='plain'){
  const [x,,z]=points[0];
  const b=W.buf(material,x,z),at=b.nv;
  for(const [X,Y,Z] of points)b.v(X,Y,Z,0,1,0,X/3,Z/3,...W.lin(color));
  for(let i=2;i<points.length;i++)b.tri(at,at+i-1,at+i);
}

function roof(F,l,r,height,depth,index){
  const {block}=F,u=(l+r)/2;
  // Ribs, rectangular roof access, vents and a few translucent patches.
  for(let i=l+1.1;i<r-.6;i+=1.08)
    block(i,height-.028,-depth/2,.048,.065,depth-.88,stone,'metal');
  if(index%3!==1){
    const c=u+(index%2?2:-2),d=-depth*.56;
    block(c,height-.046,d,3.83,1.36,2.68,cream);
    block(c,height+1.314,d,4.12,.142,2.904,stone);
    for(let i=0;i<6;i++)block(c,height+.29+i*.133,d+1.36,2.94,.074,.089,steel,'metal');
  }else{
    for(let i=-1;i<=1;i++){
      const x=u+3.66*i,d=-depth*.47;
      block(x,height-.02,d,2.7,.143,2.49,steel);
      block(x,height+.123,d,2.56,.045,2.29,'#6e9aa6','metal');
      block(x,height+.15,d,.08,.07,2.36,stone);
    }
  }
  for(const v of [l+2.5,l+4.54]){
    block(v,height-.03,-2.34,1.54,.61,1.49,stone);
    block(v,height+.58,-2.34,1.39,.093,1.36,steel,'metal');
    for(let j=-2;j<=2;j++)block(v+.232*j,height+.672,-2.34,.059,.05,1.24,silver,'metal');
  }
}

function cap(W,ring,h,single=false){
  slab(W,ring.map(([x,z])=>[x,h,z]),cream);
  for(let i=1;i<ring.length;i++){
    const f=frame(W,ring[i],ring[(i+1)%ring.length]);
    const u=f.L/2,g=Math.min(f.grade(0),f.grade(u),f.grade(f.L))-.8;
    f.pane(u,g,0,f.L,h+.34-g,stone);
    f.block(u,h+.25,.028,f.L+.008,.13,.17,cream);
    if(!single&&f.L>6){
      f.pane(u,h-3.29,.056,f.L*.65,1.53,glass,'storeUpper');
      f.block(u,h-3.43,.12,f.L*.69,.119,.36,white);
      for(let j=-2;j<=2;j++)f.block(u+j*f.L*.119,h-3.29,.115,.064,1.53,.086,steel,'metal');
    }
  }
}

function frontage(W,t){
  const big=t.fuyi===1713,{p}=t,start=big?4:2;
  const f=frame(W,p[start],p[start+1]);
  const {at,grade,block,pane}=f,bays=big?north:south;
  const counts=big?[0,5,7,9,11,13,16,19,21,23,25]:[0,4,8,11,14];
  const rear=z=>p[0][0]+(z-p[0][1])*(p[1][0]-p[0][0])/(p[1][1]-p[0][1]);
  const back=u=>{
    if(!big&&u===0)return p[1];
    if(!big&&u===f.L)return p[0];
    const z=at(u,0)[2];
    return [rear(z),z];
  };
  const toU=i=>bays[i]/bays.at(-1)*f.L;
  let prev;
  const bottom=u=>Math.max(grade(u),grade(u+.34),grade(u-.34))+.321;
  for(let j=1;j<counts.length;j++){
    const from=counts[j-1],end=counts[j],l=toU(from),r=toU(end),u=(l+r)/2;
    // The December 2022 panoramas see sky or the setback buildings
    // immediately above the shallow eaves on this part of the row.
    const lowRoof=big&&from>=5;
    const h=Math.max(grade(l),grade(r),grade(u))+(lowRoof?4.298:8.129)+(j%2)*.184;
    const y=Math.min(grade(l),grade(r),grade(u))-1.15;
    const a=back(l),b=back(r),rearFace=frame(W,b,a);
    const low=Math.min(W.ground(...a),W.ground(...b),rearFace.grade(rearFace.L/2))-.77;
    const depth=Math.min(at(l,0)[0]-a[0],at(r,0)[0]-b[0]);
    const col=lowRoof?(j%2?'#c2ae9a':'#afa08c'):[cream,'#d5cfbd','#e4d7bf','#c8c9bc','#e6ded0'][j%5];
    pane(u,y,0,r-l,h+.28-y,col);
    rearFace.pane(rearFace.L/2,low,-.029,rearFace.L,h+.28-low,stone);
    slab(W,[at(l,h),at(r,h),[b[0],h,b[1]],[a[0],h,a[1]]],j%2?'#cec7b5':'#dbd7c8');
    for(const face of [f,rearFace]){
      const front=face===f,c=front?u:face.L/2,width=front?r-l:face.L;
      face.block(c,h-.07,-.132,width,.43,.288,col);
      face.block(c,h+.33,-.081,width,.122,.447,white);
      face.block(c,h-.12,.17,width,.134,.365,stone);
    }
    // Cover only the exposed portion between neighbouring steps.
    if(prev!=null){
      const g=Math.min(h,prev);
      const outside=[at(l,0)[0],a[1]];
      const rise=prev>h?frame(W,outside,a):frame(W,a,outside);
      rise.pane(rise.L/2,g,0,rise.L,Math.abs(h-prev)+.32,stone);
      rise.block(rise.L/2,Math.max(h,prev)+.28,0,rise.L,.132,.17,cream);
    }else if(big){
      cap(W,[p[3],a,p[1],p[2]],h);
      const step=frame(W,p[3],p[4]);
      step.pane(step.L/2,y,0,step.L,h+.28-y,col);
      step.block(step.L/2,h+.23,0,step.L,.132,.17,cream);
    }
    else{
      const side=frame(W,p[1],p[2]),length=side.L;
      side.pane(length/2,low,0,length,h+.37-low,col);
      side.block(length/2,h+.29,0,length,.135,.25,cream);
      side.pane(length/2,h-3.29,.05,length*.6,1.52,glass,'storeUpper');
      side.block(length/2,h-3.42,.144,length*.63,.14,.405,white);
    }
    if(end===bays.length-1){
      if(big)cap(W,[b,p[5],p[6],p[0]],h,lowRoof);
      else{
        const side=frame(W,p[3],p[0]);
        side.pane(side.L/2,low,-.042,side.L,h+.33-low,col);
        side.block(side.L/2,h+.26,-.089,side.L,.157,.25,cream);
      }
    }
    if(!lowRoof)roof(f,l,r,h,depth,j);
    prev=h;
    for(let i=from;i<end;i++){
      const a=toU(i),b=toU(i+1),m=(a+b)/2,w=b-a,id=i+(big?14:0);
      const g=bottom(m),plinth=Math.min(grade(a),grade(b),g)-.62;
      block(m,plinth,.1,w-.012,g-plinth,.24,stone);
      block(m,g-.14,.292,w-.021,.145,.642,silver);
      windowBay(f,m,g,w,id);
      if(!lowRoof)upper(f,m,g,w,h,id);
      arcade(f,m,g,w,id);
      if(id===35)counter(f,m,g);
      shopGoods(f,m,g,w,id);
      if([2,5,9,13,19,24,32,35].includes(id))planter(f,b-.57,id);
      if(i%3===1){
        const v=a+.07,z=grade(v);
        block(v,z+.042,.248,.115,h+.01-z,.126,steel,'metal');
        for(let n=0;n<(lowRoof?2:4);n++)block(v,z+1.06+1.95*n,.252,.144,.066,.155,ink,'metal');
      }
    }
  }
}

// Park parallel to the shops, behind the striped rails, in the same
// strip occupied by the tree boxes. These use the parked scooter LODs.
function shopScooters({lin}){
  return [
    [-727.14,.09,'#394747'],[-715.64,3.01,'#558282'],[-713.38,.14,'#a53932'],
    [-703.59,3.27,'#272b30'],[-697.33,.19,'#e8e4d8'],[-694.84,3.04,'#22232b'],
    [-686.88,-.14,'#7a2636'],[-665.76,3.21,'#75b6bb'],[-663.31,3.01,'#242325']
  ].map(([z,s,tint])=>({x:edge(z)-.672,z,s,k:5,c:lin(tint)}));
}

// Continuous pavers on a grade that drops over four metres in the
// northern half. The outer border meets the existing kerb mesh.
function forecourt(W,bikes){
  const seams=[-769.5,-762.3,-760.6,-752.4,-576.1,-572.3,-458];
  const mesh=W.buf('pave',-505,-611);
  const contact=parkingShade(bikes);
  const shade=([x,,z])=>contact(x,z)*(.55+.45*Math.min(1,Math.abs(x-front(z))*.66));
  for(let i=1;i<seams.length;i++){
    const start=seams[i-1],end=seams[i],rows=Math.ceil(end-start);
    const shops=start===-752.4;
    // Subdivide the outer metre around the wheels. Contact darkening
    // lives on the pavers themselves, following their crossfall and UVs.
    const n=shops?10:6;
    const pt=(j,k)=>{
      const z=start+(end-start)*j/rows;
      const l=front(z+(z===-576.1&&start===z ? .00001 : 0))-.065,r=edge(z);
      const x=shops?(k<4?l+(r-1.344-l)*k/4:r-1.344*(n-k)/6):l+(r-l)*k/n;
      return [x,W.ground(x,z)+.23,z];
    };
    for(let j=0;j<rows;j++){
      const z=start+(end-start)*(j+.5)/rows;
      const steps=shops&&bikes.some(t=>Math.abs(z-t.z)<1.9)?5:1;
      for(let k=0;k<n;k++)for(let m=0;m<steps;m++){
        const a=j+m/steps,b=j+(m+1)/steps;
        const p=[pt(a,k),pt(b,k),pt(b,k+1),pt(a,k+1)];
        const tone=shops?(k>=9?'#9c8f82':k===0?'#a48170':'#b79784'):
          k===5?'#b7a78e':k===0?'#cec2ae':j%16===0?'#d6c8b5':'#e2dac7';
        mesh.quad(...p,[0,1,0],p.map(([x,,z])=>[x/3,z/3]),W.lin(tone),undefined,shops?p.map(shade):undefined);
      }
    }
  }
}
function planting(W){
  const items=[];
  // Preserve the growth sequence of the first thirteen trees. Give
  // the three extra crowns near the speed table an explicit height.
  const row=[-749,-742,-730,-721,-709,-691.84,-660,-646,-638,-628,-612,-603,-586];
  for(const [i,z] of [...row,-700.63,-681.94,-669.26].entries()){
    const x=edge(z)-.59;
    const h=W.ground(x,z)+.23;
    const market=z>=-721&&z<=-660;
    items.push({x,z,k:0,lift:.23,crown:i%2,stretch:i>=row.length?1.18:undefined,
      s:(market?.851:.66)+.19*Math.sin(i*2+.55)**2,
      azimuth:i*2.17,c:i%3?[.83,1.04,.82]:[1.08,1.06,.86]});
    W.box('plain',x,h-.11,z,1.18,.208,1.56,'#625644');
    for(const d of [-1,1]){
      W.box('plain',x+d*.565,h-.133,z,.116,.321,1.67,stone);
      W.box('plain',x,h-.133,z+d*.774,1.035,.321,.126,stone);
      for(const v of [-.28,.28])items.push({x:x+v,z:z+d*.437,k:2,s:.39,lift:.327,c:[1.11,1.3,.82]});
    }
  }
  return items;
}

export function makeFuyi(W){
  const south=W.tops.find(t=>t.fuyi===1710),north=W.tops.find(t=>t.fuyi===1713);
  if(!south&&!north)return [];
  materials(W);
  for(const t of [south,north])if(t)frontage(W,t);
  if(!south||!north)return [];
  const bikes=shopScooters(W);
  forecourt(W,bikes);
  fuyiMedian(W);
  fuyiFittings(W);
  fuyiSouthBeds(W);
  fuyiShelter(W);
  return [...planting(W),...bikes,...makeZhongfu(W),...zhongfuDeck(W)];
}
