import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {kangyiArc,kangyiArcBay,kangyiArcLift,kangyiArcVerge} from '../kangyi-arc.js';

W.setData(data);
W.prepRoads();
const district=W.pts(data.zones[7][3]),estate=W.pts(data.estate[0]);
const ring=W.roads[447];
const local=W.D.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}))
  .filter(({x,z})=>Math.hypot(x+247.4,z-483.8)<38);
const cars=local.filter(t=>t.k===4&&kangyiArcBay(t.x,t.z));
const pads=W.D.bays.filter(([x,z])=>kangyiArcBay(x/10,z/10));
kangyiArcVerge(local);

test('the fountain keeps all ten cars clear of the central openings and each other',()=>{
  assert.equal(pads.length,10);
  assert.equal(cars.length,pads.length);
  assert.equal(cars.filter(t=>t.z<483.8).length,4);
  for(const car of cars){
    const {x,z,s}=car;
    assert.ok(Math.abs(Math.hypot(x+247.4,z-483.8)-23.78)<.001);
    assert.ok(Math.abs(x+247.4)>2.6);
    for(const other of cars)if(other!==car)assert.ok(Math.hypot(x-other.x,z-other.z)>2.77);
    for(const u of [-1.2,1.2])for(const v of [-2.6,2.6]){
      const X=x+u*Math.cos(s)+v*Math.sin(s),Z=z-u*Math.sin(s)+v*Math.cos(s);
      assert.ok(kangyiArcLift(X,Z)>.1);
      assert.ok(Math.hypot(X+247.4,Z-483.8)<26.62);
    }
  }
  for(const {x,z,k} of local)if(k<4)assert.equal(kangyiArcLift(x,z),0);
});

for(const compact of [false,true])test('curved walks and crossfall, '+(compact?'phone':'desktop'),()=>{
  const buffers={};
  kangyiArc({...W,buf:m=>buffers[m]??=new W.Buf()},compact);
  assert.ok(Object.values(buffers).reduce((s,b)=>s+b.ni/3,0)<=(compact?550:970));
  for(const [key,{P,nv}] of Object.entries(buffers))for(let i=0;i<nv;i++){
    const x=P[3*i],y=P[3*i+1],z=P[3*i+2];
    assert.ok(W.inside(district,x,z)&&W.inside(estate,x,z));
    if(key!=='paint')assert.ok(Math.abs(kangyiArcLift(x,z)+W.ground(x,z)-y)<.001);
  }
  // Check interpolated contact inside each triangle. The corners can
  // match exactly even when the diagonal spans two distinct slopes.
  for(const {P,I,ni} of [buffers.pave,buffers.kerb]){
    let sum=0;
    for(let i=0;i<ni;i+=3){
      const [x,y,z]=[0,1,2].map(j=>(P[3*I[i]+j]+P[3*I[i+1]+j]+P[3*I[i+2]+j])/3);
      const err=Math.abs(y-W.ground(x,z)-kangyiArcLift(x,z));
      assert.ok(err<(compact?.018:.009));
      sum+=err;
    }
    assert.ok(sum*3/ni<(compact?.00136:.00062));
  }
  const cuts=W.kerbCuts([]);
  for(const side of [-1,1])for(let i=-8;i<=8;i++){
    const p=r=>[-247.4+r*Math.sin(i*.1),483.8+side*r*Math.cos(i*.1)];
    assert.ok(cuts(...p(17.65),ring,-.05));
    assert.equal(kangyiArcLift(...p(14.8)),0);
    assert.equal(kangyiArcLift(...p(27.44)),.105);
    assert.equal(kangyiArcLift(...p(28.55)),0);
  }
});

test('the apron circles the basin, underlaps its rim and stops before road 447',()=>{
  const x=-247.4,z=483.8;
  for(let i=0;i<96;i++){
    const a=i*Math.PI/48;
    const height=r=>kangyiArcLift(x+r*Math.sin(a),z+r*Math.cos(a));
    assert.equal(height(8.3),0);
    assert.equal(height(8.5),.061);
    assert.equal(height(11.7),.061);
    assert.equal(height(11.9),0);
    assert.ok(W.roadGap(x+11.85*Math.sin(a),z+11.85*Math.cos(a))>0);
  }
  for(const compact of [false,true]){
    const apron=new W.Buf(),rest=new W.Buf();
    kangyiArc({...W,buf:(material,u,v)=>u===x&&v===z?apron:rest},compact);
    assert.equal(apron.ni/3,64);
    assert.equal((apron.ni+rest.ni)/3,compact?548:968);
  }
});
