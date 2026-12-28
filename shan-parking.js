// 山泉居. Perpendicular parking follows the outer school boundary,
// both sides of the two spines and both sides of the southern return.
// The runs and gaps follow visible groups of cars in the overhead view.
// Occupancy, facing and model assignments are illustrative.
import {seg} from './navigation.js';

// The old diagonal rows hug the centre lines, including several
// bend and return segments without clear space for a new parking pad.
const legacy=[
  [[-1310.7,45.6],[-1314.2,63.1]],[[-1314.2,63.1],[-1312.9,104.8]],
  [[-1191.5,365.9],[-1177.7,381.9]],
  [[-1191.1,223.8],[-1182,207.3]],[[-1182,207.3],[-1163.1,195.2]]
];
const stalls=[];
function row(x,z,X,Z,side,start,pattern){
  const L=Math.hypot(X-x,Z-z),tx=(X-x)/L,tz=(Z-z)/L;
  if(!legacy.some(([a,b])=>a[0]===x&&a[1]===z&&b[0]===X&&b[1]===Z))
    legacy.push([[x,z],[X,Z]]);
  const nx=-side*tz,nz=side*tx,angle=Math.atan2(nx,nz);
  // Roads 13 and 22 have a 5.5 m carriageway. The standard bay pad
  // is 3.5 by 5.8 m. Tuck 1 cm under the raised road to close the seam.
  const setback=2.75+2.9-.01;
  for(let i=0;i<pattern.length;i++){
    const d=start+3.5*i;
    stalls.push({x:x+d*tx+nx*setback,z:z+d*tz+nz*setback,
      nx,nz,angle,model:pattern[i]==='-'?null:Number(pattern[i])});
  }
}

// Road 13. Groups beside the short west-facing ends of the apartments.
const north=(d,p)=>row(-1190.2,-37.7,-1188.9,106.7,1,d,p);
north(27.7,'420-1');
north(66.7,'513-02-4');
north(115.7,'2--6-1');
// Park on the outside of the bend alongside the school grounds.
const top=(d,p)=>row(-1239.3,-38.6,-1190.2,-37.7,-1,d,p);
top(4.2,'652-1');
top(30.4,'205');
// The school entrance is on the west side of road 13. The cars in
// the aerial stand across from it, interrupted at the apartment paths.
row(-1239.3,-38.6,-1282.2,1.6,-1,7,'13-52');
row(-1239.3,-38.6,-1282.2,1.6,-1,28,'614-2731');
row(-1282.2,1.6,-1298.4,22,-1,3,'4-0271');
row(-1298.4,22,-1310.7,45.6,-1,12,'246');

// Road 22. Leave full pedestrian openings at each break in the row.
const south=(d,p)=>row(-1191.1,223.8,-1191.5,365.9,1,d,p);
south(9.8,'240');
south(27.2,'526');
south(55.2,'7-351');
south(77.8,'3-04');
south(100.6,'1625');
// Both verges of the final east–west leg, well short of the junction.
const end=(side,d,p)=>row(-1177.7,381.9,-1116.7,381.9,side,d,p);
end(-1,5.5,'610');
end(-1,23.7,'253');
end(1,5.5,'4-125');
end(1,26.1,'021');

// East-facing groups. Break at each oval, the tree beds and the
// projecting end of the second block. Keep older model rotations stable.
const east=(d,p)=>row(-1190.2,-37.7,-1188.9,106.7,-1,d,p);
east(5.8,'1-24');
east(33.25,'20');
east(63.67,'4');
east(79.2,'035-2176');
east(122,'11');
const lower=(d,p)=>row(-1191.1,223.8,-1191.5,365.9,-1,d,p);
lower(29.6,'15-44203-');
lower(69.8,'6--510-23');
lower(114.4,'05---20-');

export function shanBays(){
  return stalls.map(({x,z,angle})=>[x*10,z*10,angle*100]);
}

export function shanCars(){
  return stalls.flatMap(({x,z,angle,model},i)=>model===null?[]:
    [{x,z,k:4,s:angle+(i%5<2?Math.PI:0),parkModel:model}]);
}

// Apply only to the original export. Remove the old diagonal templates
// on these two roads, preserving the cross street, gate loop and town road.
// Allow crowns to overhang parking while keeping trunks and hedges out.
export function shanReplaced({x,z,k,s=1}){
  if(x< -1330||x> -1120||z< -55||z>398)return false;
  if(k===4)return legacy.some(([a,b])=>seg(x,z,a,b)[0]<3.5);
  const r=k===2?s+.19:k<2?s*.42+.39:.47;
  return stalls.some(t=>{
    const dx=x-t.x,dz=z-t.z;
    return Math.abs(dx*t.nx+dz*t.nz)<2.9+r&&Math.abs(dx*t.nz-dz*t.nx)<1.75+r;
  });
}
