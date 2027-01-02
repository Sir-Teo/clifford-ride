// Paths for ambient walkers only. The oval has metric straights and
// circular ends, so neither the gait nor the heading jumps at a bend.
import {schoolDeckHeight} from './school-garage.js';
import {schoolPeople,lessonPeople} from './school-people.js';
const pi=Math.PI;
export function circuit(x,z,straight,r,speed,start,deck=false){
  const bend=pi*r,half=straight+bend;
  return {x,z,straight,r,speed,start,deck,half};
}
export function campusPaths(){
  return [
    // A pair at conversation pace, another walker crossing the plaza.
    circuit(307.65,-152.45,0,4.3,1.03,8),
    circuit(307.65,-152.45,0,5.23,1.03*5.23/4.3,9.55),
    circuit(307.65,-152.45,0,2.46,.93,13),
    // Stay inside the two rows of columns on the long west arcade.
    circuit(274.17,-87.2,64,.65,1.31,32),
    circuit(274.17,-87.2,64,.65,1.31,83),
    circuit(274.17,-87.2,64,.65,1.31,112),
    // Different lanes on the raised track. Keep off the goal nets and
    // leave the main lane in front of the player unobstructed.
    circuit(305.5,-491.5,80,40.05,1.54,96,true),
    circuit(305.5,-491.5,80,41.13,1.4,102,true),
    circuit(305.5,-491.5,80,44.32,1.58,111,true),
    circuit(305.5,-491.5,80,42.19,1.16,205,true),
    circuit(305.5,-491.5,80,41.13,1.4,263,true),
    circuit(305.5,-491.5,80,45.43,1.31,322,true),
    circuit(305.5,-491.5,80,42.19,1.16,370,true)
  ];
}

// Students crossing to 晚自修. They keep to the west walk, the checks on
// 小广场 and the path below the covered arcade. Numbers are invented.
export function eveningPaths(){
  return [
    {...circuit(294.6,-152.45,9,.72,1.24,3),eastWest:true},
    {...circuit(294.6,-152.45,9,.72,1.24,4.1),eastWest:true},
    {...circuit(294.6,-152.45,9,1.5,1.12,16),eastWest:true},
    circuit(301.4,-308.5,24,.8,1.3,2),
    circuit(301.4,-308.5,24,1.45,1.3,3.6),
    circuit(307.2,-308.5,24,.9,1.21,20),
    circuit(274.17,-87.2,64,.65,1.31,98)
  ].map(path=>({...path,evening:true}));
}

// A dance square: along one side, a quick quarter turn, along the next.
function inStep({x,z,square:side,speed},t,out){
  const d=(t*speed)%(4*side),k=Math.floor(d/side),u=d-k*side,turn=Math.min(1,u/(.3*side));
  const across=[0,1,1,0],down=[0,0,1,1],n=(k+1)%4,f=u/side;
  out.x=x+(across[k]+(across[n]-across[k])*f-.5)*side;
  out.z=z+(down[k]+(down[n]-down[k])*f-.5)*side;
  out.h=pi/2*(1-k)+pi/2*(1-turn*turn*(3-2*turn));
  return out;
}

export function positionOnPath(path,t,out){
  if(path.square)return inStep(path,t,out);
  const {x,z,straight,r,half,speed,start}=path;
  const d=(t*speed+start)%(2*half),side=d<half?1:-1;
  const u=d%half,angle=Math.max(0,u-straight)/r;
  const a=-r*Math.cos(angle)*side,b=side*(Math.min(u,straight)-straight*.5+r*Math.sin(angle));
  if(path.eastWest){out.x=x+b;out.z=z-a;out.h=angle+(side<0?pi:0)+pi/2;return out}
  // The boat landing and the pool are turned 45° from the grid.
  out.x=x+(path.diagonal?(a+b)*Math.SQRT1_2:a);
  out.z=z+(path.diagonal?(b-a)*Math.SQRT1_2:b);
  out.h=angle+(side<0?pi:0)+(path.diagonal?pi/4:0);
  return out;
}

export function campusWalkers(ground,colour){
  const deck=schoolDeckHeight(ground);
  const tops=['#f8e6bf','#28787b','#4385af','#f2eee9','#bc5747','#37405a'];
  return campusPaths().concat(schoolPeople(circuit),eveningPaths(),lessonPeople(ground(307.65,-132.36)+.464)).map((path,i)=>({
    chat:path.speed===0,
    path,deck:deck,i:i+201,w:i%2,s:.92+(i*7%9)*.012,
    top:colour(path.evening?i%3?'#f1f0ea':'#33415f':tops[i%tops.length]),bot:colour(path.evening||i%3?'#34425b':'#46454a'),
    hair:colour('#2d2321'),el:0
  }));
}
