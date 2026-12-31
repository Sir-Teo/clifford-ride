// 4 November 2019, the northern apron of 钟福广场. The same guard selects
// the edges in the assembled world and on the compact map. Retain the
// walls of the surveyed footprints and the covered walk beside 1712.
import {deckEdge} from './zhongfu-site.js';
import {square} from './zhongfu-square.js';

const sites=[
  [1705,[2,6,7,8],'-6173,-7260,-6169,-7167,-6175,-6930,-6176,-6058,-5300,-6043,-5335,-6868,-5331,-7228,-5606,-7239,-5623,-7254'],
  [1706,[0,3,4],'-5469,-7338,-5211,-7338,-5211,-7695,-5352,-7695,-5470,-7604'],
  [1712,[0],'-5370,-7341,-5372,-7246,-5330,-7245,-5335,-6868,-5221,-6866,-5211,-7338'],
  // This boundary coincides with the mall wall and projects a few
  // metres further west. Only replace the three overlapping edges.
  [1708,[13,14,15],'-6212,-7261,-6219,-7170,-6223,-6047,-6254,-4435,-5330,-4430,-5237,-4468,-5217,-4581,-5224,-4966,-5447,-4973,-5445,-5602,-5313,-5598,-5300,-6043,-5335,-6868,-5331,-7228,-5606,-7239,-5623,-7254']
];

function siteId(D,p){
  if(!D?.fuyi||!p?.length||p[0][0]> -520||p[0][0]< -625||p[0][1]> -720||p[0][1]< -735)return;
  for(const [id,,points] of sites){
    const b=D.buildings?.[id],r=b?.[4];
    if(b?.[0]===3&&b[1]===2&&b[2]===0&&!b[3]&&!b[5]&&!b[6]&&r?.length===p.length*2&&r.join()===points&&
      p.every(([x,z],i)=>x===r[i*2]/10&&z===r[i*2+1]/10))return id;
  }
}
export function zhongfuWall(D,p,i){
  if(deckEdge(D,p,i))return true;
  const id=siteId(D,p);
  return !!id&&sites.some(([n,edges])=>n===id&&edges.includes(i));
}
const trim='#d4bd98',cream='#e9e3cf',ink='#302c2c',silver='#babbb2',gold='#e0bc62';
const types=[
  ['悟空眼镜   验光 配镜','#1e695e','#fae9ab'],['香妃茶','#202329'],['眼镜','#2ca9bd'],
  ['菲亚口腔','#e6e4da','#202528'],['牙齿种植    牙齿矫正    牙齿修复','#353c42'],
  ['合源置业','#a52520'],['宗正地产','#e5ce81','#a82121'],['家如地产','#ae3028'],
  ['鼻炎健康馆','#943031','#ffcd45'],['浦发银行','#24334e'],['SPD BANK','#253660'],
  ['利奥牛扒','#623e42'],['暖丝坊','#1d332e'],['中国海鲜','#382d2b'],
  ['信和超市','#b12f29','#f4cc56'],['Shinwa - Mart','#b12f29','#f4cc56'],
  ['中西餐厅','#242628'],['自然之花','#252626'],['凉茶','#396e51'],
  ['便 利 店','#486547'],['咖啡','#201f20'],['钟','#404650','#4ab3d2'],
  ['福','#404650','#4ab3d2'],['广','#404650','#4ab3d2'],['场','#404650','#4ab3d2'],
  ['国际影城','#783429'],['餐饮娱乐','#287c93'],['生鲜超市','#8c2922'],['出口','#247555'],
  ['自助银行','#263456'],['配镜中心','#396d79'],['文具','#775f41']
];
// The same view-dependent shader as the other shopping streets. Allocate
// eight small interiors and keep the painted stock behind the front glass.
function displays({cv,mats,tx,night,rng}){
  const [canvas,g]=cv(896,832),r=rng(1706);
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const lit='#fff5ce',steel='#adbac6',dark='#20262a';
  for(let i=0;i<8;i++){
    g.save();g.translate(i%2*448,(3-(i>>1))*208);
    g.beginPath();g.rect(0,0,448,208);g.clip();
    fill(0,0,448,208,i>4?'#272325':'#bcae90');
    fill(0,158,448,50,i>4?'#423137':'#66584c');
    for(let j=0;j<7;j++)fill(25+j*61,17,29,4,lit);
    if(i<=1){
      // Two tiers of optical frames, mirrored cabinets, a lit glass counter.
      for(let j=0;j<4;j++){
        const x=19+j*104;
        fill(x,31,100,113,i?'#829d96':'#35484a');
        for(let k=0;k<4;k++){
          const y=53+k*23;
          fill(x+2,y+6,96,3,lit);
          for(let n=0;n<3;n++){
            const a=x+18+n*32;
            g.strokeStyle=r()<.56?'#eed9a3':dark;g.lineWidth=1.9;
            for(const s of [-1,1]){
              g.beginPath();g.ellipse(a+s*6,y,5.2,3.6,0,0,Math.PI*2);g.stroke();
            }
            fill(a-2,y-2,4,2,g.strokeStyle);
          }
        }
        fill(x,139,99,33,dark);fill(x,138,99,3,lit);
      }
    }else if(i<=3){
      // Estate agent window cards with small prints and price bands.
      fill(69,47,311,91,'#69504b');
      for(let j=0;j<6;j++){
        const x=83+j*46;
        fill(x,65,34,27,steel);fill(x+14,90,5,17,dark);
      }
      fill(67,103,311,29,'#90664e');fill(67,132,311,9,dark);
      for(const x of [15,93,287,365])for(let j=0;j<4;j++){
        const y=35+j*35;
        fill(x,y,69,32,'#f4eee4');fill(x+2,y+3,65,4,i===2?'#be3122':'#3574a0');
        fill(x+3,y+10,25,18,r()<.5?'#aa906e':'#7a8984');
        for(let k=0;k<4;k++)fill(x+32,y+11+k*5,18+r()*15,2,dark);
      }
    }else if(i===4){
      fill(0,29,448,109,'#244064');
      fill(0,47,448,6,'#a64247');
      for(let k=0;k<4;k++){
        const a=21+k*104;
        fill(a,54,92,121,steel);fill(a+8,63,76,57,'#343e50');
        fill(a+18,68,56,36,'#6296c7');fill(a+8,116,76,6,lit);
        fill(a+25,131,42,5,dark);fill(a+4,151,84,2,'#4c5d64');
      }
    }else{
      for(let j=0;j<14;j++)for(let n=0;n<3;n++)
        fill(25+j*31,9+n*11,5,2+n,lit);
      const captions=i===7?['钟福广场','出口']:i===6?['国际影城','餐饮']:['超市','购物'];
      for(let j=0;j<2;j++){
        const a=26+j*233;
        fill(a,53,161,26,'#49181a');
        g.fillStyle='#ff7942';g.textAlign='center';g.font='bold 21px sans-serif';
        g.fillText(captions[j],a+80,73);
        for(let k=0;k<4;k++){
          const x=a+k*42;
          fill(x,88,36,69,'#665754');fill(x+3,92,30,39,i===7?'#3d6f83':'#ab5631');
          fill(x+3,131,30,17,lit);
        }
      }
    }
    g.restore();
  }
  const m=mats.zhongfuWindow=mats.streetWindow.clone();
  m.map=tx(canvas);m.onBeforeCompile=mats.streetWindow.onBeforeCompile;
  m.customProgramCacheKey=mats.streetWindow.customProgramCacheKey;
  night.push([m,.81,.2]);m.emissiveIntensity=.2;
}

function labels(W){
  const {mats,cv,tx,night}=W;
  if(!mats?.white||!cv||!tx||!night||mats.zhongfu)return;
  const [c,g]=cv(1344,756);
  for(const [i,[text,bg,fg]] of types.entries()){
    g.save();g.translate((i%4)*336,(8-(i>>2))*84);
    g.fillStyle=bg;g.fillRect(0,0,336,84);
    g.fillStyle=fg??'#f7f3de';g.textAlign='center';g.textBaseline='middle';
    g.font='700 57px "PingFang SC","Noto Sans SC",sans-serif';
    if(text.length===1)g.scale(4,1);
    g.fillText(text,text.length===1?42:168,43,307);
    g.restore();
  }
  for(const [i,text] of ['超市','国际影城','口腔','影院','购物','餐饮'].entries()){
    g.save();g.translate(224*i,0);
    g.fillStyle=['#427349','#bd8c62','#296a98','#8f3739','#c98b80','#683f43'][i];
    g.fillRect(0,0,224,84);g.translate(112,42);g.rotate(Math.PI/2);
    g.fillStyle='#ffefd2';g.font='bold 42px sans-serif';g.textAlign='center';
    for(let j=0;j<text.length;j++)g.fillText(text[j],0,15+48*(j-(text.length-1)/2));
    g.restore();
  }
  displays(W);
  const m=mats.zhongfu=mats.white.clone();
  m.map=m.emissiveMap=tx(c);m.emissive.set('#fff3d6');m.emissiveIntensity=.114;
  night.push([m,.953,.114]);
}
function frame(W,t,i,offset){
  const [x,z]=t.p[i],[X,Z]=t.p[(i+1)%t.p.length],L=Math.hypot(X-x,Z-z);
  const s=(Z-z)/L,c=(X-x)/L,angle=Math.atan2(-s,c);
  const world=(u,v)=>[x+u*c-v*s,z+u*s+v*c];
  const P=(u,y,v)=>[x+u*c-v*s,y,z+u*s+v*c];
  const block=(u,y,v,w,h,d,col,m='plain',pitch=0)=>W.box(m,...P(u,y,v),w,h,d,col,angle,pitch);
  const solid=(u,d,w,depth)=>W.solid(...world(u,d),w,depth,angle);
  const grade=(u,v=0)=>W.ground(...world(u,v));
  const plane=(l,r,y,h,d,col,m='plain',uv)=>{
    W.buf(m,x,z).quad(P(l,y,d),P(r,y,d),P(r,y+h,d),P(l,y+h,d),[-s,0,c],
      uv??[[0,0],[(r-l)/3,0],[(r-l)/3,h/3],[0,h/3]],W.lin(col));
  };
  const name=(id,u,y,d,w,h)=>{
    const a=(id%4+.012)/4,b=((id>>2)+.041)/9;
    plane(u-w/2,u+w/2,y,h,d,'#ffffff','zhongfu',[[a,b],[a+.244,b],[a+.244,b+.102],[a,b+.102]]);
  };
  const lo=Math.min(grade(0),grade(L),grade(L/2))-1.05;
  plane(0,L,lo,t.top-lo,offset,'#988467');
  return {W,L,block,P,plane,name,grade,solid,world,angle,top:t.top};
}

function store(f,u,w,id,room){
  const {block,plane,grade,name}=f;
  const y=grade(u)+.126,l=u-w/2,r=u+w/2;
  block(u,y-.59,.178,w,.662,.316,'#7e7767');
  const display=id===0?0:id===30||id===2?1:id===5||id===7?2:id===6?3:id===29?4:id===9?3:null;
  room=id===8?3:display??room;
  plane(l,r,y,2.879,.347,'#e2e4e1',id===8?'fuyiDisplay':display===null?'streetWindow':'zhongfuWindow',
    [[room+.006,0],[room+.994,0],[room+.994,1],[room+.006,1]]);
  for(const t of [l+.07,u-.74,u+.74,r-.07])block(t,y-.027,.37,.093,2.983,.119,silver,'metal');
  for(const a of [-.138,.138])block(u+a,y+.81,.459,.048,.92,.061,gold,'metal');
  block(u,y+2.876,.382,w,1.064,.577,ink);
  name(id,u,y+2.928,.684,w-.137,.959);
}
function upper(f,u,w,n,y,rows){
  const {top,block,plane}=f,step=w/n,rise=(top-y-.43)/rows;
  block(u,y-.46,.144,w,.468,.422,'#7b6557');
  for(let j=0;j<n;j++){
    const a=u-w/2+step*(j+.5);
    for(let i=0;i<rows;i++){
      const h=y+i*rise;
      plane(a-step*.5,a+step*.5,h,rise,.175,'#adb3be','foyer',[[0,0],[3,0],[3,1],[0,1]]);
      for(const k of [-1,0,1])block(a+step*k/4,h,.231,.066,rise,.099,silver,'metal');
      block(a,h,.292,step,.179,.342,ink,'metal');
      for(let k=0;k<3;k++)block(a,h+.153+.113*k,.44,step,.054,.106,silver,'metal');
    }
    block(a-step*.5+.146,y-.39,.395,.337,top-y+.39,.645,trim);
  }
  block(u,top-.44,.362,w,.431,.79,cream);
  block(u,top-.07,.455,w+.17,.146,.995,trim);
}

function optician(f,north){
  const {grade,block,name,L,top}=f;
  const n=north?3:5,step=L/n;
  for(let j=0;j<n;j++)store(f,step*(j+.5),step-.05,north?[31,30,2][j]:[2,30,0,1,1][j],4+j%4);
  const y=north?11.74:11.33;
  block(L/2,y-.24,.291,L,.276,1.055,gold,'metal');
  block(L/2,y,.312,L,1.978,.842,cream);
  name(3,L*.219,y+.04,.753,L*.425,1.875);
  name(4,L*.706,y+.378,.754,L*.554,1.158);
  block(L/2,y+1.95,.325,L,.124,1.079,gold,'metal');
  upper(f,L/2,L,north?3:6,y+2.51,4);
  // The screen wraps the corner, with four dark horizontal louvres
  // between the metal window guards and an oversized pale dental sign.
  for(let i=0;i<=n;i++){
    const u=.25+(L-.5)*i/n;
    block(u,grade(u)-.43,.32,.346,y-grade(u)+.26,.87,trim);
  }
  for(let j=0;j<5;j++)block(L/2,y-.88+j*.143,.621,L,.084,.142,bronze,'metal');
  block(L/2,top-.121,.533,L,.324,.591,cream);
}

const bronze='#79604d';
function entrance(f){
  const {block,name,grade,plane,top}=f,u=10.98,w=18.71;
  const y=grade(u)+.09,h=top-y;
  block(u,y-.692,.27,w,h+.74,.42,'#ad3633');
  for(const s of [-1,1])for(let j=0;j<4;j++){
    const a=u+s*(5.03+j*1.327);
    block(a,y-.686,.5,.252,h+.74,.58,cream);
    if(j!==3){
      const c=a+s*.635,v=(j+(s>0?3:0))/6+.004;
      block(c,y+5,.552,1.07,h-6,.279,ink);
      plane(c-.5,c+.5,y+5.1,h-6.2,.703,'#ffffff','zhongfu',
        [[v,.893],[v,.996],[v+.158,.996],[v+.158,.893]]);
    }
  }
  block(u,y+.04,.478,9.83,h-.12,.82,'#484750','metal');
  for(let j=0;j<4;j++)name(21+j,u,top-1.708-1.422*j,.903,1.588,1.392);
  block(u,y+.026,.749,8.837,7.912,.638,cream);
  block(u,y+3.817,1.097,7.993,3.771,.238,'#20232b','metal');
  plane(u-3.791,u+3.791,y+4.024,3.414,1.222,'#31323a','metal');
  for(const [a,width,t] of [[u,7.83,6],[u-6.86,4.22,5],[u+6.86,4.22,7]]){
    const r=grade(a)+.09;
    block(a,r-.371,1.06,width,4.126,.333,ink);
    plane(a-width*.48,a+width*.48,r,3.71,1.243,'#b9b1a8','zhongfuWindow',
      [[t+.01,.01],[t+.988,.01],[t+.988,.992],[t+.01,.992]]);
    block(a,r+3.693,1.45,width,.185,.79,ink,'metal');
    for(let j=0;j<6;j++)block(a+width*((j+.5)/6-.5),r+3.67,1.69,.092,.025,.115,cream);
    for(let i=0;i<=4;i++)block(a+width*(i/4-.5),r,1.27,.112,3.723,.127,ink,'metal');
  }
  // Copper coloured projecting lid, visible panel seams and angled ties.
  block(u,top-.089,2.173,w+.93,.559,4.72,'#9e562d','metal');
  block(u,top+.47,2.173,w+1.27,.166,4.92,'#c17a4b','metal');
  for(let j=0;j<=23;j++)block(u-9.735+.8465*j,top-.124,2.23,.028,.051,4.631,'#6c4029');
  for(const s of [-1,1]){
    block(u+3.84*s,top-5.784,2.376,.247,6.169,.296,'#434249','metal',.475);
    block(u+3.84*s,top-.497,3.821,.39,.534,.468,'#514b48','metal');
  }
  f.solid(u,1.169,17.933,.281);
}

function supermarket(f){
  const {block,plane,name,grade,top}=f;
  const low=grade(33)+4.48;
  for(let j=0;j<5;j++)store(f,23.007+j*5.16,5.109,[20,16,19,18,17][j],j%5);
  upper(f,32.929,25.68,6,low+1.05,2);
  block(32.923,low-.51,.832,25.712,.325,1.99,bronze,'metal');
  for(let j=0;j<7;j++)block(32.926,low-.15+j*.164,1.821,25.702,.068,.086,silver,'metal');
  block(49.587,low-.166,.817,9.762,top-low+.46,1.761,'#a52526');
  for(const u of [45.206,53.968])block(u,low-.24,1.741,.344,top-low+.87,.289,bronze);
  name(14,49.58,low+4.139,1.712,8.156,1.786);
  name(15,49.58,low+2.991,1.713,8.133,1.211);
  const y=grade(49.58);
  block(49.58,y-.7,.236,9.14,low-y+.552,.306,ink);
  plane(45.217,53.952,y,low-y-.14,.417,'#715441','streetWindow',
    [[3.02,.07],[3.98,.07],[3.98,.949],[3.02,.949]]);
  name(28,49.58,y+3.48,.446,2.14,.647);
  for(const s of [-1,1]){
    const a=49.58+s*4.11;
    block(a,y-.327,1.39,.44,low-y+.426,.546,bronze);
    f.solid(a,1.39,.46,.541);
  }
  for(const u of [25.8,41.35,49.58]){
    const w=u>46?9.39:11.773;
    block(u,top,.315,w,2.129,.33,ink);
    name(u>46?16:u<30?25:26,u,top+.068,.509,w-.194,1.986);
    for(const s of [-1,1])block(u+s*w*.45,top,-.892,.124,2.942,.137,bronze,'metal',-.779);
  }
}

// Curved stair glass with narrow steel rings against the tall bank pier.
function bank(f){
  const {block,grade,L,name,plane,W,P,angle}=f;
  const x=14.22,y=grade(x),top=f.top;
  for(let i=0;i<5;i++)store(f,2.65+i*5.33,5.265,[16,12,9,29,13][i],i%5);
  upper(f,L/2,L,7,y+6.057,2);
  block(L/2,y+4.15,.391,L,1.887,.887,'#514744');
  name(9,x,y+4.21,.849,7.23,1.652);
  name(10,x+5.835,y+4.36,.848,4.22,1.48);
  name(11,x-8.417,y+4.23,.847,8.228,1.575);
  block(x,top-5.37,.644,6.93,5.27,.42,ink);
  plane(x-3.244,x+3.244,top-5.24,4.96,.883,'#505b73','metal');
  name(10,x,top-3.811,.897,4.66,1.28);
  const u=24.45,base=grade(u);
  block(u,base-.385,.625,3.96,top-base+.361,1.295,cream);
  block(u,top-.585,1.64,4.303,.596,3.006,trim);
  const b=W.buf('foyer',...f.world(u,1.32));
  function band(r,Y,H,c){
    for(let j=0;j<12;j++){
      const pt=(i,h)=>P(u-r*Math.cos(i*Math.PI/12),h,1.32+r*Math.sin(i*Math.PI/12));
      const a=angle+Math.PI*((j+.5)/12-.5);
      b.quad(pt(j,Y),pt(j+1,Y),pt(j+1,H),pt(j,H),[Math.sin(a),0,Math.cos(a)],
        [[j/4,0],[(j+1)/4,0],[(j+1)/4,1],[j/4,1]],W.lin(c));
    }
  }
  for(let i=0;i<8;i++){
    const h=(top-base-.581)/8;
    band(1.422,base+i*h-.019,base+(i+1)*h,'#9dc7de');
    band(1.462,base+i*h,base+i*h+.083,'#b9af9b');
  }
  f.solid(u,1.891,2.566,1.662);
}

function arcade(f,side){
  const {block,grade,W,L,P}=f;
  const run=side?L:9.823,h=9.73;
  for(let i=0;i<3;i++)store(f,run*(i+.5)/3,run/3-.027,side?5+i:[1,8,5][i],i+4);
  upper(f,L/2,L,side?2:5,h+.871,2);
  if(side)return;
  block(4.91,h,1.946,9.822,.461,4.005,cream);
  for(let i=0;i<18;i++)block(4.894,h-.14,.338+i*.178,9.389,.147,.123,'#744932');
  const center=6.65,offset=2.22;
  for(let j=0;j<2;j++){
    const u=center-4.684*j,v=offset+.102*j;
    const [x,z]=f.world(u,v);
    W.cyl('metal',x,h-.215,z,1.39,.132,'#2e493f',24);
    for(let i=0;i<18;i++){
      const p=(k,r)=>P(u+r*Math.cos(k*Math.PI/9),h-.214,v+r*Math.sin(k*Math.PI/9));
      const b=W.buf('white',x,z);
      b.quad(p(i,1.39),p(i,1.768),p(i+1,1.768),p(i+1,1.39),[0,-1,0],
        [[0,0],[1,0],[1,1],[0,1]],W.lin(cream));
      if(i%2===0){
        const [X,,Z]=p(i,1.57);
        W.cyl('white',X,h-.246,Z,.091,.033,'#fff2cc',8);
      }
    }
  }
  for(const u of [1.529,8.45]){
    const y=grade(u,3.297);
    block(u,y-.19,3.297,.442,h-y+.19,.452,cream);
    f.solid(u,3.297,.442,.452);
  }
}

// Service elevation behind the ramp. A deep shadow band, blank panels,
// ochre pilasters and rainwater pipes replace the unrelated shops.
function loadingWall({L,block,plane,top}){
  const width=L/11;
  plane(0,L,3,top-3,.071,'#d7cbb6');
  plane(0,L*.54,3,5.46,.102,'#413f39');
  block(L/2,top-.56,.26,L,.35,.63,'#706c61');
  for(let i=0;i<11;i++){
    const a=i*width,b=a+width;
    plane(a+.52,b-.19,8.62,top-9.59,.137,'#eae2cd');
    block(a+.21,3.8,.214,.43,top-4.22,.41,i<6?'#b3976e':'#b8a688');
    if(i%2===1){
      block(a+.59,4.3,.323,.122,top-4.98,.142,silver,'metal');
      for(const y of [6,10,14])block(a+.59,y,.323,.175,.082,.2,'#5c5751','metal');
    }
  }
  for(let j=0;j<3;j++)block(L-.93,4.67+j*.248,.193,1.7,.188,.264,'#295779');
}

export function makeZhongfu(W){
  if(!W.D?.fuyi)return [];
  const items=[];
  let main=false;
  for(const t of W.tops){
    const id=siteId(W.D,t.p);
    if(!id)continue;
    labels(W);
    const draw=i=>frame(W,t,i,id===1708?.021:.042);
    if(id===1705){
      main=true;
      loadingWall(draw(2));
      bank(draw(6));draw(7);
      const f=draw(8);
      entrance(f);supermarket(f);
    }else if(id===1706){
      arcade(draw(0),false);
      optician(draw(3),true);
      optician(draw(4),false);
    }else if(id===1712)arcade(draw(0),true);
    else for(const i of [13,14,15])draw(i);
  }
  if(main)square(W,items);
  return items;
}
