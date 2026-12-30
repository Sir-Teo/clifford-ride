// The paved margin joins the arched bridge. The low square posts
// are on its outer side and leave both approaches free.
import {frondBed} from './haiqing-fronds.js';
import {wheelie} from './shan-walk-kit.js';
import {bridgeWalk} from './haiqing-bridge-plan.js';

// The broad stone shoulder reaches both bridge landings. Keep the
// bridge and door-walk height functions above it at their overlaps.
export function bridgeLift(x,z){
  if(x>=-612.93&&x<=-610.81&&z>=228.35&&z<=231.71)return .123;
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
  const plain=buf('plain',-612,225),uv=[[0,0],[0,1],[1,1],[1,0]];
  // The three dark lids sit over pale vertical labels. Keep the
  // small print indistinct as it is in the May 2017 approach.
  for(let i=0;i<3;i++){
    const x=-612.77+i*.623,z=223.08,y=ground(x,z)+.05;
    wheelie({box,ground:()=>y,walls},x,z,'black',1,-Math.PI/2);
    const patch=(l,r,b,t,d,c)=>{
      const q=(a,h)=>[x+a,y+h,z+d];
      plain.quad(q(l,b),q(l,t),q(r,t),q(r,b),[0,0,1],uv,lin(c));
    };
    patch(-.105,.105,.412,.734,.269,'#d2cdbd');
    patch(-.105,.105,.656,.734,.271,'#38614f');
    patch(-.105,.105,.412,.456,.271,'#864641');
  }
  // Join the slab to both the shaded walk and the west bridge return.
  // A deeper continuous skirt closes the old daylight under the paving.
  const rim=[[-612.93,228.35],[-612.93,231.71],[-610.81,231.71],[-610.81,228.35]];
  const foot=([x,z],h)=>[x,ground(x,z)+h,z];
  for(let i=0;i<4;i++){
    const a=rim[i],b=rim[(i+1)%4],n=Math.hypot(a[0]-b[0],a[1]-b[1]);
    plain.quad(foot(a,.123),foot(a,-.08),foot(b,-.08),foot(b,.123),
      [(a[1]-b[1])/n,0,(b[0]-a[0])/n],uv,lin('#897965'));
  }
  for(let i=0;i<4;i++){
    const x=-612.09,z=228.997+i*.773,y=ground(x,z)+.123;
    panel(-612.93,-610.81,i?z-.3865:228.35,i===3?231.71:z+.3865,i%2?'#ddd2bf':'#d6c9b3');
    box('plain',x,y-.044,z,.373,.384,.373,'#b29f84');
    box('plain',x,y+.34,z,.414,.053,.414,'#cabb9e');
    cyl('plain',x,y+.393,z,.155,.069,'#e0d3bc',8,.083);
    walls.push([x-.191,z,x+.191,z]);
  }
  // Only the surface of the grate is visible. Bake its transverse
  // slots into the same material batch as the silver posts.
  const iron=buf('metal',-613.2,225);
  const bar=(z,w,d,h,c)=>{
    const q=(x,v)=>[x,ground(x,v)+h,v];
    const l=-613.2-w/2,r=l+w;
    iron.quad(q(l,z),q(l,z+d),q(r,z+d),q(r,z),[0,1,0],uv,lin(c));
  };
  for(let i=0;i<22;i++){
    const z=223.902+i*.143;
    bar(z-.0715,.178,.143,.115,'#585249');
    for(const d of [-.051,0,.051])bar(z+d-.011,.153,.022,.121,'#2b2e2b');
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
    for(let i=0;i<6;i++)cyl('metal',x,g+.114+i*.113,z,.048,.114,i%2?'#373232':'#edbc3b',8);
    cyl('metal',x,g+.792,z,.047,.022,'#c4c1b9',8,.022);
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
