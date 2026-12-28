// The original layout sampled ten points per car on a metre grid. A trunk
// can fall between those points, especially on the oblique terrace rows.
// Use one exclusion for the body, bay paint, apron and dropped kerb.
import {spatialHash} from './navigation.js';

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
