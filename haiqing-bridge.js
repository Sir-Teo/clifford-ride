// The paved margin joins the arched bridge. The low scalloped posts
// are on its outer side and leave both approaches free.
import {frondBed} from './haiqing-fronds.js';
import {wheelie} from './shan-walk-kit.js';
import {bridgeWalk} from './haiqing-bridge-plan.js';

// The broad stone shoulder reaches both bridge landings. Keep the
// bridge and door-walk height functions above it at their overlaps.
export function bridgeLift(x,z){
  if(x< -614.03||x> -518.08||z<221.78||z>229.43)return 0;
  for(let i=3;i<bridgeWalk.length;i++){
    const [X,Z]=bridgeWalk[i];
    if(x>X)continue;
    const [l,a]=bridgeWalk[i-1],m=(Z-a)/(X-l);
    const t=(z-a-m*(x-l))/Math.hypot(1,m);
    const left=x>=-610.97&&x< -602.1?-4.19:-2.026;
    return t<left||t>2.96?0:.106;
  }
  return 0;
}

function margins({ground,buf,lin,box,cyl,walls}){
  const strip=buf('kerb',-612,224);
  function panel(x,X,z,Z,colour){
    const q=(u,v)=>[u,ground(u,v)+.123,v];
    const p=[q(x,z),q(x,Z),q(X,Z),q(X,z)];
    strip.quad(...p,[0,1,0],p.map(([x,,z])=>[x*.72,z*.72]),lin(colour));
  }
  panel(-613.17,-610.32,221.89,223.97,'#b7aa98');
  for(const [i,key] of ['blue','black','blue'].entries())
    wheelie({box,ground:(x,z)=>ground(x,z)+.05,walls},-612.77+i*.623,223.08,key,1,-Math.PI/2);
  for(let i=0;i<4;i++){
    const x=-612.09,z=228.997+i*.773,y=ground(x,z)+.123;
    panel(-612.93,-610.88,z-.3865,z+.3865,'#ddd2bf');
    cyl('plain',x,y-.068,z,.233,.349,'#b19c83',8,.147);
    cyl('plain',x,y+.272,z,.148,.11,'#cec2ab',8,.236);
    cyl('plain',x,y+.371,z,.236,.061,'#e0d3bc',8,.21);
    walls.push([x-.191,z,x+.191,z]);
  }
  // A shallow transverse grate below the outer silver posts.
  for(let i=0;i<22;i++){
    const x=-613.2,z=223.902+i*.143,g=ground(x,z)+.115;
    box('metal',x,g-.072,z,.178,.072,.146,'#585249');
    for(const d of [-.051,0,.051])
      box('metal',x,g,z+d,.153,.006,.022,'#2b2e2b');
  }
}

// The aerial shows two lines of canopy above the path, with a break
// at the bridge. Individual centres are fitted between the gate walks.
const grove=[
  [-606.17,220.96,1.149],[-597.83,221.29,1.12],
  [-589.42,221.22,1.24],[-582.53,221.09,1.19],[-572.5,221.45,1.22],
  [-565.87,221.36,1.29],[-557.51,221.02,1.21],[-547.59,221.21,1.16],
  [-539.32,221.22,1.24],[-534.60,221.57,1.14],[-520.93,221.42,.978],
  [-596.39,231.75,1.29],[-592.12,232.03,1.08],[-582.1,231.57,1.24],
  [-573.83,231.98,1.19],[-567.62,231.7,1.08],[-562.54,231.63,1.18],
  [-554.29,231.7,1.22],[-546.91,231.35,1.15]
];

export function bridgeMouth(env){
  if(!env.D.bridgeWalk)return [];
  const {buf,rng,ground,cyl,walls}=env;
  margins(env);
  for(const [x,z] of [[-613.44,223.84],[-613.37,227.07]]){
    const g=ground(x,z)+.095;
    cyl('metal',x,g-.146,z,.043,1.057,'#b8b8b2',12);
    cyl('metal',x,g,z,.079,.046,'#76726d',12,.048);
    cyl('metal',x,g+.91,z,.045,.026,'#e2e0d8',12,.029);
    walls.push([x-.043,z,x+.043,z]);
  }
  // Temporary black-and-yellow markers toward the road.
  for(const [x,z] of [[-618.16,223.55],[-618.12,227.11]]){
    const g=ground(x,z);
    cyl('plain',x,g-.09,z,.164,.218,'#615947',10,.116);
    for(let i=0;i<6;i++)cyl('metal',x,g+.114+i*.113,z,.048,.114,i%2?'#373232':'#edbc3b',10);
    walls.push([x-.116,z,x+.116,z]);
  }
  const r=rng(4641011),bed=frondBed(buf('dquFoliage',-607,228),ground,r);
  for(const [x,z] of [[-604.85,230.44],[-603.89,230.1],[-606.64,230.29],
    [-612.06,219.86],[-610.01,219.83],[-608.77,220.28],[-607.64,220.07]])
    bed(x,z,.54+.42*r(),.736);
  const scooters=[[-609.53,.32,[.38,.374,.368]],[-608.41,.22,[.124,.137,.159]],
    [-607.43,.045,[.107,.092,.099]],[-606.4,.18,[.349,.379,.423]],[-605.39,.14,[.083,.094,.098]]]
    .map(([x,s,c])=>({k:5,x,z:222.88,s,c}));
  const trees=grove.map(([x,z,s],i)=>({x,z,k:0,s,azimuth:x*2.23,stretch:1.13,
    crown:i%4===2?1:0,c:[.78+.08*Math.sin(i),.88,.63]}));
  return scooters.concat(trees);
}
