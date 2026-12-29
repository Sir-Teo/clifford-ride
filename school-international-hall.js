// CIS Showcase 00:19–21, 00:25–42 and 00:58–01:07. The display contents
// are original illustrations without individual portraits or signatures.
import {frontX,frontZ,classX,hallEnd,lessons,studioDoors} from './international-plan.js';
import {roomDoors} from './school-entries.js';
import {pi,pearl,trim,steel,ink,paint} from './school-fittings.js';

const jade='#087d78',red='#91352c',oak='#c89c68',blue='#163468',gold='#f6cf57';
const side=classX-frontX-.16;
const crop=(x,y,w,h)=>[[x,y+h],[x+w,y+h],[x+w,y],[x,y]].map(([u,v])=>[u/1024,1-v/1024]);

function hallArt(g){
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const line=(x,y,txt,n,col=pearl,max=400)=>{
    g.font='bold '+n+'px sans-serif';g.fillStyle=col;g.textAlign='center';g.fillText(txt,x,y,max);
  };
  // Two dark blue acrylic plates with gold letters, separate room number
  // and corner screws. Letter strips hang alongside the observation glass.
  for(const [i,{no,grade}] of lessons.entries()){
    const x=i*340;
    rect(x,0,336,222,blue);
    line(x+168,32,'祈福英语实验学校',18,pearl);
    line(x+168,56,'C L I F F O R D   S C H O O L',13,pearl);
    line(x+168,124,'Grade '+grade,49,gold);
    rect(x,145,336,7,'#172244');
    line(x+168,208,String(no),61,gold);
    for(let k=0;k<5;k++){
      rect(x+k*66,226,66,67,['#b9dded','#e3adc2','#e7d6a9','#acc7a0','#f59370'][k]);
      line(x+33+k*66,282,'GRADE'[k],57,'#14202c');
    }
  }
  rect(0,297,506,103,'#126643');line(250,373,'↑  出口   EXIT',70);
  rect(512,297,512,103,blue);line(768,367,'104    •    105    •    108',46,gold);
  // Small alternating painted and mounted works, with different skies,
  // hills, tree lines and paper borders on each project.
  for(let i=0;i<16;i++){
    const x=i%8*128,y=404+Math.floor(i/8)*156;
    rect(x,y,126,154,i%2?'#f6e6bd':pearl);
    rect(x+7,y+7,112,117,['#93bdd4','#e5ae72','#8f97bf','#a4c8b4'][i%4]);
    g.fillStyle=i%2?'#ffe59e':'#fff4e5';g.beginPath();
    g.arc(x+31+i*43%66,y+32+i*5%37,18,0,2*pi);g.fill();
    for(let k=0;k<3;k++)for(let j=0;j<56;j++){
      const h=32+13*Math.cos(.093*j+i+k)+5*Math.sin(.23*j+i*8)-k*8;
      rect(x+7+2*j,y+124-h,2,h,['#577794','#426f63','#203b4a'][k]);
    }
    for(let j=0;j<5;j++){
      const u=x+15+(j*29+13*i)%92,v=y+84+(j*7+i*23)%29;
      rect(u,v,2,y+124-v,'#4b4040');
      g.fillStyle=paint[(i+j)%8];g.beginPath();g.arc(u+1,v,7+j%3,0,2*pi);g.fill();
    }
    rect(x+12,y+137,40+i*23%62,3,'#52687e');
  }
  for(let i=0;i<8;i++){
    const x=i*128,c=paint[(i*3)%8];
    rect(x,718,126,303,pearl);rect(x+7,726,112,35,c);
    line(x+63,750,['DESIGN','WATER','FORESTS','COLOUR','ECOLOGY','ENERGY','OCEANS','SOUND'][i],18,pearl,105);
    for(let j=0;j<9;j++)rect(x+11,772+j*9,73+(17*j+31*i)%35,3,ink);
    for(let j=0;j<5;j++){
      const h=23+(j*37+i*13)%69;
      rect(x+10+j*22,961-h,18,h,j%2?c:steel);
    }
    rect(x+8,965,110,4,ink);rect(x+31,990,64,5,c);
  }
}

function trophies(W,z){
  const {box,cyl}=W;
  const b=(...a)=>box('plain',...a);
  // Recessed plinth, lockable base cupboards, brass stems and varied
  // cup profiles reflected in the warm, pale backs of three shelves.
  b(.28,0,z,.43,.15,3.83,'#604837');
  b(.31,.15,z,.53,2.51,3.91,oak);
  b(.576,.695,z,.015,1.887,3.8,'#eddbb9');
  for(let k=0;k<4;k++){
    const u=z+(k-1.5)*.951;
    b(.598,.162,u,.054,.49,.938,'#e1c295');
    box('metal',.643,.48,u-.389,.038,.104,.022,steel);
  }
  for(let j=0;j<4;j++)b(.462,.65+j*.64,z,.49,.062,3.88,'#eacd9d');
  for(let i=0;i<5;i++){
    const u=z+(i-2)*.95;
    b(.473,.64,u,.493,1.98,.041,oak);
    box('metal',.72,.71,u,.021,1.864,.023,steel);
  }
  for(let j=0;j<3;j++)for(let i=0;i<8;i++){
    const u=z+(i-3.5)*.475,y=.712+j*.64,h=.117+.033*((i*5+j*11)%4),metal=(i+j)%3?'#daaa42':'#c2ced0';
    b(.605,y,u,.175,.063,.192,'#493429');
    b(.696,y+.009,u,.006,.043,.134,gold);
    cyl('metal',.609,y+.063,u,.067,h,metal,8,.019);
    cyl('metal',.609,y+h+.056,u,.046,.169,metal,10,.128);
    cyl('metal',.609,y+h+.223,u,.132,.021,metal,10);
    for(const s of [-1,1])b(.609,y+h+.083,u+s*.121,.022,.145,.024,metal,0,s*.63);
  }
  for(let i=0;i<4;i++){
    box('glow',.617,2.549,z+(i-1.5)*.95,.077,.017,.88,'#fff2cc');
    for(const k of [-1,1])box('metal',.739,1.426,z+(i-1.5)*.95+.391*k,.025,.144,.016,steel);
  }
}

export function makeInternationalHall(W){
  const {box,art,panel,plane}=W,b=(...a)=>box('plain',...a);
  const [n,s]=hallEnd,len=s-n,mid=(n+s)/2;
  W.mats.hallPanes=W.mats.glow.clone();
  art('exhibit',1024,1024,hallArt,true);
  b(side/2,-.14,mid,side,.14,len,'#e4dccc');
  b(side/2,3.28,mid,side,.14,len,'#f8f6eb');
  for(let i=0;i<48;i++)b(side/2,.001,n+i*.703,side,.003,.01,'#c3bbaa');
  for(let i=1;i<6;i++)b(i*side/6,.002,mid,.011,.003,len,'#c3bbaa');
  for(const x of [.5,side-.5])b(x,.005,mid,.061,.002,len,'#b19579');
  for(const z of [n,s])b(side/2,0,z,side,3.3,.16,pearl);
  for(let j=0;j<12;j++){
    const z=n+1.34+j*2.82;
    if(j%2===0)b(side/2,3.122,z+.87,side,.158,.34,trim);
    for(const x of [1.13,3.34]){
      b(x,3.211,z,.43,.069,1.34,steel);
      for(const u of [-.136,0,.136])box('glow',x+u,3.19,z,.098,.029,1.272,'#fffef9');
    }
  }
  // The inside of the glazed bank. Only the open central pair reveals
  // the exterior. Fixed panes pick up outdoor time and weather.
  for(const [a,c] of [[n,-1.04],[1.04,s]]){
    b(.067,0,(a+c)/2,.132,3.28,c-a,pearl);
    b(.151,0,(a+c)/2,.039,.123,c-a,'#7e7868');
  }
  b(.065,2.23,0,.13,1.05,2.08,pearl);
  for(const k of [-1,1]){
    for(let i=0;i<3;i++){
      const z=k*(1.56+i*1.02);
      b(.151,.085,z,.086,2.746,1.014,steel);
      box('hallPanes',.202,.178,z,.027,2.589,.937,'#d2e6e9');
      for(const h of [.76,1.31,1.86,2.23])b(.231,h,z,.071,.054,.948,pearl);
      b(.232,.162,z,.074,2.63,.043,trim);
    }
    b(.147,0,1.045*k,.3,2.316,.069,steel);
  }
  b(.18,2.23,0,.13,.097,2.155,steel);
  box('hallPanes',.162,2.331,0,.048,.435,2.044,'#daeef2');
  b(.211,2.33,0,.04,.48,.042,trim);
  b(.293,2.565,0,.123,.319,1.386,ink);
  panel('exhibit',.36,2.583,0,1.33,.274,pi/2,pearl,crop(0,297,506,103));
  plane('plain',-.22,-.002,0,.48,2.06,trim);
  b(.94,.009,0,1.32,.017,1.95,'#6c6961');
  for(let k=0;k<17;k++)b(.38+k*.068,.026,0,.019,.005,1.9,'#99948c');
  // Continuous inner wall, with true openings facing the three rooms.
  let start=n;
  const fill=end=>{
    const z=(start+end)/2;
    b(side-.048,0,z,.095,3.28,end-start,pearl);
    b(side-.105,0,z,.039,.123,end-start,'#7e7868');
  };
  for(const [i,d] of lessons.entries()){
    const z=d.z-frontZ;
    fill(z-.65);start=z+.65;
    b(side-.05,2.4,z,.1,.88,1.3,pearl);
    for(const k of [-1,1])b(side-.044,0,z+.653*k,.197,2.484,.085,red);
    b(side-.044,2.394,z,.198,.09,1.34,red);
    for(let j=0;j<5;j++)panel('exhibit',side-.111,1.931-.235*j,z-.851,.222,.222,-pi/2,pearl,crop(66*j,226,66,67));
    b(side-.122,1.37,z+1.22,.049,.51,.763,blue);
    panel('exhibit',side-.15,1.373,z+1.22,.752,.5,-pi/2,pearl,crop(i*340,0,336,222));
    for(const h of [1.391,1.825])for(const k of [-1,1])box('metal',side-.16,h,z+1.22+k*.342,.018,.027,.026,steel);
    b(side-.156,2.553,z,.151,.29,.94,blue);
    panel('exhibit',side-.234,2.56,z,.88,.265,-pi/2,pearl,crop(i*340,9,336,123));
    plane('plain',side+.081,.002,z,.19,1.297,trim);
  }
  fill(s);
  // Paired ceiling hung wayfinders and work on a suspended wire grid.
  for(const z of [-2.76,2.76]){
    for(const u of [-.62,.62])b(2.24+u,2.848,z,.021,.431,.018,steel);
    b(2.24,2.532,z,1.73,.334,.066,blue);
    for(const k of [-1,1])panel('exhibit',2.24,2.544,z+k*.038,1.68,.312,k<0?pi:0,pearl,crop(512,297,512,103));
  }
  for(const z of [-6.7,-11.21,8.89,13.2])trophies(W,z);
  for(const [j,z] of [-6.05,4.26,14.66].entries()){
    b(side-.148,.842,z,.093,1.73,5.66,oak);
    b(side-.206,.895,z,.034,1.612,5.542,j===1?'#bd443a':jade);
    for(let i=0;i<8;i++){
      const u=z+(i-3.5)*.672;
      if(j===1)panel('exhibit',side-.231,1.053,u,.552,1.3,-pi/2,pearl,crop(i*128,718,126,302));
      else for(const k of [0,1])panel('exhibit',side-.231,.964+k*.748,u,.555,.682,-pi/2,pearl,crop((j?7-i:i)*128,404+156*k,126,154));
    }
  }
  for(let i=0;i<8;i++){
    const z=16.92,x=.42+i%4*.397,h=1.77-.529*Math.floor(i/4);
    b(x,h,z,.381,.489,.038,ink);
    for(const k of [-1,1])panel('exhibit',x,h+.031,z+k*.022,.346,.43,k<0?pi:0,pearl,crop(i*128,560,126,154));
    if(i<4)b(x,2.25,z,.014,1.036,.016,steel);
  }
  roomDoors(W,studioDoors,frontX,frontZ);
}
