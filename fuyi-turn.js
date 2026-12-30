// Northeast corner of 福怡路 × 绿怡南路 inside 青怡居. Both arcs end
// at existing full-resolution paving vertices. See docs/fuyi-turn.md.
import {yueFringe} from './yue-banks.js';

export const northZebra=762.9;
export const northTurn=r=>r?.i===224&&r.w===9.4&&r.n==='福怡路'&&r.one===1&&
  r.p[4]?.join()==='-476.9,90.2'&&r.p[5]?.join()==='-477.5,-129.7';
const cx=-468.729,cz=80.814,rx=3.506,rz=4.354;
const start224=758.775,start6=244.162;
export const turnCut=(id,x,z,g)=>g<.8&&(id===224&&x> -473&&z>81&&z<86||
  id===6&&z<86&&z>82&&x> -473&&x< -468.85);

// Reuse the same cut and tangent for the low-detail path and its kerb.
// The coarse 3 m interval would otherwise end part-way around the bend.
export function turnStations(r,list){
  const d=r.i===6?start6:r.i===224?start224:null;
  if(!d||d<=list[0]||d>=list.at(-1))return list;
  return [...list,d].sort((a,b)=>a-b);
}
export function turnLevel(i,d,o){
  if(i===6&&o<0&&d>=241&&d<246)return d<start6?.046:.26;
  if(i===224&&o>0&&d>=754&&d<760)return d<start224?.046:.26;
}

export function turnLift(x,z){
  if(x>cx||x<cx-rx||z<cz||z>cz+rz)return 0;
  const a=cx-x,b=z-cz;
  if(Math.hypot(a/rx,b/rz)>=1)return .15;
  return Math.hypot(a/(rx-2.1),b/(rz-2.1))>=1?.26:0;
}

// Follow the stone lip with the inset band of brick, then close the
// wedge of concrete between the old square corner and the new kerb.
export function turnPaving({ground,buf,lin}){
  const steps=18,up=[0,1,0],kerb=lin('#bfbab1'),red=lin('#b19580'),yellow=lin('#deac45');
  const p=(t,o,h)=>{
    const a=t*Math.PI/2,x=cx-(rx-o)*Math.cos(a),z=cz+(rz-o)*Math.sin(a);
    return [x,ground(x,z)+h,z];
  };
  const quad=(m,q,col,n=up)=>buf(m,cx,cz).quad(...q,n,q.map(([x,,z])=>[x*.42,z*.42]),col);
  const line=(a,b,w)=>{
    const [x,,z]=a,[X,,Z]=b,n=w/(2*Math.hypot(X-x,Z-z)),u=n*(X-x),v=n*(Z-z);
    const q=(x,z)=>[x,ground(x,z)+.165,z];
    quad('kerb',[q(x-v,z+u),q(X-v,Z+u),q(X+v,Z-u),q(x+v,z-u)],yellow);
  };
  for(let i=0;i<steps;i++){
    const a=i/steps,b=(i+1)/steps,m=(a+b)*Math.PI/4;
    const face=[-Math.cos(m),0,Math.sin(m)];
    quad('kerb',[p(a,-.01,.065),p(b,-.01,.065),p(b,-.01,.27),p(a,-.01,.27)],kerb,face);
    for(const [l,r,h] of [[-.01,.17,.27],[.17,1.2,.26],[1.2,2.1,.26]]){
      quad(l<0?'kerb':'pave',[p(a,l,h),p(b,l,h),p(b,r,h),p(a,r,h)],l<0?kerb:red);
    }
    quad('pave',[p(a,2.1,.26),p(b,2.1,.26),p(b,2.1,-.03),p(a,2.1,-.03)],red,face.map(v=>-v));
    const edge=t=>{
      const [x,,z]=p(t,0,0),k=1/Math.max((cx-x)/rx,(z-cz)/rz);
      const X=cx+(x-cx)*k,Z=cz+(z-cz)*k;
      return [X,ground(X,Z)+.148,Z];
    };
    quad('lane',[edge(a),edge(b),p(b,0,.15),p(a,0,.15)],lin('#c7c4bb'));
    line(p(a,-.78,0),p(b,-.78,0),.075);
    if(i%2===0)line(p(a,-.75,0),p(b,-.045,0),.084);
  }
}

// Two portable posts by the bus, a third against the driveway. The
// eastern of the pair leans over its foot in both street views.
export const stripedPosts=[[-472.99,81.57,0],[-472.92,79.94,.279],[-463.06,85.54,0]];
export function turnFurniture(W){
  const {ground,box,V,beam,solid,cyl}=W,ink='#262829',gold='#e6b83e';
  for(const [x,z,lean] of stripedPosts){
    const y=ground(x,z)+.149,p=h=>V(x+h*lean,y+.086+h,z-h*lean*.72);
    box('metal',x,y,z,.286,.093,.286,ink);
    // Gold wraps both faces of the foot. Four bands start yellow at
    // the base and finish with the shorter black cap in the east view.
    box('metal',x,y+.003,z,.081,.094,.29,gold);
    box('metal',x,y+.002,z,.29,.093,.081,gold);
    for(let i=0;i<4;i++)beam('metal',p(i*.19),p(i===3?.725:(i+1)*.19),.079,.079,i%2?ink:gold);
    solid(x,z,.286,.286);
  }
  // Slender light standard behind the clipped outside hedge.
  const x=-468.37,z=81.23,y=ground(x,z);
  cyl('metal',x,y-.06,z,.103,7.5,'#92968e',10,.068);
  beam('metal',V(x,y+7.34,z),V(x-.982,y+7.86,z+.489),.078,.078,'#abb0a7');
  box('metal',x-1.166,y+7.807,z+.561,.636,.142,.248,'#83867e',.467);
  box('white',x-1.166,y+7.782,z+.561,.568,.039,.211,'#e4e0cd',.467);
  solid(x,z,.206,.206);
  for(let i=0;i<9;i++){
    const a=1.49*i/8;
    yueFringe(W,cx-1.02*Math.cos(a),cz+1.77*Math.sin(a),i+27,.61,.637);
  }
}

// Three parallel cars on the northbound shoulder. The 2020s aerials
// disagree about occupancy, and the edge under the trees is approximate.
export function parkingStep(d){
  return d<=777||d>=807?0:1.46*Math.min(1,(d-777)/3,(807-d)/6);
}

export function turnParking(D){
  if(!D.qiWest||D.qiWest.parallel)return D;
  const parallel=[];
  const items=D.items.map(t=>{
    const [x,z,k,a]=t;
    if(z<330||z>627||x< -4740||x> -4680)return t;
    if(k===4&&x===-4733&&[428,490,552].includes(z)){
      const row=[-4720,z,k,a];
      parallel.push(row);
      return row;
    }
    if(k===0&&x===-4698)return [-4680,z,k,a];
    if(k===2)return [-4671,z,k,a];
    return t;
  });
  return parallel.length===3?{...D,items,qiWest:{...D.qiWest,parallel}}:D;
}

const axis=z=>-476.9+(z-90.2)*.6/219.9;
export function parallelLift(x,z){
  if(z<32.5||z>62.7||x< -472.48||x> -470.7)return 0;
  const t=x-axis(z);
  return t>=4.69&&t<=4.7+parkingStep(749.4+90.2-z)?.148:0;
}

export function parallelPaving({buf,ground,lin},point){
  const b=buf('lane',-472,49),grey=lin('#a6aaac'),up=[0,1,0];
  const p=(d,v)=>{
    const [x,z]=point(d,v);
    return [x,ground(x,z)+.148,z];
  };
  for(let d=777;d<807;d+=3){
    const q=[p(d,4.67),p(d,4.7+parkingStep(d)),p(d+3,4.7+parkingStep(d+3)),p(d+3,4.67)];
    b.quad(...q,up,q.map(([x,,z])=>[x*.28,z*.28]),grey);
  }
}
