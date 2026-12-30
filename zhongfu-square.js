// The northern car park lies between the service lane of 钟屏岔道 and
// the two main shop fronts. Preserve the drive between the parked row
// and the entrance. Heights follow the grade with both graphics settings.
import {parkingShade} from './garden-concrete.js';

const minX=-613.8,maxX=-547.0;
const roadEdge=x=>x< -596?-751.5-(x+596)*.69:
  x< -573?-762.77-(x+573)*.49:-762.77-(x+573)*.437;
export const onZhongfu=(x,z)=>x>=minX&&x<=maxX&&z<=-722.5&&z>=roadEdge(x);
// Stop at the delivery aisle. The shop walk and optician passage are
// pedestrian space. Keep the painted eastern return and west turn open.
export const squareDrive=(x,z)=>x>=minX&&x<=maxX&&z<=-730.5&&
  z>=roadEdge(x)-5.6&&(z>=-739.48||z<=-752.2||x< -588||x> -551.62);
export function squareLift(x,z){
  if(onZhongfu(x,z))return .089;
  if(x> -547.15&&x<=-537&&z> -733.85&&z< -722.56)return .089;
  return 0;
}
const ochre=[.93,.619,.161];
function parking(W,items){
  const lines=W.buf('white',-576,-741),bays=[],step=2.764;
  const line=(l,r,a,b,c=ochre)=>{
    const p=(x,z)=>[x,W.ground(x,z)+.105,z];
    const q=[p(l,a),p(l,b),p(r,b),p(r,a)];
    lines.quad(...q,[0,1,0],q.map(([x,y,z])=>[x*.42,z*.42]),c);
  };
  for(const [b,n] of [[-739.48,13],[-746.79,11]]){
    const a=b-5.41;
    for(let i=0;i<n;i++){
      const x=-553.01-i*step,l=x-step/2,r=x+step/2;
      for(let j=0;j<3;j++)line(l,l+.078,a+j*1.804,a+(j+1)*1.804);
      line(l,r,b-.089,b);line(l,r,a,a+.083);
      if(i===0)for(let j=0;j<3;j++)line(r-.078,r,a+j*1.804,a+(j+1)*1.804);
      if(i===9||i===4&&n===11||i===2&&n===13)continue;
      const car={x:x+.082*Math.cos(i),z:b-2.67+.133*Math.cos(3*i+n),k:4,
        s:(n===11?0:Math.PI)+.041*Math.sin(i+n),parkModel:[1,3,2,4,0,3,5,2][(i+n)%8]};
      items.push(car);bays.push(car);
    }
  }
  // Thin yellow line sweeping round from the high road into the aisle.
  for(let i=0;i<16;i++)line(-548.14,-548.044,-769+i*1.798,-769+(i+1)*1.798);
  const turn=(i,d)=>{
    const a=i*Math.PI/40,r=3.895+d;
    const x=-552.03+r*Math.cos(a),z=-740.232+r*Math.sin(a);
    return [x,W.ground(x,z)+.105,z];
  };
  for(let i=0;i<20;i++){
    const q=[turn(i,0),turn(i+1,0),turn(i+1,.096),turn(i,.096)];
    lines.quad(...q,[0,1,0],q.map(([x,y,z])=>[x*.42,z*.42]),ochre);
  }
  for(let i=0;i<9;i++)line(-552.03-1.47*(i+1),-552.03-1.47*i,-736.337,-736.24);
  for(let i=0;i<4;i++){
    const x=-558.43-8.4*i,z=-745.85,y=W.ground(x,z);
    W.box('kerb',x,y-.11,z,1.89,.413,1.42,'#b5ad9c');
    W.box('hedge',x,y+.303,z,1.65,.317,1.25,[.58,.72,.41]);
    W.solid(x,z,1.89,1.42);
    items.push({x,z,k:1,s:1.024+.044*i,stretch:1.238,lift:.323});
  }
  return parkingShade(bays);
}

export function square(W,items){
  const shade=parking(W,items),floor=W.buf('pave',-571,-739);
  // Concentrate the vertices beneath the parked row. Keep the outer
  // bays and the open driving surface on a coarser grid.
  const axis=(...runs)=>{
    const p=[runs[0]];
    for(const [b,size] of runs.slice(1)){
      const a=p.at(-1),count=Math.ceil((b-a)/size);
      for(let j=1;j<=count;j++)p.push(a+(b-a)*j/count);
    }
    return p;
  };
  const X=axis(minX,[-589.3,1.37],[-551.4,.486],[maxX,1.12]);
  const Z=axis(-774,[-752,1.464],[-739.5,.593],[-730.3,1.142],[-722.5,.938]);
  for(let i=1;i<X.length;i++){
    const [l,r]=[X[i-1],X[i]];
    const offset=roadEdge((l+r)/2);
    const row=Z.filter(z=>z>offset+1.27);
    const point=(x,z)=>[x,W.ground(x,z)+.089,z];
    let a=point(l,roadEdge(l)),b=point(r,roadEdge(r));
    for(const z of row){
      const A=point(l,z),B=point(r,z),q=[a,A,B,b];
      const tint=z> -730.3?[.667,.694,.78]:[.249,.271,.319];
      floor.quad(...q,[0,1,0],q.map(([x,y,z])=>[x*.47,z*.47]),tint,undefined,
        q.map(([x,y,z])=>shade(x,z)));
      a=A;b=B;
    }
  }
  for(let i=0;i<8;i++)for(let j=0;j<10;j++){
    const p=(u,v)=>{const x=maxX+u*1.25,z=-733.85+1.129*v;return [x,W.ground(x,z)+.089,z]};
    const q=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];
    floor.quad(...q,[0,1,0],q.map(([x,y,z])=>[x*.47,z*.47]),[.73,.55,.51]);
  }
  // Polished stone balls beside the turn outside the optician. Widen one
  // gap to allow a bicycle through without clipping the parked scooters.
  for(const x of [-558.2,-557.04,-555.88,-552.82,-551.66]){
    const z=-736.31,y=W.ground(x,z)+.089;
    W.cyl('kerb',x,y-.06,z,.271,.137,'#b8ae9d',10);
    for(let i=0;i<6;i++){
      const angle=i*Math.PI/6,a=-Math.cos(angle),b=-Math.cos(angle+Math.PI/6);
      W.cyl('metal',x,y+.296+.257*a,z,.257*Math.sin(angle),.257*(b-a),'#928e7e',12,
        .257*Math.sin(angle+Math.PI/6));
    }
    W.cyl('metal',x,y+.267,z,.262,.064,'#f8c042',10);
    W.solid(x,z,.49,.49);
  }
  for(let i=0;i<5;i++){
    const x=-610.95+i*1.961,z=-733.9-.22*i,y=W.ground(x,z);
    W.box('plain',x,y+.025,z,1.769,.34,.655,'#ba3d29',.111);
    W.box('plain',x,y+.366,z,1.633,.44,.318,'#c6402f',.111);
    for(const u of [-.46,0,.46])W.box('white',x+u,y+.493,z-.169-.11*u,.181,.14,.035,'#dfb0a4',.111);
    W.solid(x,z,1.764,.66,.111);
  }
  for(const [x,z,n,s] of [[-560.13,-728.35,7,3.18],[-602.54,-728.79,6,3.23],[-548.572,-745.21,4,1.59]]){
    for(let i=0;i<n;i++)items.push({x:x-i*Math.cos(s)*.969,z:z+i*Math.sin(s)*.969,
      k:5,s:s+.14*Math.sin(17*i)});
  }
}
