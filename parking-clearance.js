// The original layout sampled ten points per car on a metre grid. A trunk
// can fall between those points, especially on the oblique terrace rows.
// Use one exclusion for the body, bay paint, apron and dropped kerb.
import {spatialHash} from './navigation.js';

// Duplicate generated bays across five corners. Keep the continuous row
// at each corner. Coordinates are survey decimetres.
export function duplicateBay(x,z){
  return x===-1622&&z===4753||x===4620&&z===-10407||x===-3022&&z===-8298||
    x===-1984&&z===-6240||x===-1355&&z===4853;
}

// Occupied spaces on the two Haiqing rows, the avenue and Fuyi Road
// that share a verge with generated street furniture in the full build.
// Checking these centres avoids building a second copy of the parking
// index before the local bay generators have populated the street.
const sharedVerge=[
  [-783.4,173.3],[-796.6,242.1],
  [-137.2,-363.8],[-138.1,-311.6],[-144.9,280.5],[-144.9,338.5],
  [-481.8,210.7],[-487.1,287.4],[-486.6,482.8],[-486.2,614.5]
];
export function occupiedVerge(x,z){
  return sharedVerge.some(([a,b])=>(a-x)**2+(b-z)**2<2.8**2);
}

export function obstructedParking(rows){
  const spaces=spatialHash(6),excluded=new Set();
  for(const [x,z,k,a] of rows){
    if(k!==4)continue;
    // The generated diagonal bay on the lake causeway puts the nose
    // over the bank and the tail across the approach from path 713.
    if(x===5431&&z===6033&&a===67){excluded.add(x+','+z);continue}
    const car={x,z,s:Math.sin(a/100),c:Math.cos(a/100)};
    spaces.put(x/10-3,z/10-3,x/10+3,z/10+3,car);
  }
  for(const [x,z,k,scale] of rows){
    if(k!==0&&k!==1&&k!==3)continue;
    const r=k===3?.095:(k===1?.17:.26)*scale/100;
    for(const car of spaces.get(x/10,z/10)){
      const dx=(x-car.x)/10,dz=(z-car.z)/10;
      // Round the four corners. Clearing the mirrors should not cost an
      // entire bay when a lamp is beside a bumper.
      const side=Math.max(0,Math.abs(dx*car.c-dz*car.s)-.98);
      const end=Math.max(0,Math.abs(dx*car.s+dz*car.c)-2.42);
      if(side*side+end*end<r*r)excluded.add(car.x+','+car.z);
    }
  }
  return (x,z)=>excluded.has(x+','+z);
}
