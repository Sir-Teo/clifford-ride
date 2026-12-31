import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {hupanSouth,southApronPlan} from '../hupan-south.js';

W.setData(data);
W.prepRoads();
test('the last villa faces the road and neither track has a parked car or a new obstacle',()=>{
  assert.equal(southApronPlan(data),data);
  const {D,roads}=W,apron=[],walls=[],corners=[];
  assert.deepEqual(roads[10].p[0],roads[5].p[1]);
  for(const row of [...D.items.filter(t=>t[2]===4),...D.bays])
    assert.ok(row[0]!==1616||row[1]!==8604);
  const plants=hupanSouth({D,roads,ground:W.ground,lin:W.lin,box:(m,x,y,z,w,h,d)=>corners.push([x,z,w,d]),
    cyl(){},solid:(...bounds)=>walls.push(bounds),buf:(m,x)=>({quad(...p){if(m==='white'&&x===164.6)apron.push(p.slice(0,4))}})});
  assert.equal(apron.length,8*3+3+2*12+9);
  const slabs=apron.filter(q=>q[1][2]-q[0][2]<.3&&q[2][0]-q[1][0]>.6);
  assert.equal(slabs.length,27);
  const left=slabs.slice(3,15),right=slabs.slice(15);
  for(const [i,l] of left.entries()){
    const r=right[i];
    assert.ok(l[1][0]<l[0][0]&&r[1][0]>r[0][0]);
    assert.ok(l[3][0]<r[0][0]&&l[2][0]<r[1][0]);
    assert.ok(l[1][0]>161.86&&r[2][0]<167.32);
    if(i)assert.ok(l[0][2]>left[i-1][1][2]);
  }
  assert.ok(right[0][0][0]-left[0][3][0]<.04);
  assert.ok(right.at(-1)[1][0]-left.at(-1)[2][0]>3.3);
  const drain=apron.at(-9);
  assert.ok(drain[0][0]>right[8][2][0]&&drain[2][0]<167.32);
  for(const [x,y,z] of apron.flat()){
    assert.ok(z>861.1&&z<=865.52);
    const above=y-W.ground(x,z)-W.roadY(7);
    assert.ok(above>.017&&above<.036);
  }
  for(const [x,z,w,d] of [...walls,...corners,...plants.map(t=>[t.x,t.z,1,1])]){
    assert.ok(Math.abs(x-164.6)-w/2>2.75);
    assert.ok(z+d/2<865.6);
  }
  assert.ok(corners.some(([x,z,w])=>x>180&&z>855&&w>27));
});

test('both southern globes have a raised hoop and four ribs within the original triangle budget',()=>{
  const lamps=new Map([[161.27,[]],[167.94,[]]]);
  hupanSouth({...W,box(){},cyl(){},solid(){},buf:(m,x,z)=>({
    quad(a,b,c,d,n){
      if(!lamps.has(x))return;
      const points=[a,b,c,d].map(([X,Y,Z])=>[X-x,Y-W.ground(x,z),Z-z]);
      assert.ok(Math.abs(Math.hypot(...n)-1)<1e-6);
      lamps.get(x).push({m,points});
    }
  })});
  for(const faces of lamps.values()){
    assert.ok(faces.length*2<=288);
    const hoop=faces.filter(({m,points:p})=>m==='metal'&&Math.abs(p[0][1]-3.235)<1e-6);
    assert.equal(hoop.length,12);
    const ribs=faces.filter(({m,points:p})=>m==='metal'&&Math.abs(p[0][1]-3.13)<1e-6);
    assert.equal(ribs.length,4);
    for(const {points:p} of ribs)assert.ok(Math.abs(p[1][1]-3.26)<1e-6);
    const shell=faces.filter(({m,points:p})=>m==='white'&&p[0][1]>2.9);
    assert.equal(shell.length,54);
    assert.ok(shell.every(({points})=>points.every(([x,,z])=>Math.hypot(x,z)<.265)));
  }
});

test('both pavement shoulders descend to the lawn without lowering the opposite pavement',async()=>{
  const {roadIndex,roadLift}=await import('../navigation.js');
  const {roadH}=roadIndex(W.roads);
  const lift=(x,z)=>roadLift(roadH,x,z,W.roadY);
  for(const z of [863.6,864.5,865.5])for(const side of [-1,1]){
    let last=lift(164.6,z);
    assert.equal(last,.13);
    for(let i=1;i<=50;i++){
      const h=lift(164.6+side*i/10,z);
      assert.ok(h>=last&&h-last<.011,[i,z,h,last]);
      last=h;
    }
    assert.equal(last,.26);
  }
  assert.equal(lift(164.6,875.4),.26);
  assert.equal(lift(164.6,869),.15);
});
