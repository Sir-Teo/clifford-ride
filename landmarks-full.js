import {rearGarden} from './qingyi-garden-bed.js';
import {sixthFront} from './qingyi-sixth-corner.js';
import {firstGarden} from './qingyi-first.js';
import {dropUploadedArray} from './static-storage.js';
import {laundryFront} from './laundry-view.js';
import {hedgeBlocked,walkFurniture} from './hedge-walk.js';
import {makeJinfu} from './jinfu.js';
import {westCampus} from './yuzheng-site.js';
import {makeYuzhengSchool} from './yuzheng-school.js';
import {makeYuzhengResidence} from './yuzheng-residence.js';
import {makeYuzhengForecourt} from './yuzheng-forecourt.js';
import {makeYuzhengGate} from './yuzheng-gate.js';
import {makeYuzhengYard} from './yuzheng-yard.js';
import {makeYuzhengWalk} from './yuzheng-walk.js';
import {makeYuzhengSports} from './yuzheng-sports.js';
import {makeYuzhengVerge} from './yuzheng-verge.js';
import {kangyiLanding} from './kangyi-canopy.js';
import {kangyiStreetHedge} from './kangyi-verge.js';
import {worksCorner} from './east-works-corner.js';
import {makeEastWorks} from './east-works.js';
import {mingwangBend} from './mingwang-bend.js';
import {makeMingwangPodium,mingwangLobby} from './mingwang-podium.js';
import {makeAcademyHall,academyBlock} from './academy-hall.js';
import {academyWest} from './academy-west.js';
import {academyEntrance} from './academy-entrance.js';
import {fieldGallery} from './field-gallery.js';
import {rearLawn} from './rear-lawn.js';
import {makeAcademyPlaza} from './academy-plaza.js';
import {makeDormCourt} from './dorm-court.js';
import {makeRearWalk} from './school-rear-walk.js';
import {makeKindergarten} from './school-kindergarten.js';
import {upperCourt} from './academy-court.js';
import {makeInternationalWing,makeTeachingWing} from './international-wing.js';
import {makeLowerCourt} from './lower-court.js';
import {makeSchoolPool} from './school-pool.js';
import {makeSchoolSports} from './school-sports.js';
import * as T from './lib/three.module.min.js';
import * as W from './world.js';
import {makeYuxian} from './yuxian.js';
import {luyi25} from './luyi-25.js';
import {hongfuSite} from './hongfu-site.js';
import {makeBanshanGarden} from './banshan-garden.js';
import {clubPool} from './club-pool.js';
import {waterClub,compactClubClock} from './water-club.js';
import {makeMingjia} from './mingjia.js';
import {makeHilltop} from './hilltop.js';
import {makeFuyi} from './fuyi.js';
import {makeVehicleYard} from './vehicle-yard.js';
import {makeLakeStreet} from './lake-street.js';
import {makeXiaofengTowers} from './xiaofeng-towers.js';
import {makeXiaofengGrounds} from './xiaofeng-site.js';
import {makeLakeside} from './lakeside-school.js';
import {makeEastCourt} from './east-court.js';
import {makeCrescent} from './crescent-club.js';
import {makeWest} from './west.js';
import {makeEstatesSchool} from './estates-school.js';
import {makeCultureClub} from './culture-club.js';
import {makeYuxiu} from './yuxiu.js';
import {kangyiInfill} from './kangyi-infill.js';
import {fireStation} from './fire-station.js';
import {serviceHall} from './service-hall.js';
import {eastGate} from './huoli2-gate.js';
import {makeMingduGate} from './mingdu-gate.js';
import {makeMingduCourt} from './mingdu-court.js';
import {huoliGate} from './huoli-gate.js';
import {makeHuoliLake} from './huoli-lake.js';
import {makeBreezePools} from './breeze-pools.js';
import {breezeFire,fireApron} from './breeze-fire.js';
import {makeBreezeJunction} from './breeze-junction.js';
import {breezeSigns} from './breeze-signs.js';
import {makeShore} from './shore.js';
import {makeEqu} from './equ.js';
import {makeAqu} from './aqu.js';
import {makeBqu} from './bqu.js';
import {makeCqu} from './cqu.js';
import {makeHujing} from './hujing.js';
import {makeShan} from './shan.js';
import {makeYue} from './yue.js';
import {makeHaiqing} from './haiqing.js';
import {makeKangyi,villaLamps} from './kangyi.js';
import {pearlFountain} from './kangyi-fountain.js';
import {makeHupan} from './hupan.js';
import {gardenLane,replacedGardenYard} from './garden-lane.js';
import {garageOpenings,schoolDeckHeight,schoolGarage,schoolCanopy} from './school-garage.js';
import {nineGarden,nineCut} from './luyi-nine.js';
import {cuiyiSouthGarden} from './cuiyi-south.js';
import {fifteenGarden} from './cuiyi-fifteen.js';
import {seventeenGarden} from './cuiyi-seventeen-east.js';
import {sixteenGarden} from './cuiyi-sixteen.js';
import {dquWalks} from './dqu-walks.js';
import {luyiDoors} from './luyi-doors.js';
import {qingyiPaths} from './qingyi-lanes.js';
import {qingyiCircle} from './qingyi-circle.js';
import {qingluDoors,qingyiPlates} from './qinglu-doors.js';
import {qingyiLows} from './qingyi-low.js';
import {diewuEnds} from './diewu-ends.js';
import {gardenPlates} from './garden-plates.js';
import {diewuDoors} from './diewu-doors.js';
import {buildDeck} from './wonderland-deck.js';
import {foodLane,wonderlandSouth} from './wonderland-south.js';
import {fuhuaVerge} from './fuhua-verge.js';
import {buildHuoliAnnex} from './huoli-annex.js';
import {fuhuaKerb,fuhuaPaving} from './fuhua-paving.js';
import {pergolaFence} from './school-pergola.js';
import {schoolVerge,schoolParking,gardenGates} from './college-road.js';
import {hongfuRoad} from './hongfu-road.js';
import {hongfuGardens} from './hongfu-gardens.js';
import {wonderlandWest} from './wonderland-west.js';
import {wonderlandFront} from './wonderland-front.js';
import {suitesShops} from './suites-shops.js';
import {northPlaza} from './wonderland-plaza.js';
import {buildWonderlandBridges} from './wonderland-bridges.js';
import {lobbyPlates,buildLobby,lobbyLight} from './tower-entry.js';
import {lakeCanopy} from './lake-towers.js';
import {terraceGateX} from './terrace-doors.js';
import {diewuPools} from './diewu-pools.js';
import {kangyiPool} from './kangyi-pool.js';
import {_core,_setState,_setScene,_addStatic,compactSite,freezeStatic,makeDquDoors,makeGarden,inBld,roadGap,schoolGatehouses,canopyLamps,SHOPS,CROSS,PLANTS,GATES} from './landmarks-core.js';
const {ground,buf,lin,rng,mats,night,walls,tops,inside}=W;
const {put,at,box,cyl,pyr,ball,beam,solid,cv,tx,FONT,sign,face,fence,patch,speck,hedge,water,pool,pond,blob,hip,pavilion,gate,schoolGoal,hoop,schoolGarden,hospital,northernApproaches,metro,lake,streets,goldScreen,RB,WH,V,C,PI}=_core;
let lakeItems=[];
// pools, channel and ornaments of the garden zones: outlines from aerial pictures, looks from photographs
function gardens(){
  if(!W.D.haiqing){
    // 海晴居: lagoon on one side of the entrance, stepped channel on the other
    pond([[-754,101.5],[-742,103.5],[-730,104.5],[-722.5,107],[-723,114],[-730,120],[-735,129],[-741,126],[-739,116],[-748,112]]);
    pond([[-690,102.5],[-678,102],[-668,103],[-667,110],[-672,117],[-678,124],[-685,122],[-689,113]]);
    for(let i=0;i<7;i++){const a=-665.5+i*21.6,b=a+21.2,y=Math.max(ground(a,103),ground(b,103),ground(a,109),ground(b,109))+.12;pond([[a,102.6],[b,102.6],[b,108.6],[a,108.6]],{sharp:1,y});if(i%2)for(let k=0;k<5;k++)blob(a+3+k*1.1,y+.12,108.1-(k%2)*.5,[.75,.45,.6],[.42,.38,.31],k)}
    patch(-710,176,-681,197,14,(g,w,h)=>{g.beginPath();g.moveTo(3,1);g.bezierCurveTo(12,3,18,-2,w-1,5);g.bezierCurveTo(w-3,12,w-1,16,w-6,h-1);g.bezierCurveTo(18,h-4,12,h+1,5,h-3);g.bezierCurveTo(7,14,1,9,3,1);g.fillStyle='#a9c8d2';g.fill();g.clip();g.lineWidth=.55;for(let i=-3;i<16;i++){g.strokeStyle=i%2?'#eef4f3':'#6fa9bd';g.beginPath();for(let x=0;x<=w;x+=.5)g.lineTo(x,i*1.7+Math.sin(x*.42+i*.5)*1.5);g.stroke()}speck(g,w,h,4000,.06)});
    // the shell with the name of the zone
    {const x=-721.5,z=100,y=ground(x,z);for(const s of[-1,1])sign('',x,y+1.65,z+s*.05,s>0?0:PI,4.4,3.3,{glow:.35,draw:(g,w,h)=>{const cx=w*.5,cy=h*.93,n=8,P=[];for(let i=0;i<=n;i++){const a=PI*(1.04+.92*i/n);P.push([cx+Math.cos(a)*w*.46,cy+Math.sin(a)*h*.86])}g.beginPath();g.moveTo(cx-w*.08,cy);g.lineTo(...P[0]);for(let i=0;i<n;i++){const a=P[i],b=P[i+1],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;g.quadraticCurveTo(cx+(mx-cx)*1.13,cy+(my-cy)*1.13,...b)}g.lineTo(cx+w*.08,cy);g.closePath();g.fillStyle='#a9c0b4';g.fill();g.strokeStyle='#f6f6f1';g.lineWidth=w*.022;g.stroke();for(const p of P.slice(1,-1)){g.beginPath();g.moveTo(cx,cy);g.lineTo(...p);g.stroke()}g.fillStyle='#1f78ad';g.font=`700 ${h*.15}px ${FONT}`;g.textAlign='center';[...'海晴居'].forEach((t,i)=>g.fillText(t,w*.3,h*(.36+i*.17)));g.font=`italic 700 ${h*.13}px Georgia,serif`;g.fillText('Watermark',w*.67,h*.72)}});box('pave',x,y-.3,z,3.2,.42,.7,'#d9c3a0');solid(x,z,3.6,.8)}
  }
  kangyiPool({ground,patch,speck,pond,box,solid,blob,buf,lin,walls});
  diewuPools({ground,pond,box,cyl,put,at,solid});
}
// round fountain: rim, water, stacked bowls and spray
let spray;function fountain(x,z,R,tiers=3){const y=ground(x,z)+.1;put('plain',new T.TorusGeometry(R,.32,8,40).rotateX(PI/2),at(x,y+.38,z),'#ddd6c8');put('plain',new T.CylinderGeometry(R,R,.7,40,1,true),at(x,y+.1,z),'#cfc7b7');const g=new T.CircleGeometry(R-.1,40).rotateX(-PI/2),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*R/4,u.getY(i)*R/4);water(g,x,y+.32,z);for(let i=0;i<16;i++){const a=i/16*2*PI,b=(i+1)/16*2*PI;walls.push([x+Math.cos(a)*R,z+Math.sin(a)*R,x+Math.cos(b)*R,z+Math.sin(b)*R])}
  let h=y+.3;for(let i=0;i<tiers;i++){const r=R*(.42-.12*i);cyl('plain',x,h,z,.32-.06*i,1.05,'#e3dccd',12);h+=1;cyl('plain',x,h,z,r*.45,.32,'#e9e2d4',24,r)}
  spray??=new T.MeshBasicMaterial({color:0xeaf6fb,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide,fog:true});
  const arc=new T.TorusGeometry(R*.24,.035,4,14,PI),jet=new T.ConeGeometry(.22,1.6,8,1,true);
  const pos=[],idx=[];
  const addPart=(geo,ox,oy,oz,ry)=>{const p=geo.attributes.position,c=Math.cos(ry),s=Math.sin(ry),base=pos.length/3;for(let i=0;i<p.count;i++){const px=p.getX(i),py=p.getY(i),pz=p.getZ(i);pos.push(ox+px*c+pz*s,oy+py,oz-px*s+pz*c)}const ix=geo.index.array;for(let i=0;i<ix.length;i++)idx.push(base+ix[i])};
  for(let i=0;i<12;i++){const a=i/12*2*PI;addPart(arc,Math.cos(a)*R*.62,y+.35,Math.sin(a)*R*.62,-a)}
  addPart(jet,0,h+1,0,0);
  const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(pos,3).onUpload(dropUploadedArray));sg.setIndex(idx);sg.computeBoundingBox();sg.computeBoundingSphere();sg.index.onUpload(dropUploadedArray);
  const sm=new T.Mesh(sg,spray);sm.position.set(x,0,z);_addStatic(sm)}
function rounds(){
  if(!W.D.haiqing)fountain(-706,148.3,8.5);
  if(W.D.kangyi)pearlFountain({ground,put,at,ball,cyl,water,walls,rng});
  else fountain(-593.3,511,11);
  fountain(-247.4,483.8,8.5)}
// ---------- sports grounds
const RED='#a8432f';
function track(x0,z0,x1,z1,worn){const w=x1-x0,d=z1-z0,k=w>110?1:0,raised=x0===259&&z0===-578;const field=patch(x0,z0,x1,z1,8,g=>{const lane=8.4,oval=(i,f)=>{g.beginPath();g.roundRect(i,i,w-2*i,d-2*i,(Math.min(w,d)-2*i)/2);f?(g.fillStyle=f,g.fill()):g.stroke()};oval(0,RED);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=.07;for(let i=0;i<=7;i++)oval(.5+i*1.12);oval(lane+.4,worn?'#7d8648':'#8f3a2a');g.save();g.beginPath();g.roundRect(lane+.4,lane+.4,w-2*lane-.8,d-2*lane-.8,(Math.min(w,d)-2*lane)/2);g.clip();
    const a=raised?12.5:lane+1,b=raised?32:(worn||k?lane+10:lane+16),W2=w-2*a,H=raised?d-2*b:d-b-(k?lane+10:lane+7);g.fillStyle=worn?'#66713a':'#3c6a2c';g.fillRect(a,b,W2,H);if(!worn)for(let i=0;i<16;i++){g.fillStyle=i%2?'rgba(255,255,220,.09)':'rgba(0,20,0,.1)';k?g.fillRect(a+W2*i/16,b,W2/16,H):g.fillRect(a,b+H*i/16,W2,H/16)}else{const r=rng(5);for(let i=0;i<60;i++){const X=a+r()*W2,Y=b+r()*H,R=3+r()*9,q=g.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,'rgba(170,150,100,.4)');q.addColorStop(1,'rgba(170,150,100,0)');g.fillStyle=q;g.fillRect(X-R,Y-R,2*R,2*R)}}
    g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=.14;g.strokeRect(a+2,b+2,W2-4,H-4);if(!k){g.beginPath();g.moveTo(a+2,b+H/2);g.lineTo(a+W2-2,b+H/2);g.stroke();g.beginPath();g.arc(w/2,b+H/2,9.15,0,7);g.stroke();for(const s of[0,1]){const y=s?b+H-2-16.5:b+2,y5=s?b+H-2-5.5:b+2;g.strokeRect(w/2-20,y,40,16.5);g.strokeRect(w/2-9,y5,18,5.5)}}g.restore();speck(g,w,d,9000,.07)},.06,.9,!raised);
  const deck=raised?schoolDeckHeight(ground):null;
  if(raised){
    const positions=field.geometry.attributes.position;
    for(let i=0;i<positions.count;i++)positions.setY(i,deck);
    positions.needsUpdate=true;
    field.geometry.computeBoundingSphere();
  }
  if(raised){
    // Main 64 × 105 m pitch and four smaller training goals along the sidelines.
    for(const side of [-1,1]){
      schoolGoal(305.5,deck,-491.5+side*52.5,0,side,7.32,2.44);
      for(const z of [-520,-463])schoolGoal(305.5+side*32,deck,z,side,0,4.8,2);
    }
    return;
  }
  if(!k&&w>60)for(const z of[z0+(worn?20.4:26.4),z1-(worn?17:17.4)])for(const s of[-1,1]){const x=(x0+x1)/2+s*3.66,y=deck??ground(x,z);cyl('white',x,y,z,.06,2.44,WH,8);if(s>0)box('white',(x0+x1)/2,y+2.4,z,7.4,.12,.12,WH);walls.push([x-.1,z,x+.1,z])}}
function courts(x0,z0,x1,z1,blue,kind){const w=x1-x0,d=z1-z0,base=blue?'#2f5f92':kind==='dark'?'#2c5a4c':'#2f7a5c',tennis=blue;const long=d>=w,nx=Math.max(1,Math.round(w/17)),nz=Math.max(1,Math.round(d/(long&&!blue?28:tennis?31:17)));patch(x0,z0,x1,z1,12,g=>{g.fillStyle=kind==='tennis'?'#64786a':blue?'#3d7a63':'#b5574a';g.fillRect(0,0,w,d);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const cw=w/nx,cd=d/nz,p=1.3,X=i*cw+p,Y=j*cd+p,A=cw-2*p,B=cd-2*p;g.fillStyle=kind==='tennis'?'#6f8a80':blue?'#34559a':base;g.fillRect(X,Y,A,B);g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=.08;g.strokeRect(X,Y,A,B);if(tennis){g.beginPath();g.moveTo(X,Y+B/2);g.lineTo(X+A,Y+B/2);g.moveTo(X+A*.14,Y);g.lineTo(X+A*.14,Y+B);g.moveTo(X+A*.86,Y);g.lineTo(X+A*.86,Y+B);g.moveTo(X+A*.14,Y+B*.27);g.lineTo(X+A*.86,Y+B*.27);g.moveTo(X+A*.14,Y+B*.73);g.lineTo(X+A*.86,Y+B*.73);g.moveTo(X+A/2,Y+B*.27);g.lineTo(X+A/2,Y+B*.73);g.stroke()}
    else{g.fillStyle='#c98274';for(const q of[Y,Y+B-5.2])g.fillRect(X+A/2-2.45,q,4.9,5.2);for(const q of[Y,Y+B-5.2])g.strokeRect(X+A/2-2.45,q,4.9,5.2);g.beginPath();g.arc(X+A/2,Y+B/2,1.8,0,7);g.fillStyle='#c98274';g.fill();g.stroke();g.beginPath();g.moveTo(X,Y+B/2);g.lineTo(X+A,Y+B/2);g.stroke();g.beginPath();g.arc(X+A/2,Y+1.2,6.4,0,PI);g.stroke();g.beginPath();g.arc(X+A/2,Y+B-1.2,6.4,PI,2*PI);g.stroke()}}speck(g,w,d,5000,.05)});
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=x0+w*(i+.5)/nx,a=z0+d*j/nz+1,b=z0+d*(j+1)/nz-1;if(tennis){const z=(a+b)/2,y=ground(x,z);box('metal',x,y,z,w/nx-3,.95,.05,'#e6e6e0');walls.push([x-w/nx/2+1.5,z,x+w/nx/2-1.5,z])}else if(w/nx>9){hoop(x,a,0);hoop(x,b,PI)}}}
// ---------- schools
function colonnade(P,y=3.4,w=2.8){for(let k=1;k<P.length;k++){const a=P[k-1],b=P[k],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/4)),ya=ground(...a),yb=ground(...b);beam('white',V(a[0],ya+y+.15,a[1]),V(b[0],yb+y+.15,b[1]),w,.3,WH);beam('white',V(a[0],ya+y+.36,a[1]),V(b[0],yb+y+.36,b[1]),w+.5,.12,[.88,.88,.86]);const nx=-(b[1]-a[1])/L*(w/2-.3),nz=(b[0]-a[0])/L*(w/2-.3);for(let i=0;i<=n;i++)for(const s of[-1,1]){const x=a[0]+(b[0]-a[0])*i/n+nx*s,z=a[1]+(b[1]-a[1])*i/n+nz*s,g=ground(x,z);cyl('white',x,g-.2,z,.17,y+.25+(ya+(yb-ya)*i/n-g),WH,10);if(i<n)walls.push([x-.12,z,x+.12,z])}}}
function gymFront(){
  const f=face(300,-398,0,-1,30);
  if(!f||Math.abs(f.L-69.6)>.1||Math.abs(f.z+397.52)>.1)return;
  const {x,lo,top}=f,z=f.z+.12,left=x-f.L/2;
  const ivory='#f3f0e7',limestone='#d9cdb6',shade='#bdb39e',frame='#425959';
  const step=(f.L-1.24)/9,low=Math.min(lo-1,ground(x,z)-.48);
  const block=(u,y,d,w,h,depth,c,m='plain')=>box(m,u,y,z-d,w,h,depth,c);
  block(x,low,.22,f.L,top-low-.54,.58,limestone);
  block(x,low,.38,f.L,lo-low+.16,.52,shade);
  for(let i=0;i<=9;i++){
    const u=left+.62+step*i;
    block(u,low,.84,1.24,top-low-.42,1.5,limestone);
    block(u,low,1.59,.95,top-low-.52,.18,ivory);
    block(u,low,1.03,1.36,lo-low+.31,1.48,'#cac3b3');
    block(u,top-1.12,.99,1.5,.38,1.64,ivory);
    if(i===9)continue;
    const cx=u+step/2,w=step-1.58,glass=buf('foyer',cx,z);
    for(let j=0;j<4;j++){
      const y=lo+j*3.6;
      block(cx,y+.15,.57,w+.13,3.42,.18,frame,'metal');
      block(cx,y+.05,.79,w+.34,.23,.6,ivory);
      block(cx,y+3.07,.7,w+.3,.54,.25,'#9daba3','metal');
      block(cx,y+3.47,.89,w+.34,.092,.51,limestone);
      for(let k=0;k<4;k++){
        const a=cx-w/2+k*w/4,b=a+w/4;
        const tint=(i+j*2+k)%5===0?[.63,.81,.82]:[.86,.98,1];
        glass.quad([b,y+.32,z-.68],[a,y+.32,z-.68],[a,y+3.04,z-.68],[b,y+3.04,z-.68],
          [0,0,-1],[[0,0],[1,0],[1,1],[0,1]],tint);
        if(k)block(a,y+.28,.72,.075,2.79,.14,frame,'metal');
      }
      block(cx,y+2.49,.72,w,.072,.14,frame,'metal');
    }
  }
  // Stepped fascia and a thin projecting lip over a continuous shadow line.
  block(x,top-1,.83,f.L+.27,.42,1.75,shade);
  block(x,top-.67,1.05,f.L+.72,.55,2.25,ivory);
  block(x,top-.17,1.19,f.L+1.05,.16,2.52,limestone);
  block(x,top-.02,1.24,f.L+1.42,.41,2.68,ivory);
  block(x,top-2.91,1.23,step+.3,2.03,1.02,ivory);
  sign(['体育馆','GYMNASIUM'],x,top-1.91,z-1.77,f.ry,step-.32,1.89,{fg:'#1d3f8f',glow:.3});
  // The twin ducts emerge on the narrow service strip in front of the vault.
  for(const u of [x-3.1,x+3.1]){
    box('plain',u,top-.97,-395.34,2.14,1.44,2.08,limestone);
    box('white',u,top+.45,-395.34,1.5,3.31,1.46,ivory);
    box('metal',u,top+3.76,-395.34,1.48,.86,1.44,'#45504d');
    for(let j=0;j<4;j++)box('metal',u,top+3.84+.19*j,-395.34,1.61,.065,1.57,'#acb2a9');
    box('plain',u,top+4.62,-395.34,1.89,.19,1.82,ivory);
  }
  solid(x,z-.88,f.L,1.76);
}

// Both profiles use the same theatre outline and the same three-step
// entrances to the oval. Dormitory bays reference numbered survey edges.
// Restore that winding after checking the exported ring in compact mode.
function cliffordSchool(site,sports){
  site={...site,canopyLamps};
  academyEntrance(site,schoolGatehouses);
  const {north,south,depth}=schoolGatehouses;
  // The concertina gate and two short returns join these runs.
  if(gardenGates(W.roads)){
    if(schoolVerge(W.roads)){
      fence([[250.5,-402],[250.5,-393]]);
      fence([[250.5,-325],[250.5,-321]]);
      fence([[250.5,north-depth/2],[250.5,-197]]);
      fence([[250.5,-295.4],[250.5,-296]]);
    }else{
      fence([[250.5,-402],[250.5,-321]]);
      fence([[250.5,north-depth/2],[250.5,-296]]);
    }
  }else fence([[250.5,-402],[250.5,north-depth/2]]);
  if(schoolVerge(W.roads)){
    fence([[250.5,south+depth/2],[250.5,-113.6]]);
    fence([[250.5,68],[250.5,56]]);
    fence(pergolaFence);
  }else fence([[250.5,south+depth/2],[250.5,68]]);
  // The undercroft north of the canopy stands open to the road.
  let northEnd=-505;
  for(const [a,b] of garageOpenings.slice(1)){
    fence([[250.5,northEnd],[250.5,a]],1.7,3.3);
    northEnd=b;
  }
  fence([[250.5,northEnd],[250.5,-402]],1.7,3.3);
  const academy=W.D.academy;
  // The return stops at the north wall of the shop. The south wall,
  // gate and railings are shared with compact in dorm-gate.js.
  if(academy){
    // Return behind the court gatehouse. The ironwork between the two returns is in courtEdge.
    // Between them the exercise yard has its own wall and handrail.
    fence([[398.5,-404.5],[398.5,-399.9]],2.2);
    // academy-back.js carries the railings on from here to the mart.
    fence([[405,-325.6],[398.5,-325.6],[398.5,-291.6],[400.94,-290]],2.2);
  }else fence([[398.08,-563.5],[398.5,-400],[398.5,70],[252,70]],2.2);
  if(academy){
    const block=i=>tops.find(t=>t.academy===i);
    makeAcademyHall(site);
    makeInternationalWing(site,block(5774));
    makeTeachingWing({...site,fits:W.fits},block(5775));
    upperCourt(site,block(5776));
    makeLowerCourt(site,block(767));
    lakeItems.push(...makeRearWalk(site,block(767)));
    lakeItems.push(...makeKindergarten(site));
    schoolGarden(site);
    fieldGallery(site);
    lakeItems.push(...makeAcademyPlaza(site),...rearLawn(site),...makeSchoolPool(site),...makeDormCourt(site));
    academyWest(site);
  }else{
  // cross plaza, drop-off, curved colonnades
  patch(254,-181,331,-127,10,(g,w,d)=>{const X=53,Y=27;g.fillStyle='#c9b99c';g.beginPath();g.arc(X,Y,23.5,0,7);g.fill();g.fillRect(24,Y-4,30,8);g.fillStyle='#7f8a8c';g.beginPath();g.ellipse(13,Y,14,24,0,0,7);g.fill();g.fillStyle='#4e7434';g.beginPath();g.ellipse(15,Y,3.4,12,0,0,7);g.fill();g.fillStyle='#58803a';for(let i=0;i<4;i++){g.beginPath();g.moveTo(X,Y);g.arc(X,Y,19,i*PI/2+.16,(i+1)*PI/2-.16);g.fill()}g.fillStyle='#d8c9ab';g.beginPath();g.arc(X,Y,5.2,0,7);g.fill();g.fillStyle='#5d8a35';g.beginPath();g.arc(X,Y,3,0,7);g.fill();g.strokeStyle='rgba(90,75,55,.25)';g.lineWidth=.05;for(let i=0;i<w;i+=1.2){g.beginPath();g.moveTo(i,0);g.lineTo(i,d);g.stroke()}g.globalCompositeOperation='source-atop';speck(g,w,d,7000,.05)});
  const arc=(a0,a1,R=24.6)=>Array.from({length:9},(_,i)=>{const a=a0+(a1-a0)*i/8;return[307+Math.cos(a)*R,-154+Math.sin(a)*R]});colonnade(arc(-2.5,-.62));colonnade(arc(.62,2.5));fountain(307,-154,2.8,2);
  }
  // roofs seen from the air: cream hall roof, white tent, blue play deck, pool
  const top=(X,Z)=>Math.max(...tops.filter(t=>t.p.length&&inside(t.p,X,Z)).map(t=>t.top),ground(X,Z)+9);
  if(!academy){
  // sports hall: low cream vault between brown corner towers, terrace, curved glass canopy over the entrance
  {const h=top(300,-375);const g=new T.CylinderGeometry(70,70,50,20,1,true,-.262,.524).rotateX(PI/2).rotateY(PI/2);g.translate(0,-70*Math.cos(.262),0);put('white',g,at(300,h+.15,-376,PI/2),'#efe4c8');for(const x of[275,325])box('white',x,h-.3,-376,.3,2.6,36,'#e6dbc0');for(let i=1;i<10;i++)box('white',275+i*5,h-.2,-376,.12,2.45,30,'#d9cfb4');
    for(const[x,z,w,d]of[[270.8,-391.5,11.6,11.8],[328.4,-391.5,12.4,11.8],[270.8,-356.5,11.6,11.8]]){box('plain',x,h-.6,z,w,3.4,d,'#8c8378');box('plain',x,h+2.7,z,w+.8,.3,d+.8,'#a1978a')}box('white',294.3,h-.2,-354,6,1.6,5,WH);
    for(const x of[279,328]){const t=top(300,-333);box('plain',x,t-.6,-333.5,11,3.2,11,'#8f867a');box('plain',x,t+2.6,-333.5,11.8,.3,11.8,'#a1978a')}
    const y=ground(304,-318)+.05,n=16;let p=null;for(let i=0;i<=n;i++){const t=i/n,x=282+t*48,z=-326.6+13.6*Math.sin(PI*t)**.6;if(p){beam('white',V(p[0],y+5.2,p[1]),V(x,y+5.2,z),.5,.7,WH);const Q=buf('glass',x,z),c=[[p[0],y+5.4,-326.6],[x,y+5.4,-326.6],[x,y+5.4,z],[p[0],y+5.4,p[1]]];if(z>-326)Q.quad(...c,[0,1,0],[[0,0],[1,0],[1,1],[0,1]],[.75,.9,.95])}if(i%2===0&&z>-324){cyl('white',x,y-.3,z-.3,.24,5.5,WH,12);solid(x,z-.3,.5,.5)}p=[x,z]}}
  }
  if(!academy){
  // teaching block: rooftop drum, stair heads along both wings, green court in the yard
  {const h=top(293,-215);cyl('plain',307.3,h-.5,-272.5,6.2,3.6,'#8b857b',28);cyl('white',307.3,h+3.1,-272.5,6.6,.35,WH,28);for(const x of[291.8,321.5])for(let i=0;i<5;i++){box('plain',x,h-.5,-260+i*10,8,2.9,7.6,'#a39d92');box('plain',x,h+2.4,-260+i*10,8.6,.22,8.2,'#b0a99c')}box('plain',307.2,h-.5,-209,9.5,1.6,34,'#99938a');
    patch(296.9,-253.7,317.3,-227.3,12,(g,w,d)=>{g.fillStyle='#b9ada0';g.fillRect(0,0,w,d);g.fillStyle='#b8574a';g.fillRect(.4,.4,15,21);g.fillStyle='#2f6b55';g.fillRect(1.6,4,6,14);g.fillRect(8.6,4,6,14);g.strokeStyle='#eee';g.lineWidth=.08;g.strokeRect(1.6,4,6,14);g.strokeRect(8.6,4,6,14);speck(g,w,d,1500,.05)})}
  }
  // library and hall block round its open yard
  {const h=top(345,-300);if(!academy)for(const x of[344.5,390.5])for(const z of[-330,-286]){box('plain',x,h-.5,z,11.6,1.9,11.4,'#8d4f3d');box('plain',x,h+1.4,z,12.2,.2,12,'#a8604b')}patch(353.3,-321.7,378.7,-293.3,10,(g,w,d)=>{g.fillStyle='#cbbf9f';g.fillRect(0,0,w,d);g.strokeStyle='rgba(90,75,55,.3)';g.lineWidth=.06;for(let i=0;i<w;i+=1.5){g.beginPath();g.moveTo(i,0);g.lineTo(i,d);g.moveTo(0,i*1.2);g.lineTo(w,i*1.2);g.stroke()}speck(g,w,d,2500,.05)})}
  // The centre of the surveyed roof follows the CA skyline in academy-plaza.
  {const h=top(350,-157);if(!academy){box('white',362,h-.4,-189.6,33,.5,8.6,'#f1ece0');box('white',354,h-.1,-156,13,1.5,14,'#d8cfbe');box('white',334.5,ground(334,-157)+4.2,-157,9.5,.5,15,WH);for(const z of[-163.5,-150.5]){cyl('white',330.6,ground(331,z)-.3,z,.26,4.6,WH,12);solid(330.6,z,.6,.6)}}for(const[x,z]of[[350,-175],[351,-138],[374,-160]]){if(academy&&x===374)continue;box('plain',x,h-.5,z,9,2.6,6,'#9b958b');box('plain',x,h+2.1,z,9.6,.2,6.6,'#aaa498')}}
  // forecourt, pool deck, dark covered court, coach shelter
  const slab=(x0,z0,x1,z1,c,k=.05,fitted)=>patch(x0,z0,x1,z1,8,(g,w,d)=>{g.fillStyle=c;g.fillRect(0,0,w,d);g.strokeStyle='rgba(80,65,45,.22)';g.lineWidth=.05;for(let i=0;i<w;i+=1.5){g.beginPath();g.moveTo(i,0);g.lineTo(i,d);g.stroke()}for(let i=0;i<d;i+=1.5){g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke()}speck(g,w,d,w*d*3|0,k)},.045,.9,true,undefined,fitted);
  if(!academy){
    slab(281,-326,331,-309,'#d3c5a6');
    slab(341.5,-268.5,389,-200.5,'#dccfae');
  }
  slab(271,-405,398,-398.5,'#cbbd9d',.05,true);
  // School footage shows open sky here. The mapped approach and bay
  // markings beside the volleyball courts are in academy-hall.js.
  if(!academy){
    slab(358,-402.5,400,-388.6,'#2c3834');{const y=ground(379,-395.5);for(let i=0;i<=6;i++)for(const z of[-402,-389]){cyl('metal',358.5+i*6.8,y-.2,z,.11,6.4,'#8f9a9c',8);solid(358.5+i*6.8,z,.3,.3)}box('white',379,y+6.1,-395.5,43,.16,14.6,'#3b4743');box('white',379,y+6,-402.7,43.4,.4,.2,WH);box('white',379,y+6,-388.3,43.4,.4,.2,WH)}
  }
  {const y=ground(256.6,-157),z=-157.5;for(const o of[-16,-8,0,8,16]){if(Math.abs(z+o+157)<8.5)continue;cyl('white',258.4,y-.2,z+o,.14,2.95,WH,10);solid(258.4,z+o,.3,.3)}for(const s of[-1,1])box('white',257.6,y+2.7,z+s*13.2,4.6,.16,9.4,[.95,.95,.92])}
  {const h=top(285,-45);pyr('white',307.5,h+1.2,-43,31,6.5,[.97,.97,.97],0,27);for(const a of[-1,1])for(const b of[-1,1])cyl('white',307.5+a*14,h-.4,-43+b*12,.2,2,WH,8)}
  if(!academy){const h=top(352,-60);box('white',352.5,h-.6,-44.5,21,.7,25,'#243f9a');for(let i=0;i<7;i++)box('white',345+i*2.4,h+.1,-47+(i%3)*2.6,1.4,.5+i%3*.5,1.4,['#e07a24','#e9c02f','#d8432b'][i%3])}
  if(!academy){
  pool(346,-262,370.5,-210,8);for(const[x,z]of[[374,-264],[343.4,-205],[373.4,-205]]){const y=ground(x,z);cyl('white',x,y,z,.07,2.4,WH,8);put('white',new T.ConeGeometry(1.7,.7,8,1,true),at(x,y+2.6,z),'#2f6fb0')}
  gymFront();
  }
  if(sports.size)return;
  // Elevated pitch and its fixtures share a level surface over the garage.
  const deck=schoolDeckHeight(ground),charcoal='#22262b';
  for(let i=0;i<5;i++)box('plain',256.85-i*.75,deck-.05,-490,.78,.44+i*.37,118,i%2?'#d9d5cb':'#c9c4b8');
  for(const z of [-560,-420])for(const X of [256.5,354.5]){
    cyl('metal',X,deck-.04,z,.2,18,charcoal,10,.105);
    box('metal',X,deck+16.75,z,.28,1.54,3.46,charcoal);
    for(let i=-2;i<=2;i++)for(let j=0;j<2;j++){
      const face=X<300?1:-1;
      box('metal',X+face*.145,deck+16.89+j*.68,z+i*.66,.19,.55,.54,charcoal);
      box('white',X+face*.25,deck+16.93+j*.68,z+i*.66,.045,.47,.46,'#d9d9cd');
    }
  }
  // The dark scoreboard faces east over the running lanes.
  for(const z of [-495.7,-487.3])box('metal',252.8,deck-.05,z,.33,5.2,.41,charcoal);
  box('metal',252.91,deck+4.76,-491.5,.64,6.4,12.4,charcoal);
  box('white',253.25,deck+4.96,-491.5,.065,6,12,'#111417');
  for(let j=0;j<7;j++)box('metal',252.55,deck+4.79,-497.35+j*1.95,.12,6.3,.086,'#394147');
}
function estateSchool(){let f=face(-628,-78,0,1,40);f&&sign('祈福新村学校',f.x,f.top-1.7,f.z,f.ry,16,2.2,{fg:'#b3202c',glow:.6});f=face(-646,-20,1,0,40);f&&sign('祈福新村学校',f.x,f.top-1.4,f.z,f.ry,12,1.7,{fg:'#b3202c',glow:.6});f=face(-688,0,0,-1,20);f&&sign('博学 笃行 明德 尚美'.slice(0,0)||'CLIFFORD ESTATES SCHOOL',f.x,f.top-1.6,f.z,f.ry,20,1.5,{fg:'#1d3f8f',serif:true});
  patch(-702,-56,-674,-26,10,(g,w,d)=>{const X=w/2,Y=d/2;g.fillStyle='#c9b99c';g.beginPath();g.ellipse(X,Y,13.6,14.6,0,0,7);g.fill();g.fillStyle='#557b36';for(let i=0;i<6;i++){g.beginPath();g.moveTo(X,Y);g.ellipse(X,Y,11,12,0,i*PI/3+.12,(i+1)*PI/3-.12);g.fill()}g.fillStyle='#b98a7a';g.beginPath();g.arc(X,Y,4,0,7);g.fill();g.globalCompositeOperation='source-atop';speck(g,w,d,2500,.06)});
  {const T1=(x,z)=>tops.filter(t=>inside(t.p,x,z)).map(t=>t.top)[0]??ground(x,z)+12;let h=T1(-640,-95);box('white',-635,h-.7,-95.5,39,1.1,30,'#f4ecd6');for(let i=0;i<8;i++)box('white',-652+i*4.9,h+.4,-95.5,.14,.12,30,'#d8ceb2');h=T1(-608,-95);box('glass',-608.5,h-.4,-95,9,.9,19,[.8,.9,.95]);h=T1(-664,-40);for(const[x,z,w,d]of[[-630.5,-43,6,4],[-662,-57,8,8],[-631,-57,8,8]]){box('plain',x,h-.5,z,w,2.6,d,'#8f887d');box('plain',x,h+2.1,z,w+.5,.2,d+.5,'#a1998d')}box('white',-645,h-.6,-18.4,34,.9,5,'#efe6cf');
    patch(-658.8,-52.8,-634.2,-31.2,10,(g,w,d)=>{g.fillStyle='#b77a66';g.fillRect(0,0,w,d);g.fillStyle='#d8c8b0';g.fillRect(0,d*.4,8,d*.3);g.strokeStyle='rgba(60,40,30,.25)';g.lineWidth=.05;for(let i=0;i<w;i+=1.2){g.beginPath();g.moveTo(i,0);g.lineTo(i,d);g.stroke()}speck(g,w,d,2000,.05)});
    h=T1(-700,0);for(const[x,z,w,d]of[[-662,-7,7,11],[-694,-10,18,5]]){box('plain',x,h-.5,z,w,2.8,d,'#98918a')}for(const z of[13,-12.6])box('white',-688,h-.6,z,60,1,2.2,'#efe6cf');h=T1(-690,50);for(const[x,z,w,d]of[[-692,33,8,9],[-690,50,9,8]]){box('plain',x,h-.5,z,w,2.6,d,'#98918a')}box('white',-688,h-.6,55.6,78,1,2.4,'#efe6cf')}
  patch(-600,-117,-577,-103,10,(g,w,d)=>{g.fillStyle='#3f7fa0';g.beginPath();g.roundRect(0,0,w,d,5);g.fill();g.fillStyle='#3c9a7c';g.beginPath();g.arc(9,6,4,0,7);g.fill();g.fillStyle='#d9b84a';g.beginPath();g.arc(15,9,2.2,0,7);g.fill();g.globalCompositeOperation='source-atop';speck(g,w,d,900,.05)});
  colonnade([[-655,-64],[-655,-90]]);colonnade([[-690,15],[-690,28]]);fence([[-500,-118],[-500,68]],2.2);fence([[-762,-121],[-502,-121]],2.2);fence([[-762,68],[-502,68]],2.2)}
// ---------- hospital
// The long north face and its two recessed wings. The 2017 plan gives
// the levels, the spacing of piers and lights follows the 2023 photograph.
function hoarding(P){for(let k=1;k<P.length;k++){const[a,b]=P[k-1],[c,d]=P[k],L=Math.hypot(c-a,d-b),n=Math.round(L/3),ry=Math.atan2(b-d,c-a);for(let i=0;i<n;i++){const t=(i+.5)/n,x=a+(c-a)*t,z=b+(d-b)*t;if(roadGap(x,z)<.8)continue;const y=ground(x,z);box('plain',x,y-.4,z,L/n-.03,2.7,.05,i%6<4?'#e9ecea':'#2f7d6b',ry);box('plain',x,y+2.3,z,L/n,.1,.09,'#2f7d6b',ry);box('plain',x,y-.3,z,L/n,.55,.2,'#b7b3a8',ry)}walls.push([a,b,c,d])}}
function northEast(site,shared){hoarding([[925,-668],[1036,-624],[1052,-640],[1156,-832]]);
  if(W.D.mingwang){
    makeMingwangPodium(site);
    lakeItems.push(...mingwangBend(site));
  }
  if(W.D.eastWorks){makeEastWorks(site);worksCorner(site)}
  northernApproaches(site,shared);
  // Fallback for data without the two fitted retail buildings on 福怡路.
  if(!W.D.fuyi)for(const[t,x,z,c]of[['钟福广场',-505.1,-690,'#b3201c'],['祈福名都',-508.4,-515,'#8a5a1e']]){if(W.D.mingdu&&t==='祈福名都')continue;const b=tops.find(q=>inside(q.p,x-3,z));if(b)sign(t,x+.5,b.top-1.1,z,PI/2,13,2.3,{fg:c,glow:1.8});
    // and a standing sign by the kerb, made up, where the trees do not hide it
    let X=x+9;while(X>x+2&&roadGap(X,z)<.75)X-=.25;const y=ground(X,z);box('metal',X,y-.3,z,1.02,4.5,.3,c);box('white',X,y-.2,z,1.3,.42,.6,'#b9b4aa');for(const s of[1,-1])sign([...t],X,y+2.35,z+s*.165,s>0?0:PI,.86,3.3,{bg:c,fg:'#fff',glow:1.5,fill:.8});solid(X,z,1.3,.6)}
  const centre=tops.find(t=>t.mall);
  if(centre){
    // The illuminated lattice sits in deep shade under the north towers.
    goldScreen();
    const retail={...site,canopyLamps,SHOPS,plants:PLANTS};
    lakeItems.push(...wonderlandFront(centre,retail));
    wonderlandWest(centre,retail);
    lakeItems.push(...wonderlandSouth(centre,retail));
    hongfuRoad(site);
    lakeItems.push(...hongfuGardens(site));
    if(!W.fuhuaJunction){
      fuhuaPaving(site);
      lakeItems.push(...fuhuaVerge({...site,canopyLamps}));
    }
    buildDeck(centre,tops.filter(t=>t.deck!=null),
      {box,buf,cyl,patchCanvas:cv,texture:tx,mats,plants:PLANTS,rng});
  }
  const suites=tops.find(t=>t.suites);
  if(suites&&W.D.suitesSite)lakeItems.push(...suitesShops(suites,site));
  if(suites)northPlaza(suites,{box,sign,buf,ground,patch,mats,night,solid,cyl,RB,cv,tx,plants:PLANTS});
  buildWonderlandBridges(tops,{ground,box,beam,V,solid,sign,blob,buf,lin});
}
// ---------- Shiguanglu, Guangzhou Metro Line 22. Exterior only.
// Contrast bands on the outside of the five glass bays. The colours and
// diamond motif are illustrative. Keep each piece between the steel posts.
// small shapes used thousands of times: made once, then copied into the shared buffers
const GLOBE=new T.SphereGeometry(1,10,7),POT=new T.CylinderGeometry(1.3,1,1.85,8);
const stamp=(mat,o,x,y,z,s,c)=>{c=C(c);const b=W.details&&mat==='plain'?W.details.batch(mat,x,z,W.Buf):buf(mat,x,z),p=o.attributes.position.array,n=o.attributes.normal.array,u=o.attributes.uv.array,k=b.nv,I=o.index.array;for(let i=0;i<p.length/3;i++)b.v(x+p[i*3]*s,y+p[i*3+1]*s,z+p[i*3+2]*s,n[i*3],n[i*3+1],n[i*3+2],u[i*2]*s*2,u[i*2+1]*s*2,c[0],c[1],c[2]);for(let i=0;i<I.length;i+=3)b.tri(k+I[i],k+I[i+1],k+I[i+2])};
// front gardens of the terraces, as the streets really look: a white tiled wall between square piers, frosted glass or
// black railings on top, a gate with a small tiled roof, and a clipped hedge along the kerb
const HN=new Map();// house numbers run along each row
function yards(){W.D.yards.forEach(([a,b,f,s],i)=>{if(W.D.equ&&i>=2936&&i<3254||W.D.aqu&&i>=948&&i<1533||W.D.bqu&&i>=2313&&i<2887||W.D.cqu&&i>=1533&&i<2313||W.D.hujing&&i<948||replacedGardenYard(a,f))return;const r=rng(i*13+5),r2=rng(i*29+3),hk=Math.round(f/50)+','+s+','+(a>1400?1:0),no=(HN.get(hk)||0)+1;HN.set(hk,no);const ft=r2(),x0=a/10,x1=b/10,z0=f/10,z=z0+s*2.15,g=(x,q)=>ground(x,q),w=x1-x0,gw=1.5,gx=terraceGateX(x0,x1,r())-gw/2,old=x0>140,c=lin(['#efede6','#e6e3da','#f3f1ec','#dfdcd2'][r()*4|0]),cap=c.map(v=>v*.92);
  r(); // Preserve the seeded sequence for the remaining yard details.
  const B=buf('pave',x0,z0),V4=(X,Z)=>[X,g(X,Z)+.07,Z];for(const[p,q]of[[x0,(x0+x1)/2],[(x0+x1)/2,x1]])B.quad(V4(p,z0),V4(q,z0),V4(q,z),V4(p,z),[0,1,0],[[p*.4,z0*.4],[q*.4,z0*.4],[q*.4,z*.4],[p*.4,z*.4]],[.9,.9,.88]);
  const R=buf('rail',x0,z0),bk=[.018,.024,.026],rail=(xa,xb,y,h)=>{const u=(xb-xa)/1.04;R.quad([xa,y,z],[xb,y,z],[xb,y+h,z],[xa,y+h,z],[0,0,s],[[0,0],[u,0],[u,1],[0,1]],bk)};
  const pier=(X,h)=>{const y=g(X,z);box('plain',X,y-.3,z,.36,h+.3,.36,c);box('plain',X,y+h,z,.46,.09,.46,cap);return y+h+.09};
  // a flat picture facing the street (e=s) or the house (e=-s), from one of the two sheets
  const pic=(mat,xa,xb,y0,y1,Z,e,u0,u1,v0,v1,t=[1,1,1])=>{const A=e>0?xa:xb,C2=e>0?xb:xa;buf(mat,x0,z0).quad([A,y0,Z],[C2,y0,Z],[C2,y1,Z],[A,y1,Z],[0,0,e],[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],t)},
    strip=(xa,xb,y,h,row,o)=>{const u=xa/4,U=u+(xb-xa)/4,v=(3-row)/4+.003,V=v+Math.min(1,h)/4-.006;for(const e of[s,-s])pic('fence',xa,xb,y,y+h,z+e*o,e,u,U,v,V)};
  const seg=(xa,xb)=>{const l=xb-xa;if(l<.5)return;const m=(xa+xb)/2,y=Math.min(g(xa,z),g(xb,z)),h=.82;box('plain',m,y-.3,z,l,h+.3,.18,c);box('plain',m,y+h,z,l,.06,.26,cap);
    if(ft<.2){strip(xa+.18,xb-.18,y+h+.06,.68,3,.02);box('metal',m,y+h+.74,z,l-.36,.035,.05,'#c4c9c9')}
    else if(ft<.34){strip(xa+.18,xb-.18,y+h+.06,.62,1,.06);box('plain',m,y+h+.68,z,l-.3,.07,.22,cap)}
    else if(ft<.48){strip(xa+.18,xb-.18,y,.84,0,.105);strip(xa+.18,xb-.18,y+.84,.62,0,.105);box('plain',m,y+1.44,z,l-.3,.08,.3,cap)}
    else if(ft<.6){strip(xa+.18,xb-.18,y+h+.08,.74,2,.025)}
    else{rail(xa+.18,xb-.18,y+h+.06,.8);if(ft>.84)for(let X=xa+.6;X<xb-.5;X+=.7+r2()*.5)PLANTS.push([X,z+(r2()-.5)*.3,y+h-.1+r2()*.35,.5+r2()*.4,ft>.9?[4.6,.55,4.2]:r2()<.5?[1,1.3,.7]:[4.6,.55,4.2]])}
    for(let X=xa+.5+r();X<xb-.4;X+=.9+r()*1.6)if(r()<.3){stamp('plain',POT,X,y+h+.18,z-s*.32,.13,'#a5583a');PLANTS.push([X,z-s*.32,y+h+.24,.36+r()*.16,r()<.25?[4.6,.4,2.9]:[.9+r()*.3,1.1+r()*.3,.8]])}};
  seg(x0,gx);seg(gx+gw,x1);const gy=pier(gx,old?1.75:2.15);pier(gx+gw,old?1.75:2.15);pier(x0+.05,1.55);
  if(old){if(r()<.45)for(const X of[gx,gx+gw]){box('metal',X,gy,z,.08,.08,.08,'#33383a');stamp('plain',GLOBE,X,gy+.17,z,.12,'#f7f5ee')}}
  else{box('plain',gx+gw/2,gy-.02,z,gw+.7,.34,.62,c);box('plain',gx+gw/2,gy+.32,z,gw+.95,.1,.85,cap)}
  const y=Math.max(g(gx,z),g(gx+gw,z));if(r()<.8){const t=r2(),G=.186;if(t<.5)rail(gx+.18,gx+gw-.18,y+.06,1.5);else for(const e of[s,-s]){const u=t<.78?.5:.75;pic('plate',gx+.18,gx+gw-.18,y+.05,y+1.62,z+e*.02,e,u+.002,u+.248,.002,.248)}
    if(t>.5&&r2()<.45){const X=gx+gw/2,Y=y+1.02,q=.27,Z=z+s*.03,P=[[X,Y-q],[X+s*q,Y],[X,Y+q],[X-s*q,Y]].map(([X,Y])=>[X,Y,Z]);buf('plate',x0,z0).quad(...P,[0,0,s],[[.252,.127],[.373,.127],[.373,.248],[.252,.248]],[1,1,1])}
    if(r2()<.2){const p=r2()<.5?0:2;for(const[X,j]of[[gx,s>0?1:0],[gx+gw,s>0?0:1]])pic('plate',X-.13,X+.13,g(X,z)+.22,g(X,z)+1.24,z+s*G,s,(p+j)/16,(p+j+1)/16,.001,.249)}
    if(r2()<.4){const X=gx+gw+.02,Y=g(X,z)+(1.3);box('metal',X,Y,z+s*.23,.27,.27,.1,'#3f6f58');pic('plate',X-.135,X+.135,Y,Y+.27,z+s*.283,s,.376,.499,.127,.249)}
    if(!old&&r2()<.4)for(const X of[gx,gx+gw]){const Y=g(X,z)+1.72;box('metal',X,Y,z+s*.24,.1,.2,.1,'#f6ecd2');box('metal',X,Y+.2,z+s*.24,.15,.03,.15,'#1f2426');box('metal',X,Y-.03,z+s*.22,.12,.03,.12,'#1f2426')}}
  // someone at the gate: two people talking, or one on the phone or just looking out
  {const q=rng(i*41+17),m=gx+gw/2,Z=z+s*.62;if(q()<.13&&!inBld(m,Z)){if(q()<.6)GATES.push([m-.4,Z,PI/2,'talk',i],[m+.4,Z,-PI/2,'talk',i+1]);else GATES.push([m,Z,(s>0?0:PI)+(q()-.5),q()<.5?'phone':'idle',i])}}
  // what stands in the garden: a glass canopy, washing, a parasol, something tall in a pot
  {const t=r2(),zc=z0+s*1.15,L=Math.min(3.4,w*.42),X=x0+.5+L/2,Y=g(X,zc);
    if(t<.16){const zo=z-s*.18,y1=Y+2.62,y2=Y+2.3,c=[[.34,.5,.45],[.2,.36,.5],[.6,.62,.6]][r2()*3|0],P=[[X-L/2,y2,zo],[X+L/2,y2,zo],[X+L/2,y1,z0+s*.05],[X-L/2,y1,z0+s*.05]];if(s<0)P.reverse();buf('metal',x0,z0).quad(...P,[0,.98,s*.18],[[0,0],[1,0],[1,1],[0,1]],c);for(const e of[-1,1])box('metal',X+e*(L/2-.05),Y,zo,.06,2.3,.06,'#d5d9d8');box('metal',X,Y+2.2,zo,L+.1,.16,.07,c);for(let j=1;j<4;j++)box('metal',X-L/2+j*L/4,Y+2.45,(zo+z0)/2,.035,.03,1.95,'#d5d9d8',0,s*.165)}
    else if(t<.34){for(const e of[-1,1])box('metal',X+e*L/2,Y,zc,.04,1.95,.04,'#b9bfc1');box('metal',X,Y+1.93,zc,L,.03,.03,'#d0d5d6');const Cb=buf('cloth',x0,z0);for(let j=0,m=3+r2()*4|0;j<m;j++){const X1=X-L/2+(j+.6)*L/(m+.3),hw=.24+r2()*.08,h=.6+r2()*.4,q=r2()*4|0,cl=lin(['#eceae4','#33425c','#b8544a','#d9c27a','#7fa0b8','#2a2c30','#d79aa8','#8fae90'][r2()*8|0]),A=s>0?X1-hw:X1+hw,B1=s>0?X1+hw:X1-hw;Cb.quad([A,Y+1.92-h,zc],[B1,Y+1.92-h,zc],[B1,Y+1.92,zc],[A,Y+1.92,zc],[0,0,s],[[q/4+.004,0],[q/4+.246,0],[q/4+.246,1],[q/4+.004,1]],cl)}}
    else if(t<.42){const k=['#c8452f','#2f6f8f','#e8e2d0','#3f7a4c'][r2()*4|0];cyl('metal',X,Y,zc,.025,2.35,'#c9ced0',8);cyl('white',X,Y+2.02,zc,1.15,.42,k,8,.05);cyl('white',X,Y+.68,zc,.42,.04,'#efeee8',16);cyl('metal',X,Y,zc,.22,.06,'#7f8688',12)}
    else if(t<.68){const e=.26+r2()*.1;stamp('plain',POT,X,Y+e*.9,zc,e,['#a5583a','#8c4a32','#3f5f6a','#d9d5ca'][r2()*4|0]);PLANTS.push([X,zc,Y+e*1.5,1.25+r2()*.6,r2()<.35?[4.6,1.4,2.2]:[.9+r2()*.4,1.1+r2()*.3,.8]])}}
  
  {const n=(no-1)%48,u=n%8/8,v=1-((n>>3)+1)/8,Y=g(gx,z)+1.36;pic('plate',gx-.12,gx+.12,Y,Y+.2,z+s*.19,s,u,u+.125,v,v+.125)}
  walls.push([x0,z,gx,z],[gx+gw,z,x1,z]);box('plain',x0,g(x0,z0+s)-.3,z0+s*1.08,.14,1.5,2.15,c);
  // clipped hedge, open at the gate, never over the road
  const ht=r2(),HT=ht>.85?.86:.52,H=(xa,xb)=>{const st=Math.max(1.2,(xb-xa)/2);for(let X=xa;X<xb-.2;X+=st){const e=Math.min(xb,X+st),m=(X+e)/2,zc=z+s*.5;if(roadGap(m,z+s*.8)<.12)continue;const h=HT+r()*.08,l=.5+r()*.16;if(ht<.14){box('plain',m,g(m,zc)-.1,zc,e-X+.02,.42,.5,cap);box('hedge',m,g(m,zc)+.32,zc,e-X-.08,.05,.4,[.35,.28,.2]);for(let q=X+.3;q<e-.1;q+=.75)PLANTS.push([q,zc,g(q,zc)+.32,.42+r2()*.2,[[4.6,.55,3.4],[4.9,2.6,.4],[1,1.3,.8],[4.4,4,3.4]][r2()*4|0]])}else box('hedge',m,g(m,zc)-.1,zc,e-X+.02,h+.1,.52,ht<.3?[l*1.7,l*1.35,l*.5]:ht<.4?[l*2,l*.62,l*.6]:[l,l,l*.9])}};const pt=r()<.5,q0=pt?1.15:.1,q1=pt&&r()<.6?1.15:.1;H(x0,gx-q0);H(gx+gw+q1,x1);
  // pots on either side of the gate
  if(pt)for(const[o,q]of[[-1,q0],[1,q1]])if(q>1)for(let j=0,n=1+r()*3|0;j<n;j++){const X=(o<0?gx:gx+gw)+o*(.3+j*.34),Z=z+s*(.38+(j%2)*.2),e=.17+r()*.12,Y=g(X,Z);if(roadGap(X,Z)<.35)continue;stamp('plain',POT,X,Y+e*.7,Z,e,['#a5583a','#8c4a32','#d9d5ca','#3f5f6a'][r()*4|0]);PLANTS.push([X,Z,Y+e*1.1,e*(2.2+r()*1.4),r()<.3?[4.8,.5,1.6]:r()<.2?[4.6,2.6,.4]:[.9+r()*.4,1.1+r()*.4,.8]])}})}
// railings between white piers, with a hedge outside, round the ground floor gardens of the later blocks
function fronts(){const car=new Set();for(const[X,Z,k]of W.D.items)if(k===4)car.add((X/10>>2)+','+(Z/10>>2));const cars=(x,z)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(car.has(((x>>2)+i)+','+((z>>2)+j)))return true;return false};
  for(const[x0,z0,x1,z1,nx,nz,walkup,leftGate,rightGate,thirdStreet]of W.fronts){
    if(W.D.luyiNine&&nineGarden(x0,z0,x1,z1))continue;
    if(fifteenGarden(x0,z0,x1,z1)||W.D.cuiyiSouth&&cuiyiSouthGarden(x0,z0,x1,z1))continue;
    if(sixthFront(W.D,x0,z0,x1,z1)||rearGarden(W.D,x0,z0,x1,z1))continue;
    if(W.D.qiBays&&firstGarden(x0,z0,x1,z1))continue;
    if(sixteenGarden(x0,z0,x1,z1)||seventeenGarden(x0,z0,x1,z1))continue;
    const L=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/L,uz=(z1-z0)/L,ry=Math.atan2(-uz,ux),n=Math.max(1,Math.round(L/2.6)),r=rng(Math.round(x0*7+z0*13));let open=true;
    for(let i=0;i<n;i++){const l=L/n,P=(t,o)=>[x0+ux*t+nx*o,z0+uz*t+nz*o],a=P(i*l,1.7),b=P((i+1)*l,1.7),m=P((i+.5)*l,1.7),h=P((i+.5)*l,2.15);
      const G=roadGap(m[0],m[1]);if(hedgeBlocked({x:m[0],z:m[1],k:2})||G<1||(i===0&&roadGap(a[0],a[1])<1)||(i===n-1&&roadGap(b[0],b[1])<1)||inBld(m[0]+nx*.7,m[1]+nz*.7)||cars(m[0],m[1])){open=true;continue}
      const ya=ground(a[0],a[1]),yb=ground(b[0],b[1]);if(Math.abs(ya-yb)>.8){open=true;continue}
      const column=([x,z],y,gate)=>{
        const h=gate?2.02:walkup?1.63:1.15,w=gate?.42:.3;
        box('plain',x,y-.2,z,w,h+.2,w,[.86,.85,.81],ry);
        if(walkup){
          box('plain',x,y+h,z,w+.12,.095,w+.12,[.77,.74,.69],ry);
          if(gate){
            pyr('plain',x,y+h+.095,z,w+.14,.16,'#e6decd',ry);
            box('plain',x,y+.2,z,.49,.26,.49,'#d3cbbf',ry);
          }
        }
      };
      if(open)column(a,ya,leftGate&&i===0);
      column(b,yb,rightGate&&i===n-1);
      open=false;
      const y=(ya+yb)/2,railHeight=walkup?1.54:1.1;
      box('plain',m[0],y-.3,m[1],l,.55,.16,[.82,.81,.77],ry);
      buf(walkup?'walkupIron':'rail',m[0],m[1]).quad([a[0],ya+.25,a[1]],[b[0],yb+.25,b[1]],
        [b[0],yb+railHeight,b[1]],[a[0],ya+railHeight,a[1]],[nx,0,nz],
        [[0,0],[l/1.04,0],[l/1.04,1],[0,1]],[.018,.024,.026]);
      walls.push([...a,...b]);
      if(G>1.35&&thirdStreet)kangyiStreetHedge({buf,ground,rng},a,b,nx,nz);
      else if(G>1.35){const k=.5+r()*.16;box('hedge',h[0],ground(h[0],h[1])-.12,h[1],l+.02,.7+r()*.08,.5,[k,k,k*.9],ry)}}}}
// zebra crossings, manhole covers, benches and bins
export function makeLandmarks(scene){
  lakeItems=[];
  let westItems=[],estatesPlants=[],clubPlants=[],mingjiaTrees=[],yuxiuTrees=[],hilltopTrees=[],equGround=null,shoreGround=null,breezeTrees=[],huoliTrees=[],mingduTrees=[],banshanTrees=[],hupanPlants=[],kangyiPlants=[],haiqingPlants=[],yuePlants=[],shanPlants=[],hujingPlants=[],cquPlants=[],bquPlants=[],aquPlants=[],blocksDquPath=()=>false,blocksQingyiPath=()=>false;
  _setScene(scene);
  diewuEnds(compactSite(scene));
  qingyiLows(compactSite(scene));
  makeGarden();
  hupanPlants=W.D.hupan?makeHupan({ground,box,buf,lin,night,mats,cv,tx,walls,tops,rng,
    roads:W.roads,roadGap,waterMat:W.waterMat},W.D.hupan.sites):[];
  kangyiPlants=W.D.kangyi?makeKangyi({ground,box,buf,lin,night,mats,cv,tx,walls,tops,rng,
    ball:villaLamps(put,at),roads:W.roads},W.D.kangyi.sites):[];
  haiqingPlants=W.D.haiqing?makeHaiqing({ground,box,buf,lin,night,mats,cv,tx,walls,tops,rng,
    fits:W.fits,roads:W.roads,roadGap,waterMat:W.waterMat},W.D.haiqing.sites):[];
  yuePlants=W.D.yue?makeYue({ground,box,buf,lin,night,mats,cv,tx,walls,tops,rng,
    fits:W.fits,roads:W.roads,roadGap,waterMat:W.waterMat},W.D.yue.sites):[];
  shanPlants=W.D.shan?makeShan({ground,sign,box,buf,lin,night,mats,cv,tx,walls,tops,rng,
    fits:W.fits,roads:W.roads,roadGap,waterMat:W.waterMat},W.D.shan.sites):[];
  hujingPlants=W.D.hujing?makeHujing({ground,box,buf,lin,night,mats,cv,tx,walls,tops,rng,roomLight:W.roomLight,
    fits:W.fits,roads:W.roads},W.D.hujing.sites):[];
  cquPlants=W.D.cqu?makeCqu({weather:W.weather,ground,box,buf,lin,night,mats,cv,tx,walls,tops,rng,
    fits:W.fits,roads:W.roads,roadY:W.roadY},W.D.cqu.sites):[];
  bquPlants=W.D.bqu?makeBqu({weather:W.weather,canopyLamps,ground,box,buf,lin,night,mats,cv,tx,walls,tops,rng,
    cyl,sign,fits:W.fits,roads:W.roads},W.D.bqu.sites):[];
  aquPlants=W.D.aqu?makeAqu({weather:W.weather,canopyLamps,ground,box,buf,lin,night,mats,cv,tx,walls,tops,rng,
    cyl,sign,fits:W.fits,roads:W.roads},W.D.aqu.sites):[];
  equGround=W.D.equ?makeEqu({ground,box,buf,lin,night,mats,cv,tx,walls,tops,rng,
    cyl,sign,fits:W.fits,roads:W.roads},W.D.equ.sites):null;
  shoreGround=W.D.shore?makeShore({ground,box,buf,lin,night,mats,cv,tx,walls,tops,rng,
    cyl,ball,sign,fits:W.fits,roads:W.roads,waterMat:W.waterMat},W.D.shore):null;
  // Keep physical walls, planner outlines and local site heights together.
  for(const [b,draw,meta] of [
    ...(W.D.kangyiInfill??[]).map(b=>[b,kangyiInfill,{kangyiInfill:true,st:1,name:''}]),
    [W.D.waterClub,waterClub,{waterClub:true,st:5,name:''}],
    [W.D.fireStation,fireStation,{fireStation:true,st:5,name:W.D.fireStation?.[3]}],
    [W.D.serviceHall,serviceHall,{serviceHall:true,st:5,name:''}],
    [W.D.luyi25,luyi25,{luyi25:true,st:0,name:'绿怡十五街25号',floors:4}],
    [W.D.hongfu,hongfuSite,{construction:true,st:5,name:'',floors:0}]
  ]){
    if(!b)continue;
    const p=W.pts(b[4]);
    for(let i=0;i<p.length;i++)walls.push([...p[i],...p[(i+1)%p.length]]);
    const levels=draw({ground,box,buf,lin,cyl,sign,solid,walls,ball,mats,night},p,b);
    tops.push({p,...meta,...levels});
  }
  const campus={ground,box,buf,lin,cyl,sign,solid,walls,tops,ball,mats,night,patch,schoolGoal,speck,hoop,beam,fence};
  const site={...W,...campus,cv,tx};
  lakeItems=[];
  const annex=tops.find(t=>t.huoliAnnex);
  if(annex)lakeItems.push(...buildHuoliAnnex(site,annex));
  if(W.D.fuyi)lakeItems.push(...makeFuyi(site));
  if(W.D.waterClub)lakeItems.push(...clubPool(site));
  if(W.D.vehicleYard)lakeItems.push(...makeVehicleYard({...site,canopyLamps}));
  if(W.D.lakeStreet)lakeItems.push(...makeLakeStreet(site));
  if(W.D.xiaofeng){
    makeXiaofengTowers(site);
    lakeItems.push(...makeXiaofengGrounds(site));
  }
  if(W.D.lakeside)lakeItems.push(...makeLakeside(site));
  if(W.D.eastCourt)lakeItems.push(...makeEastCourt(site));
  if(W.D.crescent)lakeItems.push(...makeCrescent(site));
  westItems=W.D.west?makeWest(site):[];
  estatesPlants=W.D.estatesSchool?makeEstatesSchool(campus,W.D.estatesSchool):[];
  clubPlants=W.D.cultureClub?makeCultureClub(campus,W.D.cultureClub):[];
  mingjiaTrees=W.D.mingjia?makeMingjia(campus,W.D.mingjia):[];
  hilltopTrees=W.D.hilltop?makeHilltop(campus,W.D.hilltop):[];
  yuxiuTrees=W.D.yuxiu?makeYuxiu(campus,W.D.yuxiu):[];
  banshanTrees=W.D.banshan?makeBanshanGarden({box,cyl,ground,buf,lin,walls,solid,sign}):[];
  if(W.D.huoli2)eastGate({ground,box,buf,lin,walls,cyl,solid,sign});
  mingduTrees=W.D.mingdu?makeMingduCourt({ground,box,buf,lin,walls,cyl}):[];
  if(W.D.mingdu)makeMingduGate({ground,box,buf,lin,walls,cyl,solid,sign,canopyLamps,mats,night,cv});
  huoliTrees=W.D.huoli?makeHuoliLake({ground,box,buf,lin,mats,walls,cyl,tops,night}):[];
  if(W.D.huoli)huoliGate({ground,box,buf,lin,walls,cyl,sign,solid,mats,night});
  breezeTrees=W.D.breeze?makeBreezePools({ground,box,buf,lin,mats,walls,cyl,waterMat:W.waterMat}):[];
  if(W.D.breeze){
    breezeSigns({ground,box,buf,lin,walls,sign});
    breezeFire({ground,box,buf,lin,cyl,solid});
    breezeTrees.push(...makeBreezeJunction({ground,box,buf,lin,cyl,solid,sign,canopyLamps}));
  }
  if(W.D.yuxian)lakeItems.push(...makeYuxian({...site,canopyLamps,fits:W.fits},W.D.areas.slice(144,148)));
  blocksDquPath=dquWalks(tops,{ground,roadGap,roads:W.roads,buf,items:W.D.items,bays:W.D.bays});
  blocksQingyiPath=qingyiPaths(tops,{ground,roadGap,roads:W.roads,buf,items:W.D.items});
  blocksQingyiPath=qingyiCircle(site,lakeItems,blocksQingyiPath);
  const M=n=>performance.mark('L-'+n);gate();M('gate');yards();fronts();kangyiLanding(W);M('yards');streets();M('streets');rounds();gardens();M('gardens');
  if(W.D.jinfu)makeJinfu(site);
  if(W.D.yuzheng){
    makeYuzhengSchool(site,westCampus);
    makeYuzhengGate(site,westCampus);
    makeYuzhengYard(site,westCampus);
    makeYuzhengResidence(site,westCampus);
    makeYuzhengForecourt(site,westCampus);
    lakeItems.push(...makeYuzhengWalk(site,westCampus),...makeYuzhengVerge(site));
    makeYuzhengSports(site);
  }
  const sports=makeSchoolSports(site,W.D);
  for(const record of W.D.sport){
    if(sports.has(record)||W.D.academy?.west?.has(record))continue;
    const [k,a,b,c,d]=record;
    if(W.D.estatesSchool&&((k==='track'&&a===-597&&b===-110&&c===-505&&d===60)||
      (k==='dark'&&a===-643&&b===2&&c===-597&&d===62)))continue;
    if(W.D.cultureClub&&((k==='blue'&&a===673&&b===-425&&c===700&&d===-393)||
      (k==='courts'&&a===703&&b===-424&&c===745&&d===-393)))continue;
    if(W.D.waterClub&&k==='blue'&&a===641&&b===-850&&c===671&&d===-783)continue;
    if(W.D.yuxiu&&k==='courts'&&a===-1095&&b===132&&c===-1022&&d===160)continue;
    if(W.D.yuxiu&&k==='track'&&a===-1097&&b===164&&c===-1013&&d===212)continue;
    if(k==='track')track(a,b,c,d,a<0);
    else courts(a,b,c,d,k==='blue'||k==='tennis',k);
  }
  for(const[a,b,c,d]of W.D.pools){if(a===346||W.D.academy&&a===345.8)continue;pool(a,b,c,d,c-a>18?9:0)}
  const entries=tops.filter(t=>t.lobby);
  if(entries.length||tops.some(t=>t.walkup||t.luyi||t.dqu)){
    const [c,g]=cv(1024,2048),uv=lobbyPlates(entries.map(t=>t.name),g),map=tx(c);
    mats.blockNumber=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,
      emissiveIntensity:0,side:T.DoubleSide,roughness:.54});
    night.push([mats.blockNumber,.82]);
    const [hall,ctx]=cv(256,512);
    lobbyLight(ctx);
    mats.lobbyGlass=mats.foyer.clone();
    mats.lobbyGlass.emissive.set(0xfff2de);
    mats.lobbyGlass.emissiveMap=tx(hall);
    mats.lobbyGlass.emissiveIntensity=0;
    night.push([mats.lobbyGlass,.68]);
    diewuDoors(tops,{ground,box,buf,walls:W.walls,numberPlate:gardenPlates({...W,cv,tx})});
    makeDquDoors(tops);
    luyiDoors(tops,{ground,box,buf});
    const qingyi=tops.filter(t=>t.qingyi);
    const [sheet,pen]=cv(2048,2048),plates=qingyiPlates(qingyi,pen);
    const paint=tx(sheet);
    mats.qingyiNumber=new T.MeshStandardMaterial({map:paint,emissiveMap:paint,
      emissive:0xffffff,emissiveIntensity:.13,side:T.DoubleSide,roughness:.47});
    night.push([mats.qingyiNumber,.65,.13]);
    qingluDoors(tops,{ground,box,buf,plates});
    for(const {lobby} of entries){
      if(lobby.mingwang)mingwangLobby(site,lobby,uv);
      else buildLobby(lobby,box,buf,uv,ground);
    }
  }
  for(const t of tops)if(t.lake==='yihu')lakeCanopy(t,box);
  M('sport');schoolGarage({box,buf,ground,lin,walls,cv,tx,mats,night,items:lakeItems,canopyLamps});
  schoolCanopy({ground,box,walls});cliffordSchool(site,sports);M('school');if(!W.D.estatesSchool)estateSchool();
  // Shared builders also run independently in compact mode. Collect their
  // instances here before publishing the full build's list.
  const shared=[],boundary=W.pts(W.D.estate[0]);
  hospital(site,shared);M('hospital');
  northEast(site,shared);M('ne');
  metro(false,shared);
  const start=lakeItems.length;
  lake(undefined,false,lakeItems);
  for(const t of shared)if(inside(boundary,t.x,t.z))lakeItems.push(t);
  // Preserve tree rotations, vehicle paint and model order elsewhere.
  for(let i=start;i<lakeItems.length;i++){
    const t=lakeItems[i];
    if(t.k===4)t.lateModel=true;
    if(t.k<3){
      t.azimuth??=t.x*3.51+t.z;
      if(t.k<2)t.stretch??=(1+.1*Math.sin(t.z*2.31))*(t.growth??1);
      t.c??=[.72,.84,.54];
    }
  }
  M('lake');
  laundryFront({tops,ground,box,buf,cyl,beam,V,lin,mats,items:lakeItems});
  if(!W.D.cultureClub){const f=face(665,-460,0,1,30);f&&sign('阳光会所 SUNSHINE CLUB',f.x,f.top-1.6,f.z,f.ry,20,2,{fg:'#c8501a',glow:1.2})}
  _setState({lakeItems,westItems,estatesPlants,clubPlants,mingjiaTrees,yuxiuTrees,hilltopTrees,equGround,shoreGround,breezeTrees,huoliTrees,mingduTrees,banshanTrees,hupanPlants,kangyiPlants,haiqingPlants,yuePlants,shanPlants,hujingPlants,cquPlants,bquPlants,aquPlants,blocksDquPath,blocksQingyiPath});
  freezeStatic();
}
