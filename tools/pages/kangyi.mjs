// Map data © OpenStreetMap contributors, ODbL, changeset 171611383.
// See docs/kangyi-map.md. Each tuple links a source building index to
// addr:housenumber and its first map vertex, in decimetres. The export
// leaves the residential names blank. Keep these strings out of 3D data.

import {spatialHash,narrowLaneTarget} from '../../navigation.js';
import {ridePoint} from '../../explore-position.js';

export const rows=[
  ['康怡一街',[
    [953,1,-1791,8185],[1021,2,-1788,7893],[955,3,-2006,8187],[954,5,-2215,8190],
    [957,6,-1922,7915],[950,7,-3793,8196],[956,8,-2247,7915],[952,9,-4008,8199],
    [1006,10,-2517,7918],[951,11,-4217,8202],[1020,12,-2780,7922],[1019,16,-3205,7924],
    [958,18,-3483,7924],[960,20,-3753,7929],[959,22,-4161,7896],[1022,26,-4382,7895],
  ]],
  ['康怡三街',[
    [989,2,-1812,6247],[965,3,-2067,6570],[996,5,-2207,6689],[988,6,-2039,6243],
    [995,7,-2491,6693],[985,8,-2179,6284],[994,9,-2789,6694],[987,10,-2748,6289],
    [997,11,-3219,6697],[986,12,-2991,6292],[991,13,-3484,6694],[998,15,-3806,6697],
    [990,16,-3222,6286],[962,17,-4184,6578],[964,18,-3489,6291],[961,19,-4417,6582],
    [963,20,-3777,6293],[992,22,-4175,6251],
  ]],
  ['康怡五街',[
    [984,1,-1816,5758],[975,2,-1920,5462],[980,3,-2145,5875],[983,5,-2188,5874],
    [978,6,-1962,5470],[982,7,-2725,5876],[979,8,-2500,5473],[981,9,-2968,5879],
    [977,10,-2753,5458],[970,11,-3223,5879],[976,12,-2898,5424],[974,13,-3535,5883],
    [973,15,-3817,5885],[967,16,-3734,5475],[972,17,-4065,5891],[968,18,-4046,5478],
    [971,19,-4415,5770],[969,20,-4396,5445],
  ]],
  ['康怡二街',[
    [1015,1,-1698,7502],[1000,2,-1785,7070],[1016,3,-1949,7500],[1017,5,-2202,7499],
    [1002,6,-1924,7106],[1005,7,-2446,7502],[1001,8,-2181,7110],[1018,9,-2765,7508],
    [1003,10,-2449,7110],[1012,11,-3194,7500],[1004,12,-2768,7116],[1011,13,-3444,7505],
    [1023,15,-3702,7509],[1013,16,-3214,7107],[1010,17,-4014,7513],[1014,18,-3461,7109],
    [1009,19,-4279,7515],[1008,20,-3782,7110],[1007,22,-4046,7112],[999,26,-4392,7078],
  ]],
  ['康怡六街',[
    [1024,1,-3962,4945],[1027,2,-3961,4635],[1026,5,-4441,4934],[1025,6,-4189,4940],
    [1028,6,-4188,4637],[1029,8,-4418,4679],
  ]],
  ['康怡径',[
    [1030,2,-3284,5420],[1031,6,-3624,5109],[1033,8,-3635,4475],[1032,10,-3297,4161],
  ]],
  ['蝶舞七街',[
    [1042,1,-1935,4096],[1045,3,-1977,4088],[1046,5,-2515,4089],[1044,7,-2767,4107],
    [1043,9,-2913,4141],[1034,11,-3749,4097],[1035,13,-4061,4096],[1036,15,-4411,4132],
  ]],
];

// Use the same clearance as safeStart. Only reverse an approach when
// the usual riding side is obstructed and the other legal side is clear.
function freeSide(roads,items){
  const grid=spatialHash(8);
  for(const [X,Z,k,A] of items){
    if(k!==4||X< -4800||X> -1300||Z<3800||Z>8550)continue;
    const x=X/10,z=Z/10;
    grid.put(x-1.5,z-1.5,x+1.5,z+1.5,{x,z,k,s:A/100});
  }
  const clear=({x,z,h,r})=>{
    const tx=Math.sin(h),tz=-Math.cos(h),offset=.2*r.w;
    const [X,Z]=narrowLaneTarget(x+tz*offset,z-tx*offset,tx,tz,offset,r.w,grid,.96);
    return Math.hypot(x-X,z-Z)<.01;
  };
  return (road,point)=>{
    const r=roads[road],start=ridePoint(roads,...point,r);
    if(!start||start.r!==r||clear(start))return false;
    const other=ridePoint(roads,...point,r,true);
    return other.r===r&&clear(other);
  };
}

export function kangyiAddresses({D,roads,inside,pts,walkupLayout},dHomes){
  const result=new Map();
  if(!D.estate?.[0]||!D.zones?.[7]?.[3])return result;
  const {plans}=walkupLayout(dHomes),turn=freeSide(roads,D.items);
  const regions=[D.estate[0],D.zones[7][3]].map(pts);
  for(const [street,addresses] of rows)for(const [bi,number,x,z] of addresses){
    const b=D.buildings[bi];
    if(!b||b[3]||b[4]?.[0]!==x||b[4][1]!==z)continue;
    const {diewu:site,walkup:door}=plans.get(b)||{};
    if(site?.group!=='kangyi'||!roads[site.roadIndex])continue;
    const outline=pts(b[4]);
    if(!regions.every(p=>outline.every(([x,z])=>inside(p,x,z))))continue;
    // A map address can face a parallel, unnamed path. Follow the door
    // fitted in the 3D scene, including the three recessed garden stairs.
    const side=bi===1025?'（南排）':bi===1028?'（北排）':'';
    if(!door)continue;
    const cm=n=>Math.round(n*100)/100;
    const approach=[cm(door.x+door.nx*door.depth),cm(door.z+door.nz*door.depth)];
    const road=site.roadIndex;
    result.set(b,{name:street+number+'栋'+side,road,approach,turn:turn(road,approach)});
  }
  return result;
}
