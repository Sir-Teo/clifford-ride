// Paired tracks west of 457 by row D. See docs/haiqing-twin.md.
import {twinLine} from './haiqing-twin-plan.js';
import {gardenOval} from './haiqing-orchard.js';
import {streetlamp} from './haiqing-channel.js';
import {frondBed} from './haiqing-fronds.js';
import {wheelie} from './shan-walk-kit.js';

// Continue the walking plane out over the grass shoulders and under the
// parked scooters. The four southern entrances have their own levels.
export function twinLift(x,z){
  if(x< -896||x> -794||z<227.8||z>235)return 0;
  for(let j=2;j<twinLine.length;j++){
    const [a,b]=twinLine[j-1],[u,v]=twinLine[j];
    if(x<u)continue;
    const k=(b-v)/(a-u),t=(z-b-(x-a)*k)/Math.hypot(1,k);
    if(t>2.026||t<(x<=-805&&x>=-814?-4.19:-2.026))return 0;
    return .106;
  }
  return 0;
}

function controls({ground,box,cyl,walls}){
  // The dark bollard and frame sit clear of the outer edge of the
  // wheels. There is no evidence of a cord across this entrance.
  const x=-799.63,z=230.03,g=ground(x,z);
  cyl('metal',x,g+.072,z,.046,.883,'#8c877c',9);
  cyl('metal',x,g+.95,z,.054,.031,'#b7ada0',9);
  walls.push([x,z-.048,x,z+.048]);
  const X=-795.43,Z=229.78,y=ground(X,Z)+.108;
  box('plain',X,y-.023,Z,.335,.064,.335,'#22232a');
  for(let j=0;j<5;j++)
    cyl('plain',X,y+.041+.123*j,Z,.151-.022*j,.123,j%2?'#f1ede0':'#1d3156',9,.129-.022*j);
  walls.push([X,Z-.153,X,Z+.153]);
  const a=-794.5,b=233.51,h=ground(a,b)+.063;
  for(let j=0;j<4;j++)
    box('plain',a,h+.105*j,b,.288,.105,.258,j%2?'#e5b343':'#2d2e30');
  walls.push([a,b-.131,a,b+.131]);
}

export function twinGarden(W){
  const {ground,box,buf,walls,cyl,rng}=W;
  controls(W);
  gardenOval(W,-800.83,234.27);
  for(const x of [-800.31,-800.95]){
    const z=233.415+(-800.31-x)*.23;
    box('pave',x,ground(x,z)-.062,z,.665,.174,.634,'#c8bfac');
    wheelie({...W,ground:(u,v)=>ground(u,v)+.11},x,z,'black',1,.23);
  }
  streetlamp(W,-801.61,229.29);
  const g=ground(-801.57,234.58);
  cyl('metal',-801.57,g-.027,234.58,.044,.994,'#807d74',9);
  box('metal',-801.57,g+.752,234.58,.05,.344,.402,'#757568');
  box('white',-801.54,g+.8,234.58,.012,.254,.351,'#c5c8c4');
  walls.push([-801.57,234.38,-801.57,234.78]);
  // Low reflective bollard on the inside of the stone verge.
  cyl('plain',-805.61,ground(-805.61,235.36),235.36,.082,.58,'#ecebdd',8);
  cyl('metal',-805.61,ground(-805.61,235.36)+.58,235.36,.081,.118,'#393934',8);
  walls.push([-805.61,235.28,-805.61,235.44]);
  const r=rng(472943),frond=frondBed(buf('dquFoliage',-804,235),ground,r);
  for(const [x,z] of [[-802.52,234.96],[-803.56,235.09],[-804.67,235.41],
    [-802.91,228.69],[-804.18,228.27],[-805.52,227.54],[-807.2,227.1]])
    frond(x,z,.65+r()*.29,.8);
  return [
    [-805.96,.42,[.914,.624,.079]],[-807.18,.28,[.089,.094,.101]],
    [-808.4,.36,[.477,.48,.449]],[-809.56,.16,[.107,.114,.102]],
    [-810.65,.31,[.338,.072,.067]],[-811.76,.235,[.176,.158,.148]]
  ].map(([x,s,c])=>({x,z:229.34+.0066*(x+806),k:5,s,c}));
}
