import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {cultureClubModel,makeCultureClub,cultureClubMap as plan,cultureClubBlocked,cultureClubLift} from '../culture-club.js';

W.setData(data);
W.prepRoads();
const d=cultureClubModel(data),site=d.cultureClub;
const panels={},boxes=[],signs=[],walls=[],tops=[],solids=[],mats={},patches=[];
const plants=makeCultureClub({ground:W.ground,lin:W.lin,buf:k=>panels[k]??=new W.Buf(),
  box:(...a)=>boxes.push(a),cyl:(...a)=>boxes.push(a),solid:(...a)=>solids.push(a),
  sign:(...a)=>signs.push(a),speck:()=>{},patch:(x,z,X,Z,px,draw,lift)=>{
    draw(new Proxy({}, {get:(t,k)=>t[k]??(()=>{})}),X-x,Z-z);
    patches.push([x,z,X,Z,lift]);
  },walls,tops,mats},site);

test('west hall preserves its source and the added north hall yields to newer geometry',()=>{
  assert.equal(site.old,data.buildings[5766]);
  assert.equal(d.buildings,data.buildings);
  assert.equal(cultureClubModel(d),d);
  assert.equal(tops.length,2);
  assert.deepEqual(tops[0].p,W.pts(site.old[4]));
  for(const t of tops)assert.ok(t.cultureClub&&t.floors===2&&t.lo<t.top);
  const buildings=data.buildings.slice();
  buildings[5766]=structuredClone(site.old);
  buildings[5766][4][0]++;
  for(const src of [{...data,buildings},{...data,roads:[]},{...data,pools:[]},{...data,sport:[]},
    {...data,buildings:[...data.buildings,site.plan[1]]}])assert.equal(cultureClubModel(src),src);
});

test('two doubles courts and the crosswise basketball pair plus shorter eastern court',()=>{
  assert.equal(plan.tennis.length,2);
  assert.equal(plan.courts.length,3);
  assert.equal(solids.filter(s=>s[2]===.38&&s[3]===.38).length,6);
  assert.ok(signs.some(([t])=>t==='祈福文化会所网球场'));
  for(const [[x,z],,[X,Z]] of plan.tennis){
    assert.ok(Math.abs(X-x-10.97)<.001&&Math.abs(Z-z-23.77)<.001);
  }
  assert.deepEqual(plan.courts.map(([[x,z],,[X,Z]])=>X-x>Z-z),[true,true,false]);
  for(const court of [...plan.tennis,...plan.courts])for(const [x,z] of court){
    assert.equal(cultureClubLift(x,z,W.ground),.104);
    assert.ok(patches.some(([a,b,c,d,l])=>x>=a&&x<=c&&z>=b&&z<=d&&l===.104));
  }
  assert.ok(mats.cultureMesh.alphaTest>0&&mats.cultureGlass.transparent);
  for(const mesh of Object.values(panels))assert.ok(mesh.P.subarray(0,mesh.nv*3).every(Number.isFinite));
});

test('walls clear the retained pool apron, streets and two open approaches',()=>{
  for(const [a,b,c,d] of walls)for(let i=0;i<=100;i++){
    const x=a+(c-a)*i/100,z=b+(d-b)*i/100;
    assert.ok(W.roadGap(x,z)>2.1,[x,z]);
    assert.ok(x<639.2||x>668.8||z< -444.8||z> -390.2);
    if(z> -394)for(const u of [699.5,731.5])assert.ok(Math.abs(x-u)>1.75);
  }
  for(const x of [699.5,731.5]){
    assert.equal(cultureClubLift(x,-388,W.ground),.085);
    assert.ok(cultureClubBlocked({x,z:-388,k:0}));
    assert.ok(!cultureClubBlocked({x,z:-388,k:4}));
  }
  assert.ok(plants.length>plan.trees.length);
  assert.ok(plants.every(({k})=>[0,1,2].includes(k)),'Landscape items must never spawn parked vehicles');
  for(const {x,z} of plants)assert.ok(W.roadGap(x,z)>2.1,[x,z]);
});

test('runtime model keeps the hall plinths above grade and the original street parking intact',()=>{
  assert.equal(W.D.cultureClub.old,W.D.buildings[5766]);
  for(const {p,lo,top} of tops){
    for(const [x,z] of p){
      const step=lo-W.ground(x,z);
      assert.ok(step>=0&&step<.4);
    }
    assert.ok(top>lo+7&&top<lo+10);
  }
  for(const [mat,x,y,z,w,h] of boxes){
    assert.ok(mat&&[x,y,z,w,h].every(Number.isFinite)&&w>0&&h>0);
  }
  for(const [u,v,k] of data.items){
    const x=u/10,z=v/10;
    if(k!==4||x<600||x>765||z< -487||z> -365)continue;
    assert.ok(!cultureClubBlocked({x,z,k}));
    for(const p of plan.trees)assert.ok(Math.hypot(p.x-x,p.z-z)>3);
  }
});
