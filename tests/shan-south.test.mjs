import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {makeShanSouth} from '../shan-south.js';
import {southWalks,southCars,southLift,southOpening} from '../shan-south-plan.js';
import {shanSites} from '../shan-site.js';
import {shanGardens,shanLift,shanBlocked} from '../shan-gardens.js';
import {at} from '../road-surface.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),garden=W.pts(data.zones[4][3]);
const gap=(p,[x,z,X,Z])=>seg(...p,[x,z],[X,Z])[0];

function render(compact){
  const mesh={},walls=[],parts=[],words=[],sheets=[];
  const g=new Proxy({fillText:s=>words.push(s)},{get:(t,k)=>t[k]??(()=>{})});
  const build={ground:W.ground,mats:{shanWeave:true},lin:W.lin,
    walls,box:(...a)=>parts.push(a),buf:k=>mesh[k]??=new W.Buf(),
    cv:(w,h)=>{sheets.push([w,h]);return [{},g]},tx:()=>null};
  const plants=makeShanSouth(build,W.D.shan.sites,compact);
  return {mesh,words,walls,plants,sheets,parts};
}
const full=render(false),compact=render(true);

test('All three bilingual plates and both end gardens stay inside residential 山泉居',()=>{
  assert.deepEqual(makeShanSouth({},[]),[]);
  assert.equal(data.zones[4][0],'山泉居');
  assert.deepEqual(full.words,['六   街','6TH STREET','七   街','7TH STREET']);
  assert.equal(full.mesh.shanSouth.nv,24);
  assert.deepEqual(compact.words,full.words);
  assert.deepEqual(compact.walls,full.walls);
  assert.deepEqual(compact.plants,full.plants);
  assert.equal(full.parts.filter(([,x,,,w])=>w===.506).length,8);
  function check(x,z){
    assert.ok(W.inside(estate,x,z)&&W.inside(garden,x,z),[x,z].join());
  }
  for(const build of [compact,full]){
    for(const [,x,y,z,w,h,d,,r=0,rx=0] of build.parts){
      assert.ok(Number.isFinite(y)&&Math.min(w,h,d)>0);
      const v=(Math.abs(Math.sin(rx))*h+Math.abs(Math.cos(rx))*d)/2;
      for(const a of [-w/2,w/2])for(const b of [-v,v])
        check(x+a*Math.cos(r)+b*Math.sin(r),z-a*Math.sin(r)+b*Math.cos(r));
    }
    for(const b of Object.values(build.mesh))for(let i=0;i<b.nv;i++)
      check(b.P[i*3],b.P[i*3+2]);
  }
  for(const t of full.plants){
    const r=t.k===4?2.9:t.k===2?t.s:5.6*t.s;
    for(const x of [t.x-r,t.x+r])for(const z of [t.z-r,t.z+r])check(x,z);
  }
});

test('Clear riding lines and contact heights meet the ring, the two 七街 mouths and the pool promenade',()=>{
  const {walls,plants}=full;
  const auto=shanGardens(shanSites,W.roads,W.D.items).filter(t=>t.x< -1155&&t.z>160&&t.z<228);
  for(const path of southWalks){
    const [X,Z,U,V]=path[0];
    assert.ok(southOpening((X+U)/2,(Z+V)/2));
    for(let j=1;j<path.length;j++){
      const a=path[j-1];
      for(let k=0;k<64;k++){
        const [x,z,u,v]=a.map((t,i)=>t+(path[j][i]-t)*(k+.5)/64);
        for(const offset of [-.58,0,.58]){
          const f=.5+offset/Math.hypot(x-u,z-v),X=x+(u-x)*f,Z=z+(v-z)*f;
          assert.equal(shanLift(X,Z),.16);
          assert.ok(shanBlocked({x:X,z:Z,k:1,s:.95},shanSites));
          for(const w of walls)assert.ok(gap([X,Z],w)>.53,[X,Z,...w].join());
          for(const t of [...plants,...auto])
            assert.ok(Math.hypot(t.x-X,t.z-Z)>.65,[X,Z,t.x,t.z].join());
        }
      }
    }
  }
  for(const z of [165.45,165.5,165.55])assert.equal(shanLift(-1191.36,z),.16);
  for(const d of [235.12,236.04]){
    const [x,z,u,v]=at(W.roads[22],d);
    assert.equal(southLift(x+2.43*v,z-2.43*u),0);
    assert.equal(southOpening(x+2.75*v,z-2.75*u),false);
  }
});

test('The parked cars fit their aprons, clear the posts, tree trunks and bins and stay off the road',()=>{
  assert.equal(southCars().length,3);
  for(const {x,z,s} of southCars()){
    const c=Math.cos(s),v=Math.sin(s);
    for(const r of [-1.08,1.08])for(const d of [-2.49,2.49]){
      const X=x+r*c+d*v,Z=z-r*v+d*c;
      assert.equal(southLift(X,Z),.144);
      const p=W.roads[22].p;
      for(let i=1;i<p.length;i++)assert.ok(seg(X,Z,p[i-1],p[i])[0]>3.05);
    }
    const clear=(X,Z,r)=>{
      const dx=X-x,dz=Z-z;
      const gap=Math.hypot(Math.max(0,Math.abs(dx*c-dz*v)-1.12),Math.max(0,Math.abs(dx*v+dz*c)-2.51));
      assert.ok(gap>r,[X,Z,x,z,gap].join());
    };
    for(const t of full.plants)if(t.k!==4)clear(t.x,t.z,.38);
    for(const w of full.walls)for(let j=0;j<=8;j++)
      clear(w[0]+(w[2]-w[0])*j/8,w[1]+(w[3]-w[1])*j/8,.21);
  }
});

test('Pavers follow the hillside without visible buried edges',()=>{
  let count=0;
  for(const b of [full.mesh.shanWeave,full.mesh.lane])for(let i=0;i<b.ni;i+=3){
    const p=Array.from(b.I.subarray(i,i+3),k=>b.P.subarray(k*3,k*3+3));
    count++;
    for(let j=0;j<3;j++){
      const q=p[j],r=p[(j+1)%3];
      const [x,y,z]=q.map((v,k)=>(v+r[k])/2);
      const delta=y-W.ground(x,z);
      assert.ok(delta>.085&&delta<.225,[x,z,delta].join());
    }
  }
  assert.ok(count>300);
});
