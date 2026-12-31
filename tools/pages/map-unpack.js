function accumulate(values,stride){
  for(let i=stride;i<values.length;i++)values[i]+=values[i-stride];
}

function samples(text){
  const values=[];
  let n=0,scale=1;
  for(let i=0;i<text.length;i++){
    const digit=text.charCodeAt(i)-35;
    if(digit<0||digit>=56)throw Error('Invalid map sample');
    if(digit>=28){
      n+=(digit-28)*scale;scale*=28;
    }else{
      n+=digit*scale;
      values.push(n%2?-(n+1)/2:n/2);
      n=0;scale=1;
    }
  }
  if(scale!==1)throw Error('Incomplete map sample');
  return values;
}

function offsets(ring){
  for(let i=1;i<ring.length;i++)for(let axis=0;axis<2;axis++){
    const offset=ring[i][axis];
    if(Number.isInteger(offset))ring[i][axis]=(Math.round(ring[i-1][axis]*100)+offset)/100;
  }
}

// Shared with the build step. Preserve road and walk order because map
// history and route selection refer to the original survey indices.
export function mapLines({roads,walks,D},points,flat){
  for(const list of [roads,walks])if(list)for(const r of list)r.p=points(r.p);
  if(D.sitePlans)for(const plan of D.sitePlans)plan[1]=points(plan[1]);
  if(D.zones)for(const zone of D.zones)zone[3]=flat(zone[3]);
  if(D.areas)for(const area of D.areas)area[1]=flat(area[1]);
  if(D.water)for(const water of D.water)water[1]=flat(water[1]);
  if(D.estate)D.estate=D.estate.map(flat);
}

function pairs(text){
  const values=samples(text);
  if(values.length%2)throw Error('Incomplete map pair');
  accumulate(values,2);
  return values;
}

function points(line){
  if(typeof line!=='string')return line;
  const scale=10**line[0],values=pairs(line.slice(1)),p=[];
  if(!(scale===10||scale===100||scale===1000))throw Error('Invalid map scale');
  for(let i=0;i<values.length;i+=2)p.push([values[i]/scale,values[i+1]/scale]);
  return p;
}

function expand(map){
  if(map.delta===4){
    mapLines(map,points,pairs);
    if(typeof map.terrain.grades==='string'){
      const grades=map.terrain.grades=pairs(map.terrain.grades);
      // Alternating grid indices and exact IEEE 754 single-precision bits.
      const bits=new Int32Array(1),height=new Float32Array(bits.buffer);
      for(let i=1;i<grades.length;i+=2){
        bits[0]=grades[i];
        grades[i]=height[0];
      }
    }
  }
  map.D.trees=samples(map.D.trees);
  map.terrain.h=samples(map.terrain.h);
  // Keep only the last 1024 coordinates. A reference always resolves
  // to a full-precision fraction, never a centimetre offset.
  const recent=new Float64Array(1024);
  let cursor=0;
  for(let i=0;i<map.footprints.length;i++){
    const coords=map.footprints[i],ring=[];
    let x;
    for(let j=0;j<coords.length;j++){
      let v=coords[j];
      if(map.delta>=3&&v>1900000){
        const prior=map.footprints[i-1],k=j>>1,axis=j%2;
        if(!k||!prior?.[k]||!Number.isInteger(v)||v>=2100000)throw Error('Invalid map translation');
        v=prior[k][axis]+(ring[0][axis]-prior[0][axis])+(v-2000000)/2**48;
      }else if(v>=1e6){
        const distance=v-1e6;
        if(!Number.isInteger(distance)||distance<1||distance>1024||distance>cursor)throw Error('Invalid map reference');
        v=recent[(cursor-distance)&1023];
      }
      recent[cursor++&1023]=v;
      if(j%2)ring.push([x,v]);
      else x=v;
    }
    offsets(ring);
    map.footprints[i]=ring;
  }
}

// Called once on the freshly parsed Pages response. Plain snapshots from
// older deployments are still usable during cache updates.
export function unpackMap(map){
  if(map.delta===undefined)return map;
  if(map.delta===2||map.delta===3||map.delta===4)expand(map);
  else if(map.delta===1)map.footprints.forEach(offsets);
  else throw Error('Unknown street map format');
  delete map.delta;
  accumulate(map.D.trees,2);
  accumulate(map.terrain.h,map.terrain.nx);
  accumulate(map.terrain.h,1);
  return map;
}
