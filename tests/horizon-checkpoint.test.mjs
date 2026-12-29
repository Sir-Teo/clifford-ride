import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {southCheckpoint,checkpointTree,fitsCheckpoint} from '../horizon-checkpoint.js';

W.setData(raw);W.prepRoads();
const {D,ground,lin}=W,estate=W.pts(D.estate[0]);

test('South checkpoint sits inside the estate, clear of both pavements and road 242',()=>{
  const batches={};
  let triangles=0,stops=0;
  function check(x,z){
    assert.ok(W.inside(estate,x,z),[x,z].join());
    assert.ok(W.roadGap(x,z)>.1,[x,z,W.roadGap(x,z)].join());
  }
  function corners(x,z,w,d,a){
    const c=Math.cos(a),s=Math.sin(a);
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])check(x+u*c+v*s,z-u*s+v*c);
  }
  southCheckpoint({D,lin,ground,buf:k=>batches[k]??=new W.Buf(),
    box(m,x,y,z,w,h,d,col,a){corners(x,z,w,d,a);triangles+=12},
    solid(x,z,w,d,a){corners(x,z,w,d,a);stops++},
    put(m,g,mat){
      const p=g.attributes.position;
      for(let i=0;i<p.count;i++)check(p.getX(i)+mat.elements[12],p.getZ(i)+mat.elements[14]);
      triangles+=p.count/3;
    }});
  for(const {P,nv,ni} of Object.values(batches)){
    for(let j=0;j<nv;j++)check(P[3*j],P[3*j+2]);
    triangles+=ni/3;
  }
  assert.ok(triangles<800,triangles);
  assert.equal(stops,9);
});

test('Only the surveyed road pair gets the booth and its four relocated plants',()=>{
  assert.ok(fitsCheckpoint(D));
  assert.ok(!fitsCheckpoint({...D,roads:[]}));
  southCheckpoint({D:{roads:[]}});
  const moved=raw.items.map(checkpointTree).filter(Boolean);
  assert.equal(moved.length,4);
  for(const row of moved)assert.ok(D.items.some(t=>t.join()===row.join()),row.join());
});
