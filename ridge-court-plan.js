import {gardenGrade} from './ridge-garden-plan.js';
// Roof edges, pools and turning circle inside the long bend of 688.
// See docs/ridge-court.md. Group contiguous flats into two wings.
export const ridgeWings=[
  [[674,256],[683,256],[683,250],[691,250],[695,248.4],[702,248.4],
   [706,250],[719,250],[722,253],[722,265],[686,265],[686,286],[674,286]],
  [[751,255],[755,250],[768,250],[768,253],[778,253],[778,256],[782,256],
   [782,260],[786,260],[786,269],[781,269],[781,271],[768,271],[768,278],
   [762,278],[760,280],[757,280],[755,278],[751,278]]
];
export const ridgePools=[
  [[725,254],[746,254],[746,283],[725,283]],
  [[663,279],[672,279],[672,288],[663,288]]
];
export const roundCourt=[735.8,303.8];
export const ridgeRoofs=()=>ridgeWings.map((p,i)=>({
  p,st:5,lo:i?44:39.7,top:i?58.3:55.7,name:'',floors:2
}));

export function ridgePlan(D,terr,box){
  // Guard older extracts. Change the field shared by terrain, walking and
  // the planner, keeping every vertex that can affect the public road.
  if(terr.step!==12||box[0]!==-2350||box[2]!==-1900||
      D.roads[688]?.[5]?.slice(-4).join()!=='6051,3848,6044,3781'||
      D.roads[698]?.[5]?.slice(0,4).join()!=='8586,2391,8568,-3224'||
      D.roads[683]?.[5]?.slice(-2).join()!=='6040,2971')return D;
  const {H,nx}=terr;
  for(let z=200;z<=296;z+=12)for(let x=638;x<=794;x+=12){
    const i=(z-box[2])/12*nx+(x-box[0])/12;
    if(z>=248&&z<=284&&x>=722&&x<=746)H[i]=45.65;
    else if(z===296&&x>=710&&x<=746)H[i]=Math.min(H[i],46.91);
    else if(z>=248&&z<=284&&x>=674&&x<=710)
      H[i]=x===710?44.8:x===698?43.38:x===686?42.31:41.37;
    else if(z>=248&&z<=272&&x>=758&&x<=782)H[i]=46.52+(x-758)*.055;
    else if(z===284&&x===758)H[i]=46.93;
    else if(x>=662&&x<=674&&z>=272&&z<=296)H[i]=41.37;
    else if(z===236&&x>=710&&x<=758)H[i]=43.86;
  }
  // Eastern tennis surface inside the wooded bend. Keep the apron
  // clear of the grid cells supporting the outer road.
  for(let z=200;z<=248;z+=12)for(let x=806;x<=830;x+=12)
    H[(z-box[2])/12*nx+(x-box[0])/12]=42.6;
  gardenGrade(terr,box);
  return {...D,ridgeCourt:true};
}
