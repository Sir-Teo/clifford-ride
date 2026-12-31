import {unpackMap} from './map-unpack.js';

function difference(values,stride){
  for(let i=values.length-1;i>=stride;i--)values[i]-=values[i-stride];
}

// Two sets of 28 printable digits, terminal and continuation. The
// alphabet # through Z avoids JSON escapes. Small deltas cost one byte.
function digits(values){
  let text='';
  for(const v of values){
    if(!Number.isSafeInteger(v))throw Error('Expected integer map samples');
    let n=v<0?-2*v-1:v*2;
    while(n>=28){
      text+=String.fromCharCode(63+n%28);
      n=Math.floor(n/28);
    }
    text+=String.fromCharCode(35+n);
  }
  return text;
}

export function packMap(snapshot){
  const json=JSON.stringify(snapshot);
  const map=JSON.parse(json);
  map.delta=2;
  difference(map.D.trees,2);
  difference(map.terrain.h,1);
  difference(map.terrain.h,map.terrain.nx);
  map.D.trees=digits(map.D.trees);
  map.terrain.h=digits(map.terrain.h);
  // A centimetre offset anywhere within the estate fits below 1e6.
  // Reserve larger numbers for references to recent unrounded values.
  const recent=new Map();
  let cursor=0;
  map.footprints=map.footprints.map(ring=>{
    const coords=[];
    for(let i=0;i<ring.length;i++)for(let axis=0;axis<2;axis++){
      const value=ring[i][axis],cm=Math.round(value*100);
      let token=i&&cm/100===value?cm-Math.round(ring[i-1][axis]*100):value;
      if(token>=1e6)throw Error('Map coordinate out of range');
      if(!Number.isInteger(token)){
        const previous=recent.get(token);
        recent.set(token,cursor);
        if(previous!==undefined&&cursor-previous<=1024)token=1e6+cursor-previous;
      }
      coords.push(token);
      cursor++;
    }
    return coords;
  });
  const packed=JSON.stringify(map);
  if(JSON.stringify(unpackMap(JSON.parse(packed)))!==json)throw Error('Street map packing changed the survey');
  return packed;
}
