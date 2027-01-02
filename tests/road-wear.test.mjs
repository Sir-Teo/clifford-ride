import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {roadProfile,streetFinish} from '../road-wear.js';
import {cornerCode,sawCrossing} from '../garden-concrete.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const roads=W.roads.slice();

test('width, end fade and forecourt flag survive normalized 16-bit colour storage',()=>{
  for(const r of roads.filter(r=>r.c<8)){
    for(const d of [0,3,r.len/2,r.len-3,r.len]){
      const code=roadProfile(r,d);
      assert.equal(code,Math.round(Math.fround(code/65535)*65535));
      assert.equal(code>>4,r.w*20);
      assert.equal(code&15,Math.round(15*Math.max(0,Math.min(1,d/5,(r.len-d)/5))));
    }
  }
  const apron=roadProfile({w:58},0,true);
  assert.equal(apron>>>15,1);
  assert.equal((apron&32767)>>4,1160);
  assert.equal(apron&15,15);
  assert.ok(roadProfile({w:200},0,true)<cornerCode&&cornerCode<65535);
});

for(const compact of [false,true])test('metre UVs through road bends, unmarked round caps and bespoke apron in '+(compact?'compact':'full'),()=>{
  for(const id of [192,649,568,628]){
    const r=roads[id],key=streetFinish(r)[0],b=W.buf(key,...r.p[0]);
    const first=b.nv;
    W.roads.splice(0,W.roads.length,r);
    W.makeRoads([],compact);
    const n=compact?1:Math.ceil(r.w/2.6);
    let rows=0,end=-1,other=0,corner=0;
    for(let i=first;i<b.nv;i++){
      const code=b.C[4*i+3];
      if(code===65535){other++;continue}
      const [u,v]=b.U.subarray(i*2,i*2+2),col=(i-first)%(n+1);
      if(code===cornerCode){
        assert.equal(id,628);
        assert.ok(Math.abs(u+sawCrossing[0]-b.P[3*i])<.0001);
        assert.ok(Math.abs(v+sawCrossing[1]-b.P[3*i+2])<.0001);
        corner++;
        continue;
      }
      assert.ok(Math.abs(u-(-r.w/2+r.w*col/n))<.0001);
      assert.equal(code>>4,Math.round(r.w*20));
      if(!col){assert.ok(v>end);end=v;rows++}
      else assert.equal(v,end);
    }
    if(id===628){
      assert.equal(rows,0);
      assert.ok(corner>1000);
      assert.ok(other>1000);
    }else{
      assert.ok(Math.abs(end-r.len)<.001);
      assert.ok(rows>=Math.ceil(r.len/3));
      assert.ok(other>=14);
    }
  }
});

test('compact kerbs meet the lowered driveways and stay inside the geometry budget',()=>{
  W.roads.splice(0,W.roads.length,...roads);
  for(const key of ['road','lane','kerb','pave','paint','plain','laneIron'])W.mats[key]=new T.MeshBasicMaterial({vertexColors:true});
  W.flush(new T.Scene());
  W.makeRoads(undefined,true);
  const scene=new T.Scene();
  W.flush(scene);
  const meshes=scene.children.filter(m=>m.material===W.mats.kerb);
  let bytes=0,low=0,high=0,school=0;
  for(const {geometry:g} of meshes){
    const {position:p,normal:n}=g.attributes;
    for(const a of [...Object.values(g.attributes),g.index])bytes+=a.array.byteLength;
    for(let i=0;i<g.index.count;i++)assert.ok(g.index.getX(i)<p.count);
    for(let i=0;i<p.count;i++){
      if(n.getY(i)<.9)continue;
      const x=p.getX(i),z=p.getZ(i),height=p.getY(i)-W.ground(x,z);
      if(x>139&&x<221&&Math.abs(z+520.55)<3.2){
        const h=height-W.roadY(7);
        if(Math.abs(h)<.001)low++;
        if(Math.abs(h-.12)<.001)high++;
      }
      if(Math.abs(x-245.8)<.5&&z>-570&&z< -400&&Math.abs(height-W.roadY(5)-.12)<.001)school++;
    }
  }
  assert.ok(low>20&&high>20&&school>20);
  // The slabs and verge stones of the C streets share this batch. They came
  // out of the lane and paving batches, see compact-frontages for the sum.
  assert.ok(bytes<3.6*1024*1024);
  console.log({bytes,meshes:meshes.length,low,high,school});
});
