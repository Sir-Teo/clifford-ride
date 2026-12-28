import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {makeShanFifth} from '../shan-fifth.js';
import {fifthLine,fifthClear,fifthZ} from '../shan-fifth-plan.js';
import {shanSites} from '../shan-site.js';
import {shanBlocked,shanGardens} from '../shan-gardens.js';
import {shanCars,shanShade} from '../shan-parking.js';
import {yuePoint} from '../yue-site.js';

W.setData(data);W.prepRoads();
const r=W.roads[12],estate=W.pts(data.estate[0]),district=W.pts(data.zones[4][3]);
function inside(x,z){
  assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z),[x,z].join());
}

function render(compact){
  const walls=[],boxes=[],words=[],mesh={};
  const g=new Proxy({fillText:s=>words.push(s)},{get:(t,k)=>t[k]??(()=>{})});
  const plants=makeShanFifth({ground:W.ground,mats:{},lin:W.lin,walls,
    cv:()=>[{},g],tx:()=>null,box:(...v)=>boxes.push(v),buf:k=>mesh[k]??=new W.Buf()},shanSites,compact);
  return {walls,plants,boxes,words,mesh};
}

test('The two ends of the 五街 curve still meet the original roads, with the entire walk behind the gates',()=>{
  assert.deepEqual(r.p.slice(1),fifthLine);
  assert.deepEqual(map.roads[12].p,r.p);
  assert.deepEqual(r.p[1],W.roads[13].p[0]);
  assert.deepEqual(r.p.at(-1),W.roads[13].p.at(-1));
  assert.ok(Math.abs(r.len-r.L[1]-124.71)<.01);
  for(const [x,z] of fifthLine){
    inside(x,z);
    assert.ok(Math.abs(fifthZ(x)-z)<1e-6);
  }
  assert.deepEqual(data.roads[12][5],[-11634,1416,-11889,1067,-13129,1048]);
  for(const s of shanSites.filter(s=>s.row==='w3'))for(const t of [-1.47,0,1.47]){
    const [x,z]=yuePoint(s,t,s.edge(t));
    assert.ok(Math.abs(z-fifthZ(x,-2.73))<1e-6);
  }
});

test('All fifteen diagonal car and bay templates clear the path, preserving the diagonal drive',()=>{
  for(const list of [data.bays,data.items.filter(v=>v[2]===4)]){
    const cleared=list.filter(([x,z])=>fifthClear({x:x/10,z:z/10,k:4}));
    assert.equal(cleared.length,15);
    for(const [X,Z] of cleared){
      const x=X/10,z=Z/10;
      inside(x,z);
      assert.ok(shanBlocked({x,z,k:4},shanSites));
      assert.ok(x< -1198);
    }
  }
  assert.equal(fifthClear({x:-1184.6,z:117.6,k:4}),false);
});

test('Both directions pass the striped posts and scooter rows, with an open link to every entrance',()=>{
  const {walls,plants,mesh,boxes,words}=render(true),full=render(false);
  assert.deepEqual(plants,full.plants);
  assert.deepEqual(walls,full.walls);
  assert.deepEqual(words,['五   街','5TH STREET']);
  assert.equal(mesh.shanFifthPlate.nv,8);
  assert.equal(plants.filter(t=>t.k===5).length,16);
  for(const t of plants){
    if(t.k===5)for(const axle of [.662,-.57]){
      const x=t.x+Math.sin(t.s)*axle,z=t.z+Math.cos(t.s)*axle;
      assert.ok(z>fifthZ(x,-2.67)&&z<fifthZ(x,-1.12),[x,z].join());
    }
    const rad=t.k===5?1.3:t.k===2?t.s:t.s*5;
    for(const dx of [rad,-rad])for(const dz of [rad,-rad])inside(t.x+dx,t.z+dz);
  }
  for(const [,x,y,z,w,h,d] of boxes){
    assert.ok(Number.isFinite(y)&&Math.min(w,h,d)>0);
    inside(x,z);
  }
  const trees=shanGardens(shanSites,W.roads,W.D.items).filter(t=>t.k<2&&t.x< -1190&&t.z>90&&t.z<118);
  const all=[...plants,...trees,...shanShade()];
  function free(x,z){
    for(const t of all){
      const d=Math.hypot(x-t.x,z-t.z);
      assert.ok(d>(t.k===5?1.37:.8),[x,z,t.x,t.z,d].join());
    }
    for(const [a,b,u,v] of walls)assert.ok(seg(x,z,[a,b],[u,v])[0]>.5,[x,z,a,b,u,v].join());
  }
  for(let x=-1192.85;x> -1310;x-=.15)
    for(const offset of [-.62,0,.62])free(x,fifthZ(x,offset));
  for(const s of shanSites.filter(s=>s.row==='w3')){
    for(let v=s.sill;v<=s.reach+3;v+=.16)for(const u of [-.65,.65])free(...yuePoint(s,u,v));
  }
});

test('The brick and grass strips follow both generated meshes and keep the light border on the north side',()=>{
  for(const compact of [true,false]){
    const b=W.buf('shanFifth',-1247,106),first=b.nv,start=b.ni;
    W.makeRoads([],compact);
    let north=0,south=0;
    for(let i=first;i<b.nv;i++){
      const [x,y,z]=b.P.subarray(i*3,i*3+3),u=b.U[i*2];
      inside(x,z);
      if(z<fifthZ(x)-2.4){assert.ok(u>.9);north++}
      if(z>fifthZ(x)+2.4){assert.ok(u<.1);south++}
      assert.ok(y-W.ground(x,z)>.05,[x,y,z].join());
    }
    assert.ok(b.ni-start>220&&north>50&&south>50);
    assert.equal(W.mats.shanFifth.map.image.data.length,264*288*4);
  }
});

test('Two glazed stacks frame the split service windows, staggered condensers and cabinet in both views',()=>{
  const site=shanSites[14],a=site.x+site.width/2,c=a-site.cut;
  assert.equal(site.source,5442);
  for(const compact of [true,false]){
    const {boxes,walls,plants,mesh}=render(compact);
    const stacks=boxes.filter(([,x,,,w,h,d])=>x>c&&x<a&&d===.822&&h>17);
    assert.equal(stacks.length,2);
    for(const [,x,y,z,w,h,d] of stacks){
      assert.ok(Math.abs(z-site.z)-d/2>.94&&x+w/2<a-1.2&&x-w/2>c+.32);
      for(const dx of [-w/2,w/2])for(const dz of [-d/2,d/2])inside(x+dx,z+dz);
      assert.ok(walls.some(([X,Z,U,V])=>Math.abs(X-x-w/2)<1e-6&&Math.abs(V-Z)>.82));
    }
    const units=boxes.filter(([,x,,,w,h])=>w===.384&&h===.532&&x>c&&x<c+.5);
    assert.equal(units.length,8);
    for(const [,x,y,z] of units)assert.ok(Math.abs(z-site.z)+.361<.94);
    assert.ok(Math.abs(units[0][2]-units[1][2])>.25);
    assert.equal(mesh.yueGuard.nv,8);
    const [plate]=boxes.filter(([,x,,,w,h,d])=>x>c&&w===.028&&h===.191&&d===.516);
    const [,x,y,z]=plate;
    assert.ok(z>site.z&&x<c+.5&&Math.abs(y-W.ground(x,z)-.756)<.05);
    assert.equal(boxes.filter(([m,x,,,w])=>m==='white'&&x===-1200.43&&w===.194).length,3);
    const row=shanCars().filter(t=>Math.abs(t.x+1195)<1&&t.z>76&&t.z<97);
    assert.deepEqual(row.map(t=>t.parkModel),[2,0,3,0,1]);
    assert.equal(row.filter(t=>t.samplePaint).length,3);
    const shrubs=plants.filter(t=>t.k===2&&Math.abs(t.z-site.z)<4);
    assert.equal(shrubs.length,11);
    for(const t of row){
      assert.ok(Math.sin(t.s)>.99);
      for(const p of shrubs)assert.ok(t.x-2.6>p.x+p.s);
    }
  }
});
