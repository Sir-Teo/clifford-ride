import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {readModel} from '../../model-pack.js';

export function packVehicles({head,data}){
  return packModel(head,Buffer.from(data,'base64'));
}

export async function packModel(head,source){
  const bytes=Buffer.from(source);
  // Successive indices often refer to neighbouring vertices. Encode
  // differences modulo 65536, restarting at each level of detail.
  for(const {geo} of head.cars){
    assert.ok(geo.n<65536,'Model pack requires 16-bit indices');
    for(const [offset,count] of geo.lod){
      const indices=new Uint16Array(bytes.buffer,bytes.byteOffset+offset,count);
      for(let i=count-1;i>0;i--)indices[i]-=indices[i-1];
    }
  }
  const header=Buffer.from(JSON.stringify(head)),size=Buffer.alloc(4);
  size.writeUInt32LE(header.length);
  const file=gzipSync(Buffer.concat([bytes,header,size]),{level:9});
  // Check the same stream decoder used by browsers before publishing.
  const {h,b}=await readModel(new Response(file));
  assert.deepEqual(h,head);
  assert.deepEqual(Buffer.from(b,0,bytes.length),source);
  return file;
}
