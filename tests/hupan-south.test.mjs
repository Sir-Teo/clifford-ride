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
    cyl(){},solid:(...bounds)=>walls.push(bounds),buf:m=>({quad(...p){if(m==='white')apron.push(p.slice(0,4))}})});
  assert.equal(apron.length,8*(3+4));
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
