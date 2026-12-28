import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {compactTerrain,weldStatic} from '../static-vertices.js';
import {terrainTiles} from '../static-range.js';

const quad=[[2,4,3],[3,4,3],[3,4,4],[2,4,4]];
const uv=[[0,0],[1,0],[1,1],[0,1]];
const up=[0,1,0],brown=[.38,.27,.19];
const corners=g=>Array.from(g.index.array,i=>Object.values(g.attributes).flatMap(a=>
  [...a.array.subarray(a.itemSize*i,a.itemSize*(i+1))]));

for(const textured of [true,false]){
  test('identical corners are welded without merging normals, seams or room codes. Textured '+textured,()=>{
    const b=new W.Buf(textured);
    for(let i=0;i<32;i++)b.quad(...quad,up,uv,brown);
    b.quad(...quad,[0,-1,0],uv,brown);
    b.quad(...quad,up,uv,brown,62146);
    b.quad(...quad,up,uv,[.38,.27,.18]);
    b.quad(...quad,up,uv.map(([u,v])=>[u+2,v]),brown);
    const g=b.geo(),before=corners(g);
    weldStatic(g);
    assert(g.attributes.position.count<30);
    assert.deepEqual(corners(g),before);
    for(const a of Object.values(g.attributes))assert.equal(a.count,g.attributes.position.count);
  });
}

test('many repeated triangles narrow their index and keep bounds and upload release',()=>{
  const b=new W.Buf();
  for(let i=0;i<17000;i++)b.quad(...quad,up,uv,brown);
  const g=b.geo();
  assert(g.index.array instanceof Uint32Array);
  const first=[...g.index.array.slice(0,6)];
  weldStatic(g);
  assert(g.index.array instanceof Uint16Array);
  assert.equal(g.index.count,17000*6);
  assert.equal(g.attributes.position.count,4);
  for(let i=0;i<g.index.count;i++)assert.equal(g.index.array[i],first[i%6]);
  assert.deepEqual(g.boundingBox.min.toArray(),[2,4,3]);
  assert.deepEqual(g.boundingBox.max.toArray(),[3,4,4]);
  g.index.onUploadCallback();
  assert.equal(g.index.array.byteLength,0);
});

test('a unique road ribbon prefix leaves later repeated kerb sections eligible',()=>{
  const make=()=>{
    const b=new W.Buf();
    for(let i=0;i<256;i++)b.quad(...quad.map(([x,y,z])=>[x+2*i,y,z]),up,uv,brown);
    for(let i=0;i<64;i++)b.quad(...quad,up,uv,brown);
    return b.geo();
  };
  const ordinary=make(),mixed=make();
  weldStatic(ordinary);
  weldStatic(mixed,true);
  assert.equal(ordinary.attributes.position.count,1280);
  assert(mixed.attributes.position.count<=1028);
  assert.deepEqual(corners(mixed),corners(ordinary));
});

test('terrain keeps exact positions and indices and shares packed normals and UV across tiles',()=>{
  const mesh={geometry:W.terrainGeometry({nx:40,nz:36,step:5,
    H:Array.from({length:40*36},(_,i)=>6+.2*Math.sin(i*.73))},[0,195,0,175])};
  const g=mesh.geometry,idx=g.index,positions=g.attributes.position;
  const normals=g.attributes.normal.array.slice(),coord=g.attributes.uv.array.slice();
  compactTerrain(g);
  const {normal,uv}=g.attributes;
  assert.equal(g.index,idx);
  assert.equal(g.attributes.position,positions);
  assert(normal.array instanceof Int8Array&&normal.normalized);
  assert(uv.array instanceof Uint16Array&&uv.normalized);
  for(let i=0;i<positions.count;i++){
    for(let j=0;j<3;j++)assert(Math.abs(normal.array[i*4+j]/127-normals[i*3+j])<.004);
    for(let j=0;j<2;j++)assert(Math.abs(uv.array[i*2+j]/65535-coord[i*2+j])<.000008);
  }
  const tiles=terrainTiles(mesh);
  assert(tiles.children.length>1);
  for(const tile of tiles.children){
    assert.equal(tile.geometry.attributes.uv,uv);
    assert.equal(tile.geometry.attributes.normal,normal);
  }
});
