import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {cquLinks,linkLift} from '../cqu-links.js';
import {cquLift} from '../cqu-gardens.js';
import {cquCars,cquTrees} from '../cqu-parking.js';

W.setData(data);
W.prepRoads();
const {D,ground}=W,lamps=[],stops=[],batches={};
const plants=cquLinks({...W,canopyLamps:lamps,buf:m=>batches[m]??=new W.Buf(),
  solid:(...a)=>stops.push(a),box(){},cyl(){},put(){},at(){}});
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
    for(let z=a+3;z<b-3;z+=.25)for(const x of [u-.77,u,u+.77]){
      assert.equal(cquLift(x,z,D.cqu.sites,ground),.07);
      assert.ok(!nearby.some(t=>W.inside(t.p,x,z)));
      for(const [v,w,d,l] of stops)assert.ok(Math.abs(v-x)>d/2+.29||Math.abs(w-z)>l/2+.29);
    }
  }
});

test('the blue bins and globe lamps leave a walking line clear of trunks and car bodies',()=>{
  assert.equal(stops.length,8);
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
    box:(m,...p)=>{if(m==='pave')slabs.push(p)}});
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
