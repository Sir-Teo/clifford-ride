// Low roof at the inside of the 458/459 bend. Neither the front
// louvres nor the small warning plates establish a name or use.
export const west=-636.61,east=-623.75,north=324.12,south=338.86;
export const cornerRing=[[west,north],[west,south],[east,south],[east,north]];
export const doors=[327.63,335.31];
export const cornerBase=ground=>ground((west+east)/2,north)+.094;
export function cornerRoof(ground){
  const y=cornerBase(ground);
  return {p:cornerRing,lo:y-1.31,top:y+8.31,floors:2,st:0,name:''};
}

// Same path strips for the paving, kerb cuts, grass mask and wheels.
// The private east strip eases away from the parked car on 绿怡南路.
export const cornerLane=[
  [314.18,-621.17,-617.13],[315.54,-620.71,-617.55],
  [317.24,-620.63,-617.63],[334.2,-620.63,-617.63],
  [338.7,-620.38,-617.38],[342.73,-619.61,-616.61],[345.56,-619.31,-616.31]
];
export const doorWalk=[
  [315.08,-639.55,-637.49],[315.32,-639.54,-637.49],[317.32,-639.42,-637.49],[318.16,-639.37,-637.49],
  [324.58,-639.31,-637.44],[326.42,-639.31,west],[328.84,-639.31,west],
  [330.46,-639.31,-637.44],[332.65,-639.31,-637.44],
  [334.17,-639.31,west],[336.45,-639.31,west]
];
export const cornerApron=[
  [315.07,-636.14,-624.58],[315.32,-636.14,-624.58],[316.52,-636.14,-624.58],
  [317.32,-635.48,-624.58],[318.16,-634.79,-624.58],[319.84,-633.4,-624.58]
];
export const binPad=[[314.04,-624.58,-621.37],[315.58,-624.58,-620.94],[316.52,-624.58,-620.94]];
export const cyclePad=[[317.84,-622.94,-620.63],[321.31,-622.94,-620.63]];
export const walks=[cornerLane,doorWalk,cornerApron,binPad,cyclePad];
// The two doors use the existing raised pavement at the zebra. Only
// drop the kerb east of the last supporting vertex of its tactile strip.
export const cornerCut=(x,z,i)=>i===459&&z>315&&x> -633.88&&x<=-624.5||
  i===462&&z>313&&x>=-624.7&&x<=-617||i===474&&z<347&&x>=-619.59&&x<=-616.11;
export function landingHeight(x,z){
  const ramp=Math.min(1,(-632.48-x)/1.48,(z-315.08)/.24,(318.16-z)/.84);
  return .155+.092*Math.max(0,ramp);
}
export function cornerLift(x,z){
  if(x< -639.55||x> -616.31||z<314.04||z>345.56)return 0;
  for(const path of walks){
    if(z<path[0][0]||z>path.at(-1)[0])continue;
    for(let i=1;i<path.length;i++){
      const [Z,L,R]=path[i];
      if(z>Z)continue;
      const [a,l,r]=path[i-1],t=(z-a)/(Z-a);
      if(x>=l+(L-l)*t&&x<=r+(R-r)*t)return landingHeight(x,z);
      break;
    }
  }
  return 0;
}

// Only adjust existing planting centres. Both source cars and their
// matching bays on the south road retain their original poses.
const moves=[
  [-6396,3177,-6408,3201],[-6326,3176,-6315,3213],[-6247,3151,-6348,3218],
  [-6174,3152,-6153,3182],[-6398,3188,-6409,3175],[-6377,3188,-6366,3208],
  [-6354,3187,-6356,3233],[-6336,3187,-6338,3232],[-6316,3187,-6319,3232],
  [-6293,3187,-6298,3232],[-6190,3439,-6241,3421],[-6169,3439,-6259,3421],
  [-6218,3380,-6219,3313,77]
];
const hash=p=>p?.reduce((a,b)=>a*31+b|0,0);
export function cornerPlan(D){
  if(D.haiqingCorner||!D.haiqingAnnex||!D.haiqing||!D.items||!D.buildings||
    hash(D.estate?.[0])!==1780597349||hash(D.zones?.[3]?.[3])!==-1695924901||
    hash(D.roads?.[458]?.[5])!==1744166399||hash(D.roads?.[459]?.[5])!==-230131958||
    hash(D.roads?.[462]?.[5])!==-184250761||hash(D.roads?.[474]?.[5])!==-959827168)return D;
  // The replaced source boxes 5419 and 5429 straddled the real gap.
  // A new measured footprint here always takes precedence.
  for(const b of D.buildings){
    if(D.haiqing.removed.has(b))continue;
    const p=b[4];
    let l=Infinity,r=-Infinity,n=Infinity,s=-Infinity;
    for(let i=0;i<p.length;i+=2){
      l=Math.min(l,p[i]);r=Math.max(r,p[i]);
      n=Math.min(n,p[i+1]);s=Math.max(s,p[i+1]);
    }
    if(l<east*10&&r>west*10&&n<south*10&&s>north*10)return D;
  }
  const items=D.items.map(t=>{
    const [x,z,k]=t;
    if(k>2||x< -6400||x> -6160||z<3140||z>3440)return t;
    const q=moves.find(([X,Z])=>X===x&&Z===z);
    return q?[q[2],q[3],k,q[4]??t[3]]:t;
  });
  return {...D,items,haiqingCorner:true};
}
