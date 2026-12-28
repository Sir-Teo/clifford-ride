// Outer bays around the 青怡居 kettle. See docs/qingyi-rim.md.
import {radialPaving} from './qingyi-ring.js';
const x0=-314.5,z0=-242.45,rad=Math.PI/180;
const runs=[
  // Degrees east of south. Stop either side of 六街7栋 and 10栋.
  [-170,-123,11,[1,3,4,6,8,10]],
  [-57,-12,10,[0,1,2,4,5,6,9]],
  [125,166,9,[1,3,4,5,7]],
  [48,62,3,[0,2]]
];
const point=(a,r)=>[x0+Math.sin(a*rad)*r,z0+Math.cos(a*rad)*r];
const arc=(x,z,gap=0)=>{
  const a=Math.atan2(x-x0,z-z0)/rad;
  return runs.some(([l,r])=>a>=l-gap&&a<=r+gap);
};
const gate=(x,z)=>x< -349&&x> -353.38&&z>=-250.68&&z<=-246.09;
export const rimCut=(x,z)=>x< -348&&Math.abs(z+248.38)<2.94||
  Math.hypot(x-x0,z-z0)<34.92||arc(x,z,.63);
export function rimLift(x,z){
  if(x< -354||x> -275||z< -286||z> -200)return 0;
  if(gate(x,z))return .116;
  const r=Math.hypot(x-x0,z-z0);
  return r>=36.76&&r<=43.18&&arc(x,z) ? .143 : 0;
}
export function rimPlan(D){
  const r=D.roads?.[68];
  if(!D.qiSecond||D.qiRim||r?.[1]!==4.6||r[4]!=='青怡路'||r[5]?.length!==74||
     r[5].slice(0,4).join()!=='-3144,-2076,-3083,-2082'||r[5].slice(36,38).join()!=='-3147,-2773')return D;
  const items=D.items.map(t=>{
    const [X,Z,k,s]=t,x=X/10,z=Z/10;
    if(k>2||x< -359||x> -271||z< -286||z> -198)return t;
    if(k===2&&gate(x,z))return [X,-2454,k,s];
    const d=Math.hypot(x-x0,z-z0);
    if(d<36.5||d>43.94||!arc(x,z,1.1))return t;
    const a=Math.atan2(x-x0,z-z0)/rad,[u,v]=point(a,k===2 ? 43.88 : 45.05);
    // Keep the two roadside crowns off each other and both buildings.
    if(X===-3340&&Z===-2097)return [-3347,-2023,k,s];
    if(X===-3250&&Z===-2003)return [-3274,-2000,k,s];
    if(X===-3235&&Z===-2018)return [-3241,-1991,k,s];
    return [Math.round(u*10),Math.round(v*10),k,s];
  });
  const cars=[],paint=new Map(D.qiBays.paint);
  const colours=[[.644,.649,.631],[.397,.388,.384],[.168,.175,.191],[.04,.041,.046],[.765,.758,.731]];
  for(const [a,b,n,occupied] of runs)for(const j of occupied){
    const angle=a+(b-a)*(j+.5)/n,[x,z]=point(angle,40.15);
    const car=[Math.round(x*10),Math.round(z*10),4,Math.round((angle+(j%4===0?180:0))*rad*100)];
    const c=a===-57&&j===1?[.449,.048,.031]:colours[(j+cars.length)%5];
    paint.set(car,{c,parkModel:(j+n)%3});
    cars.push(car);
    items.push(car);
  }
  return {...D,items,qiRim:{cars},qiBays:{...D.qiBays,paint}};
}
export function rimPaving(site){
  const {arc,mark}=radialPaving(site,x0,z0);
  for(const [a,b,n] of runs){
    const span=(b-a)/n;
    arc(a,b,span/2,[36.76,38.9,41.04,43.18],43.18,-1);
    for(let i=0;i<=n;i++)mark(a+i*span,.067,37.64,43.07);
  }
  const {ground,buf,lin}=site,stone=lin('#b6b4ac');
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const p=(u,v)=>{
      const x=-353.38+(i+u)*1.46,z=-250.68+(j+v)*1.53;
      return [x,ground(x,z)+.116,z];
    };
    const points=[p(0,1),p(1,1),p(1,0),p(0,0)];
    buf('lane',-351,-248).quad(...points,[0,1,0],points.map(([x,,z])=>[x*.29,z*.29]),stone);
  }
}
