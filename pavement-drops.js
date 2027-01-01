// Raised pavement stops at driveways, parking bays and side streets, and
// the low underlay carries on through the gap. makeRoads records each
// opening here as it draws the slabs, so that feet, kerb tiles and the
// finished paving agree. A list holds pairs of distance along the road and
// depth below the slabs. Every road with a pavement has four lists: left
// and right slabs, then left and right kerbstones, which can outlast them.

// Extend the last opening, or start a new one. Both ends are vertical.
export function dropPavement(list,from,to,depth){
  const n=list.length;
  if(n&&list[n-2]===from&&list[n-3]===depth)list[n-2]=list[n-4]=to;
  else list.push(from,0,from,depth,to,depth,to,0);
}

const stepLength=.2;
export function dropAt(list,d){
  if(!list?.length)return 0;
  let lo=0,hi=list.length/2;
  while(lo<hi){const mid=lo+hi>>1;if(list[2*mid]<d)lo=mid+1;else hi=mid}
  if(!lo||2*lo===list.length)return 0;
  const i=2*lo-2,a=list[i],b=list[i+2];
  const depth=list[i+1]+(list[i+3]-list[i+1])*(d-a)/(b-a);
  // Take the square end of a slab as a step, not a fall within one tick.
  // The feet come down just past its edge, from either direction.
  const before=i>1&&list[i-2]===a?list[i-1]:depth;
  const after=i+5<list.length&&list[i+4]===b?list[i+5]:depth;
  const left=before+Math.max(0,depth-before)*Math.min(1,(d-a)/stepLength);
  const right=after+Math.max(0,depth-after)*Math.min(1,(b-d)/stepLength);
  return Math.min(depth,before<depth?left:depth,after<depth?right:depth);
}

export function dropsWithin(list,from,to){
  if(!list)return false;
  for(let i=0;i<list.length;i+=2)if(list[i]>from&&list[i]<to&&list[i+1]>0)return true;
  return dropAt(list,from)>0||dropAt(list,to)>0;
}
