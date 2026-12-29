// Internal gates along 学院路. No changes to the north checkpoint.
// See docs/college-gates.md for sightlines and clearance allowances.
import {CylinderGeometry} from './lib/three.module.min.js';
import {straightAhead,speed20} from './aqu-corner.js';
import {clippedHedge} from './street-hedge.js';
import {gardenBorder} from './xueyuan-planting.js';
import {gardenGates} from './college-road.js';

const ivory='#f4f1e5',yellow='#efb50d',red='#b73231',green='#2d5747',steel='#a6aeb0',ink='#263235';
const up=[0,1,0],pi=Math.PI;
const row=[.64,.93,.58];

// Only replace the plants on the surveyed driveway and inside the booth.
// Two existing verge trees flank the opening instead of growing in it.
export function gatePlant(t){
  if(t.k!==0&&t.k!==2)return false;
  if(t.x===247.8&&t.z===-315.6){t.z=-319.81;return false}
  if(t.x===247.7&&t.z===-301.6){t.z=-299.4;t.x=250.38;return false}
  if(t.x===232&&t.z===-401.2){t.z=-403.66;return false}
  return t.x>=245&&t.x<=267&&t.z> -316.2&&t.z< -300.85||
    t.x>=227&&t.x<233.8&&t.z>-402&&t.z< -398.1;
}

export function discs(W,x,z,side=1){
  const y=W.ground(x,z);
  W.cyl('metal',x,y-.07,z,.043,2.84,green,9);
  W.solid(x,z,.097,.097);
  for(const [h,d,draw] of [[2.41,.74,straightAhead],[1.69,.65,speed20]]){
    W.put('metal',new CylinderGeometry(d/2,d/2,.05,24),W.at(x+side*.04,y+h,z,side*pi/2,pi/2),steel);
    W.sign('',x+side*.069,y+h,z,side*pi/2,d,d,{draw,streetPlate:true,pixelsPerMetre:181,glow:.09});
  }
}

function cone(W,x,z,c){
  const y=W.ground(x,z)+.139;
  W.box('plain',x,y-.025,z,.365,.064,.36,ink);
  for(let i=0;i<6;i++)W.cyl('plain',x,y+.039+.123*i,z,.176-.023*i,.123,
    i===5?ink:i%2?ivory:c,4,.153-.023*i);
  W.solid(x,z,.36,.36);
}

function sixteen(W){
  const {ground,box,cyl,solid,sign}=W;
  const x=231.56,z=-399.64,y=ground(x,z);
  const panel=(u,h,v,w,H,d,c)=>box('plain',x+u,y+h,z+v,w,H,d,c);
  panel(0,-.25,0,1.628,2.6,1.667,ivory);
  panel(0,.06,0,1.725,.104,1.765,'#c2c0b6');
  panel(0,2.347,0,1.777,.089,1.83,'#d7d4c8');
  W.put('plain',new CylinderGeometry(1.019,1.277,.133,4),W.at(x,y+2.496,z,pi/4),ivory);
  cyl('metal',x,y+2.564,z,.081,.097,red,8);
  for(const k of [-1,1]){
    panel(.818*k,1.041,0,.027,.91,1.13,ink);
    panel(0,1.041,.838*k,1.13,.91,.028,ink);
    panel(.837*k,.973,0,.039,1.05,.055,ivory);
    panel(0,.973,.856*k,.055,1.05,.04,ivory);
    for(const h of [.961,1.945]){
      panel(.84*k,h,0,.058,.051,1.27,'#d5d3cd');
      panel(0,h,.857*k,1.27,.051,.058,'#d5d3cd');
    }
    panel(0,.14,.843*k,1.04,.806,.043,'#e8e6dc');
  }
  // Recessed pair of door panels and the frame below the emergency plate.
  for(const a of [-1,1])panel(.838,1.01,a*.586,.058,.963,.052,'#cccac0');
  for(const h of [.245,.631]){
    panel(.82,h,0,.029,.327,1.14,'#c3c0b6');
    panel(.84,h+.032,0,.021,.274,1.09,'#ebe8db');
  }
  W.ball('metal',x+.875,y+1.133,z-.716,.055,steel);
  solid(x,z,1.73,1.77);
  sign('28',x+.846,y+2.173,z+.408,pi/2,.314,.20,{fg:red,fill:.94,glow:.06,pixelsPerMetre:223});
  sign(['紧急援助','Emergency Aid'],x+.846,y+2.148,z-.19,pi/2,.72,.255,
    {bg:'#e8c482',fg:'#912b22',fill:.77,pixelsPerMetre:266,glow:.06});
  // Umbrella and striped post nestled in the planting behind the booth.
  const a=228.47,b=-400.41,h=ground(a,b);
  cyl('metal',a,h-.07,b,.034,2.497,steel,8);
  cyl('plain',a,h+2.024,b,1.55,.355,'#be949b',10,.156);
  cyl('plain',a,h+1.939,b,1.55,.086,'#a1727a',10);
  cyl('plain',a,h+2.38,b,.664,.109,'#c6969f',10,.101);
  solid(a,b,.08,.08);
  clippedHedge(W,()=>230.68,-404.5,-400.71,2.06,.679,row);
  for(let i=0;i<3;i++)cyl('metal',231.77,y+i*.371,-401.74,.084,.371,i===1?ivory:red,8);
  // Inbound arm up, outward arm lowered towards the southern traffic cone.
  const u=232.42,Z=-398.02,H=ground(u,Z)+.13;
  box('metal',u,H-.105,Z,.37,1.214,.402,yellow);
  box('metal',u,H+1.104,Z,.31,.07,.337,yellow);
  solid(u,Z,.37,.402);
  for(let i=0;i<10;i++){
    const v=Z+i*.04;
    box('metal',u-.19,H+.814+i*.399,v,.083,.402,.096,ivory,0,.1);
    box('metal',u-.146,H+.92+i*.399,v,.011,.176,.083,red,0,.1);
  }
  const v=-391.29,g=ground(u,v);
  cyl('metal',u,g-.063,v,.09,1.122,red,8);
  for(let i=0;i<8;i++)
    box('metal',u,g+.96,v-.16-.32*i,.088,.102,.32,i%2?ivory:red);
  cyl('metal',u,g+.095,v-2.51,.027,.875,ink,7);
  solid(u,v-1.25,.155,2.68);
  cone(W,232.88,-393.74,'#172844');
  discs(W,217.96,-399.06);
}

// The former through line is a continuous hedge and green wire fence.
export function wireHedge(W,x,Z,end){
  const {ground,cyl,beam,V,solid,buf}=W;
  const count=Math.round((end-Z)/2),span=(end-Z)/count;
  const c=W.lin('#53785c'),B=buf(W.mats?.clubMesh?'clubMesh':'rail',x,Z);
  gardenBorder(W,x,Z,end);
  for(let i=0;i<=count;i++){
    const z=Z+span*i,y=ground(x,z),h=ground(x,z+span);
    cyl('metal',x,y-.11,z,.043,2.14,green,7);
    if(i===count)break;
    beam('metal',V(x,y+1.95,z),V(x,h+1.95,z+span),.04,.053,green);
    B.quad([x,y+.4,z],[x,h+.4,z+span],[x,h+1.95,z+span],[x,y+1.95,z],[1,0,0],
      [[0,0],[7,0],[7,5.4],[0,5.4]],c);
  }
  solid(Math.round((x+.27)*100)/100,(Z+end)/2,1.397,end-Z);
}
function gardenFence(W){
  const {ground,sign,box,cyl}=W;
  wireHedge(W,231.52,-321.2,-289.2);
  discs(W,217.88,-308.51);
  const X=232.18,z=-318.69,y=ground(X,z);
  cyl('metal',X,y-.03,z,.059,3.15,green,9);
  box('metal',X+.761,y+2.998,z,1.582,.069,.072,green);
  for(const d of [.273,1.292])cyl('metal',X+d,y+2.809,z,.019,.21,green,7);
  box('metal',X+.78,y+1.85,z,1.31,.98,.057,green);
  sign(['学校路段','车辆慢行'],X+.78,y+2.341,z+.032,0,1.27,.939,
    {bg:'#293a5b',fg:ivory,fill:.64,pixelsPerMetre:126,glow:.09});
}

// Draw the yellow grid clipped to the concrete, not the raised pavement.
function schoolDrive(W){
  const {ground,buf,lin}=W,y=(x,z)=>ground(x,z)+.148;
  const B=buf('pave',249,-308),C=buf('plain',249,-308);
  const p=(x,z)=>[x,y(x,z),z],cream=lin('#dfdbcf'),ochre=lin('#e4b04b');
  for(let i=0;i<22;i++)for(let j=0;j<10;j++){
    const a=245.16+i,b=Math.min(a+1,267),c=-315+1.25*j,d=c+1.25;
    B.quad(p(a,c),p(a,d),p(b,d),p(b,c),up,[[a,c],[a,d],[b,d],[b,c]].map(([x,z])=>[x*.37,z*.37]),cream);
  }
  for(const k of [-1,1])for(let j=-9;j<=9;j++){
    const Z=-308.75+j*1.3;
    const lo=Math.max(245.74,249.3+k*(-308.75-Z)-5.93);
    const hi=Math.min(252.86,249.3+k*(-308.75-Z)+5.93);
    const q=(x,t)=>{const z=Z+k*(x-249.3)+t;return [x,y(x,z)+.019,z]};
    for(let x=lo;x<hi;x+=.78){
      const b=Math.min(hi,x+.78);
      C.quad(q(x,-.05),q(x,.05),q(b,.05),q(b,-.05),up,[[0,0],[0,1],[1,1],[1,0]],ochre);
    }
  }
}

function schoolGate(W){
  const {box,cyl,beam,V,solid,ground}=W;
  const x=253.2,Z=-314.75,y=z=>ground(x,z)+.154;
  W.fence([[250.5,-321],[250.5,-315],[x,-315]]);
  W.fence([[250.5,-296],[250.5,-302.27],[x,-302.27]]);
  // Gate 5 is the advertised pedestrian entrance on Open Day. Fold
  // the same wheeled leaves to the north of the walk and park the motor.
  const pitch=.168,count=24;
  for(let i=0;i<=count;i++){
    const z=Z+i*pitch,h=y(z);
    cyl('metal',x,h+.12,z,.022,1.709,steel,6);
    cyl('metal',x,h+.007,z,.065,.129,ink,6);
    if(i===count)continue;
    const d=z+pitch,b=y(d);
    beam('metal',V(x,h+1.797,z),V(x,b+1.797,d),.097,.064,steel);
    for(const j of [0,1])beam('metal',V(x,h+.216+1.49*j,z),V(x,b+1.706-1.49*j,d),.033,.038,steel);
  }
  const c=Z+count*pitch+.408;
  box('metal',x,y(c),c,.416,1.762,.816,steel);
  for(let i=0;i<7;i++)box('plain',x-.214,y(c)+.148+.117*i,c,.014,.032,.618,'#626b70');
  box('plain',x-.215,y(c)+1.07,c,.014,.469,.63,'#d9d7c6');
  W.sign('5号门',x-.224,y(c)+1.302,c,-pi/2,.573,.285,
    {fg:'#153d62',fill:.93,glow:.05,pixelsPerMetre:245});
  const span=count*pitch+.816;
  solid(x,Z+span/2,.438,span);
  // Temporary event board alongside the wicket, outside the drive line.
  const a5=x-.72,z5=Z+11.04,h5=y(z5);
  box('metal',a5,h5,z5,.54,.072,1.16,ink);
  for(const k of [-1,1])box('metal',a5,h5+.07,z5+k*.43,.044,1.96,.043,steel);
  box('plain',a5,h5+.343,z5,.091,1.69,1.205,'#163766');
  for(const k of [-1,1]){
    W.sign(['5号门','GATE  5'],a5+k*.048,h5+1.534,z5,k*pi/2,1.07,.763,
      {fg:ivory,fill:.87,glow:.08,pixelsPerMetre:214});
    W.sign(['校园开放日','OPEN  DAY'],a5+k*.048,h5+.818,z5,k*pi/2,1.084,.45,
      {fg:'#ffda78',fill:.93,glow:.08,pixelsPerMetre:222});
  }
  solid(a5,z5,.54,1.2);
  for(const z of [Z-.25,Z+11.04,-302.27]){
    const h=y(z);
    box('plain',x,h-.28,z,.506,2.31,.442,ivory);
    box('plain',x,h+1.99,z,.625,.122,.55,'#cecdbf');
    W.ball('white',x,h+2.266,z,.169,ivory);
    solid(x,z,.51,.46);
  }
  for(let i=0;i<5;i++)cone(W,245.72,-314.5+2.81*i,red);
  const a=248.68,b=-301.67,h=ground(a,b);
  box('plain',a,h-.03,b,.532,.907,.544,ink);
  box('plain',a,h+.871,b,.596,.12,.593,'#40514a');
  solid(a,b,.587,.587);
}

export function collegeGates(W){
  if(!gardenGates(W.roads))return false;
  sixteen(W);
  gardenFence(W);
  schoolDrive(W);
  schoolGate(W);
  return true;
}
