// Only the two short western lengths where the 4.6 m road cuts through
// fixed wall footprints. Keep the exact line at the cross streets. These
// are clearance estimates, not measured bends. See docs/kangyi-ends.md.
import {louvredEnd} from './diewu-site.js';

const bends=[[608.5,0],[610,.17],[614.5,1.13],[616.6,1.29],
  [630.1,1.21],[633.5,1.12],[646,.085],[649.2,0],
  [730.6,0],[731.7,.154],[734.85,1.11],[736.1,1.265],
  [752.2,1.174],[755,1.08],[768,.093],[771.3,0]];
// The western ends of 481–497 are T junctions. Four already coincide
// with bend stations to the nearest decimetre. Preserve those tangents.
// Project onto 绿怡南路. A bend even 10 cm off that axis separates
// the existing brick radius from the north kerb at 福怡路.
export const westernMouth=[-456.3,90.2-20.6*.73/141.9];
const branches=[[-456,143.2],[-455.8,184.7],[-455.5,228.4],[-455.3,272.2],
  [-455,315.9],[-454.7,359.6],[-454.5,402.6],[-454.3,442.3],
  [-454,482.2],[-453.8,526],[-453.5,567.8],[-452.8,689.9],[-452.1,812]];
export function westernLane(p){
  if(p.join()!=='-456.3,90.2,-451.9,849.8')return p;
  const [[a,b],[c,d]]=p;
  return [westernMouth.slice(),...branches.map(p=>p.slice()),...bends.map(([z,s])=>[a+(c-a)*(z-b)/(d-b)-s,z]),p[1]].sort((a,b)=>a[1]-b[1]);
}

// Open the narrow footways at both ends. The western hedge follows
// the corrected kerb, with the large trees between hedge and rail.
const shrubs=[
  [-4410,6124,-4422,6142],[-4392,6124,-4378,6147],
  [-1770,6512,-1752,6538]
];
export function endVerge(D){
  if(D.kangyiEnds||louvredEnd(D.buildings?.[966])!==966||louvredEnd(D.buildings?.[993])!==993||
    D.buildings?.[1009]?.[4].join()!=='-4279,7515,-4280,7469,-4315,7470,-4315,7449,-4334,7449,-4335,7426,-4316,7425,-4316,7404,-4281,7404,-4282,7358,-4507,7361,-4506,7407,-4472,7406,-4471,7427,-4452,7427,-4452,7450,-4471,7451,-4471,7472,-4506,7472,-4505,7518'||
    D.roads[498]?.join()!=='7,4.6,0,0,,-4563,902,-4519,8498'||
    D.roads[489]?.join()!=='7,5,0,0,,-4533,6085,-1719,6066'||
    D.roads[490]?.join()!=='7,4.9,0,0,康怡三街,-4531,6492,-1513,6471')return D;
  let n=0;
  const items=D.items.map(t=>{
    const [x,z,k]=t;
    if(k>2||z<6085||z>7713)return t;
    if(k===2){
      const q=shrubs.find(a=>x===a[0]&&z===a[1]);
      if(q){n++;return [...q.slice(2),...t.slice(2)];}
    }
    if(!(x<=-4560&&x>=-4571&&(z>=6090&&z<=6458||z>=7310&&z<=7670)))return t;
    const i=bends.findIndex(([b])=>b>=z/10);
    const [a,u]=bends[i-1],[b,v]=bends[i];
    const shift=u+(v-u)*(z/10-a)/(b-a);
    return [x-Math.round(10*shift),...t.slice(1)];
  });
  return n===shrubs.length?{...D,items,kangyiEnds:true}:D;
}

export function endOpening(i,x,z){
  return i===489?Math.abs(x+439.79)<1.34&&z>610.41&&z<611.62:
    i===490&&Math.abs(x+177.19)<1.34&&z>649.34&&z<650.63;
}

// The western rail is on the avenue side of the drive. The eastern run
// is closer to the wall. Leave the street mouths clear on both sides.
export function endRail({box,walls,ground},id){
  const west=id===966,x=west?-459.22:-168.94,z0=west?613.85:652.42;
  const step=west?3.25:3.05;
  const dark='#3d4543',pale='#ecebe0';
  for(let i=0;i<=6;i++){
    const z=z0+i*step,g=ground(x,z);
    box('plain',x,g-.159,z,.278,1.944,.278,pale);
    box('plain',x,g+1.742,z,.346,.126,.346,'#c6c3b5');
    box('metal',x,g+1.868,z,.307,.073,.307,dark);
    if(!i)continue;
    const a=z-step,h=ground(x,a),slope=(g-h)/step,tilt=-Math.atan(slope);
    const middle=(g+h)/2;
    for(const y of [.156,1.36,1.477])box('metal',x,middle+y,(a+z)/2,.065,.061,(step-.253)*Math.hypot(1,slope),dark,0,tilt);
    if(!west)for(let k=0;k<3;k++){
      const u=x+.51,v=a+(k+.5)*step/3;
      box('hedge',u,ground(u,v)-.126,v,.67,.861,step/3+.018,'#496437');
    }
    for(let j=1;j<17;j++){
      const d=.109+(step-.218)*j/17;
      box('metal',x,h+d*slope+.103,a+d,.024,1.494,.024,dark);
    }
  }
  walls.push([x,z0,x,z0+6*step]);
}
