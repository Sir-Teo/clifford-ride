// Survey stations in metres. Most footway runs have a constant setback.
// Reuse their profile for walkers and pairs, including beyond the endpoints.
export function pavementProfile(points,turn){
  const lanes=points.map(([,offset])=>({offset,mix:1,turn}));
  return d=>{
    let lo=0,hi=points.length-1;
    while(hi-lo>1){
      const mid=(hi+lo)>>1;
      if(d<points[mid][0])hi=mid;
      else lo=mid;
    }
    const [a,left]=points[lo],[b,right]=points[hi];
    if(left===right||d<=a)return lanes[lo];
    if(d>=b)return lanes[hi];
    return {offset:left+(right-left)*(d-a)/(b-a),mix:1,turn};
  };
}
