import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {readVehicles} from '../../vehicle-pack.js';

export async function packVehicles({head,data}){
  const bytes=Buffer.from(data,'base64');
  // Successive indices often refer to neighbouring vertices. Encode
  // differences modulo 65536, restarting at each level of detail.
  for(const {geo} of head.cars){
    assert.ok(geo.n<65536,'Vehicle pack requires 16-bit indices');
    for(const [offset,count] of geo.lod){
      const indices=new Uint16Array(bytes.buffer,bytes.byteOffset+offset,count);
      for(let i=count-1;i>0;i--)indices[i]-=indices[i-1];
    }
  }
  const header=Buffer.from(JSON.stringify(head)),size=Buffer.alloc(4);
  size.writeUInt32LE(header.length);
  const file=gzipSync(Buffer.concat([bytes,header,size]),{level:9});
  // Check the same stream decoder used by browsers before publishing.
  const {h,b}=await readVehicles(new Response(file));
  assert.deepEqual(h,head);
  assert.deepEqual(Buffer.from(b,0,bytes.length),Buffer.from(data,'base64'));
  return file;
}
