import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {fuyiLift} from '../fuyi.js';
import {zhongfuSite} from '../zhongfu-site.js';
import {zhongfuDeck} from '../zhongfu-deck.js';

W.setData(data);
W.prepRoads();
const {D}=W;
function build(compact){
  const meshes={},boxes=[],drums=[],solids=[];
  const items=zhongfuDeck({...W,tops:roofs,compact,buf:m=>meshes[m]??=new W.Buf(),
    box:(...q)=>boxes.push(q),cyl:(...q)=>drums.push(q),solid:(...q)=>solids.push(q)});
  return {meshes,boxes,drums,solids,items};
}

test('retain the original market record and replace only the overlapping roof',()=>{
  assert.equal(D.zhongfu.old,D.buildings[1708]);
  for(const i of [1707,1708,1709]){
    const b=D.buildings[i],p=b[4];
    assert.equal(zhongfuSite({...D,buildings:D.buildings.with(i,b.with(4,p.with(0,p[0]+1)))}),undefined);
    const original=roofs.some(t=>t.p.join()===W.pts(p).join());
    assert.equal(original,i!==1708);
  }
  assert.ok(roofs.some(t=>t.p.join()===D.zhongfu.west.join()));
  assert.deepEqual(zhongfuDeck({D:data}),[]);
});

for(const compact of [true,false]){
  const {meshes,boxes,drums,solids,items}=build(compact);
  test('open vaults, signs, cross-lane bridge and three court nets, compact='+compact,()=>{
    assert.equal(solids.filter(a=>a[2]===.644).length,91);
    assert.equal(boxes.filter(a=>a[4]===12.7&&a[0]==='white').length,3);
    assert.equal(boxes.filter(a=>a[4]===19.26).length,1);
    assert.equal(items.filter(a=>a.k===4).length,50);
    assert.ok(boxes.length<1650&&drums.length<150);
    for(const q of boxes)assert.ok(q.slice(1,7).every(Number.isFinite)&&q.slice(4,7).every(d=>d>0));
    for(const q of drums)assert.ok(q.slice(1,6).every(Number.isFinite)&&q[4]>0&&q[5]>0);
    for(const b of Object.values(meshes)){
      assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
      assert.ok(b.U.subarray(0,b.nv*2).every(Number.isFinite));
    }
    assert.ok(Object.values(meshes).reduce((n,m)=>n+m.ni/3,0)<12500);
  });

  test('both drive-through aisles stay open and vehicles clear the columns, compact='+compact,()=>{
    const vehicles=items.map(({x,z,k,s})=>[x,z,k===4?2.12:.572,k===4?4.96:1.822,s]);
    function clearance(x,z,w,d,s,against){
      assert.equal(fuyiLift(x,z),.103);
      for(const [a,b,r,l,h=0] of against){
        const c=Math.abs(Math.cos(h-s)),t=Math.abs(Math.sin(h-s));
        const u=Math.abs((x-a)*Math.cos(h)-(z-b)*Math.sin(h))-(r+w*c+d*t)/2;
        const v=Math.abs((x-a)*Math.sin(h)+(z-b)*Math.cos(h))-(l+w*t+d*c)/2;
        assert.ok(Math.max(u,v)>0,'obstruction at '+[x,z,a,b]);
      }
    }
    for(const [x,z,w,d,s] of vehicles)clearance(x,z,w,d,s,solids);
    const hazards=[...vehicles,...solids];
    for(let i=0;i<=200;i++){
      clearance(-546.3,-469-110*i/200,1.45,1.45,0,hazards);
      clearance(-541.6-65.4*i/200,-533.5,1.45,1.45,0,hazards);
    }
  });
}
