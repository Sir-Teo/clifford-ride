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
  for(const {geo,anim,part} of head.cars??head.who){
    if(head.part!=null&&part!==head.part)continue;
    if(anim){
      // Keep each matrix component's low and high bytes together across
      // frames. Work on the half-float bit patterns without rounding.
      const [start,n]=anim,stride=head.bones*12;
      assert.equal(n%stride,0);
      const values=new Uint16Array(source.buffer,source.byteOffset+start,n);
      let next=start;
      for(let j=0;j<stride;j++)for(let i=j;i<n;i+=stride){
        const delta=values[i]-(i<stride?0:values[i-stride]);
        bytes[next]=delta;
        bytes[next+n]=delta>>8;
        next++;
      }
    }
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

// Compact mode has no crowd. Keep the player's detailed geometry and
// both clips, including the last frame that interpolates back to frame 0.
export function packWalker(index,base){
  const {bones,clips,dur}=index;
  const w=structuredClone(index.who.find(p=>p.name==='male_adult_06'));
  assert.equal(w.part,0);
  const parts=[];
  let size=0;
  function take([start,count],width){
    const offset=size;
    size+=count*width;
    assert.ok(start+count*width<=base.length);
    parts.push(base.subarray(start,start+count*width));
    return [offset,count];
  }
  const g=w.geo;
  g.p=take(g.p,2);
  g.nn=take(g.nn,1);
  g.u=take(g.u,2);
  g.lod=[take(g.lod[0],2)];
  w.j=take(w.j,1);
  w.w=take(w.w,1);
  const frames=1+Math.max(...[clips.walk,clips.idle].map(([i,n])=>i+n));
  const count=frames*bones*12;
  assert.ok(count<=w.anim[1]);
  w.anim=take([w.anim[0],count],2);
  return packModel({who:[w],bones,clips:{walk:clips.walk,idle:clips.idle},dur:{idle:dur.idle},sizes:[size]},Buffer.concat(parts));
}
