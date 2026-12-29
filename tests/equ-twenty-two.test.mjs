import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {equPaths} from '../equ-paths.js';
import {equGate,equGateLift,equGatePath} from '../equ-twenty-two.js';
import {equBelts} from '../equ-belts.js';
import {roadIndex,roadLift} from '../navigation.js';

W.setData(data);
W.prepRoads();
const paths=equPaths(W.D.equ.sites,W.ground,W.roads);
const {roadH}=roadIndex(W.roads);
const solids=[],boxes=[],buffers={};
const site={ground:W.ground,lin:W.lin,solid:(...p)=>solids.push(p),box:(...p)=>boxes.push(p),
  buf:name=>buffers[name]??=new W.Buf()};
equGate(site);
equGatePath(site,W.lin);

test('the gate and paving fit the fence opening with no extra materials',()=>{
  assert.deepEqual(Object.keys(buffers).sort(),['hedge','pave','rail']);
  let tris=12*boxes.length;
  for(const B of Object.values(buffers)){
    tris+=B.ni/3;
    assert.ok(B.P.subarray(0,B.nv*3).every(Number.isFinite));
    assert.ok(B.I.subarray(0,B.ni).every(i=>i<B.nv));
  }
  assert.ok(tris<=512);
  assert.equal(solids.filter(([,,w])=>w===.84).length,2);
  const {P,nv}=buffers.pave;
  for(let i=0;i<nv*3;i+=3){
    const x=P[i],z=P[i+2],h=P[i+1]-W.ground(x,z);
    if(h<0)continue;
    // Move edge probes 0.1 mm in to allow for Float32 coordinates.
    const u=Math.max(400.32005,Math.min(410.01995,x));
    const v=z+Math.sign(222.45-.75*Math.max(405-u,0)-z)*.0001;
    assert.ok(Math.abs(equGateLift(u,v)-h)<.001);
  }
});

test('the 681 kerb and 福荫路 footway join the gate in both walking directions',()=>{
  for(const off of [-1.13,0,1.13]){
    let last;
    for(let i=0;i<=260;i++){
      const x=399.5+i*.045,z=222.45-.75*Math.max(0,405-Math.max(400.32,x))+off;
      const y=W.ground(x,z)+Math.max(paths.lift(x,z),roadLift(roadH,x,z,W.roadY));
      assert.ok(last===undefined||Math.abs(y-last)<.02);
      last=y;
      for(const [X,Z,w,d] of solids)assert.ok(Math.abs(x-X)>w/2+.38||Math.abs(z-Z)>d/2+.38);
      for(const t of equBelts())assert.ok(Math.hypot(x-t.x,z-t.z)>1.5);
    }
  }
  assert.equal(equGateLift(402,216),0);
  assert.equal(equGateLift(410.1,222.45),0);
});
