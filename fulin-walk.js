// 福临路. Distances run northwards from the southern end of road 698.
const lane=(offset)=>({offset,mix:1,turn:.035});
const pavement=lane(5.4),gate=lane(3.78),inset=lane(4.94),shoulder=lane(5.36);
export function fulinWalk(d,side){
  if(d>127&&d<143){
    const a=Math.abs(d-135);
    return a<4?gate:lane(3.78+(a-4)*.405);
  }
  if(side<0&&d>590&&d<599)return shoulder;
  // Avoid the two benches on the bend, and the posts near side roads.
  const delta=side<0?Math.abs(d-150.9):
    Math.min(Math.abs(d-198.2),Math.abs(d-257.2),Math.abs(d-588.5));
  return delta>5?pavement:delta<2?inset:lane(4.94+(delta-2)*.46/3);
}

// Fill the narrow grass notch where the diagonal footway ends just
// short of the numbered street. The adjacent paving lifts are .26 and .13.
export const sixthLanding=(x,z)=>x>777.9&&x<782.1&&z> -416.47&&z< -415.44;
