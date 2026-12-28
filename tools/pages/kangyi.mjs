import {gardenAddresses} from '../../garden-addresses.js';
export {rows} from '../../garden-addresses.js';
import {louvredEnd} from '../../diewu-site.js';
import {endApproach} from '../../diewu-ends.js';
import {spatialHash,narrowLaneTarget} from '../../navigation.js';
import {ridePoint} from '../../explore-position.js';

// Keep the start clear of parked vehicles. The opposing paths on 康怡六街
// end on the same lane, so prefer the side nearest that particular door.
function freeSide(roads,items){
  const grid=spatialHash(8);
  for(const [X,Z,k,A] of items){
    if(k!==4||X< -4800||X> -1300||Z<1000||Z>8550)continue;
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
    if(!start||start.r!==r)return false;
    const other=ridePoint(roads,...point,r,true);
    const distance=({x,z})=>Math.hypot(x-point[0],z-point[1]);
    return other.r===r&&(road===496&&distance(other)<distance(start)||!clear(start))&&clear(other);
  };
}

export function kangyiAddresses({D,roads,inside,pts,walkupLayout},dHomes){
  const result=new Map();
  if(!D.estate?.[0]||!D.zones?.[7]?.[3])return result;
  const {plans}=walkupLayout(dHomes),turn=freeSide(roads,D.items);
  for(const {bi,b,street,number,side} of gardenAddresses({D,pts,inside})){
    const {diewu:site,walkup:door}=plans.get(b)||{};
    const end=louvredEnd(b)===bi?endApproach(bi):null;
    const road=end?.road??site?.roadIndex;
    if(!roads[road]||!end&&!door)continue;
    // A map address can face a parallel, unnamed path. Follow the door
    // fitted in the 3D scene, including the three recessed garden stairs.
    const cm=n=>Math.round(n*100)/100;
    const approach=end?[cm(end.x),cm(end.z)]:
      [cm(door.x+door.nx*door.depth),cm(door.z+door.nz*door.depth)];
    result.set(b,{name:street+number+'栋'+side,road,approach,turn:turn(road,approach)});
  }
  return result;
}
