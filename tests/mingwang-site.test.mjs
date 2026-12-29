import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {mingwangModel,mingwangLook,mingwangBlocked,shopRings,podiumRings,
  courtRings,arcade,westPad,eastPad,crownHeights} from '../mingwang-site.js';

W.setData(data);
W.prepRoads();

test('the approved tower and court overlay needs the exact five footprints, street edges and elevation grid',()=>{
  assert.ok(W.D.mingwang);
  assert.equal(data.mingwang,undefined);
  assert.equal(mingwangModel({ ...data,mingwang:false }).mingwang,false);
  for(const id of [103,104,105,106,923,924]){
    const b=data.buildings[id],changed=b.with(4,b[4].with(3,b[4][3]+1));
    const d={...data,buildings:data.buildings.with(id,changed)};
    assert.equal(mingwangModel(d),d);
  }
  for(const id of [437,568,615,616]){
    const r=data.roads[id],changed=r.with(5,r[5].with(0,0));
    const d={...data,roads:data.roads.with(id,changed)};
    assert.equal(mingwangModel(d),d);
  }
  for(const terrain of [{step:6},{nx:400},{nz:300}]){
    const d={...data,terrain:{...data.terrain,...terrain}};
    assert.equal(mingwangModel(d),d);
  }
  assert.deepEqual(Object.values(crownHeights),[178.3,177.45,177.45,177.45,177.93]);
});

test('tower skirts, the L, four connecting galleries and courts fit between roads and leave the new forecourt bay row clear',()=>{
  assert.equal(shopRings.length,11);
  assert.equal(podiumRings.length,7);
  for(const p of [...shopRings,...courtRings])for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[X,Z]=p[(i+1)%p.length];
    for(let t=0;t<1;t+=.02){
      const q=[x+t*(X-x),z+t*(Z-z)];
      assert.ok(W.roadGap(...q)>2,q.join());
      assert.ok(mingwangBlocked({x:q[0],z:q[1],k:0}));
    }
  }
  assert.ok(W.inside(arcade,640,-677)&&!W.inside(arcade,684,-675));
  assert.ok(W.inside(eastPad,702,-648)&&W.inside(westPad,662,-645));
  for(const [x,z,k] of data.items)if(k>=3)assert.ok(!mingwangBlocked({x:x/10,z:z/10,k}));
});

test('deck and street presets share the real map axes and do not override the yard',()=>{
  assert.equal(mingwangLook('#busyard'),undefined);
  assert.equal(mingwangLook('#mingwang'),undefined);
  for(const hash of ['#sunken','#hongfuview']){
    const {x,z,d,yaw,p}=mingwangLook(hash);
    const eye=[x+d*Math.sin(yaw)*Math.cos(p),z+d*Math.cos(yaw)*Math.cos(p)];
    for(const i of Object.keys(crownHeights))assert.ok(!W.inside(W.pts(data.buildings[i][4]),...eye));
  }
});

test('616 keeps an open approach while its six bay slots follow the angled row west of the garage',async()=>{
  const {obstructedParking}=await import('../parking-clearance.js');
  const occupied=obstructedParking(W.D.items);
  const mapped=mingwangModel(data);
  const moved=mapped.items.filter((t,i)=>t[2]===4&&t!==data.items[i]);
  assert.equal(moved.length,6);
  assert.equal(mapped.items.length,data.items.length);
  for(const [x,z,,a] of moved){
    assert.ok(!occupied(x,z));
    const bay=W.D.bays.find(([X,Z])=>X===x&&Z===z);
    assert.ok(bay&&Math.abs(Math.sin((a-bay[2])/100))<.002);
    for(const [X,Z] of moved)if(X>x&&z===Z)
      assert.ok((X-x)/10*Math.cos(bay[2]/100)>3.5,'painted bays overlap');
    const c=Math.cos(a/100),s=Math.sin(a/100);
    for(const side of [-1.08,1.08])for(const end of [-2.55,2.55]){
      const u=x/10+side*c+end*s,v=z/10-side*s+end*c;
      assert.ok(W.roadGap(u,v)>1.1);
      assert.ok(Math.abs(u-667)>.85);
    }
  }
  const near=([x,z])=>x>7240&&x<7550&&z< -6180&&z> -6320;
  assert.ok(!W.D.items.some(t=>t[2]===4&&near(t)));
  assert.ok(!W.D.bays.some(near));
});
