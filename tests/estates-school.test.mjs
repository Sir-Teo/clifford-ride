import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {mapPlaces} from '../navigation.js';
import {mapFootprints} from '../ride-charts.js';
import {estatesSchoolModel,estatesBlocked,estatesLift,estatesMap,makeEstatesSchool} from '../estates-school.js';
import {estatesTrip,estatesSpeed,estatesView} from '../estates-ride.js';
import {cultureTrip,cultureSpeed,cultureView} from '../culture-ride.js';

W.setData(raw);W.prepRoads();
const {D,ground,roads}=W;
const {estatesSchool,cultureClub}=D;
test('The school model is applied once against the seven known rings, roads, fields and POI',()=>{
  assert.equal(estatesSchool.old.length,7);
  assert.equal(estatesSchool.plan.length,11);
  assert.equal(estatesSchoolModel(D),D);
  assert.equal(D.buildings[5783],raw.buildings[5783]);
  assert.equal(raw.pois[1][0],'祈福新村学校');
  assert.equal(raw.pois[9][0],'阳光会所');
  assert.equal(D.pois[9][0],'祈福文化会所网球场');
  const pin=mapPlaces(D,W.roads).find(p=>p.en==='Clifford Estates School');
  assert.deepEqual([pin.zh,pin.x,pin.z],['祈福新邨学校',-688,-121]);
  for(const data of [{},{...raw,pois:[]},{...raw,areas:[]},{...raw,roads:[]},{...raw,sport:[]},
    ...[5765,5771,5780,5781,5782,5783,5784].map(i=>({...raw,buildings:raw.buildings.with(i,null)}))]){
    assert.equal(estatesSchoolModel(data),data);
  }
});

const tops=[],signs=[],boxes=[],panels={},walls=[],goals=[],hoops=[],patches=[],solids=[];
const plants=makeEstatesSchool({tops,walls,ground,lin:W.lin,box:(...a)=>boxes.push(a),
  buf:k=>panels[k]??=new W.Buf(),sign:(...a)=>signs.push(a),cyl(){},ball(){},
  solid:(...a)=>solids.push(a),schoolGoal:(...a)=>goals.push(a),hoop:(...a)=>hoops.push(a),
  patch:(...a)=>patches.push(a),fence(path){for(let i=1;i<path.length;i++)walls.push([...path[i-1],...path[i]])}
},estatesSchool);

test('The school and club plans agree with terrain and final building batches',()=>{
  const site=[...tops,...cultureClub.plan.map(b=>({p:W.pts(b[4])}))];
  for(const polys of [mapFootprints(W),mapFootprints({...W,tops:site})]){
    const rings=polys.map(p=>JSON.stringify(p));
    for(const b of [...estatesSchool.plan,...cultureClub.plan])
      assert.equal(rings.filter(r=>r===JSON.stringify(W.pts(b[4]))).length,1);
    for(const b of estatesSchool.old){
      if(!estatesSchool.plan.some(q=>q[4].join()===b[4].join()))
        assert.ok(!rings.includes(JSON.stringify(W.pts(b[4]))));
    }
  }
  assert.equal(tops.length,11);
  assert.ok(tops.every(t=>t.estatesSchool));
  assert.ok(tops.filter(t=>t.general&&t.floors===6).length===1);
  assert.equal(tops.filter(t=>t.floors===6).length,1);
  for(const [i,t] of tops.entries()){
    assert.deepEqual(t.p,W.pts(estatesSchool.plan[i][4]));
    assert.ok(t.p.every(p=>W.roadGap(...p)>1.6));
  }
});
test('The photograph-based frontage faces the garden and leaves an open doorway approach',()=>{
  for(const caption of ['2','综 合 楼    GENERAL BUILDING','祈 福 新 邨 学 校','CLIFFORD ESTATES SCHOOL']){
    const s=signs.find(([label,x,y,z])=>label===caption&&z>-20);
    assert.ok(s&&s[4]===Math.PI&&s[3]<-13.5&&Math.abs(s[1]+688)<1.6,caption);
  }
  for(const [,x,y,z,w,h,d] of boxes)assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
  const nearGate=raw.items.filter(([x,z])=>x>-6930&&x<-6830&&z>=-1270&&z<=-1200);
  assert.ok(nearGate.some(t=>t[2]===4));
  for(const [x,z,k] of nearGate)assert.ok(estatesBlocked({x:x/10,z:z/10,k}));
  assert.ok(!estatesBlocked({x:-695.3,z:-126,k:4}));
});
test('The bicycle can pass through the north fence, ride around the circular garden and reach the canopy',()=>{
  const via=[[-688,-127],[-688,-105],[-688,-74],[-694,-63],[-702,-56],[-705,-47],[-705,-34],[-701,-25],[-694,-20],[-688,-18.5],[-688,-15]];
  for(let i=1;i<via.length;i++){
    const [x,z]=via[i-1],[X,Z]=via[i];
    for(let k=0;k<=100;k++){
      const u=x+(X-x)*k/100,v=z+(Z-z)*k/100;
      const at=u.toFixed(2)+','+v.toFixed(2);
      if(v>=-123.4)assert.ok(estatesLift(u,v,ground)>.07,'paving '+at);
      for(const [a,b,c,d]of walls){
        const dx=c-a,dz=d-b;
        const t=Math.min(1,Math.max(0,((u-a)*dx+(v-b)*dz)/(dx*dx+dz*dz||1)));
        assert.ok(Math.hypot(u-a-t*dx,v-b-t*dz)>.63,'wall '+at);
      }
      for(const [a,b,w,d]of solids)assert.ok(Math.abs(u-a)>w/2+.63||Math.abs(v-b)>d/2+.63,'solid '+at);
      assert.ok(!plants.some(t=>t.k!==2&&Math.hypot(u-t.x,v-t.z)<1.2),'tree '+at);
    }
  }
});
test('The south-east courts and oval now have one set of equipment',()=>{
  assert.equal(estatesMap.hoops.length,4);
  assert.equal(estatesMap.tennis.length,2);
  assert.equal(hoops.length,8);
  assert.equal(goals.length,2);
  assert.deepEqual(goals.map(([x,,z])=>[x,z]),[[-551,-74.8],[-551,34]]);
  assert.equal(patches.filter(([x,z])=>x===-597&&z===-110).length,1);
  for(const [x,z] of hoops)assert.ok(estatesLift(x,z,ground)>.07);
});
test('Both guided rides stay on their public roads and stop looking into the correct gate',()=>{
  for(const [make,speed,look,ids,len,x,z] of [
    [estatesTrip,estatesSpeed,estatesView,[243,20],305.56,-688,-128.8],
    [cultureTrip,cultureSpeed,cultureView,[174],76.07,699.23,-371.9]]){
    assert.equal(make([]),null);
    const t=make(roads);
    assert.ok(speed<2.1&&Math.abs(t.length-len)<.02);
    assert.deepEqual(t.segments.map(s=>s.r.i),ids);
    const [X,Z]=t.point(t.length);
    assert.ok(Math.hypot(X-x,Z-z)<.6);
    let pan=0;
    for(let s=0;s<=t.length;s+=.25){
      const [u,v]=t.point(s);
      assert.equal(estatesLift(u,v,ground),0);
      const view=look(s,t.length-s);
      assert.ok(Math.abs(pan-view.pan)<.03);
      pan=view.pan;
    }
    assert.ok(pan< -1.5);
  }
});
