import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {readSurvey} from '../../survey-items.js';

// Separate the low and high bytes of each coordinate. Signed jumps wrap
// modulo 65536, including the long jumps between distant streets.
function points(n,items=false){
  const bytes=Buffer.alloc((items?7:4)*n);
  let i=0,x=0,z=0;
  function add(a,b,k,s){
    const dx=a-x,dz=b-z;
    bytes[i]=dx;
    bytes[n+i]=dx>>8;
    bytes[2*n+i]=dz;
    bytes[3*n+i]=dz>>8;
    if(items){
      bytes[4*n+i]=k;
      bytes[5*n+i]=s;
      bytes[6*n+i]=s>>8;
    }
    x=a;z=b;i++;
  }
  return {bytes,add,reset(){x=z=0}};
}

function paths(rows,key,parts){
  const n=rows.reduce((total,row)=>total+row[key].length/2,0);
  const p=points(n);
  parts.push(p.bytes);
  return rows.map(row=>{
    const path=row[key],copy=row.slice();
    p.reset();
    for(let i=0;i<path.length;i+=2)p.add(path[i],path[i+1]);
    copy[key]=path.length;
    return copy;
  });
}

function elevations({nx,h}){
  const n=h.length,bytes=Buffer.alloc(2*n);
  let last=0;
  for(let i=0;i<n;i++){
    const slope=h[i]-(i<nx?0:h[i-nx]);
    const delta=slope-last;
    // Fold the sign into the low bit so small changes have a zero high byte.
    const word=(delta<<1)^(delta>>31);
    bytes[i]=word;
    bytes[n+i]=word>>8;
    last=slope;
  }
  return bytes;
}

export async function packSurvey(data){
  const parts=[elevations(data.terrain)];
  const metadata={...data,terrain:{...data.terrain,h:data.terrain.h.length},
    buildings:paths(data.buildings,4,parts),roads:paths(data.roads,5,parts),
    items:data.items.length};
  const items=points(data.items.length,true);
  for(const row of data.items)items.add(...row);
  const header=Buffer.from(JSON.stringify(metadata)),length=Buffer.alloc(4);
  length.writeUInt32LE(header.length);
  const file=gzipSync(Buffer.concat([length,header,...parts,items.bytes]),{level:9});
  // Catch schema changes, precision loss or overflow before deployment.
  assert.deepEqual(await readSurvey(new Response(file).body),data);
  return file;
}
