import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {wenxingSource,wenxingRoof,wenxingHotel,wenxingShell} from '../wenxing.js';
import {wenxingLift} from '../wenxing-court.js';
import data from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const t=compact.find(t=>t.name==='文星酒店');
function site(mobile=false,roads=W.roads){
  const boxes=[],signs=[],buffers={},solids=[],walls=[];
  const model=wenxingHotel({...W,roads,tops:[t],walls,buf:k=>buffers[k]??=new W.Buf(),
    mats:mobile?{compactHome:{}}:{},box:(...p)=>boxes.push(p),solid:(...p)=>solids.push(p),
    sign:(...p)=>signs.push(p)});
  return {model,boxes,signs,buffers,solids,walls};
}

test('hotel replacement respects the original untagged footprint and rejects changed exports',()=>{
  assert.deepEqual(data.buildings.filter(wenxingSource),[data.buildings[36]]);
  assert.deepEqual(compact.filter(r=>wenxingShell(r,data)),[t]);
  const roof=wenxingRoof(W.pts(data.buildings[36][4]),W.ground);
  assert.deepEqual(roof.p,t.p);
  assert.equal(roof.floors,8);
  assert.equal(t.floors,8);
  assert(Math.abs(roof.top-t.top)<.005);
  const moved=structuredClone(t);
  moved.p[0][1]+=.1;
  assert(!wenxingShell(moved,data));
  const changed=structuredClone(data.buildings[36]);
  changed[4][1]++;
  assert(!wenxingSource(changed));
  assert.deepEqual(wenxingHotel({tops:[moved],D:data}),{plants:[]});
});

for(const mobile of [false,true])test((mobile?'compact':'full')+' uses seven window strips over a single porch and two correctly facing hotel signs',()=>{
  const {buffers,boxes,signs}=site(mobile);
  const B=buffers[mobile?'compactHome':'dquPane'];
  const counts=new Map();
  for(let i=0;i<B.nv;i+=4)if(B.N[4*i+2]>115&&B.P[3*i+1]>t.lo+4){
    const y=B.P[3*i+1];
    counts.set(y,(counts.get(y)||0)+1);
  }
  assert.deepEqual([...counts.values()],Array(7).fill(12));
  assert.deepEqual(signs.map(([q])=>[].concat(q).join('').replaceAll(' ','')),['文星酒店','文星酒店']);
  assert(Math.sin(signs[0][4])>.98&&Math.sin(signs[1][4])<-.98);
  for(const [,,,,,w,h,o] of signs)assert(Math.max(w,h)*o.pixelsPerMetre<512);
  let triangles=boxes.length*12;
  for(const {P,nv,I,ni} of Object.values(buffers)){
    assert(P.subarray(0,nv*3).every(Number.isFinite));
    assert(I.subarray(0,ni).every(i=>i<nv));
    triangles+=ni/3;
  }
  assert(triangles<13000,triangles);
});

test('forecourt and shelter follow the rider surface and leave the whole carriageway open',()=>{
  const {buffers,model,walls,solids}=site();
  assert.equal(model.plants.length,12);
  for(const {x,z} of model.plants){
    assert(!W.inside(t.p,x,z));
    assert(W.roadGap(x,z)>10);
  }
  for(const [x,z,w,d] of solids)assert(W.roadGap(x,z)>Math.hypot(w,d)/2);
  for(const [x,z,X,Z] of walls){
    assert(W.roadGap(x,z)>.4);
    assert(W.roadGap(X,Z)>.4);
  }
  for(const {P,I,ni} of [buffers.lane,buffers.pave])for(let i=0;i<ni;i+=3){
    const avg=j=>(P[I[i]*3+j]+P[I[i+1]*3+j]+P[I[i+2]*3+j])/3;
    const x=avg(0),z=avg(2),h=wenxingLift(x,z,W.ground,model);
    assert(h>0);
    assert(Math.abs(avg(1)-W.ground(x,z)-h)<.04);
    assert(W.roadGap(x,z)>1.9);
  }
  const noStreet=site(true,W.roads.with(379,undefined));
  assert.equal(noStreet.buffers.pave,undefined);
  assert.equal(wenxingLift(942,-980,W.ground,noStreet.model),0);
  assert.equal(wenxingLift(960,-1008,W.ground,{}),0);
});
