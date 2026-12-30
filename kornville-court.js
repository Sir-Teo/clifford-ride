import {eLaneFloor,eLaneLift} from './kornville-e-lane.js';
// The lane between I and J stops at a second, closed gate. The cars
// behind it are on an unmarked return inside the villa fence.
import {southRail,kornvillePanel,kornvillePier} from './kangyi-stone.js';
import {gardenGate} from './kornville-gate.js';
import {border} from './huoli-greens.js';
import {broadLeaves} from './kornville-north.js';

const X=-502.74,Z=592,gate=2.52;
const row=[[5554,0,2,[.045,.06,.069]],[5642,314,0,[.067,.051,.059]],
  [5718,0,1,[.817,.817,.779]],[5789,314,0,[.448,.492,.512]]];
const verge=new Map([[5925,[-5072,5961]],[5946,[-5048,5972]],[5733,[-5012,5733]]]);
// K/L has uninterrupted railings behind the west boarding plate.
// The turn goes south on the villa side of that fence.
const kl=657.6,edge=-504.56,end=692.16;

export function villaCourtPlan(D){
  if(!D.kornvilleEntry||D.kornvilleEntry.innerCars||
    D.roads[1097]?.[5].slice(-4).join()!=='-5969,5920,-5142,5920'||
    D.kangyi?.sites[144]?.row!=='I'||D.kangyi.sites[154]?.row!=='J')return D;
  const paint=new Map(D.qiBays.paint);
  const innerCars=row.map(([z,s,parkModel,c])=>{
    const t=[-5058,z,4,s];
    paint.set(t,{parkModel,c});
    return t;
  });
  const byStop=D.roads[1098]?.[5]?.slice(-4).join()==='-5955,6576,-5142,6576'&&
    D.kangyi.sites[163]?.row==='K'&&D.kangyi.sites[169]?.row==='L';
  const stopCars=byStop?[[-5062,6634,4,0],[-5062,6883,4,314]]:[];
  for(const [i,t] of stopCars.entries())paint.set(t,{parkModel:i?0:1,c:i?[.47,.49,.52]:[.52,.55,.56]});
  const items=D.items.map(t=>{
    const [x,z,k,s]=t;
    if(byStop&&k===0&&x===-5051&&z>=6590&&z<=6925)return [-5036,z,k,s];
    if(k===0&&x>=-5071&&x<=-5024&&verge.has(z))return [...verge.get(z),k,s];
    // Move the old band of shrubs crossing the courtyard to the hedge.
    if(k===2&&x>=-5086&&x<=-5029&&z>=5636&&z<=5651)
      return [-5013,5536+Math.round((x+5086)*1.53),k,s];
    // Concentrate the coloured low plants at the fence. Leave the
    // grass in front of the iron gate visible from the street.
    if(k===2&&x>=-5000&&x<=-4998&&z>=5476&&z<=6079){
      const v=z===5891?5884:z===5912?5981:z;
      return [z<5510?-5012:-5018,v,k,Math.min(s,73)];
    }
    return t;
  });
  return {...D,items:items.concat(innerCars,stopCars),qiBays:{...D.qiBays,paint},kornvilleEntry:{...D.kornvilleEntry,innerCars,stopCars}};
}

const west=-511.13,east=-503.58,north=550.93,padStart=Z-1.91;
export function villaCourtLift(x,z){
  if(z<500)return z>476?eLaneLift(x,z):0;
  if(z>=kl-1.91&&z<=end&&x<=edge&&x>=(z<=kl+1.91?-514.22:west))
    return .115+.015*Math.max(0,(-512-x)/2.22);
  if(z>=padStart&&z<=Z+1.91&&x>=-514.22&&x<=X)return .115+.015*Math.max(0,(-512-x)/2.22);
  if(z>=north&&z<padStart&&x>=west&&x<=east)return .115;
  return 0;
}

// Reuse only the two poured returns, up to the fence. Other sections
// of villaCourtLift include paving on the separate lane near the pool.
export function villaCourtDrive(x,z){
  return x>=-514.22&&x<=X&&z>=north&&z<=end&&villaCourtLift(x,z)>0;
}

export function villaCourtFloor({buf,ground}){
  eLaneFloor({buf,ground});
  let b=buf('lane',X,Z);
  const p=(x,z,h=0)=>[x,ground(x,z)+villaCourtLift(x,z)-h,z];
  const face=(q,n,col)=>b.quad(...q,n,q.map(([u,,v])=>[u*.21,v*.21]),col);
  const side=(a,b,c,d,u,v)=>face([p(a,b),p(c,d),p(c,d,.25),p(a,b,.25)],[u,0,v],[.48,.47,.44]);
  // Subdivide at the 12 m grade grid as well as at the turning pad.
  const xs=[-514.22,-512,west,-509,-507.25,-505.8,east,X];
  const zs=[north,553,555,557,559,560,562,564,566,568,570,572,574,576,578,580,582,584,586,588,padStart,Z,Z+1.91];
  for(let j=1;j<zs.length;j++)for(let i=1;i<xs.length;i++){
    const x=xs[i-1],u=xs[i],z=zs[j-1],v=zs[j],pad=z>=padStart;
    if(!pad&&(x<west||u>east))continue;
    face([p(x,z),p(x,v),p(u,v),p(u,z)],[0,1,0],[.8,.79,.76]);
    // Narrow joints in the poured concrete. Their spacing is an estimate.
    if(!pad&&z%4===0)
      face([p(x,z,-.003),p(x,z+.019,-.003),p(u,z+.019,-.003),p(u,z,-.003)],[0,1,0],[.33,.33,.32]);
    if(x===-507.25)
      face([p(x,z,-.003),p(x,v,-.003),p(x+.018,v,-.003),p(x+.018,z,-.003)],[0,1,0],[.33,.33,.32]);
    if(!pad&&x===west)side(x,z,x,v,-1,0);
    if(u===(pad?X:east))side(u,z,u,v,1,0);
    if(z===north||z===padStart&&(x<west||u>east))side(x,z,u,z,0,-1);
    if(v===Z+1.91)side(x,v,u,v,0,1);
  }
  // Short L-shaped return. Keep the gap to the ironwork planted,
  // including at the end of road 1098. No cut onto 福怡路.
  b=buf('lane',X,kl);
  const across=[-514.22,-512,west,-509,-507.25,-506.2,edge];
  const along=[kl-1.91,kl,kl+1.91,662,664,666,668,670,672,674,676,678,680,682,684,686,688,690,end];
  for(let j=1;j<along.length;j++)for(let i=1;i<across.length;i++){
    const x=across[i-1],u=across[i],z=along[j-1],v=along[j];
    if(j>2&&x<west)continue;
    face([p(x,z),p(x,v),p(u,v),p(u,z)],[0,1,0],[.8,.79,.76]);
    if(j===1)side(x,z,u,z,0,-1);
    if(v===end||j===2&&x<west)side(x,v,u,v,0,1);
    if(j>2&&x===west)side(x,z,x,v,-1,0);
    if(u===edge)side(u,z,u,v,1,0);
  }
}

export function villaCourtGarden(W){
  const {box,ground,solid}=W;
  let x=-500.91,z=southRail+4.081*5;
  for(const [u,v,n] of [[X,552.53,2],[X,Z-gate,10],[X,610.91,4]]){
    if(v>Z){
      z=Z+gate;
      kornvillePier(W,X,z);
    }
    const dx=(u-x)/n,dz=(v-z)/n;
    for(let i=1;i<=n;i++)kornvillePanel(W,x+dx*i,z+dz*i,dx,dz);
    x=u;z=v;
  }
  gardenGate(W,X,Z,gate,.115,true);
  border(W,[[-500.31,546.92],[-502.013,552.76],[-502.01,588.92]],.831,.395);
  border(W,[[-502.01,595.22],[-502.01,610.96]],.912,.378);
  for(let i=0;i<9;i++)broadLeaves(W,-501.96,567.8+i*1.148,i+40,.56);
  // Blue and green bins just inside the northern pier.
  for(const [z,c] of [[587.92,'#24577b'],[588.58,'#355c4a']]){
    const x=-504.49,h=ground(x,z)+.115;
    box('metal',x,h,z,.563,.803,.525,c);
    box('metal',x,h+.803,z,.577,.075,.553,'#344044');
    solid(x,z,.58,.56);
  }
}
