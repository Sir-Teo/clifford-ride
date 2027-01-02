import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {cquLinks,linkLift} from '../cqu-links.js';
import {cquLift} from '../cqu-gardens.js';
import {cquCars,cquTrees} from '../cqu-parking.js';

W.setData(data);
W.prepRoads();
const {D,ground}=W,lamps=[],stops=[],bins=[],batches={};
const plants=cquLinks({...W,canopyLamps:lamps,buf:m=>batches[m]??=new W.Buf(),
  solid:(...a)=>stops.push(a),box:(m,...p)=>{if(Math.abs(p[2]+333.11)<.3&&Math.abs(p[0]-533.62)<.91&&m==='white')bins.push(p)},cyl(){},put(){},at(){}});
const runs=[[519.04,693,694],[518.73,694,695],[518.94,695,696],[519.72,696,697]];
function axis(id,x){
  const r=W.roads[id],i=r.p.findIndex(p=>p[0]>x);
  const [a,b]=r.p[i-1],[u,v]=r.p[i];
  return b+(v-b)*(x-a)/(u-a);
}

test('four pedestrian passages meet the low kerbs without touching either terrace',()=>{
  const estate=W.pts(data.estate[0]),zone=W.pts(data.zones[11][3]);
  const {P,nv,ni}=batches.pave;
  assert.ok(ni/3<1050&&nv>1800);
  for(let i=0;i<nv;i++){
    const [x,h,z]=P.subarray(3*i,3*i+3);
    assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z));
    assert.ok(W.roadGap(x,z)>.12);
    assert.ok(h-ground(x,z)<.071);
  }
  for(const [u,n,s] of runs){
    const a=axis(n,u),b=axis(s,u);
    assert.equal(linkLift(u,a),0);
    assert.equal(linkLift(u,b),0);
    const nearby=D.cqu.sites.filter(t=>Math.abs(t.x-u)<10&&t.z>a&&t.z<b);
    for(let z=a+5.4;z<b-5.4;z+=.25)for(const x of [u-.77,u,u+.77]){
      assert.equal(cquLift(x,z,D.cqu.sites,ground),.07,[x,z,a,b].join());
      assert.ok(!nearby.some(t=>W.inside(t.p,x,z)));
      for(const [v,w,d,l] of stops)assert.ok(Math.abs(v-x)>d/2+.29||Math.abs(w-z)>l/2+.29);
    }
  }
});

test('the blue bins and globe lamps leave a walking line clear of trunks and car bodies',()=>{
  assert.equal(stops.length,10);
  assert.equal(lamps.length,4);
  assert.equal(plants.length,16);
  for(const [x,n,s] of runs){
    for(const t of [...plants,...cquTrees(),...cquCars()]){
      if(t.z<axis(n,x)||t.z>axis(s,x))continue;
      assert.ok(Math.abs(t.x-x)>(t.k===4?3.84:1.19));
    }
  }
  for(const tree of plants)for(const light of lamps)
    assert.ok(Math.hypot(tree.x-light.x,tree.z-light.z)>1.7);
});

test('corner slabs match the walking height and leave all five carriageways open',()=>{
  const slabs=[];
  cquLinks({...W,canopyLamps:[],buf:()=>new W.Buf(),solid(){},cyl(){},put(){},at(){},
    box:(m,...p)=>{if(m==='pave'||m==='lane')slabs.push(p)}});
  assert.equal(slabs.length,64);
  const estate=W.pts(data.estate[0]);
  for(const [x,y,z,w,h,d] of slabs){
    assert(W.inside(estate,x,z));
    assert.equal(w,1.1);
    assert.equal(d,1);
    for(const a of [-1,1])for(const b of [-1,1])
      assert(W.roadGap(x+a*w/2,z+b*d/2)>.05);
    assert(Math.abs(y+h-ground(x,z)-.145)<1e-6);
    assert.equal(cquLift(x,z,D.cqu.sites,ground),.145);
  }
});

test('Eighth Street keeps one lid and two recessed mouths within the original pad',()=>{
  const y=ground(533.62,-333.11)+.123;
  const surface=(x,z)=>Math.max(...bins.filter(([a,,b,w,,d])=>
    Math.abs(a-x)<w/2&&Math.abs(b-z)<d/2).map(([,h,,,H])=>h+H-y));
  assert.ok(surface(533.005,-333.11)>.89);
  for(const x of [533.62,534.235]){
    const floor=surface(x,-333.11);
    assert.ok(Math.abs(floor-.704)<1e-6);
    for(const [u,v] of [[.26,0],[-.26,0],[0,.285],[0,-.285]])
      assert.ok(Math.abs(surface(x+u,-333.11+v)-floor-.164)<1e-6);
  }
  for(const [x,,z,w,,d] of bins){
    assert.ok(Math.abs(x-533.62)+w/2<=.901);
    assert.ok(Math.abs(z+333.11)+d/2<=.31);
  }
});

test('Eighth Street collection point sits off the kerb beside the gap',()=>{
  for(const [x,z,w,d] of stops.slice(4,6)){
    for(const dx of [-w/2,w/2])for(const dz of [-d/2,d/2])
      assert(W.roadGap(x+dx,z+dz)>.12);
    for(const t of cquTrees())if(t.k<2)
      assert(Math.hypot(t.x-x,t.z-z)>w/2+.6);
  }
  assert.deepEqual(stops.slice(4,6).map(p=>p.slice(0,2)),[[533.62,-333.11],[532.08,-333.2]]);
});

import {terraceWalk} from '../funing-walk.js';
test('numbered streets taper into the clear side at parking groups inside Clifford',()=>{
  const ring=W.pts(data.estate[0]);
  for(const i of [174,251,703,259,261,702,701,700,699,258,709,684,263,686,685,683]){
    const r=W.roads[i];
    for(const side of [-1,1]){
      let prev;
      for(let d=5;d<r.len-5;d+=.25){
        const lane=terraceWalk(i,d,side);
        if(i===683&&d>146){assert.equal(lane,undefined);continue}
        const [x,z,u,v]=W.at(r,d),t=lane.offset*side;
        assert(Math.abs(t-(prev??t))<.14);
        assert(W.inside(ring,x-v*t,z+u*t));
        prev=t;
      }
    }
  }
  assert.equal(terraceWalk(48,12,1),undefined);
});
