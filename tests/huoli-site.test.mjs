import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {dynamicGarden} from '../huoli-site.js';
import {huoliTrip,huoliSpeed,huoliView} from '../huoli-ride.js';
import {huoliGate,blocksHuoliGate,huoliGateMap,gateLift,gatePlants} from '../huoli-gate.js';
import {huoliLift} from '../huoli-lake.js';
import {seg} from '../navigation.js';

W.setData(data);W.prepRoads();
test('Dynamic Garden only fits the known roads, towers and water outlines',()=>{
  const d=W.D;
  assert.equal(d.huoli.pools.length,2);
  assert.equal(dynamicGarden(d),d);
  for(const [field,i] of [['roads',569],['areas',178],['buildings',885],['zones',5]]){
    const copy={...data,[field]:data[field].with(i,[])};
    assert.equal(dynamicGarden(copy),copy);
  }
});

test('The two stepped portals face south and the open right lane leads around the island',()=>{
  const walls=[],signs=[],paving=[],solids=[];
  huoliGate({ground:W.ground,lin:W.lin,walls,
    box(m,x,y,z,w,h,d){assert.ok(w>0&&h>0&&d>0&&isFinite(y))},
    cyl(m,x,y,z,r,h){assert.ok(r>0&&h>0&&isFinite(y))},
    solid(x,z,w,d){solids.push([x,z,w,d])},
    sign(s,x,y,z,a,w,h,opts){signs.push({x,y,z,a,w,h,opts})},
    buf:m=>({quad:(...args)=>m==='pave'&&paving.push(args.slice(0,4))})});
  assert.equal(signs.length,2);
  for(const {opts,a,w,h} of signs){
    const labels=[];
    opts.draw(new Proxy({fillText:s=>labels.push(s)},{get:(g,k)=>g[k]??(()=>{})}),w*110,h*110);
    assert.ok(labels.join('').includes('活力花园DYNAMIC GARDEN'));
    assert.equal(a,0);
  }
  for(const quad of paving){
    const [[x,,z],[X,,Z],[u,,v]]=quad;
    assert.ok((Z-z)*(u-x)-(X-x)*(v-z)>0);
    for(const [x,y,z] of quad){
      assert.ok(y-W.ground(x,z)>.11&&W.roadGap(x,z)>0,JSON.stringify([x,y,z,W.roadGap(x,z)]));
      for(let i=875;i<=886;i++)assert.ok(!W.inside(W.pts(data.buildings[i][4]),x,z));
    }
  }
  const path=[[42,-604.2],[42,-613],[45,-622],[45,-629],[42,-633],[37,-637],[37,-666]];
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[u,v]=path[i];
    for(let j=0;j<=60;j++){
      const x=a+(u-a)*j/60,z=b+(v-b)*j/60;
      assert.ok(gateLift(x,z)>.11,'continuous paving at '+[x,z]);
      for(const [X,Z,w,d] of solids)assert.ok(Math.abs(X-x)>w/2+.85||Math.abs(Z-z)>d/2+.85);
      for(const [a,b,c,d] of walls)assert.ok(seg(x,z,[a,b],[c,d])[0]>.85);
      for(const t of gatePlants())assert.ok(Math.hypot(x-t.x,z-t.z)>1.8);
    }
  }
  assert.ok(Math.abs(huoliLift(37,-666,W.ground)-gateLift(37,-666))<.001);
  assert.equal(huoliGateMap.canopies.length,2);
  assert.ok(blocksHuoliGate({x:32.5,z:-602.7,k:3}));
  assert.ok(!blocksHuoliGate({x:32.5,z:-600,k:3}));
});

test('Dynamic Garden follows the southbound slip road and stops in front of the butterfly sign',()=>{
  const t=huoliTrip(W.roads);
  assert.ok(Math.abs(t.length-369.87)<.2);
  assert.deepEqual([...new Set(t.segments.map(s=>s.r.i))],[332,570,568,569]);
  assert.ok(t.segments.every(s=>!s.r.one||s.dir===1));
  for(let d=0;d<t.length-.2;d+=.2){
    const [x,z]=t.point(d),[X,Z]=t.point(d+.2);
    assert.ok(Math.hypot(x-X,z-Z)<.2001);
    const a=huoliView(d,t.length-d),b=huoliView(d+.2,t.length-d-.2);
    assert.ok(Math.abs(a.pan-b.pan)*huoliSpeed*5<.18);
    assert.ok(Math.abs(a.tilt-b.tilt)*huoliSpeed*5<.12);
  }
});
