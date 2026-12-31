import {unpackMap} from './map-unpack.js';

// Keep ordinary JSON arrays so gzip sees repeated short runs and the
// browser can restore them in place. Copy first to protect the 3D survey.
function difference(values,stride){
  for(let i=values.length-1;i>=stride;i--)values[i]-=values[i-stride];
}

export function packMap(snapshot){
  const json=JSON.stringify(snapshot);
  const map=JSON.parse(json);
  map.delta=1;
  difference(map.D.trees,2); // interleaved x,z
  difference(map.terrain.h,1);
  difference(map.terrain.h,map.terrain.nx);
  // Only coordinates exactly expressible in centimetres become integer
  // offsets. Generated curves keep their original full-precision numbers.
  for(const ring of map.footprints){
    for(let i=ring.length-1;i>0;i--)for(let axis=0;axis<2;axis++){
      const value=ring[i][axis],cm=Math.round(value*100);
      if(cm/100===value)ring[i][axis]=cm-Math.round(ring[i-1][axis]*100);
    }
  }
  const packed=JSON.stringify(map);
  if(JSON.stringify(unpackMap(JSON.parse(packed)))!==json)throw Error('Street map packing changed the survey');
  return packed;
}
