import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {aquPassage,aquPassageLift,passageVerge} from '../aqu-passage.js';
import {aquSites} from '../aqu-site.js';
import {aquBlocked,aquTrees,aquCars} from '../aqu-parking.js';

W.setData(data);W.prepRoads();

test('13S walk connects the two lane edges inside the tree and terrace clearance',()=>{
  const old=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>t.k<=2&&!aquBlocked(t));
  passageVerge(old);
  const items=[...old,...aquTrees(),...aquCars()].filter(t=>Math.abs(t.x-1066.84)<4&&t.z< -45&&t.z> -87);
  const sites=aquSites.filter(s=>s.n===13);
  for(const r of [W.roads[699],W.roads[700]]){
    const [[a,b],[c,d]]=r.p.slice(-2),z=b+(d-b)*(1066.84-a)/(c-a);
    assert.equal(aquPassageLift(1066.84,z),0);
    assert.ok(Math.abs(Math.abs(z-(r.i===699?-48.575:-83.941))-r.w/2)<.03);
  }
  for(let z=-83.94;z< -48.58;z+=.1)for(const x of [1066.06,1066.84,1067.62]){
    assert.equal(aquPassageLift(x,z),.209);
    assert.ok(!sites.some(s=>W.inside(s.p,x,z)));
    for(const t of items)assert.ok(Math.hypot(x-t.x,z-t.z)>(t.k===4?2.5:t.k===2?.35:.85));
  }
});

test('paving and foot height match through the rise on the garden passage',()=>{
  const p=new W.Buf();
  const lamps=[];
  aquPassage({...W,buf:()=>p,put(){},at(){},cyl(){},solid(){},canopyLamps:lamps});
  assert.equal(lamps.length,1);
  assert.ok(lamps[0].x<1065.6);
  assert.equal(p.ni/3,124);
  for(let i=0;i<12;i++){
    const a=i*60;
    const [x,y,z]=p.P.subarray(a,a+3),[X,Y,Z]=p.P.subarray(a+6,a+9);
    for(let j=1;j<=10;j++){
      const t=j/10;
      assert.ok(Math.abs(W.ground(x+(X-x)*t,z+(Z-z)*t)+.209-y-(Y-y)*t)<.02);
    }
  }
});
