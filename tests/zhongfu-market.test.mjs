import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {fuyiBlocked,fuyiLift} from '../fuyi.js';
import {squareDrive} from '../zhongfu-square.js';
import {makeZhongfu,zhongfuWall} from '../zhongfu-market.js';

W.setData(data);
W.prepRoads();
const {D}=W;
const meshes={},boxes=[],drums=[],solids=[];
const site={...W,tops:roofs,buf:m=>meshes[m]??=new W.Buf(),box:(...q)=>boxes.push(q),
  cyl:(...q)=>drums.push(q),solid:(...q)=>solids.push(q)};
const items=makeZhongfu(site);

test('the northern shops and western service lane lose only the registered default fronts',()=>{
  const edges={1705:[2,6,7,8],1706:[0,3,4],1709:[0],1712:[0]};
  const matches=p=>p.map((q,i)=>i).filter(i=>zhongfuWall(D,p,i));
  const targets=roofs.filter(t=>matches(t.p).length);
  assert.equal(targets.length,4);
  for(const [id,want] of Object.entries(edges)){
    const b=D.buildings[id],r=b[4];
    const p=Array.from({length:r.length/2},(_,i)=>[r[i*2]/10,r[i*2+1]/10]);
    assert.deepEqual(matches(p),want);
    assert.ok(targets.some(t=>JSON.stringify(t.p)===JSON.stringify(p)));
    const moved=b.with(4,r.with(0,r[0]+1));
    assert.equal(zhongfuWall({...D,buildings:D.buildings.with(+id,moved)},p,want[0]),false);
    assert.equal(zhongfuWall({...D,fuyi:false},p,want[0]),false);
    assert.equal(zhongfuWall(D,p.with(0,[p[0][0],p[0][1]+.1]),want[0]),false);
  }
  assert.deepEqual(makeZhongfu({...site,D:data}),[]);
});

test('bank tower, blue rings, shop signs, shaded windows and paving have valid winding and texture coordinates',()=>{
  for(const [name,b] of Object.entries(meshes)){
    const original=b.I.slice(0,b.ni);
    b.orient();
    assert.deepEqual(b.I.subarray(0,b.ni),original,name);
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.U.subarray(0,b.nv*2).every(Number.isFinite));
    if(name==='zhongfu')assert.ok(b.U.subarray(0,b.nv*2).every(u=>u>=0&&u<=1));
    if(name==='zhongfuWindow')assert.ok(b.U.subarray(0,b.nv*2).every((u,i)=>u>=0&&u<(i%2?1.001:8)));
  }
  assert.equal(drums.filter(q=>q[4]===1.39).length,2);
  assert.equal(drums.filter(q=>q[4]===.091).length,18);
  assert.ok(meshes.foyer.ni>1500&&meshes.zhongfu.ni>200&&meshes.zhongfuWindow.ni>60);
  assert.ok(boxes.length<1100&&meshes.pave.ni/3<9500&&drums.length<=64);
  for(const q of boxes)assert.ok(q.slice(4,7).every(d=>d>0));
});

test('the three forecourt approaches clear bollards, barriers, palms, arcade piers and parked rows',()=>{
  for(const [k,n] of [[4,20],[1,4],[5,17]])assert.equal(items.filter(p=>p.k===k).length,n);
  assert.equal(solids.filter(q=>q[2]===.49).length,5);
  for(const {x,z} of items){
    assert.ok(W.roadGap(x,z)>6);
    assert.equal(fuyiLift(x,z),.089);
    assert.ok(fuyiBlocked({x,z,k:0}));
  }
  const vehicles=items.filter(p=>p.k!==1).map(p=>[p.x,p.z,p.k===4?2.1:.68,p.k===4?5.2:1.9,p.s]);
  for(const [a,b,c,d] of [[-549.66,-733.15,-604,-733.15],[-604,-732.3,-540,-732.3],[-550.3,-768.7,-550.3,-735.67]]){
    for(let i=0;i<=175;i++){
      const x=a+(c-a)*i/175,z=b+(d-b)*i/175;
      assert.equal(fuyiLift(x,z),.089);
      for(const [X,Z,w,l,h=0] of [...solids,...vehicles]){
        const dx=x-X,dz=z-Z;
        const m=Math.abs(dx*Math.cos(h)-dz*Math.sin(h))-w/2;
        const n=Math.abs(dx*Math.sin(h)+dz*Math.cos(h))-l/2;
        assert.ok(Math.max(m,n)>.66,`solid at ${X},${Z}`);
      }
    }
  }
  assert.equal(fuyiLift(-600,-782),0);
  assert.equal(fuyiLift(-590,-711),0);
});

test('the delivery aisle connects around both ends of the parked rows',()=>{
  for(let x=-606;x<=-549;x+=.25)assert.ok(squareDrive(x,-734));
  for(const x of [-590,-549]){
    for(let z=-734;z>=-760;z-=.25)assert.ok(squareDrive(x,z));
  }
  for(const [x,z] of [[-568,-742],[-568,-749],[-568,-728],[-541,-731],[-619,-739],[-590,-780]])
    assert.equal(squareDrive(x,z),false);
});
