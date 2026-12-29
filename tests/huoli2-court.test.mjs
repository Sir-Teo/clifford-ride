import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {eastGateLift,eastBlocked,eastPlants} from '../huoli2-gate.js';
import {gardenCourt,gardenDecks,onGarden} from '../huoli2-court.js';
import {huoliVerge} from '../huoli2-bank.js';

W.setData(data);W.prepRoads();
const lift=(x,z)=>eastGateLift(x,z,W.ground);
test('Phase II garden paving covers the map once and sits on the walk surface',()=>{
  let area=0,tris=0;
  gardenCourt({ground:W.ground,lin:W.lin,solid(){},cyl(m,x,y,z,r,h,c,n){tris+=4*n},
    buf:()=>({quad(...p){
      tris+=2;
      const [a,b,c,d]=p;
      for(const [x,y,z] of [a,b,c,d])assert.ok(Math.abs(y-W.ground(x,z)-lift(x,z))<1e-6);
      assert.ok(c[0]>b[0]&&d[0]>a[0]&&b[2]>a[2]);
      area+=(c[0]-b[0]+d[0]-a[0])*(b[2]-a[2])/2;
    }})});
  const mapped=gardenDecks.reduce((sum,[a,,c])=>sum+(c[0]-a[0])*(c[1]-a[1]),0);
  assert.ok(Math.abs(mapped-area)<1e-6);
  assert.ok(tris<940,tris);
  assert.equal(lift(184,-690),0);
  assert.equal(lift(201,-695),0);
});
test('Both returns to the west drive clear tree wells and retained planting',()=>{
  const trees=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}))
    .filter(t=>!eastBlocked(t)).concat(eastPlants());
  huoliVerge(trees);
  const local=trees.filter(t=>t.x>=150&&t.x<210&&t.z>=-718&&t.z< -670&&t.k<=2);
  const on=local.filter(t=>onGarden(t.x,t.z));
  assert.deepEqual(on.map(t=>[t.x,t.z]),[[192.4,-698.4],[193,-686.8]]);
  for(const leg of [[[157,-697],[189,-697],[190,-677.7],[157,-677.7]],
    [[190,-681.15],[204.75,-681.15],[204.75,-713.5],[157,-713.5]]]){
    for(let i=1;i<leg.length;i++){
      const [a,b]=leg[i-1],[c,d]=leg[i];
      for(let j=0;j<=240;j++){
        const x=a+(c-a)*j/240,z=b+(d-b)*j/240;
        assert.equal(lift(x,z),.119);
        for(const t of local)assert.ok(Math.hypot(x-t.x,z-t.z)>(on.includes(t)?1.9:1),[t.x,t.z,x,z].join(","));
      }
    }
  }
});
