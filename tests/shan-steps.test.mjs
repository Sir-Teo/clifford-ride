import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {makeShanSteps} from '../shan-steps.js';
import {stepCars,linkPoint,linkFrame,stepClear,stepCut,stepLift,lawnStone,stair,foot,top} from '../shan-steps-plan.js';
import {axles,truckD,truckT} from '../shan-tipper.js';
import {shanBlocked,shanGardens,shanLift} from '../shan-gardens.js';
import {poles} from '../shan-forks.js';
import {seg} from '../navigation.js';

W.setData(data);W.prepRoads();
const {ground,roads,D}=W,roof=D.shan.sites;
const estate=W.pts(data.estate[0]),district=W.pts(data.zones[4][3]);
const walls=[],boxes=[],mesh={};
const items=makeShanSteps({ground,walls,lin:W.lin,box:(...a)=>boxes.push(a),buf:k=>mesh[k]??=new W.Buf()});
function inside(x,z){
  assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z),[x,z].join());
}
function triangles(b){
  const p=[];
  for(let j=0;j<b.ni;j+=3){
    const t=[0,1,2].map(k=>new T.Vector3().fromArray(b.P,3*b.I[j+k]));
    assert.ok(new T.Triangle(...t).getArea()>1e-8);
    p.push(t);
  }
  return p;
}

test('The five angled templates on the diagonal are replaced inside 山泉居 only',()=>{
  for(const v of [data.items.filter(t=>t[2]===4),data.bays]){
    const old=v.filter(([x,z])=>stepClear({x:x/10,z:z/10,k:4}));
    assert.equal(old.length,5);
    for(const [x,z] of old){
      assert.ok(shanBlocked({x:x/10,z:z/10,k:4},roof));
      inside(x/10,z/10);
    }
  }
  assert.deepEqual(items.filter(t=>t.k===4),stepCars());
  for(const [,x,y,z,w,h,d,,yaw] of boxes){
    assert.ok(Number.isFinite(y)&&Math.min(w,h,d)>0);
    const r=Math.hypot(w,h,d)/2;
    for(const a of [-r,r])for(const b of [-r,r])inside(x+a,z+b);
    assert.ok(Number.isFinite(yaw));
  }
  for(const b of Object.values(mesh))for(const t of triangles(b))
    for(const p of t)inside(p.x,p.z);
  for(const t of items){
    const r=t.k===4?2.9:t.k===2?t.s:t.s*5.7;
    for(const x of [t.x-r,t.x+r])for(const z of [t.z-r,t.z+r])inside(x,z);
  }
});

test('The four cars, the blue tipper, the sign and the planting leave the through lane and all three stair lines clear',()=>{
  const beds=shanGardens(roof,roads,D.items).filter(t=>t.x< -1160&&t.x> -1194&&t.z>110&&t.z<147);
  function clear(d,t){
    const [x,z]=linkPoint(d,t);
    for(const [a,b,c,e] of walls)assert.ok(seg(x,z,[a,b],[c,e])[0]>.6,[d,t,a,b,c,e].join());
    for(const [X,Z] of poles)assert.ok(Math.hypot(x-X,z-Z)>.69);
    for(const q of [...items,...beds]){
      if(q.k===4){
        const [D,T]=linkFrame(q.x,q.z);
        assert.ok(Math.abs(d-D)>2.64||Math.abs(t-T)>1.23);
      }else assert.ok(Math.hypot(x-q.x,z-q.z)>(q.k===2?.59*q.s:.63),[x,z,q.x,q.z].join());
    }
  }
  for(let d=5;d<=35;d+=.18)for(const t of [-2.12,0,2.12])clear(d,t);
  for(const dx of [-.58,0,.58])for(let t=0;t<15.82;t+=.12)clear(stair+dx,-t);
  for(const {x,z} of stepCars()){
    const [d,t]=linkFrame(x,z);
    for(const dx of [-2.56,2.56])for(const dz of [-1.15,1.15])
      assert.equal(stepLift(...linkPoint(d+dx,t+dz),ground),.142);
    assert.ok(stepCut(...linkPoint(d,Math.sign(t)*2.75)));
  }
});

test('Both axles bear on the sloping pad, including the shaded corners',()=>{
  const deck=triangles(mesh.lane);
  for(const [j,d] of axles.entries())for(const t of [-1,1]){
    const [x,z]=linkPoint(truckD+d,truckT+t*(j?.828:.838));
    const ray=new T.Ray(new T.Vector3(x,30,z),new T.Vector3(0,-1,0)),p=new T.Vector3();
    let y=-Infinity;
    for(const q of deck)if(ray.intersectTriangle(...q,true,p))y=Math.max(y,p.y);
    assert.ok(Math.abs(y-ground(x,z)-.142)<.006,[x,z,y].join());
    let nearest=Infinity;
    const {P,nv}=mesh.metal;
    for(let i=0;i<nv;i++)if(Math.hypot(P[3*i]-x,P[3*i+2]-z)<.17)
      nearest=Math.min(nearest,P[i*3+1]);
    assert.ok(Math.abs(nearest-y)<.006,[x,z,y,nearest].join());
  }
});

test('Five risers lead continuously from the paired grates to the chain opening',()=>{
  const treads=boxes.filter(([,x,,z,w,h,d])=>Math.abs(w-1.908)<.001&&d<.34&&h===.047);
  assert.equal(treads.length,5);
  for(const d of [stair-.58,stair,stair+.58]){
    const y=t=>{const [x,z]=linkPoint(d,-t);return ground(x,z)+shanLift(x,z,roof,ground)};
    assert.ok(Math.abs(y(5.61)-foot)<1e-6);
    assert.ok(Math.abs(y(7.27)-top)<1e-6);
    for(const [j,[,,base]] of treads.entries())
      assert.ok(Math.abs(y(5.61+.332*(j+.5))-base-.047)<.072);
    for(let t=2.77;t<=16;t+=.01)assert.ok(Math.abs(y(t)-y(t-.01))<.006);
  }
  assert.ok(stepCut(...linkPoint(stair,-2.75)));
  for(const d of [18.36,19.28])assert.equal(stepLift(...linkPoint(d,-2.435),ground),0);
});

test('the lawn crossing fits the fork between the kerb, trunks and no-entry pole',()=>{
  const pads=triangles(mesh.plain).filter(t=>t.every(p=>p.x> -1166&&p.x< -1156&&p.z>129&&p.z<134));
  assert.equal(pads.length,160);
  const area=pads.reduce((sum,t)=>sum+Math.abs(new T.Triangle(...t).getNormal(new T.Vector3()).y)*new T.Triangle(...t).getArea(),0);
  assert.ok(Math.abs(area-16*.42*1.06)<.002);
  const covers=D.items.filter(t=>t[2]<3).map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}))
    .filter(t=>!shanBlocked(t,roof)&&t.x> -1169&&t.x< -1153&&t.z>126&&t.z<136);
  for(const face of pads)for(const {x,y,z} of face){
    assert.ok(W.roadGap(x,z)>.47);
    assert.ok(Math.abs(y-ground(x,z)-.022)<.001);
    assert.ok(shanBlocked({x,z,k:2,s:.1},roof));
    assert.ok(!stepClear({x,z,k:4}));
    for(const [X,Z] of poles)assert.ok(Math.hypot(x-X,z-Z)>.28);
    for(const t of covers)assert.ok(Math.hypot(t.x-x,t.z-z)>(t.k===2?t.s*.5:.34));
  }
});

test('the walking surface follows all sixteen stones and spans the narrow grass joints',()=>{
  const lift=(d,t)=>shanLift(...lawnStone(d,t),roof,ground);
  for(const t of [-.52,0,.52]){
    for(let i=0;i<=90;i++)assert.equal(lift(i/10,t),.022);
    assert.equal(lift(-.25,t),0);
    assert.equal(lift(9.25,t),0);
  }
  for(const t of [-.55,.55])for(let i=0;i<16;i++)assert.equal(lift(.6*i,t),0);
});
