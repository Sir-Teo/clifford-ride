function accumulate(values,stride){
  for(let i=stride;i<values.length;i++)values[i]+=values[i-stride];
}

// Called once on the freshly parsed Pages response. Plain snapshots from
// older deployments are still usable during cache updates.
export function unpackMap(map){
  if(map.delta===undefined)return map;
  if(map.delta!==1)throw Error('Unknown street map format');
  delete map.delta;
  accumulate(map.D.trees,2);
  accumulate(map.terrain.h,map.terrain.nx);
  accumulate(map.terrain.h,1);
  for(const ring of map.footprints){
    for(let i=1;i<ring.length;i++)for(let axis=0;axis<2;axis++){
      const offset=ring[i][axis];
      if(Number.isInteger(offset))ring[i][axis]=(Math.round(ring[i-1][axis]*100)+offset)/100;
    }
  }
  return map;
}
