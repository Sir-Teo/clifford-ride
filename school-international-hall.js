// CIS Showcase 00:19–21, 00:25–42 and 00:58–01:07. The display contents
// are original illustrations without individual portraits or signatures.
import {trophy,curtain,firePoint,detector} from './school-details.js';
import {courtStair} from './school-court-stair.js';
import {gallerySlabs,stairwell} from './school-stairs.js';
import {frontX,frontZ,classX,hallEnd,westEnd,floors,studioDoors,lastFloor,libraryFloor,steps} from './international-plan.js';
import {names,roomDoors} from './school-entries.js';
import {welcomeHall} from './school-welcome.js';
import {lockerBay} from './school-lockers.js';
import {pi,pearl,trim,steel,ink,paint} from './school-fittings.js';

const jade='#087d78',red='#91352c',oak='#c89c68',blue='#163468',gold='#f6cf57';
const side=classX-frontX-.16;
const crop=(x,y,w,h)=>[[x,y+h],[x+w,y+h],[x+w,y],[x,y]].map(([u,v])=>[u/1024,1-v/1024]);

// Distinct background colours help identify the floor from either end.
const floorInk=[jade,'#13636b','#9d4830','#225d8b','#733d63','#4b5a2c'];
function landingGuide(g,i){
  const tone=floorInk[i],x=307;
  g.fillStyle=tone;g.fillRect(0,512,1024,512);
  g.fillStyle=gold;g.fillRect(0,512,1024,12);
  g.fillStyle=pearl;g.textAlign='center';
  g.font='bold 157px sans-serif';g.fillText((i+1)+'F',154,785);
  g.font='bold 43px sans-serif';g.fillText('国际楼',154,872);
  g.font='bold 26px sans-serif';g.fillText('OPEN DAY',154,931);
  g.fillStyle='#fff9ee';g.fillRect(x,547,688,439);
  const rooms=floors[i],step=399/rooms.length;
  // List the doors in the order encountered from the top landing.
  for(const [j,d] of [...rooms].reverse().entries()){
    const y=569+(j+.5)*step;
    g.fillStyle=tone;g.fillRect(x+24,y-46,151,93);
    g.font='bold 58px sans-serif';g.fillStyle=pearl;g.fillText(d.no,x+100,y+21,139);
    g.textAlign='left';
    g.fillStyle=tone;g.font='bold 43px sans-serif';g.fillText(d.zh,x+199,y-9,457);
    g.fillStyle=ink;g.font='bold 34px sans-serif';g.fillText(d.en,x+199,y+36,457);
    g.textAlign='center';
    if(j){g.fillStyle='#ded6c6';g.fillRect(x+25,y-step/2,633,3)}
  }
}

function hallArt(g,rooms){
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const line=(x,y,txt,n,col=pearl,max=400)=>{
    g.font='bold '+n+'px sans-serif';g.fillStyle=col;g.textAlign='center';g.fillText(txt,x,y,max);
  };
  // Two dark blue acrylic plates with gold letters, separate room number
  // and corner screws. Letter strips hang alongside the observation glass.
  g.save();g.scale(.75,1);
  const plates=rooms.filter(r=>r.no!==1010);
  for(const [i,{no,grade,plate}] of plates.entries()){
    const x=i*340;
    rect(x,0,336,222,blue);
    line(x+168,32,'祈福英语实验学校',18,pearl);
    line(x+168,56,'C L I F F O R D   S C H O O L',13,pearl);
    line(x+168,124,grade?'Grade '+grade:plate,49,gold,305);
    rect(x,145,336,7,'#172244');
    line(x+168,208,String(no),61,gold,300);
    for(let k=0;k<5;k++){
      rect(x+k*66,226,66,67,['#b9dded','#e3adc2','#e7d6a9','#acc7a0','#f59370'][k]);
      line(x+33+k*66,282,'GRADE'[k],57,'#14202c');
    }
  }
  g.restore();
  // The narrow office plate fits beside the letter strip, which is drawn
  // once per door but only read from the first.
  if(plates!==rooms&&plates.length<rooms.length){
    rect(255,226,252,67,blue);line(381,252,'升学指导',24,pearl);line(381,282,'GUIDANCE   1010',24,gold,236);
  }
  // Only 1F has an outside door. Reuse its atlas slot upstairs.
  const storey=floors.indexOf(rooms);
  if(storey){
    const [en,zh]=storey===libraryFloor?['Library  ·  Atrium','图书馆  ·  中庭']:studioDoors[storey]?names(studioDoors[storey].id):['Performing arts','表演艺术'];
    rect(0,297,506,103,'#155652');rect(0,395,506,5,'#ffe2a9');
    line(253,343,zh,44);line(253,383,en,31);
  }else{
    rect(0,297,506,103,'#126643');line(250,373,'↑  出口   EXIT',70);
  }
  rect(512,297,512,103,blue);line(768,367,rooms.map(r=>r.no===1010?'升学指导':r.no).join('  •  '),39,gold,474);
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
  // Keep all eight project sheets. The ground floor gives the last
  // 144 pixels of this row to the papers on the entrance doors.
  const entrance=rooms===floors[0];
  g.save();if(entrance)g.scale(110/128,1);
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
  g.restore();
  if(!entrance)return;
  // The close-up shows the gold handwriting but only fragments are
  // legible. The lines here are original, arranged right to left.
  for(const [i,words] of ['福盈书苑栋梁新','春满校园桃李艳'].entries()){
    const x=881+i*41;
    rect(x,718,40,304,'#b42125');
    for(const y of [723,1011]){
      rect(x+4,y,32,6,gold);
      rect(x+9,y+2,22,2,red);
    }
    g.font='bold 32px "Kaiti SC",KaiTi,serif';g.fillStyle=gold;
    for(let j=0;j<7;j++)g.fillText(words[j],x+20,762+j*39,35);
  }
  rect(964,718,60,60,'#902529');
  for(const [r,c] of [[27,gold],[25,'#bb2423']]){
    g.fillStyle=c;g.beginPath();g.arc(994,748,r,0,2*pi);g.fill();
  }
  line(994,761,'福',36,gold);
  rect(964,784,60,87,pearl);rect(967,787,54,81,'#33628f');
  line(994,806,'CIS',14);line(994,831,'国际部',13);
  for(let i=0;i<3;i++)rect(973,843+6*i,42-4*i,2,pearl);
}

function trophies(W,z){
  const {box}=W;
  const b=(...a)=>box('plain',...a);
  // Recessed plinth, lockable base cupboards, brass stems and varied
  // cup profiles reflected in the warm, pale backs of three shelves.
  b(.28,0,z,.43,.15,3.83,'#604837');
  b(.31,.15,z,.53,.55,3.91,oak);
  b(.147,.695,z,.156,1.887,3.8,'#eddbb9');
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
  // Showcase 00:20.32–20.65. Tall individual awards above the denser
  // shelves. Keep the cups inside the reveal, clear of the backing.
  for(let j=0;j<3;j++)for(let i=0;i<(j===2?4:8);i++){
    const u=z+(j===2?(i-1.5)*.95:(i-3.5)*.475),y=.712+j*.64;
    const h=(j===2?.181:.117)+.033*((i*5+j*11)%4),metal=(i+j)%3?'#daaa42':'#c2ced0';
    // Base without its hidden back and underside.
    const wood=W.lin('#493429'),q=(...a)=>W.buf('plain').quad(...a,undefined,wood);
    const X=.5575,Y=y+.063,x=.3825,l=u-.096,r=u+.096;
    q([X,y,r],[X,y,l],[X,Y,l],[X,Y,r],[1,0,0]);q([x,Y,r],[X,Y,r],[X,Y,l],[x,Y,l],[0,1,0]);
    q([x,y,r],[X,y,r],[X,Y,r],[x,Y,r],[0,0,1]);q([X,y,l],[x,y,l],[x,Y,l],[X,Y,l],[0,0,-1]);
    W.panel('plain',.56,y+.009,u,.134,.043,pi/2,gold);
    trophy(W,.47,y+.063,u,h+.181,.088+.014*((i+j)%3),metal);
  }
  for(let i=0;i<4;i++){
    box('glow',.617,2.549,z+(i-1.5)*.95,.077,.017,.88,'#fff2cc');
    for(const k of [-1,1])box('metal',.739,1.426,z+(i-1.5)*.95+.391*k,.025,.144,.016,steel);
  }
}

// The Open Day musicians were photographed against the glazed entrance.
// Set the instruments against the south window bank to keep both the exit
// and the lobby approach free. No recording or likenesses are used.
function band(W){
  const {box,beam,V,cyl}=W,black='#212331',chrome='#a5afbd';
  const b=(...a)=>box('plain',...a);
  const rod=(a,c,w=.019,col=black)=>beam('metal',V(...a),V(...c),w,w,col);
  // Black X stand, fold-up music rest, octave groups and two blue stools.
  const z=3.222;
  for(const k of [-1,1]){
    for(const x of [.762,1.016])rod([x,.036,z+k*.407],[x,.787,z-k*.33],.036);
    b(.881,.01,z+k*.407,.543,.042,.051,black);
    const u=z+.668*k;
    for(const a of [-1,1])for(const j of [-1,1])
      b(.527+a*.124,.018,u+j*.124,.051,.409,.051,'#2159b8',0,j*.094,-a*.094);
    b(.527,.391,u,.357,.069,.357,'#316ada');
  }
  b(.893,.785,z,.419,.123,1.25,black);
  b(1.022,.897,z,.084,.202,.63,black,0,0,-.22);
  for(const j of [-1,1])b(.976,.923,z+j*.128,.011,.179,.252,pearl,0,0,-.22);
  for(let i=0;i<36;i++){
    const u=z+(i-17.5)*.0296;
    b(.807,.905,u,.209,.013,.028,pearl);
    if(i<35&&![2,6].includes(i%7))b(.856,.918,u+.015,.11,.024,.015,black);
  }
  for(let j=0;j<8;j++)b(.997,.904,z-.572+j*.036,.043,.014,.027,j===2?red:steel);
  // Speaker cabinet with grille, a cajón and microphones on tripods.
  b(.567,.013,4.277,.417,.794,.506,black);
  for(let i=0;i<12;i++)b(.778,.109+.051*i,4.277,.011,.026,.44,'#383b41');
  b(.781,.697,4.277,.012,.052,.201,steel);
  b(1.247,.026,2.086,.343,.48,.327,'#704224');
  b(1.421,.026,2.086,.015,.48,.324,'#d3a067');
  for(const h of [.055,.467])for(const j of [-1,1])b(1.431,h,2.086+j*.133,.005,.012,.012,ink);
  for(const u of [1.427,4.262]){
    const x=1.306;
    for(let k=0;k<3;k++)rod([x,.177,u],[x+.269*Math.sin(2*pi*k/3),.016,u+.269*Math.cos(2*pi*k/3)]);
    cyl('metal',x,.085,u,.013,1.164,black,7);
    cyl('metal',x,1.185,u,.031,.088,ink,8);
    rod([x+.22,1.093,u],[x-.3,1.486,u],.021);
    rod([x-.229,1.489,u],[x-.382,1.513,u],.043);
    rod([x-.382,1.513,u],[x-.427,1.523,u],.058,chrome);
    for(let j=0;j<12;j++){
      const p=t=>[x-.054+.186*Math.sin(t),.015,u+.134*Math.cos(t)];
      rod(p(j*pi/6),p((j+1)*pi/6),.009);
    }
    rod([x,.016,u+.129],[.567,.016,4.284],.01);
  }
  // Four-string bass. A second, smaller outlined body forms the pickguard.
  const X=.69,Z=1.875;
  for(const k of [-1,1])rod([X+.131,.018,Z+k*.177],[X-.085,.611,Z],.029);
  for(let i=0;i<12;i++){
    const w=[.194,.282,.337,.372,.382,.353,.293,.241,.258,.294,.256,.176][i];
    b(X,.121+i*.036,Z,.092,.037,w,'#af213b');
    if(i>1&&i<10)b(X+.049,.121+i*.036,Z+.031,.012,.037,w*.571,pearl);
  }
  b(X,.498,Z,.057,.793,.061,'#a86e3e');
  b(X+.036,.45,Z,.022,.751,.061,ink);
  b(X,1.204,Z,.058,.198,.087,'#e6bc80');
  for(let j=0;j<16;j++)b(X+.05,.518+j*.024+j*j*.0011,Z,.006,.004,.062,chrome);
  for(const h of [.193,.332,.428])b(X+.062,h,Z,.012,.047,.086,black);
  for(let j=0;j<4;j++){
    b(X+.071,.21,Z+(j-1.5)*.014,.002,1.024,.002,chrome);
    b(X,1.235+j*.046,Z-.059,.026,.022,.039,chrome);
  }
}

export function makeInternationalHall(W,storey=0,drop=1.32){
  const rooms=floors[storey],upper=storey>0,upward=storey<lastFloor;
  const {box,art,panel,plane}=W,b=(...a)=>box('plain',...a);
  const n=westEnd(storey),s=hallEnd[1],len=s-n;
  art('exhibit',1024,1024,g=>hallArt(g,rooms),true);
  gallerySlabs(W,side,storey);
  if(upward)stairwell(W,storey);
  const studio=studioDoors[storey];
  const endBay=upper&&storey<libraryFloor;
  if(upper)b(side/2,0,s,side,3.3,.16,pearl);
  else courtStair(W,drop,crop);
  if(endBay){
    const x=studio.x-frontX,lo=x-.77,hi=x+.77;
    b(lo/2,0,n,lo,3.3,.16,pearl);
    b((hi+side)/2,0,n,side-hi,3.3,.16,pearl);
    b(x,2.31,n,1.54,.99,.16,pearl);
    b(x,0,n-.16,1.54,.009,.38,steel);
    for(const k of [-1,1]){
      b(x+.769*k,0,n,.082,2.36,.48,red);
      b(x+.702*k,0,n-.461,.053,2.29,.49,jade);
      b(x+.67*k,.012,n-.461,.02,.142,.475,steel);
    }
  }else b(side/2,0,n,side,3.3,.16,pearl);
  const bays=Math.round(len/2.82);
  for(let j=0;j<bays;j++){
    const z=n+(j+.5)*len/bays;
    const cut=upward&&z>steps.begin-1.57&&z<steps.end+1;
    const l=cut?steps.edge:0;
    if(j%2===0)b((side+l)/2,3.122,z+.87,side-l,.158,.34,trim);
    for(const x of (cut?[3.34]:[1.13,3.34])){
      b(x,3.211,z,.43,.069,1.34,steel);
      for(const u of [-.136,0,.136])box('glow',x+u,3.19,z,.098,.029,1.272,'#fffef9');
    }
  }
  if(upper)upperGallery(W,storey);
  else{
    // The inside of the glazed bank. Only the open central pair reveals
    // the exterior. Fixed panes pick up outdoor time and weather.
    for(const [a,c] of [[n,-1.04],[1.04,s]]){
      b(.067,0,(a+c)/2,.132,3.28,c-a,pearl);
      b(.151,0,(a+c)/2,.039,.123,c-a,'#7e7868');
    }
    b(.065,2.23,0,.13,1.05,2.08,pearl);
    for(const k of [-1,1]){
      panel('exhibit',-.231,.713,k*3.297,.218,1.586,-pi/2,pearl,crop(k<0?882:923,719,38,302));
      for(let i=0;i<2;i++){
        const z=k*(1.53+i*1.02),u=k*(i?1:-1);
        b(.151,0,z,.086,2.819,1.019,steel);
        box('outlook',.202,.081,z,.027,2.686,.917,'#d2e6e9');
        for(const h of [.55,1.077,1.604,2.23])b(.231,h,z,.071,.062,.948,pearl);
        b(.226,0,z+.476*u,.068,2.816,.068,steel);
        box('metal',.232,.87,z-.456*u,.063,.177,.052,steel);
        box('metal',.283,.954,z-.387*u,.043,.03,.153,trim);
      }
      b(.147,0,1.045*k,.3,2.316,.069,steel);
    }
    panel('exhibit',-.275,1.171,-1.53,.402,.402,-pi/2,pearl,crop(965,719,58,58));
    panel('exhibit',-.869,1.19,-.996,.244,.363,0,pearl,crop(965,785,58,85));
    b(.18,2.23,0,.13,.097,2.155,steel);
    box('outlook',.162,2.331,0,.048,.435,2.044,'#daeef2');
    b(.211,2.33,0,.04,.48,.042,trim);
    b(.293,2.565,0,.123,.319,1.386,ink);
    panel('exhibit',.36,2.583,0,1.33,.274,pi/2,pearl,crop(0,297,506,103));
    plane('plain',-.22,-.002,0,.48,2.06,trim);
    b(.94,.009,0,1.32,.017,2.16,'#562330');
    plane('plain',.94,.028,0,1.24,2.08,'#832531');
    for(let k=0;k<17;k++)plane('plain',.38+k*.07,.03,0,.027,2.04,'#902b36');
  }
  // Continuous inner wall, with true openings facing the classrooms.
  let start=n;
  const fill=end=>{
    const z=(start+end)/2;
    b(side-.048,0,z,.095,3.28,end-start,pearl);
    b(side-.105,0,z,.039,.123,end-start,'#7e7868');
    if(upper){
      // The 2019 graduation film shows broad tan tiles below the
      // displays. The joints stop at each open doorway.
      b(side-.111,.123,z,.033,.714,end-start,'#c4a888');
      b(side-.117,.837,z,.032,.017,end-start,'#ead6ba');
      const n=Math.ceil((end-start)/.76);
      for(let i=1;i<n;i++)
        panel('plain',side-.129,.125,start+(end-start)*i/n,.006,.708,-pi/2,'#e9d2b6');
    }
  };
  let plateIndex=0;
  for(const [i,d] of rooms.entries()){
    const z=d.z-frontZ,office=d.no===1010,k0=office?0:plateIndex++;
    if(!upper&&i===2){
      fill(-4.3);start=4.3;
      b(side-.048,3.08,0,.095,.2,8.6,pearl);
    }
    if(storey===libraryFloor&&!i){
      fill(-14.39);start=-12.05;
      b(side-.048,2.61,-13.22,.095,.67,2.34,pearl);
    }
    fill(z-.65);start=z+.65;
    b(side-.05,2.4,z,.1,.88,1.3,pearl);
    for(const k of [-1,1])b(side-.044,0,z+.653*k,.197,2.484,.085,red);
    b(side-.044,2.394,z,.198,.09,1.34,red);
    if(d.grade)for(let j=0;j<5;j++)panel('exhibit',side-.111,1.931-.235*j,z-.851,.222,.222,-pi/2,pearl,crop(49.5*j,226,49.5,67));
    if(office){
      b(side-.122,1.55,z+1.1,.049,.2,.7,blue);
      panel('exhibit',side-.15,1.557,z+1.1,.688,.183,-pi/2,pearl,crop(256,227,250,65));
    }else{
      b(side-.122,1.37,z+1.22,.049,.51,.763,blue);
      panel('exhibit',side-.15,1.373,z+1.22,.752,.5,-pi/2,pearl,crop(k0*255,0,252,222));
      for(const h of [1.391,1.825])for(const k of [-1,1])box('metal',side-.16,h,z+1.22+k*.342,.018,.027,.026,steel);
      b(side-.156,2.553,z,.151,.29,.94,blue);
      panel('exhibit',side-.234,2.56,z,.88,.265,-pi/2,pearl,crop(k0*255,9,252,123));
    }
    plane('plain',side+.081,.002,z,.19,1.297,trim);
  }
  fill(s);
  if(storey>libraryFloor)closedDoors(W);
  // Paired ceiling hung wayfinders and work on a suspended wire grid.
  for(const z of (upper?[-2.76,13.68]:[-2.76,2.76])){
    for(const u of [-.62,.62])b(2.24+u,2.848,z,.021,.431,.018,steel);
    b(2.24,2.532,z,1.73,.334,.066,blue);
    for(const k of [-1,1])panel('exhibit',2.24,2.544,z+k*.038,1.68,.312,k<0?pi:0,pearl,crop(512,297,512,103));
  }
  if(!upper)for(const z of [-21.7,-11.21,8.89,13.2])trophies(W,z);
  for(const [j,z] of (upper?[-6.05,4.26,14.66,24.62]:[-8.15,-19.21,14.66,24.62]).entries()){
    if(storey===libraryFloor&&j===2){lockerBay(W);continue}
    b(side-.148,.842,z,.093,1.73,5.66,oak);
    b(side-.206,.895,z,.034,1.612,5.542,j===1?'#bd443a':floorInk[storey]);
    for(let i=0;i<8;i++){
      // Four spaces next to the welcome poster hold the guidance chart.
      if(!upper&&j===0&&i>=4)continue;
      const u=z+(i-3.5)*.672;
      if(j%2)panel('exhibit',side-.231,1.053,u,.552,1.3,-pi/2,pearl,
        upper?crop(i*128,718,126,302):crop(i*110,718,108,302));
      else for(const k of [0,1])panel('exhibit',side-.231,.964+k*.748,u,.555,.682,-pi/2,pearl,crop((j?7-i:i)*128,404+156*k,126,154));
    }
  }
  if(upper&&studio){
    const x=endBay?studio.x-frontX:classX-frontX-.255,z=endBay?studio.z-frontZ:-13.22;
    const y=endBay?2.482:2.669,a=endBay?0:-pi/2;
    b(x,y,z,1.76,.49,.088,'#155652',a);
    panel('exhibit',x+.052*Math.sin(a),y+.055,z+.052*Math.cos(a),1.72,.38,a,pearl,crop(1,298,504,101));
  }
  if(upper)return;
  welcomeHall(W,crop,rooms.filter(r=>!r.facility));
  for(let i=0;i<8;i++){
    const z=-4.29,x=.42+i%4*.397,h=1.77-.529*Math.floor(i/4);
    b(x,h,z,.381,.489,.038,ink);
    for(const k of [-1,1])panel('exhibit',x,h+.031,z+k*.022,.346,.43,k<0?pi:0,pearl,crop(i*128,560,126,154));
    if(i<4)b(x,2.25,z,.014,1.036,.016,steel);
  }
  band(W);
  roomDoors(W,[{id:'well',x:frontX+.26,z:frontZ-15.55,h:-pi/2,
    label:['←  105     104  →','←  一年级     四年级  →'],y:1.52}],frontX,frontZ);
}

// Two locked leaves on the sixth floor. Their rooms have no source, so they
// carry no number. They keep the corridor from reading as a blank wall.
function closedDoors(W){
  const b=(...a)=>W.box('plain',...a),yaw=-pi/2;
  for(const z of [-10.27,0]){
    b(side-.1,0,z,.1,2.42,1.36,red);b(side-.118,.012,z,.1,2.31,1.19,jade);
    b(side-.172,1.06,z+.2,.01,.98,.26,ink);b(side-.176,1.09,z+.2,.012,.92,.2,'#8fa9ae');
    b(side-.171,.014,z,.008,.15,1.17,steel);
    W.box('metal',side-.195,.95,z-.47,.05,.17,.05,steel);W.box('metal',side-.235,1.02,z-.42,.03,.03,.15,trim);
  }
}

// Student presentations in the school film at 01:01, 01:04 and 01:29.
// Paper colour, title strips and board formats are modelled separately.
function upperGallery(W,storey){
  const [n,s]=hallEnd;
  const p=(...a)=>W.box('plain',...a);
  p(.062,0,(n+s)/2,.124,3.3,s-n,pearl);
  for(const [l,r] of [[n,steps.begin],[steps.end,s]])
    p(.14,0,(l+r)/2,.049,.118,r-l,'#746e64');
  // The narrower flight window and landing glass belong to the stairs.
  for(const z of [-11.07,-1.43,8.53,14.2]){
    p(.151,.7,z,.087,2.14,3.978,steel);
    W.box('outlook',.205,.76,z,.034,2.026,3.86,'#ffffff');
    for(let i=-2;i<=2;i++)p(.235,.725,z+i*.974,.093,2.081,.053,trim);
    for(const y of [.71,2.11,2.77])p(.231,y,z,.093,.054,3.93,pearl);
    p(.249,.663,z,.254,.079,4.07,'#ddd1b7');
    for(const k of [-1,1]){
      p(.224,0,z+k*2.096,.218,3.284,.25,pearl);
      curtain(W,.33,.773,z+k*1.748,.43,2.134);
    }
  }
  // Inferred. Cylinders stand below the boards between windows.
  for(const z of [-6.3,11.36])firePoint(W,.124,z,Math.PI/2,{alarm:false});
  for(const z of [-7.4,3.55,12.6])detector(W,1.62,3.3,z);
  W.art('poetry',1024,1024,g=>{
    landingGuide(g,storey);
    for(let i=0;i<4;i++){
      const x=i*256;
      g.fillStyle=['#544261','#253b39','#a53830','#256585'][i];g.fillRect(x,0,256,512);
      g.textAlign='center';g.fillStyle=pearl;g.font='bold 31px Georgia';
      const theme=[
        ['SONNET ANALYSIS','SONNET ANALYSIS','SONNET ANALYSIS','SCIENCE JOURNAL'],
        ['PHOTO ESSAY','FEATURE STORY','BOOK CLUB','FOOD HISTORY'],
        ['HUMAN HEART','ROBOT DESIGN','GAME LOGIC','DATA SCIENCE'],
        ['GLOBAL ISSUES','PEACE TALKS','FRENCH CAFÉ','INK PAINTING'],
        ['GALA NIGHT','CHOIR NOTES','STAGE CREW','SPRING CONCERT']
      ][storey-1][i].split(' ');
      g.fillText(theme[0],x+128,43,232);
      g.fillStyle=gold;g.fillText(theme[1],x+128,78,232);
      for(let j=0;j<8;j++){
        const u=x+14+j%2*117,v=100+Math.floor(j/2)*101;
        g.fillStyle=(i+j)%3?pearl:'#ffe3b1';g.fillRect(u,v,109,91);
        g.fillStyle=ink;g.fillRect(u+11,v+12,48,6);
        for(let k=0;k<7;k++)g.fillRect(u+11,v+24+k*8,43+(j*13+k*27+i*11)%46,3);
        if((i+j)%3===0){
          g.fillStyle=['#a0654b','#338464','#4d77a6'][j%3];g.fillRect(u+18,v+20,76,57);
          g.fillStyle='#ffc968';g.beginPath();g.arc(u+52,v+43,19,0,pi*2);g.fill();
        }
      }
    }
  },true);
  for(const [k,z] of [-6.42,3.66,17.431].entries()){
    const count=k===2?2:4;
    p(.208,.831,z,.149,1.856,1.039*count,'#b17d55');
    p(.296,.884,z,.042,1.746,1.039*count-.091,k===2?'#d9a0ae':'#487e79');
    for(let j=0;j<count;j++){
      const u=z+(j-(count-1)/2)*1.006;
      if(k===2){
        for(let i=0;i<6;i++)W.panel('exhibit',.322,1.03+Math.floor(i/2)*.503,u+(i%2-.5)*.46,
          .391,.428,pi/2,pearl,crop((i+j)%8*128,404+j*156,126,154));
      }else W.panel('poetry',.324,.974,u,.916,1.574,pi/2,pearl,crop(j*256,0,255,511));
    }
  }
  // The landing directory faces the ascending walker. Keep the
  // exhibition trestle and the paired displays at the far end instead.
  p(2.04,.779,s-.128,3.276,1.666,.092,oak);
  W.panel('poetry',2.04,.816,s-.18,3.201,1.59,pi,pearl,crop(1,513,1022,510));
  for(const x of [.438,3.635])for(const y of [.875,2.328])
    W.box('metal',x,y,s-.186,.037,.034,.012,steel);
  // The west ends are now through routes. Face the folded table
  // toward the stair landing and leave those doorways clear.
  const z=s-.586;
  p(2.57,.741,z,2.949,.072,.617,oak);
  for(const a of [-1,1]){
    for(const t of [-1,1])p(2.57+a*1.244,.025,z+t*.232,.054,.732,.054,steel);
    const x=2.57+.754*a;
    p(x,.813,z,1.296,1.07,.061,blue);
    for(let j=0;j<3;j++)W.panel('poetry',x+(j-1)*.41,.878,z-.035,.387,.945,pi,pearl,
      crop(((j+(a===1?1:0))%4)*256,0,255,511));
  }
}
