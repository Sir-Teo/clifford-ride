import {mapLines,unpackMap} from './map-unpack.js';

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

function pairs(values){
  difference(values,2);
  return digits(values);
}

// Use the smallest exact metric unit for each polyline. Keep fitted
// curves and off-grid corners verbatim when millimetres do not suffice.
function points(line){
  const coords=line.flat();
  for(let exponent=1;exponent<=3;exponent++){
    const scale=10**exponent;
    if(coords.every(v=>Math.round(v*scale)/scale===v))
      return exponent+pairs(coords.map(v=>Math.round(v*scale)));
  }
  return line;
}

export function packMap(snapshot){
  const json=JSON.stringify(snapshot);
  const map=JSON.parse(json);
  map.delta=4;
  mapLines(map,points,pairs);
  const {grades}=map.terrain;
  if(grades&&grades.every((v,i)=>i%2===0||Math.fround(v)===v)){
    const height=new Float32Array(1),bits=new Int32Array(height.buffer);
    for(let i=1;i<grades.length;i+=2){
      height[0]=grades[i];
      grades[i]=bits[0];
    }
    map.terrain.grades=pairs(grades);
  }
  difference(map.D.trees,2);
  difference(map.terrain.h,1);
  difference(map.terrain.h,map.terrain.nx);
  map.D.trees=digits(map.D.trees);
  map.terrain.h=digits(map.terrain.h);
  // A centimetre offset anywhere within the estate fits below 1e6.
  // Reserve larger numbers for references to recent unrounded values.
  const recent=new Map();
  let cursor=0;
  map.footprints=map.footprints.map((ring,index,rings)=>{
    const prior=rings[index-1];
    const coords=[];
    for(let i=0;i<ring.length;i++)for(let axis=0;axis<2;axis++){
      const value=ring[i][axis],cm=Math.round(value*100);
      let token=i&&cm/100===value?cm-Math.round(ring[i-1][axis]*100):value;
      if(token>=1e6)throw Error('Map coordinate out of range');
      if(!Number.isInteger(token)){
        const previous=recent.get(token);
        recent.set(token,cursor);
        if(previous!==undefined&&cursor-previous<=1024)token=1e6+cursor-previous;
        // Adjacent blocks often use the same plan, translated by the
        // distance between first corners. Keep exact rounding differences.
        else if(i&&prior?.[i]){
          const predicted=prior[i][axis]+(ring[0][axis]-prior[0][axis]);
          const error=(value-predicted)*2**48;
          if(Number.isInteger(error)&&Math.abs(error)<100000&&predicted+error/2**48===value)
            token=2000000+error;
        }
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
