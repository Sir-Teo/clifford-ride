import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import {shoreEntries} from '../shore-towers.js';
import {eastHall,eastLift} from '../horizon-east.js';
import {hallCut,hallLift,hallKerbs,hallCovers,halls} from '../horizon-east-verge.js';
import {parkCut,parkLift} from '../horizon-parking.js';
import {vergePoint as point,verge} from '../horizon-pergola-plan.js';
import {inlet,kerbstone} from '../road-wear.js';
import {segmentDistance} from '../navigation.js';

W.setData(raw);
W.prepRoads();
const {ground}=W,road=W.roads[241],district=W.pts(raw.zones[14][3]),estate=W.pts(raw.estate[0]);
const entries=shoreEntries({...W,compact:true,towerTops:structuredClone(compact)})
  .filter(t=>t.lobby.east?.shift).map(t=>t.lobby).sort((a,b)=>a.x-b.x);
const walls=[],items=[],scooters=[],faces=[];
const buf=m=>({quad(a,b,c,d,n,uv,col,seed){faces.push({m,q:[a,b,c,d],n,seed})}});
hallKerbs({buf,ground});
hallCovers({buf,ground});
const count=faces.length;
for(const e of entries)eastHall({...W,buf,box(){},cyl(){},walls},e,items,scooters);

function inside(x,z){
  assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z),[x,z].join());
}
test('the new edging fits the original two porch mouths and only the inner side of 241',()=>{
  const cut=W.kerbCuts(W.D.bays);
  assert.deepEqual(entries.map(e=>e.name),['8座','9座']);
  for(const [i,e] of entries.entries())for(const j of [0,1]){
    const [u,d]=e.outline.at(-j);
    const [x,z]=point(halls[i][j],2.426);
    assert.ok(Math.hypot(e.x+u*e.dx-d*e.dz-x,e.z+u*e.dz+d*e.dx-z)<.001);
  }
  for(let s=416.01;s<488.49;s+=.124){
    for(const d of [-5.72,-2.3,0,2.32,3.378,5.72])inside(...point(s,d));
    const [x,z]=point(s,2.38);
    assert.ok(cut(x,z,road,-.05)&&parkCut(x,z,241)&&!parkCut(x,z,240));
    assert.equal(parkLift(...point(s,-3.45)),.139);
  }
  // The adjoining path now supplies the kerb just before this strip.
  assert.equal(hallCut(...point(415.62,2.38)),false);
  assert.equal(hallLift(...point(416,2.32)),0);
  assert.equal(parkCut(...point(415.62,2.38),241),true);
  assert.equal(parkLift(...point(416,2.32)),.211);
  assert.equal(parkLift(...point(488.55,2.32)),.211);
});

test('four rounded returns, slotted inlets and inspection covers fit beside the two brick paths',()=>{
  assert.ok(count<400);
  let slots=0,lids=0,rounded=0;
  for(const {m,q,seed,n} of faces.slice(0,count)){
    for(const [x,y,z] of q){
      inside(x,z);
      assert.ok(y>ground(x,z)&&y<=ground(x,z)+.212);
    }
    if(m==='iron')lids++;
    if(seed===inlet)slots++;
    if(seed!==kerbstone||n[1]!==1)continue;
    const [x,y,z]=q[0].map((v,i)=>(v+q[1][i]+q[2][i]+q[3][i])*.25);
    const [s,t]=verge.frame.station(x,z,2,3.1);
    if(t>2.342)rounded++;
    assert.ok(Math.abs(parkLift(x,z)-(y-ground(x,z)))<.006,[s,t].join());
  }
  assert.deepEqual([slots,lids,rounded],[3,4,28]);
});

const triangles=[];
for(const {m,q,n} of faces){
  if(n[1]!==1||!['plain','kerb','yihuBond'].includes(m))continue;
  for(const [a,b,c] of [[q[0],q[1],q[2]],[q[0],q[2],q[3]]]){
    const cross=(x,z,X,Z)=>x*Z-z*X;
    const u=b[0]-a[0],v=b[2]-a[2],U=c[0]-a[0],V=c[2]-a[2],den=cross(u,v,U,V);
    if(!den)continue;
    triangles.push((x,z)=>{
      if(Math.abs(x-a[0])>1.5||Math.abs(z-a[2])>1.5)return;
      const i=cross(x-a[0],z-a[2],U,V)/den,j=cross(u,v,x-a[0],z-a[2])/den;
      if(i>=-1e-7&&j>=-1e-7&&i+j<=1.0000001)return a[1]+i*(b[1]-a[1])+j*(c[1]-a[1]);
    });
  }
}
function check(s,t){
  const [x,z]=point(s,t);
  let mesh=-Infinity;
  for(const f of triangles){
    const y=f(x,z);
    if(y>mesh)mesh=y;
  }
  const h=parkLift(x,z,ground)||Math.max(...entries.map(e=>eastLift(e,x,z,ground)));
  assert.ok(h>0&&Math.abs(mesh-ground(x,z)-h)<.022,[s,t,h,mesh-ground(x,z)].join());
  for(const [i,j,I,J] of walls)assert.ok(segmentDistance(x,z,[i,j],[I,J])>.6);
  for(const a of [...scooters,...items])if(a.k!==2)assert.ok(Math.hypot(x-a.x,z-a.z)>.5);
  return h;
}

test('the bike is supported at both thresholds and clear through the shared scooter garden',()=>{
  for(const [a,b] of halls)for(const offset of [-1.44,0,1.44]){
    const s=(a+b)/2+offset;
    for(let t=2.262;t<4.85;t+=.043){
      const h=check(s,t);
      if(t<2.426)assert.equal(h,.146);
    }
  }
  for(const mid of [449.7,454.7])for(const offset of [-.18,0,.18]){
    const s=mid+offset;
    for(let t=2.262;t<4.96;t+=.062)check(s,t);
  }
  for(const t of [2.838,2.978,3.118]){
    for(let s=447.72;s<456.77;s+=.049)check(s,t);
    // Detect even a millimetre of bare soil between the two non-parallel footprints.
    for(let s=452.23;s<452.26;s+=.00034)assert.equal(check(s,t),.191);
  }
});
